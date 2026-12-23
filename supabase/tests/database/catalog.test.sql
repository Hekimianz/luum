begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into public.collections (id, name, published) values
  ('00000000-0000-4000-8000-000000000001', 'Demo visible', true),
  ('00000000-0000-4000-8000-000000000002', 'Demo draft', false);

insert into public.products (id, collection_id, name, description, published) values
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'Demo A', 'Demo', true),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002', 'Demo B', 'Demo', true),
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000001', 'Demo C', 'Demo', false);

insert into public.product_variants (product_id, color_id, size_label, price_centavos, available)
  select id, 'black', 'Demo', 100, true from public.products where description = 'Demo';
insert into public.product_variants (product_id, color_id, size_label, price_centavos)
  values ('10000000-0000-4000-8000-000000000001', 'beige', 'Demo', 200);
insert into public.product_images (product_id, color_id, object_path, alt)
  select product_id, color_id, 'demo.webp', 'Demo' from public.product_variants where size_label = 'Demo';

set local role anon;
select is((select count(*) from public.collections where name like 'Demo %'), 1::bigint, 'Hide draft collections');
select is((select count(*) from public.products where description = 'Demo'), 1::bigint, 'Hide drafts and children of drafts');
select is((select count(*) from public.product_variants where size_label = 'Demo'), 1::bigint, 'Hide private or unavailable variants');
select is((select count(*) from public.product_images where alt = 'Demo'), 1::bigint, 'Limit photos to visible colors');
select ok(not has_table_privilege('anon', 'public.products', 'insert'), 'Guests cannot insert products');

set local role authenticated;
select is((select count(*) from public.product_variants where size_label = 'Demo'), 1::bigint, 'Signing in does not unlock variants');
select ok(not has_table_privilege('authenticated', 'public.product_variants', 'update'), 'Customers cannot edit prices');
select * from finish();
rollback;
