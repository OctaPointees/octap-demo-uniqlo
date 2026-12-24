"use client";

import { Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { OrderView } from "@/lib/orders/types";

/** "Huỷ đơn hàng" under Pay, for an order not paid yet. Asks first: a cancelled order can't come back. */
export function CancelOrderButton({
  order,
  cancelling,
  disabled,
  onCancel,
}: {
  order: OrderView;
  cancelling: boolean;
  disabled: boolean;
  onCancel: () => void;
}) {
  if (order.status !== "pending") return null;
  const spent = order.pointsRedeemed > 0 || order.vouchers.some((v) => v.state === "used");

  function ask() {
    const note = spent ? " Điểm và voucher đã dùng cho đơn sẽ được trả lại." : "";
    if (window.confirm(`Huỷ đơn hàng này? Đơn đã huỷ không khôi phục được.${note}`)) onCancel();
  }

  return (
    <Button
      variant="outline"
      size="lg"
      className="h-12 font-heading text-base font-bold uppercase"
      onClick={ask}
      disabled={disabled || cancelling}
    >
      {cancelling ? <Loader2 className="animate-spin" aria-hidden /> : <X aria-hidden />}
      {cancelling ? "Đang huỷ đơn…" : "Huỷ đơn hàng"}
    </Button>
  );
}
