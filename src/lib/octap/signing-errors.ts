/**
 * Plain words for the two signing failures of @octap/browser-sdk 0.4, instead of the SDK's own
 * message. Null for any other code, which the caller handles as before.
 */
export function signingProblem(code: string): { title: string; body: string } | null {
  if (code === "signing-refused")
    return {
      title: "OctaP chưa chấp nhận bước này",
      body: "Yêu cầu không được tạo cho cửa hàng này. Hãy tải lại trang và thử lại.",
    };
  if (code === "signer-unavailable")
    return {
      title: "Hiện chưa thể xác nhận",
      body: "OctaP không phản hồi. Hãy tải lại trang và thử lại.",
    };
  return null;
}
