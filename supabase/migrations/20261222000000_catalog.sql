create table public.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (btrim(name) <> ''),
  published boolean not null default false
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections,
  name text not null check (btrim(name) <> ''),
  description text not null check (btrim(description) <> ''),
  position integer not null default 0,
  published boolean not null default false
);
create index products_collection_idx on public.products(collection_id);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products,
  color_id text not null check (color_id in ('beige', 'earth-brown', 'navy-blue', 'black')),
  size_label text not null check (btrim(size_label) <> ''),
  price_centavos integer not null check (price_centavos >= 0),
  available boolean not null default false,
  unique (product_id, color_id, size_label)
);

-- Only public derivatives belong here. Originals stay in catalog-originals.
insert into storage.buckets (id, name, public, allowed_mime_types)
values ('catalog-photos', 'catalog-photos', true, array['image/webp', 'image/avif']);

create table public.product_images (
  product_id uuid not null references public.products,
  color_id text not null check (color_id in ('beige', 'earth-brown', 'navy-blue', 'black')),
  position integer not null default 0,
  object_path text not null check (object_path ~ '^[a-zA-Z0-9_/-]+\.(webp|avif)$'),
  alt text not null check (btrim(alt) <> ''),
  primary key (product_id, color_id, position)
);

alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;

revoke all on public.collections, public.products, public.product_variants, public.product_images
  from public, anon, authenticated;
grant select on public.collections, public.products, public.product_variants, public.product_images
  to anon, authenticated;

create policy "Published collections" on public.collections for select to anon, authenticated
  using (published);
create policy "Published products in visible collections" on public.products for select to anon, authenticated
  using (published and exists (select from public.collections where id = collection_id));
create policy "Available variants of visible products" on public.product_variants for select to anon, authenticated
  using (available and exists (select from public.products where id = product_id));
create policy "Photos for visible variants" on public.product_images for select to anon, authenticated
  using (exists (
    select from public.product_variants v
    where v.product_id = product_images.product_id and v.color_id = product_images.color_id
  ));
