-- v0.0.74: private in-app notifications. Run after social-v073.sql and contact-v072.sql.
begin;
create table if not exists public.notifications_v074(
 id uuid primary key default gen_random_uuid(),
 recipient uuid not null, actor uuid not null,
 event_type text not null check(event_type in ('reaction','comment','reply')),
 kind text not null check(kind in ('photo','hall','extra')),
 post_id uuid not null, ref_id uuid not null,
 created_at timestamptz not null default clock_timestamp(), read_at timestamptz,
 unique(recipient,event_type,kind,post_id,ref_id),
 check(recipient<>actor)
);
alter table public.notifications_v074 enable row level security;
revoke all on public.notifications_v074 from public,anon,authenticated;
create index if not exists notifications_user_date_v074 on public.notifications_v074(recipient,created_at desc,id desc);
create index if not exists notifications_user_unread_v074 on public.notifications_v074(recipient,created_at desc) where read_at is null;
create index if not exists contact_unread_v074 on public.contact_v071(user_id) where unread_reply;
-- One event per actor/post even after repeated reaction changes or removal/re-add.
create or replace function public.notify_reaction_v074()
returns trigger language plpgsql security definer set search_path='' as $react$
declare recipient_id uuid;
begin
 if new.reaction is null then return new;end if;
 if tg_op='UPDATE' then
  if old.reaction is not distinct from new.reaction then return new;end if;
 end if;
 recipient_id:=(public.social_target_v073(new.kind,new.post_id)->>'owner')::uuid;
 if recipient_id is not null and recipient_id<>new.user_id then
 insert into public.notifications_v074(recipient,actor,event_type,kind,post_id,ref_id)
 values(recipient_id,new.user_id,'reaction',new.kind,new.post_id,new.user_id)
 on conflict(recipient,event_type,kind,post_id,ref_id) do nothing;
 end if;
 return new;
end;$react$;
drop trigger if exists notify_reaction_v074 on public.social_reactions_v073;
create trigger notify_reaction_v074 after insert or update of reaction on public.social_reactions_v073 for each row execute function public.notify_reaction_v074();
-- Notifications only when a comment has passed moderation. One per recipient.
create or replace function public.notify_comment_v074()
returns trigger language plpgsql security definer set search_path='' as $comment$
declare owner_id uuid; parent_user uuid;
begin
 if new.state<>'approved' then return new;end if;
 if tg_op='UPDATE' then
  if old.state='approved' then return new;end if;
 end if;
 owner_id:=(public.social_target_v073(new.kind,new.post_id)->>'owner')::uuid;
 if owner_id is null then return new;end if;
 if new.parent_id is not null then
 select user_id into parent_user from public.social_comments_v073 where id=new.parent_id and state='approved';
 end if;
 if parent_user is not null and parent_user<>new.user_id then
 insert into public.notifications_v074(recipient,actor,event_type,kind,post_id,ref_id)
 values(parent_user,new.user_id,'reply',new.kind,new.post_id,new.id)
 on conflict(recipient,event_type,kind,post_id,ref_id) do nothing;
 end if;
 if owner_id<>new.user_id and owner_id is distinct from parent_user then
 insert into public.notifications_v074(recipient,actor,event_type,kind,post_id,ref_id)
 values(owner_id,new.user_id,'comment',new.kind,new.post_id,new.id)
 on conflict(recipient,event_type,kind,post_id,ref_id) do nothing;
 end if;
 return new;
end;$comment$;
drop trigger if exists notify_comment_v074 on public.social_comments_v073;
create trigger notify_comment_v074 after insert or update of state on public.social_comments_v073 for each row execute function public.notify_comment_v074();
-- Hide notifications whose source is no longer public or whose reaction is cancelled.
create or replace function public.notify_visible_v074(n public.notifications_v074)
returns boolean language sql stable security definer set search_path='' as $visible$
 select public.social_target_v073(n.kind,n.post_id) is not null and
 case when n.event_type='reaction' then exists(select 1 from public.social_reactions_v073 r where r.kind=n.kind and r.post_id=n.post_id and r.user_id=n.actor and r.reaction is not null)
 else public.social_visible_v073(n.ref_id) end;
$visible$;
create or replace function public.notify_counts_v074()
returns jsonb language plpgsql stable security definer set search_path='' as $counts$
declare u uuid:=auth.uid();
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 return jsonb_build_object('social',(select count(*) from public.notifications_v074 n where n.recipient=u and n.read_at is null and n.created_at>=now()-interval '90 days' and public.notify_visible_v074(n)),
 'contact',(select count(*) from public.contact_v071 c where c.user_id=u and c.unread_reply));
end;$counts$;
create or replace function public.notify_list_v074(p_before_time timestamptz default null,p_before_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $list$
declare u uuid:=auth.uid();
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 return jsonb_build_object('counts',public.notify_counts_v074(),'rows',
 (select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'type',q.event_type,'kind',q.kind,'post',q.post_id,
 'title',public.social_target_v073(q.kind,q.post_id)->>'title',
 'actor_name',public.social_name_v073(q.actor),'reaction',(select r.reaction from public.social_reactions_v073 r where q.event_type='reaction' and r.kind=q.kind and r.post_id=q.post_id and r.user_id=q.actor),
 'created_at',q.created_at,'unread',q.read_at is null) order by q.created_at desc,q.id desc),'[]'::jsonb)
 from (select n.* from public.notifications_v074 n where n.recipient=u and n.created_at>=now()-interval '90 days'
 and (p_before_time is null or (n.created_at,n.id)<(p_before_time,p_before_id)) and public.notify_visible_v074(n)
 order by n.created_at desc,n.id desc limit 31) q));
end;$list$;
-- Mark only explicitly displayed notification IDs as read, never newer unseen events.
create or replace function public.notify_read_v074(p_ids uuid[])
returns bigint language plpgsql security definer set search_path='' as $read$
declare u uuid:=auth.uid(); changed bigint;
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if p_ids is null or cardinality(p_ids) not between 1 and 100 then raise exception 'Invalid input';end if;
 update public.notifications_v074 set read_at=clock_timestamp() where recipient=u and read_at is null and id=any(p_ids);
 get diagnostics changed=row_count;return changed;
end;$read$;
revoke all on function public.notify_reaction_v074(),public.notify_comment_v074(),public.notify_visible_v074(public.notifications_v074),public.notify_counts_v074(),public.notify_list_v074(timestamptz,uuid),public.notify_read_v074(uuid[]) from public,anon,authenticated;
grant execute on function public.notify_counts_v074(),public.notify_list_v074(timestamptz,uuid),public.notify_read_v074(uuid[]) to authenticated;
commit;
select 'notifications-v074 ready' as result;
