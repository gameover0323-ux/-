begin;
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

  if v_photo.photo_type not in ('menu','mochi')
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
  or v_photo.photo_type not in ('menu','mochi')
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

commit;
select 'STEP D1 OK' as result;
