"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { cn } from "cn";
import { CATEGORIES, filtersHref, type CatalogFilters, type SortId } from "@/lib/catalog";

const SORT_LABELS: Record<SortId, string> = {
  featured: "Nổi bật",
  "price-asc": "Giá: thấp đến cao",
  "price-desc": "Giá: cao đến thấp",
};

/**
 * The listing's controls: a search within the list and the sort on one row, then the category chips.
 * Every change is a new URL, so a filtered view can be shared or reloaded.
 */
export function CatalogControls({
  filters,
  categories,
}: {
  filters: CatalogFilters;
  /** The categories that have products in this listing. */
  categories: readonly string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(filters.q);

  const go = (next: Partial<CatalogFilters>) =>
    startTransition(() => router.push(filtersHref({ ...filters, ...next }), { scroll: false }));

  const chips = [{ id: null, label: "Tất cả" }, ...CATEGORIES.filter((c) => categories.includes(c.id))];

  return (
    <div className={cn("flex flex-col gap-4", pending && "opacity-70")}>
      <div className="flex flex-wrap items-center gap-3">
        <form
          role="search"
          className="flex h-10 min-w-0 flex-1 items-center gap-2 border border-input px-3"
          onSubmit={(event) => {
            event.preventDefault();
            go({ q: q.trim() });
          }}
        >
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Tìm kiếm trong danh mục sản phẩm"
            aria-label="Tìm kiếm trong danh mục sản phẩm"
            className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </form>
        <label className="flex items-center gap-2 font-heading text-sm font-semibold">
          <span className="text-muted-foreground">Sắp xếp theo</span>
          <select
            value={filters.sort}
            onChange={(event) => go({ sort: event.target.value as SortId })}
            className="h-10 border border-input bg-background px-2 text-sm"
          >
            {(Object.keys(SORT_LABELS) as SortId[]).map((id) => (
              <option key={id} value={id}>
                {SORT_LABELS[id]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <nav aria-label="Loại sản phẩm" className="flex flex-wrap gap-2">
        {chips.map((chip) => {
          const active = filters.category === chip.id;
          return (
            <Link
              key={chip.id ?? "all"}
              href={filtersHref({ ...filters, category: chip.id })}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={cn(
                "border px-4 py-2 font-heading text-[13px] font-semibold",
                active ? "border-black bg-black text-white" : "border-input hover:border-black",
              )}
            >
              {chip.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
