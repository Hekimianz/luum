-- Only trusted operators can change administrator membership and display names.
alter table public.administrators add column display_name text
  check (length(btrim(display_name)) between 1 and 80);
create unique index administrator_names on public.administrators(lower(btrim(display_name)));

create function studio_private.actor_name() returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(display_name, 'Admin ' || upper(left(user_id::text,8)))
  from public.administrators where user_id = auth.uid();
$$;
revoke all on function studio_private.actor_name from public, anon, authenticated;

-- Actor UUIDs and names are historical snapshots. Do not cascade them on removal.
create table public.admin_activity (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default clock_timestamp(),
  actor_id uuid,
  actor_name text not null,
  entity text not null,
  record_key text not null,
  action text not null,
  changed_fields text[] not null default '{}',
  previous_values jsonb not null default '{}',
  new_values jsonb not null default '{}'
);
alter table public.admin_activity enable row level security;
revoke all on public.admin_activity from public, anon, authenticated;
grant select on public.admin_activity to authenticated;
create policy owner_activity on public.admin_activity for select to authenticated
  using ((select public.is_administrator()));
create index activity_by_actor on public.admin_activity(actor_id, id desc);
create index activity_by_entity on public.admin_activity(entity, id desc);

-- Keep personal data, free text, file contents and credentials out of the log.
-- The affected field names are captured even when values must remain private.
create function studio_private.audit_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  before_row jsonb := coalesce(to_jsonb(old),'{}'::jsonb);
  after_row jsonb := coalesce(to_jsonb(new),'{}'::jsonb);
  entry jsonb := case when tg_op = 'DELETE' then before_row else after_row end;
  who text := studio_private.actor_name();
  reference text;
  changed text[];
  safe_keys text[] := array['published','available','color_id','position','size_label','price_centavos',
    'manufacturing_days','filament_grams','print_minutes','quantity','shipping_centavos','total_centavos',
    'payment','fulfillment','channel','priority','state','approved','actual_minutes','actual_grams','waste_grams',
    'operation','grams','physical_grams','reserved_grams','available_grams','active','kind','amount',
    'minimum_centavos','starts_on','ends_on','discount_centavos','event','unit','display_name'];
  prior jsonb;
  current_values jsonb;
begin
  if who is null then
    -- Privileged maintenance is distinct from admin sessions. Never assign it to an owner.
    if tg_table_name = 'administrators' or session_user = 'postgres' then who := 'Sistema';
    else return null; end if;
  end if;
  if tg_table_name in ('collections','products') then safe_keys := array_append(safe_keys,'name'); end if;
  select array_agg(k order by k),
    jsonb_object_agg(k,before_row->k) filter (where k=any(safe_keys) and before_row ? k),
    jsonb_object_agg(k,after_row->k) filter (where k=any(safe_keys) and after_row ? k)
    into changed, prior, current_values
    from jsonb_object_keys(before_row || after_row) as k
    where before_row->k is distinct from after_row->k;
  if changed is null then return null; end if;
  reference := case tg_table_name
    when 'product_images' then concat_ws('/',entry->>'product_id',entry->>'color_id',entry->>'position')
    when 'variant_production' then entry->>'variant_id'
    when 'discounts' then entry->>'code'
    when 'administrators' then entry->>'user_id'
    when 'order_events' then entry->>'order_id'
    else entry->>'id' end;
  insert into public.admin_activity(actor_id,actor_name,entity,record_key,action,changed_fields,previous_values,new_values)
    values (auth.uid(),who,tg_table_name,reference,tg_op,changed,coalesce(prior,'{}'),coalesce(current_values,'{}'));
  return null;
end;
$$;
revoke all on function studio_private.audit_change from public, anon, authenticated;

alter table public.order_events add column actor_name text;
alter table public.filament_movements add column actor_name text;
create function studio_private.stamp_actor() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.actor_name := studio_private.actor_name();
  return new;
end;
$$;
revoke all on function studio_private.stamp_actor from public, anon, authenticated;
create trigger stamp_event before insert on public.order_events for each row execute function studio_private.stamp_actor();
create trigger stamp_movement before insert on public.filament_movements for each row execute function studio_private.stamp_actor();

do $$
declare
  t text;
begin
  foreach t in array array['administrators','collections','products','product_variants','product_images',
    'variant_production','filament_batches','filament_movements','orders','order_items','order_events',
    'production_tasks','print_attempts','customers','discounts'] loop
    execute format('create trigger audit_change after insert or update or delete on public.%I
      for each row execute function studio_private.audit_change()',t);
  end loop;
end;
$$;

-- The only client-callable log operation is scoped to the caller's own session.
create function public.record_admin_access(p_action text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_administrator() then raise insufficient_privilege; end if;
  if p_action not in ('login','logout_request') then raise check_violation; end if;
  insert into public.admin_activity(actor_id,actor_name,entity,record_key,action)
    values (auth.uid(),studio_private.actor_name(),'session',auth.uid()::text,p_action);
end;
$$;
revoke all on function public.record_admin_access from public, anon;
grant execute on function public.record_admin_access to authenticated;
