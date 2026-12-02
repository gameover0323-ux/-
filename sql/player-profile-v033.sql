-- Step 59: public profile + hall titles. Run after full-course-hall-v032.sql.
begin;
create table if not exists public.player_profiles_v033(
 user_id uuid primary key,
 draft jsonb, approved jsonb,
 updated_at timestamptz not null default now(),
 reviewed_at timestamptz,
 review_state text not null default 'pending' check(review_state in ('pending','approved','rejected','hidden')),
 check(draft is null or jsonb_typeof(draft)='object'),
 check(approved is null or jsonb_typeof(approved)='object')
);
alter table public.player_profiles_v033 enable row level security;
revoke all on public.player_profiles_v033 from public,anon,authenticated;

-- No direct public access to player identifiers or unapproved text.
create or replace function public.player_titles_v033(p_user uuid) returns text[]
language sql stable security definer set search_path='' as $$
 select array_remove(array[
  case when exists(select 1 from public.hall_entries_v032 h where h.user_id=p_user and h.submitted_at is not null and h.state in ('pending','approved')) then 'hall_challenger'::text end,
  case when exists(select 1 from public.hall_entries_v032 h where h.user_id=p_user and h.state='approved' and h.published_at is not null) then 'hall_master'::text end
 ],null::text);
$$;
create or replace function public.player_self_v033() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid(); p public.player_profiles_v033%rowtype;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 select * into p from public.player_profiles_v033 where user_id=u;
 return jsonb_build_object('draft',p.draft,'approved',p.approved,'state',coalesce(p.review_state,'new'),'updated_at',p.updated_at,'titles',to_jsonb(public.player_titles_v033(u)));
end;$$;
create or replace function public.player_save_v033(p_name text,p_bio text,p_mochi text,p_title text) returns boolean
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); previous public.player_profiles_v033%rowtype; doc jsonb;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if p_name is null or char_length(btrim(p_name)) not between 1 and 20 or p_name ~ '[[:cntrl:]]' or char_length(coalesce(p_bio,''))>200 then raise exception 'Invalid text';end if;
 if p_mochi is null or p_mochi not in ('izumi_smile','izumi_sleepy') then raise exception 'Mochi locked';end if;
 if p_title is not null and not (p_title=any(public.player_titles_v033(u))) then raise exception 'Title locked';end if;
 doc:=jsonb_build_object('name',btrim(p_name),'bio',coalesce(p_bio,''),'mochi',p_mochi,'title',p_title);
 perform pg_advisory_xact_lock(726103,34);
 select * into previous from public.player_profiles_v033 where user_id=u for update;
 if found then
  if previous.draft=doc and previous.review_state='pending' then return true;end if;
  if previous.approved=doc and previous.review_state='approved' then return true;end if;
  if previous.updated_at>now()-interval '30 seconds' then raise exception 'Please wait before editing';end if;
 else
  if (select count(*) from public.player_profiles_v033)>=1000 then raise exception 'Profile capacity';end if;
 end if;
 insert into public.player_profiles_v033(user_id,draft,review_state,updated_at)
 values(u,doc,'pending',now()) on conflict(user_id) do update set draft=excluded.draft,review_state='pending',updated_at=now();
 return true;
end;$$;
create or replace function public.player_hide_v033() returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 update public.player_profiles_v033 set draft=null,approved=null,review_state='hidden',updated_at=now() where user_id=auth.uid();
 return true;
end;$$;
create or replace function public.player_admin_list_v033() returns table(user_id uuid,draft jsonb,approved jsonb,review_state text,updated_at timestamptz)
language plpgsql security definer set search_path='' as $$
begin
 if not public.hall_admin_v032() then raise exception 'Administrator required';end if;
 return query select p.user_id,p.draft,p.approved,p.review_state,p.updated_at from public.player_profiles_v033 p where p.draft is not null or p.approved is not null order by (p.review_state='pending') desc,p.updated_at desc limit 1000;
end;$$;
create or replace function public.player_admin_decide_v033(p_user uuid,p_action text,p_expected timestamptz) returns boolean
language plpgsql security definer set search_path='' as $$
declare p public.player_profiles_v033%rowtype;
begin
 if not public.hall_admin_v032() then raise exception 'Administrator required';end if;
 select * into p from public.player_profiles_v033 where user_id=p_user for update;
 if not found or p.updated_at is distinct from p_expected then raise exception 'Profile changed; refresh';end if;
 if p_action='approve' and p.review_state='pending' and p.draft is not null then
  update public.player_profiles_v033 set approved=draft,review_state='approved',reviewed_at=now(),updated_at=now() where user_id=p_user;
 elsif p_action='reject' and p.review_state='pending' then
  update public.player_profiles_v033 set draft=null,review_state='rejected',reviewed_at=now(),updated_at=now() where user_id=p_user;
 elsif p_action='hide' then
  update public.player_profiles_v033 set draft=null,approved=null,review_state='hidden',reviewed_at=now(),updated_at=now() where user_id=p_user;
 else raise exception 'Invalid action';end if;
 return true;
end;$$;

-- Keep the original v032 RPC for older pages; no schema changes to existing hall/photo tables.
create or replace function public.hall_public_v033(p_offset integer default 0)
returns table(photo_id uuid,display_name text,caption text,visit_date date,service text,course jsonb,reference_total integer,admin_comment text,published_at timestamptz,storage_path text,profile jsonb)
language sql stable security definer set search_path='' as $$
 select h.id,h.display_name,h.caption,h.visit_date,h.service,h.course,h.reference_total,h.admin_comment,h.published_at,h.id::text||'.jpg',
 case when p.approved is null then null else
 jsonb_build_object('name',p.approved->>'name','bio',p.approved->>'bio','mochi',p.approved->>'mochi',
 'title',case when (p.approved->>'title')=any(public.player_titles_v033(h.user_id)) then p.approved->>'title' else null end) end
 from public.hall_entries_v032 h left join public.player_profiles_v033 p on p.user_id=h.user_id
 where h.state='approved' and h.published_at is not null
 order by h.published_at desc,h.id offset greatest(0,least(coalesce(p_offset,0),200)) limit 9;
$$;
revoke all on function public.player_titles_v033(uuid),public.player_self_v033(),public.player_save_v033(text,text,text,text),public.player_hide_v033(),public.player_admin_list_v033(),public.player_admin_decide_v033(uuid,text,timestamptz),public.hall_public_v033(integer) from public,anon,authenticated;
grant execute on function public.player_self_v033(),public.player_save_v033(text,text,text,text),public.player_hide_v033(),public.player_admin_list_v033(),public.player_admin_decide_v033(uuid,text,timestamptz) to authenticated;
grant execute on function public.hall_public_v033(integer) to anon,authenticated;
commit;
select 'STEP 59 PROFILE SQL OK' as result;
