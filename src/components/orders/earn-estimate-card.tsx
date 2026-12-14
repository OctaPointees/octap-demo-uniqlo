"use client";

import { useQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";

import { useMember } from "@/components/auth/member-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatVnd } from "@/lib/money";
import {
  earnMultiplierBps,
  estimateEarn,
  formatEarnPercent,
  formatMultiplier,
  MAX_MULTIPLIER_BPS,
  type EarnRate,
} from "@/lib/orders/earn-estimate";
import type { OrderView } from "@/lib/orders/types";
import { formatPoints } from "@/lib/points";
import { queryKeys } from "@/lib/query-client";

/**
 * About how many points this order earns once it is paid. It follows the order: a voucher or
 * points lower the goods total, and with it the estimate. A live campaign and the customer's
 * membership level raise it, their extras added as OctaP adds them. Hidden if the rate can't be
 * read; without the level (it couldn't be read) the estimate leaves its boost out.
 */
export function EarnEstimateCard({ order }: { order: OrderView }) {
  const rate = useQuery({
    queryKey: queryKeys.earnRate(),
    queryFn: () => api.get<EarnRate>("/api/earn-rate", { anonymous: true }),
    // the program's rules change rarely
    staleTime: 5 * 60_000,
  });

  const member = useMember();

  if (rate.isError) return null;

  // wait for the customer's level too, so the number doesn't jump once it arrives
  const ready = rate.data && (member.me || member.error);
  const level = member.me?.level && member.me.level.multiplierBps > 10_000 ? member.me.level : null;
  const points = ready && rate.data ? estimateEarn(order.totalPaidMinor, rate.data, level) : null;
  const multiplier = rate.data ? earnMultiplierBps(rate.data, level) : null;
  const discounted = order.totalPaidMinor < order.subtotalMinor;

  return (
    <section
      aria-labelledby="earn-estimate"
      className="flex flex-col gap-3 overflow-hidden border-l-4 border-primary bg-muted p-6"
    >
      <h2
        id="earn-estimate"
        className="flex items-center gap-2 font-heading text-lg font-bold"
      >
        <Sparkles className="size-5 text-primary" aria-hidden /> Điểm bạn sẽ nhận
      </h2>

      {!rate.data || points === null ? (
        <Skeleton className="h-10 w-40" />
      ) : (
        <>
          <p className="flex items-baseline gap-2">
            <span className="font-heading text-4xl font-bold tracking-tight tabular-nums">
              +{formatPoints(points)}
            </span>
            <span className="text-muted-foreground">điểm</span>
          </p>
          <p className="text-sm text-muted-foreground">
            {points === 0 ? (
              "Giảm giá đã trừ hết tiền hàng nên đơn này không được cộng điểm."
            ) : (
              <>
                Khoảng {formatEarnPercent(rate.data.earnBps)} của{" "}
                <span className="font-medium text-foreground tabular-nums">{formatVnd(order.totalPaidMinor)}</span>
                {discounted ? " (tiền hàng sau giảm giá)" : " (tiền hàng)"}. Phí giao hàng không tích điểm. Điểm được
                cộng khi thanh toán thành công.
              </>
            )}
          </p>
          {(rate.data.campaign || level) && points > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {rate.data.campaign && (
                <span className="bg-primary px-2.5 py-0.5 font-semibold text-white">
                  {formatMultiplier(rate.data.campaign.multiplierBps)} {rate.data.campaign.name}
                </span>
              )}
              {level && (
                <span className="bg-black px-2.5 py-0.5 font-semibold text-white">
                  {formatMultiplier(level.multiplierBps)} hạng {level.name}
                </span>
              )}
              {rate.data.campaign && level && multiplier !== null && (
                <span className="text-muted-foreground">
                  tổng {formatMultiplier(multiplier)}
                  {multiplier === MAX_MULTIPLIER_BPS && ", mức cao nhất"}
                </span>
              )}
            </div>
          )}
          {discounted && points > 0 && (
            <p className="text-xs text-muted-foreground">
              Thanh toán đủ {formatVnd(order.subtotalMinor)} để nhận{" "}
              {formatPoints(estimateEarn(order.subtotalMinor, rate.data, level))} điểm.
            </p>
          )}
        </>
      )}
    </section>
  );
}
