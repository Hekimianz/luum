create table public.customers (
  id uuid primary key default gen_random_uuid(),
  instagram text not null unique check (length(instagram) between 1 and 120 and instagram = lower(btrim(instagram, ' @'))),
  name text check (length(btrim(name)) between 1 and 120),
  email text check (length(btrim(email)) between 3 and 254),
  phone text check (length(btrim(phone)) between 1 and 32),
  notes text check (length(btrim(notes)) between 1 and 1200),
  created_at timestamptz not null default clock_timestamp()
);
alter table public.customers enable row level security;
revoke all on public.customers from public, anon, authenticated;
grant select, insert (instagram, name, email, phone, notes), update (name, email, phone, notes)
  on public.customers to authenticated;
create policy owner_customers on public.customers for all to authenticated
  using ((select public.is_administrator())) with check ((select public.is_administrator()));

-- A percentage is in basis points. A fixed amount and the minimum are in MXN centavos.
create type public.discount_kind as enum ('percent','fixed');
create table public.discounts (
  code text primary key check (code ~ '^[A-Z0-9_-]{1,40}$' and code <> 'DEMO10'),
  kind public.discount_kind not null,
  amount integer not null check (amount > 0 and (kind = 'fixed' or amount <= 10000)),
  minimum_centavos integer not null default 0 check (minimum_centavos >= 0),
  starts_on date,
  ends_on date,
  active boolean not null default false,
  check (starts_on <= ends_on)
);
alter table public.discounts enable row level security;
revoke all on public.discounts from public, anon, authenticated;
grant select, insert, update (kind, amount, minimum_centavos, starts_on, ends_on, active)
  on public.discounts to authenticated;
create policy owner_codes on public.discounts for all to authenticated
  using ((select public.is_administrator())) with check ((select public.is_administrator()));

alter table public.orders
  add column customer_id uuid references public.customers,
  add column discount_code text references public.discounts,
  add column discount_centavos integer not null default 0 check (discount_centavos >= 0),
  add constraint discount_snapshot check ((discount_code is null) = (discount_centavos = 0));
create index orders_customer on public.orders(customer_id, created_at desc);
create index orders_code on public.orders(discount_code) where discount_code is not null;
create index orders_paid on public.orders(paid_at) where payment = 'paid' and fulfillment <> 'cancelled';

insert into public.customers(instagram, created_at)
  select lower(btrim(contact, ' @')), min(created_at) from public.orders
  where channel = 'instagram' and btrim(contact, ' @') <> '' group by 1;
update public.orders o set customer_id = c.id from public.customers c
  where o.channel = 'instagram' and lower(btrim(o.contact, ' @')) = c.instagram;

-- The storefront can request a quote for an exact code but cannot list codes.
-- This read-only amount never authorizes an order, payment or redemption.
create function public.discount_quote(p_code text, p_subtotal integer)
returns integer language sql stable security definer set search_path = '' as $$
  select least(p_subtotal, case when kind = 'fixed' then amount
    else round(p_subtotal::numeric * amount / 10000)::integer end)
  from public.discounts
  where code = upper(btrim(p_code)) and active and p_subtotal > 0 and p_subtotal >= minimum_centavos
    and (starts_on is null or starts_on <= (now() at time zone 'America/Mexico_City')::date)
    and (ends_on is null or ends_on >= (now() at time zone 'America/Mexico_City')::date);
$$;
revoke all on function public.discount_quote from public;
grant execute on function public.discount_quote to anon, authenticated;

-- Reuse the catalog snapshot and retry check. Enrich the new order exactly once
-- inside the same transaction, before any payment can see it.
alter function public.create_instagram_order set schema studio_private;
revoke all on function studio_private.create_instagram_order from public, authenticated, anon;
create function public.create_instagram_order(
  p_id uuid, p_contact text, p_delivery text, p_shipping integer, p_lines jsonb, p_code text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  o public.orders;
  handle text := lower(btrim(p_contact, ' @'));
  coupon text := nullif(upper(btrim(p_code)), '');
  savings integer := 0;
  customer uuid;
begin
  if not public.is_administrator() then raise insufficient_privilege; end if;
  if handle is null or handle = '' then raise check_violation; end if;
  perform studio_private.create_instagram_order(p_id,p_contact,p_delivery,p_shipping,p_lines);
  select * into strict o from public.orders where id = p_id for update;
  if o.customer_id is not null then
    if o.discount_code is distinct from coupon then raise unique_violation; end if;
    return p_id;
  end if;
  if coupon is not null then
    perform 1 from public.discounts where code = coupon for share;
    savings := public.discount_quote(coupon, o.total_centavos - o.shipping_centavos);
    if savings is null or savings < 1 then raise exception 'invalid_discount'; end if;
  end if;
  insert into public.customers(instagram) values (handle) on conflict (instagram) do nothing;
  select id into strict customer from public.customers where instagram = handle;
  update public.orders set customer_id = customer, discount_code = coupon, discount_centavos = savings,
    total_centavos = o.total_centavos - savings where id = p_id;
  return p_id;
end;
$$;
revoke all on function public.create_instagram_order from public, anon;
grant execute on function public.create_instagram_order to authenticated;

create view public.customer_directory with (security_invoker = true) as
  select c.id, c.instagram, c.name, max(o.created_at) last_order,
    count(o.id) filter (where o.payment='paid' and o.fulfillment <> 'cancelled') paid_orders,
    coalesce(sum(o.total_centavos) filter (where o.payment='paid' and o.fulfillment <> 'cancelled'),0) spent_centavos
  from public.customers c left join public.orders o on o.customer_id=c.id group by c.id;
revoke all on public.customer_directory from public, anon, authenticated;
grant select on public.customer_directory to authenticated;

-- Aggregate in PostgreSQL before pagination. The two result sets share a
-- payment-date filter and avoid multiplying order totals by item count.
create function public.sales_report(p_from date default null, p_until date default null)
returns table (category text, label text, orders bigint, units bigint, sales bigint, shipping bigint, savings bigint)
language sql stable security invoker set search_path = '' as $$
  with paid as (
    select id, channel, total_centavos, shipping_centavos, discount_centavos, paid_at
    from public.orders where payment='paid' and fulfillment <> 'cancelled'
      and (p_from is null or paid_at >= (p_from::timestamp at time zone 'America/Mexico_City'))
      and (p_until is null or paid_at < ((p_until + 1)::timestamp at time zone 'America/Mexico_City'))
  ), pieces as (
    select p.id, p.paid_at, v.product_id, i.product_name, i.quantity
    from paid p join public.order_items i on i.order_id = p.id
    join public.product_variants v on i.variant_id = v.id
  )
  select 'channel', p.channel::text, count(*), coalesce(sum(q.quantity),0)::bigint,
    sum(p.total_centavos - p.shipping_centavos), sum(p.shipping_centavos), sum(p.discount_centavos)
  from paid p left join (select id,sum(quantity) quantity from pieces group by id) q on q.id=p.id group by p.channel
  union all
  (select 'product', (array_agg(product_name order by paid_at desc, id))[1], count(distinct id),
    sum(quantity), 0, 0, 0 from pieces group by product_id
    order by sum(quantity) desc, product_id limit 10);
$$;
revoke all on function public.sales_report from public, anon;
grant execute on function public.sales_report to authenticated;
