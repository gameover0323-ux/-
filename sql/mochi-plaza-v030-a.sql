begin;
alter table public.game_guest_photo_settings
add column if not exists mochi_enabled boolean not null default false;

alter table public.published_menu_photos
alter column menu_id drop not null;

create or replace function public.mochi_photo_guest_enabled()
returns boolean language sql stable security definer
set search_path = ''
as $$
 select coalesce((select enabled and mochi_enabled
 from public.game_guest_photo_settings where id=true),false);
$$;
revoke all on function public.mochi_photo_guest_enabled()
from public,anon,authenticated;
grant execute on function public.mochi_photo_guest_enabled()
to anon,authenticated;

commit;
select 'STEP A OK' as result,
 public.menu_photo_guest_enabled() as menu_open,
 not public.mochi_photo_guest_enabled() as mochi_closed;
