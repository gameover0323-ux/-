-- v0.0.75: exact administrator review counts. Requires social-v073.sql.
begin;
create index if not exists social_reports_unresolved_v075
 on public.social_reports_v073(comment_id) where not resolved;
create or replace function public.social_admin_counts_v075()
returns jsonb language plpgsql stable security definer set search_path='' as $counts$
begin
 if public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 return (select jsonb_build_object(
 'pending',count(*) filter(where q.pending),
 'reports',count(*) filter(where q.reported),
 'total',count(*) filter(where q.pending or q.reported))
 from (select c.state='pending' as pending,
 exists(select 1 from public.social_reports_v073 r where r.comment_id=c.id and not r.resolved) as reported
 from public.social_comments_v073 c
 where c.state='pending' or exists(select 1 from public.social_reports_v073 r where r.comment_id=c.id and not r.resolved)) q);
end;$counts$;
revoke all on function public.social_admin_counts_v075() from public,anon,authenticated;
grant execute on function public.social_admin_counts_v075() to authenticated;
commit;
select 'admin-count-v075 ready' as result;
