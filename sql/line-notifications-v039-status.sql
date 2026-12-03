-- Read only, no secrets, no user IDs, no message bodies.
select kind,state,attempts,status_code,created_at,last_attempt_at,sent_at from edel_line_private.batches order by created_at desc limit 15;
select edel_line_private.month_used_v039() as estimated_monthly_used;
