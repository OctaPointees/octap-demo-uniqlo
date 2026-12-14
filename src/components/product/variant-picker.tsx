"use client";

import {
  ChevronDown,
  Minus,
  Plus,
  RotateCcw,
  Store,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { MAX_QTY_PER_PRODUCT, useCart } from "@/components/cart/cart-store";
import { FavoriteButton } from "@/components/favorites/favorite-button";
import { cn } from "cn";
import { compareSizes, genderLabel, type ProductDetail } from "@/lib/catalog";
import { formatVnd } from "@/lib/money";

const SERVICES = [
  { icon: Truck, text: "Giao hàng phí cố định cho mọi đơn" },
  { icon: Store, text: "Nhận tại cửa hàng (mô phỏng)" },
  {
    icon: RotateCcw,
    text: "Đổi trả trong 30 ngày, điểm được hoàn theo chính sách",
  },
];

function Accordion({
  title,
  children,
  open = false,
}: {
  title: string;
  children: React.ReactNode;
  open?: boolean;
}) {
  return (
    <details className="group border-b" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-heading text-lg font-bold">
        {title}
        <ChevronDown
          className="size-5 transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="pb-5 text-sm leading-relaxed text-[#4a4a4a]">
        {children}
      </div>
    </details>
  );
}

/**
 * The product page body: the photo of the chosen colour on the left; on the right the name, price,
 * colour swatches (photos), size buttons, quantity, the red add button, services and details.
 */
export function VariantPicker({
  product,
  compact = false,
}: {
  product: ProductDetail;
  compact?: boolean;
}) {
  const colors = [
    ...new Map(
      product.variants.map((v) => [
        v.color,
        { name: v.color, hex: v.colorHex, imageUrl: v.imageUrl },
      ]),
    ).values(),
  ];
  const firstInStock = product.variants.find((v) => v.stock > 0);
  const [color, setColor] = useState(
    firstInStock?.color ?? colors[0]?.name ?? "",
  );
  const sizes = product.variants
    .filter((v) => v.color === color)
    .sort((a, b) => compareSizes(a.size, b.size));
  const oneSize = sizes.length === 1;
  const [size, setSize] = useState<string | null>(
    oneSize ? sizes[0].size : null,
  );
  const variant = sizes.find((v) => v.size === size) ?? null;
  const photo =
    colors.find((c) => c.name === color)?.imageUrl ?? product.imageUrl;

  const { lines } = useCart();
  const [qty, setQty] = useState(1);
  const inCart = variant
    ? (lines.find((line) => line.variantId === variant.id)?.qty ?? 0)
    : 0;
  const limit = variant ? Math.min(variant.stock, MAX_QTY_PER_PRODUCT) : 0;
  const maxQty = Math.max(1, limit - inCart);
  const shownQty = Math.min(qty, maxQty);
  const onSale =
    product.compareAtMinor !== null &&
    product.compareAtMinor > product.priceMinor;

  function chooseColor(next: string) {
    setColor(next);
    const options = product.variants.filter((v) => v.color === next);
    setSize((current) =>
      options.length === 1
        ? options[0].size
        : options.some((v) => v.size === current)
          ? current
          : null,
    );
  }

  return (
    <div
      className={cn(
        "grid gap-8",
        compact
          ? "md:grid-cols-2 md:gap-8"
          : "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-12",
      )}
    >
      <div className="flex flex-col gap-3">
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <Image
            src={photo}
            alt={`${product.name}, ${color}`}
            fill
            priority={!compact}
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover"
          />
        </div>
        {!compact && colors.length > 1 && (
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
            {colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => chooseColor(c.name)}
                aria-label={`Xem màu ${c.name}`}
                className={cn(
                  "relative aspect-[3/4] overflow-hidden bg-muted",
                  c.name === color && "outline-2 outline-black",
                )}
              >
                {c.imageUrl && (
                  <Image
                    src={c.imageUrl}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        className={cn(
          "flex flex-col gap-6",
          !compact && "lg:sticky lg:top-32 lg:self-start",
        )}
      >
        <div className="flex flex-col gap-2">
          <span className="font-heading text-sm font-medium text-muted-foreground uppercase">
            {genderLabel(product.gender)}
          </span>
          {compact ? (
            <h2 className="font-heading text-[26px] leading-tight font-bold">
              {product.name}
            </h2>
          ) : (
            <h1 className="font-heading text-[32px] leading-tight font-bold">
              {product.name}
            </h1>
          )}
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span
              className={cn(
                "font-heading text-3xl font-bold tabular-nums",
                onSale && "text-primary",
              )}
            >
              {formatVnd(product.priceMinor)}
            </span>
            {onSale && (
              <span className="font-heading text-lg text-muted-foreground tabular-nums line-through">
                {formatVnd(product.compareAtMinor!)}
              </span>
            )}
          </p>
          <p className="text-sm text-[#4a4a4a]">
            Thành viên tích điểm OctaP cho mỗi đơn hàng đã thanh toán.
          </p>
        </div>

        <hr className="-mb-1" />
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 font-heading text-base font-bold">
            Màu sắc: <span className="font-medium">{color}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => chooseColor(c.name)}
                aria-pressed={c.name === color}
                aria-label={c.name}
                title={c.name}
                className={cn(
                  "size-10 border p-0.5",
                  c.name === color
                    ? "border-black border-2"
                    : "border-input hover:border-black",
                )}
              >
                <span
                  className="block size-full"
                  style={{ backgroundColor: c.hex }}
                />
              </button>
            ))}
          </div>
        </fieldset>

        {!oneSize && (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 font-heading text-base font-bold">
              Kích cỡ: <span className="font-medium">{size ?? "chọn một"}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {sizes.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSize(v.size)}
                  disabled={v.stock === 0}
                  aria-pressed={v.size === size}
                  className={cn(
                    "h-12 min-w-14 border px-3 font-heading text-base font-semibold",
                    v.size === size
                      ? "border-2 border-black"
                      : "border-input hover:border-black",
                    v.stock === 0 &&
                      "cursor-not-allowed bg-muted text-muted-foreground line-through",
                  )}
                >
                  {v.size}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="flex flex-col gap-3">
          <span className="font-heading text-base font-bold">Số lượng</span>
          <div className="flex h-12 w-36 items-center justify-between border border-input">
            <button
              type="button"
              onClick={() => setQty(shownQty - 1)}
              disabled={shownQty <= 1}
              aria-label="Bớt một"
              className="flex size-12 items-center justify-center disabled:opacity-30"
            >
              <Minus className="size-4" aria-hidden />
            </button>
            <span
              className="font-heading text-lg tabular-nums"
              aria-label="Số lượng"
              aria-live="polite"
            >
              {shownQty}
            </span>
            <button
              type="button"
              onClick={() => setQty(shownQty + 1)}
              disabled={shownQty >= maxQty}
              aria-label="Thêm một"
              className="flex size-12 items-center justify-center disabled:opacity-30"
            >
              <Plus className="size-4" aria-hidden />
            </button>
          </div>
          <p className="text-sm text-muted-foreground" role="status">
            {!variant
              ? "Chọn kích cỡ để xem tình trạng hàng."
              : variant.stock === 0
                ? "Hết hàng ở màu và kích cỡ này."
                : inCart >= limit
                  ? `Giỏ hàng đã có ${limit}, số lượng tối đa.`
                  : variant.stock <= 3
                    ? `Chỉ còn ${variant.stock} sản phẩm.`
                    : "Còn hàng."}
          </p>
        </div>

        <div className="flex gap-2">
          <AddToCartButton
            className="h-14 flex-1 rounded-none font-heading text-lg font-bold uppercase"
            stock={variant?.stock ?? 0}
            qty={shownQty}
            onAdded={() => setQty(1)}
            item={
              variant
                ? {
                    variantId: variant.id,
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    size: variant.size,
                    color: variant.color,
                    priceMinor: product.priceMinor,
                    imageUrl: photo,
                  }
                : null
            }
          />
          <FavoriteButton
            className="size-14 border border-input hover:border-black"
            item={{
              productId: product.id,
              slug: product.slug,
              name: product.name,
              priceMinor: product.priceMinor,
              compareAtMinor: product.compareAtMinor,
              imageUrl: product.imageUrl,
            }}
          />
        </div>

        {compact && (
          <Link
            href={`/products/${product.slug}`}
            className="font-heading text-sm font-bold underline underline-offset-4 hover:no-underline"
          >
            Xem chi tiết sản phẩm
          </Link>
        )}

        {!compact && (
          <ul className="flex flex-col gap-3 bg-muted p-5 text-sm">
            {SERVICES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <Icon
                  className="size-5 shrink-0"
                  strokeWidth={1.6}
                  aria-hidden
                />
                {text}
              </li>
            ))}
          </ul>
        )}

        {!compact && (
          <div className="border-t">
            <Accordion title="Mô tả" open>
              {product.description ||
                "Thiết kế tối giản, chất liệu bền, dễ phối với mọi trang phục hằng ngày."}
            </Accordion>
            <Accordion title="Chất liệu / Cách chăm sóc">
              Xem nhãn trên sản phẩm. Giặt máy ở nhiệt độ thấp, không dùng chất
              tẩy, phơi trong bóng râm.
            </Accordion>
            <Accordion title="Tích điểm thành viên">
              Mỗi đơn đã thanh toán cộng điểm OctaP theo tổng tiền hàng (không
              tính phí giao hàng). Dùng điểm để giảm giá ở bước thanh toán, hoặc
              đổi voucher ở trang Ưu đãi.
            </Accordion>
          </div>
        )}
      </div>
    </div>
  );
}
