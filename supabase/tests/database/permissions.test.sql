begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users (id) values
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002');
insert into public.administrators (user_id) values ('00000000-0000-4000-8000-000000000001');

select ok(not has_table_privilege('anon', 'public.administrators', 'select'), 'Visitors cannot read memberships');
select ok(not has_table_privilege('authenticated', 'public.administrators', 'insert'), 'Customers cannot grant themselves access');

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
select is((select count(*) from public.administrators), 1::bigint, 'Owners see their own membership');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('catalog-originals', 'demo.webp')$$, 'Owners can upload');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
select is((select count(*) from public.administrators), 0::bigint, 'Customers cannot see owners');
select is((select count(*) from storage.objects where bucket_id = 'catalog-originals'), 0::bigint, 'Originals stay private');
select * from finish();
rollback;
