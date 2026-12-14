import "server-only";

import { compareSizes, type CatalogFilters, type CategoryId, type GenderId, type ProductDetail, type ProductSummary } from "@/lib/catalog";
import { releaseStaleHolds } from "@/lib/orders/holds";
import { getSupabaseAdmin } from "@/lib/supabase/server";

interface VariantRow {
  id: string;
  size: string;
  color: string;
  color_hex: string;
  stock: number;
  sort_order: number;
  image_url: string | null;
}

interface ProductRow {
  id: string;
  slug: string;
  category: CategoryId;
  gender: GenderId | null;
  compare_at_minor: number | null;
  name: string;
  description: string;
  price_minor: number;
  image_url: string;
  product_variants: VariantRow[];
}

const COLUMNS =
  "id, slug, category, gender, name, description, price_minor, compare_at_minor, image_url, product_variants(id, size, color, color_hex, stock, sort_order, image_url)";

function summary(row: ProductRow): ProductSummary {
  const variants = [...row.product_variants].sort((a, b) => a.sort_order - b.sort_order);
  const colors = new Map<string, { hex: string; imageUrl: string | null }>();
  for (const v of variants) if (!colors.has(v.color)) colors.set(v.color, { hex: v.color_hex, imageUrl: v.image_url });
  const sizes = [...new Set(variants.map((v) => v.size))].sort(compareSizes);
  return {
    id: row.id,
    slug: row.slug,
    category: row.category,
    gender: row.gender,
    name: row.name,
    priceMinor: row.price_minor,
    compareAtMinor: row.compare_at_minor,
    imageUrl: row.image_url,
    inStock: variants.some((v) => v.stock > 0),
    colors: [...colors].map(([name, c]) => ({ name, hex: c.hex, imageUrl: c.imageUrl })),
    sizes,
  };
}

/** The catalogue for the home page, with the URL's category, name search and sort applied. */
export async function listProducts(filters: CatalogFilters): Promise<ProductSummary[]> {
  // stock held by checkouts nobody paid comes back before it is shown
  await releaseStaleHolds();
  let query = getSupabaseAdmin().from("products").select(COLUMNS).eq("listed", true);
  if (filters.gender) query = query.eq("gender", filters.gender);
  if (filters.category) query = query.eq("category", filters.category);
  // `%` and `_` are wildcards in ilike: escape them so a search matches the text typed
  if (filters.q) query = query.ilike("name", `%${filters.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
  query =
    filters.sort === "price-asc"
      ? query.order("price_minor", { ascending: true })
      : filters.sort === "price-desc"
        ? query.order("price_minor", { ascending: false })
        : query.order("category").order("price_minor", { ascending: true });
  const { data, error } = await query.order("id").returns<ProductRow[]>();
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return (data ?? []).map(summary);
}

/** One product with its variants, by its URL slug; `null` when there is none. */
export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  await releaseStaleHolds();
  const { data, error } = await getSupabaseAdmin()
    .from("products")
    .select(COLUMNS)
    .eq("slug", slug)
    .maybeSingle<ProductRow>();
  if (error) throw new Error(`Could not load product ${slug}: ${error.message}`);
  if (!data) return null;
  const variants = [...data.product_variants].sort((a, b) => a.sort_order - b.sort_order);
  return {
    ...summary(data),
    description: data.description,
    variants: variants.map((v) => ({
      id: v.id,
      size: v.size,
      color: v.color,
      colorHex: v.color_hex,
      stock: v.stock,
      imageUrl: v.image_url,
    })),
  };
}
