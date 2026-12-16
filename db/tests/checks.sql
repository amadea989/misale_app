set search_path = misale, public;
\echo '-- 1. Reading text resolved from the Bible (should start with Yakobo…)'
select key, position, display_ref, left(body, 120) as body from v_reading_text;
\echo '-- 2. Angelus prayer for a date in Easter vs Lent'
select o.office_id, o.prayer_id from office_items o where 'easter' = any(o.seasons);
\echo '-- 3. Today for Dar es Salaam'
select date, celebration_title, color, lectionary_key from v_liturgical_days where calendar_id='dar-es-salaam';
\echo '-- 4. Bible search (simple tsvector)'
select book_code, chapter, verse from bible_verses where tsv @@ to_tsquery('simple','mwana & daudi') order by sort_key limit 3;
\echo '-- 5. Change log captured edits'
select table_name, count(*) from content_changes group by 1 order by 1 limit 5;
\echo '-- 6. As anon: draft prayer must be hidden (expect 5 rows, no sala-kwa-mt-yosefu)'
set role anon;
select id from prayers order by id;
reset role;
\echo '-- 7. As a signed-in user: can only see own bookmarks'
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
insert into profiles(user_id) values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
insert into bookmarks(id,user_id,kind,target_type,target_key) values
  (gen_random_uuid(),'00000000-0000-0000-0000-000000000001','bookmark','verse','sw-nt-placeholder:John.3.16'),
  (gen_random_uuid(),'00000000-0000-0000-0000-000000000002','bookmark','prayer','salamu-maria');
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
select target_key from bookmarks;
reset role;
