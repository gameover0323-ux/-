-- v0.0.76: administrator counts for dining/home cooking. Requires extra-meals-v070.sql.
begin;
create index if not exists extra_meal_pending_v076 on public.extra_meal_posts_v070(id) where state='pending';
create index if not exists extra_meal_unresolved_v076 on public.extra_meal_reports_v070(post_id) where not resolved;
create or replace function public.extra_meal_admin_counts_v076()
returns jsonb language plpgsql stable security definer set search_path='' as $counts$
declare pending_count bigint; report_count bigint;
begin
 if public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 select count(*) into pending_count from public.extra_meal_posts_v070 p where p.state='pending';
 select count(*) into report_count from public.extra_meal_posts_v070 p where p.state='approved' and exists(select 1 from public.extra_meal_reports_v070 r where r.post_id=p.id and not r.resolved);
 return jsonb_build_object('pending',pending_count,'reports',report_count,'total',pending_count+report_count);
end;$counts$;
revoke all on function public.extra_meal_admin_counts_v076() from public,anon,authenticated;
grant execute on function public.extra_meal_admin_counts_v076() to authenticated;
commit;
select 'extra-count-v076 ready' as result;
