import "server-only";

import { after } from "next/server";

import { reverseOnce } from "@/lib/orders/reversal";
import { returnOrderVouchers } from "@/lib/orders/voucher-return";
import { getSupabaseAdmin } from "@/lib/supabase/server";

/** Orders that ended without being paid: what the customer spent on them goes back. */
const UNPAID_ENDINGS = ["payment_failed", "cancelled"];

/** Failed or cancelled orders this recent are swept for points and vouchers still to give back. */
const SWEEP_WINDOW_MS = 2 * 24 * 60 * 60 * 1000;
const SWEEP_LIMIT = 20;

const redeemReturnKey = (orderId: string) => `refund-redeem-${orderId}`;

/**
 * Gives back what the customer spent on an order whose payment failed or that they cancelled: the points (reversed under
 * the same key a refund would use, so the two can never both run) and each used voucher, reissued as
 * a new one (OCT-263). Both were spent at Pay, before the money; nothing was sold, so they return.
 *
 * Safe to repeat: the reversal replays under its key and a voucher already handled is skipped.
 * Resolves `true` when everything is settled, `false` when an outcome is unknown (the next sweep tries
 * again with the same keys).
 */
export async function returnRewardsOfUnpaidOrder(
  orderId: string,
): Promise<boolean> {
  const db = getSupabaseAdmin();
  const { data: order, error } = await db
    .from("orders")
    .select("id, member_id, status")
    .eq("id", orderId)
    .maybeSingle<{ id: string; member_id: string; status: string }>();
  if (error)
    throw new Error(`Could not load order ${orderId}: ${error.message}`);
  if (!order || !UNPAID_ENDINGS.includes(order.status)) return true;

  let settled = true;
  const { data: spend, error: spendError } = await db
    .from("octap_ops")
    .select("transaction_id")
    .eq("kind", "redeem_reserve")
    .eq("order_id", orderId)
    .eq("status", "CONFIRMED")
    .not("transaction_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<{ transaction_id: string }>();
  if (spendError)
    throw new Error(
      `Could not read the points spent on order ${orderId}: ${spendError.message}`,
    );
  if (spend && !(await alreadyReturned(orderId))) {
    const outcome = await reverseOnce(
      spend.transaction_id,
      redeemReturnKey(orderId),
      order.member_id,
      orderId,
      order.status === "cancelled" ? "Order cancelled" : "Payment failed",
    );
    // "already reversed" is settled too; only an unknown outcome is left for the next sweep
    if (!outcome.ok && outcome.response.status === 502) settled = false;
  }

  if (await returnOrderVouchers(orderId, order.member_id)) settled = false;
  return settled;
}

/** Whether the points of this order were already given back (by an earlier sweep). */
async function alreadyReturned(orderId: string): Promise<boolean> {
  const { data, error } = await getSupabaseAdmin()
    .from("octap_ops")
    .select("id")
    .eq("kind", "reverse")
    .eq("idempotency_key", redeemReturnKey(orderId))
    .eq("status", "CONFIRMED")
    .maybeSingle();
  if (error)
    throw new Error(
      `Could not read the points returned on order ${orderId}: ${error.message}`,
    );
  return !!data;
}

/**
 * Recent failed or cancelled orders that spent points or vouchers: each gets
 * {@link returnRewardsOfUnpaidOrder}.
 * Orders the stale-hold sweep marks `payment_failed` in the database (release_stale_holds) are given
 * back here; ones VNPay reports failed are given back at once by the IPN.
 */
export async function returnRewardsOfFailedOrders(): Promise<void> {
  const since = new Date(Date.now() - SWEEP_WINDOW_MS).toISOString();
  const { data, error } = await getSupabaseAdmin()
    .from("orders")
    .select("id")
    .in("status", UNPAID_ENDINGS)
    .gte("created_at", since)
    .or("points_redeemed.gt.0,voucher_discount_minor.gt.0")
    .order("created_at", { ascending: true })
    .limit(SWEEP_LIMIT);
  if (error) throw new Error(`Could not list failed orders: ${error.message}`);
  for (const { id } of (data ?? []) as { id: string }[]) {
    try {
      await returnRewardsOfUnpaidOrder(id);
    } catch (e) {
      console.error(
        `Could not give back the points and vouchers of failed order ${id}`,
        e,
      );
    }
  }
}

/** Runs `task` after the response is sent; outside a request (scripts, tests) it is skipped. */
function afterResponse(task: () => Promise<unknown>, what: string): void {
  try {
    after(() => task().catch((e) => console.error(`${what} stopped`, e)));
  } catch {
    // not in a request: the next sweep in one picks it up
  }
}

/** Gives back one failed order's points and vouchers after the response. */
export function returnRewardsOfFailedOrderLater(orderId: string): void {
  afterResponse(
    () => returnRewardsOfUnpaidOrder(orderId),
    `Giving back failed order ${orderId}`,
  );
}

/** Sweeps recent failed orders after the response. */
export function sweepFailedOrdersLater(): void {
  afterResponse(returnRewardsOfFailedOrders, "Failed-order sweep");
}
