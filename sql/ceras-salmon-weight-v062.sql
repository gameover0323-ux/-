-- 0.0.62 — Salmon-weighted Ceras challenge.
-- Run after ceras-event-v056.sql and ceras-titles-v061.sql.
-- Only new/expired challenges are affected; no rows are migrated or reset.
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
 deadline:=least(t+interval '6 hours',((date_trunc('day',t at time zone 'Asia/Tokyo')+interval '1 day') at time zone 'Asia/Tokyo'));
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
commit;
select 'CERAS SALMON WEIGHT SQL OK' as result;
