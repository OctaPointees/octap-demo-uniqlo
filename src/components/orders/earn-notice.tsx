import { Loader2, RotateCcw } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { EarnFailureReason, EarnView } from "@/lib/orders/types";

const FAILURE: Record<EarnFailureReason, { title: string; body: string }> = {
  budget: {
    title: "Đơn này không được cộng điểm",
    body: "Ngân sách điểm của chương trình đã hết; đơn đã thanh toán nhưng không được cộng điểm.",
  },
  license: {
    title: "Đơn này không được cộng điểm",
    body: "Gói OctaP của cửa hàng hiện không cho phép tích điểm; đơn đã thanh toán nhưng không được cộng điểm.",
  },
  too_small: {
    title: "Đơn này không được cộng điểm",
    body: "Giá trị đơn quá nhỏ để được cộng điểm.",
  },
  chain: {
    title: "Điểm chưa được xác nhận",
    body: "OctaP đã nhận yêu cầu cộng điểm nhưng chưa xác nhận được. Đơn đã thanh toán; bạn có thể thử lại.",
  },
  other: {
    title: "Đơn này không được cộng điểm",
    body: "OctaP từ chối cộng điểm. Đơn đã được thanh toán.",
  },
};

interface EarnNoticeProps {
  earn: EarnView;
  retrying: boolean;
  onRetry: () => void;
}

/** The message under the timeline when the earn needs explaining. */
export function EarnNotice({ earn, retrying, onRetry }: EarnNoticeProps) {
  if (earn.state === "pending") {
    return (
      <p className="text-xs text-muted-foreground">
        Điểm của bạn đang được xác nhận. Lần tích điểm đầu tiên cũng tạo tài khoản thành viên nên có thể lâu hơn
        một chút.
      </p>
    );
  }

  if (earn.state !== "failed" || !earn.reason) return null;
  const copy = FAILURE[earn.reason];
  return (
    <Alert variant={earn.reason === "too_small" ? "default" : "destructive"}>
      <AlertTitle>{copy.title}</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-2">
        <p>{copy.body}</p>
        {earn.message && earn.reason === "other" && <p className="text-xs opacity-80">OctaP: {earn.message}</p>}
        {earn.canRetry && (
          <Button size="sm" variant="outline" onClick={onRetry} disabled={retrying}>
            {retrying ? <Loader2 className="animate-spin" aria-hidden /> : <RotateCcw aria-hidden />}
            Thử cộng điểm lại
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
