import { BadgePercent, Coins, Crown, Ticket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ConfigNotice } from "@/components/config-notice";
import { HeroVideo } from "@/components/home/hero-video";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product-card";
import { type ProductSummary } from "@/lib/catalog";
import { missingServerEnv } from "@/lib/env";
import { listProducts } from "@/lib/products";
import { isSupabaseConfigured } from "@/lib/supabase/server";

// Products come from Supabase on every request; nothing here is prerendered.
export const dynamic = "force-dynamic";

// LOCAL ONLY: the images live in public/local-clone (git-ignored), copied from ../clone.
const CATEGORIES = [
  {
    src: "/local-clone/home/badge-01.png",
    label: "Nữ",
    href: "/products?gender=women",
  },
  {
    src: "/local-clone/home/badge-02.png",
    label: "Nam",
    href: "/products?gender=men",
  },
  {
    src: "/local-clone/home/badge-05.png",
    label: "Áo khoác",
    href: "/products?category=outerwear",
  },
  {
    src: "/local-clone/home/badge-07.png",
    label: "Quần",
    href: "/products?category=bottoms",
  },
  {
    src: "/local-clone/home/badge-10.png",
    label: "Hàng mới về",
    href: "/products",
  },
  {
    src: "/local-clone/home/badge-18.jpg",
    label: "Giá tốt",
    href: "/products?sort=price-asc",
  },
] as const;

const FEATURE = {
  src: "/local-clone/home/banner-19.jpg",
  href: "/rewards",
  title: "Ưu đãi mùa lễ hội",
  body: "Đổi điểm lấy voucher và giảm giá ngay khi thanh toán.",
} as const;

const STORIES = [
  {
    src: "/local-clone/home/banner-20.jpg",
    href: "/products?gender=women&category=outerwear",
    title: "Áo khoác Nữ",
    body: "Ấm áp, nhẹ nhàng cho ngày đông",
  },
  {
    src: "/local-clone/home/banner-24.jpg",
    href: "/products?gender=men",
    title: "Bộ sưu tập Nam",
    body: "Đơn giản, bền bỉ, dễ phối",
  },
  {
    src: "/local-clone/home/banner-22.jpg",
    href: "/products?gender=women",
    title: "Bộ sưu tập Nữ",
    body: "Mặc đẹp mỗi ngày",
  },
] as const;

const PERKS = [
  {
    icon: Coins,
    title: "Tích điểm",
    body: "Mỗi đơn đã thanh toán cộng điểm vào tài khoản thành viên.",
  },
  {
    icon: BadgePercent,
    title: "Dùng điểm",
    body: "Giảm tiền ngay ở bước thanh toán, 1 điểm = 1 VND.",
  },
  {
    icon: Ticket,
    title: "Đổi voucher",
    body: "Đổi điểm lấy voucher giảm giá ở trang Ưu đãi.",
  },
  {
    icon: Crown,
    title: "Lên hạng",
    body: "Mua nhiều hơn để lên hạng và nhận thêm điểm mỗi đơn.",
  },
] as const;

function SectionTitle({
  id,
  title,
  href,
}: {
  id: string;
  title: string;
  href?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2
        id={id}
        className="font-heading text-[28px] leading-none font-bold sm:text-[32px]"
      >
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="font-heading text-sm font-bold underline underline-offset-4 hover:no-underline"
        >
          Xem tất cả
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const missing = missingServerEnv();
  let products: ProductSummary[] = [];
  let loadError: string | null = null;
  if (isSupabaseConfigured()) {
    try {
      products = await listProducts({
        gender: null,
        category: null,
        q: "",
        sort: "featured",
      });
    } catch (error) {
      loadError = error instanceof Error ? error.message : String(error);
    }
  }
  const onSale = products
    .filter((p) => p.compareAtMinor !== null && p.compareAtMinor > p.priceMinor)
    .slice(0, 8);
  const women = products.filter((p) => p.gender === "women").slice(0, 4);
  const men = products.filter((p) => p.gender === "men").slice(0, 4);

  return (
    <div className="flex flex-col">
      <HeroVideo />

      <div className="flex w-full flex-col gap-16 pt-12">
        {missing.length > 0 && <ConfigNotice missing={missing} />}
        {loadError && (
          <p className="text-sm text-destructive">
            Không tải được sản phẩm: {loadError}
          </p>
        )}

        <section
          aria-labelledby="categories"
          className="flex flex-col gap-6 px-4 sm:px-8"
        >
          <SectionTitle id="categories" title="Tìm theo danh mục" />
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-6 sm:gap-4 sm:px-0">
            {CATEGORIES.map((c, index) => (
              <Reveal key={c.label} delay={index * 60} className="shrink-0">
                <Link
                  href={c.href}
                  className="group flex w-28 flex-col items-center gap-3 sm:w-auto"
                >
                  <span className="relative flex aspect-square w-full items-center justify-center bg-muted transition-colors group-hover:bg-[#e9e9e9]">
                    <Image
                      src={c.src}
                      alt=""
                      width={120}
                      height={120}
                      className="size-3/4 object-contain mix-blend-multiply"
                    />
                  </span>
                  <span className="font-heading text-[15px] font-semibold group-hover:underline">
                    {c.label}
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        <Reveal>
          <Link
            href={FEATURE.href}
            className="group relative block aspect-square w-full overflow-hidden bg-muted sm:aspect-[12/5]"
          >
            <Image
              src={FEATURE.src}
              alt={FEATURE.title}
              fill
              sizes="100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
          </Link>
        </Reveal>

        {onSale.length > 0 && (
          <section
            aria-labelledby="sale"
            className="flex flex-col gap-6 px-2 sm:px-4"
          >
            <div className="px-2 sm:px-4">
              <SectionTitle
                id="sale"
                title="Đang giảm giá"
                href="/products?sort=price-asc"
              />
            </div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-2 lg:grid-cols-4">
              {onSale.map((product, index) => (
                <Reveal key={product.id} delay={(index % 4) * 80}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="stories" className="flex flex-col gap-6">
          <div className="px-4 sm:px-8">
            <SectionTitle id="stories" title="Bộ sưu tập" />
          </div>
          <div className="grid gap-2 px-2 md:grid-cols-3">
            {STORIES.map((story, index) => (
              <Reveal key={story.src} delay={index * 120}>
                <Link href={story.href} className="group flex flex-col gap-3">
                  <span className="relative block aspect-[3/4] overflow-hidden bg-muted">
                    <Image
                      src={story.src}
                      alt={story.title}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="px-2 font-heading text-xl font-bold uppercase group-hover:underline">
                    {story.title}
                  </span>
                  <span className="-mt-2 px-2 text-sm text-[#4a4a4a]">
                    {story.body}
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {women.length > 0 && (
          <section
            aria-labelledby="women"
            className="flex flex-col gap-6 px-2 sm:px-4"
          >
            <div className="px-2 sm:px-4">
              <SectionTitle
                id="women"
                title="Mới cho Nữ"
                href="/products?gender=women"
              />
            </div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-2 lg:grid-cols-4">
              {women.map((product, index) => (
                <Reveal key={product.id} delay={(index % 4) * 80}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {men.length > 0 && (
          <section
            aria-labelledby="men"
            className="flex flex-col gap-6 px-2 sm:px-4"
          >
            <div className="px-2 sm:px-4">
              <SectionTitle
                id="men"
                title="Mới cho Nam"
                href="/products?gender=men"
              />
            </div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-2 lg:grid-cols-4">
              {men.map((product, index) => (
                <Reveal key={product.id} delay={(index % 4) * 80}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          </section>
        )}

        <section
          aria-labelledby="members"
          className="grid gap-8 bg-black px-6 py-14 text-white sm:px-12 lg:grid-cols-[1fr_2fr] lg:items-center"
        >
          <div className="flex flex-col items-start gap-4">
            <h2
              id="members"
              className="font-heading text-4xl leading-none font-bold uppercase"
            >
              Thành viên Thread &amp; Co.
            </h2>
            <p className="text-white/80">
              Miễn phí, đăng nhập bằng Google. Điểm của bạn được OctaP ghi nhận
              minh bạch.
            </p>
            <Link
              href="/rewards"
              className="bg-primary px-8 py-3.5 font-heading text-base font-bold uppercase hover:opacity-90"
            >
              Xem ưu đãi
            </Link>
          </div>
          <ul className="grid gap-px bg-white/15 sm:grid-cols-2">
            {PERKS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4 bg-black p-5">
                <Icon
                  className="size-7 shrink-0 text-primary"
                  strokeWidth={1.6}
                  aria-hidden
                />
                <span className="flex flex-col gap-1">
                  <span className="font-heading text-lg font-bold uppercase">
                    {title}
                  </span>
                  <span className="text-sm text-white/75">{body}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
