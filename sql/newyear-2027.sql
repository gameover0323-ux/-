-- Same device attestation as the mochi battle titles. Only the fixed NY icon is accepted.
begin;
insert into public.title_catalog_v035(id,source,need,menu_ids)
select 'ny27_'||n,'order_count',1,'[]'::jsonb from generate_series(1,5) n
on conflict(id) do nothing;
create or replace function public.ny27_profile(p_name text,p_bio text,p_mochi text,p_titles text[]) returns boolean
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); previous public.player_profiles_v033%rowtype; doc jsonb; checked text[];
begin
 if u is null or (auth.jwt()->>'is_anonymous') is distinct from 'true' then raise exception 'Guest required';end if;
 if p_name is null or char_length(btrim(p_name)) not between 1 and 20 or p_name~'[[:cntrl:]]' or char_length(coalesce(p_bio,''))>200 then raise exception 'Invalid text';end if;
 if p_mochi is distinct from 'ny27' then raise exception 'Invalid icon';end if;
 checked:=public.title_validate_v035(u,p_titles);
 doc:=jsonb_build_object('name',btrim(p_name),'bio',coalesce(p_bio,''),'mochi',p_mochi,'title',null,'titles',to_jsonb(checked));
 perform pg_advisory_xact_lock(726103,34);
 select * into previous from public.player_profiles_v033 where user_id=u for update;
 if found then
  if previous.draft=doc and previous.review_state='pending' then return true;end if;
  if previous.approved=doc and previous.review_state='approved' then return true;end if;
  if previous.updated_at>now()-interval '30 seconds' then raise exception 'Please wait before editing';end if;
 else
  if (select count(*) from public.player_profiles_v033)>=1000 then raise exception 'Profile capacity';end if;
 end if;
 insert into public.player_profiles_v033(user_id,draft,review_state,updated_at) values(u,doc,'pending',now())
 on conflict(user_id) do update set draft=excluded.draft,review_state='pending',updated_at=now();
 return true;
end;$$;
revoke all on function public.ny27_profile(text,text,text,text[]) from public,anon,authenticated;
grant execute on function public.ny27_profile(text,text,text,text[]) to authenticated;
commit;
select count(*) as ny27_titles_expected_5 from public.title_catalog_v035
where id in ('ny27_1','ny27_2','ny27_3','ny27_4','ny27_5') and source='order_count';
