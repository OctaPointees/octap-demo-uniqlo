import { Search } from "lucide-react";
import Link from "next/link";

import { ProductCard } from "@/components/product-card";
import { parseFilters, type ProductSummary } from "@/lib/catalog";
import { listProducts } from "@/lib/products";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tìm kiếm | Thread & Co." };

const SUGGESTIONS = ["Áo khoác", "Parka", "Quần", "Lông vũ", "Fleece"];

/** A plain GET form: the query lands in ?q= and the results render on the server. */
export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const filters = parseFilters(await searchParams);
  let results: ProductSummary[] = [];
  if (filters.q && isSupabaseConfigured()) results = await listProducts(filters).catch(() => []);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-8 sm:px-5">
      <form action="/search" role="search" className="mx-auto flex h-14 max-w-3xl items-center gap-3 border-b-2 border-black">
        <Search className="size-6 shrink-0" strokeWidth={1.6} aria-hidden />
        <input
          name="q"
          defaultValue={filters.q}
          autoFocus
          placeholder="Tìm kiếm theo từ khoá"
          aria-label="Tìm kiếm theo từ khoá"
          className="h-full flex-1 bg-transparent font-heading text-xl outline-none"
        />
      </form>
      {!filters.q ? (
        <div className="mx-auto mt-8 flex max-w-3xl flex-col gap-3">
          <h2 className="font-heading text-lg font-bold">Từ khoá phổ biến</h2>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="border border-input px-4 py-2 font-heading text-sm font-semibold hover:border-black">
                {s}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <>
          <p className="mt-8 font-heading text-lg">
            {results.length} kết quả cho “<strong>{filters.q}</strong>”
          </p>
          <div className="mt-5 grid grid-cols-2 gap-x-3 lg:grid-cols-4">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
