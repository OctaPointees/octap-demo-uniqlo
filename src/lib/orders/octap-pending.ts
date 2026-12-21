import "server-only";

import {
  cancelUnsignedHold,
  heldPointsOf,
  unsignedHold,
} from "@/lib/orders/redeem";
import { loadOrder } from "@/lib/orders/service";
import type { OctapPending } from "@/lib/orders/types";
import {
  cancelUnsignedVoucherUse,
  unsignedVoucherUse,
} from "@/lib/orders/voucher";

/**
 * A Pay the customer started and never confirmed in OctaP (the box was closed, the tab too). The order
 * page shows it as waiting: "Ký lại" is Pay again, which reuses the same hold and use; "Huỷ" cancels
 * both here, so the points and vouchers are free at once instead of after Core's 30 minutes.
 */
export async function getOctapPending(
  orderId: string,
  memberId: string,
): Promise<OctapPending | null> {
  const order = await loadOrder(orderId, memberId);
  const [hold, use] = await Promise.all([
    unsignedHold(order),
    unsignedVoucherUse(order),
  ]);
  if (!hold && !use) return null;
  return { heldPoints: hold ? heldPointsOf(hold) : null, vouchers: !!use };
}

/** Cancels what is waiting: both are tried, then the first refusal is thrown. */
export async function cancelOctapPending(
  orderId: string,
  memberId: string,
): Promise<null> {
  const order = await loadOrder(orderId, memberId);
  const [hold, use] = await Promise.all([
    unsignedHold(order),
    unsignedVoucherUse(order),
  ]);
  const results = await Promise.allSettled([
    hold ? cancelUnsignedHold(hold) : null,
    use ? cancelUnsignedVoucherUse(use) : null,
  ]);
  const failed = results.find(
    (r): r is PromiseRejectedResult => r.status === "rejected",
  );
  if (failed) throw failed.reason;
  return null;
}
