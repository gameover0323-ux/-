-- 2026 クリスマス。既存の称号・もち報酬・プロフィール設定の後に一括実行。
begin;
create table if not exists public.christmas_2026 (
  user_id uuid primary key,
  received_at timestamptz not null default clock_timestamp(),
  icon text,
  edited_at timestamptz
);
alter table public.christmas_2026 enable row level security;
revoke all on public.christmas_2026 from public,anon,authenticated;

create or replace function public.xmas26_day() returns integer
language sql volatile security definer set search_path='' as $$
 select case (clock_timestamp() at time zone 'Asia/Tokyo')::date
   when date '2026-12-24' then 24 when date '2026-12-25' then 25 else 0 end
$$;
create or replace function public.xmas26_self() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r public.christmas_2026%rowtype;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required'; end if;
 select * into r from public.christmas_2026 where user_id=u;
 return jsonb_build_object('day',public.xmas26_day(),'received',r.user_id is not null,'icon',r.icon);
end;$$;
create or replace function public.xmas26_claim() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if public.xmas26_day()=0 then raise exception 'Event closed';end if;
 insert into public.christmas_2026(user_id) values(u) on conflict(user_id) do nothing;
 return public.xmas26_self();
end;$$;

-- x26:owned_base:part,x,y,size,angle[:...]  1=帽子 2=右 3=左。各1個まで。
create or replace function public.xmas26_save(p_icon text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); a text[]; fields int[]; used int[]:='{}'; i int;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required'; end if;
 perform 1 from public.christmas_2026 where user_id=u for update;
 if not found then raise exception 'Gift required'; end if;
 if public.xmas26_day()=0 then raise exception 'Event closed'; end if;
 if p_icon is null or length(p_icon)>100 then raise exception 'Invalid icon';end if;
 a:=string_to_array(p_icon,':');
 if cardinality(a) not between 3 and 5 or a[1]<>'x26' then raise exception 'Invalid base';end if;
 -- The studio's two standard mochi are always available. Reward mochi still require ownership.
 if a[2] !~ '^(chika|you)_(mochi_nomal|mochi_tap3|mochi_up5|mochi_idol2|(sita|hidari|migi|ue|msita|hsita|mue|hue)_nomal)$'
 and (a[2] not in ('izumi_smile','izumi_sleepy','izumi_cry','izumi_gentle','ceras','izumi_edelfied')
 or not coalesce(a[2]=any(public.mochi_reward_sync_v055(u)),false)) then raise exception 'Invalid base'; end if;
 for i in 3..cardinality(a) loop
  if a[i] !~ '^[123],[0-9]{1,3},[0-9]{1,3},[0-9]{1,2},-?[0-9]{1,3}$' then raise exception 'Invalid layer'; end if;
  fields:=string_to_array(a[i],',')::int[];
  if fields[1]=any(used) or fields[2]>100 or fields[3]>100 or fields[4] not between 8 and 90
    or abs(fields[5])>180 then raise exception 'Invalid placement'; end if;
  used:=array_append(used,fields[1]);
 end loop;
 update public.christmas_2026 set icon=p_icon,edited_at=clock_timestamp() where user_id=u and public.xmas26_day()<>0;
 if not found then raise exception 'Event closed';end if;
 return public.xmas26_self();
end;$$;

insert into public.title_catalog_v035(id,source,need,menu_ids) values
 ('xmas26_santa','xmas26',1,'[]'),('xmas26_christmas','xmas26',1,'[]'),('xmas26_night','xmas26',1,'[]')
 on conflict(id) do nothing;
-- Keep all previously installed award rules. Re-running this migration must not wrap twice.
do $migration$
begin
 if to_regprocedure('public.pre_xmas26_owned(uuid)') is null then
  alter function public.title_owned_v035(uuid) rename to pre_xmas26_owned;
 end if;
end;
$migration$;
revoke all on function public.pre_xmas26_owned(uuid) from public,anon,authenticated;
create or replace function public.title_owned_v035(u uuid) returns text[]
language sql stable security definer set search_path='' as $$
 select coalesce(public.pre_xmas26_owned(u),array[]::text[]) ||
 case when exists(select from public.christmas_2026 where user_id=u)
 then array['xmas26_santa','xmas26_christmas','xmas26_night'] else array[]::text[] end
$$;
revoke all on function public.title_owned_v035(uuid) from public,anon,authenticated;

-- Snapshot the saved icon into a pending profile. Later edits cannot change an approved snapshot.
create or replace function public.xmas26_profile(p_name text,p_bio text,p_mochi text,p_titles text[]) returns boolean
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); previous public.player_profiles_v033%rowtype; doc jsonb; checked text[];
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if p_name is null or char_length(btrim(p_name)) not between 1 and 20 or p_name~'[[:cntrl:]]' or char_length(coalesce(p_bio,''))>200 then raise exception 'Invalid text';end if;
 perform 1 from public.christmas_2026 where user_id=u and icon=p_mochi for update;
 if not found then raise exception 'Icon not saved';end if;
 checked:=public.title_validate_v035(u,p_titles);
 doc:=jsonb_build_object('name',btrim(p_name),'bio',coalesce(p_bio,''),'mochi',p_mochi,'title',null,'titles',to_jsonb(checked));
 perform pg_advisory_xact_lock(726103,34);
 select * into previous from public.player_profiles_v033 where user_id=u for update;
 if found then
  if previous.draft=doc and previous.review_state='pending' then return true;end if;
  if previous.approved=doc and previous.review_state='approved' then return true;end if;
  if previous.updated_at>now()-interval '30 seconds' then raise exception 'Please wait before editing';end if;
 else
  if (select count(*) from public.player_profiles_v033)>=1000 then raise exception 'Profile capacity';end if;
 end if;
 insert into public.player_profiles_v033(user_id,draft,review_state,updated_at) values(u,doc,'pending',now())
 on conflict(user_id) do update set draft=excluded.draft,review_state='pending',updated_at=now();
 return true;
end;$$;
revoke all on function public.xmas26_day(),public.xmas26_self(),public.xmas26_claim(),public.xmas26_save(text),public.xmas26_profile(text,text,text,text[]) from public,anon,authenticated;
grant execute on function public.xmas26_day() to anon,authenticated;
grant execute on function public.xmas26_self(),public.xmas26_claim(),public.xmas26_save(text),public.xmas26_profile(text,text,text,text[]) to authenticated;
commit;
select 'CHRISTMAS 2026 OK' as result, public.xmas26_day() as event_day;
