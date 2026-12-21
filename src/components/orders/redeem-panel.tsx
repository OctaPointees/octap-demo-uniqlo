"use client";

import { Coins, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { useRefreshMember } from "@/components/auth/member-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { api, ApiError } from "@/lib/api";
import { formatVnd } from "@/lib/money";
import type { OrderView, RedeemQuote } from "@/lib/orders/types";
import { formatPoints } from "@/lib/points";

const POLL_MS = 3000;

/** The points the customer chose, and what they take off. */
export interface PointsChoice {
  points: number;
  discountMinor: number;
}

interface RedeemPanelProps {
  orderId: string;
  /** The order with the discount on it, once an earlier redemption lands. */
  onApplied: (order: OrderView) => void;
  /** The points to spend at Pay: nothing is reserved or signed until then. */
  onChange: (choice: PointsChoice) => void;
  /** True while an earlier redemption is being checked, so the page holds back payment. */
  onBusyChange: (busy: boolean) => void;
  disabled?: boolean;
}

/**
 * "Use points" at checkout: the customer only chooses an amount here. Pay reserves it and OctaP asks
 * once for the points and any voucher together (see `confirmRewards`).
 */
export function RedeemPanel({
  orderId,
  onApplied,
  onChange,
  onBusyChange,
  disabled = false,
}: RedeemPanelProps) {
  const { expireSession } = useAuth();
  const refreshMember = useRefreshMember();
  const [quote, setQuote] = useState<RedeemQuote | null>(null);
  const [points, setPoints] = useState(0);

  const checking = quote?.state === "checking";
  useEffect(() => onBusyChange(checking), [checking, onBusyChange]);
  useEffect(() => () => onBusyChange(false), [onBusyChange]);
  useEffect(() => {
    onChange({ points, discountMinor: points * (quote?.pointValueMinor ?? 0) });
  }, [points, quote?.pointValueMinor, onChange]);
  useEffect(() => () => onChange({ points: 0, discountMinor: 0 }), [onChange]);

  const fetchQuote = useCallback(
    (isActive: () => boolean = () => true) =>
      api.get<RedeemQuote>(`/api/orders/${orderId}/redeem`).then(
        (next) => {
          if (!isActive()) return;
          setQuote(next);
          setPoints((current) => Math.min(current, next.maxPoints));
          if (next.state === "applied") {
            void api
              .get<OrderView>(`/api/orders/${orderId}`)
              .then(onApplied, () => undefined);
            void refreshMember();
          }
        },
        (error: unknown) => {
          if (!isActive()) return;
          if (error instanceof ApiError && error.status === 401)
            expireSession();
        },
      ),
    [orderId, onApplied, refreshMember, expireSession],
  );

  useEffect(() => {
    let active = true;
    void fetchQuote(() => active);
    return () => {
      active = false;
    };
  }, [fetchQuote]);

  useEffect(() => {
    if (!checking) return;
    const timer = window.setInterval(() => void fetchQuote(), POLL_MS);
    return () => window.clearInterval(timer);
  }, [checking, fetchQuote]);

  if (!quote) return <Skeleton className="h-24 w-full" />;
  if (quote.state === "applied" || quote.state === "closed") return null;

  return (
    <section
      aria-labelledby="use-points"
      className="flex flex-col gap-4 border bg-background p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3
          id="use-points"
          className="flex items-center gap-2 font-heading text-lg font-bold"
        >
          <Coins className="size-5" strokeWidth={1.6} aria-hidden />
          Dùng điểm
        </h3>
        <span className="text-xs text-muted-foreground tabular-nums">
          Có {formatPoints(quote.confirmedBalance)} điểm · 1 điểm ={" "}
          {formatVnd(quote.pointValueMinor)}
        </span>
      </div>

      {checking ? (
        <p
          role="status"
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Đang kiểm tra lần dùng điểm trước… Thanh toán sẽ chờ đến khi xác nhận
          xong.
        </p>
      ) : !quote.creditAccountOpen ? (
        <p className="text-sm text-muted-foreground">
          Tài khoản điểm được mở sau lần tích điểm đầu tiên. Hãy hoàn tất một
          đơn hàng để tích điểm, rồi dùng điểm ở lần mua sau.
        </p>
      ) : quote.maxPoints < 1 ? (
        <p className="text-sm text-muted-foreground">
          Bạn chưa có điểm đã xác nhận để dùng.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <Slider
            min={0}
            max={quote.maxPoints}
            step={1}
            value={[points]}
            onValueChange={([value]) => setPoints(value ?? 0)}
            aria-label="Số điểm muốn dùng"
            disabled={disabled}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm tabular-nums">
              Dùng {formatPoints(points)}
              {" điểm, giảm "}
              {formatVnd(points * quote.pointValueMinor)}
            </span>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPoints(0)}
                disabled={disabled || points === 0}
              >
                Không dùng
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPoints(quote.maxPoints)}
                disabled={disabled}
              >
                Tối đa
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
