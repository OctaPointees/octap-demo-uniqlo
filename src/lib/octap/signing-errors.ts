/**
 * Plain words for the signing failures of @octap/browser-sdk, instead of the SDK's own message. Null
 * for any other code, which the caller handles as before.
 *
 * `signing-declined` comes from the SDK release with core#274: OctaP shows the customer what they are
 * about to approve and they pressed Huỷ there. Nothing was signed or spent. Compared as a string, so
 * this builds against 0.4 too, which never throws it.
 */
export function signingProblem(code: string): { title: string; body: string } | null {
  if (code === "signing-declined")
    return {
      title: "Đã huỷ",
      body: "Chưa trừ gì cả. Bạn có thể thử lại khi sẵn sàng.",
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
