begin;
create or replace function public.reserve_mochi_photo_guest(
 p_display_name text,p_caption text,p_rules_version text
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 v_user uuid:=auth.uid();
 v_id uuid:=gen_random_uuid();
 v_path text;
begin
 if v_user is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then
  raise exception 'Guest login required';
 end if;
 if p_rules_version is distinct from '2026-12-02-mochi-v1' then
  raise exception 'Current rules required';
 end if;
 if p_display_name is null or char_length(trim(p_display_name)) not between 1 and 30
 or char_length(coalesce(p_caption,''))>300 then
  raise exception 'Invalid text';
 end if;
 perform pg_advisory_xact_lock(726103,1);
 if not public.mochi_photo_guest_enabled() then raise exception 'Guest uploads closed'; end if;
 if (select count(*) from public.game_guest_photo_log where user_id=v_user and created_at>now()-interval '24 hours')>=3 then
  raise exception 'Daily user limit reached';
 end if;
 if (select count(*) from public.game_guest_photo_log where created_at>now()-interval '24 hours')>=30 then
  raise exception 'Daily global limit reached';
 end if;
 if (select count(*) from public.photo_submissions where user_id=v_user and created_at>now()-interval '24 hours')>=10
 or (select count(*) from public.photo_submissions where created_at>now()-interval '24 hours')>=50
 or (select count(*) from public.photo_submissions)>=300 then
  raise exception 'Photo capacity limit reached';
 end if;
 v_path:=v_user::text||'/'||v_id::text||'.jpg';
 insert into public.photo_submissions(id,user_id,menu_id,storage_path,caption,status,display_name,photo_type)
 values(v_id,v_user,null,v_path,coalesce(p_caption,''),'pending',trim(p_display_name),'mochi');
 insert into public.game_guest_photo_log(photo_id,user_id,rules_version)
 values(v_id,v_user,p_rules_version);
 return jsonb_build_object('photo_id',v_id,'storage_path',v_path);
end;
$$;
create or replace function public.finish_mochi_photo_guest(p_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest login required'; end if;
 if not exists(select 1 from public.photo_submissions p
 join public.game_guest_photo_log l on l.photo_id=p.id and l.user_id=p.user_id
 join storage.objects o on o.name=p.storage_path and o.bucket_id='menu-photos-pending'
 where p.id=p_id and p.user_id=auth.uid() and p.status='pending' and p.photo_type='mochi') then
  raise exception 'Upload not confirmed';
 end if;
 return true;
end;
$$;
revoke all on function public.reserve_mochi_photo_guest(text,text,text) from public,anon,authenticated;
revoke all on function public.finish_mochi_photo_guest(uuid) from public,anon,authenticated;
grant execute on function public.reserve_mochi_photo_guest(text,text,text) to authenticated;
grant execute on function public.finish_mochi_photo_guest(uuid) to authenticated;
commit;
select 'STEP B OK' as result;
