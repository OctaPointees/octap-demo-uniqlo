import { getProductBySlug } from "@/lib/products";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** One product with its variants and stock, for the listing's quick view. Public, like the product page. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!isSupabaseConfigured()) return Response.json({ error: "The store database isn't configured." }, { status: 503 });
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) return Response.json({ error: "Không tìm thấy sản phẩm." }, { status: 404 });
  return Response.json(product, { headers: { "cache-control": "no-store" } });
}
