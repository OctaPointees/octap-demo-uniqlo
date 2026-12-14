-- LOCAL ONLY (branch local/uniqlo-style, never pushed): the catalogue imported from ../clone.
-- Gender for the NỮ / NAM menus, a struck-through price, one image per colour, and a flag that hides
-- the original eight products without deleting them (orders still point at their variants).
alter table public.products
  add column if not exists gender           text,
  add column if not exists compare_at_minor bigint check (compare_at_minor is null or compare_at_minor >= 0),
  add column if not exists listed           boolean not null default true;

alter table public.product_variants
  add column if not exists image_url text;
