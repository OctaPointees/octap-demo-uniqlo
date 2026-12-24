import { describe, expect, it } from "vitest";

import type { CampaignDto } from "@octap/contracts";

import {
  earnBreakdown,
  earnMultiplierBps,
  estimateEarn,
  formatEarnPercent,
  formatMultiplier,
  pickAutoApplied,
} from "@/lib/orders/earn-estimate";

describe("estimateEarn", () => {
  const onePercent = { earnBps: 100, pointValueVnd: 1, campaign: null };

  it("earns the rate on the goods total", () => {
    // 7.479.000 ₫ of goods at 1%: the 74.790 points a paid demo order earned
    expect(estimateEarn(7_479_000, onePercent)).toBe(74_790);
  });

  it("rounds down to whole points", () => {
    expect(estimateEarn(199, onePercent)).toBe(1);
  });

  it("earns nothing on a fully discounted order", () => {
    expect(estimateEarn(0, onePercent)).toBe(0);
  });

  it("applies a live campaign's multiplier", () => {
    expect(estimateEarn(100_000, { earnBps: 100, pointValueVnd: 1, campaign: { name: "Double", multiplierBps: 20_000 } })).toBe(2_000);
  });

  it("applies the customer's level", () => {
    expect(estimateEarn(100_000, onePercent, { name: "Gold", multiplierBps: 15_000 })).toBe(1_500);
    // a level with no extra points changes nothing
    expect(estimateEarn(100_000, onePercent, { name: "Member", multiplierBps: 10_000 })).toBe(1_000);
  });

  it("adds the campaign's and the level's extras, as OctaP does", () => {
    // 2x and 1.5x give 2.5x, not 3x
    const double = { earnBps: 100, pointValueVnd: 1, campaign: { name: "Double", multiplierBps: 20_000 } };
    expect(earnMultiplierBps(double, { name: "Gold", multiplierBps: 15_000 })).toBe(25_000);
    expect(estimateEarn(100_000, double, { name: "Gold", multiplierBps: 15_000 })).toBe(2_500);
  });

  it("caps the whole boost at 10x", () => {
    const big = { earnBps: 100, pointValueVnd: 1, campaign: { name: "Mega", multiplierBps: 80_000 } };
    expect(earnMultiplierBps(big, { name: "Diamond", multiplierBps: 50_000 })).toBe(100_000);
    expect(estimateEarn(100_000, big, { name: "Diamond", multiplierBps: 50_000 })).toBe(10_000);
  });
});

describe("earnBreakdown", () => {
  const double = { earnBps: 100, pointValueVnd: 1, campaign: { name: "Double", multiplierBps: 20_000 } };

  it("splits a 2x level and a 2x campaign into three equal parts: 3x", () => {
    expect(earnBreakdown(500_000, double, { name: "Platinum", multiplierBps: 20_000 })).toEqual({
      base: 5_000,
      campaign: 5_000,
      level: 5_000,
      total: 15_000,
    });
  });

  it("gives the level only what is left under the 10x cap", () => {
    const mega = { ...double, campaign: { name: "Mega", multiplierBps: 80_000 } };
    expect(earnBreakdown(100_000, mega, { name: "Diamond", multiplierBps: 50_000 })).toEqual({
      base: 1_000,
      campaign: 7_000,
      level: 2_000,
      total: 10_000,
    });
  });

  it("counts the purchase in whole point values and rounds down once, as OctaP does", () => {
    // 199,900 ₫ at 1,000 ₫ a point is 199 units: 1.99 points at 1%, 3.98 at 2x
    const thousand = { ...double, pointValueVnd: 1_000 };
    expect(earnBreakdown(199_900, thousand)).toEqual({ base: 1, campaign: 2, level: 0, total: 3 });
  });
});

describe("pickAutoApplied", () => {
  const campaign = (over: Partial<CampaignDto>): CampaignDto => ({
    id: "c",
    organizationId: "org",
    name: "c",
    description: null,
    status: "ACTIVE",
    startsAt: "2026-12-01T00:00:00.000Z",
    endsAt: "2026-12-31T00:00:00.000Z",
    multiplierBps: 20_000,
    autoApply: true,
    metadata: {},
    earnBoostLive: true,
    createdByUserId: null,
    approvedByUserId: null,
    approvedAt: null,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    ...over,
  });

  it("takes the highest multiplier, then the one ending first, then the oldest", () => {
    const low = campaign({ id: "low", multiplierBps: 15_000 });
    const late = campaign({ id: "late" });
    const newer = campaign({ id: "newer", endsAt: "2026-12-26T00:00:00.000Z", createdAt: "2026-12-02T00:00:00.000Z" });
    const older = campaign({ id: "older", endsAt: "2026-12-26T00:00:00.000Z" });
    expect(pickAutoApplied([low, late, newer, older])?.id).toBe("older");
  });

  it("skips campaigns that need naming, aren't live or boost nothing", () => {
    expect(
      pickAutoApplied([
        campaign({ autoApply: false }),
        campaign({ earnBoostLive: false }),
        campaign({ multiplierBps: null }),
      ]),
    ).toBeNull();
  });
});

describe("formatMultiplier", () => {
  it("drops trailing zeros", () => {
    expect(formatMultiplier(15_000)).toBe("1.5×");
    expect(formatMultiplier(20_000)).toBe("2×");
  });
});

describe("formatEarnPercent", () => {
  it("drops trailing zeros", () => {
    expect(formatEarnPercent(100)).toBe("1%");
    expect(formatEarnPercent(50)).toBe("0.5%");
    expect(formatEarnPercent(125)).toBe("1.25%");
  });
});
