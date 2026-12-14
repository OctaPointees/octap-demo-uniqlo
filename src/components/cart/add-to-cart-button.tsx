"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";

import { addToCart, MAX_QTY_PER_PRODUCT, useCart, type CartLine } from "@/components/cart/cart-store";
import { Button } from "@/components/ui/button";

interface AddToCartButtonProps {
  /** The chosen variant, or `null` until a size and colour are picked. */
  item: Omit<CartLine, "qty"> | null;
  /** The variant's stock: the cart never holds more than this. */
  stock: number;
  /** How many to add in one press. */
  qty?: number;
  /** Called after the item is added. */
  onAdded?: () => void;
  className?: string;
}

export function AddToCartButton({ item, stock, qty = 1, onAdded, className }: AddToCartButtonProps) {
  const { lines } = useCart();
  const [added, setAdded] = useState(false);
  const inCart = item ? (lines.find((line) => line.variantId === item.variantId)?.qty ?? 0) : 0;
  const limit = Math.min(stock, MAX_QTY_PER_PRODUCT);
  const full = !!item && inCart + qty > limit;

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1200);
    return () => window.clearTimeout(timer);
  }, [added]);

  const label = !item
    ? "Chọn kích cỡ"
    : stock === 0
      ? "Hết hàng"
      : full
        ? inCart >= limit
          ? "Đã đạt giới hạn"
          : `Chỉ còn thêm được ${limit - inCart}`
        : added
          ? "Đã thêm vào giỏ"
          : "Thêm vào giỏ hàng";

  return (
    <Button
      size="lg"
      className={className}
      variant={added ? "secondary" : "default"}
      disabled={!item || stock === 0 || full}
      onClick={() => {
        if (!item) return;
        addToCart(item, qty);
        setAdded(true);
        onAdded?.();
      }}
      aria-label={item ? `Thêm ${item.name}, ${item.size}, ${item.color} vào giỏ hàng` : undefined}
    >
      {added ? <Check aria-hidden /> : <ShoppingBag aria-hidden />}
      {label}
    </Button>
  );
}
