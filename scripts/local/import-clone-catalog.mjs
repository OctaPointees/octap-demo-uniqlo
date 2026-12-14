// Uniqlo-style demo (private repo only, never the public octap-demo): loads the clone catalogue into the
// local Supabase as the store's catalogue (a copy of it lives next to this file). Run: node --env-file=.env.local scripts/local/import-clone-catalog.mjs
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const source = new URL("./clone-catalog.js", import.meta.url);
const text = readFileSync(source, "utf8");
const catalog = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1));

// Colour names and swatches: the clone's own names, and the store's colour codes for "Màu NN".
const NAMED = {
  "Đen": "#1a1a1a", "Trắng": "#f5f5f5", "Kem": "#efe6d2", "Be": "#d8c3a5", "Be sáng": "#e6d6bd",
  "Be đậm": "#b89b72", "Hồng": "#f2b8c6", "Hồng đào": "#f4a99a", "Nâu": "#6b4a32", "Tím": "#8a6bb8",
  "Tím than": "#2b2f4a", "Xanh lá": "#3f7d4e", "Xanh nhạt": "#a9c7e3", "Xanh rêu": "#5b6b3a", "Xám đậm": "#4a4a4a",
};
const CODES = {
  "00": ["Trắng", "#f5f5f5"], "01": ["Trắng ngà", "#efe9dc"], "02": ["Xám nhạt", "#d0d0d0"], "03": ["Xám", "#a6a6a6"],
  "05": ["Xám", "#9a9a9a"], "06": ["Xám", "#8c8c8c"], "07": ["Xám", "#777"], "08": ["Xám đậm", "#4a4a4a"],
  "09": ["Đen", "#1a1a1a"], "11": ["Hồng nhạt", "#f3c9d2"], "12": ["Hồng", "#ef9fb3"], "15": ["Đỏ nhạt", "#e46d6d"],
  "17": ["Đỏ", "#c8102e"], "18": ["Đỏ", "#b3122a"], "19": ["Đỏ rượu", "#6e1a2b"], "30": ["Be nhạt", "#e8dcc6"],
  "31": ["Be", "#d8c3a5"], "32": ["Be", "#cdb592"], "33": ["Nâu nhạt", "#a8835b"], "34": ["Nâu", "#7a5537"],
  "35": ["Nâu", "#6b4a32"], "36": ["Nâu đậm", "#523624"], "37": ["Nâu đậm", "#4a3122"], "38": ["Nâu đậm", "#3d2a1d"],
  "40": ["Vàng nhạt", "#efe1a7"], "44": ["Vàng", "#e7c14f"], "50": ["Xanh lá nhạt", "#a9c79a"], "55": ["Xanh lá", "#3f7d4e"],
  "56": ["Ô liu", "#6b6b3a"], "57": ["Ô liu", "#5b6b3a"], "58": ["Xanh rêu đậm", "#3b4a2c"], "60": ["Xanh nhạt", "#a9c7e3"],
  "61": ["Xanh nhạt", "#9dbbdb"], "62": ["Xanh dương", "#6f98c6"], "63": ["Xanh dương", "#5a85b8"], "64": ["Xanh dương", "#4a74a8"],
  "65": ["Xanh dương", "#3c629a"], "66": ["Xanh dương", "#335588"], "67": ["Xanh đậm", "#2c4673"], "68": ["Xanh navy", "#24365c"],
  "69": ["Xanh navy", "#1f2a44"], "70": ["Tím nhạt", "#c7b6db"], "71": ["Tím", "#8a6bb8"],
};
/**
 * Every photo is served from public/local-clone: the clone's own files (/assets/products/…) and the
 * CDN photos, saved by file name under public/local-clone/cdn.
 */
function imageOf(url) {
  if (url.startsWith("/assets/")) return url.replace("/assets/", "/local-clone/");
  return `/local-clone/cdn/${new URL(url).pathname.split("/").pop()}`;
}

function colourOf(variant) {
  if (NAMED[variant.name]) return [variant.name, NAMED[variant.name]];
  // "Mặc định" (default): the real colour code is in the photo's file name, e.g. 478230_09.jpg is 09, black
  const fromFile = variant.name === "Mặc định" ? /_(\d{2})\.jpg/.exec(variant.large)?.[1] : undefined;
  if (fromFile && CODES[fromFile]) return CODES[fromFile];
  if (CODES[variant.code]) return CODES[variant.code];
  return [variant.name === "Mặc định" ? "Mặc định" : `Màu ${variant.code}`, "#c8c8c8"];
}

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

// The original eight stay in the database (orders point at them) but leave the shelves.
{
  const { error } = await supabase.from("products").update({ listed: false }).not("id", "like", "uq-%");
  if (error) throw error;
}

let products = 0;
let variants = 0;
for (const [index, item] of catalog.entries()) {
  const id = `uq-${item.id.toLowerCase()}`;
  const category = /^Quần/i.test(item.title) ? "bottoms" : "outerwear";
  const first = item.variants[0];
  const { error } = await supabase.from("products").upsert({
    id,
    slug: item.id.toLowerCase(),
    category,
    gender: item.gender === "Nam" ? "men" : "women",
    name: item.title,
    description: "",
    price_minor: Math.round(item.price),
    compare_at_minor: item.oldPrice ? Math.round(item.oldPrice) : null,
    image_url: imageOf(first?.large ?? item.img),
    listed: true,
  });
  if (error) throw new Error(`${id}: ${error.message}`);
  products++;

  // One row per size and colour, deduplicated by colour name (two codes can share one).
  const seen = new Set();
  const rows = [];
  item.variants.forEach((variant, colourIndex) => {
    const [color, hex] = colourOf(variant);
    if (seen.has(color)) return;
    seen.add(color);
    (item.sizes.length ? item.sizes : ["F"]).forEach((size, sizeIndex) => {
      rows.push({
        id: `${id}-${variant.code}-${size}`.toLowerCase(),
        product_id: id,
        size,
        color,
        color_hex: hex,
        // a few sold-out sizes so the size buttons show both states
        stock: (index + colourIndex + sizeIndex) % 7 === 0 ? 0 : 25,
        sort_order: colourIndex * 10 + sizeIndex,
        image_url: imageOf(variant.large),
      });
    });
  });
  const { error: variantError } = await supabase.from("product_variants").upsert(rows);
  if (variantError) throw new Error(`${id} variants: ${variantError.message}`);
  variants += rows.length;
}
console.log(`imported ${products} products, ${variants} variants; the original products are unlisted`);
