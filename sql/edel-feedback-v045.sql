begin;
-- EM-05: private feedback storage. No direct table access by API roles.
create schema if not exists edel_mind_private;
revoke all on schema edel_mind_private from public, anon, authenticated;
create table if not exists edel_mind_private.lines (
 id uuid primary key default gen_random_uuid(),
 fingerprint text not null unique,
 body text not null check (char_length(body) between 1 and 3000),
 mode text not null check (mode in ('solo','talk','greeting','written')),
 engine text not null default '',
 rule_id text not null default '',
 topic text not null default '',
 fragments text[] not null default '{}',
 state text not null default 'pending' check (state in ('pending','adopted','held','rejected')),
 reason text not null default '' check (char_length(reason)<=500),
 revision integer not null default 0,
 created_at timestamptz not null default now(),
 reviewed_at timestamptz
);
create table if not exists edel_mind_private.votes (
 line_id uuid not null references edel_mind_private.lines(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('favorite','report')),
 reason text not null check(reason in ('','voice','personality','fact','context','other')),
 created_at timestamptz not null default now(),
 primary key(line_id,user_id,kind),
 check((kind='favorite' and reason='') or (kind='report' and reason<>''))
);
create index if not exists edel_mind_votes_user_time on edel_mind_private.votes(user_id,created_at);
create index if not exists edel_mind_votes_time on edel_mind_private.votes(created_at);
alter table edel_mind_private.lines enable row level security;
alter table edel_mind_private.votes enable row level security;
revoke all on all tables in schema edel_mind_private from public,anon,authenticated;
create or replace function public.edel_feedback_submit_v045(
 p_body text,p_mode text,p_engine text,p_rule text,p_topic text,p_fragments text[],p_kind text,p_reason text
) returns text language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); fp text; lid uuid; existing_body text; existing_mode text;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if p_body is null or char_length(btrim(p_body))<1 or char_length(p_body)>3000
 or p_mode is null or p_mode not in ('solo','talk','greeting','written')
 or p_engine is null or char_length(p_engine)>40
 or p_rule is null or char_length(p_rule)>160
 or p_topic is null or char_length(p_topic)>80
 or p_fragments is null or cardinality(p_fragments)>12
 or exists(select 1 from unnest(p_fragments) as f(value) where value is null or char_length(value)>180)
 or p_kind is null or p_kind not in ('favorite','report')
 or p_reason is null or (p_kind='favorite' and p_reason<>'')
 or (p_kind='report' and p_reason not in ('voice','personality','fact','context','other'))
 then raise exception 'Invalid feedback';end if;
 fp:=md5(p_mode||':'||p_body);
 -- Serialize the small write path so simultaneous requests cannot bypass caps.
 lock table edel_mind_private.votes in share row exclusive mode;
 select id,body,mode into lid,existing_body,existing_mode from edel_mind_private.lines where fingerprint=fp;
 if lid is not null and (existing_body<>p_body or existing_mode<>p_mode) then raise exception 'Fingerprint collision';end if;
 if exists(select 1 from edel_mind_private.votes where line_id=lid and user_id=u and kind=p_kind) then return 'duplicate';end if;
 if (select count(*) from edel_mind_private.votes where user_id=u and created_at>now()-interval '24 hours')>=20
 or (select count(*) from edel_mind_private.votes where created_at>now()-interval '24 hours')>=500
 or (select count(*) from edel_mind_private.votes)>=20000
 then raise exception 'Feedback limit';end if;
 if lid is null then
  if (select count(*) from edel_mind_private.lines)>=10000 then raise exception 'Feedback capacity';end if;
  insert into edel_mind_private.lines(fingerprint,body,mode,engine,rule_id,topic,fragments)
  values(fp,p_body,p_mode,p_engine,p_rule,p_topic,p_fragments) returning id into lid;
 end if;
 insert into edel_mind_private.votes(line_id,user_id,kind,reason) values(lid,u,p_kind,p_reason);
 return 'accepted';
end;$$;
create or replace function public.edel_feedback_admin_list_v045(p_state text default 'all',p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 if p_state is null or p_state not in ('all','pending','adopted','held','rejected') or p_offset is null or p_offset<0 or p_offset>10000 then raise exception 'Invalid filter';end if;
 select coalesce(jsonb_agg(to_jsonb(q) order by q.report_count desc,q.favorite_count desc,q.created_at desc,q.id),'[]'::jsonb) into result
 from (select l.id,l.body,l.mode,l.engine,l.rule_id,l.topic,l.fragments,l.state,l.reason,l.revision,l.created_at,l.reviewed_at,
  count(v.line_id) filter(where v.kind='favorite') as favorite_count,
  count(v.line_id) filter(where v.kind='report') as report_count,
  count(v.line_id) filter(where v.kind='report' and v.reason='voice') as voice_count,
  count(v.line_id) filter(where v.kind='report' and v.reason='personality') as personality_count,
  count(v.line_id) filter(where v.kind='report' and v.reason='fact') as fact_count,
  count(v.line_id) filter(where v.kind='report' and v.reason='context') as context_count,
  count(v.line_id) filter(where v.kind='report' and v.reason='other') as other_count
  from edel_mind_private.lines l left join edel_mind_private.votes v on v.line_id=l.id
  where p_state='all' or l.state=p_state group by l.id
  order by report_count desc,favorite_count desc,l.created_at desc,l.id limit 50 offset p_offset) q;
 return result;
end;$$;
create or replace function public.edel_feedback_admin_decide_v045(p_id uuid,p_state text,p_reason text,p_expected integer)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 if p_id is null or p_expected is null or p_state is null or p_state not in ('pending','adopted','held','rejected')
 or p_reason is null or char_length(p_reason)>500 or (p_state='rejected' and char_length(btrim(p_reason))=0) then raise exception 'Invalid decision';end if;
 update edel_mind_private.lines set state=p_state,reason=btrim(p_reason),revision=revision+1,reviewed_at=now()
 where id=p_id and revision=p_expected;
 return found;
end;$$;
revoke all on function public.edel_feedback_submit_v045(text,text,text,text,text,text[],text,text) from public,anon,authenticated;
revoke all on function public.edel_feedback_admin_list_v045(text,integer) from public,anon,authenticated;
revoke all on function public.edel_feedback_admin_decide_v045(uuid,text,text,integer) from public,anon,authenticated;
grant execute on function public.edel_feedback_submit_v045(text,text,text,text,text,text[],text,text) to authenticated;
grant execute on function public.edel_feedback_admin_list_v045(text,integer) to authenticated;
grant execute on function public.edel_feedback_admin_decide_v045(uuid,text,text,integer) to authenticated;
commit;
