"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { SignInButton } from "@/components/auth/sign-in-button";
import { CampaignNotice } from "@/components/orders/campaign-notice";
import Image from "next/image";
import { clearCart, useCart } from "@/components/cart/cart-store";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { api, ApiError } from "@/lib/api";
import { formatVnd } from "@/lib/money";
import { queryKeys } from "@/lib/query-client";
import type { CreateOrderBody, OrderView, ShippingDetails } from "@/lib/orders/types";
import { checkShipping, SHIPPING_FEE_MINOR, type ShippingField } from "@/lib/shipping";

const STEPS = ["Giao hàng", "Thanh toán", "Hoàn tất"] as const;

/** 1 Giao hàng · 2 Thanh toán · 3 Hoàn tất: payment happens on the order page, after the order exists. */
export function CheckoutSteps({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol className="flex items-center gap-2 font-heading text-sm font-bold uppercase sm:gap-4">
      {STEPS.map((step, index) => (
        <li key={step} className="flex items-center gap-2 sm:gap-4">
          <span className={index <= current ? "flex items-center gap-2" : "flex items-center gap-2 text-muted-foreground"}>
            <span
              className={
                index <= current
                  ? "flex size-7 items-center justify-center rounded-full bg-black text-white"
                  : "flex size-7 items-center justify-center rounded-full border border-input"
              }
            >
              {index + 1}
            </span>
            {step}
          </span>
          {index < STEPS.length - 1 && <span className="h-px w-6 bg-input sm:w-12" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}

const FIELDS: { field: ShippingField; label: string; autoComplete: string; type?: string; placeholder: string }[] = [
  { field: "recipientName", label: "Họ và tên người nhận", autoComplete: "name", placeholder: "Nguyễn Văn A" },
  { field: "phone", label: "Số điện thoại", autoComplete: "tel", type: "tel", placeholder: "0912 345 678" },
  {
    field: "address",
    label: "Địa chỉ giao hàng",
    autoComplete: "street-address",
    placeholder: "12 Lý Thường Kiệt, phường Trần Hưng Đạo, quận Hoàn Kiếm, Hà Nội",
  },
];

/** The last address this member ordered to, kept in this browser only. */
const shippingKey = (memberId: string) => `thread-co:shipping:${memberId}`;

const EMPTY_SHIPPING: ShippingDetails = { recipientName: "", phone: "", address: "" };
const noSubscription = () => () => {};

function parseSavedShipping(raw: string | null): ShippingDetails | null {
  try {
    const saved = JSON.parse(raw ?? "null") as Partial<ShippingDetails> | null;
    if (!saved || typeof saved !== "object") return null;
    const { recipientName, phone, address } = saved;
    if (typeof recipientName !== "string" || typeof phone !== "string" || typeof address !== "string") return null;
    return { recipientName, phone, address };
  } catch {
    return null;
  }
}

/**
 * Reviews the cart, takes the recipient's details and places a pending order. Payment happens on
 * the order page, where the server's own totals (shipping included) are shown.
 */
export function CheckoutView() {
  const { lines, count, subtotalMinor } = useCart();
  const { status, user, expireSession } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const memberId = user?.memberId ?? null;
  // the member's last address fills the form until they type: read from this browser only
  const savedRaw = useSyncExternalStore(
    noSubscription,
    () => {
      try {
        return memberId ? localStorage.getItem(shippingKey(memberId)) : null;
      } catch {
        return null; // storage blocked: the form starts empty
      }
    },
    () => null,
  );
  const saved = useMemo(() => parseSavedShipping(savedRaw), [savedRaw]);
  const [edited, setEdited] = useState<ShippingDetails | null>(null);
  const shipping = edited ?? saved ?? EMPTY_SHIPPING;
  const setField = (field: ShippingField, value: string) => setEdited({ ...shipping, [field]: value });
  const [fieldError, setFieldError] = useState<{ field: ShippingField; message: string } | null>(null);

  async function placeOrder() {
    if (placing) return;
    // the server checks again; this only shows a mistake before the round trip
    const checked = checkShipping(shipping);
    if (!checked.ok) {
      setFieldError({ field: checked.field, message: checked.message });
      document.getElementById(`shipping-${checked.field}`)?.focus();
      return;
    }
    setFieldError(null);
    setPlacing(true);
    setError(null);
    try {
      const body: CreateOrderBody = {
        items: lines.map((line) => ({ variantId: line.variantId, qty: line.qty })),
        shipping: checked.details,
      };
      const order = await api.post<OrderView>("/api/orders", body);
      if (user) {
        try {
          localStorage.setItem(shippingKey(user.memberId), JSON.stringify(checked.details));
        } catch {
          // storage full or blocked: the next order just starts empty
        }
      }
      // the cached order list doesn't have it yet: without this, Orders shows the old list for a while
      if (user) void queryClient.invalidateQueries({ queryKey: queryKeys.orders(user.memberId), exact: true });
      clearCart();
      router.push(`/orders/${order.id}`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) expireSession();
      setError(e instanceof Error ? e.message : String(e));
      setPlacing(false);
    }
  }

  if (count === 0) {
    return (
      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-5 px-4 pt-8 sm:px-5">
        <h1 className="font-heading text-[40px] leading-none font-bold uppercase">Thanh toán</h1>
        <p className="text-[#4a4a4a]">Giỏ hàng của bạn đang trống.</p>
        <Link href="/products" className="bg-black px-10 py-4 font-heading text-base font-bold text-white uppercase">
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 pt-8 sm:px-5">
      <div className="flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-[40px] leading-none font-bold uppercase">Thanh toán</h1>
        <CheckoutSteps current={0} />
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
        <section aria-labelledby="shipping-heading" className="flex flex-col gap-5">
          <h2 id="shipping-heading" className="font-heading text-2xl font-bold">
            Thông tin giao hàng
          </h2>
          {FIELDS.map(({ field, label, autoComplete, type, placeholder }) => {
            const invalid = fieldError?.field === field;
            return (
              <label key={field} className="flex flex-col gap-2 text-sm">
                <span className="font-heading text-base font-bold">{label}</span>
                {field === "address" ? (
                  <textarea
                    id={`shipping-${field}`}
                    rows={3}
                    value={shipping[field]}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    aria-invalid={invalid}
                    aria-describedby={invalid ? "shipping-error" : undefined}
                    onChange={(event) => setField(field, event.target.value)}
                    className="border border-input bg-transparent px-3 py-2.5 focus:border-black focus:outline-none aria-invalid:border-primary"
                  />
                ) : (
                  <input
                    id={`shipping-${field}`}
                    type={type ?? "text"}
                    value={shipping[field]}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    inputMode={field === "phone" ? "tel" : undefined}
                    aria-invalid={invalid}
                    aria-describedby={invalid ? "shipping-error" : undefined}
                    onChange={(event) => setField(field, event.target.value)}
                    className="h-12 border border-input bg-transparent px-3 focus:border-black focus:outline-none aria-invalid:border-primary"
                  />
                )}
                {invalid && (
                  <span id="shipping-error" className="text-sm text-primary" role="alert">
                    {fieldError.message}
                  </span>
                )}
              </label>
            );
          })}
          <div className="flex flex-col gap-2 border-t pt-5">
            <h2 className="font-heading text-2xl font-bold">Phương thức giao hàng</h2>
            <p className="flex justify-between border-2 border-black px-4 py-3.5 font-heading text-base font-semibold">
              <span>Giao hàng tiêu chuẩn (không tích điểm)</span>
              <span className="tabular-nums">{formatVnd(SHIPPING_FEE_MINOR)}</span>
            </p>
          </div>
        </section>

        <aside className="flex flex-col gap-4 self-start bg-muted p-6 lg:sticky lg:top-32">
          <h2 className="font-heading text-xl font-bold uppercase">Tóm tắt đơn hàng | {count} sản phẩm</h2>
          <ul className="flex flex-col gap-3 border-b pb-4">
            {lines.map((line) => (
              <li key={line.variantId} className="flex gap-3">
                <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden bg-white">
                  <Image src={line.imageUrl} alt="" fill sizes="56px" className="object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col text-sm">
                  <span className="truncate font-heading font-bold">{line.name}</span>
                  <span className="text-[#4a4a4a]">
                    {line.color} · {line.size} · ×{line.qty}
                  </span>
                </div>
                <span className="font-heading text-sm font-semibold tabular-nums">{formatVnd(line.priceMinor * line.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt>Tổng tiền hàng</dt>
              <dd className="tabular-nums">{formatVnd(subtotalMinor)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Phí giao hàng</dt>
              <dd className="tabular-nums">{formatVnd(SHIPPING_FEE_MINOR)}</dd>
            </div>
          </dl>
          <div className="flex justify-between border-t border-black pt-4 font-heading text-xl font-bold">
            <span>Tổng cộng</span>
            <span className="tabular-nums">{formatVnd(subtotalMinor + SHIPPING_FEE_MINOR)}</span>
          </div>
          <CampaignNotice />
          <p className="text-xs text-[#4a4a4a]">Ở bước tiếp theo bạn có thể dùng điểm hoặc voucher OctaP để giảm tiền hàng.</p>

          {error && (
            <Alert variant="destructive" className="rounded-none">
              <AlertTitle>Không đặt được đơn hàng</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {status === "signed-in" ? (
            <button
              type="button"
              onClick={() => void placeOrder()}
              disabled={placing}
              className="flex items-center justify-center gap-2 bg-primary py-4 font-heading text-lg font-bold text-white uppercase hover:opacity-90 disabled:opacity-50"
            >
              {placing && <Loader2 className="size-5 animate-spin" aria-hidden />}
              {placing ? "Đang đặt hàng…" : "Đặt hàng và thanh toán"}
            </button>
          ) : status === "unconfigured" ? (
            <p className="text-sm text-[#4a4a4a]">Cửa hàng chưa mở đăng nhập thành viên nên chưa đặt hàng được.</p>
          ) : (
            <div className="flex flex-col gap-3 border border-black bg-white p-4">
              <p className="text-sm">Đăng nhập thành viên để đặt hàng và tích điểm cho đơn này.</p>
              <SignInButton size="default" />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
