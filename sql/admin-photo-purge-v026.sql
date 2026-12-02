-- v0.0.26: install admin-only purge support. No photos deleted by this migration.
begin;

create or replace function public.menu_photo_purge_ready()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select coalesce(
    (auth.jwt()->>'is_anonymous') = 'false'
    and exists (
      select 1 from public.admins
      where user_id = auth.uid()
    ), false
  );
$$;

create or replace function public.prepare_menu_photo_purge_admin(p_id uuid)
returns boolean
language plpgsql security definer
set search_path = ''
as $$
declare
  v_photo record;
  v_path text;
begin
  if not public.menu_photo_purge_ready() then
    raise exception 'Administrator required';
  end if;

  select id, status, photo_type, storage_path, user_id
  into v_photo
  from public.photo_submissions
  where id = p_id
  for update;

  if not found then
    raise exception 'Photo not found';
  end if;

  if v_photo.photo_type <> 'menu'
  or v_photo.storage_path is distinct from
     (v_photo.user_id::text || '/' || p_id::text || '.jpg')
  or v_photo.status not in ('approved','rejected') then
    raise exception 'Invalid photo';
  end if;

  select storage_path into v_path
  from public.published_menu_photos
  where photo_id = p_id
  for update;

  if v_path is not null and v_path <> p_id::text || '.jpg' then
    raise exception 'Unexpected publication path';
  end if;

  delete from public.menu_images where photo_id = p_id;
  delete from public.published_menu_photos where photo_id = p_id;
  update public.photo_submissions
  set status = 'rejected'
  where id = p_id;

  return true;
end;
$$;

-- Keep the existing RPC name so outdated pages cannot remove
-- the record before both objects have been removed.
create or replace function public.purge_rejected_menu_photo_admin(p_id uuid)
returns boolean
language plpgsql security definer
set search_path = ''
as $$
declare
  v_photo record;
begin
  if not public.menu_photo_purge_ready() then
    raise exception 'Administrator required';
  end if;

  select id,status,storage_path,user_id,photo_type
  into v_photo
  from public.photo_submissions
  where id = p_id
  for update;

  if not found then
    raise exception 'Photo not found';
  end if;
  if v_photo.status <> 'rejected'
  or v_photo.photo_type <> 'menu'
  or v_photo.storage_path is distinct from
     (v_photo.user_id::text || '/' || p_id::text || '.jpg')
  then
    raise exception 'Rejected menu photos only';
  end if;

  if exists (
    select 1 from public.published_menu_photos where photo_id = p_id
  ) or exists (
    select 1 from public.menu_images where photo_id = p_id
  ) then
    raise exception 'Publication cleanup required';
  end if;

  if exists (
    select 1 from storage.objects
    where (bucket_id = 'menu-photos-pending'
           and name = v_photo.storage_path)
       or (bucket_id = 'menu-photos-approved'
           and name = p_id::text || '.jpg')
  ) then
    raise exception 'Image still exists';
  end if;

  delete from public.photo_submissions where id = p_id;
  -- Preserve the guest rate-limit log.
  return true;
end;
$$;

-- Recheck the submission under a row lock for new uploads.
-- Existing permissive policies and the guest switch still apply.
create or replace function public.game_photo_insert_guard(
  p_bucket text, p_path text
)
returns boolean
language plpgsql volatile security definer
set search_path = ''
as $$
declare
  v_photo record;
begin
  if auth.uid() is null then return false; end if;

  if p_bucket = 'menu-photos-pending' then
    select id,status,photo_type,created_at into v_photo
    from public.photo_submissions
    where storage_path = p_path and user_id = auth.uid()
    for update;
    return found and v_photo.status = 'pending'
      and v_photo.photo_type = 'menu'
      and v_photo.created_at > now() - interval '30 minutes';
  elsif p_bucket = 'menu-photos-approved' then
    if not public.menu_photo_purge_ready() then return false; end if;
    select id,status,photo_type into v_photo
    from public.photo_submissions
    where id::text || '.jpg' = p_path
    for update;
    return found and v_photo.status = 'approved'
      and v_photo.photo_type = 'menu'
      and exists (
        select 1 from public.published_menu_photos
        where photo_id = v_photo.id
          and storage_path = p_path
          and published_at is null
      );
  end if;
  return false;
end;
$$;

revoke all on function public.menu_photo_purge_ready() from public, anon, authenticated;
revoke all on function public.prepare_menu_photo_purge_admin(uuid) from public, anon, authenticated;
revoke all on function public.purge_rejected_menu_photo_admin(uuid) from public, anon, authenticated;
revoke all on function public.game_photo_insert_guard(text,text) from public, anon, authenticated;
grant execute on function public.menu_photo_purge_ready() to authenticated;
grant execute on function public.prepare_menu_photo_purge_admin(uuid) to authenticated;
grant execute on function public.purge_rejected_menu_photo_admin(uuid) to authenticated;
grant execute on function public.game_photo_insert_guard(text,text) to authenticated;

drop policy if exists game_approved_admin_delete on storage.objects;
create policy game_approved_admin_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'menu-photos-approved'
  and public.menu_photo_purge_ready()
  and exists (
    select 1 from public.photo_submissions p
    where p.id::text || '.jpg' = objects.name
      and p.status = 'rejected' and p.photo_type = 'menu'
  )
);

drop policy if exists game_photo_insert_serialized on storage.objects;
create policy game_photo_insert_serialized on storage.objects
as restrictive for insert to authenticated
with check (
  case when bucket_id in ('menu-photos-pending','menu-photos-approved')
  then public.game_photo_insert_guard(bucket_id,name)
  else true end
);

commit;

select
  not public.menu_photo_guest_enabled() as guest_closed,
  to_regprocedure('public.prepare_menu_photo_purge_admin(uuid)') is not null as purge_ready,
  exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='game_approved_admin_delete' and cmd='DELETE') as delete_ready,
  exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='game_photo_insert_serialized' and permissive='RESTRICTIVE') as guard_ready;
