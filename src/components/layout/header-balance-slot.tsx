"use client";

import { Coins } from "lucide-react";
import Link from "next/link";

import { useMember } from "@/components/auth/member-provider";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPoints } from "@/lib/points";

/**
 * SLOT: header balance chip (OCT-385).
 * Confirmed points, plus a "+N pending" badge while earns are still settling.
 */
export function HeaderBalanceSlot() {
  const { me, loading } = useMember();
  if (!me) return loading ? <Skeleton className="hidden h-6 w-20 md:block" /> : null;

  const { confirmedBalance, pendingEarn } = me.balance;
  return (
    <Link
      href="/account"
      className="hidden h-9 items-center gap-1.5 px-1 font-heading text-[15px] font-semibold transition-opacity hover:opacity-60 md:flex"
      aria-label={`${formatPoints(confirmedBalance)} điểm${pendingEarn > 0 ? `, ${formatPoints(pendingEarn)} đang chờ` : ""}`}
    >
      <Coins className="size-5" strokeWidth={1.6} aria-hidden />
      <span className="tabular-nums">{formatPoints(confirmedBalance)}</span>
      <span className="text-muted-foreground">điểm</span>
      {pendingEarn > 0 && (
        <Badge variant="secondary" className="rounded-none tabular-nums">
          +{formatPoints(pendingEarn)}
        </Badge>
      )}
    </Link>
  );
}
