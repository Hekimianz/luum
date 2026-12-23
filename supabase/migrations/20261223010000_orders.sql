-- Keep online checkout isolated. Only the Instagram workflow has a manual payment path.
create type public.order_channel as enum ('instagram', 'online');
create type public.payment_state as enum ('pending', 'paid');
create type public.fulfillment_state as enum ('pending', 'confirmed', 'production', 'inspection', 'ready', 'shipped', 'delivered', 'cancelled');
create type public.task_state as enum ('queued', 'printing', 'inspection', 'failed', 'approved', 'cancelled');

create table public.orders (
  id uuid primary key,
  channel public.order_channel not null,
  contact text not null check (length(btrim(contact)) between 1 and 120),
  delivery text not null check (length(btrim(delivery)) between 1 and 800),
  shipping_centavos integer not null check (shipping_centavos >= 0),
  total_centavos integer not null check (total_centavos >= shipping_centavos),
  payment public.payment_state not null default 'pending',
  fulfillment public.fulfillment_state not null default 'pending',
  created_at timestamptz not null default clock_timestamp(),
  paid_at timestamptz,
  check ((payment = 'paid') = (paid_at is not null)),
  check (payment = 'paid' or fulfillment in ('pending','cancelled'))
);
create index orders_recent on public.orders(created_at desc, id);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete cascade,
  variant_id uuid not null references public.product_variants,
  product_name text not null,
  description text not null,
  collection_name text not null,
  size_label text not null,
  dimensions text,
  color_id text not null,
  price_centavos integer not null check (price_centavos >= 0),
  quantity integer not null check (quantity > 0),
  filament_grams integer not null check (filament_grams > 0),
  print_minutes integer,
  manufacturing_days integer,
  unique(order_id, variant_id)
);
create index order_items_variant on public.order_items(variant_id);

create table public.production_tasks (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.order_items on delete cascade,
  unit integer not null check (unit > 0),
  purchased_at timestamptz not null,
  priority boolean not null default false,
  state public.task_state not null default 'queued',
  version integer not null default 1,
  reservation_id uuid unique references public.filament_movements,
  check ((state in ('queued','printing','inspection')) = (reservation_id is not null)),
  unique(item_id, unit)
);
create index production_queue on public.production_tasks(priority desc, purchased_at, item_id, unit)
  where state not in ('approved','cancelled');

create table public.print_attempts (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.production_tasks on delete cascade,
  reservation_id uuid not null unique references public.filament_movements,
  started_at timestamptz not null default clock_timestamp(),
  inspected_at timestamptz,
  finished_at timestamptz,
  actual_minutes integer check (actual_minutes >= 0),
  actual_grams integer check (actual_grams >= 0),
  waste_grams integer check (waste_grams between 0 and actual_grams),
  approved boolean,
  failure_reason text check (length(btrim(failure_reason)) between 1 and 240),
  check ((finished_at is null) = (approved is null)),
  check (approved is null or (actual_minutes is not null and actual_grams is not null and waste_grams is not null)),
  check (approved is distinct from false or (failure_reason is not null and waste_grams = actual_grams)),
  check (approved is distinct from true or (inspected_at is not null and actual_grams > waste_grams and actual_minutes > 0))
);
create index attempts_history on public.print_attempts(task_id, started_at);
create unique index active_attempt on public.print_attempts(task_id) where finished_at is null;

create table public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete cascade,
  task_id uuid references public.production_tasks on delete cascade,
  actor_id uuid not null references auth.users,
  event text not null,
  payment public.payment_state not null,
  fulfillment public.fulfillment_state not null,
  created_at timestamptz not null default clock_timestamp()
);
create index order_history on public.order_events(order_id, created_at);
create index order_event_task on public.order_events(task_id);
create index order_event_actor on public.order_events(actor_id);

do $$
declare
  t text;
begin
  foreach t in array array['orders','order_items','production_tasks','print_attempts','order_events'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy owner_read on public.%I for select to authenticated using ((select public.is_administrator()))', t);
  end loop;
end;
$$;

-- Manual inventory operations cannot close production reservations.
create schema studio_private;
revoke all on schema studio_private from public, anon, authenticated;
alter function public.record_filament set schema studio_private;
revoke all on function studio_private.record_filament from public, anon, authenticated;
create function public.record_filament(
  p_id uuid, p_operation public.filament_operation, p_note text,
  p_grams integer default null, p_color text default null, p_lot text default null,
  p_batch_id uuid default null, p_reservation_id uuid default null
) returns uuid language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_administrator() then raise insufficient_privilege; end if;
  if exists (select from public.production_tasks where reservation_id = p_reservation_id) then
    raise insufficient_privilege;
  end if;
  return studio_private.record_filament(p_id,p_operation,p_note,p_grams,p_color,p_lot,p_batch_id,p_reservation_id);
end;
$$;
revoke all on function public.record_filament from public, anon;
grant execute on function public.record_filament to authenticated;
create or replace view public.open_filament_reservations with (security_invoker = true) as
  select r.id, r.batch_id, r.grams, r.note, r.created_at from public.filament_movements r
  where r.operation = 'reserve'
    and not exists (select from public.filament_movements m where m.reservation_id = r.id)
    and not exists (select from public.production_tasks t where t.reservation_id = r.id);

create function studio_private.log_event(p_order uuid, p_event text, p_task uuid default null)
returns void language sql set search_path = '' as $$
  insert into public.order_events (order_id, event, task_id, actor_id, payment, fulfillment)
    select id, p_event, p_task, auth.uid(), payment, fulfillment from public.orders where id = p_order;
$$;

create function public.create_instagram_order(
  p_id uuid, p_contact text, p_delivery text, p_shipping integer, p_lines jsonb
) returns uuid language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_administrator() then raise insufficient_privilege; end if;
  if jsonb_typeof(p_lines) is distinct from 'array' or jsonb_array_length(p_lines) = 0 then
    raise check_violation;
  end if;
  insert into public.orders(id, channel, contact, delivery, shipping_centavos, total_centavos)
    values (p_id,'instagram',btrim(p_contact),btrim(p_delivery),p_shipping,p_shipping)
    on conflict (id) do nothing;
  if not found then
    if exists (select from public.orders o join public.order_events e on e.order_id = o.id
        where o.id = p_id and o.channel = 'instagram' and e.event = 'created' and e.actor_id = auth.uid()
        and o.contact = btrim(p_contact) and o.delivery = btrim(p_delivery) and o.shipping_centavos = p_shipping)
      and (select jsonb_agg(jsonb_build_object('variant',variant_id,'quantity',quantity) order by variant_id)
        from public.order_items where order_id = p_id) =
        (select jsonb_agg(line order by line->>'variant') from jsonb_array_elements(p_lines) line)
    then return p_id; end if;
    raise unique_violation;
  end if;

  insert into public.order_items(order_id, variant_id, product_name, description, collection_name, size_label,
    dimensions, color_id, price_centavos, quantity, filament_grams, print_minutes, manufacturing_days)
  select p_id, v.id, p.name, p.description, c.name, v.size_label, v.dimensions, v.color_id,
    v.price_centavos, l.quantity, s.filament_grams, s.print_minutes, v.manufacturing_days
  from jsonb_to_recordset(p_lines) l(variant uuid, quantity integer)
    join public.product_variants v on v.id = l.variant
    join public.products p on p.id = v.product_id
    join public.collections c on c.id = p.collection_id
    join public.variant_production s on s.variant_id = v.id
  where v.available and s.filament_grams is not null;
  if (select count(*) from public.order_items where order_id = p_id) <> jsonb_array_length(p_lines) then
    raise exception 'unavailable_variant';
  end if;
  update public.orders set total_centavos = p_shipping +
    (select sum(price_centavos::bigint * quantity) from public.order_items where order_id = p_id)
    where id = p_id;
  perform studio_private.log_event(p_id, 'created');
  return p_id;
end;
$$;

create function studio_private.reserve_piece(p_item public.order_items, p_batch uuid)
returns uuid language plpgsql set search_path = '' as $$
begin
  if not exists (select from public.filament_batches where id = p_batch
      and color_id = p_item.color_id and material_code = 'elegoo-matte-pla-175'
      and available_grams >= p_item.filament_grams for update) then
    raise exception 'missing_material';
  end if;
  return studio_private.record_filament(gen_random_uuid(), 'reserve', 'Pedido ' || p_item.order_id,
    p_item.filament_grams, p_batch_id => p_batch);
end;
$$;

create function public.confirm_instagram_payment(p_order uuid, p_batches jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  o public.orders;
  line public.order_items;
  batch uuid;
begin
  if not public.is_administrator() then raise insufficient_privilege; end if;
  select * into strict o from public.orders where id = p_order for update;
  if o.channel <> 'instagram' or o.fulfillment = 'cancelled' then raise exception 'invalid_transition'; end if;
  if o.payment = 'paid' then return; end if;
  if o.fulfillment <> 'pending' or not exists (select from public.order_items where order_id = p_order) then
    raise exception 'invalid_transition';
  end if;
  -- Acquire lot locks in the same order across concurrent purchases and cancellations.
  update public.orders set payment = 'paid', paid_at = clock_timestamp(), fulfillment = 'confirmed'
    where id = p_order returning * into o;
  for line in select * from public.order_items where order_id = p_order order by (p_batches->>id::text)::uuid loop
    batch := (p_batches->>line.id::text)::uuid;
    if not exists (select from public.filament_batches where id = batch
        and available_grams >= line.quantity::bigint * line.filament_grams for update) then
      raise exception 'missing_material';
    end if;
    insert into public.production_tasks(item_id,unit,purchased_at,reservation_id)
      select line.id, n, o.paid_at, studio_private.reserve_piece(line, batch)
        from generate_series(1, line.quantity) n;
  end loop;
  perform studio_private.log_event(p_order, 'paid');
end;
$$;

-- Every mutation locks the parent order first. Version checks reject stale forms,
-- including a repeated failure submitted after a later reprint has started.
create function public.change_production_task(
  p_task uuid, p_version integer, p_action text, p_batch uuid default null,
  p_minutes integer default null, p_grams integer default null,
  p_waste integer default null, p_reason text default null
) returns void language plpgsql security definer set search_path = '' as $$
declare
  o public.orders;
  line public.order_items;
  task public.production_tasks;
  batch uuid;
  memo text;
  waste integer;
begin
  if not public.is_administrator() then raise insufficient_privilege; end if;
  select orders.* into strict o from public.orders
    join public.order_items i on i.order_id = orders.id
    join public.production_tasks t on t.item_id = i.id where t.id = p_task for update of orders;
  select * into strict task from public.production_tasks where id = p_task;
  if o.payment <> 'paid' or o.fulfillment not in ('confirmed','production','inspection')
     or task.version is distinct from p_version or task.state in ('approved','cancelled') then
    raise exception 'invalid_transition';
  end if;
  memo := 'Pedido ' || o.id || ' · Pieza ' || task.id;
  if p_action in ('prioritize','normalize') then
    task.priority := p_action = 'prioritize';
  elsif p_action = 'start' and task.state = 'queued' then
    insert into public.print_attempts(task_id,reservation_id) values (p_task, task.reservation_id);
    task.state := 'printing';
  elsif p_action = 'inspect' and task.state = 'printing' then
    update public.print_attempts set inspected_at = clock_timestamp() where reservation_id = task.reservation_id;
    task.state := 'inspection';
  elsif (p_action = 'fail' and task.state in ('printing','inspection'))
        or (p_action = 'approve' and task.state = 'inspection') then
    waste := case when p_action = 'fail' then p_grams else p_waste end;
    update public.print_attempts set finished_at = clock_timestamp(), approved = p_action = 'approve',
      actual_minutes = p_minutes, actual_grams = p_grams, waste_grams = waste,
      failure_reason = case when p_action = 'fail' then btrim(p_reason) end
      where reservation_id = task.reservation_id;
    if not found then raise exception 'invalid_transition'; end if;
    select batch_id into strict batch from public.filament_movements where id = task.reservation_id;
    perform studio_private.record_filament(gen_random_uuid(),'release',memo,p_reservation_id => task.reservation_id);
    if p_grams > waste then
      perform studio_private.record_filament(gen_random_uuid(),'consume',memo,p_grams-waste,p_batch_id => batch);
    end if;
    if waste > 0 then
      perform studio_private.record_filament(gen_random_uuid(),'waste',memo,waste,p_batch_id => batch);
    end if;
    task.reservation_id := null;
    if p_action = 'fail' then task.state := 'failed'; else task.state := 'approved'; end if;
  elsif p_action = 'retry' and task.state = 'failed' then
    select * into strict line from public.order_items where id = task.item_id;
    task.reservation_id := studio_private.reserve_piece(line,p_batch);
    task.state := 'queued';
  else
    raise exception 'invalid_transition';
  end if;

  update public.production_tasks set state = task.state, priority = task.priority,
    reservation_id = task.reservation_id, version = version + 1 where id = p_task;
  if p_action not in ('prioritize','normalize') then
    select case
      when bool_and(t.state = 'approved') then 'ready'::public.fulfillment_state
      when bool_and(t.state in ('approved','inspection')) then 'inspection'::public.fulfillment_state
      else 'production'::public.fulfillment_state end into o.fulfillment
      from public.production_tasks t join public.order_items i on t.item_id = i.id where i.order_id = o.id;
    update public.orders set fulfillment = o.fulfillment where id = o.id;
  end if;
  perform studio_private.log_event(o.id, p_action, p_task);
end;
$$;

create function public.advance_order(p_order uuid, p_target public.fulfillment_state)
returns void language plpgsql security definer set search_path = '' as $$
declare
  o public.orders;
  reservation uuid;
begin
  if not public.is_administrator() then raise insufficient_privilege; end if;
  select * into strict o from public.orders where id = p_order for update;
  if p_target = 'cancelled' and o.fulfillment in ('pending','confirmed','production','inspection','ready') then
    if exists (select from public.production_tasks t join public.order_items i on t.item_id = i.id
        where i.order_id = p_order and t.state in ('printing','inspection')) then
      raise exception 'active_attempt';
    end if;
    for reservation in
      select t.reservation_id from public.production_tasks t join public.order_items i on t.item_id = i.id
        join public.filament_movements m on m.id = t.reservation_id
        where i.order_id = p_order order by m.batch_id
    loop
      perform studio_private.record_filament(gen_random_uuid(),'release','Cancelación ' || p_order,
        p_reservation_id => reservation);
    end loop;
    update public.production_tasks t set state = 'cancelled', reservation_id = null, version = version + 1
      from public.order_items i where t.item_id = i.id and i.order_id = p_order and t.state <> 'approved';
  elsif o.payment = 'paid' and ((o.fulfillment = 'ready' and p_target = 'shipped')
       or (o.fulfillment = 'shipped' and p_target = 'delivered')) then
    null;
  else
    raise exception 'invalid_transition';
  end if;
  update public.orders set fulfillment = p_target where id = p_order;
  perform studio_private.log_event(p_order, p_target::text);
end;
$$;

revoke all on all functions in schema studio_private from public, anon, authenticated;
revoke all on function public.create_instagram_order, public.confirm_instagram_payment,
  public.change_production_task, public.advance_order from public, anon;
grant execute on function public.create_instagram_order, public.confirm_instagram_payment,
  public.change_production_task, public.advance_order to authenticated;
