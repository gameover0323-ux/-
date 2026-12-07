-- v0.0.70: independent moderated dining/home-cooking gallery. Run in Supabase SQL Editor.
begin;
create table if not exists public.extra_meal_posts_v070(
 id uuid primary key default gen_random_uuid(), user_id uuid not null, local_id uuid not null,
 mode text not null check(mode in ('eatout','home')), store_name text not null, store_key text not null,
 category text not null, category_key text not null, dish text not null, price integer,
 location text not null, ingredients text not null, recipe text not null, review text not null,
 display_name text not null, image_b64 text, state text not null default 'pending' check(state in ('pending','approved','rejected','withdrawn')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), published_at timestamptz,
 unique(user_id,local_id)
);
create index if not exists extra_meal_public_v070 on public.extra_meal_posts_v070(mode,store_key,category_key,published_at desc,id) where state='approved';
create index if not exists extra_meal_user_v070 on public.extra_meal_posts_v070(user_id,created_at desc);
create table if not exists public.extra_meal_reports_v070(post_id uuid not null references public.extra_meal_posts_v070(id) on delete cascade,user_id uuid not null,reason text not null,created_at timestamptz not null default now(),resolved boolean not null default false,primary key(post_id,user_id));
alter table public.extra_meal_posts_v070 enable row level security;
alter table public.extra_meal_reports_v070 enable row level security;
revoke all on public.extra_meal_posts_v070,public.extra_meal_reports_v070 from public,anon,authenticated;
create or replace function public.extra_meal_ready_v070() returns boolean language sql stable security definer set search_path='' as $$ select true $$;
create or replace function public.extra_meal_key_v070(s text) returns text language sql immutable set search_path='' as $$ select lower(btrim(regexp_replace(normalize(coalesce(s,''),NFKC),'[[:space:]]+',' ','g'))) $$;
create or replace function public.extra_meal_image_ok_v070(s text) returns boolean language sql immutable set search_path='' as $$
 select coalesce(char_length(s) between 16 and 349528 and s ~ '^[A-Za-z0-9+/]+={0,2}$' and left(s,4)='/9j/',false)
$$;
create or replace function public.extra_meal_meta_v070(r public.extra_meal_posts_v070) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',r.id,'mode',r.mode,'store',r.store_name,'storeKey',r.store_key,'category',r.category,'categoryKey',r.category_key,'name',r.dish,'price',r.price,'location',r.location,'ingredients',r.ingredients,'recipe',r.recipe,'review',r.review,'displayName',r.display_name,'publishedAt',r.published_at)
$$;
create or replace function public.extra_meal_post_v070(p_local_id uuid,p_data jsonb,p_image text,p_consent boolean) returns uuid language plpgsql volatile security definer set search_path='' as $$
declare u uuid:=auth.uid(); m text:=p_data->>'mode'; s text:=btrim(coalesce(p_data->>'store','')); c text:=btrim(coalesce(p_data->>'category','')); d text:=btrim(coalesce(p_data->>'name','')); loc text:=btrim(coalesce(p_data->>'location','')); ing text:=btrim(coalesce(p_data->>'ingredients','')); rec text:=btrim(coalesce(p_data->>'recipe','')); rev text:=btrim(coalesce(p_data->>'review','')); nick text:=btrim(coalesce(p_data->>'displayName','')); price integer; result uuid;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if p_consent is distinct from true or p_local_id is null or m is null or m not in ('eatout','home') or char_length(d) not between 1 and 100 or char_length(rev)>1500 or char_length(nick)>20 or not public.extra_meal_image_ok_v070(p_image) then raise exception 'Invalid submission';end if;
 if m='eatout' then
  if char_length(s) not between 1 and 100 or char_length(c)>60 or char_length(loc)>150 or coalesce(p_data->>'price','') !~ '^[0-9]{1,7}$' then raise exception 'Invalid restaurant data';end if;
  price:=(p_data->>'price')::integer;if c='' then c:='未分類';end if;ing:='';rec:='';
 else
  if char_length(ing)>2000 or char_length(rec)>4000 then raise exception 'Invalid recipe';end if;
  s:='自炊';c:='料理';loc:='';price:=null;
 end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,70070));
 select id into result from public.extra_meal_posts_v070 where user_id=u and local_id=p_local_id;
 if found then return result;end if;
 if (select count(*) from public.extra_meal_posts_v070 where user_id=u and created_at>now()-interval '24 hours')>=10 or (select count(*) from public.extra_meal_posts_v070 where user_id=u and state='pending')>=20 then raise exception 'Posting limit';end if;
 insert into public.extra_meal_posts_v070(user_id,local_id,mode,store_name,store_key,category,category_key,dish,price,location,ingredients,recipe,review,display_name,image_b64)
 values(u,p_local_id,m,s,public.extra_meal_key_v070(s),c,public.extra_meal_key_v070(c),d,price,loc,ing,rec,rev,nick,p_image) returning id into result;
 return result;
end;$$;
create or replace function public.extra_meal_groups_v070(p_query text default '',p_offset integer default 0) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(g) order by g.mode,g.store_key),'[]'::jsonb) from (
 select mode,store_key,min(store_name) as store,count(*) as count from public.extra_meal_posts_v070
 where state='approved' and strpos(public.extra_meal_key_v070(store_name||' '||category||' '||dish||' '||location),public.extra_meal_key_v070(left(coalesce(p_query,''),100)))>0
 group by mode,store_key order by mode,store_key offset greatest(0,least(coalesce(p_offset,0),100000)) limit 16) g
$$;
create or replace function public.extra_meal_categories_v070(p_mode text,p_store text,p_query text default '',p_offset integer default 0) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(g) order by g.category_key),'[]'::jsonb) from (
 select category_key,min(category) as category,count(*) as count from public.extra_meal_posts_v070 where state='approved' and mode=p_mode and store_key=p_store and strpos(public.extra_meal_key_v070(store_name||' '||category||' '||dish||' '||location),public.extra_meal_key_v070(left(coalesce(p_query,''),100)))>0
 group by category_key order by category_key offset greatest(0,least(coalesce(p_offset,0),100000)) limit 16) g
$$;
create or replace function public.extra_meal_list_v070(p_mode text,p_store text,p_category text,p_query text default '',p_offset integer default 0) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(r.meta order by r.published_at desc,r.id),'[]'::jsonb)
 from (select public.extra_meal_meta_v070(p) as meta,p.published_at,p.id from public.extra_meal_posts_v070 p where state='approved' and mode=p_mode and store_key=p_store and category_key=p_category and strpos(public.extra_meal_key_v070(store_name||' '||category||' '||dish||' '||location),public.extra_meal_key_v070(left(coalesce(p_query,''),100)))>0 order by published_at desc,id offset greatest(0,least(coalesce(p_offset,0),100000)) limit 9) r
$$;
create or replace function public.extra_meal_public_image_v070(p_id uuid) returns text language sql stable security definer set search_path='' as $$ select image_b64 from public.extra_meal_posts_v070 where id=p_id and state='approved' $$;
create or replace function public.extra_meal_mine_v070(p_local_id uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 return (select jsonb_build_object('id',id,'state',state) from public.extra_meal_posts_v070 where user_id=auth.uid() and local_id=p_local_id);
end;$$;
create or replace function public.extra_meal_withdraw_v070(p_id uuid) returns boolean language plpgsql volatile security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 update public.extra_meal_posts_v070 set state='withdrawn',image_b64=null,published_at=null,updated_at=now() where id=p_id and user_id=auth.uid() and state in ('pending','approved','rejected');return found;
end;$$;
create or replace function public.extra_meal_report_v070(p_id uuid,p_reason text) returns boolean language plpgsql volatile security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if p_reason is null or p_reason not in ('rights','inappropriate','other') or not exists(select 1 from public.extra_meal_posts_v070 where id=p_id and state='approved') then raise exception 'Invalid report';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,70071));
 if (select count(*) from public.extra_meal_reports_v070 where user_id=auth.uid() and created_at>now()-interval '24 hours')>=20 then raise exception 'Report limit';end if;
 insert into public.extra_meal_reports_v070(post_id,user_id,reason) values(p_id,auth.uid(),p_reason) on conflict do nothing;return true;
end;$$;
create or replace function public.extra_meal_admin_list_v070(p_state text default 'pending',p_offset integer default 0) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not coalesce(public.hall_admin_v032(),false) then raise exception 'Administrator required';end if;
 return (select coalesce(jsonb_agg(r.meta order by r.created_at,r.id),'[]'::jsonb)
 from (select public.extra_meal_meta_v070(p)||jsonb_build_object('state',p.state,'updatedAt',p.updated_at,'reports',(select count(*) from public.extra_meal_reports_v070 t where t.post_id=p.id and not t.resolved)) as meta,p.created_at,p.id from public.extra_meal_posts_v070 p where (p_state='reports' and p.state='approved' and exists(select 1 from public.extra_meal_reports_v070 t where t.post_id=p.id and not t.resolved)) or p.state=p_state order by p.created_at,p.id offset greatest(0,least(coalesce(p_offset,0),100000)) limit 21) r);
end;$$;
create or replace function public.extra_meal_admin_image_v070(p_id uuid) returns text language plpgsql stable security definer set search_path='' as $$
begin if not coalesce(public.hall_admin_v032(),false) then raise exception 'Administrator required';end if;return (select image_b64 from public.extra_meal_posts_v070 where id=p_id);end;$$;
create or replace function public.extra_meal_admin_decide_v070(p_id uuid,p_expected timestamptz,p_action text,p_image text default null) returns boolean language plpgsql volatile security definer set search_path='' as $$
begin
 if not coalesce(public.hall_admin_v032(),false) then raise exception 'Administrator required';end if;
 if p_action='approve' and public.extra_meal_image_ok_v070(p_image) then
  update public.extra_meal_posts_v070 set state='approved',image_b64=p_image,published_at=now(),updated_at=now() where id=p_id and state='pending' and updated_at=p_expected;
 elsif p_action='reject' then
  update public.extra_meal_posts_v070 set state='rejected',image_b64=null,published_at=null,updated_at=now() where id=p_id and state in ('pending','approved') and updated_at=p_expected;
 elsif p_action='resolve' then
  update public.extra_meal_reports_v070 set resolved=true where post_id=p_id and not resolved;return true;
 else raise exception 'Invalid decision';end if;
 if not found then raise exception 'Post changed; refresh';end if;
 if p_action='reject' then update public.extra_meal_reports_v070 set resolved=true where post_id=p_id;end if;
 return true;
end;$$;
revoke all on function public.extra_meal_key_v070(text),public.extra_meal_image_ok_v070(text),public.extra_meal_meta_v070(public.extra_meal_posts_v070),public.extra_meal_ready_v070(),public.extra_meal_post_v070(uuid,jsonb,text,boolean),public.extra_meal_groups_v070(text,integer),public.extra_meal_categories_v070(text,text,text,integer),public.extra_meal_list_v070(text,text,text,text,integer),public.extra_meal_public_image_v070(uuid),public.extra_meal_mine_v070(uuid),public.extra_meal_withdraw_v070(uuid),public.extra_meal_report_v070(uuid,text),public.extra_meal_admin_list_v070(text,integer),public.extra_meal_admin_image_v070(uuid),public.extra_meal_admin_decide_v070(uuid,timestamptz,text,text) from public,anon,authenticated;
grant execute on function public.extra_meal_ready_v070(),public.extra_meal_groups_v070(text,integer),public.extra_meal_categories_v070(text,text,text,integer),public.extra_meal_list_v070(text,text,text,text,integer),public.extra_meal_public_image_v070(uuid) to anon,authenticated;
grant execute on function public.extra_meal_post_v070(uuid,jsonb,text,boolean),public.extra_meal_mine_v070(uuid),public.extra_meal_withdraw_v070(uuid),public.extra_meal_report_v070(uuid,text),public.extra_meal_admin_list_v070(text,integer),public.extra_meal_admin_image_v070(uuid),public.extra_meal_admin_decide_v070(uuid,timestamptz,text,text) to authenticated;
create or replace function public.extra_meal_my_posts_v070(p_offset integer default 0) returns jsonb language plpgsql stable security definer set search_path='' as $extra_meal_my_posts$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 return (select coalesce(jsonb_agg(r.meta order by r.created_at desc,r.id),'[]'::jsonb) from (
  select public.extra_meal_meta_v070(p)||jsonb_build_object('state',p.state) as meta,p.created_at,p.id from public.extra_meal_posts_v070 p where p.user_id=auth.uid() order by p.created_at desc,p.id offset greatest(0,least(coalesce(p_offset,0),100000)) limit 11
 ) r);
end;$extra_meal_my_posts$;
revoke all on function public.extra_meal_my_posts_v070(integer) from public,anon,authenticated;
grant execute on function public.extra_meal_my_posts_v070(integer) to authenticated;
commit;
select 'EXTRA MEALS v070 OK' as result;