"use client";

import { CalendarClock, Check, CheckCircle2, Loader2, TicketPercent } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { useClaim, type ClaimStep } from "@/components/rewards/use-claim";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "cn";
import { formatPoints } from "@/lib/points";
import { describeDiscount, hasStarted, type CatalogVoucher } from "@/lib/rewards/types";

const date = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" });
const dateTime = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" });

/** The longest a browser timer can wait (about 24.8 days); a later start is checked on the next visit. */
const MAX_TIMER_MS = 2_147_483_647;

/**
 * Whether claims for the voucher are open, turning true by itself at `startsAt` while the page
 * stays open, so a scheduled card becomes claimable without a reload.
 */
function useHasStarted(voucher: CatalogVoucher): boolean {
  const [started, setStarted] = useState(() => hasStarted(voucher));
  useEffect(() => {
    if (!voucher.startsAt) return;
    const wait = Date.parse(voucher.startsAt) - Date.now();
    if (!Number.isFinite(wait) || wait > MAX_TIMER_MS) return;
    const timer = window.setTimeout(() => setStarted(true), Math.max(0, wait));
    return () => window.clearTimeout(timer);
  }, [voucher.startsAt]);
  return started;
}

const STEP_LABEL: Partial<Record<ClaimStep["kind"], string>> = {
  reserving: "Đang giữ chỗ…",
  signing: "Đang ký…",
  confirming: "Đang xác minh…",
};

function validity(v: CatalogVoucher): string | null {
  if (v.validForDays) return `Dùng trong ${v.validForDays} ngày sau khi đổi`;
  if (v.expiresAt) return `Hạn dùng đến ${date.format(new Date(v.expiresAt))}`;
  return null;
}

/** How long the button says "Claimed" after a claim, so it can't be pressed again at once. */
const CLAIMED_MS = 3000;

/** The footer button: full width and flush with the card's edges. */
const FOOTER_BUTTON = "h-12 w-full rounded-none font-heading text-lg font-bold uppercase";

/**
 * One catalog voucher with its claim button.
 * `held` is how many of it the member holds, counted like Core's per-member limit
 * (every status except CANCELLED); null while signed out or loading.
 */
export function VoucherCard({
  voucher,
  held,
}: {
  voucher: CatalogVoucher;
  held: number | null;
}) {
  const { status } = useAuth();
  const { step, busy, claim } = useClaim(voucher.id);
  const [claimed, setClaimed] = useState(false);
  const started = useHasStarted(voucher);
  /** When claims open, for a scheduled voucher. */
  const opens = !started && voucher.startsAt ? dateTime.format(new Date(voucher.startsAt)) : null;

  useEffect(() => {
    if (!claimed) return;
    const timer = window.setTimeout(() => setClaimed(false), CLAIMED_MS);
    return () => window.clearTimeout(timer);
  }, [claimed]);

  async function onClaim() {
    if (await claim()) setClaimed(true);
  }
  const discount = describeDiscount(
    voucher.discountType,
    voucher.discountValue,
  );
  const soldOut = voucher.remaining === 0;
  const atLimit =
    voucher.perMemberLimit !== null &&
    held !== null &&
    held >= voucher.perMemberLimit;

  return (
    <Card
      data-voucher-id={voucher.id}
      data-scheduled={opens ? "" : undefined}
      // a scheduled voucher reads as not yet open: dashed edge, muted icon
      className={cn("overflow-hidden rounded-none", opens && "border-dashed")}
    >
      <div
        className={cn(
          "relative -mt-6 flex min-h-32 flex-col justify-between gap-3 px-6 py-5 text-white",
          opens ? "bg-[#767676]" : "bg-primary",
        )}
      >
        <span className="flex items-center gap-2 font-heading text-sm font-bold tracking-[0.12em] uppercase">
          {opens ? <CalendarClock className="size-4" aria-hidden /> : <TicketPercent className="size-4" aria-hidden />}
          Voucher thành viên
        </span>
        <span className="font-heading text-5xl leading-none font-bold uppercase">{discount ?? voucher.title}</span>
        {/* the ticket's punched edge */}
        <span className="absolute -bottom-2 left-0 h-4 w-full bg-[radial-gradient(circle,var(--background)_5px,transparent_5.5px)] bg-[length:16px_16px] bg-repeat-x" aria-hidden />
      </div>
      <CardHeader className="pt-2">
        <div className="flex items-baseline justify-between gap-3">
          <CardTitle className="font-heading text-xl font-bold">{voucher.title}</CardTitle>
          <span className="shrink-0 text-right">
            <span className="font-heading text-3xl font-bold tabular-nums">
              {formatPoints(voucher.pointsCost)}
            </span>{" "}
            <span className="text-base text-muted-foreground">
              {voucher.pointsCost === 0 ? "miễn phí" : "điểm"}
            </span>
          </span>
        </div>
        {opens && (
          <Badge variant="secondary" className="mt-2 h-auto w-fit gap-1 text-sm">
            <CalendarClock aria-hidden /> Mở từ {opens}
          </Badge>
        )}
        {voucher.description && (
          <CardDescription className="line-clamp-3 text-base">
            {voucher.description}
          </CardDescription>
        )}
      </CardHeader>

      <CardContent className="mt-auto flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        {validity(voucher) && <span>{validity(voucher)}</span>}
        {voucher.perMemberLimit !== null && (
          <Badge variant={atLimit ? "destructive" : "outline"} className="h-auto text-sm">
            Đã đổi: {held !== null ? `${held}` : "0"} /{" "}
            {voucher.perMemberLimit}
          </Badge>
        )}
        {voucher.remaining !== null && (
          <Badge variant="outline" className="h-auto text-sm">Còn {voucher.remaining}</Badge>
        )}
      </CardContent>

      <CardFooter className="flex flex-col items-stretch bg-transparent p-0">
        {opens ? (
          // OctaP refuses a claim before the start, signed in or not: nothing to press yet
          <Button variant="secondary" disabled className={cn(FOOTER_BUTTON, "disabled:opacity-100")}>
            <CalendarClock aria-hidden />
            Mở từ {opens}
          </Button>
        ) : status === "signed-in" ? (
          // Kept clickable at the limit on purpose: the store shows Core's refusal and why.
          <Button
            onClick={() => void onClaim()}
            disabled={busy || soldOut || claimed}
            className={cn(
              FOOTER_BUTTON,
              claimed &&
                "bg-emerald-600 text-white hover:bg-emerald-600 disabled:opacity-100",
            )}
          >
            {busy && <Loader2 className="animate-spin" aria-hidden />}
            {claimed && <Check aria-hidden />}
            {claimed
              ? "Đã đổi"
              : (STEP_LABEL[step.kind] ?? (soldOut ? "Hết lượt" : "Đổi ngay"))}
          </Button>
        ) : (
          <Button variant="ghost" asChild className={FOOTER_BUTTON}>
            <Link href="/account">Đăng nhập để đổi</Link>
          </Button>
        )}
        {/* Why a claim was refused or is still pending, and the code once it is the member's. */}
        <ClaimMessage step={step} />
      </CardFooter>
    </Card>
  );
}

function ClaimMessage({ step }: { step: ClaimStep }) {
  if (step.kind === "done") {
    return (
      <p
        className="flex items-center gap-1.5 px-4 py-3 text-base text-emerald-700 dark:text-emerald-400"
        role="status"
      >
        <CheckCircle2 className="size-4" aria-hidden />
        Đổi thành công. Mã <code className="font-mono">
          {step.claim.serialCode}
        </code>{" "}
        đã có trong Voucher của tôi.
      </p>
    );
  }
  if (step.kind === "pending")
    return (
      <p className="px-4 py-3 text-base text-muted-foreground" role="status">
        {step.message}
      </p>
    );
  if (step.kind === "error")
    return (
      <p className="px-4 py-3 text-base text-destructive" role="alert">
        {step.message}
      </p>
    );
  return null;
}
