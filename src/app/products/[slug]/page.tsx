import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ConfigNotice } from "@/components/config-notice";
import { ProductCard } from "@/components/product-card";
import { VariantPicker } from "@/components/product/variant-picker";
import { categoryLabel, genderLabel } from "@/lib/catalog";
import { missingServerEnv } from "@/lib/env";
import { getProductBySlug, listProducts } from "@/lib/products";
import { isSupabaseConfigured } from "@/lib/supabase/server";

// Stock changes with every order: always read it live.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = isSupabaseConfigured() ? await getProductBySlug(slug).catch(() => null) : null;
  return { title: `${product?.name ?? "Sản phẩm"} | Thread & Co.` };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  if (!isSupabaseConfigured()) return <ConfigNotice missing={missingServerEnv()} />;
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = (
    await listProducts({ gender: product.gender, category: product.category, q: "", sort: "featured" }).catch(() => [])
  )
    .filter((p) => p.id !== product.id)
    .slice(0, 4);
  const listing = `/products?${new URLSearchParams({
    ...(product.gender ? { gender: product.gender } : {}),
    category: product.category,
  })}`;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 pt-5 sm:px-5">
      <nav aria-label="Breadcrumb" className="font-heading text-[13px] text-muted-foreground">
        <Link href="/" className="hover:underline">
          Trang chủ Thread &amp; Co.
        </Link>
        {product.gender && (
          <>
            <span className="mx-2">/</span>
            <Link href={`/products?gender=${product.gender}`} className="hover:underline">
              {genderLabel(product.gender)}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <Link href={listing} className="hover:underline">
          {categoryLabel(product.category)}
        </Link>
      </nav>
      <VariantPicker product={product} />
      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-10 flex flex-col gap-5">
          <h2 id="related" className="font-heading text-2xl font-bold">
            Có thể bạn cũng thích
          </h2>
          <div className="grid grid-cols-2 gap-x-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
