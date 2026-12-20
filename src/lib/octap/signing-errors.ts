/**
 * Plain words for the signing failures of @octap/browser-sdk, instead of the SDK's own message. Null
 * for any other code, which the caller handles as before.
 *
 * OctaP shows the customer what they are about to approve: `signing-declined` is their Huỷ there, and
 * `signing-timed-out` is no answer within 5 minutes. Nothing was signed or spent in either case.
 */
export function signingProblem(code: string): { title: string; body: string } | null {
  if (code === "signing-declined")
    return {
      title: "Đã huỷ",
      body: "Chưa trừ gì cả. Bạn có thể thử lại khi sẵn sàng.",
    };
  if (code === "signing-timed-out")
    return {
      title: "Đã quá thời gian xác nhận",
      body: "Chưa trừ gì cả. Hãy thử lại và xác nhận trong vòng 5 phút.",
    };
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
