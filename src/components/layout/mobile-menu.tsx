"use client";

import { ChevronRight, Heart, Menu, Package, Search, ShoppingBag, Ticket, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const SECTIONS = [
  {
    title: "Nữ",
    links: [
      { href: "/products?gender=women", label: "Tất cả đồ nữ" },
      { href: "/products?gender=women&category=outerwear", label: "Áo khoác & len" },
      { href: "/products?gender=women&category=bottoms", label: "Quần & váy" },
    ],
  },
  {
    title: "Nam",
    links: [
      { href: "/products?gender=men", label: "Tất cả đồ nam" },
      { href: "/products?gender=men&category=outerwear", label: "Áo khoác & len" },
      { href: "/products?gender=men&category=bottoms", label: "Quần" },
    ],
  },
] as const;

const SHORTCUTS = [
  { href: "/rewards", label: "Ưu đãi & voucher", icon: Ticket },
  { href: "/search", label: "Tìm kiếm", icon: Search },
  { href: "/favorites", label: "Yêu thích", icon: Heart },
  { href: "/cart", label: "Giỏ hàng", icon: ShoppingBag },
  { href: "/orders", label: "Đơn hàng của tôi", icon: Package },
  { href: "/account", label: "Tài khoản thành viên", icon: UserRound },
] as const;

/** The phone menu: a drawer from the left with the women's and men's sections and the shortcuts. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type="button" aria-label="Mở menu" className="-ml-1 flex size-9 items-center justify-center sm:hidden">
          <Menu className="size-6" strokeWidth={1.6} aria-hidden />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[86%] max-w-sm gap-0 overflow-y-auto rounded-none p-0">
        <div className="flex h-14 items-center gap-2 border-b px-5">
          <span className="flex size-8 items-center justify-center bg-primary font-heading text-[13px] font-bold text-white">T&amp;C</span>
          <SheetTitle className="font-heading text-lg font-bold tracking-[0.06em] uppercase">Thread &amp; Co.</SheetTitle>
          <SheetDescription className="sr-only">Danh mục và lối tắt của cửa hàng</SheetDescription>
        </div>
        {SECTIONS.map((section) => (
          <details key={section.title} className="group border-b" open={section.title === "Nữ"}>
            <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-heading text-xl font-bold uppercase">
              {section.title}
              <ChevronRight className="size-5 transition-transform group-open:rotate-90" aria-hidden />
            </summary>
            <ul className="flex flex-col pb-3">
              {section.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} onClick={close} className="block px-7 py-2.5 text-[15px] hover:bg-muted">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
        <ul className="flex flex-col py-2">
          {SHORTCUTS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} onClick={close} className="flex items-center gap-3 px-5 py-3 text-[15px] hover:bg-muted">
                <Icon className="size-5" strokeWidth={1.6} aria-hidden />
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-auto bg-black px-5 py-4 text-sm text-white">
          Thành viên tích điểm mỗi đơn hàng.{" "}
          <Link href="/rewards" onClick={close} className="underline">
            Xem thêm
          </Link>
        </p>
      </SheetContent>
    </Sheet>
  );
}
