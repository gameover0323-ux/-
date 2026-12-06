-- v0.0.56: permanent server-side mochi rewards. Run after v035/v040.
begin;
create table if not exists public.mochi_rewards_v055(
 user_id uuid not null, mochi_id text not null check(mochi_id in ('izumi_cry','izumi_gentle','ceras')),
 awarded_at timestamptz not null default now(), primary key(user_id,mochi_id)
);
alter table public.mochi_rewards_v055 enable row level security;
revoke all on public.mochi_rewards_v055 from public,anon,authenticated;
create or replace function public.mochi_reward_sync_v055(u uuid) returns text[]
language plpgsql volatile security definer set search_path='' as $$
begin
 if u is null or u is distinct from auth.uid() or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if exists(select 1 from public.title_awards_log_v035 l where l.user_id=u and l.kind='profile')
 or exists(select 1 from public.player_profiles_v033 p where p.user_id=u and p.approved is not null) then
  insert into public.mochi_rewards_v055(user_id,mochi_id) values(u,'izumi_cry') on conflict do nothing;
 end if;
 -- Existing successful approval logs, finished hall submissions, or actual guest-uploaded file, not reservation alone.
 if exists(select 1 from public.title_awards_log_v035 l where l.user_id=u and l.kind in ('menu','mochi','hall'))
 or exists(select 1 from public.hall_entries_v032 h where h.user_id=u and h.submitted_at is not null)
 or exists(select 1 from public.photo_submissions p join public.game_guest_photo_log l on l.photo_id=p.id and l.user_id=p.user_id
  join storage.objects o on o.bucket_id='menu-photos-pending' and o.name=p.storage_path
  where p.user_id=u and p.status='pending' and p.photo_type in ('menu','mochi')) then
  insert into public.mochi_rewards_v055(user_id,mochi_id) values(u,'izumi_gentle') on conflict do nothing;
 end if;
 return array['izumi_smile','izumi_sleepy']::text[]||array(select r.mochi_id from public.mochi_rewards_v055 r where r.user_id=u order by r.mochi_id);
end;$$;
create or replace function public.mochi_reward_self_v055() returns text[]
language sql volatile security definer set search_path='' as $$ select public.mochi_reward_sync_v055(auth.uid()); $$;
revoke all on function public.mochi_reward_sync_v055(uuid),public.mochi_reward_self_v055() from public,anon,authenticated;
grant execute on function public.mochi_reward_self_v055() to authenticated;
-- Preserve existing profile validation/title handling. Only change the mochi allowlist.
create or replace function public.player_save_v035(p_name text,p_bio text,p_mochi text,p_titles text[]) returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); previous public.player_profiles_v033%rowtype; doc jsonb; checked text[];
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if p_name is null or char_length(btrim(p_name)) not between 1 and 20 or p_name~'[[:cntrl:]]' or char_length(coalesce(p_bio,''))>200 then raise exception 'Invalid text';end if;
 if p_mochi is null or not(p_mochi=any(public.mochi_reward_sync_v055(u))) then raise exception 'Mochi locked';end if;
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
 insert into public.player_profiles_v033(user_id,draft,review_state,updated_at) values(u,doc,'pending',now()) on conflict(user_id) do update set draft=excluded.draft,review_state='pending',updated_at=now();
 return true;
end;$$;

revoke all on function public.player_save_v035(text,text,text,text[]) from public,anon,authenticated;
grant execute on function public.player_save_v035(text,text,text,text[]) to authenticated;
commit;
select 'MOCHI REWARD SQL OK' as result;
