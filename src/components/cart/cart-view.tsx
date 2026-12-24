"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { MAX_QTY_PER_PRODUCT, setQty, useCart } from "@/components/cart/cart-store";
import { CampaignNotice } from "@/components/orders/campaign-notice";
import { formatVnd } from "@/lib/money";

/** The cart page: the lines on the left, the order summary and the checkout button on the right. */
export function CartView() {
  const { lines, count, subtotalMinor } = useCart();

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pt-8 sm:px-5">
      <h1 className="font-heading text-[40px] leading-none font-bold uppercase">Giỏ hàng</h1>
      {lines.length === 0 ? (
        <div className="mt-8 flex flex-col items-start gap-5 border-t pt-8">
          <p className="text-[#4a4a4a]">Giỏ hàng của bạn đang trống.</p>
          <Link href="/products" className="bg-black px-10 py-4 font-heading text-base font-bold text-white uppercase">
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          <ul className="flex flex-col border-t">
            {lines.map((line) => (
              <li key={line.variantId} className="flex gap-4 border-b py-5">
                <Link href={`/products/${line.slug}`} className="relative aspect-[3/4] w-28 shrink-0 overflow-hidden bg-muted sm:w-32">
                  <Image src={line.imageUrl} alt="" fill sizes="128px" className="object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/products/${line.slug}`} className="font-heading text-lg leading-snug font-bold hover:underline">
                      {line.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setQty(line.variantId, 0)}
                      aria-label={`Xoá ${line.name}`}
                      className="p-1 hover:opacity-60"
                    >
                      <Trash2 className="size-5" strokeWidth={1.6} aria-hidden />
                    </button>
                  </div>
                  <span className="text-sm text-[#4a4a4a]">Màu sắc: {line.color}</span>
                  <span className="text-sm text-[#4a4a4a]">Kích cỡ: {line.size}</span>
                  <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                    <div className="flex h-10 items-center border border-input">
                      <button type="button" onClick={() => setQty(line.variantId, line.qty - 1)} aria-label="Bớt một" className="flex size-10 items-center justify-center">
                        <Minus className="size-4" aria-hidden />
                      </button>
                      <span className="w-8 text-center font-heading tabular-nums">{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty(line.variantId, line.qty + 1)}
                        disabled={line.qty >= MAX_QTY_PER_PRODUCT}
                        aria-label="Thêm một"
                        className="flex size-10 items-center justify-center disabled:opacity-30"
                      >
                        <Plus className="size-4" aria-hidden />
                      </button>
                    </div>
                    <span className="font-heading text-lg font-bold tabular-nums">{formatVnd(line.priceMinor * line.qty)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="flex flex-col gap-4 self-start bg-muted p-6 lg:sticky lg:top-32">
            <h2 className="font-heading text-xl font-bold uppercase">Tóm tắt đơn hàng | {count} sản phẩm</h2>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt>Tổng tiền hàng</dt>
                <dd className="tabular-nums">{formatVnd(subtotalMinor)}</dd>
              </div>
              <div className="flex justify-between text-[#4a4a4a]">
                <dt>Phí giao hàng</dt>
                <dd>Tính ở bước thanh toán</dd>
              </div>
            </dl>
            <div className="flex justify-between border-t border-black pt-4 font-heading text-xl font-bold">
              <span>Tạm tính</span>
              <span className="tabular-nums">{formatVnd(subtotalMinor)}</span>
            </div>
            <CampaignNotice />
            <p className="text-xs text-[#4a4a4a]">Dùng điểm hoặc voucher OctaP ở bước thanh toán.</p>
            <Link href="/checkout" className="bg-primary py-4 text-center font-heading text-lg font-bold text-white uppercase hover:opacity-90">
              Thanh toán
            </Link>
            <Link href="/products" className="border border-black bg-white py-3.5 text-center font-heading text-base font-bold uppercase">
              Tiếp tục mua sắm
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
