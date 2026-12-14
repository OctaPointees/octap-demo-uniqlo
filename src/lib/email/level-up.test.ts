import { describe, expect, it } from "vitest";

import { levelUpEmail, levelUpOf } from "./level-up";

const silver = { id: "l1", name: "Silver", multiplierBps: 12_500 };
const gold = { id: "l2", name: "Gold", multiplierBps: 15_000 };

function event(overrides: Record<string, unknown> = {}) {
  return {
    organizationEndUserId: "m1",
    from: silver,
    to: gold,
    direction: "UP",
    cause: "MOVED_UP",
    reversedTransactionId: null,
    ...overrides,
  };
}

describe("levelUpOf", () => {
  it("reads a move up", () => {
    expect(levelUpOf("membership.level.changed", event())).toEqual({ memberId: "m1", from: silver, to: gold });
  });

  it("reads a first level, and one the Owner set by hand", () => {
    expect(levelUpOf("membership.level.changed", event({ from: null }))?.from).toBeNull();
    expect(levelUpOf("membership.level.changed", event({ cause: "SET_BY_OWNER" }))?.to).toEqual(gold);
  });

  it("ignores moves down, a removed level, other events and broken data", () => {
    expect(levelUpOf("membership.level.changed", event({ direction: "DOWN", from: gold, to: silver }))).toBeNull();
    expect(levelUpOf("membership.level.changed", event({ to: null, cause: "LEVEL_REMOVED" }))).toBeNull();
    expect(levelUpOf("credits.earned", event())).toBeNull();
    expect(levelUpOf("membership.level.changed", null)).toBeNull();
    expect(levelUpOf("membership.level.changed", event({ organizationEndUserId: "" }))).toBeNull();
  });
});

describe("levelUpEmail", () => {
  it("names the new level, the extra points and the account link", () => {
    const email = levelUpEmail(
      { from: silver, to: gold },
      { customerName: "Alice Nguyen", storeUrl: "https://shop.example" },
    );
    expect(email.subject).toBe("Bạn đã lên hạng Gold tại Thread & Co.");
    expect(email.text).toContain("Chào Nguyen,");
    expect(email.text).toContain("Bạn đã lên hạng từ Silver lên Gold.");
    expect(email.text).toContain("1.5x điểm");
    expect(email.text).toContain("https://shop.example/account");
    expect(email.html).toContain('href="https://shop.example/account"');
  });

  it("works without a name, a link or extra points", () => {
    const email = levelUpEmail(
      { from: null, to: { id: "l0", name: "Member", multiplierBps: 10_000 } },
      { customerName: null, storeUrl: null },
    );
    expect(email.text).toMatch(/^Chào bạn,/);
    expect(email.text).toContain("Bạn đã đạt hạng Member, hạng thành viên đầu tiên của bạn.");
    expect(email.text).not.toContain("điểm");
    expect(email.html).not.toContain("href=");
  });

  it("escapes names in the HTML", () => {
    const email = levelUpEmail(
      { from: null, to: { ...gold, name: "<b>Gold</b>" } },
      { customerName: "Tom & Jerry", storeUrl: null },
    );
    expect(email.html).not.toContain("<b>Gold</b>");
    expect(email.html).toContain("&#60;b&#62;Gold&#60;/b&#62;");
    expect(email.html).toContain("Chào Jerry,");
  });
});
