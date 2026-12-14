import type { LoyaltyTransactionDto } from "@octap/sdk";

import { formatPoints } from "@/lib/points";

/** Which way a history row moved the balance; `null` when OctaP doesn't say (an old reversal). */
export type Direction = "in" | "out" | null;

const TYPE_LABEL: Record<LoyaltyTransactionDto["transactionType"], string> = {
  EARN: "Tích điểm",
  REDEEM: "Dùng điểm",
  REVERSAL: "Đảo giao dịch",
  TRANSFER: "Chuyển điểm",
  EXPIRY: "Hết hạn",
  ADJUSTMENT: "Điều chỉnh",
};

/**
 * What a reversal undid. OctaP stores a reversal's points as a positive amount and keeps the type
 * it reversed in `metadata.reversedTransactionType`: reversing an earn (a refund) takes points back,
 * reversing a redeem gives them back.
 */
function reversedType(tx: LoyaltyTransactionDto): string | null {
  const value = tx.metadata?.reversedTransactionType;
  return typeof value === "string" ? value : null;
}

export function direction(tx: LoyaltyTransactionDto): Direction {
  switch (tx.transactionType) {
    case "REDEEM":
    case "EXPIRY":
      return "out";
    case "REVERSAL": {
      const undid = reversedType(tx);
      if (undid === "EARN") return "out";
      if (undid === "REDEEM") return "in";
      return null;
    }
    default:
      return "in";
  }
}

export function historyLabel(tx: LoyaltyTransactionDto): string {
  if (tx.transactionType === "REVERSAL") {
    const undid = reversedType(tx);
    if (undid === "EARN") return "Thu hồi điểm (hoàn tiền)";
    if (undid === "REDEEM") return "Hoàn lại điểm";
  }
  return TYPE_LABEL[tx.transactionType];
}

/** The points with the sign of the way they moved; no sign when the direction is unknown. */
export function signedPoints(tx: LoyaltyTransactionDto): string {
  const amount = tx.pointsAmount ?? tx.estimatedPoints;
  if (amount === null || amount === undefined) return "—";
  const way = direction(tx);
  const sign = way === "out" ? "−" : way === "in" ? "+" : "";
  return `${sign}${formatPoints(Math.abs(amount))}`;
}
