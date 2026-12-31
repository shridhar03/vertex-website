\set ON_ERROR_STOP 1
create or replace function pg_temp.as_user(u uuid) returns void language plpgsql as $$
begin execute 'set local role authenticated'; perform set_config('request.jwt.claim.sub', u::text, true); end $$;

insert into auth.users (id, email, email_confirmed_at) values ('00000000-0000-0000-0000-00000000000a', 'vertextechnologie@gmail.com', now());
insert into auth.users (id, email, raw_user_meta_data)
select ('00000000-0000-0000-0000-0000000001' || lpad(i::text, 2, '0'))::uuid, 's' || i || '@x.in',
       jsonb_build_object('assess_student', 'true', 'full_name', 'Student ' || i, 'phone', '98765432' || lpad(i::text, 2, '0'))
from generate_series(1, 30) i;
select 'students', count(*) from assess_students;

-- admin sets window and assigns everyone
begin;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select (assess_update_test('aptitude', now() - interval '1 minute', now() + interval '1 hour', 30, 15, 10, 5, 25)).question_count;
select assess_assign('aptitude', (select array_agg(user_id) from assess_students where full_name <> 'Student 30'));
commit;

-- student 30 not assigned -> blocked
begin; select pg_temp.as_user('00000000-0000-0000-0000-000000000130');
do $$ begin perform assess_start('aptitude'); raise exception 'SHOULD FAIL'; exception when insufficient_privilege then raise notice 'ok: unassigned blocked'; end $$;
select 'my tests (unassigned)', count(*) from assess_my_tests();
do $$ begin perform * from assess_questions; raise exception 'SHOULD FAIL'; exception when insufficient_privilege then raise notice 'ok: questions hidden'; end $$;
do $$ begin perform * from assess_leaderboard('aptitude'); raise exception 'SHOULD FAIL'; exception when insufficient_privilege then raise notice 'ok: leaderboard admin only'; end $$;
rollback;

-- students 1..29 take the test; student i answers the first (30 - i) questions correctly (student 29 starts but never submits)
create temp table keys as select id, correct_index from assess_questions;
grant select on keys to authenticated;
do $$
declare i int; u uuid; paper jsonb; q jsonb; n int; ans jsonb;
begin
  for i in 1..29 loop
    u := ('00000000-0000-0000-0000-0000000001' || lpad(i::text, 2, '0'))::uuid;
    perform pg_temp.as_user(u);
    paper := assess_start('aptitude');
    if jsonb_array_length(paper->'questions') <> 30 then raise exception 'bad paper size'; end if;
    if (paper->'questions'->0) ? 'correct_index' then raise exception 'leaked answer'; end if;
    -- resume returns same paper
    if assess_start('aptitude')->'questions' <> paper->'questions' then raise exception 'resume changed paper'; end if;
    n := 0; ans := '{}';
    for q in select * from jsonb_array_elements(paper->'questions') loop
      ans := ans || jsonb_build_object(q->>'id', case when n < 30 - i then (select correct_index from keys where id = (q->>'id')::bigint) else 99 end);
      n := n + 1;
    end loop;
    if i = 29 then
      perform assess_save_answer('aptitude', ((paper->'questions'->0)->>'id')::bigint, (select correct_index from keys where id = ((paper->'questions'->0)->>'id')::bigint));
    elsif i in (5, 6) then
      perform assess_submit('aptitude', ans);  -- 5 and 6 tie on purpose below
    else
      perform assess_submit('aptitude', ans);
    end if;
    execute 'reset role';
  end loop;
end $$;
-- make 6 tie with 5 (same score), but 6 submitted earlier -> 6 ranks above 5
update assess_attempts set score = (select score from assess_attempts where test_id='aptitude' and user_id='00000000-0000-0000-0000-000000000105'),
  submitted_at = (select submitted_at - interval '1 second' from assess_attempts where test_id='aptitude' and user_id='00000000-0000-0000-0000-000000000105')
 where test_id = 'aptitude' and user_id = '00000000-0000-0000-0000-000000000106';

begin; select pg_temp.as_user('00000000-0000-0000-0000-000000000101');
do $$ begin perform assess_submit('aptitude', '{}'); end $$;  -- second submit is a no-op
select 'student1 view', status, score, total, results_final, qualified from assess_my_tests();
commit;

begin; select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select 'leaderboard top', rank, full_name, score, advances from assess_leaderboard('aptitude') where rank <= 7 or rank >= 24;
commit;

-- duplicate-key edit blocked after start
begin; select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ begin perform assess_update_test('aptitude', now() - interval '1 minute', now() + interval '1 hour', 25, 15, 10, 5, 25); raise exception 'SHOULD FAIL'; exception when others then raise notice 'ok: %', sqlerrm; end $$;
rollback;

-- close aptitude early: student 29's unsent attempt deadline moves with the window? (deadline was fixed at start) -> simulate time passing
update assess_tests set opens_at = now() - interval '2 hours', closes_at = now() - interval '1 minute' where id = 'aptitude';
update assess_attempts set deadline = now() - interval '1 minute' where submitted_at is null;

begin; select pg_temp.as_user('00000000-0000-0000-0000-000000000129');
select 'student29 auto', status, score, results_final, qualified from assess_my_tests();
commit;
select 'technical assigned', count(*), min(source) from assess_assignments where test_id = 'technical';
select 'technical qualifier ids', string_agg(right(user_id::text, 2), ',' order by user_id) from assess_assignments where test_id = 'technical';

-- reopen blocked once qualifiers moved
begin; select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ begin perform assess_update_test('aptitude', now() - interval '2 hours', now() + interval '1 hour', 30, 15, 10, 5, 25); raise exception 'SHOULD FAIL'; exception when others then raise notice 'ok: %', sqlerrm; end $$;
select (assess_update_test('technical', now() - interval '1 minute', now() + interval '1 hour', 20, 10, 6, 4, 15)).question_count;
commit;

-- student 26 (rank 26) has no technical access
begin; select pg_temp.as_user('00000000-0000-0000-0000-000000000126');
select 'student26 tests', test_id, qualified from assess_my_tests();
do $$ begin perform assess_start('technical'); raise exception 'SHOULD FAIL'; exception when insufficient_privilege then raise notice 'ok: non-qualifier blocked'; end $$;
rollback;

-- qualifiers take test 2: score = their number mod 20 (so ranking differs)
do $$
declare r record; paper jsonb; q jsonb; n int; ans jsonb; k int;
begin
  for r in select user_id from assess_assignments where test_id = 'technical' loop
    perform pg_temp.as_user(r.user_id);
    paper := assess_start('technical');
    if jsonb_array_length(paper->'questions') <> 20 then raise exception 'bad paper'; end if;
    k := right(r.user_id::text, 2)::int % 20;
    n := 0; ans := '{}';
    for q in select * from jsonb_array_elements(paper->'questions') loop
      ans := ans || jsonb_build_object(q->>'id', case when n < k then (select correct_index from keys where id = (q->>'id')::bigint) else 99 end);
      n := n + 1;
    end loop;
    perform assess_submit('technical', ans);
    execute 'reset role';
  end loop;
end $$;

begin; select pg_temp.as_user('00000000-0000-0000-0000-000000000119');
select 'before close: s19', test_id, status, score, results_final, selected from assess_my_tests();
commit;
update assess_tests set opens_at = now() - interval '2 hours', closes_at = now() - interval '1 minute' where id = 'technical';
begin; select pg_temp.as_user('00000000-0000-0000-0000-000000000119');
select 'after close: s19', test_id, score, my_rank, selected from assess_my_tests();
commit;
begin; select pg_temp.as_user('00000000-0000-0000-0000-000000000120');
select 'after close: s20', test_id, score, my_rank, selected from assess_my_tests();
commit;
begin; select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select 'tech selected', count(*) filter (where advances), count(*) from assess_leaderboard('technical');
select 'students view', full_name, aptitude_score, technical_assigned, technical_score from assess_admin_students() order by created_at, full_name limit 3;
commit;

-- hard assertions
do $$ begin
  assert (select count(*) from assess_assignments where test_id = 'technical' and source = 'auto') = 25, 'top 25 should get the technical test';
  assert not exists (select 1 from assess_assignments where test_id = 'technical' and user_id in ('00000000-0000-0000-0000-000000000126', '00000000-0000-0000-0000-000000000129')), 'rank 26+ must not qualify';
  assert (select score from assess_attempts where test_id = 'aptitude' and user_id = '00000000-0000-0000-0000-000000000129') = 1, 'unsubmitted attempt scored from saved answers';
  assert (select auto_submitted from assess_attempts where test_id = 'aptitude' and user_id = '00000000-0000-0000-0000-000000000129'), 'marked auto-submitted';
  assert (select rank from assess_ranked('aptitude') where user_id = '00000000-0000-0000-0000-000000000106') = 5, 'tie goes to earlier submission';
  assert (select count(*) from assess_ranked('technical') r, assess_tests t where t.id = 'technical' and r.rank <= t.advance_top) = 15, 'top 15 selected';
  raise notice 'all assertions passed';
end $$;

-- roster sign-in: identity comes from app metadata, one account per college + batch + roll number.
-- Like Supabase's admin createUser: insert first (no app metadata), then set app metadata in an UPDATE.
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data, raw_app_meta_data) values
  ('00000000-0000-0000-0000-000000000201', 's-abc@students.vertextechnologiesatara.online', now(),
   '{"assess_student":"true","full_name":"Roster One","phone":"+919876500001"}', '{"provider":"email"}');
update auth.users set raw_app_meta_data = raw_app_meta_data || '{"college":"YBK COLLEGE","batch":"FY BSC","roll_no":"12"}'
  where id = '00000000-0000-0000-0000-000000000201';
insert into assess_assignments (test_id, user_id, source) values ('aptitude', '00000000-0000-0000-0000-000000000201', 'admin');
do $$ begin
  assert (select college || '|' || batch || '|' || roll_no from assess_students where user_id = '00000000-0000-0000-0000-000000000201') = 'YBK COLLEGE|FY BSC|12', 'roster fields come from app metadata';
  begin
    insert into auth.users (id, email, raw_user_meta_data) values
      ('00000000-0000-0000-0000-000000000202', 's-def@students.vertextechnologiesatara.online',
       '{"assess_student":"true","full_name":"Roster Dup","phone":"+919876500002"}');
    update auth.users set raw_app_meta_data = '{"college":"YBK COLLEGE","batch":"FY BSC","roll_no":"12"}'
      where id = '00000000-0000-0000-0000-000000000202';
    raise exception 'SHOULD FAIL: duplicate roll number accepted';
  exception when unique_violation then null;
  end;
  raise notice 'roster assertions passed';
end $$;
begin; select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select 'roster in admin list', full_name, college, batch, roll_no from assess_admin_students_v2() where roll_no is not null;
commit;
begin; select pg_temp.as_user('00000000-0000-0000-0000-000000000201');
do $$ begin perform * from assess_leaderboard_v2('aptitude'); raise exception 'SHOULD FAIL'; exception when insufficient_privilege then raise notice 'ok: v2 leaderboard admin only'; end $$;
do $$ begin perform * from assess_admin_students_v2(); raise exception 'SHOULD FAIL'; exception when insufficient_privilege then raise notice 'ok: v2 student list admin only'; end $$;
commit;
