"use client";

import { Hourglass, Loader2 } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { OctapPending } from "@/lib/orders/types";
import { formatPoints } from "@/lib/points";

/**
 * An earlier Pay the customer never confirmed in OctaP. "Ký lại" pays again with the same hold;
 * "Huỷ" frees the points and vouchers at once.
 */
export function OctapPendingCard({
  pending,
  onSignAgain,
  onCancel,
  cancelling,
  disabled,
}: {
  pending: OctapPending;
  onSignAgain: () => void;
  onCancel: () => void;
  cancelling: boolean;
  disabled: boolean;
}) {
  const held = [
    pending.heldPoints != null
      ? `${formatPoints(pending.heldPoints)} điểm`
      : null,
    pending.vouchers ? "voucher" : null,
  ]
    .filter(Boolean)
    .join(" và ");
  return (
    <Alert>
      <Hourglass aria-hidden />
      <AlertTitle>Chờ xác nhận OctaP</AlertTitle>
      <AlertDescription className="flex flex-col gap-3">
        <p>
          Bạn chưa xác nhận {held} trong hộp OctaP. Chúng đang được giữ cho đơn
          này: ký lại để thanh toán tiếp, hoặc huỷ để dùng lại ngay.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onSignAgain} disabled={disabled || cancelling}>
            Ký lại
          </Button>
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={disabled || cancelling}
          >
            {cancelling && <Loader2 className="animate-spin" aria-hidden />}
            Huỷ
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}
