import { describe, expect, it } from "vitest";

import { signingProblem } from "./signing-errors";

describe("signingProblem", () => {
  it("words a refused signature and a missing signer plainly", () => {
    expect(signingProblem("signing-refused")?.title).toBe("OctaP chưa chấp nhận bước này");
    expect(signingProblem("signer-unavailable")?.title).toBe("Hiện chưa thể xác nhận");
  });

  it("tells a customer who cancelled in OctaP's confirmation that nothing was spent", () => {
    expect(signingProblem("signing-declined")).toEqual({
      title: "Đã huỷ",
      body: "Chưa trừ gì cả. Bạn có thể thử lại khi sẵn sàng.",
    });
  });

  it("tells a customer who never answered that nothing was spent", () => {
    expect(signingProblem("signing-timed-out")).toEqual({
      title: "Đã quá thời gian xác nhận",
      body: "Chưa trừ gì cả. Hãy thử lại và xác nhận trong vòng 5 phút.",
    });
  });

  it("leaves every other code to the caller", () => {
    expect(signingProblem("session-expired")).toBeNull();
    expect(signingProblem("outcome-unknown")).toBeNull();
  });
});
