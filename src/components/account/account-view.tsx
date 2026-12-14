"use client";

import type { LoyaltyTransactionDto } from "@octap/sdk";
import { ArrowDown, ArrowRight, ArrowUp, RefreshCw, Tag } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { SignInButton } from "@/components/auth/sign-in-button";
import { useMember } from "@/components/auth/member-provider";
import { LevelCard } from "@/components/account/level-card";
import { MyVouchers } from "@/components/rewards/my-vouchers";
import { StatusPill, type PillTone } from "@/components/rewards/status-pill";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";
import { direction, historyLabel, signedPoints } from "@/lib/history";
import { formatPoints } from "@/lib/points";

const dateTime = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" });

const TX_STATUS: Record<string, string> = {
  CONFIRMED: "Đã xác nhận",
  PENDING: "Đang chờ",
  FAILED: "Thất bại",
};

function statusTone(status: LoyaltyTransactionDto["status"]): PillTone {
  return status === "FAILED" ? "negative" : "neutral";
}

/** The page title, its one-line summary and the link to the orders. */
function Intro({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-heading text-[40px] leading-none font-bold uppercase">Thành viên</h1>
        <p className="text-sm text-muted-foreground">
          {signedIn
            ? "Theo dõi số điểm OctaP, lịch sử gần đây và voucher đang có."
            : "Tích điểm trên mọi đơn hàng và đổi lấy voucher khi thanh toán."}
        </p>
      </div>
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline underline-offset-4 hover:no-underline"
      >
        Đơn hàng của tôi <ArrowRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}

function StatCard({
  label,
  badge,
  value,
  note,
}: {
  label: string;
  badge?: ReactNode;
  value: string;
  note?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border bg-card p-5">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        {badge}
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-heading text-4xl font-bold tracking-tight tabular-nums">{value}</span>
        {note && <span className="text-xs text-muted-foreground">{note}</span>}
      </div>
    </div>
  );
}

export function AccountView() {
  const { status } = useAuth();
  const { me, loading, error, refresh } = useMember();
  const signedIn = status === "signed-in";

  let body: ReactNode;
  if (status === "unconfigured") {
    body = (
      <Alert>
        <AlertTitle>Chưa cấu hình đăng nhập</AlertTitle>
        <AlertDescription>Set the NEXT_PUBLIC_OCTAP_* variables in .env.local (see .env.example).</AlertDescription>
      </Alert>
    );
  } else if (status === "signed-out") {
    body = (
      <section className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-6">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Tag className="size-5" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="font-heading text-lg font-semibold">Đăng nhập để xem điểm</h2>
          <p className="text-sm text-muted-foreground">
            Đăng nhập bằng Google, không cần mật khẩu riêng. Tài khoản thành viên OctaP chính là tài khoản của bạn.
          </p>
        </div>
        <SignInButton size="default" />
      </section>
    );
  } else if (error) {
    body = (
      <Alert variant="destructive">
        <AlertTitle>Không tải được tài khoản</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  } else if (!me) {
    body = (
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
    );
  } else {
    const b = me.balance;
    body = (
      <>
        <section className="grid gap-4 sm:grid-cols-3" aria-label="Balance">
          <StatCard
            label="Điểm khả dụng"
            badge={b.confirmedBalance > 0 && <StatusPill tone="brand">Dùng được</StatusPill>}
            value={formatPoints(b.confirmedBalance)}
          />
          <StatCard
            label="Đang chờ"
            value={`+${formatPoints(b.pendingEarn)}`}
            note={
              b.pendingRedemption > 0
                ? `−${formatPoints(b.pendingRedemption)} being redeemed`
                : "Cộng khi điểm của đơn được xác nhận"
            }
          />
          <StatCard
            label="Tổng tích luỹ"
            value={formatPoints(b.lifetimeEarned)}
            note={`${formatPoints(b.lifetimeRedeemed)} redeemed`}
          />
        </section>

        {me.levelCard && <LevelCard card={me.levelCard} />}

        <MyVouchers />

        <section className="overflow-hidden border bg-card" aria-labelledby="history-title">
          <header className="flex items-center justify-between gap-4 border-b px-5 py-4">
            <div>
              <h2 id="history-title" className="font-heading text-xl font-bold">
                Lịch sử
              </h2>
              <p className="text-xs text-muted-foreground">20 giao dịch gần nhất</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={loading}>
              <RefreshCw className={loading ? "animate-spin" : undefined} aria-hidden />
              Làm mới
            </Button>
          </header>
          {me.transactions.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted-foreground">Chưa có giao dịch nào. Đơn hàng đầu tiên sẽ giúp bạn tích điểm.</p>
          ) : (
            <ul className="divide-y">
              {me.transactions.map((tx) => {
                const way = direction(tx);
                return (
                  <li key={tx.id} className="flex items-center gap-4 px-5 py-4">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-full",
                        way === "in"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {way === "in" ? (
                        <ArrowDown className="size-4" aria-hidden />
                      ) : way === "out" ? (
                        <ArrowUp className="size-4" aria-hidden />
                      ) : (
                        <RefreshCw className="size-4" aria-hidden />
                      )}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-sm font-semibold">{historyLabel(tx)}</span>
                      <span className="truncate font-mono text-xs text-muted-foreground">
                        {dateTime.format(new Date(tx.createdAt))}
                        {tx.receiptReference ? ` · ${tx.receiptReference}` : ""}
                      </span>
                    </div>
                    <StatusPill tone={statusTone(tx.status)} dot={false} className="tracking-wide">
                      {TX_STATUS[tx.status] ?? tx.status}
                    </StatusPill>
                    <span
                      className={cn(
                        "w-24 text-right text-base font-semibold tabular-nums",
                        way === "in" && "text-emerald-700 dark:text-emerald-300",
                      )}
                    >
                      {signedPoints(tx)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <p className="text-xs text-muted-foreground">
          Member ID <code className="font-mono">{me.memberId}</code>
        </p>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Intro signedIn={signedIn} />
      {body}
    </div>
  );
}
