begin;
-- v084: optional editor-authored news dialogue. Run after edel-news-v047.sql.
-- Existing news, publication state, RLS and existing RPCs remain intact.
alter table edel_news_private.news
 add column if not exists solo_line text check(solo_line is null or char_length(btrim(solo_line)) between 1 and 300),
 add column if not exists talk_line text check(talk_line is null or char_length(btrim(talk_line)) between 1 and 300);

-- Reuse the existing save RPC's authentication, validation, revision and status checks.
-- All updates below are in one transaction; errors roll back the original save.
create or replace function public.edel_news_admin_save_v084(p_id uuid,p_expected integer,p_data jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare row_id uuid; solo text; talk text;
begin
 if auth.uid() is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.hall_admin_v032() is distinct from true then raise exception 'Administrator required';end if;
 if p_data is null or jsonb_typeof(p_data)<>'object' or octet_length(p_data::text)>12000 then raise exception 'Invalid data';end if;
 if (p_data ? 'solo_line' and jsonb_typeof(p_data->'solo_line') not in ('string','null'))
 or (p_data ? 'talk_line' and jsonb_typeof(p_data->'talk_line') not in ('string','null'))
 then raise exception 'Invalid dialogue';end if;
 solo:=nullif(btrim(p_data->>'solo_line'),'');talk:=nullif(btrim(p_data->>'talk_line'),'');
 if char_length(solo)>300 or char_length(talk)>300 then raise exception 'Dialogue exceeds 300 characters';end if;
 row_id:=public.edel_news_admin_save_v047(p_id,p_expected,p_data-'solo_line'-'talk_line');
 update edel_news_private.news set solo_line=solo,talk_line=talk where id=row_id;
 return row_id;
end;$$;

create or replace function public.edel_news_public_v047() returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('schema',1,'server_time',now(),'items',coalesce(jsonb_agg(to_jsonb(q) order by q.priority desc,q.published_on desc,q.updated_at desc,q.id),'[]'::jsonb))
 from (select id,source_url,title,summary,category,published_on,event_start,event_end,reservation_start,reservation_end,expires_at,priority,revision,verified_at,updated_at,solo_line,talk_line
 from edel_news_private.news where status='published' and verified_at is not null and published_on<=(now() at time zone 'Asia/Tokyo')::date
 and expires_at>now() and (event_end is null or event_end>now()) and (reservation_end is null or reservation_end>now())
 order by priority desc,published_on desc,updated_at desc,id limit 40) q;
$$;

revoke all on function public.edel_news_admin_save_v084(uuid,integer,jsonb) from public,anon,authenticated;
grant execute on function public.edel_news_admin_save_v084(uuid,integer,jsonb) to authenticated;
revoke all on function public.edel_news_public_v047() from public,anon,authenticated;
grant execute on function public.edel_news_public_v047() to anon,authenticated;
commit;
