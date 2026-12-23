begin;
create extension if not exists pgtap with schema extensions;
select no_plan();
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000001'), ('00000000-0000-4000-8000-000000000002');
insert into public.administrators(user_id) values ('00000000-0000-4000-8000-000000000001');
insert into public.orders(id,channel,contact,delivery,shipping_centavos,total_centavos)
  values ('40000000-0000-4000-8000-000000000003','online','Demo','Demo',0,100);
insert into public.collections(id,name) values ('10000000-0000-4000-8000-000000000001','Order demo');
insert into public.products(id,collection_id,name,description)
  values ('10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','Demo','Original');
insert into public.product_variants(id,product_id,color_id,size_label,price_centavos,available)
  values ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000002','black','M',32530,true);
insert into public.variant_production(variant_id,filament_grams) values ('20000000-0000-4000-8000-000000000001',150);

set local role anon;
select ok(not has_table_privilege('anon','public.orders','select'),'Anonymous visitors cannot read orders');
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
select is((select count(*) from public.orders),0::bigint,'Customer has no access to orders');
select throws_ok($$select public.confirm_instagram_payment(gen_random_uuid(),'{}')$$,'42501',null,'Only owners can confirm payments');
select throws_ok($$select public.change_production_task(gen_random_uuid(),1,'start')$$,'42501',null,'Only owners control tasks');
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
select throws_ok($$update public.orders set payment='paid'$$,'42501',null,'Direct writes denied');
select throws_ok($$select public.confirm_instagram_payment('40000000-0000-4000-8000-000000000003','{}')$$,'P0001','invalid_transition','Online orders have no manual approval');

create function pg_temp.place(n int) returns uuid language sql as $$
  select public.create_instagram_order(('40000000-0000-4000-8000-00000000000'||n)::uuid,'@demo','Demo',4525,
    '[{"variant":"20000000-0000-4000-8000-000000000001","quantity":2}]');
$$;
select lives_ok('select pg_temp.place(1)','Creates order');
select lives_ok('select pg_temp.place(1)','Retry is safe');
select is((select count(*) from public.order_items where order_id=pg_temp.place(1)),1::bigint,'Single item on retry');
select is((select total_centavos from public.orders where id=pg_temp.place(1)),69585,'Quantity, catalog price and shipping');
select is((select count(*) from public.production_tasks where item_id in (select id from public.order_items where order_id=pg_temp.place(1))),0::bigint,'No unpaid jobs');
select lives_ok('select pg_temp.place(2)','Second purchase');
update public.products set description='Changed' where name='Demo' and id='10000000-0000-4000-8000-000000000002';
select public.save_variant('10000000-0000-4000-8000-000000000002','black','M',200,false,'20000000-0000-4000-8000-000000000001',p_grams=>500);
select throws_ok('select pg_temp.place(4)','P0001','unavailable_variant','Unavailable selections fail');
select is((select description from public.order_items where order_id=pg_temp.place(1)),'Original','Description is frozen');
select is((select price_centavos from public.order_items where order_id=pg_temp.place(1)),32530,'Price is frozen');

select public.record_filament(gen_random_uuid(),'receive','Demo',500,'black','Order test');
create function pg_temp.pay(n int) returns void language sql as $$
  select public.confirm_instagram_payment(pg_temp.place(n),
    (select jsonb_object_agg(i.id,b.id) from public.order_items i cross join public.filament_batches b
     where i.order_id = pg_temp.place(n) and b.lot='Order test'));
$$;
select lives_ok('select pg_temp.pay(1)','Payment reserves two pieces');
select lives_ok('select pg_temp.pay(1)','Concurrent retry has no effect');
select is((select reserved_grams from public.filament_batches where lot='Order test'),300,'Reserves snapshot grams once');
select throws_ok('select pg_temp.pay(2)','P0001','missing_material','No overbooking');
select is((select payment::text from public.orders where id=pg_temp.place(2)),'pending','Insufficient stock rolls payment back');
select is((select count(*) from public.order_events where order_id=pg_temp.place(1) and event='paid' and actor_id=auth.uid()),1::bigint,'Payment audited once');

create function pg_temp.task(n int) returns uuid language sql as $$
  select t.id from public.production_tasks t join public.order_items i on t.item_id=i.id
    where i.order_id=pg_temp.place(1) and t.unit=n;
$$;
select throws_ok($$select public.record_filament(gen_random_uuid(),'release','Demo',
  p_reservation_id=>(select reservation_id from public.production_tasks where id=pg_temp.task(1)))$$,'42501',null,'No manual release');
select throws_ok($$select public.advance_order(pg_temp.place(1),'shipped')$$,'P0001','invalid_transition','Cannot ship before QA');
select lives_ok($$select public.change_production_task(pg_temp.task(1),1,'start')$$,'Start');
select throws_ok($$select public.advance_order(pg_temp.place(1),'cancelled')$$,'P0001','active_attempt','Active attempts must be settled');
select throws_ok($$select public.change_production_task(pg_temp.task(1),2,'approve',null,5,120,0)$$,'P0001','invalid_transition','Requires quality check');
select lives_ok($$select public.change_production_task(pg_temp.task(1),2,'fail',null,5,45,null,'Demo')$$,'Failed print');
select is((select waste_grams from public.print_attempts where task_id=pg_temp.task(1)),45,'Failure recorded as waste');
select lives_ok($$select public.change_production_task(pg_temp.task(1),3,'retry',(select id from public.filament_batches where lot='Order test'))$$,'New reservation');
select lives_ok($$select public.change_production_task(pg_temp.task(1),4,'start')$$,'Reprint');
select throws_ok($$select public.change_production_task(pg_temp.task(1),2,'fail',null,5,45,null,'Demo')$$,'P0001','invalid_transition','Old form cannot close new attempt');
select lives_ok($$select public.change_production_task(pg_temp.task(1),5,'inspect')$$,'Inspection');
select throws_ok($$select public.change_production_task(pg_temp.task(1),6,'approve',null,15,350,10)$$,'23514',null,'Cannot consume another reservation');
select lives_ok($$select public.change_production_task(pg_temp.task(1),6,'approve',null,15,160,10)$$,'Approve after QA');
select is((select physical_grams from public.filament_batches where lot='Order test'),295,'Actual consumption includes waste once');
select is((select fulfillment::text from public.orders where id=pg_temp.place(1)),'production','Second piece still pending');
select lives_ok($$select public.advance_order(pg_temp.place(1),'cancelled')$$,'Cancel outstanding pieces');
select is((select available_grams from public.filament_batches where lot='Order test'),295,'Only unused reservations returned');
select is((select payment::text from public.orders where id=pg_temp.place(1)),'paid','Cancellation does not imply a refund');

-- Two variants sharing one lot must be reserved as a single transaction.
select public.save_variant('10000000-0000-4000-8000-000000000002','black','M',200,true,'20000000-0000-4000-8000-000000000001',p_grams=>150);
select public.save_variant('10000000-0000-4000-8000-000000000002','black','L',400,true,p_grams=>150);
select public.create_instagram_order('40000000-0000-4000-8000-000000000005','@demo','Demo',0,
  (select jsonb_agg(jsonb_build_object('variant',id,'quantity',1))
    from public.product_variants where product_id='10000000-0000-4000-8000-000000000002'));
create function pg_temp.pay_multiple(lot_name text) returns void language sql as $$
  select public.confirm_instagram_payment('40000000-0000-4000-8000-000000000005',
    (select jsonb_object_agg(i.id,b.id) from public.order_items i cross join public.filament_batches b
     where i.order_id='40000000-0000-4000-8000-000000000005' and b.lot=lot_name));
$$;
select public.record_filament(gen_random_uuid(),'receive','Demo',500,'beige','Wrong color');
select throws_ok($$select pg_temp.pay_multiple('Wrong color')$$,'P0001','missing_material','Wrong color rejected');
select throws_ok($$select pg_temp.pay_multiple('Order test')$$,'P0001','missing_material','Second line exceeds shared lot balance');
select is((select reserved_grams from public.filament_batches where lot='Order test'),0,'No partial holds');
select public.record_filament(gen_random_uuid(),'receive','Demo',5,'black','Order test');
select lives_ok($$select pg_temp.pay_multiple('Order test')$$,'Retry succeeds after receiving missing grams');
select is((select available_grams from public.filament_batches where lot='Order test'),0,'All line items reserved');
select is((select count(*) from public.open_filament_reservations where batch_id in
  (select id from public.filament_batches where lot='Order test')),0::bigint,'Order holds hidden from manual settlement');
select throws_ok($$delete from public.order_events$$,'42501',null,'Owners cannot rewrite history');
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
select is((select count(*) from public.print_attempts),0::bigint,'Attempt data stays private');
select is((select count(*) from public.order_events),0::bigint,'Events stay private');
select throws_ok($$select pg_temp.place(4)$$,'42501',null,'Customers cannot register Instagram orders');
select * from finish();
rollback;
