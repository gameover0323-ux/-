-- v0.0.71: private contact inbox, independent of existing data.
begin;
create table if not exists public.contact_v071(
 id uuid primary key, user_id uuid not null, category text not null check(category in ('bug','request','improve','menu','praise','other')),
 subject text not null check(char_length(subject) between 1 and 80),
 body text not null check(char_length(body) between 1 and 2000),
 reply_email text not null default '' check(char_length(reply_email)<=254),
 app_version text not null check(char_length(app_version)<=20),
 state text not null default 'new' check(state in ('new','working','done')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.contact_v071 enable row level security;
revoke all on table public.contact_v071 from public,anon,authenticated;
create index if not exists contact_v071_user_date on public.contact_v071(user_id,created_at desc);
create index if not exists contact_v071_state_date on public.contact_v071(state,created_at desc);
create or replace function public.contact_send_v071(p_id uuid,p_category text,p_subject text,p_body text,p_email text,p_version text)
returns uuid language plpgsql security definer set search_path='' as $contact_send$
declare u uuid:=auth.uid(); existing public.contact_v071%rowtype;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required'; end if;
 if p_id is null or p_category is null or p_category not in ('bug','request','improve','menu','praise','other')
 or coalesce(char_length(btrim(p_subject)),0) not between 1 and 80
 or coalesce(char_length(btrim(p_body)),0) not between 1 and 2000
 or p_email is null or char_length(p_email)>254 or (p_email<>'' and p_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$')
 or p_version is null or char_length(p_version)>20 then raise exception 'Invalid input'; end if;
 perform pg_catalog.pg_advisory_xact_lock(710071);
 select * into existing from public.contact_v071 where id=p_id;
 if found then
  if existing.user_id=u and existing.category=p_category and existing.subject=btrim(p_subject) and existing.body=btrim(p_body) and existing.reply_email=p_email and existing.app_version=p_version then return p_id; end if;
  raise exception 'Invalid request ID';
 end if;
 if exists(select 1 from public.contact_v071 where user_id=u and created_at>now()-interval '60 seconds')
 or (select count(*) from public.contact_v071 where user_id=u and created_at>now()-interval '24 hours')>=3
 or (select count(*) from public.contact_v071 where created_at>now()-interval '24 hours')>=100
 or (select count(*) from public.contact_v071)>=5000 then raise exception 'Submission limit'; end if;
 insert into public.contact_v071(id,user_id,category,subject,body,reply_email,app_version)
 values(p_id,u,p_category,btrim(p_subject),btrim(p_body),p_email,p_version);
 return p_id;
end;$contact_send$;
create or replace function public.contact_admin_list_v071(p_state text,p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $contact_list$
begin
 if not public.hall_admin_v032() then raise exception 'Administrator required';end if;
 if p_state is null or p_state not in ('new','working','done','all') then raise exception 'Invalid state';end if;
 return (select jsonb_build_object('new_count',(select count(*) from public.contact_v071 where state='new'),'rows',coalesce(jsonb_agg(to_jsonb(q) order by q.created_at desc,q.id),'[]'::jsonb)) from
 (select id,category,subject,body,reply_email,app_version,state,created_at,updated_at from public.contact_v071 where p_state='all' or state=p_state order by created_at desc,id limit 31 offset greatest(0,least(coalesce(p_offset,0),5000))) q);
end;$contact_list$;
create or replace function public.contact_admin_count_v071()
returns bigint language plpgsql stable security definer set search_path='' as $contact_count$
begin
 if not public.hall_admin_v032() then raise exception 'Administrator required';end if;
 return (select count(*) from public.contact_v071 where state='new');
end;$contact_count$;
create or replace function public.contact_admin_decide_v071(p_id uuid,p_expected timestamptz,p_action text)
returns boolean language plpgsql security definer set search_path='' as $contact_decide$
begin
 if not public.hall_admin_v032() then raise exception 'Administrator required';end if;
 if p_action in ('new','working','done') then
 update public.contact_v071 set state=p_action,updated_at=clock_timestamp() where id=p_id and updated_at=p_expected;
 elsif p_action='delete' then
 delete from public.contact_v071 where id=p_id and updated_at=p_expected and state='done';
 else raise exception 'Invalid action';end if;
 return found;
end;$contact_decide$;
revoke all on function public.contact_send_v071(uuid,text,text,text,text,text),public.contact_admin_list_v071(text,integer),public.contact_admin_count_v071(),public.contact_admin_decide_v071(uuid,timestamptz,text) from public,anon,authenticated;
grant execute on function public.contact_send_v071(uuid,text,text,text,text,text),public.contact_admin_list_v071(text,integer),public.contact_admin_count_v071(),public.contact_admin_decide_v071(uuid,timestamptz,text) to authenticated;
commit;
select 'contact-v071 ready' as result;
