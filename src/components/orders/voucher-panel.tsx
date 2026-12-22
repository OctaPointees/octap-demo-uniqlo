"use client";

import { Loader2, TicketPercent, X } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { errorText } from "@/components/rewards/rewards-client";
import { VoucherTicket } from "@/components/rewards/voucher-ticket";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { api, ApiError } from "@/lib/api";
import { formatVnd } from "@/lib/money";
import type { OrderView } from "@/lib/orders/types";
import type { OrderVoucherQuote } from "@/lib/orders/voucher-types";
import { queryKeys } from "@/lib/query-client";

const CLOSED: OrderVoucherQuote = { state: "closed", count: 0, max: 0, options: [] };

/**
 * The vouchers this order can take. The order page starts it together with the order itself, so
 * the panel finds it read (or on its way) instead of asking only once the order has arrived.
 */
export function useOrderVoucherQuote(orderId: string, { enabled = true, onVisit = false } = {}) {
  const { user, expireSession } = useAuth();
  const memberId = user?.memberId ?? "";
  return useQuery({
    queryKey: queryKeys.orderVoucherQuote(memberId, orderId),
    queryFn: () =>
      api.get<OrderVoucherQuote>(`/api/orders/${orderId}/voucher`).catch((e: unknown) => {
        if (e instanceof ApiError && e.status === 401) expireSession();
        return CLOSED;
      }),
    enabled: enabled && memberId !== "",
    // the page reads it again on each visit (a voucher claimed meanwhile shows up), shown from the
    // cache until then; the panel, mounted a moment later, reuses that read
    ...(onVisit ? { staleTime: 0 } : {}),
  });
}

interface VoucherPanelProps {
  order: OrderView;
  onChange: (order: OrderView) => void;
  onBusyChange: (busy: boolean) => void;
  /** While paying: the chosen vouchers are being used and can't be changed. */
  disabled: boolean;
}

/**
 * Chooses the customer's vouchers for this order: up to 3, one of each kind. The Apply vouchers
 * button opens them in a side sheet, drawn as tickets; the sheet stays open to add more until the
 * order is full. Choosing discounts the order at once but signs nothing: all of them are used
 * on-chain together, with one signature, only when the customer presses Pay, so a voucher is
 * never spent on an order nobody pays. Until then each can be removed, from the order itself.
 */
export function VoucherPanel({ order, onChange, onBusyChange, disabled }: VoucherPanelProps) {
  const { user, expireSession } = useAuth();
  const queryClient = useQueryClient();
  const quoteQuery = useOrderVoucherQuote(order.id);
  const quote = quoteQuery.data ?? null;
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  /** The voucher being applied or removed, to show the spinner on its own button. */
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const selected = order.vouchers.filter((v) => v.state === "selected");
  /** Changes whenever a voucher is added or removed, so the list is read again. */
  const selectedKey = selected.map((v) => v.ownershipId).join(",");

  useEffect(() => onBusyChange(busy), [busy, onBusyChange]);
  // unmounted when points are applied or the order is paid: report it idle then
  useEffect(() => () => onBusyChange(false), [onBusyChange]);

  const load = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.orderVoucherQuote(user?.memberId ?? "", order.id),
    });
  }, [queryClient, user?.memberId, order.id]);
  // read again after each change: what a voucher adds depends on the others
  const lastKey = useRef(selectedKey);
  useEffect(() => {
    if (lastKey.current === selectedKey) return;
    lastKey.current = selectedKey;
    load();
  }, [selectedKey, load]);

  /** Runs a change to the order's voucher; resolves to true when it went through. */
  async function run(request: () => Promise<OrderView>): Promise<boolean> {
    if (busy || disabled) return false;
    setBusy(true);
    setError(null);
    try {
      onChange(await request());
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) expireSession();
      setError(errorText(e));
      load();
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function choose(serialCode: string) {
    setPending(serialCode);
    await run(() => api.post<OrderView>(`/api/orders/${order.id}/voucher`, { serialCode }));
    setPending(null);
  }
  async function remove(ownershipId: string) {
    setPending(ownershipId);
    await run(() => api<OrderView>(`/api/orders/${order.id}/voucher`, { method: "DELETE", body: { ownershipId } }));
    setPending(null);
  }

  const canAdd = quote?.state === "open";
  // a full order draws no sheet: close it, so it does not reopen after a voucher is removed
  if (open && !canAdd) setOpen(false);
  const usableCount = quote?.options.filter((option) => option.discountMinor !== null).length ?? 0;
  if (selected.length === 0 && !quote) {
    return (
      <Button variant="outline" size="lg" className="h-12 w-full border-black font-heading text-base font-bold" disabled>
        <Loader2 className="animate-spin" aria-hidden />
        Đang tải voucher…
      </Button>
    );
  }
  if (selected.length === 0 && !canAdd) return null;

  return (
    <div className="flex flex-col gap-3">
      {selected.length > 0 && (
        <section aria-labelledby="use-voucher" className="flex flex-col gap-3 border bg-background p-5">
          <h3
            id="use-voucher"
            className="flex items-center justify-between gap-2 font-heading text-lg font-bold"
          >
            <span className="flex items-center gap-2">
              <TicketPercent className="size-4 text-primary" aria-hidden />
              Voucher
            </span>
            {quote && quote.max > 0 && (
              <span className="tabular-nums">
                {selected.length}/{quote.max}
              </span>
            )}
          </h3>
          <ul className="flex flex-col divide-y">
            {selected.map((voucher) => (
              <li key={voucher.ownershipId} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                <span className="min-w-0 truncate font-semibold">{voucher.title}</span>
                <span className="flex shrink-0 items-center gap-1">
                  <span className="font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                    −{formatVnd(voucher.discountMinor)}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => void remove(voucher.ownershipId)}
                    disabled={busy || disabled}
                    aria-label={`Bỏ ${voucher.title}`}
                  >
                    {pending === voucher.ownershipId ? <Loader2 className="animate-spin" aria-hidden /> : <X aria-hidden />}
                  </Button>
                </span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">
            Voucher chỉ được dùng khi bạn thanh toán. Trước đó bạn vẫn có thể bỏ ra.
          </p>
          {error && !open && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </section>
      )}
      {canAdd && quote && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="lg" className="h-12 w-full border-black font-heading text-base font-bold" disabled={disabled}>
              <TicketPercent aria-hidden />
              {selected.length === 0 ? "Chọn voucher" : "Thêm voucher khác"}
              {usableCount > 0 && (
                <span className="rounded-full bg-primary px-1.5 text-xs font-semibold text-white tabular-nums">
                  {usableCount}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent className="flex flex-col">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <TicketPercent className="size-4" aria-hidden /> Dùng voucher
              </SheetTitle>
              <SheetDescription>
                Dùng tối đa {quote.max} voucher, mỗi loại một cái (đã chọn {quote.count}). Bạn có thể bỏ ra trước khi
                thanh toán.
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {quote.options.length === 0 ? (
                <p className="text-sm text-muted-foreground">Bạn chưa có voucher nào dùng được. Hãy đổi voucher ở trang Ưu đãi.</p>
              ) : (
                <ul className="flex flex-col gap-3" aria-label="Voucher của bạn">
                  {quote.options.map((option) => {
                    const discount = option.discountMinor;
                    return (
                      <VoucherTicket
                        key={option.ownershipId}
                        stubWidth="7.5rem"
                        className={discount === null ? "opacity-60" : undefined}
                        stub={
                          discount === null ? (
                            <span className="text-xs text-muted-foreground">Không áp dụng được</span>
                          ) : (
                            <>
                              <span className="text-sm font-semibold tabular-nums">−{formatVnd(discount)}</span>
                              <Button
                                size="sm"
                                onClick={() => void choose(option.serialCode)}
                                disabled={busy || disabled}
                                aria-label={`Áp dụng ${option.title}`}
                              >
                                {pending === option.serialCode && <Loader2 className="animate-spin" aria-hidden />}
                                Áp dụng
                              </Button>
                            </>
                          )
                        }
                      >
                        <div className="flex min-w-0 flex-col gap-1">
                          <span className="text-sm font-semibold">{option.title}</span>
                          {option.reason ? (
                            <span className="text-xs text-muted-foreground">{option.reason}</span>
                          ) : (
                            <span className="truncate font-mono text-xs text-muted-foreground">{option.serialCode}</span>
                          )}
                        </div>
                      </VoucherTicket>
                    );
                  })}
                </ul>
              )}
            </div>
            <SheetFooter>
              <p className="text-xs text-muted-foreground">
                Voucher giảm tiền được trừ trước, sau đó đến voucher giảm theo phần trăm trên số còn lại. Voucher được
                áp dụng trước điểm và không trừ vào phí giao hàng. Voucher chỉ được dùng khi bạn thanh toán.
              </p>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
