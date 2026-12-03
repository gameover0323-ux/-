-- Add approved public profile lookup to existing published photos only.
-- Run after player-titles-v035.sql. No table or existing policy changes.
begin;
create or replace function public.photo_public_profiles_v038(p_photo_ids uuid[])
returns table(photo_id uuid, profile jsonb)
language sql stable security definer set search_path='' as $$
 select v.photo_id,
  jsonb_build_object('name',p.approved->>'name','bio',p.approved->>'bio',
    'mochi',p.approved->>'mochi','titles',public.title_public_slots_v035(s.user_id,p.approved))
 from public.published_menu_photos v
 join public.photo_submissions s on s.id=v.photo_id
 join public.player_profiles_v033 p on p.user_id=s.user_id
 where cardinality(p_photo_ids) between 1 and 20
   and v.photo_id=any(p_photo_ids)
   and v.published_at is not null and s.status='approved'
   and p.approved is not null
   and p.review_state <> 'hidden';
$$;
revoke all on function public.photo_public_profiles_v038(uuid[]) from public,anon,authenticated;
grant execute on function public.photo_public_profiles_v038(uuid[]) to anon,authenticated;
commit;
select 'PHOTO PROFILE V038 SQL OK' as result;
