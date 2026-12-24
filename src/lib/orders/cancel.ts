import "server-only";

import { returnRewardsOfUnpaidOrder } from "@/lib/orders/failed-payment";
import { cancelOctapPending } from "@/lib/orders/octap-pending";
import { assertNoRedemptionInFlight } from "@/lib/orders/redeem";
import { getOrderView, loadOrder, OrderError, releaseOrderStock } from "@/lib/orders/service";
import type { OrderView } from "@/lib/orders/types";
import { settleOrderVoucher } from "@/lib/orders/voucher";
import { getSupabaseAdmin } from "@/lib/supabase/server";

/**
 * Cancels an order the customer has not paid. Only a `pending` one: once it is at the payment
 * provider the money may still arrive, and a paid order is refunded instead.
 *
 * 1. Points or vouchers signed but not on the order yet are settled first, so what was spent is known.
 *    One still being checked stops here (409).
 * 2. What waits unsigned in OctaP is cancelled, so it can't be signed for a cancelled order.
 * 3. One guarded update moves the order. If Pay moved it first, nothing changes (409).
 * 4. The stock goes back, then the points and vouchers already spent on the order. If OctaP's answer
 *    is unclear, the failed-order sweep tries again with the same keys.
 *
 * Cancelling again only finishes step 4.
 */
export async function cancelOrder(orderId: string, memberId: string): Promise<OrderView> {
  let order = await loadOrder(orderId, memberId);
  if (order.status !== "cancelled") {
    if (order.status !== "pending") throw notCancellable();
    await assertNoRedemptionInFlight(order);
    await settleOrderVoucher(order);
    await cancelOctapPending(orderId, memberId);

    order = await loadOrder(orderId, memberId);
    const { data, error } = await getSupabaseAdmin()
      .from("orders")
      .update({ status: "cancelled" })
      .eq("id", order.id)
      .eq("status", "pending")
      .select("id");
    if (error) throw new Error(`Could not cancel order ${order.id}: ${error.message}`);
    if (!data || data.length === 0) throw notCancellable();
  }

  await releaseOrderStock(order.id);
  try {
    await returnRewardsOfUnpaidOrder(order.id);
  } catch (e) {
    // the order is cancelled whatever happens here; the next sweep tries again
    console.error(`Could not give back the points and vouchers of cancelled order ${order.id}`, e);
  }
  return getOrderView(order.id);
}

const notCancellable = () =>
  new OrderError(409, "not_cancellable", "Only an order that has not been paid can be cancelled.");
