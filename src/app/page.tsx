import Image from "next/image";
import Link from "next/link";

import { ConfigNotice } from "@/components/config-notice";
import { ProductCard } from "@/components/product-card";
import { type ProductSummary } from "@/lib/catalog";
import { missingServerEnv } from "@/lib/env";
import { listProducts } from "@/lib/products";
import { isSupabaseConfigured } from "@/lib/supabase/server";

// Products come from Supabase on every request; nothing here is prerendered.
export const dynamic = "force-dynamic";

// LOCAL ONLY: the banners live in public/local-clone (git-ignored), copied from ../clone.
const BANNERS = [
  { src: "/local-clone/home/banner-19.jpg", href: "/products", title: "Ưu đãi mùa lễ hội", body: "Tích điểm trên mọi đơn hàng", ratio: "aspect-[5/2]" },
  { src: "/local-clone/home/banner-20.jpg", href: "/products?gender=women&category=outerwear", title: "Áo khoác nữ", body: "Ấm áp cho ngày đông", ratio: "aspect-[2/1]" },
  { src: "/local-clone/home/banner-22.jpg", href: "/products?gender=women", title: "Bộ sưu tập Nữ", body: "Mặc đẹp mỗi ngày", ratio: "aspect-[2/1]" },
  { src: "/local-clone/home/banner-24.jpg", href: "/products?gender=men", title: "Bộ sưu tập Nam", body: "Đơn giản, bền bỉ", ratio: "aspect-[5/2]" },
] as const;

const PERKS = [
  { title: "Tích điểm", body: "Mỗi đơn hàng đã thanh toán cộng điểm vào tài khoản thành viên của bạn." },
  { title: "Dùng điểm", body: "Dùng điểm để giảm tiền ngay ở bước thanh toán, 1 điểm = 1 VND." },
  { title: "Đổi voucher", body: "Đổi điểm lấy voucher giảm giá ở trang Ưu đãi." },
  { title: "Lên hạng", body: "Mua sắm nhiều hơn để lên hạng và nhận thêm điểm cho mỗi đơn." },
] as const;

function Category({ product, label, href }: { product: ProductSummary | undefined; label: string; href: string }) {
  return (
    <Link href={href} className="group flex w-28 shrink-0 flex-col items-center gap-2 sm:w-32">
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {product && <Image src={product.imageUrl} alt="" fill sizes="128px" className="object-cover object-top" />}
      </div>
      <span className="text-center font-heading text-sm font-semibold group-hover:underline">{label}</span>
    </Link>
  );
}

export default async function HomePage() {
  const missing = missingServerEnv();
  let products: ProductSummary[] = [];
  let loadError: string | null = null;
  if (isSupabaseConfigured()) {
    try {
      products = await listProducts({ gender: null, category: null, q: "", sort: "featured" });
    } catch (error) {
      loadError = error instanceof Error ? error.message : String(error);
    }
  }
  const pick = (gender: string, category: string, nth = 0) =>
    products.filter((p) => p.gender === gender && p.category === category)[nth];
  const featured = [...products].sort((a, b) => (b.compareAtMinor ?? 0) - (a.compareAtMinor ?? 0)).slice(0, 8);

  return (
    <div className="flex flex-col">
      <section className="relative aspect-[5/2] w-full overflow-hidden bg-[#e9eef5]">
        <Image src="/local-clone/home/hero-poster.jpg" alt="Mùa lễ hội tại Thread & Co." fill priority sizes="100vw" className="object-cover" />
      </section>

      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-14 px-4 pt-10 sm:px-5">
        {missing.length > 0 && <ConfigNotice missing={missing} />}
        {loadError && <p className="text-sm text-destructive">Không tải được sản phẩm: {loadError}</p>}

        <section aria-labelledby="categories" className="flex flex-col gap-5">
          <h2 id="categories" className="font-heading text-2xl font-bold">
            Tìm theo danh mục
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            <Category product={pick("women", "outerwear")} label="Áo khoác nữ" href="/products?gender=women&category=outerwear" />
            <Category product={pick("women", "outerwear", 5)} label="Tất cả đồ nữ" href="/products?gender=women" />
            <Category product={pick("men", "outerwear")} label="Áo khoác nam" href="/products?gender=men&category=outerwear" />
            <Category product={pick("men", "bottoms")} label="Quần nam" href="/products?gender=men&category=bottoms" />
            <Category product={pick("men", "outerwear", 6)} label="Tất cả đồ nam" href="/products?gender=men" />
            <Category product={featured[0]} label="Đang giảm giá" href="/products?sort=price-asc" />
          </div>
        </section>

        <section className="flex flex-col gap-6">
          {BANNERS.map((banner) => (
            <Link key={banner.src} href={banner.href} className={`group relative block w-full overflow-hidden bg-muted ${banner.ratio}`}>
              <Image src={banner.src} alt={banner.title} fill sizes="100vw" className="object-cover" />
              <span className="absolute bottom-0 left-0 flex flex-col gap-1 bg-white px-3 py-2 sm:px-5 sm:py-4">
                <span className="font-heading text-base leading-none font-bold uppercase group-hover:underline sm:text-2xl">{banner.title}</span>
                <span className="hidden text-sm text-[#4a4a4a] sm:block">{banner.body}</span>
              </span>
            </Link>
          ))}
        </section>

        <section aria-labelledby="members" className="grid gap-px bg-border md:grid-cols-4">
          <h2 id="members" className="sr-only">
            Thành viên Thread &amp; Co.
          </h2>
          {PERKS.map((perk) => (
            <div key={perk.title} className="flex flex-col gap-2 bg-muted p-6">
              <span className="font-heading text-xl font-bold uppercase">{perk.title}</span>
              <span className="text-sm text-[#4a4a4a]">{perk.body}</span>
            </div>
          ))}
        </section>

        {featured.length > 0 && (
          <section aria-labelledby="featured" className="flex flex-col gap-5">
            <div className="flex items-baseline justify-between">
              <h2 id="featured" className="font-heading text-2xl font-bold">
                Sản phẩm nổi bật
              </h2>
              <Link href="/products" className="font-heading text-sm font-semibold underline underline-offset-2">
                Xem tất cả
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-3 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
