import Image from "next/image";
import Link from "next/link";

import { FavoriteButton } from "@/components/favorites/favorite-button";
import { QuickView } from "@/components/product/quick-view";
import { genderLabel, type ProductSummary } from "@/lib/catalog";
import { formatVnd } from "@/lib/money";

/** "XS–XXL", the range of sizes on offer. */
function sizeRange(sizes: string[]): string {
  if (sizes.length === 0) return "";
  return sizes.length === 1 ? sizes[0] : `${sizes[0]}–${sizes[sizes.length - 1]}`;
}

/** One product tile: a tall photo with a ♡, then who it's for and its sizes, the name, the price and the colours. */
export function ProductCard({ product }: { product: ProductSummary }) {
  const onSale = product.compareAtMinor !== null && product.compareAtMinor > product.priceMinor;
  return (
    <article className="group flex flex-col" data-product-id={product.id}>
      <Link href={`/products/${product.slug}`} className="flex flex-1 flex-col focus-visible:outline-none">
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          {onSale && (
            <span className="absolute top-2 left-2 bg-white px-1.5 py-0.5 font-heading text-[11px] font-semibold">
              Giảm giá
            </span>
          )}
          {!product.inStock && (
            <span className="absolute bottom-2 left-2 bg-black px-2 py-1 font-heading text-xs font-semibold text-white uppercase">
              Hết hàng
            </span>
          )}
          {product.inStock && (
            <QuickView
              slug={product.slug}
              name={product.name}
              className="absolute inset-x-2 bottom-2 h-10 translate-y-2 opacity-0 transition-all duration-200 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 max-lg:hidden"
            />
          )}
          <FavoriteButton
            className="absolute top-1.5 right-1.5 size-8"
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
        <div className="flex flex-1 flex-col gap-1 pt-2.5 pb-4">
          <ul className="flex gap-1" aria-label={`${product.colors.length} màu`}>
            {product.colors.slice(0, 8).map((color) => (
              <li
                key={color.name}
                title={color.name}
                className="size-3 border border-black/15"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </ul>
          <span className="font-heading text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {genderLabel(product.gender)}
            {product.sizes.length > 0 && `, ${sizeRange(product.sizes)}`}
          </span>
          <h3 className="font-heading text-[15px] leading-snug font-bold group-hover:underline">{product.name}</h3>
          <p className="flex flex-wrap items-baseline gap-x-2 pt-1">
            <span className={onSale ? "font-heading text-lg font-bold text-primary tabular-nums" : "font-heading text-lg font-bold tabular-nums"}>
              {formatVnd(product.priceMinor)}
            </span>
            {onSale && (
              <span className="font-heading text-sm text-muted-foreground tabular-nums line-through">
                {formatVnd(product.compareAtMinor!)}
              </span>
            )}
          </p>
        </div>
      </Link>
    </article>
  );
}
