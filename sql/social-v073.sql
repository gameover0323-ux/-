-- v0.0.73: public post social functions; run after v070/v072.
begin;
create table if not exists public.social_reactions_v073(
 kind text not null check(kind in ('photo','hall','extra')), post_id uuid not null,user_id uuid not null,
 reaction text check(reaction in ('like','cute','yum','wow','fun')),updated_at timestamptz not null default clock_timestamp(),
 primary key(kind,post_id,user_id)
);
create index if not exists social_reactions_user_v073 on public.social_reactions_v073(user_id,updated_at desc);
create table if not exists public.social_comments_v073(
 id uuid primary key,kind text not null check(kind in ('photo','hall','extra')),post_id uuid not null,user_id uuid not null,
 parent_id uuid references public.social_comments_v073(id),body text not null check(char_length(body) between 1 and 500),
 state text not null default 'pending' check(state in ('pending','approved','rejected','withdrawn')),
 created_at timestamptz not null default clock_timestamp(),updated_at timestamptz not null default clock_timestamp()
);
create index if not exists social_comments_post_v073 on public.social_comments_v073(kind,post_id,created_at,id);
create index if not exists social_comments_user_v073 on public.social_comments_v073(user_id,created_at desc);
create index if not exists social_comments_state_v073 on public.social_comments_v073(state,created_at,id);
create table if not exists public.social_reports_v073(
 comment_id uuid not null references public.social_comments_v073(id) on delete cascade,user_id uuid not null,
 created_at timestamptz not null default clock_timestamp(),resolved boolean not null default false,primary key(comment_id,user_id)
);
create index if not exists social_reports_user_v073 on public.social_reports_v073(user_id,created_at desc);
alter table public.social_reactions_v073 enable row level security;
alter table public.social_comments_v073 enable row level security;
alter table public.social_reports_v073 enable row level security;
revoke all on public.social_reactions_v073,public.social_comments_v073,public.social_reports_v073 from public,anon,authenticated;

-- Only currently public posts are eligible, never pending or private records.
create or replace function public.social_target_v073(p_kind text,p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $target$
 select case p_kind
 when 'photo' then (select jsonb_build_object('title',case when v.menu_id is null then 'もちフォト' else '料理写真' end,'caption',v.caption,'name',v.display_name,'menu',v.menu_id,'owner',s.user_id,'path',v.storage_path)
 from public.published_menu_photos v join public.photo_submissions s on s.id=v.photo_id
 where v.photo_id=p_id and v.published_at is not null and s.status='approved' and s.photo_type in ('menu','mochi'))
 when 'hall' then (select jsonb_build_object('title','猛者展示室','caption',h.caption,'name',h.display_name,'owner',h.user_id,'path',h.id::text||'.jpg') from public.hall_entries_v032 h where h.id=p_id and h.state='approved' and h.published_at is not null)
 when 'extra' then (select jsonb_build_object('title',e.dish,'caption',e.review,'name',e.display_name,'owner',e.user_id) from public.extra_meal_posts_v070 e where e.id=p_id and e.state='approved' and e.published_at is not null)
 else null end;
$target$;
create or replace function public.social_name_v073(p_user uuid)
returns text language sql stable security definer set search_path='' as $name$
 select coalesce((select nullif(p.approved->>'name','') from public.player_profiles_v033 p where p.user_id=p_user and p.approved is not null and p.review_state<>'hidden'),'ゲスト');
$name$;
create or replace function public.social_visible_v073(p_id uuid)
returns boolean language sql stable security definer set search_path='' as $visible$
 select exists(select 1 from public.social_comments_v073 c where c.id=p_id and c.state='approved'
 and (c.parent_id is null or exists(select 1 from public.social_comments_v073 p where p.id=c.parent_id and p.state='approved')));
$visible$;
create or replace function public.social_summary_data_v073(p_kind text,p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $summary$
 select jsonb_build_object('counts',coalesce((select jsonb_object_agg(r.reaction,r.n) from (select reaction,count(*) n from public.social_reactions_v073 where kind=p_kind and post_id=p_id and reaction is not null group by reaction) r),'{}'::jsonb),
 'comments',(select count(*) from public.social_comments_v073 c where c.kind=p_kind and c.post_id=p_id and public.social_visible_v073(c.id)),
 'mine',(select reaction from public.social_reactions_v073 where kind=p_kind and post_id=p_id and user_id=auth.uid()));
$summary$;
create or replace function public.social_summary_v073(p_kind text,p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $pubsummary$
 select case when public.social_target_v073(p_kind,p_id) is not null then public.social_summary_data_v073(p_kind,p_id) else null end;
$pubsummary$;
create or replace function public.social_thread_v073(p_kind text,p_id uuid,p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $thread$
declare t jsonb:=public.social_target_v073(p_kind,p_id);
begin
 if t is null then return null;end if;
 return jsonb_build_object('target',t-'owner','summary',public.social_summary_data_v073(p_kind,p_id),'rows',
 (select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'parent',q.parent_id,'body',q.body,'name',public.social_name_v073(q.user_id),'author',q.user_id::text=(t->>'owner'),'mine',coalesce(q.user_id=auth.uid(),false),'state',q.state,'created_at',q.created_at) order by q.created_at,q.id),'[]'::jsonb)
 from (select c.* from public.social_comments_v073 c where c.kind=p_kind and c.post_id=p_id and (public.social_visible_v073(c.id) or (c.user_id=auth.uid() and c.state in ('pending','rejected'))) order by c.created_at,c.id limit 51 offset greatest(0,least(coalesce(p_offset,0),500))) q));
end;$thread$;
create or replace function public.social_react_v073(p_kind text,p_id uuid,p_reaction text)
returns boolean language plpgsql security definer set search_path='' as $react$
declare u uuid:=auth.uid(); n timestamptz:=clock_timestamp();
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if public.social_target_v073(p_kind,p_id) is null or (p_reaction is not null and p_reaction not in ('like','cute','yum','wow','fun')) then raise exception 'Invalid target';end if;
 perform pg_catalog.pg_advisory_xact_lock(730073);
 if exists(select 1 from public.social_reactions_v073 where user_id=u and updated_at>n-interval '1 second') then raise exception 'Rate limit';end if;
 if not exists(select 1 from public.social_reactions_v073 where user_id=u and kind=p_kind and post_id=p_id) and ((select count(*) from public.social_reactions_v073 where user_id=u)>=2000 or (select count(*) from public.social_reactions_v073)>=200000) then raise exception 'Rate limit';end if;
 insert into public.social_reactions_v073(kind,post_id,user_id,reaction,updated_at) values(p_kind,p_id,u,p_reaction,n)
 on conflict(kind,post_id,user_id) do update set reaction=excluded.reaction,updated_at=excluded.updated_at;
 return true;
end;$react$;
create or replace function public.social_comment_v073(p_id uuid,p_kind text,p_post uuid,p_parent uuid,p_body text)
returns uuid language plpgsql security definer set search_path='' as $comment$
declare u uuid:=auth.uid(); old public.social_comments_v073%rowtype;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if p_id is null or public.social_target_v073(p_kind,p_post) is null or coalesce(char_length(btrim(p_body)),0) not between 1 and 500 then raise exception 'Invalid input';end if;
 perform pg_catalog.pg_advisory_xact_lock(730073);
 select * into old from public.social_comments_v073 where id=p_id;
 if found then if old.user_id=u and old.kind=p_kind and old.post_id=p_post and old.parent_id is not distinct from p_parent and old.body=btrim(p_body) then return p_id;end if;raise exception 'Invalid ID';end if;
 if p_parent is not null and not exists(select 1 from public.social_comments_v073 c where c.id=p_parent and c.kind=p_kind and c.post_id=p_post and c.parent_id is null and c.state='approved') then raise exception 'Invalid parent';end if;
 if exists(select 1 from public.social_comments_v073 where user_id=u and created_at>now()-interval '30 seconds')
 or (select count(*) from public.social_comments_v073 where user_id=u and created_at>now()-interval '24 hours')>=10
 or (select count(*) from public.social_comments_v073 where created_at>now()-interval '24 hours')>=200
 or (select count(*) from public.social_comments_v073 where kind=p_kind and post_id=p_post)>=500
 or (select count(*) from public.social_comments_v073)>=50000 then raise exception 'Rate limit';end if;
 insert into public.social_comments_v073(id,kind,post_id,user_id,parent_id,body) values(p_id,p_kind,p_post,u,p_parent,btrim(p_body));return p_id;
end;$comment$;
create or replace function public.social_withdraw_v073(p_id uuid)
returns boolean language plpgsql security definer set search_path='' as $withdraw$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 perform pg_catalog.pg_advisory_xact_lock(730073);
 update public.social_comments_v073 set state='withdrawn',updated_at=clock_timestamp() where id=p_id and user_id=auth.uid() and state in ('pending','approved','rejected');return found;
end;$withdraw$;
create or replace function public.social_report_v073(p_id uuid)
returns boolean language plpgsql security definer set search_path='' as $report$
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 perform pg_catalog.pg_advisory_xact_lock(730073);
 if not exists(select 1 from public.social_comments_v073 c where c.id=p_id and public.social_visible_v073(c.id) and public.social_target_v073(c.kind,c.post_id) is not null) then raise exception 'Invalid target';end if;
 if exists(select 1 from public.social_reports_v073 where comment_id=p_id and user_id=auth.uid()) then return true;end if;
 if (select count(*) from public.social_reports_v073 where user_id=auth.uid() and created_at>now()-interval '24 hours')>=10 or (select count(*) from public.social_reports_v073)>=50000 then raise exception 'Rate limit';end if;
 insert into public.social_reports_v073(comment_id,user_id) values(p_id,auth.uid());return true;
end;$report$;
create or replace function public.social_admin_v073(p_state text,p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $admin$
begin
 if public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 if p_state is null or p_state not in ('pending','reports','approved','rejected','withdrawn') then raise exception 'Invalid state';end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'kind',q.kind,'post',q.post_id,'body',q.body,'state',q.state,'name',public.social_name_v073(q.user_id),'created_at',q.created_at,'updated_at',q.updated_at,'target',coalesce(public.social_target_v073(q.kind,q.post_id)-'owner','null'::jsonb),'parent_body',(select body from public.social_comments_v073 where id=q.parent_id),'reports',(select count(*) from public.social_reports_v073 where comment_id=q.id and not resolved)) order by q.created_at,q.id),'[]'::jsonb) from
 (select c.* from public.social_comments_v073 c where c.state=p_state or (p_state='reports' and exists(select 1 from public.social_reports_v073 r where r.comment_id=c.id and not r.resolved)) order by c.created_at,c.id limit 31 offset greatest(0,least(coalesce(p_offset,0),50000))) q);
end;$admin$;
create or replace function public.social_admin_decide_v073(p_id uuid,p_expected timestamptz,p_action text)
returns boolean language plpgsql security definer set search_path='' as $decide$
declare c public.social_comments_v073%rowtype;
begin
 if public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 perform pg_catalog.pg_advisory_xact_lock(730073);
 select * into c from public.social_comments_v073 where id=p_id for update;
 if not found or c.updated_at is distinct from p_expected then return false;end if;
 if p_action='approve' and c.state='pending' and public.social_target_v073(c.kind,c.post_id) is not null and (c.parent_id is null or public.social_visible_v073(c.parent_id)) then
 update public.social_comments_v073 set state='approved',updated_at=clock_timestamp() where id=p_id;
 elsif p_action='reject' and c.state in ('pending','approved') then
 update public.social_comments_v073 set state='rejected',updated_at=clock_timestamp() where id=p_id;
 update public.social_reports_v073 set resolved=true where comment_id=p_id;
 elsif p_action='resolve' then
 update public.social_reports_v073 set resolved=true where comment_id=p_id;
 else return false;end if;return true;
end;$decide$;
-- Keyset pagination with a fixed seed and cutoff; only currently public photos.
create or replace function public.mochi_shuffle_v073(p_seed uuid,p_cutoff timestamptz,p_after text default '')
returns table(photo_id uuid,menu_id text,storage_path text,display_name text,caption text,published_at timestamptz,shuffle_key text)
language sql stable security definer set search_path='' as $shuffle$
 select v.photo_id,v.menu_id::text,v.storage_path::text,v.display_name::text,v.caption::text,v.published_at,
 md5(p_seed::text||v.photo_id::text)||v.photo_id::text
 from public.published_menu_photos v join public.photo_submissions s on s.id=v.photo_id
 where p_seed is not null and p_cutoff is not null and v.menu_id is null and v.published_at is not null and v.published_at<=least(p_cutoff,now()) and s.status='approved' and s.photo_type='mochi'
 and (md5(p_seed::text||v.photo_id::text)||v.photo_id::text)>coalesce(p_after,'')
 order by md5(p_seed::text||v.photo_id::text)||v.photo_id::text limit 9;
$shuffle$;
revoke all on function public.social_target_v073(text,uuid),public.social_name_v073(uuid),public.social_visible_v073(uuid),public.social_summary_data_v073(text,uuid),public.social_summary_v073(text,uuid),public.social_thread_v073(text,uuid,integer),public.social_react_v073(text,uuid,text),public.social_comment_v073(uuid,text,uuid,uuid,text),public.social_withdraw_v073(uuid),public.social_report_v073(uuid),public.social_admin_v073(text,integer),public.social_admin_decide_v073(uuid,timestamptz,text),public.mochi_shuffle_v073(uuid,timestamptz,text) from public,anon,authenticated;
grant execute on function public.social_summary_v073(text,uuid),public.social_thread_v073(text,uuid,integer),public.mochi_shuffle_v073(uuid,timestamptz,text) to anon,authenticated;
grant execute on function public.social_react_v073(text,uuid,text),public.social_comment_v073(uuid,text,uuid,uuid,text),public.social_withdraw_v073(uuid),public.social_report_v073(uuid),public.social_admin_v073(text,integer),public.social_admin_decide_v073(uuid,timestamptz,text) to authenticated;
commit;
select 'social-v073 ready' as result;
