-- Browser-earned badges. v035 uses order_count as a client-attested count
-- category. No orders or menu IDs are required for these badges.
begin;
insert into public.title_catalog_v035 (id,source,need,menu_ids) values
('mb_lv_10','order_count',10,'[]'::jsonb),
('mb_lv_20','order_count',20,'[]'::jsonb),
('mb_lv_30','order_count',30,'[]'::jsonb),
('mb_lv_40','order_count',40,'[]'::jsonb),
('mb_lv_50','order_count',50,'[]'::jsonb),
('mb_lv_60','order_count',60,'[]'::jsonb),
('mb_lv_70','order_count',70,'[]'::jsonb),
('mb_lv_80','order_count',80,'[]'::jsonb),
('mb_lv_90','order_count',90,'[]'::jsonb),
('mb_lv_100_1','order_count',100,'[]'::jsonb),
('mb_lv_100_2','order_count',100,'[]'::jsonb),
('mb_lv_100_3','order_count',100,'[]'::jsonb),
('mb_lv_100_4','order_count',100,'[]'::jsonb),
('mb_chain_15','order_count',15,'[]'::jsonb)
on conflict(id) do nothing;
commit;
select count(*) as mochi_titles_expected_14 from public.title_catalog_v035
where id in ('mb_lv_10','mb_lv_20','mb_lv_30','mb_lv_40','mb_lv_50','mb_lv_60','mb_lv_70','mb_lv_80','mb_lv_90','mb_lv_100_1','mb_lv_100_2','mb_lv_100_3','mb_lv_100_4','mb_chain_15') and source='order_count';
