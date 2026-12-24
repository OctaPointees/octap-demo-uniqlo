import type { OrderStatus } from "@/lib/orders/types";

/** How an order's status reads to the customer, on the order page and in the order history. */
export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Chờ thanh toán",
  awaiting_payment: "Đang thanh toán",
  paid: "Đã thanh toán",
  payment_failed: "Thanh toán thất bại",
  refunded: "Đã hoàn tiền",
  cancelled: "Đã huỷ",
};
