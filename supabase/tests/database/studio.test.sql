begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users (id) values ('00000000-0000-4000-8000-000000000001'), ('00000000-0000-4000-8000-000000000002');
insert into public.administrators (user_id) values ('00000000-0000-4000-8000-000000000001');

set local role anon;
select ok(not has_table_privilege('anon', 'public.filament_batches', 'select'), 'Anonymous visitors cannot read stock');
select ok(not has_function_privilege('anon', 'public.record_filament(uuid,public.filament_operation,text,integer,text,text,uuid,uuid)', 'execute'), 'No anonymous movements');
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
insert into public.collections (id, name) values ('10000000-0000-4000-8000-000000000001', 'Demo studio');
insert into public.products (id, collection_id, name, description) values
  ('10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Demo studio', 'Demo');
select lives_ok($$select public.save_variant('10000000-0000-4000-8000-000000000002', 'beige', 'M', 12020, true, p_grams => 250)$$, 'Owner creates variant');
select is((select s.filament_grams from public.variant_production s
  join public.product_variants v on v.id=s.variant_id
  where v.product_id='10000000-0000-4000-8000-000000000002' and v.size_label='M' and v.color_id='beige'),
  250, 'Manufacturing data stored');
select throws_ok($$select public.save_variant('10000000-0000-4000-8000-000000000002', 'beige', 'L', 12300, true, p_grams => -1)$$, '23514', null, 'Invalid production data fails');
select is((select count(*) from public.product_variants where product_id = '10000000-0000-4000-8000-000000000002'), 1::bigint, 'Rollback covers public fields');

select lives_ok($$select public.record_filament('20000000-0000-4000-8000-000000000001', 'receive', 'Receipt', 500, 'beige', 'Demo')$$, 'Receives a new lot');
select lives_ok($$select public.record_filament('20000000-0000-4000-8000-000000000001', 'receive', 'Receipt', 500, 'beige', 'Demo')$$, 'Retry is safe');
select throws_ok($$select public.record_filament('20000000-0000-4000-8000-000000000001', 'receive', 'Changed', 600, 'beige', 'Demo')$$, '23505', null, 'Reused ID cannot change movement');
select is((select physical_grams from public.filament_batches where lot = 'Demo'), 500, 'Retry does not add stock twice');
select lives_ok($$select public.record_filament('20000000-0000-4000-8000-000000000002','reserve','Demo hold',350,p_batch_id => (select id from public.filament_batches where lot = 'Demo'))$$, 'Reserve grams');
select is((select available_grams from public.filament_batches where lot = 'Demo'), 150, 'Reserved stock is unavailable');
select throws_ok($$select public.record_filament(gen_random_uuid(), 'consume','Too much',151,p_batch_id => (select id from public.filament_batches where lot = 'Demo'))$$, '23514', null, 'Cannot consume reserved stock');
select is((select count(*) from public.filament_movements where actor_id = auth.uid()), 2::bigint, 'Rejected movement is rolled back');
select lives_ok($$select public.record_filament(gen_random_uuid(),'release','Cancelled',p_reservation_id => '20000000-0000-4000-8000-000000000002')$$, 'Release restores stock');
select throws_ok($$select public.record_filament(gen_random_uuid(),'use_reserved','Duplicate',p_reservation_id => '20000000-0000-4000-8000-000000000002')$$, '23505', null, 'Cannot settle one reservation twice');
select is((select available_grams from public.filament_batches where lot = 'Demo'), 500, 'Released grams available');
select lives_ok($$select public.record_filament('20000000-0000-4000-8000-000000000003','reserve','Next',125,p_batch_id => (select id from public.filament_batches where lot = 'Demo'))$$, 'New reservation');
select lives_ok($$select public.record_filament(gen_random_uuid(),'use_reserved','Done',p_reservation_id => '20000000-0000-4000-8000-000000000003')$$, 'Consumes exact reservation');
select is((select physical_grams from public.filament_batches where lot = 'Demo'), 375, 'Actual stock reflects use');
select is((select count(*) from public.open_filament_reservations where batch_id = (select id from public.filament_batches where lot = 'Demo')), 0::bigint, 'Settled reservations hidden');
select throws_ok($$update public.filament_batches set physical_grams=1000$$,'42501',null,'Even owners cannot bypass the ledger');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
select throws_ok($$insert into public.collections (name) values ('Blocked')$$, '42501', null, 'Only owners can create collections');
select throws_ok($$select public.save_variant('10000000-0000-4000-8000-000000000002','beige','L',1,true)$$,'42501',null,'Customers cannot call owner variant logic');
select throws_ok($$select public.record_filament(gen_random_uuid(),'receive','Fake',500,'beige','Demo')$$,'42501',null,'Customers cannot receive stock');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('catalog-photos', 'demo.webp')$$,'42501',null,'Customers cannot add photos');
select is((select count(*) from public.filament_movements), 0::bigint, 'Ledger stays private');
select is((select count(*) from public.variant_production), 0::bigint, 'Production estimates stay private');
select is((select count(*) from public.products where name = 'Demo studio'), 0::bigint, 'Owner drafts hidden from customers');
select * from finish();
rollback;
