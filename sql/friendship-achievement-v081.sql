-- v0.0.81: add the rank-4 friendship title pair. Run after friendship-titles-v040.sql.
-- Friendship titles use the existing local achievement validation model.
begin;
insert into public.title_catalog_v035(id,source,need,menu_ids) values
 ('friend_20_5','friendship',20,'[]'::jsonb),
 ('friend_20_6','friendship',20,'[]'::jsonb)
on conflict(id) do update set source=excluded.source,need=excluded.need,menu_ids=excluded.menu_ids;
commit;
select 'friendship-achievement-v081 ready' as result;
