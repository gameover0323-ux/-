-- v0.0.77: permanent reward for the first approved public comment.
-- Requires mochi-rewards-v055.sql and social-v073.sql. Existing awards preserved.
begin;
alter table public.mochi_rewards_v055 drop constraint if exists mochi_rewards_v055_mochi_id_check;
alter table public.mochi_rewards_v055 add constraint mochi_rewards_v055_mochi_id_check
 check(mochi_id in ('izumi_cry','izumi_gentle','ceras','izumi_edelfied'));
create or replace function public.mochi_comment_award_v077()
returns trigger language plpgsql security definer set search_path='' as $award$
begin
 if new.state='approved' then
  insert into public.mochi_rewards_v055(user_id,mochi_id)
  values(new.user_id,'izumi_edelfied') on conflict do nothing;
 end if;
 return new;
end;$award$;
revoke all on function public.mochi_comment_award_v077() from public,anon,authenticated;
drop trigger if exists mochi_comment_award_v077 on public.social_comments_v073;
create trigger mochi_comment_award_v077 after insert or update of state on public.social_comments_v073
 for each row execute function public.mochi_comment_award_v077();
-- Backfill users with an already approved comment, including replies.
insert into public.mochi_rewards_v055(user_id,mochi_id)
select distinct user_id,'izumi_edelfied' from public.social_comments_v073 where state='approved'
on conflict do nothing;
commit;
select 'comment-reward-v077 ready' as result;
