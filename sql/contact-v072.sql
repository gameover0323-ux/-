-- v0.0.72: run after contact-v071.sql. Existing inquiries are retained.
begin;
alter table public.contact_v071 add column if not exists unread_reply boolean not null default false;
create table if not exists public.contact_messages_v072(
 id uuid primary key, contact_id uuid not null references public.contact_v071(id) on delete cascade,
 sender text not null check(sender in ('guest','admin')),
 body text not null check(char_length(body) between 1 and 2000),
 created_at timestamptz not null default clock_timestamp()
);
alter table public.contact_messages_v072 enable row level security;
revoke all on table public.contact_messages_v072 from public,anon,authenticated;
create index if not exists contact_messages_v072_thread on public.contact_messages_v072(contact_id,created_at,id);
revoke execute on function public.contact_send_v071(uuid,text,text,text,text,text),public.contact_admin_list_v071(text,integer) from public,anon,authenticated;
create or replace function public.contact_send_v072(p_id uuid,p_category text,p_subject text,p_body text,p_version text)
returns uuid language sql security definer set search_path='' as $send72$
 select public.contact_send_v071(p_id,p_category,p_subject,p_body,'',p_version);
$send72$;
create or replace function public.contact_thread_data_v072(p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $data72$
 select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'sender',m.sender,'body',m.body,'created_at',m.created_at) order by m.created_at,m.id),'[]'::jsonb)
 from public.contact_messages_v072 m where m.contact_id=p_id;
$data72$;
create or replace function public.contact_mine_v072(p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $mine72$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 return (select jsonb_build_object('unread_count',(select count(*) from public.contact_v071 where user_id=auth.uid() and unread_reply),'rows',coalesce(jsonb_agg(to_jsonb(q)||jsonb_build_object('messages',public.contact_thread_data_v072(q.id)) order by q.updated_at desc,q.id),'[]'::jsonb))
 from (select id,category,subject,body,app_version,state,created_at,updated_at,unread_reply from public.contact_v071 where user_id=auth.uid() order by updated_at desc,id limit 21 offset greatest(0,least(coalesce(p_offset,0),5000))) q);
end;$mine72$;
create or replace function public.contact_admin_list_v072(p_state text,p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $list72$
begin
 if public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 if p_state is null or p_state not in ('new','working','done','all') then raise exception 'Invalid state';end if;
 return (select jsonb_build_object('new_count',(select count(*) from public.contact_v071 where state='new'),'rows',coalesce(jsonb_agg(to_jsonb(q)||jsonb_build_object('messages',public.contact_thread_data_v072(q.id)) order by q.updated_at desc,q.id),'[]'::jsonb))
 from (select id,category,subject,body,app_version,state,created_at,updated_at,unread_reply from public.contact_v071 where p_state='all' or state=p_state order by updated_at desc,id limit 31 offset greatest(0,least(coalesce(p_offset,0),5000))) q);
end;$list72$;
create or replace function public.contact_message_v072(p_id uuid,p_contact uuid,p_body text)
returns uuid language plpgsql security definer set search_path='' as $msg72$
declare u uuid:=auth.uid(); who text; t public.contact_v071%rowtype; old public.contact_messages_v072%rowtype;
begin
 if u is null then raise exception 'Authentication required';end if;
 if public.hall_admin_v032() is true then who:='admin';
 elsif (auth.jwt()->>'is_anonymous')='true' then who:='guest';
 else raise exception 'Authentication required';end if;
 if p_id is null or p_contact is null or coalesce(char_length(btrim(p_body)),0) not between 1 and 2000 then raise exception 'Invalid input';end if;
 perform pg_catalog.pg_advisory_xact_lock(710071);
 select * into t from public.contact_v071 where id=p_contact for update;
 if not found or (who='guest' and t.user_id<>u) then raise exception 'Thread unavailable';end if;
 select * into old from public.contact_messages_v072 where id=p_id;
 if found then
  if old.contact_id=p_contact and old.sender=who and old.body=btrim(p_body) then return p_id;end if;
  raise exception 'Invalid request ID';
 end if;
 if (select count(*) from public.contact_messages_v072 where contact_id=p_contact)>=40 then raise exception 'Thread limit';end if;
 if who='guest' and (
  exists(select 1 from public.contact_messages_v072 m join public.contact_v071 c on c.id=m.contact_id where c.user_id=u and m.sender='guest' and m.created_at>now()-interval '30 seconds')
  or (select count(*) from public.contact_messages_v072 m join public.contact_v071 c on c.id=m.contact_id where c.user_id=u and m.sender='guest' and m.created_at>now()-interval '24 hours')>=10
  or (select count(*) from public.contact_messages_v072 where sender='guest' and created_at>now()-interval '24 hours')>=300
 ) then raise exception 'Submission limit';end if;
 insert into public.contact_messages_v072(id,contact_id,sender,body) values(p_id,p_contact,who,btrim(p_body));
 update public.contact_v071 set state=case when who='admin' then 'working' else 'new' end,
 unread_reply=case when who='admin' then true else unread_reply end,updated_at=clock_timestamp() where id=p_contact;
 return p_id;
end;$msg72$;
create or replace function public.contact_read_v072(p_contact uuid,p_reply uuid)
returns boolean language plpgsql security definer set search_path='' as $read72$
declare latest uuid;
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 perform 1 from public.contact_v071 where id=p_contact and user_id=auth.uid() for update;
 if not found then raise exception 'Thread unavailable';end if;
 select id into latest from public.contact_messages_v072 where contact_id=p_contact and sender='admin' order by created_at desc,id desc limit 1;
 if latest is null or latest is distinct from p_reply then return false;end if;
 update public.contact_v071 set unread_reply=false where id=p_contact and user_id=auth.uid();
 return true;
end;$read72$;
revoke all on function public.contact_send_v072(uuid,text,text,text,text),public.contact_thread_data_v072(uuid),public.contact_mine_v072(integer),public.contact_admin_list_v072(text,integer),public.contact_message_v072(uuid,uuid,text),public.contact_read_v072(uuid,uuid) from public,anon,authenticated;
grant execute on function public.contact_send_v072(uuid,text,text,text,text),public.contact_mine_v072(integer),public.contact_admin_list_v072(text,integer),public.contact_message_v072(uuid,uuid,text),public.contact_read_v072(uuid,uuid) to authenticated;
commit;
select 'contact-v072 ready' as result;
