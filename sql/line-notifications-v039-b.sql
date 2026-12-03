-- B: Run ONLY after receiving test LINE message. Schedule one five-minute job.
begin;
create extension if not exists pg_cron;
do $$ begin
 if not exists(select 1 from edel_line_private.batches where kind='test' and state='sent') then
  raise exception 'Receive the LINE test first';
 end if;
 if exists(select 1 from edel_line_private.batches where state='failed') then
  raise exception 'Resolve failed LINE batch first';
 end if;
end $$;
select cron.schedule('edel-line-review-v039','*/5 * * * *','select edel_line_private.tick_v039();');
commit;
select 'LINE AUTO NOTIFY V039 ON' as result;
