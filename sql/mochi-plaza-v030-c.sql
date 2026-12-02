begin;
create or replace function public.prepare_mochi_photo_publication(p_id uuid)
returns text language plpgsql security definer set search_path='' as $$
declare v_photo record; v_path text;
begin
 if not public.menu_photo_purge_ready() then raise exception 'Administrator required'; end if;
 select * into v_photo from public.photo_submissions where id=p_id for update;
 if not found then raise exception 'Photo not found'; end if;
 if v_photo.status<>'approved' or v_photo.photo_type<>'mochi' or v_photo.menu_id is not null then raise exception 'Approved mochi photos only'; end if;
 if not exists(select 1 from storage.objects where bucket_id='menu-photos-pending' and name=v_photo.storage_path) then raise exception 'Image not found'; end if;
 -- storage_path is GENERATED ALWAYS from photo_id; do not insert it explicitly (428C9).
 insert into public.published_menu_photos(photo_id,menu_id,display_name,caption)
 values(p_id,null,coalesce(v_photo.display_name,'名無し'),coalesce(v_photo.caption,''))
 on conflict(photo_id) do nothing;
 select storage_path into v_path from public.published_menu_photos where photo_id=p_id and menu_id is null;
 if v_path is distinct from (p_id::text||'.jpg') then raise exception 'Invalid publication path'; end if;
 return v_path;
end;
$$;
create or replace function public.set_mochi_photo_publication(p_id uuid,p_publish boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_photo record; v_path text;
begin
 if not public.menu_photo_purge_ready() then raise exception 'Administrator required'; end if;
 if p_publish is null then raise exception 'Invalid publication state'; end if;
 select id,status,photo_type,menu_id into v_photo from public.photo_submissions where id=p_id for update;
 if not found then raise exception 'Photo not found'; end if;
 if v_photo.status<>'approved' or v_photo.photo_type<>'mochi' or v_photo.menu_id is not null then raise exception 'Approved mochi photos only'; end if;
 select storage_path into v_path from public.published_menu_photos where photo_id=p_id and menu_id is null for update;
 if not found or v_path is distinct from (p_id::text||'.jpg') then raise exception 'Publication not prepared'; end if;
 if p_publish then
  if not exists(select 1 from storage.objects where bucket_id='menu-photos-approved' and name=v_path) then raise exception 'Published image not found'; end if;
  update public.published_menu_photos set published_at=coalesce(published_at,now()) where photo_id=p_id;
 else
  update public.published_menu_photos set published_at=null where photo_id=p_id;
 end if;
 return p_publish;
end;
$$;
revoke all on function public.prepare_mochi_photo_publication(uuid) from public,anon,authenticated;
revoke all on function public.set_mochi_photo_publication(uuid,boolean) from public,anon,authenticated;
grant execute on function public.prepare_mochi_photo_publication(uuid) to authenticated;
grant execute on function public.set_mochi_photo_publication(uuid,boolean) to authenticated;
commit;
select 'STEP C OK' as result;
