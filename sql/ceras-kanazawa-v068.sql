-- 0.0.68 — Kanazawa encounters count toward master titles; boost 30%.
-- Run once in Supabase SQL Editor after ceras-titles-v061.sql. Safe to rerun.
-- Existing encounter records are retained. Summons do not create encounter records.
-- GPS boost is still a client assertion, not server-verified location.
begin;
create or replace function public.title_owned_v035(u uuid) returns text[] language sql stable security definer set search_path='' as $$
 select coalesce(array_agg(c.id order by c.id),array[]::text[]) from public.title_catalog_v035 c
 where c.source='default'
 or (c.source='beta' and exists(select 1 from auth.users a cross join public.title_window_v035 w where a.id=u and a.created_at>=w.starts_at and a.created_at<w.ends_at))
 or (c.source='veteran' and exists(select 1 from public.title_awards_log_v035 l cross join public.title_window_v035 w where l.user_id=u and l.kind='profile' and l.awarded_at>=w.starts_at and l.awarded_at<w.ends_at))
 or (c.source='upload_menu' and (select count(*) from public.title_awards_log_v035 l where l.user_id=u and l.kind='menu')>=c.need)
 or (c.source='upload_mochi' and (select count(*) from public.title_awards_log_v035 l where l.user_id=u and l.kind='mochi')>=c.need)
 or (c.source='limited' and exists(select 1 from public.title_awards_log_v035 l where l.user_id=u and l.kind='menu' and c.menu_ids ? l.menu_id))
 or (c.source='hall' and exists(select 1 from public.title_awards_log_v035 l where l.user_id=u and l.kind='hall'))
 or (c.source='legacy' and c.id=any(public.player_titles_v033(u)))
 or (c.source='ceras_meet' and (select count(*) from public.ceras_encounters_v061 e where e.user_id=u and e.mode in ('normal','kanazawa'))>=c.need)
 or (c.source='ceras_clear' and exists(select 1 from public.ceras_events_v056 e where e.user_id=u and e.cleared_at is not null))
 or (c.source='ceras_master' and exists(select 1 from public.ceras_events_v056 e where e.user_id=u and e.cleared_at is not null) and (select count(*) from public.ceras_encounters_v061 e where e.user_id=u and e.mode in ('normal','kanazawa'))>=c.need);
$$;
create or replace function public.ceras_progress_v061() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid(); n integer; b integer; cleared boolean; mochi text; st text; deadline timestamptz;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 select count(*) filter(where mode='normal'),count(*) filter(where mode='kanazawa') into n,b from public.ceras_encounters_v061 where user_id=u;
 select coalesce(e.cleared_at is not null,false), e.expires_at into cleared,deadline from public.ceras_events_v056 e where e.user_id=u;
 cleared:=coalesce(cleared,false);
 select coalesce(p.draft,p.approved)->>'mochi' into mochi from public.player_profiles_v033 p where p.user_id=u;
 return jsonb_build_object('total',n+b,'normal',n,'cleared',cleared,'master',cleared and n+b>=10,'master_call',cleared and n+b>=10 and coalesce(mochi='ceras',false));
end;$$;
create or replace function public.ceras_roll_v061(p_boost boolean) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare u uuid:=auth.uid(); t timestamptz:=clock_timestamp(); r public.ceras_rolls_v061%rowtype; v uuid;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,61061));
 select * into r from public.ceras_rolls_v061 where user_id=u;
 if found and r.last_roll>t-interval '1 second' then return jsonb_build_object('hit',false);end if;
 if random() < (case when p_boost is true then 0.30 else 0.01 end) then v:=gen_random_uuid();end if;
 insert into public.ceras_rolls_v061(user_id,last_roll,ticket,mode,expires_at) values(u,t,v,case when p_boost is true then 'kanazawa' else 'normal' end,t+interval '10 minutes')
 on conflict(user_id) do update set last_roll=excluded.last_roll,ticket=excluded.ticket,mode=excluded.mode,expires_at=excluded.expires_at;
 return jsonb_build_object('hit',v is not null,'ticket',v);
end;$$;
create or replace function public.ceras_ready_v068() returns boolean language sql stable security definer set search_path='' as $$ select true; $$;
revoke all on function public.ceras_ready_v068() from public,anon,authenticated;
grant execute on function public.ceras_ready_v068() to anon,authenticated;
-- Reassert original permissions without changing unrelated RPCs.
revoke all on function public.title_owned_v035(uuid) from public,anon,authenticated;
revoke all on function public.ceras_progress_v061(),public.ceras_roll_v061(boolean) from public,anon,authenticated;
grant execute on function public.ceras_progress_v061(),public.ceras_roll_v061(boolean) to authenticated;
commit;
select 'CERAS KANAZAWA v068 OK' as result;
