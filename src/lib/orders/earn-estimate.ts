import { pointsForPurchaseAmount, type CampaignDto } from "@octap/contracts";

/** What `GET /api/earn-rate` answers. */
export interface EarnRate {
  /** Points per amount, in basis points: 100 is 1 point per 100 ₫. */
  earnBps: number;
  /** Whole ₫ one point is worth in the program: OctaP counts a purchase in these units. */
  pointValueVnd: number;
  /** The campaign that boosts an order paid now; `null` when none does. */
  campaign: { name: string; multiplierBps: number } | null;
}

/** The customer's membership level and its boost (`10000` is 1x, no extra points). */
export interface EarnLevel {
  name: string;
  multiplierBps: number;
}

/**
 * The campaign OctaP applies to an earn that names none: of the live ones set to apply on their own,
 * the highest multiplier, then the one ending first, then the oldest.
 */
export function pickAutoApplied(campaigns: CampaignDto[]): CampaignDto | null {
  const [first] = campaigns
    .filter((c) => c.autoApply && c.earnBoostLive && c.multiplierBps !== null)
    .sort(
      (a, b) =>
        b.multiplierBps! - a.multiplierBps! ||
        Date.parse(a.endsAt) - Date.parse(b.endsAt) ||
        Date.parse(a.createdAt) - Date.parse(b.createdAt),
    );
  return first ?? null;
}

/** 1x: no boost. */
const BASE_MULTIPLIER_BPS = 10_000;
/** OctaP caps an earn's whole boost at 10x (`MEMBERSHIP_MAX_MULTIPLIER_BPS` in @octap/contracts). */
export const MAX_MULTIPLIER_BPS = 100_000;

/**
 * The whole boost an earn gets, in basis points. OctaP adds the extras of the live campaign and the
 * customer's level, not multiplies them: 2x and 1.5x give 2.5x. Capped at 10x.
 */
export function earnMultiplierBps(rate: EarnRate, level: EarnLevel | null = null): number {
  const extra = (bps: number | undefined) => Math.max(0, (bps ?? BASE_MULTIPLIER_BPS) - BASE_MULTIPLIER_BPS);
  return Math.min(
    MAX_MULTIPLIER_BPS,
    BASE_MULTIPLIER_BPS + extra(rate.campaign?.multiplierBps) + extra(level?.multiplierBps),
  );
}

/** An order's points, split into what each part adds. The parts always sum to `total`. */
export interface EarnBreakdown {
  /** At the program's rate, with no boost. */
  base: number;
  /** What the live campaign adds. */
  campaign: number;
  /** What the customer's level adds on top; less than its own boost once the whole hits the 10x cap. */
  level: number;
  total: number;
}

/**
 * About how many points an order earns: the earn runs on the goods total after discounts
 * (`totalPaidMinor`, shipping excluded), at the program's rate and the boost of a live campaign and
 * the customer's level. OctaP computes the real amount when the order is paid, so this is shown as
 * an estimate.
 */
export function earnBreakdown(totalPaidMinor: number, rate: EarnRate, level: EarnLevel | null = null): EarnBreakdown {
  if (totalPaidMinor <= 0 || rate.earnBps <= 0) return { base: 0, campaign: 0, level: 0, total: 0 };
  const points = (multiplierBps: number) =>
    pointsForPurchaseAmount(totalPaidMinor, rate.earnBps, rate.pointValueVnd, multiplierBps);
  const base = points(BASE_MULTIPLIER_BPS);
  const withCampaign = points(earnMultiplierBps(rate));
  const total = points(earnMultiplierBps(rate, level));
  return { base, campaign: withCampaign - base, level: total - withCampaign, total };
}

/** The total of `earnBreakdown`. */
export function estimateEarn(totalPaidMinor: number, rate: EarnRate, level: EarnLevel | null = null): number {
  return earnBreakdown(totalPaidMinor, rate, level).total;
}

/** The rate as a percentage of the amount, e.g. "1%" or "0.5%". */
export function formatEarnPercent(earnBps: number): string {
  return `${Number((earnBps / 100).toFixed(2))}%`;
}

/** A boost in basis points as a multiplier, e.g. "1.5×". */
export function formatMultiplier(multiplierBps: number): string {
  return `${Number((multiplierBps / 10_000).toFixed(2))}×`;
}
