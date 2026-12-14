"use client";

import { Heart } from "lucide-react";

import { toggleFavorite, useFavorites, type Favorite } from "@/components/favorites/favorites-store";
import { cn } from "@/lib/utils";

/** The ♡ on a card or a product page: hearts or un-hearts the product in this browser. */
export function FavoriteButton({ item, className, label }: { item: Favorite; className?: string; label?: boolean }) {
  const { has } = useFavorites();
  const on = has(item.productId);
  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(item);
      }}
      aria-pressed={on}
      aria-label={on ? `Bỏ yêu thích ${item.name}` : `Yêu thích ${item.name}`}
      className={cn("flex items-center justify-center gap-2", className)}
    >
      <Heart className={cn("size-5", on && "fill-current")} strokeWidth={1.6} aria-hidden />
      {label && <span>{on ? "Đã yêu thích" : "Yêu thích"}</span>}
    </button>
  );
}
