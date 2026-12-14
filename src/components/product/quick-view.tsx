"use client";

import { Eye, Loader2 } from "lucide-react";
import { useState } from "react";

import { VariantPicker } from "@/components/product/variant-picker";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ProductDetail } from "@/lib/catalog";
import { cn } from "@/lib/utils";

/**
 * "Xem nhanh" on a product tile: opens the product's colours, sizes and add-to-cart in a dialog, so the
 * customer can add it without leaving the listing. The detail is fetched when the dialog opens.
 */
export function QuickView({ slug, name, className }: { slug: string; name: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function show(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    setOpen(true);
    setError(null);
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(slug)}`, { cache: "no-store" });
      if (!response.ok) throw new Error((await response.json().catch(() => null))?.error ?? `Lỗi ${response.status}`);
      setProduct((await response.json()) as ProductDetail);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={(event) => void show(event)}
        aria-label={`Xem nhanh ${name}`}
        className={cn(
          "flex items-center justify-center gap-2 bg-white/95 font-heading text-sm font-bold uppercase hover:bg-black hover:text-white",
          className,
        )}
      >
        <Eye className="size-4" aria-hidden />
        Xem nhanh
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto rounded-none p-6 sm:max-w-4xl">
          <DialogTitle className="sr-only">{name}</DialogTitle>
          <DialogDescription className="sr-only">Chọn màu, kích cỡ và thêm vào giỏ hàng</DialogDescription>
          {error ? (
            <p className="py-10 text-center text-sm text-destructive">Không tải được sản phẩm: {error}</p>
          ) : product?.slug === slug ? (
            <VariantPicker product={product} compact />
          ) : (
            <div className="flex h-80 items-center justify-center">
              <Loader2 className="size-6 animate-spin" aria-label="Đang tải" />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
