-- v0.0.29 B: bounded reporting, independent of upload gate.
begin;
create or replace function public.report_menu_photo_v029(p_id uuid,p_reason text)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();
begin
 if v_user is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then
  raise exception 'Guest login required';
 end if;
 if p_reason is null or p_reason not in ('rights','removal','inappropriate','other') then
  raise exception 'Invalid reason';
 end if;
 perform pg_advisory_xact_lock(726103,29);
 if not exists(select 1 from public.published_menu_photos where photo_id=p_id and published_at is not null) then
  raise exception 'Photo not public';
 end if;
 if exists(select 1 from public.game_photo_reports_v029 where user_id=v_user and photo_id=p_id and resolved_at is null) then
  return true;
 end if;
 if (select count(*) from public.game_photo_reports_v029 where user_id=v_user and created_at>now()-interval '24 hours')>=5
 or (select count(*) from public.game_photo_reports_v029 where created_at>now()-interval '24 hours')>=100
 or (select count(*) from public.game_photo_reports_v029)>=3000 then
  raise exception 'Report limit reached';
 end if;
 insert into public.game_photo_reports_v029(photo_id,user_id,reason) values(p_id,v_user,p_reason);
 return true;
end;
$$;
create or replace function public.list_menu_photo_reports_v029()
returns table(id uuid,photo_id uuid,reason text,created_at timestamptz)
language plpgsql security definer set search_path='' as $$
begin
 if not public.menu_photo_purge_ready() then raise exception 'Administrator required'; end if;
 return query select r.id,r.photo_id,r.reason,r.created_at from public.game_photo_reports_v029 r
 where r.resolved_at is null order by r.created_at,r.id limit 100;
end;
$$;
create or replace function public.resolve_menu_photo_report_v029(p_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not public.menu_photo_purge_ready() then raise exception 'Administrator required'; end if;
 update public.game_photo_reports_v029 set resolved_at=now() where id=p_id and resolved_at is null;
 return found;
end;
$$;
create or replace function public.community_photo_beta_ready()
returns boolean language sql stable security definer set search_path='' as $$
 select true;
$$;
revoke all on function public.report_menu_photo_v029(uuid,text) from public,anon,authenticated;
revoke all on function public.list_menu_photo_reports_v029() from public,anon,authenticated;
revoke all on function public.resolve_menu_photo_report_v029(uuid) from public,anon,authenticated;
revoke all on function public.community_photo_beta_ready() from public,anon,authenticated;
grant execute on function public.report_menu_photo_v029(uuid,text) to authenticated;
grant execute on function public.list_menu_photo_reports_v029() to authenticated;
grant execute on function public.resolve_menu_photo_report_v029(uuid) to authenticated;
grant execute on function public.community_photo_beta_ready() to anon,authenticated;
commit;
select 'STEP B OK' as result;
