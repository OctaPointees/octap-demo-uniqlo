/**
 * The store's refusals at Pay, by code, in the customer's language. The server's own message is
 * English (it is also what the API answers); the page shows these instead.
 */
const PAY_PROBLEMS: Record<string, string> = {
  invalid_points: "Số điểm không hợp lệ. Hãy chọn lại số điểm.",
  not_open: "Đơn này không còn dùng điểm được nữa.",
  not_enough_points:
    "Không đủ điểm đã xác nhận. Nếu điểm đang được giữ cho đơn này, hãy ký lại hoặc huỷ trước.",
  no_credit_account:
    "Tài khoản điểm mở sau lần tích điểm đầu tiên. Hãy tích điểm một lần rồi dùng điểm.",
  reservation_expired: "Lần xác nhận đã hết hạn. Hãy bấm Thanh toán lại.",
  redeem_failed: "Điểm chưa bị trừ. Hãy bấm Thanh toán lại.",
  checking: "Điểm đang được xác minh. Hãy chờ giây lát rồi thử lại.",
  license: "Cửa hàng hiện không dùng được điểm.",
  octap_error:
    "Không kết nối được OctaP. Hãy thử lại: thử lại không bao giờ trừ hai lần.",
  voucher_not_found:
    "Bạn không còn giữ một voucher trên đơn. Hãy bỏ voucher đó để thanh toán.",
  voucher_used_elsewhere:
    "Một voucher đã được dùng ở đơn khác. Hãy bỏ voucher đó để thanh toán.",
  voucher_unavailable:
    "Một voucher không còn dùng được. Hãy bỏ voucher đó để thanh toán.",
  voucher_closed: "Voucher chỉ dùng được trước khi thanh toán.",
  voucher_unsigned:
    "Hãy xác nhận voucher trước khi thanh toán, hoặc bỏ voucher ra.",
  in_progress: "Voucher đang được xác minh. Hãy thử lại sau giây lát.",
  confirming: "Voucher đang được xác minh. Hãy thử lại sau giây lát.",
  out_of_stock:
    "Một sản phẩm đã hết hàng trước khi bạn thanh toán. Hãy đặt lại đơn không có sản phẩm đó.",
  cancel_failed: "Không huỷ được voucher đang giữ. Hãy thử lại.",
  payment_failed: "Thanh toán không thành công. Hãy đặt lại đơn.",
  not_cancellable: "Chỉ huỷ được đơn chưa thanh toán.",
  order_cancelled: "Đơn này đã huỷ. Hãy đặt lại đơn.",
};

export function payProblem(code: string | null | undefined): string | null {
  return (code && PAY_PROBLEMS[code]) || null;
}
