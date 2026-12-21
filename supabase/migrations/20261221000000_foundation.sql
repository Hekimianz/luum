-- Membership can only be granted by a trusted database operator.
create table public.administrators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.administrators enable row level security;
revoke all on public.administrators from public, anon, authenticated;
grant select on public.administrators to authenticated;

create policy "Read own membership" on public.administrators
  for select to authenticated using (user_id = (select auth.uid()));

-- Source photos stay private until publication is implemented.
insert into storage.buckets (id, name, public)
values ('catalog-originals', 'catalog-originals', false);

create policy "Administrators read catalog originals" on storage.objects
  for select to authenticated using (
    bucket_id = 'catalog-originals' and exists (select 1 from public.administrators where user_id = (select auth.uid()))
  );

create policy "Administrators upload catalog originals" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'catalog-originals' and exists (select 1 from public.administrators where user_id = (select auth.uid()))
  );
