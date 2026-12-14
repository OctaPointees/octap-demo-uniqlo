"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const POPULAR = ["Áo khoác", "Parka", "Lông vũ", "Fleece", "Quần", "Blouson"];

/**
 * The header's search: the icon opens a bar right under the header with popular terms. Enter goes
 * to /search; Escape, the ✕ or a click on the backdrop closes it.
 */
export function HeaderSearch({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  // close when the page changes underneath (a suggestion or a submitted search)
  const [shownOn, setShownOn] = useState(pathname);
  if (shownOn !== pathname) {
    setShownOn(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="header-search"
        aria-label="Tìm kiếm"
        className={className}
      >
        <Search className="size-[22px]" strokeWidth={1.6} aria-hidden />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 top-14 z-30 bg-black/30" onClick={() => setOpen(false)} aria-hidden />
          <div id="header-search" className="absolute inset-x-0 top-14 z-40 border-b bg-background shadow-sm">
            <form
              role="search"
              className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4"
              onSubmit={(event) => {
                event.preventDefault();
                const term = q.trim();
                if (term) router.push(`/search?q=${encodeURIComponent(term)}`);
              }}
            >
              <Search className="size-6 shrink-0" strokeWidth={1.6} aria-hidden />
              <input
                ref={input}
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Tìm kiếm theo từ khoá"
                aria-label="Tìm kiếm theo từ khoá"
                enterKeyHint="search"
                className="h-full flex-1 bg-transparent font-heading text-xl outline-none"
              />
              <button type="button" onClick={() => setOpen(false)} aria-label="Đóng tìm kiếm" className="p-1 hover:opacity-60">
                <X className="size-6" strokeWidth={1.6} aria-hidden />
              </button>
            </form>
            <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2 px-4 pb-5">
              <span className="mr-1 font-heading text-sm font-bold">Từ khoá phổ biến</span>
              {POPULAR.map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  onClick={() => setOpen(false)}
                  className="border border-input px-3 py-1.5 font-heading text-sm font-semibold hover:border-black"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
