"use client";

import {
  OctapAuthError,
  type FinalizedVoucherUses,
  type OctapAuth,
} from "@octap/browser-sdk";

import { api, ApiError } from "@/lib/api";
import type {
  OrderView,
  RedeemQuote,
  ReserveResponse,
} from "@/lib/orders/types";
import type { UseView } from "@/lib/rewards/types";

/** How long Pay waits for the chain to confirm the points and the vouchers. */
const CONFIRM_ATTEMPTS = 30;
const CONFIRM_INTERVAL_MS = 1000;

export type RewardsStep = "preparing" | "confirming" | "settling";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const codeOf = (e: unknown) =>
  e instanceof ApiError
    ? ((e.body as { error?: string } | null)?.error ?? null)
    : null;

/**
 * The first half of Pay when the customer chose points or vouchers: one OctaP confirmation for all of
 * it. The server reserves the points and prepares the voucher use; OctaP shows both and the order in
 * one box; the customer's one Confirm signs both; then each is finalized and confirmed on chain.
 *
 * Points and vouchers are still two transactions: one may land while the other fails. Both are always
 * finalized once signed, then the first failure is thrown, so Pay stops and the page shows the order as
 * it now stands (a landed part stays applied; Pay again retries the rest). Cancel in OctaP spends
 * nothing: the unsigned points hold is released by OctaP, and Pay again reuses it for the same amount.
 */
export async function confirmRewards(
  auth: OctapAuth,
  order: OrderView,
  points: number,
  onStep: (step: RewardsStep) => void,
): Promise<OrderView> {
  const hasVouchers = order.vouchers.some((v) => v.state === "selected");
  onStep("preparing");
  // the two don't depend on each other: asked for together, not one after the other
  const [reservation, use] = await Promise.all([
    points > 0
      ? api.post<ReserveResponse>(`/api/orders/${order.id}/redeem/reserve`, {
          points,
        })
      : null,
    hasVouchers
      ? api
          .post<{
            use: UseView | null;
          }>(`/api/orders/${order.id}/voucher/prepare`)
          .then((r) => r.use)
      : null,
  ]);

  const toSign = [reservation?.transactionBytes, use?.transactionBytes].filter(
    (b): b is string => !!b,
  );
  if (toSign.length > 0) {
    onStep("confirming");
    const signatures = await auth.signTransactions(toSign, {
      order: {
        currency: "VND",
        subtotal: order.subtotalMinor + order.shippingMinor,
        total: order.chargeMinor - (reservation?.discountMinor ?? 0),
      },
    });
    const [pointsSignature, voucherSignature] = reservation
      ? [signatures[0], signatures[1]]
      : [undefined, signatures[0]];

    onStep("settling");
    const results = await Promise.allSettled([
      reservation && pointsSignature
        ? finalizePoints(order.id, reservation, pointsSignature)
        : null,
      use && voucherSignature
        ? finalizeVoucher(auth, use, voucherSignature)
        : null,
    ]);
    const failed = results.find(
      (r): r is PromiseRejectedResult => r.status === "rejected",
    );
    if (failed) throw failed.reason;
  } else if (hasVouchers) {
    // the use was already signed (an earlier Pay): only its confirmation is left
    onStep("settling");
  }
  return hasVouchers
    ? confirmVouchers(order.id)
    : api.get<OrderView>(`/api/orders/${order.id}`);
}

/** Sends the points signature; while its outcome is being checked, waits for it to land. */
async function finalizePoints(
  orderId: string,
  reservation: ReserveResponse,
  signature: string,
): Promise<void> {
  try {
    await api.post<OrderView>(`/api/orders/${orderId}/redeem/finalize`, {
      digest: reservation.digest,
      signature,
    });
    return;
  } catch (e) {
    if (codeOf(e) !== "checking") throw e;
  }
  for (let attempt = 0; attempt < CONFIRM_ATTEMPTS; attempt++) {
    await wait(CONFIRM_INTERVAL_MS);
    const quote = await api.get<RedeemQuote>(`/api/orders/${orderId}/redeem`);
    if (quote.state === "applied") return;
    if (quote.state !== "checking")
      throw new Error("Chưa trừ được điểm. Hãy bấm Thanh toán để thử lại.");
  }
  throw new Error(
    "Điểm vẫn đang được xác minh. Hãy bấm Thanh toán lại sau giây lát.",
  );
}

async function finalizeVoucher(
  auth: OctapAuth,
  use: UseView,
  signature: string,
): Promise<void> {
  try {
    await auth.finalizeVoucherUse<FinalizedVoucherUses>(use, signature);
  } catch (e) {
    // the use may have gone through anyway: the store checks the chain before confirming
    if (!(e instanceof OctapAuthError && e.code === "outcome-unknown")) throw e;
  }
}

/** Confirms the order's vouchers once the chain has marked them used (all or none). */
async function confirmVouchers(orderId: string): Promise<OrderView> {
  for (let attempt = 0; attempt < CONFIRM_ATTEMPTS; attempt++) {
    try {
      return await api.post<OrderView>(
        `/api/orders/${orderId}/voucher/confirm`,
      );
    } catch (e) {
      if (codeOf(e) !== "confirming") throw e;
      await wait(CONFIRM_INTERVAL_MS);
    }
  }
  throw new Error(
    "Voucher vẫn đang được xác minh. Hãy bấm Thanh toán lại sau giây lát.",
  );
}
