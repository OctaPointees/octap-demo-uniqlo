"use client";

import { Heart, Search, ShoppingBag, Ticket } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { useCart } from "@/components/cart/cart-store";
import { useFavorites } from "@/components/favorites/favorites-store";
import { HeaderAccountSlot, HeaderBalanceSlot } from "@/components/layout/slots";
import { cn } from "@/lib/utils";

const MENU = [
  { href: "/rewards", label: "Ưu đãi", match: (path: string) => path.startsWith("/rewards") },
  { href: "/products?gender=women", label: "Nữ", gender: "women" },
  { href: "/products?gender=men", label: "Nam", gender: "men" },
] as const;

/** The store's mark: a red square and the name, set in the heading face. */
export function StoreLogo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Thread & Co., trang chủ">
      <span className="flex size-8 items-center justify-center bg-primary font-heading text-[13px] leading-none font-bold text-white">
        T&amp;C
      </span>
      <span className="hidden font-heading text-lg font-bold tracking-[0.06em] uppercase sm:inline">Thread &amp; Co.</span>
    </Link>
  );
}

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute -top-1.5 -right-2 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-4 font-bold text-white tabular-nums">
      {count}
    </span>
  );
}

const ICON = "relative flex size-9 items-center justify-center text-foreground transition-opacity hover:opacity-60";

/**
 * Store header: the logo, ƯU ĐÃI · NỮ · NAM, and the icons (search, vouchers, account, favourites,
 * cart with its count), over a black notice bar.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const params = useSearchParams();
  const { count } = useCart();
  const favorites = useFavorites();

  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="border-b">
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-3 px-3 sm:gap-6 sm:px-5">
          <StoreLogo />
          <nav aria-label="Danh mục" className="flex h-full items-stretch gap-3 font-heading whitespace-nowrap sm:gap-5 text-[15px] font-bold tracking-[0.06em] uppercase">
            {MENU.map((item) => {
              const current =
                "gender" in item
                  ? pathname.startsWith("/products") && params.get("gender") === item.gender
                  : item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "flex items-center border-b-2 pt-0.5",
                    current ? "border-foreground" : "border-transparent hover:border-foreground/30",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center sm:gap-2">
            <Link href="/search" className={cn(ICON, "hidden min-[400px]:flex")} aria-label="Tìm kiếm">
              <Search className="size-[22px]" strokeWidth={1.6} aria-hidden />
            </Link>
            <Link href="/rewards" className={cn(ICON, "hidden sm:flex")} aria-label="Ưu đãi và voucher">
              <Ticket className="size-[22px]" strokeWidth={1.6} aria-hidden />
            </Link>
            <HeaderBalanceSlot />
            <HeaderAccountSlot />
            <Link href="/favorites" className={ICON} aria-label={`Yêu thích, ${favorites.count} sản phẩm`}>
              <Heart className="size-[22px]" strokeWidth={1.6} aria-hidden />
              <CountBadge count={favorites.count} />
            </Link>
            <Link href="/cart" className={ICON} aria-label={`Giỏ hàng, ${count} sản phẩm`}>
              <ShoppingBag className="size-[22px]" strokeWidth={1.6} aria-hidden />
              <CountBadge count={count} />
            </Link>
          </div>
        </div>
      </div>
      <p className="bg-black px-4 py-2.5 text-center font-heading text-[13px] font-semibold tracking-[0.04em] text-white">
        THÀNH VIÊN TÍCH ĐIỂM MỖI ĐƠN HÀNG. Dùng điểm để giảm giá khi thanh toán, hoặc đổi lấy voucher.{" "}
        <Link href="/rewards" className="underline underline-offset-2">
          Xem thêm!
        </Link>
      </p>
    </header>
  );
}
