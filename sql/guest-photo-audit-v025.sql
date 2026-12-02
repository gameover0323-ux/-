-- Read-only audit before opening anonymous photo uploads (v0.0.25).
-- No data, credentials, or configuration is changed.
select section, detail from (
 select '01 columns' as section, jsonb_agg(jsonb_build_object('table',table_name,'column',column_name,'type',data_type,'nullable',is_nullable,'default',column_default) order by table_name,ordinal_position) as detail
 from information_schema.columns where table_schema='public' and table_name in ('photo_submissions','profiles','admins','game_menu_ids','published_menu_photos','menu_images')
 union all
 select '02 constraints',jsonb_agg(jsonb_build_object('table',c.conrelid::regclass::text,'name',c.conname,'definition',pg_get_constraintdef(c.oid)) order by c.conrelid::regclass::text,c.conname)
 from pg_constraint c where c.conrelid in ('public.photo_submissions'::regclass,'public.profiles'::regclass,'public.menu_images'::regclass)
 union all
 select '03 policies',jsonb_agg(to_jsonb(p) order by schemaname,tablename,policyname) from pg_policies p where (schemaname='public' and tablename in ('photo_submissions','profiles','admins','published_menu_photos','menu_images','reviews','reports','game_menu_ids')) or (schemaname='storage' and tablename='objects')
 union all
 select '04 functions',jsonb_agg(jsonb_build_object('name',p.oid::regprocedure::text,'definition',pg_get_functiondef(p.oid),'anon_execute',has_function_privilege('anon',p.oid,'EXECUTE'),'user_execute',has_function_privilege('authenticated',p.oid,'EXECUTE')) order by p.proname)
 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prokind='f' and (p.proname like '%photo%' or p.proname like '%admin%')
 union all
 select '05 grants',jsonb_agg(to_jsonb(g) order by table_name,grantee,privilege_type) from information_schema.role_table_grants g where table_schema='public' and grantee in ('anon','authenticated','PUBLIC') and table_name in ('photo_submissions','profiles','admins','published_menu_photos','menu_images','reviews','reports','game_menu_ids')
 union all
 select '06 buckets',jsonb_agg(jsonb_build_object('id',id,'public',public,'size',file_size_limit,'mime',allowed_mime_types) order by id) from storage.buckets where id in ('menu-photos-pending','menu-photos-approved')
 union all
 select '07 triggers',jsonb_agg(jsonb_build_object('table',t.tgrelid::regclass::text,'definition',pg_get_triggerdef(t.oid))) from pg_trigger t where not t.tgisinternal and t.tgrelid in ('public.photo_submissions'::regclass,'public.profiles'::regclass)
) q order by section;
