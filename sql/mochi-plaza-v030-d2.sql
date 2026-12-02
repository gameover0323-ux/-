begin;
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
      and v_photo.photo_type in ('menu','mochi')
      and v_photo.created_at > now() - interval '30 minutes'
      and (v_photo.photo_type='menu' or public.mochi_photo_guest_enabled());
  elsif p_bucket = 'menu-photos-approved' then
    if not public.menu_photo_purge_ready() then return false; end if;
    select id,status,photo_type into v_photo
    from public.photo_submissions
    where id::text || '.jpg' = p_path
    for update;
    return found and v_photo.status = 'approved'
      and v_photo.photo_type in ('menu','mochi')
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


drop policy if exists game_mochi_upload on storage.objects;
create policy game_mochi_upload on storage.objects for insert to authenticated
with check(bucket_id='menu-photos-pending' and public.mochi_photo_guest_enabled() and exists(
 select 1 from public.photo_submissions p where p.storage_path=objects.name
 and p.user_id=auth.uid() and p.status='pending' and p.photo_type='mochi'
 and p.created_at>now()-interval '30 minutes'
));
drop policy if exists game_mochi_approved_insert on storage.objects;
create policy game_mochi_approved_insert on storage.objects for insert to authenticated
with check(bucket_id='menu-photos-approved' and public.menu_photo_purge_ready() and exists(
 select 1 from public.published_menu_photos p join public.photo_submissions s on s.id=p.photo_id
 where p.storage_path=objects.name and p.published_at is null and p.menu_id is null and s.status='approved' and s.photo_type='mochi'
));
drop policy if exists game_mochi_approved_delete on storage.objects;
create policy game_mochi_approved_delete on storage.objects for delete to authenticated
using(bucket_id='menu-photos-approved' and public.menu_photo_purge_ready() and exists(
 select 1 from public.photo_submissions p where p.id::text||'.jpg'=objects.name and p.status='rejected' and p.photo_type='mochi'
));
create or replace function public.mochi_photo_beta_ready()
returns boolean language sql stable security definer set search_path='' as $$ select true; $$;
revoke all on function public.mochi_photo_beta_ready() from public,anon,authenticated;
grant execute on function public.mochi_photo_beta_ready() to anon,authenticated;
commit;
select 'STEP D2 OK' as result;
