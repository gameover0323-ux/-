-- v0.0.29 A: versioned agreement and report storage. Keep general posting closed.
begin;
update public.game_guest_photo_settings set enabled=false where id=true;
create table if not exists public.game_photo_reports_v029 (
 id uuid primary key default gen_random_uuid(),
 photo_id uuid not null,
 user_id uuid not null,
 reason text not null check (reason in ('rights','removal','inappropriate','other')),
 created_at timestamptz not null default now(),
 resolved_at timestamptz
);
alter table public.game_photo_reports_v029 enable row level security;
revoke all on public.game_photo_reports_v029 from public, anon, authenticated;
alter table public.game_guest_photo_log add column if not exists rules_version text;
revoke execute on function public.reserve_menu_photo_guest(text,text,text) from public, anon, authenticated;
create or replace function public.reserve_menu_photo_guest_v029(p_menu_id text,p_display_name text,p_caption text,p_rules_version text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 v_result jsonb;
begin
 if p_rules_version is distinct from '2026-12-02-v1' then
  raise exception 'Current rules required';
 end if;
 v_result:=public.reserve_menu_photo_guest(p_menu_id,p_display_name,p_caption);
 update public.game_guest_photo_log set rules_version=p_rules_version
 where photo_id=(v_result->>'photo_id')::uuid;
 return v_result;
end;
$$;
revoke all on function public.reserve_menu_photo_guest_v029(text,text,text,text) from public,anon,authenticated;
grant execute on function public.reserve_menu_photo_guest_v029(text,text,text,text) to authenticated;
commit;
select 'STEP A OK' as result;
