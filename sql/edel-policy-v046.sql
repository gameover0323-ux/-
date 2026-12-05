begin;
-- Requires EM-05 migration. Preserve all votes and reviewed candidates.
alter table edel_mind_private.lines add column if not exists public_reason text not null default 'personality' check(public_reason in ('voice','personality','fact','context','other'));
create table if not exists edel_mind_private.policy_targets (
 kind text not null check(kind in ('rule','fragment')),
 target text not null check(target ~ '^[A-Za-z0-9_:-]{1,160}$'),
 action text not null check(action in ('ban','boost')),
 reason text not null check(reason in ('voice','personality','fact','context','other')),
 primary key(kind,target)
);
create table if not exists edel_mind_private.policy_versions (
 version bigint primary key check(version>=0),
 snapshot jsonb not null,
 published_at timestamptz not null default now()
);
alter table edel_mind_private.policy_targets enable row level security;
alter table edel_mind_private.policy_versions enable row level security;
revoke all on all tables in schema edel_mind_private from public,anon,authenticated;
insert into edel_mind_private.policy_versions(version,snapshot) values(0,'{"schema":1,"version":0,"published_at":null,"entries":[],"targets":[]}'::jsonb) on conflict do nothing;
create or replace function public.edel_feedback_admin_list_v046(p_state text default 'all',p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 if p_state is null or p_state not in ('all','pending','adopted','held','rejected') or p_offset is null or p_offset<0 or p_offset>10000 then raise exception 'Invalid filter';end if;
 select coalesce(jsonb_agg(to_jsonb(q) order by q.report_count desc,q.favorite_count desc,q.created_at desc,q.id),'[]'::jsonb) into result
 from (select l.id,l.body,l.mode,l.engine,l.rule_id,l.topic,l.fragments,l.state,l.reason,l.public_reason,l.revision,l.created_at,l.reviewed_at,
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

create or replace function public.edel_feedback_admin_decide_v046(p_id uuid,p_state text,p_reason text,p_expected integer,p_public_reason text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 if p_id is null or p_expected is null or p_state is null or p_state not in ('pending','adopted','held','rejected')
 or p_public_reason is null or p_public_reason not in ('voice','personality','fact','context','other') or p_reason is null or char_length(p_reason)>500 or (p_state='rejected' and char_length(btrim(p_reason))=0) then raise exception 'Invalid decision';end if;
 update edel_mind_private.lines set state=p_state,reason=btrim(p_reason),public_reason=p_public_reason,revision=revision+1,reviewed_at=now()
 where id=p_id and revision=p_expected;
 return found;
end;$$;

create or replace function public.edel_policy_target_v046(p_kind text,p_target text,p_action text,p_reason text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 if p_kind is null or p_kind not in ('rule','fragment') or p_target is null or p_target !~ '^[A-Za-z0-9_:-]{1,160}$'
 or p_action is null or p_action not in ('ban','boost','clear') or p_reason is null or p_reason not in ('voice','personality','fact','context','other') then raise exception 'Invalid target';end if;
 lock table edel_mind_private.policy_targets in share row exclusive mode;
 if p_action='clear' then delete from edel_mind_private.policy_targets where kind=p_kind and target=p_target;
 else
  if (select count(*) from edel_mind_private.policy_targets)>=500 and not exists(select 1 from edel_mind_private.policy_targets where kind=p_kind and target=p_target) then raise exception 'Target limit';end if;
  insert into edel_mind_private.policy_targets(kind,target,action,reason) values(p_kind,p_target,p_action,p_reason)
  on conflict(kind,target) do update set action=excluded.action,reason=excluded.reason;
 end if;
 return true;
end;$$;
create or replace function public.edel_policy_admin_status_v046() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 return jsonb_build_object('version',(select max(version) from edel_mind_private.policy_versions),
 'adopted',(select count(*) from edel_mind_private.lines where state='adopted'),
 'rejected',(select count(*) from edel_mind_private.lines where state='rejected'),
 'targets',(select coalesce(jsonb_agg(jsonb_build_array(kind,target,action,reason) order by kind,target),'[]'::jsonb) from edel_mind_private.policy_targets));
end;$$;
create or replace function public.edel_policy_publish_v046(p_expected bigint) returns bigint
language plpgsql security definer set search_path='' as $$
declare v bigint; entries jsonb; targets jsonb; published timestamptz:=now(); payload jsonb;
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 lock table edel_mind_private.policy_versions in share row exclusive mode;
 select max(version) into v from edel_mind_private.policy_versions;
 if p_expected is null or p_expected<>v then raise exception 'Version conflict';end if;
 lock table edel_mind_private.lines in share mode;
 lock table edel_mind_private.policy_targets in share mode;
 -- Exact normalized text only. No body, private reason, user UUID, or vote metadata in public data.
 select coalesce(jsonb_agg(jsonb_build_array(fp,action,reason) order by fp),'[]'::jsonb) into entries
 from (
  select fp,case when bool_or(state='rejected') then 'ban' else 'boost' end as action,
   coalesce(min(public_reason) filter(where state='rejected'),min(public_reason)) as reason
  from (select encode(sha256(convert_to(btrim(regexp_replace(normalize(body,NFC),E'[ \t\r\n　]+',' ','g')),'UTF8')),'hex') as fp,state,public_reason
   from edel_mind_private.lines where state in ('adopted','rejected')) x group by fp
 ) q;
 select coalesce(jsonb_agg(jsonb_build_array(kind,target,action,reason) order by kind,target),'[]'::jsonb) into targets from edel_mind_private.policy_targets;
 if jsonb_array_length(entries)>3000 or jsonb_array_length(targets)>500 then raise exception 'Policy capacity';end if;
 payload:=jsonb_build_object('schema',1,'version',v+1,'published_at',published,'entries',entries,'targets',targets);
 if octet_length(payload::text)>600000 then raise exception 'Policy size';end if;
 insert into edel_mind_private.policy_versions(version,snapshot,published_at) values(v+1,payload,published);
 delete from edel_mind_private.policy_versions where version<v-8;
 return v+1;
end;$$;
create or replace function public.edel_policy_public_v046() returns jsonb
language sql stable security definer set search_path='' as $$
 select snapshot from edel_mind_private.policy_versions order by version desc limit 1;
$$;
revoke all on function public.edel_feedback_admin_list_v046(text,integer), public.edel_feedback_admin_decide_v046(uuid,text,text,integer,text), public.edel_policy_target_v046(text,text,text,text), public.edel_policy_admin_status_v046(), public.edel_policy_publish_v046(bigint), public.edel_policy_public_v046() from public,anon,authenticated;
grant execute on function public.edel_feedback_admin_list_v046(text,integer), public.edel_feedback_admin_decide_v046(uuid,text,text,integer,text), public.edel_policy_target_v046(text,text,text,text), public.edel_policy_admin_status_v046(), public.edel_policy_publish_v046(bigint) to authenticated;
grant execute on function public.edel_policy_public_v046() to anon,authenticated;
commit;
