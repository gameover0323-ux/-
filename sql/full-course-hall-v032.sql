-- Step 58: isolated hall. Submission gate defaults to closed.
begin;
create table if not exists public.hall_settings_v032(id boolean primary key default true check(id),enabled boolean not null default false);
insert into public.hall_settings_v032(id,enabled) values(true,false) on conflict(id) do nothing;
create table if not exists public.hall_entries_v032(
 id uuid primary key default gen_random_uuid(), user_id uuid not null, visit_id uuid not null,
 display_name text not null check(char_length(display_name) between 1 and 30),
 caption text not null default '' check(char_length(caption)<=300),
 visit_date date not null, service text not null check(service in ('dinein','takeout','unknown')),
 course jsonb not null, proposed_at timestamptz, reference_total integer,
 created_at timestamptz not null default now(), submitted_at timestamptz,
 state text not null default 'pending' check(state in ('pending','approved','rejected')),
 admin_comment text not null default '' check(char_length(admin_comment)<=300),
 published_at timestamptz, unique(user_id,visit_id),
 check(published_at is null or (state='approved' and submitted_at is not null))
);
create table if not exists public.hall_log_v032(id uuid primary key, user_id uuid not null, created_at timestamptz not null default now());
create table if not exists public.hall_reports_v032(id uuid primary key default gen_random_uuid(),photo_id uuid not null,user_id uuid not null,reason text not null check(reason in ('rights','removal','inappropriate','other')),created_at timestamptz not null default now(),resolved_at timestamptz);
alter table public.hall_settings_v032 enable row level security;
alter table public.hall_entries_v032 enable row level security;
alter table public.hall_log_v032 enable row level security;
alter table public.hall_reports_v032 enable row level security;
revoke all on public.hall_settings_v032,public.hall_entries_v032,public.hall_log_v032,public.hall_reports_v032 from public,anon,authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
('hall-pending-v032','hall-pending-v032',false,1048576,array['image/jpeg']),
('hall-approved-v032','hall-approved-v032',false,1048576,array['image/jpeg'])
on conflict(id) do update set public=false,file_size_limit=1048576,allowed_mime_types=array['image/jpeg'];
create or replace function public.hall_enabled_v032() returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select enabled from public.hall_settings_v032 where id),false);
$$;
create or replace function public.hall_admin_v032() returns boolean language sql stable security definer set search_path='' as $$
 select public.menu_photo_purge_ready();
$$;
create or replace function public.hall_set_gate_v032(p_enabled boolean) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not public.hall_admin_v032() or p_enabled is null then raise exception 'Administrator required';end if;
 update public.hall_settings_v032 set enabled=p_enabled where id;return p_enabled;
end;$$;
create or replace function public.hall_reserve_v032(p_visit uuid,p_date date,p_service text,p_course jsonb,p_proposed_at timestamptz,p_total integer,p_display_name text,p_caption text,p_rules text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); n uuid:=gen_random_uuid(); x jsonb; mid text; seen text[]:=array[]::text[]; q int; actual int; price int; total int:=0; any_null boolean:=false;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if p_rules is distinct from '2026-12-03-hall-v1' or p_visit is null or p_date is null or p_date>(now() at time zone 'Asia/Tokyo')::date or p_date<'2000-01-01'::date or p_service is null or p_service not in ('dinein','takeout','unknown') then raise exception 'Invalid visit';end if;
 if p_display_name is null or char_length(trim(p_display_name)) not between 1 and 30 or char_length(coalesce(p_caption,''))>300 then raise exception 'Invalid text';end if;
 if p_course is null or jsonb_typeof(p_course)<>'array' then raise exception 'Invalid course';end if;
 if jsonb_array_length(p_course) not between 3 and 5 or octet_length(p_course::text)>5000 then raise exception 'Invalid course size';end if;
 for x in select value from jsonb_array_elements(p_course) loop
  if jsonb_typeof(x)<>'object' or (x-array['menuId','name','qty','actual','price'])<>'{}'::jsonb then raise exception 'Invalid fields';end if;
  mid:=x->>'menuId';
  if mid is null or mid=any(seen) or not exists(select 1 from public.game_menu_ids where menu_id=mid) or char_length(coalesce(x->>'name','')) not between 1 and 100 then raise exception 'Invalid menu';end if;
  if coalesce(x->>'qty','')!~'^[1-9][0-9]?$' or coalesce(x->>'actual','')!~'^[1-9][0-9]?$' then raise exception 'Invalid quantity';end if;
  q:=(x->>'qty')::int;actual:=(x->>'actual')::int;
  if q<>1 or actual<q then raise exception 'Course incomplete';end if;
  if x->>'price' is null then any_null:=true;else
   if (x->>'price')!~'^[0-9]{1,6}$' then raise exception 'Invalid price';end if;
   price:=(x->>'price')::int;total:=total+price*q;
  end if;
  seen:=array_append(seen,mid);
 end loop;
 if (any_null and p_total is not null) or (not any_null and p_total is distinct from total) then raise exception 'Invalid total';end if;
 if p_proposed_at is not null and p_proposed_at>now()+interval '10 minutes' then raise exception 'Invalid proposal time';end if;
 perform pg_advisory_xact_lock(726103,32);
 if not public.hall_enabled_v032() then raise exception 'Closed';end if;
 if (select count(*) from public.hall_log_v032 where user_id=u and created_at>now()-interval '24 hours')>=3 or (select count(*) from public.hall_log_v032 where created_at>now()-interval '24 hours')>=20 or (select count(*) from public.hall_entries_v032)>=200 then raise exception 'Limit';end if;
 insert into public.hall_entries_v032(id,user_id,visit_id,display_name,caption,visit_date,service,course,proposed_at,reference_total)
 values(n,u,p_visit,trim(p_display_name),coalesce(p_caption,''),p_date,p_service,p_course,p_proposed_at,p_total);
 insert into public.hall_log_v032(id,user_id) values(n,u);
 return jsonb_build_object('photo_id',n,'storage_path',u::text||'/'||n::text||'.jpg');
end;$$;
create or replace function public.hall_finish_v032(p_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 update public.hall_entries_v032 h set submitted_at=coalesce(h.submitted_at,now()) where h.id=p_id and h.user_id=auth.uid() and h.state='pending' and exists(select 1 from storage.objects o where o.bucket_id='hall-pending-v032' and o.name=h.user_id::text||'/'||h.id::text||'.jpg');
 if not found then raise exception 'Upload not found';end if;return true;
end;$$;
create or replace function public.hall_public_v032(p_offset integer default 0) returns table(photo_id uuid,display_name text,caption text,visit_date date,service text,course jsonb,reference_total integer,admin_comment text,published_at timestamptz,storage_path text)
language sql stable security definer set search_path='' as $$
 select h.id,h.display_name,h.caption,h.visit_date,h.service,h.course,h.reference_total,h.admin_comment,h.published_at,h.id::text||'.jpg' from public.hall_entries_v032 h where h.state='approved' and h.published_at is not null order by h.published_at desc,h.id offset greatest(0,least(coalesce(p_offset,0),200)) limit 9;
$$;
create or replace function public.hall_list_admin_v032() returns setof public.hall_entries_v032 language plpgsql security definer set search_path='' as $$
begin if not public.hall_admin_v032() then raise exception 'Administrator required';end if;
 return query select * from public.hall_entries_v032 order by created_at desc limit 200;end;$$;
create or replace function public.hall_decide_v032(p_id uuid,p_action text,p_comment text default '') returns boolean language plpgsql security definer set search_path='' as $$
declare h public.hall_entries_v032%rowtype;
begin
 if not public.hall_admin_v032() then raise exception 'Administrator required';end if;
 select * into h from public.hall_entries_v032 where id=p_id for update;if not found then raise exception 'Entry not found';end if;
 if p_action='approve' and h.state='pending' and h.submitted_at is not null and exists(select 1 from storage.objects where bucket_id='hall-pending-v032' and name=h.user_id::text||'/'||h.id::text||'.jpg') then
  update public.hall_entries_v032 set state='approved' where id=p_id;
 elsif p_action='publish' and h.state='approved' and h.published_at is null and char_length(coalesce(p_comment,''))<=300 and exists(select 1 from storage.objects where bucket_id='hall-approved-v032' and name=h.id::text||'.jpg') then
  update public.hall_entries_v032 set published_at=now(),admin_comment=coalesce(p_comment,'') where id=p_id;
 elsif p_action='hide' and h.state='approved' then
  update public.hall_entries_v032 set published_at=null where id=p_id;
 elsif p_action='reject' and h.published_at is null and h.state in ('pending','approved') then
  update public.hall_entries_v032 set state='rejected' where id=p_id;
 elsif p_action='purge' and h.state='rejected' and not exists(select 1 from storage.objects where (bucket_id='hall-pending-v032' and name=h.user_id::text||'/'||h.id::text||'.jpg') or (bucket_id='hall-approved-v032' and name=h.id::text||'.jpg')) then
  delete from public.hall_reports_v032 where photo_id=p_id;delete from public.hall_entries_v032 where id=p_id;
 else raise exception 'Invalid state';end if;return true;
end;$$;
create or replace function public.hall_storage_v032(p_bucket text,p_path text,p_action text) returns boolean language plpgsql volatile security definer set search_path='' as $$
declare h public.hall_entries_v032%rowtype;
begin
 if p_bucket not in ('hall-pending-v032','hall-approved-v032') then return false;end if;
 if p_action='read' then
  if p_bucket='hall-approved-v032' then
   return exists(select 1 from public.hall_entries_v032 where id::text||'.jpg'=p_path and state='approved' and published_at is not null) or public.hall_admin_v032();
  end if;
  return public.hall_admin_v032();
 end if;
 if p_bucket='hall-pending-v032' then
  select * into h from public.hall_entries_v032 where user_id::text||'/'||id::text||'.jpg'=p_path for update;
 else select * into h from public.hall_entries_v032 where id::text||'.jpg'=p_path for update;end if;
 if not found then return false;end if;
 if p_action='insert' then
  if p_bucket='hall-pending-v032' then return h.user_id=auth.uid() and (auth.jwt()->>'is_anonymous')='true' and h.state='pending' and h.submitted_at is null and h.created_at>now()-interval '30 minutes' and public.hall_enabled_v032();end if;
  return public.hall_admin_v032() and h.state='approved' and h.published_at is null;
 elsif p_action='delete' then return public.hall_admin_v032() and h.state='rejected' and h.published_at is null;
 end if;return false;
end;$$;
-- Restrictive policies isolate the hall even if other policies are permissive.
drop policy if exists hall_read_v032 on storage.objects;
create policy hall_read_v032 on storage.objects for select to anon,authenticated using(bucket_id in ('hall-pending-v032','hall-approved-v032') and public.hall_storage_v032(bucket_id,name,'read'));
drop policy if exists hall_read_guard_v032 on storage.objects;
create policy hall_read_guard_v032 on storage.objects as restrictive for select to anon,authenticated using(case when bucket_id in ('hall-pending-v032','hall-approved-v032') then public.hall_storage_v032(bucket_id,name,'read') else true end);
drop policy if exists hall_insert_v032 on storage.objects;
create policy hall_insert_v032 on storage.objects for insert to authenticated with check(bucket_id in ('hall-pending-v032','hall-approved-v032'));
drop policy if exists hall_insert_guard_v032 on storage.objects;
create policy hall_insert_guard_v032 on storage.objects as restrictive for insert to anon,authenticated with check(case when bucket_id in ('hall-pending-v032','hall-approved-v032') then public.hall_storage_v032(bucket_id,name,'insert') else true end);
drop policy if exists hall_update_guard_v032 on storage.objects;
create policy hall_update_guard_v032 on storage.objects as restrictive for update to anon,authenticated using(bucket_id not in ('hall-pending-v032','hall-approved-v032')) with check(bucket_id not in ('hall-pending-v032','hall-approved-v032'));
drop policy if exists hall_delete_v032 on storage.objects;
create policy hall_delete_v032 on storage.objects for delete to authenticated using(bucket_id in ('hall-pending-v032','hall-approved-v032'));
drop policy if exists hall_delete_guard_v032 on storage.objects;
create policy hall_delete_guard_v032 on storage.objects as restrictive for delete to anon,authenticated using(case when bucket_id in ('hall-pending-v032','hall-approved-v032') then public.hall_storage_v032(bucket_id,name,'delete') else true end);
create or replace function public.hall_report_v032(p_id uuid,p_reason text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' or p_reason is null or p_reason not in ('rights','removal','inappropriate','other') then raise exception 'Invalid report';end if;
 perform pg_advisory_xact_lock(726103,33);
 if not exists(select 1 from public.hall_entries_v032 where id=p_id and published_at is not null and state='approved') then raise exception 'Not public';end if;
 if exists(select 1 from public.hall_reports_v032 where photo_id=p_id and user_id=auth.uid() and resolved_at is null) then return true;end if;
 if (select count(*) from public.hall_reports_v032 where user_id=auth.uid() and created_at>now()-interval '24 hours')>=5 or (select count(*) from public.hall_reports_v032 where created_at>now()-interval '24 hours')>=100 or (select count(*) from public.hall_reports_v032)>=3000 then raise exception 'Limit';end if;
 insert into public.hall_reports_v032(photo_id,user_id,reason) values(p_id,auth.uid(),p_reason);return true;
end;$$;
create or replace function public.hall_reports_admin_v032() returns table(id uuid,photo_id uuid,reason text,created_at timestamptz) language plpgsql security definer set search_path='' as $$
begin if not public.hall_admin_v032() then raise exception 'Administrator required';end if;return query select r.id,r.photo_id,r.reason,r.created_at from public.hall_reports_v032 r where r.resolved_at is null order by r.created_at limit 100;end;$$;
create or replace function public.hall_resolve_v032(p_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin if not public.hall_admin_v032() then raise exception 'Administrator required';end if;update public.hall_reports_v032 set resolved_at=now() where id=p_id and resolved_at is null;return found;end;$$;
revoke all on function public.hall_enabled_v032(),public.hall_admin_v032(),public.hall_set_gate_v032(boolean),public.hall_reserve_v032(uuid,date,text,jsonb,timestamptz,integer,text,text,text),public.hall_finish_v032(uuid),public.hall_public_v032(integer),public.hall_list_admin_v032(),public.hall_decide_v032(uuid,text,text),public.hall_storage_v032(text,text,text),public.hall_report_v032(uuid,text),public.hall_reports_admin_v032(),public.hall_resolve_v032(uuid) from public,anon,authenticated;
grant execute on function public.hall_enabled_v032(),public.hall_public_v032(integer),public.hall_storage_v032(text,text,text) to anon,authenticated;
grant execute on function public.hall_admin_v032(),public.hall_set_gate_v032(boolean),public.hall_reserve_v032(uuid,date,text,jsonb,timestamptz,integer,text,text,text),public.hall_finish_v032(uuid),public.hall_list_admin_v032(),public.hall_decide_v032(uuid,text,text),public.hall_report_v032(uuid,text),public.hall_reports_admin_v032(),public.hall_resolve_v032(uuid) to authenticated;
commit;
select 'HALL STEP 58 SQL OK' as result;
