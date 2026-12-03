-- A: Install private LINE notification functions and send ONE test.
-- No secrets in SQL. Use SQL Editor as postgres. Do not expose edel_line_private or vault in Data API.
begin;
create extension if not exists http with schema extensions;
create schema if not exists edel_line_private;
revoke all on schema edel_line_private from public,anon,authenticated,service_role;
create table if not exists edel_line_private.batches(
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('test','review')),
 keys text[] not null default '{}',
 message text not null,
 created_at timestamptz not null default now(),
 first_attempt_at timestamptz,
 attempts integer not null default 0,
 state text not null default 'queued' check(state in ('queued','sent','failed','cancelled')),
 status_code integer,
 last_attempt_at timestamptz,
 sent_at timestamptz
);
alter table edel_line_private.batches enable row level security;
revoke all on edel_line_private.batches from public,anon,authenticated,service_role;
create unique index if not exists edel_line_one_queued_v039 on edel_line_private.batches ((true)) where state='queued';

-- Only uploaded photos, submitted hall entries, pending profile versions and unresolved reports.
create or replace function edel_line_private.pending_v039()
returns table(item_key text,category text)
language sql stable set search_path='' as $$
 select 'photo:'||p.id::text,case when p.photo_type='mochi' then 'mochi' else 'menu' end
 from public.photo_submissions p
 where p.status='pending' and p.photo_type in ('menu','mochi')
 and exists(select 1 from storage.objects o where o.bucket_id='menu-photos-pending' and o.name=p.storage_path)
 union all
 select 'hall:'||h.id::text,'hall' from public.hall_entries_v032 h where h.state='pending' and h.submitted_at is not null
 union all
 select 'profile:'||p.user_id::text||':'||extract(epoch from p.updated_at)::text,'profile'
 from public.player_profiles_v033 p where p.review_state='pending' and p.draft is not null
 union all
 select 'report-photo:'||r.id::text,'report' from public.game_photo_reports_v029 r where r.resolved_at is null
 union all
 select 'report-hall:'||r.id::text,'report' from public.hall_reports_v032 r where r.resolved_at is null;
$$;
create or replace function edel_line_private.message_v039(p_keys text[])
returns text language sql stable set search_path='' as $$
 select 'やぁ！ 新しい審査申請が届いたよ。'||E'\n\n'
 ||'料理写真：'||count(*) filter(where category='menu')||'件'||E'\n'
 ||'もちフォト：'||count(*) filter(where category='mochi')||'件'||E'\n'
 ||'猛者展示室：'||count(*) filter(where category='hall')||'件'||E'\n'
 ||'プロフィール：'||count(*) filter(where category='profile')||'件'||E'\n'
 ||'通報：'||count(*) filter(where category='report')||'件'||E'\n\n'
 ||'合計：'||count(*)||'件（新規要対応）'||E'\n'
 ||'ふふっ、君の出番だね。'||E'\n'
 ||'https://gameover0323-ux.github.io/-/admin.html'
 from edel_line_private.pending_v039() where item_key=any(p_keys);
$$;
create or replace function edel_line_private.month_used_v039()
returns bigint language sql stable set search_path='' as $$
 select count(*) from edel_line_private.batches
 where first_attempt_at>= (date_trunc('month',now() at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo')
 or sent_at>= (date_trunc('month',now() at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo');
$$;

create or replace function edel_line_private.deliver_v039()
returns text language plpgsql set search_path='' as $$
declare b edel_line_private.batches%rowtype; tok text; dest text; code integer; current_keys text[];
begin
 if not pg_try_advisory_xact_lock(390038,1) then return 'BUSY'; end if;
 select * into b from edel_line_private.batches where state='queued' order by created_at limit 1 for update;
 if not found then return 'NO QUEUED MESSAGE'; end if;
 if b.first_attempt_at is null then
  if edel_line_private.month_used_v039()>=180 then return 'MONTHLY LIMIT'; end if;
  if b.kind='review' then
   select coalesce(array_agg(item_key order by item_key),'{}'::text[]) into current_keys
   from edel_line_private.pending_v039() where item_key=any(b.keys);
   if cardinality(current_keys)=0 then
    update edel_line_private.batches set state='cancelled' where id=b.id;
    return 'NO LONGER PENDING';
   end if;
   b.keys:=current_keys; b.message:=edel_line_private.message_v039(current_keys);
  end if;
 elsif b.first_attempt_at < now()-interval '20 hours' or b.attempts>=3
    or (b.first_attempt_at at time zone 'Asia/Tokyo')::date < date_trunc('month',now() at time zone 'Asia/Tokyo')::date then
  update edel_line_private.batches set state='failed' where id=b.id;
  return 'RETRY STOPPED';
 end if;
 select decrypted_secret into tok from vault.decrypted_secrets where name='edel_line_access_token' limit 1;
 select decrypted_secret into dest from vault.decrypted_secrets where name='edel_line_user_id' limit 1;
 if tok is null or length(trim(tok))<20 or dest is null or trim(dest)!~'^U[0-9a-fA-F]{32}$' then return 'CHECK VAULT'; end if;
 update edel_line_private.batches set keys=b.keys,message=b.message,attempts=attempts+1,
 first_attempt_at=coalesce(first_attempt_at,now()),last_attempt_at=now() where id=b.id;
 -- No async HTTP queue with a readable Authorization header. No response body or credentials in output.
 begin
  perform set_config('http.curlopt_timeout_ms','5000',true);
  perform set_config('http.curlopt_connecttimeout_ms','3000',true);
  select r.status into code from extensions.http((
   'POST','https://api.line.me/v2/bot/message/push',
   array[('Authorization','Bearer '||trim(tok))::extensions.http_header,
         ('X-Line-Retry-Key',b.id::text)::extensions.http_header],
   'application/json',
   jsonb_build_object('to',trim(dest),'messages',jsonb_build_array(jsonb_build_object('type','text','text',b.message)))::text
  )::extensions.http_request) r;
 exception when others then
  code:=null;
 end;
 if code between 200 and 299 or code=409 then
  update edel_line_private.batches set state='sent',status_code=code,sent_at=now() where id=b.id;
  return 'LINE API ACCEPTED '||code;
 elsif code is null or code>=500 then
  update edel_line_private.batches set status_code=code,state=case when attempts>=3 then 'failed' else 'queued' end where id=b.id;
  return 'LINE TEMPORARY ERROR';
 else
  update edel_line_private.batches set state='failed',status_code=code where id=b.id;
  return 'LINE HTTP ERROR '||coalesce(code::text,'unknown');
 end if;
end;
$$;
create or replace function edel_line_private.queue_test_v039()
returns text language plpgsql set search_path='' as $$
begin
 if not pg_try_advisory_xact_lock(390038,1) then return 'BUSY';end if;
 if exists(select 1 from edel_line_private.batches where kind='test') then return 'TEST ALREADY REGISTERED';end if;
 if exists(select 1 from edel_line_private.batches where state='queued') then return 'BUSY';end if;
 insert into edel_line_private.batches(kind,message) values('test','やぁ！ Edel Order 管理者通知の接続試験だよ。'||E'\n'||'ふふっ、これからよろしく頼むよ。'||E'\n'||'https://gameover0323-ux.github.io/-/admin.html');
 return 'TEST QUEUED';
end;
$$;
create or replace function edel_line_private.tick_v039()
returns text language plpgsql set search_path='' as $$
declare ks text[];
begin
 if not pg_try_advisory_xact_lock(390038,1) then return 'BUSY';end if;
 -- No automatic sends until the test has been accepted, and halt on a failed batch.
 if not exists(select 1 from edel_line_private.batches where kind='test' and state='sent') then return 'TEST REQUIRED';end if;
 if exists(select 1 from edel_line_private.batches where state='failed') then return 'CHECK FAILED MESSAGE';end if;
 if exists(select 1 from edel_line_private.batches where state='queued') then return edel_line_private.deliver_v039();end if;
 if edel_line_private.month_used_v039()>=180 then return 'MONTHLY LIMIT';end if;
 select coalesce(array_agg(p.item_key order by p.item_key),'{}'::text[]) into ks
 from edel_line_private.pending_v039() p
 where not exists(select 1 from edel_line_private.batches b where b.state='sent' and p.item_key=any(b.keys));
 if cardinality(ks)=0 then return 'NO NEW REQUESTS';end if;
 insert into edel_line_private.batches(kind,keys,message) values('review',ks,edel_line_private.message_v039(ks));
 return 'REVIEW QUEUED';
end;
$$;
revoke all on all functions in schema edel_line_private from public,anon,authenticated,service_role;
commit;
-- Commit the retry key before the external send. Re-running won't create another test.
select edel_line_private.queue_test_v039() as test_setup;
commit;
select edel_line_private.deliver_v039() as result;
