-- 0.0.61 — encounters and titles. Run after ceras-event-v056.sql and friendship-titles-v040.sql.
begin;
create table if not exists public.ceras_encounters_v061(
 id uuid primary key, user_id uuid not null, mode text not null check(mode in ('normal','kanazawa')),
 encountered_at timestamptz not null default now()
);
create index if not exists ceras_encounters_user_v061 on public.ceras_encounters_v061(user_id,mode);
create table if not exists public.ceras_rolls_v061(
 user_id uuid primary key,last_roll timestamptz not null default now(),
 ticket uuid, mode text check(mode in ('normal','kanazawa')),expires_at timestamptz
);
alter table public.ceras_encounters_v061 enable row level security;
alter table public.ceras_rolls_v061 enable row level security;
revoke all on public.ceras_encounters_v061,public.ceras_rolls_v061 from public,anon,authenticated;
-- Existing challenge records prove one encounter before the regional bonus existed.
insert into public.ceras_encounters_v061(id,user_id,mode,encountered_at)
select e.id,e.user_id,'normal',e.started_at from public.ceras_events_v056 e
where not exists(select 1 from public.ceras_encounters_v061 c where c.user_id=e.user_id)
on conflict do nothing;
insert into public.title_catalog_v035(id,source,need,menu_ids) values
('ceras_meet1_1','ceras_meet',1,'[]'::jsonb),
('ceras_meet1_2','ceras_meet',1,'[]'::jsonb),
('ceras_meet1_3','ceras_meet',1,'[]'::jsonb),
('ceras_clear_1','ceras_clear',1,'[]'::jsonb),
('ceras_clear_2','ceras_clear',1,'[]'::jsonb),
('ceras_clear_3','ceras_clear',1,'[]'::jsonb),
('ceras_clear_4','ceras_clear',1,'[]'::jsonb),
('ceras_clear_5','ceras_clear',1,'[]'::jsonb),
('ceras_meet2_1','ceras_meet',2,'[]'::jsonb),
('ceras_meet2_2','ceras_meet',2,'[]'::jsonb),
('ceras_meet2_3','ceras_meet',2,'[]'::jsonb),
('ceras_meet3_1','ceras_meet',3,'[]'::jsonb),
('ceras_meet3_2','ceras_meet',3,'[]'::jsonb),
('ceras_meet3_3','ceras_meet',3,'[]'::jsonb),
('ceras_master_1','ceras_master',10,'[]'::jsonb),
('ceras_master_2','ceras_master',10,'[]'::jsonb),
('ceras_master_3','ceras_master',10,'[]'::jsonb),
('ceras_master_4','ceras_master',10,'[]'::jsonb)
on conflict(id) do update set source=excluded.source,need=excluded.need,menu_ids=excluded.menu_ids;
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
 or (c.source='ceras_master' and exists(select 1 from public.ceras_events_v056 e where e.user_id=u and e.cleared_at is not null) and (select count(*) from public.ceras_encounters_v061 e where e.user_id=u and e.mode='normal')>=c.need);
$$;

revoke all on function public.title_owned_v035(uuid) from public,anon,authenticated;
create or replace function public.ceras_progress_v061() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid(); n integer; b integer; cleared boolean; mochi text; st text; deadline timestamptz;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 select count(*) filter(where mode='normal'),count(*) filter(where mode='kanazawa') into n,b from public.ceras_encounters_v061 where user_id=u;
 select coalesce(e.cleared_at is not null,false), e.expires_at into cleared,deadline from public.ceras_events_v056 e where e.user_id=u;
 cleared:=coalesce(cleared,false);
 select coalesce(p.draft,p.approved)->>'mochi' into mochi from public.player_profiles_v033 p where p.user_id=u;
 return jsonb_build_object('total',n+b,'normal',n,'cleared',cleared,'master',cleared and n>=10,'master_call',cleared and n>=10 and coalesce(mochi='ceras',false));
end;$$;
create or replace function public.ceras_ready_v061() returns boolean language sql stable security definer set search_path='' as $$ select true; $$;
-- The GPS boolean is a client assertion. No coordinates are collected; boosted rolls never count toward master.
create or replace function public.ceras_roll_v061(p_boost boolean) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare u uuid:=auth.uid(); t timestamptz:=clock_timestamp(); r public.ceras_rolls_v061%rowtype; v uuid;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,61061));
 select * into r from public.ceras_rolls_v061 where user_id=u;
 if found and r.last_roll>t-interval '1 second' then return jsonb_build_object('hit',false);end if;
 if random()<case when p_boost is true then 0.25 else 0.01 end then v:=gen_random_uuid();end if;
 insert into public.ceras_rolls_v061(user_id,last_roll,ticket,mode,expires_at) values(u,t,v,case when p_boost is true then 'kanazawa' else 'normal' end,t+interval '10 minutes')
 on conflict(user_id) do update set last_roll=excluded.last_roll,ticket=excluded.ticket,mode=excluded.mode,expires_at=excluded.expires_at;
 return jsonb_build_object('hit',v is not null,'ticket',v);
end;$$;
create or replace function public.ceras_accept_v061(p_ticket uuid) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare u uuid:=auth.uid(); r public.ceras_rolls_v061%rowtype; s jsonb;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,61061));
 if exists(select 1 from public.ceras_encounters_v061 e where e.id=p_ticket and e.user_id=u) then return public.ceras_self_v056();end if;
 select * into r from public.ceras_rolls_v061 where user_id=u for update;
 if not found or p_ticket is null or r.ticket is distinct from p_ticket or r.expires_at<=now() then raise exception 'Encounter expired';end if;
 s:=public.ceras_self_v056();
 if s->>'state' in ('new','expired') then s:=public.ceras_start_v056();end if;
 insert into public.ceras_encounters_v061(id,user_id,mode) values(p_ticket,u,r.mode);
 update public.ceras_rolls_v061 set ticket=null where user_id=u;
 return s;
end;$$;
-- Unregistered visitors may meet once locally before signing in. Never award repeat counts through this path.
create or replace function public.ceras_first_v061(p_boost boolean) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare u uuid:=auth.uid(); s jsonb;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,61061));
 s:=public.ceras_self_v056();
 if s->>'state'<>'new' or exists(select 1 from public.ceras_encounters_v061 where user_id=u) then raise exception 'First encounter only';end if;
 s:=public.ceras_start_v056();
 insert into public.ceras_encounters_v061(id,user_id,mode) values((s->>'id')::uuid,u,case when p_boost is true then 'kanazawa' else 'normal' end);
 return s;
end;$$;
create or replace function public.ceras_summon_v061(p_mode text) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare s jsonb:=public.ceras_progress_v061();
begin
 if not coalesce((s->>'cleared')::boolean,false) or p_mode is null or p_mode not in ('kanazawa','master') or (p_mode='master' and not coalesce((s->>'master_call')::boolean,false)) then raise exception 'Summon locked';end if;
 return public.ceras_self_v056();
end;$$;
revoke all on function public.ceras_ready_v061(),public.ceras_progress_v061(),public.ceras_roll_v061(boolean),public.ceras_accept_v061(uuid),public.ceras_first_v061(boolean),public.ceras_summon_v061(text) from public,anon,authenticated;
grant execute on function public.ceras_ready_v061() to anon,authenticated;
grant execute on function public.ceras_progress_v061(),public.ceras_roll_v061(boolean),public.ceras_accept_v061(uuid),public.ceras_first_v061(boolean),public.ceras_summon_v061(text) to authenticated;
commit;
select 'CERAS TITLE SQL OK' as result;
