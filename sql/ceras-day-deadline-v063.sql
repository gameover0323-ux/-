-- 0.0.63 — Ceras deadline: midnight JST, retaining 60% salmon.
-- Run after ceras-event-v056.sql and ceras-titles-v061.sql.
-- Includes v062; a separate v062 execution is not needed.
-- Extend only today's uncleared challenges; never reset their target or submission.
begin;
create or replace function public.ceras_start_v056() returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare u uuid:=auth.uid(); s jsonb; t timestamptz:=clock_timestamp(); deadline timestamptz; target text; draw integer;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,56056));
 s:=public.ceras_self_v056();
 if s->>'state' not in ('new','expired') then return s;end if;
 if exists(select 1 from public.mochi_rewards_v055 where user_id=u and mochi_id='ceras') then raise exception 'Already cleared';end if;
 deadline:=((date_trunc('day',t at time zone 'Asia/Tokyo')+interval '1 day') at time zone 'Asia/Tokyo');
 -- 15 equiprobable slots: salmon 9/15, each other item 2/15.
 draw:=floor(random()*15)::integer;
 target:=case when draw<9 then 'sake_single'
              when draw<11 then 'gyudon_small'
              when draw<13 then 'asari'
              else 'natto' end;
 insert into public.ceras_events_v056(user_id,menu_id,started_at,expires_at) values(u,target,t,deadline)
 on conflict(user_id) do update set id=gen_random_uuid(),menu_id=excluded.menu_id,started_at=excluded.started_at,expires_at=excluded.expires_at,photo_id=null,cleared_at=null;
 return public.ceras_self_v056();
end;$$;

revoke all on function public.ceras_start_v056() from public,anon,authenticated;
grant execute on function public.ceras_start_v056() to authenticated;
-- Extend today's existing uncleared challenges, including ones that expired earlier today.
with bounds as (
 select (date_trunc('day',now() at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo') as today_start,
 ((date_trunc('day',now() at time zone 'Asia/Tokyo')+interval '1 day') at time zone 'Asia/Tokyo') as tomorrow_start
)
update public.ceras_events_v056 e
set expires_at=b.tomorrow_start
from bounds b
where e.cleared_at is null
  and e.started_at>=b.today_start and e.started_at<b.tomorrow_start
  and e.expires_at<b.tomorrow_start;
commit;
select 'CERAS DAY DEADLINE SQL OK' as result;
