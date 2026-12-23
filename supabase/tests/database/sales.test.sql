begin;
create extension if not exists pgtap with schema extensions;
select no_plan();
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000001'), ('00000000-0000-4000-8000-000000000002');
insert into public.administrators(user_id) values ('00000000-0000-4000-8000-000000000001');
insert into public.collections(id,name) values ('10000000-0000-4000-8000-000000000001','Sales demo');
insert into public.products(id,collection_id,name,description) values
  ('10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','Demo sale','Demo');
insert into public.product_variants(id,product_id,color_id,size_label,price_centavos,available) values
  ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','black','M',12005,true),
  ('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002','black','S',10000,true);
insert into public.variant_production(variant_id,filament_grams) select id, 100 from public.product_variants
  where product_id='10000000-0000-4000-8000-000000000002';

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
insert into public.discounts (code, kind, amount, minimum_centavos, active) values
  ('TEST10','percent',1000,10000,true), ('PAUSED','percent',1000,0,false), ('FIXED','fixed',5000,0,true);
insert into public.discounts(code,kind,amount,active,starts_on,ends_on) values
  ('FUTURE','fixed',200,true,current_date+3,null),('PAST','fixed',200,true,null,current_date-3),
  ('TODAY','fixed',100,true,(now() at time zone 'America/Mexico_City')::date,(now() at time zone 'America/Mexico_City')::date);
select throws_ok($$insert into public.discounts(code,kind,amount) values ('DEMO10','percent',1000)$$,'23514',null,'Preview coupon is reserved');
select throws_ok($$insert into public.discounts(code,kind,amount) values ('BIG','percent',10001)$$,'23514',null,'Cannot exceed 100%');
set local role anon;
select ok(not has_table_privilege('anon','public.discounts','select'),'Anonymous users cannot enumerate promotions');
select ok(not has_table_privilege('anon','public.customer_directory','select'),'Directory is private');
select is(public.discount_quote(' test10 ',12005),1201,'Round to integer cents');
select is(public.discount_quote('TEST10',10000),1000,'Minimum inclusive');
select is(public.discount_quote('TEST10',9999),null,'Minimum enforced');
select is(public.discount_quote('FIXED',2500),2500,'Savings capped at merchandise subtotal');
select is(public.discount_quote('PAUSED',12005),null,'Paused');
select is(public.discount_quote('FUTURE',12005),null,'Future');
select is(public.discount_quote('PAST',12005),null,'Expired');
select is(public.discount_quote('TODAY',12005),100,'CDMX dates inclusive');
select throws_ok('select * from public.sales_report()','42501',null,'Anonymous users cannot access reports');

set local role authenticated;
create function pg_temp.sale(n int, coupon text, contact text) returns uuid language sql as $$
  select public.create_instagram_order(('40000000-0000-4000-8000-00000000000'||n)::uuid,contact,'Demo',2500,
    '[{"variant":"20000000-0000-4000-8000-000000000001","quantity":1},
      {"variant":"20000000-0000-4000-8000-000000000002","quantity":2}]',coupon);
$$;
select throws_ok($$select pg_temp.sale(1,'PAUSED','@sales_test')$$,'P0001','invalid_discount','Unavailable code blocks order');
select is((select count(*) from public.customers where instagram='sales_test'),0::bigint,'Nothing persisted on failure');
select lives_ok($$select pg_temp.sale(1,'test10','@Sales_test')$$,'Owner applies code');
select lives_ok($$select pg_temp.sale(2,null,'sales_test')$$,'Reuses handle irrespective of case and @');
select is((select count(distinct customer_id) from public.orders where lower(contact) like '%sales_test'),1::bigint,'One customer');
select is((select total_centavos from public.orders where id='40000000-0000-4000-8000-000000000001'),31304,'Discount excludes shipping');
update public.discounts set active=false,amount=5000 where code='TEST10';
select lives_ok($$select pg_temp.sale(1,'TEST10','@Sales_test')$$,'Idempotent retry even after deactivation');
select throws_ok($$select pg_temp.sale(1,null,'@Sales_test')$$,'23505',null,'Same key cannot replace discount');
select is((select discount_centavos from public.orders where id='40000000-0000-4000-8000-000000000001'),3201,'Original savings preserved');
update public.customers set name='Demo' where instagram='sales_test';
select is((select contact from public.orders where id='40000000-0000-4000-8000-000000000001'),'@Sales_test','Profile edits preserve snapshot');

-- Fixed timestamps around the CDMX midnight boundary isolate this report from local sales.
reset role;
update public.orders set payment='paid', fulfillment='delivered', paid_at='2001-01-02T05:59:59Z'
  where id='40000000-0000-4000-8000-000000000001';
insert into public.orders(id,contact,channel,delivery,shipping_centavos,total_centavos,payment,fulfillment,paid_at)
  values ('40000000-0000-4000-8000-000000000003','Demo','online','Demo',0,5000,'paid','cancelled','2001-01-02T05:00Z'),
    ('40000000-0000-4000-8000-000000000004','Demo','online','Demo',0,9000,'paid','delivered','2001-01-02T06:00Z');
set local role authenticated;
select is((select paid_orders from public.customer_directory where instagram='sales_test'),1::bigint,'Pending orders excluded');
select is((select spent_centavos from public.customer_directory where instagram='sales_test'),31304::bigint,'Buyer history includes shipping');
select is((select sales from public.sales_report('2001-01-01','2001-01-01') where category='channel'),28804::bigint,'No double counting or shipping');
select is((select units from public.sales_report('2001-01-01','2001-01-01') where category='product'),3::bigint,'Both variants grouped by design');
select is((select count(*) from public.sales_report('2001-01-01','2001-01-02') where category='channel'),2::bigint,'Second channel on next local day');
select is((select orders from public.sales_report('2001-01-01','2001-01-02') where label='online'),1::bigint,'Cancelled sale excluded');
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
select is((select count(*) from public.sales_report()),0::bigint,'Customers cannot read metrics');
select is((select count(*) from public.customer_directory),0::bigint,'Customers cannot read directory');
select is((select count(*) from public.customers),0::bigint,'Customers cannot read profiles');
select is((select count(*) from public.discounts),0::bigint,'Customers cannot list discounts');
select throws_ok($$insert into public.discounts(code,kind,amount) values ('FAKE','fixed',50)$$,'42501',null,'No customer-issued discounts');
select throws_ok($$insert into public.customers(instagram) values ('someone')$$,'42501',null,'No customer-created private records');
select * from finish();
rollback;
