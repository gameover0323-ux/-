-- v0.0.57 Ceras first encounter. Run AFTER mochi-rewards-v055.sql.
begin;
create table if not exists public.ceras_events_v056(
 user_id uuid primary key, id uuid not null unique default gen_random_uuid(),
 menu_id text not null check(menu_id in ('gyudon_small','sake_single','asari','natto')),
 started_at timestamptz not null, expires_at timestamptz not null,
 photo_id uuid, cleared_at timestamptz, check(expires_at>started_at)
);
alter table public.ceras_events_v056 enable row level security;
revoke all on public.ceras_events_v056 from public,anon,authenticated;
create or replace function public.ceras_ready_v056() returns boolean
language sql stable security definer set search_path='' as $$ select true; $$;
-- No direct read of another player's challenge or submission.
create or replace function public.ceras_self_v056() returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare u uuid:=auth.uid(); e public.ceras_events_v056%rowtype; candidate uuid; pstatus text; result_state text;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required'; end if;
 select * into e from public.ceras_events_v056 where user_id=u for update;
 if not found then return jsonb_build_object('state','new');end if;
 if e.cleared_at is not null then result_state:='cleared';
 else
  if e.photo_id is not null then
   select status into pstatus from public.photo_submissions where id=e.photo_id and user_id=u and menu_id=e.menu_id and photo_type='menu';
   if pstatus is null or pstatus not in ('pending','approved') then
    update public.ceras_events_v056 set photo_id=null where user_id=u;
    e.photo_id:=null;pstatus:=null;
   end if;
  end if;
  if e.photo_id is null then
   -- Recover a valid in-window upload even when the client lost its connection after sending.
   -- An approved log can prove timing if approval also occurred before the deadline.
   select p.id into candidate from public.photo_submissions p
   join public.game_guest_photo_log l on l.photo_id=p.id and l.user_id=p.user_id
   where p.user_id=u and p.photo_type='menu' and p.menu_id=e.menu_id and p.status in ('pending','approved')
    and p.created_at>=e.started_at and p.created_at<e.expires_at
    and (exists(select 1 from storage.objects o where o.bucket_id='menu-photos-pending' and o.name=p.storage_path and o.created_at>=e.started_at and o.created_at<e.expires_at)
     or exists(select 1 from public.title_awards_log_v035 a where a.kind='menu' and a.object_id=p.id and a.user_id=u and a.menu_id=e.menu_id and a.awarded_at>=e.started_at and a.awarded_at<e.expires_at))
   order by (p.status='approved') desc,p.created_at,p.id limit 1;
   if candidate is not null then
    update public.ceras_events_v056 set photo_id=candidate where user_id=u;
    e.photo_id:=candidate;
    select status into pstatus from public.photo_submissions where id=candidate and user_id=u;
   end if;
  end if;
  result_state:=case when pstatus='approved' then 'ready' when pstatus='pending' then 'waiting' when now()<e.expires_at then 'active' else 'expired' end;
 end if;
 return jsonb_build_object('state',result_state,'id',e.id,'menu',e.menu_id,'started_at',e.started_at,'expires_at',e.expires_at);
end;$$;
create or replace function public.ceras_start_v056() returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare u uuid:=auth.uid(); s jsonb; t timestamptz:=clock_timestamp(); deadline timestamptz; target text;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,56056));
 s:=public.ceras_self_v056();
 if s->>'state' not in ('new','expired') then return s;end if;
 if exists(select 1 from public.mochi_rewards_v055 where user_id=u and mochi_id='ceras') then raise exception 'Already cleared';end if;
 deadline:=least(t+interval '6 hours',((date_trunc('day',t at time zone 'Asia/Tokyo')+interval '1 day') at time zone 'Asia/Tokyo'));
 target:=(array['gyudon_small','sake_single','asari','natto'])[1+floor(random()*4)::integer];
 insert into public.ceras_events_v056(user_id,menu_id,started_at,expires_at) values(u,target,t,deadline)
 on conflict(user_id) do update set id=gen_random_uuid(),menu_id=excluded.menu_id,started_at=excluded.started_at,expires_at=excluded.expires_at,photo_id=null,cleared_at=null;
 return public.ceras_self_v056();
end;$$;
create or replace function public.ceras_clear_v056(p_event uuid) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare u uuid:=auth.uid(); s jsonb;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,56056));
 s:=public.ceras_self_v056();
 if p_event is null or s->>'id' is distinct from p_event::text then raise exception 'Invalid challenge';end if;
 if s->>'state'='cleared' then return s;end if;
 if s->>'state'<>'ready' then raise exception 'Approved challenge photo required';end if;
 -- Approval is checked once more while locking the actual submission row.
 perform 1 from public.photo_submissions p join public.ceras_events_v056 e on e.photo_id=p.id
 where e.user_id=u and e.id=p_event and p.user_id=u and p.menu_id=e.menu_id and p.photo_type='menu' and p.status='approved' for update of p;
 if not found then raise exception 'Approval no longer available';end if;
 insert into public.mochi_rewards_v055(user_id,mochi_id) values(u,'ceras') on conflict do nothing;
 update public.ceras_events_v056 set cleared_at=now() where user_id=u and id=p_event and cleared_at is null;
 return public.ceras_self_v056();
end;$$;
revoke all on function public.ceras_ready_v056(),public.ceras_self_v056(),public.ceras_start_v056(),public.ceras_clear_v056(uuid) from public,anon,authenticated;
grant execute on function public.ceras_ready_v056() to anon,authenticated;
grant execute on function public.ceras_self_v056(),public.ceras_start_v056(),public.ceras_clear_v056(uuid) to authenticated;
commit;
select 'CERAS EVENT SQL OK' as result;
