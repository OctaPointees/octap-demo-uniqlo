"use client";

import Image from "next/image";
import Link from "next/link";

import { FavoriteButton } from "@/components/favorites/favorite-button";
import { useFavorites } from "@/components/favorites/favorites-store";
import { formatVnd } from "@/lib/money";

/** The hearted products, kept in this browser. */
export function FavoritesView() {
  const { items } = useFavorites();
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-8 sm:px-5">
      <h1 className="font-heading text-[40px] leading-none font-bold uppercase">Danh sách yêu thích</h1>
      {items.length === 0 ? (
        <div className="mt-8 flex flex-col items-start gap-5 border-t pt-8">
          <p className="text-[#4a4a4a]">Chưa có sản phẩm nào. Bấm ♡ trên sản phẩm để lưu lại.</p>
          <Link href="/products" className="bg-black px-10 py-4 font-heading text-base font-bold text-white uppercase">
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 lg:grid-cols-4">
          {items.map((item) => (
            <Link key={item.productId} href={`/products/${item.slug}`} className="group flex flex-col gap-2">
              <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                <Image src={item.imageUrl} alt={item.name} fill sizes="25vw" className="object-cover" />
                <FavoriteButton item={item} className="absolute top-1.5 right-1.5 size-8" />
              </div>
              <span className="font-heading text-[15px] font-bold group-hover:underline">{item.name}</span>
              <span className="font-heading text-lg font-bold tabular-nums">{formatVnd(item.priceMinor)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
