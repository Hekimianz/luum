-- Existing membership RLS only exposes the calling administrator's own row.
create function public.is_administrator() returns boolean
language sql stable security invoker set search_path = ''
as $$
  select exists (select 1 from public.administrators where user_id = auth.uid());
$$;
revoke all on function public.is_administrator() from public, anon;
grant execute on function public.is_administrator() to authenticated;

-- Owners can unpublish instead of deleting catalog identities.
grant insert, update (name, published) on public.collections to authenticated;
grant insert, update (name, collection_id, description, position, published) on public.products to authenticated;
grant insert, delete on public.product_images to authenticated;

create policy "Owner collections" on public.collections for all to authenticated
  using ((select public.is_administrator())) with check ((select public.is_administrator()));
create policy "Owner products" on public.products for all to authenticated
  using ((select public.is_administrator())) with check ((select public.is_administrator()));
create policy "Owner photos" on public.product_images for all to authenticated
  using ((select public.is_administrator())) with check ((select public.is_administrator()));
create policy "Owner variants" on public.product_variants for select to authenticated
  using ((select public.is_administrator()));

create policy "Upload approved derivatives" on storage.objects for insert to authenticated
  with check (bucket_id = 'catalog-photos' and (select public.is_administrator()));
create policy "Read catalog derivatives" on storage.objects for select to authenticated
  using (bucket_id = 'catalog-photos' and (select public.is_administrator()));
create policy "Remove unattached derivatives" on storage.objects for delete to authenticated
  using (bucket_id = 'catalog-photos' and (select public.is_administrator())
    and not exists (select 1 from public.product_images i where i.object_path = storage.objects.name));

alter table public.product_variants
  add column dimensions text check (length(btrim(dimensions)) between 1 and 100),
  add column manufacturing_days integer check (manufacturing_days > 0);

create table public.variant_production (
  variant_id uuid primary key references public.product_variants on delete cascade,
  filament_grams integer check (filament_grams > 0),
  print_minutes integer check (print_minutes > 0)
);
alter table public.variant_production enable row level security;
revoke all on public.variant_production from public, anon, authenticated;
grant select on public.variant_production to authenticated;
create policy "Owner production data" on public.variant_production for select to authenticated
  using ((select public.is_administrator()));

-- Storefront variant and private manufacturing data change together.
create function public.save_variant(
  p_product_id uuid, p_color text, p_size text, p_price integer, p_available boolean,
  p_id uuid default null, p_dimensions text default null, p_days integer default null,
  p_grams integer default null, p_minutes integer default null
) returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not public.is_administrator() then
    raise insufficient_privilege;
  end if;
  if p_id is null then
    insert into public.product_variants
      (product_id, color_id, size_label, price_centavos, available, dimensions, manufacturing_days)
    values (p_product_id, p_color, btrim(p_size), p_price, p_available, p_dimensions, p_days)
    returning id into v_id;
  else
    update public.product_variants set color_id = p_color, size_label = btrim(p_size),
      price_centavos = p_price, available = p_available, dimensions = p_dimensions, manufacturing_days = p_days
      where id = p_id and product_id = p_product_id returning id into strict v_id;
  end if;
  insert into public.variant_production (variant_id, filament_grams, print_minutes)
    values (v_id, p_grams, p_minutes)
    on conflict (variant_id) do update set filament_grams = excluded.filament_grams, print_minutes = excluded.print_minutes;
  return v_id;
end;
$$;
revoke all on function public.save_variant from public, anon;
grant execute on function public.save_variant to authenticated;

create table public.filament_batches (
  id uuid primary key default gen_random_uuid(),
  material_code text not null default 'elegoo-matte-pla-175',
  color_id text not null check (color_id in ('beige', 'earth-brown', 'navy-blue', 'black')),
  lot text not null check (length(btrim(lot)) between 1 and 80),
  physical_grams integer not null default 0,
  reserved_grams integer not null default 0,
  available_grams integer generated always as (physical_grams - reserved_grams) stored,
  check (physical_grams >= reserved_grams and reserved_grams >= 0),
  unique (material_code, color_id, lot)
);

create type public.filament_operation as enum ('receive', 'consume', 'waste', 'reserve', 'release', 'use_reserved');
create table public.filament_movements (
  id uuid primary key,
  batch_id uuid not null references public.filament_batches,
  operation public.filament_operation not null,
  grams integer not null check (grams > 0),
  note text not null check (length(btrim(note)) between 1 and 240),
  reservation_id uuid unique references public.filament_movements,
  check ((operation in ('release', 'use_reserved')) = (reservation_id is not null)),
  actor_id uuid not null references auth.users,
  created_at timestamptz not null default clock_timestamp()
);
create index filament_movements_batch_idx on public.filament_movements(batch_id, created_at desc);
create index filament_movements_recent_idx on public.filament_movements(created_at desc);
create index filament_movements_actor_idx on public.filament_movements(actor_id);
alter table public.filament_batches enable row level security;
alter table public.filament_movements enable row level security;
revoke all on public.filament_batches, public.filament_movements from public, anon, authenticated;
grant select on public.filament_batches, public.filament_movements to authenticated;
create policy "Owner batches" on public.filament_batches for select to authenticated
  using ((select public.is_administrator()));
create policy "Owner movement ledger" on public.filament_movements for select to authenticated
  using ((select public.is_administrator()));

-- Only this transaction can change balances. Full reservation settlement is
-- linked to the original movement. A unique reference prevents double release.
create function public.record_filament(
  p_id uuid, p_operation public.filament_operation, p_note text,
  p_grams integer default null, p_color text default null, p_lot text default null,
  p_batch_id uuid default null, p_reservation_id uuid default null
) returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_batch uuid := p_batch_id;
  v_grams integer := p_grams;
  v_previous public.filament_movements%rowtype;
begin
  if not public.is_administrator() then raise insufficient_privilege; end if;
  if p_operation = 'receive' then
    insert into public.filament_batches (color_id, lot) values (p_color, btrim(p_lot))
      on conflict (material_code, color_id, lot) do nothing;
    select id into strict v_batch from public.filament_batches
      where material_code = 'elegoo-matte-pla-175' and color_id = p_color and lot = btrim(p_lot);
  elsif p_operation in ('release', 'use_reserved') then
    select batch_id, grams into strict v_batch, v_grams from public.filament_movements
      where id = p_reservation_id and operation = 'reserve';
  end if;

  perform 1 from public.filament_batches where id = v_batch for update;
  if not found then raise no_data_found; end if;
  insert into public.filament_movements (id, batch_id, operation, grams, note, actor_id, reservation_id)
    values (p_id, v_batch, p_operation, v_grams, btrim(p_note), auth.uid(), p_reservation_id)
    on conflict (id) do nothing;
  if not found then
    select * into strict v_previous from public.filament_movements where id = p_id;
    if (v_previous.batch_id, v_previous.operation, v_previous.grams, v_previous.note, v_previous.actor_id, v_previous.reservation_id)
      is distinct from (v_batch, p_operation, v_grams, btrim(p_note), auth.uid(), p_reservation_id) then
      raise unique_violation;
    end if;
    return p_id;
  end if;
  update public.filament_batches set
    physical_grams = physical_grams + case
      when p_operation = 'receive' then v_grams
      when p_operation in ('consume', 'waste', 'use_reserved') then -v_grams else 0 end,
    reserved_grams = reserved_grams + case
      when p_operation = 'reserve' then v_grams
      when p_operation in ('release', 'use_reserved') then -v_grams else 0 end
    where id = v_batch;
  return p_id;
end;
$$;
revoke all on function public.record_filament from public, anon;
grant execute on function public.record_filament to authenticated;

create view public.open_filament_reservations with (security_invoker = true) as
  select r.id, r.batch_id, r.grams, r.note, r.created_at from public.filament_movements r
  where r.operation = 'reserve' and not exists (
    select 1 from public.filament_movements m where m.reservation_id = r.id
  );
revoke all on public.open_filament_reservations from public, anon, authenticated;
grant select on public.open_filament_reservations to authenticated;
