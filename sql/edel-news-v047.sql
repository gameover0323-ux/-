begin;
-- EM-07: confirmed news, separate from feedback and policy. Requires existing hall_admin_v032().
create schema if not exists edel_news_private;
revoke all on schema edel_news_private from public,anon,authenticated;
create table if not exists edel_news_private.news (
 id uuid primary key default gen_random_uuid(),
 source_url text not null unique check(char_length(source_url)<=1000 and source_url ~ '^https://(www\.lovelive-anime\.jp|lovelive-anime\.jp|www\.yoshinoya\.com|yoshinoya\.com|e-shop\.yoshinoya\.com)/[^[:space:]#]+$'),
 title text not null check(char_length(btrim(title)) between 1 and 120),
 summary text not null check(char_length(btrim(summary)) between 1 and 400),
 category text not null check(category in ('goods','live','music','media','menu','campaign','other')),
 published_on date not null,
 event_start timestamptz,
 event_end timestamptz,
 reservation_start timestamptz,
 reservation_end timestamptz,
 expires_at timestamptz not null,
 priority integer not null default 1 check(priority between 0 and 2),
 status text not null default 'draft' check(status in ('draft','verified','published','ended','corrected','canceled')),
 revision integer not null default 1,
 verified_at timestamptz,
 updated_at timestamptz not null default now(),
 check(event_start is null or event_end is null or event_start<event_end),
 check(reservation_start is null or reservation_end is null or reservation_start<reservation_end)
);
create unique index if not exists edel_news_title_day on edel_news_private.news ((lower(regexp_replace(btrim(title),'[[:space:]　]+',' ','g'))),published_on);
alter table edel_news_private.news enable row level security;
revoke all on all tables in schema edel_news_private from public,anon,authenticated;

create or replace function public.edel_news_admin_list_v047(p_offset integer default 0) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 if p_offset is null or p_offset<0 or p_offset>500 then raise exception 'Invalid offset';end if;
 return (select coalesce(jsonb_agg(to_jsonb(q) order by q.updated_at desc,q.id),'[]'::jsonb)
 from (select * from edel_news_private.news order by updated_at desc,id limit 50 offset p_offset) q);
end;$$;

create or replace function public.edel_news_admin_save_v047(p_id uuid,p_expected integer,p_data jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare row_id uuid; url text; headline text; body text; cat text; pub date; es timestamptz; ee timestamptz; rs timestamptz; re timestamptz; expires timestamptz; importance integer;
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 if p_data is null or jsonb_typeof(p_data)<>'object' or octet_length(p_data::text)>8000 then raise exception 'Invalid data';end if;
 url:=split_part(btrim(p_data->>'source_url'),'#',1);
 headline:=btrim(p_data->>'title');body:=btrim(p_data->>'summary');cat:=p_data->>'category';
 pub:=(p_data->>'published_on')::date;
 es:=nullif(p_data->>'event_start','')::timestamptz;ee:=nullif(p_data->>'event_end','')::timestamptz;
 rs:=nullif(p_data->>'reservation_start','')::timestamptz;re:=nullif(p_data->>'reservation_end','')::timestamptz;
 expires:=(p_data->>'expires_at')::timestamptz;importance:=(p_data->>'priority')::integer;
 if pub is null or pub>(now() at time zone 'Asia/Tokyo')::date or pub<date '2000-01-01'
 or expires is null or expires<=now() or expires>now()+interval '366 days'
 or (ee is not null and ee<=now()) or (re is not null and re<=now())
 then raise exception 'Check publication date and expiration';end if;
 if p_id is null then
  lock table edel_news_private.news in share row exclusive mode;
  if (select count(*) from edel_news_private.news)>=500 then raise exception 'News capacity';end if;
  insert into edel_news_private.news(source_url,title,summary,category,published_on,event_start,event_end,reservation_start,reservation_end,expires_at,priority)
  values(url,headline,body,cat,pub,es,ee,rs,re,expires,importance) returning id into row_id;
 else
  update edel_news_private.news set source_url=url,title=headline,summary=body,category=cat,published_on=pub,event_start=es,event_end=ee,reservation_start=rs,reservation_end=re,expires_at=expires,priority=importance,
  status=case when status='draft' then 'draft' else 'corrected' end,verified_at=null,updated_at=now(),revision=revision+1
  where id=p_id and revision=p_expected returning id into row_id;
  if row_id is null then raise exception 'Revision conflict';end if;
 end if;
 return row_id;
end;$$;

create or replace function public.edel_news_admin_action_v047(p_id uuid,p_expected integer,p_action text) returns boolean
language plpgsql security definer set search_path='' as $$
declare n edel_news_private.news%rowtype;
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 if p_action is null or p_action not in ('verify','publish','end','cancel') then raise exception 'Invalid action';end if;
 select * into n from edel_news_private.news where id=p_id and revision=p_expected for update;
 if not found then return false;end if;
 if p_action in ('verify','publish') and (n.expires_at<=now() or (n.event_end is not null and n.event_end<=now()) or (n.reservation_end is not null and n.reservation_end<=now()) or n.published_on>(now() at time zone 'Asia/Tokyo')::date) then raise exception 'Expired or future announcement';end if;
 if p_action='verify' and n.status not in ('draft','corrected','verified') then raise exception 'Edit first';end if;
 if p_action='publish' and (n.status<>'verified' or n.verified_at is null or n.verified_at<now()-interval '7 days') then raise exception 'Verify first';end if;
 update edel_news_private.news set status=case p_action when 'verify' then 'verified' when 'publish' then 'published' when 'end' then 'ended' else 'canceled' end,
 verified_at=case when p_action='verify' then now() else verified_at end,revision=revision+1,updated_at=now() where id=n.id;
 return true;
end;$$;

create or replace function public.edel_news_public_v047() returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('schema',1,'server_time',now(),'items',coalesce(jsonb_agg(to_jsonb(q) order by q.priority desc,q.published_on desc,q.updated_at desc,q.id),'[]'::jsonb))
 from (select id,source_url,title,summary,category,published_on,event_start,event_end,reservation_start,reservation_end,expires_at,priority,revision,verified_at,updated_at
 from edel_news_private.news where status='published' and verified_at is not null and published_on<=(now() at time zone 'Asia/Tokyo')::date
 and expires_at>now() and (event_end is null or event_end>now()) and (reservation_end is null or reservation_end>now())
 order by priority desc,published_on desc,updated_at desc,id limit 40) q;
$$;
revoke all on function public.edel_news_admin_list_v047(integer),public.edel_news_admin_save_v047(uuid,integer,jsonb),public.edel_news_admin_action_v047(uuid,integer,text),public.edel_news_public_v047() from public,anon,authenticated;
grant execute on function public.edel_news_admin_list_v047(integer),public.edel_news_admin_save_v047(uuid,integer,jsonb),public.edel_news_admin_action_v047(uuid,integer,text) to authenticated;
grant execute on function public.edel_news_public_v047() to anon,authenticated;
commit;
