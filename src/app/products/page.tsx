import Link from "next/link";

import { CatalogControls } from "@/components/catalog/catalog-controls";
import { ConfigNotice } from "@/components/config-notice";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product-card";
import { categoryLabel, genderLabel, parseFilters, type ProductSummary } from "@/lib/catalog";
import { missingServerEnv } from "@/lib/env";
import { listProducts } from "@/lib/products";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** The listing: NỮ / NAM (or everything), narrowed by type, a search and a sort, all in the URL. */
export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const missing = missingServerEnv();
  const filters = parseFilters(await searchParams);

  let products: ProductSummary[] = [];
  let all: ProductSummary[] = [];
  let loadError: string | null = null;
  if (isSupabaseConfigured()) {
    try {
      [products, all] = await Promise.all([
        listProducts(filters),
        listProducts({ ...filters, category: null, q: "" }),
      ]);
    } catch (error) {
      loadError = error instanceof Error ? error.message : String(error);
    }
  }

  const typeLabel = filters.category ? categoryLabel(filters.category) : "Tất cả sản phẩm";
  const title = filters.gender ? `${typeLabel} ${genderLabel(filters.gender)}` : typeLabel;
  const categories = [...new Set(all.map((p) => p.category))];

  return (
    <div className="w-full px-4 pt-5 sm:px-8">
      <nav aria-label="Breadcrumb" className="font-heading text-[13px] text-muted-foreground">
        <Link href="/" className="hover:underline">
          Trang chủ Thread &amp; Co.
        </Link>
        {filters.gender && (
          <>
            <span className="mx-2">/</span>
            <Link href={`/products?gender=${filters.gender}`} className="hover:underline">
              {genderLabel(filters.gender)}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-foreground/50">{typeLabel}</span>
      </nav>

      <div className="mt-3 mb-5 flex items-end justify-between gap-4">
        <h1 className="font-heading text-[40px] leading-none font-bold tracking-tight uppercase sm:text-5xl">{title}</h1>
        <span className="font-heading text-sm text-muted-foreground tabular-nums">{products.length} sản phẩm</span>
      </div>

      {missing.length > 0 && <ConfigNotice missing={missing} />}
      {loadError && <p className="text-sm text-destructive">Không tải được sản phẩm: {loadError}</p>}

      <CatalogControls key={JSON.stringify(filters)} filters={filters} categories={categories} />

      {products.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 border-t border-l lg:grid-cols-4 2xl:grid-cols-5">
          {products.map((product, index) => (
            <div key={product.id} className="border-r border-b p-2 sm:p-3">
              <Reveal delay={(index % 4) * 70}>
                <ProductCard product={product} />
              </Reveal>
            </div>
          ))}
        </div>
      ) : (
        !loadError && (
          <p className="mt-10 text-sm text-muted-foreground">
            Không có sản phẩm phù hợp{filters.q ? ` với "${filters.q}"` : ""}.{" "}
            <Link href={filters.gender ? `/products?gender=${filters.gender}` : "/products"} className="underline">
              Xem tất cả
            </Link>
          </p>
        )
      )}
    </div>
  );
}
