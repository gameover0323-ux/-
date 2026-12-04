-- Run after player-titles-v035.sql; local friendship titles are self-reported like other local titles.
begin;
insert into public.title_catalog_v035(id,source,need,menu_ids) values
('friend_2_1','friendship',2,'[]'::jsonb),
('friend_2_2','friendship',2,'[]'::jsonb),
('friend_3_1','friendship',3,'[]'::jsonb),
('friend_3_2','friendship',3,'[]'::jsonb),
('friend_4_1','friendship',4,'[]'::jsonb),
('friend_4_2','friendship',4,'[]'::jsonb),
('friend_5_1','friendship',5,'[]'::jsonb),
('friend_5_2','friendship',5,'[]'::jsonb),
('friend_6_1','friendship',6,'[]'::jsonb),
('friend_6_2','friendship',6,'[]'::jsonb),
('friend_7_1','friendship',7,'[]'::jsonb),
('friend_7_2','friendship',7,'[]'::jsonb),
('friend_8_1','friendship',8,'[]'::jsonb),
('friend_8_2','friendship',8,'[]'::jsonb),
('friend_9_1','friendship',9,'[]'::jsonb),
('friend_9_2','friendship',9,'[]'::jsonb),
('friend_10_1','friendship',10,'[]'::jsonb),
('friend_10_2','friendship',10,'[]'::jsonb),
('friend_11_1','friendship',11,'[]'::jsonb),
('friend_11_2','friendship',11,'[]'::jsonb),
('friend_12_1','friendship',12,'[]'::jsonb),
('friend_12_2','friendship',12,'[]'::jsonb),
('friend_13_1','friendship',13,'[]'::jsonb),
('friend_13_2','friendship',13,'[]'::jsonb),
('friend_14_1','friendship',14,'[]'::jsonb),
('friend_14_2','friendship',14,'[]'::jsonb),
('friend_15_1','friendship',15,'[]'::jsonb),
('friend_15_2','friendship',15,'[]'::jsonb),
('friend_20_1','friendship',20,'[]'::jsonb),
('friend_20_2','friendship',20,'[]'::jsonb),
('friend_20_3','friendship',20,'[]'::jsonb),
('friend_20_4','friendship',20,'[]'::jsonb),
('friend_50_1','friendship',50,'[]'::jsonb),
('friend_50_2','friendship',50,'[]'::jsonb)
on conflict(id) do update set source=excluded.source,need=excluded.need,menu_ids=excluded.menu_ids;
create or replace function public.title_validate_v035(u uuid,p_titles text[]) returns text[] language plpgsql stable security definer set search_path='' as $$
declare t text; s text; result text[]:=array[]::text[]; owned text[]:=public.title_owned_v035(u);
begin
 if p_titles is null or cardinality(p_titles)>4 then raise exception 'Invalid title slots';end if;
 foreach t in array p_titles loop
  select source into s from public.title_catalog_v035 where id=t;
  if t is null or s is null or (s not in ('photo','photo_all','order_count','order_all','friendship') and not(t=any(owned))) then raise exception 'Title locked';end if;
  result:=array_append(result,t);
 end loop;return result;
end;$$;
create or replace function public.title_public_slots_v035(u uuid,p jsonb) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(x.id order by x.pos),'[]'::jsonb)
 from jsonb_array_elements_text(case when jsonb_typeof(p->'titles')='array' then p->'titles' when p->>'title' is not null then jsonb_build_array(p->>'title') else '[]'::jsonb end) with ordinality x(id,pos)
 join public.title_catalog_v035 c on c.id=x.id
 where x.pos<=4 and (c.source in ('photo','photo_all','order_count','order_all','friendship') or x.id=any(public.title_owned_v035(u)));
$$;
revoke all on function public.title_validate_v035(uuid,text[]),public.title_public_slots_v035(uuid,jsonb) from public,anon,authenticated;
commit;
select 'FRIENDSHIP TITLE SQL OK' as result;
