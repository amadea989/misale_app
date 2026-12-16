-- Sample rows that exercise every structure. Texts are TEST DATA ONLY
-- (verification = 'traditional_verify' / 'placeholder'); real content comes
-- from content/ once editors approve it.
set search_path = misale, public;

insert into sources (id,kind,title,licence,attribution) values
  ('sw-nt-placeholder','bible','Swahili NT (Unbound Bible / CrossWire)','Public Domain','Placeholder Bible until TEC licence');
insert into bible_versions (id,lang,name,abbreviation,canon,source_id,is_default,status,verification) values
  ('sw-nt-placeholder','sw','Agano Jipya (placeholder)','AJ','nt_only','sw-nt-placeholder',true,'approved','placeholder');
insert into bible_book_names (version_id,book_code,name,short_name,abbrev) values
  ('sw-nt-placeholder','Matt','Injili ya Mathayo','Mathayo','Mt'),
  ('sw-nt-placeholder','Luke','Injili ya Luka','Luka','Lk');
\copy bible_verses(version_id,book_code,chapter,verse,part,sort_key,text) from '/tmp/osis/verses.tsv'

-- Angelus as structured parts, plus Regina Caeli for Easter
insert into prayers (id,category_id,kind,status,verification,source_id) values
  ('salamu-maria','sala-za-msingi','prayer','approved','traditional_verify','misale-original'),
  ('malaika-wa-bwana','sala-za-kila-siku','devotion','approved','traditional_verify','misale-original'),
  ('malkia-wa-mbingu','sala-za-kila-siku','devotion','approved','traditional_verify','misale-original'),
  ('litania-ya-bikira-maria','litania','litany','approved','traditional_verify','misale-original'),
  ('rozari-takatifu','rozari','rosary','approved','traditional_verify','misale-original'),
  ('sala-kwa-mt-yosefu','sala-za-watakatifu','prayer','draft','placeholder','misale-original');
insert into prayer_translations (prayer_id,lang,title,body,status) values
  ('salamu-maria','sw','Salamu Maria','Salamu Maria, umejaa neema, Bwana yu nawe…','approved'),
  ('malaika-wa-bwana','sw','Malaika wa Bwana',null,'approved'),
  ('malkia-wa-mbingu','sw','Malkia wa Mbingu','Malkia wa mbingu, furahi, aleluya…','approved'),
  ('litania-ya-bikira-maria','sw','Litania ya Bikira Maria',null,'approved'),
  ('rozari-takatifu','sw','Rozari Takatifu',null,'approved'),
  ('sala-kwa-mt-yosefu','sw','Sala kwa Mt. Yosefu','(rasimu)','draft');
insert into prayer_parts (prayer_id,seq,role,ref_prayer_id,repeat_count,mystery_slot) values
  ('malaika-wa-bwana',1,'versicle',null,1,null),
  ('malaika-wa-bwana',2,'prayer_ref','salamu-maria',1,null),
  ('litania-ya-bikira-maria',1,'leader',null,1,null),
  ('litania-ya-bikira-maria',2,'leader',null,1,null),
  ('rozari-takatifu',1,'mystery',null,1,1),
  ('rozari-takatifu',2,'prayer_ref','salamu-maria',10,null);
insert into prayer_part_translations (part_id,lang,text,response)
select id,'sw',
  case prayer_id || ':' || seq
    when 'malaika-wa-bwana:1' then 'Malaika wa Bwana alimpashia Maria habari.'
    when 'litania-ya-bikira-maria:1' then 'Maria Mtakatifu,'
    when 'litania-ya-bikira-maria:2' then 'Mama Mtakatifu wa Mungu,' end,
  case when prayer_id='malaika-wa-bwana' then 'Naye akapata mimba kwa Roho Mtakatifu.'
       when prayer_id='litania-ya-bikira-maria' then 'Utuombee.' end
from prayer_parts where role in ('versicle','leader');
insert into office_items (office_id,seq,prayer_id,seasons) values
  ('angelus',1,'malaika-wa-bwana','{advent,christmas,ordinary,lent,triduum}'),
  ('angelus',1,'malkia-wa-mbingu','{easter}');

insert into rosary_mysteries (id,set_id,seq,bible_ref) values ('joyful-1','joyful',1,'Luke.1.26-38');
insert into rosary_mystery_translations (mystery_id,lang,title,fruit) values
  ('joyful-1','sw','Malaika Gabrieli anampasha Maria habari','Unyenyekevu');

-- Saint + celebration + calendar layers
insert into saints (id,died_year,martyrology_mmdd,status,verification) values ('st-joseph',null,'03-19','approved','traditional_verify');
insert into saint_translations (saint_id,lang,name,title,summary,status) values
  ('st-joseph','sw','Mt. Yosefu','Mume wa Bikira Maria','Mlinzi wa Familia Takatifu.','approved');
insert into saint_prayers values ('st-joseph','sala-kwa-mt-yosefu',1);
insert into celebrations (id,rank,precedence,color,category,lectionary_key,status) values
  ('st-joseph','solemnity',3,'white','saint','proper:st-joseph','approved'),
  ('dedication-bagamoyo-cathedral','solemnity',4,'white','dedication',null,'approved');
insert into celebration_translations (celebration_id,lang,title,status) values
  ('st-joseph','sw','Mt. Yosefu, Mume wa Bikira Maria','approved');
insert into celebration_saints values ('st-joseph','st-joseph',0);
insert into calendar_entries (calendar_id,celebration_id,date_rule,status) values
  ('universal','st-joseph','03-19','approved'),
  ('bagamoyo','dedication-bagamoyo-cathedral','06-01','draft');  -- date is a placeholder
insert into diocese_events (diocese_id,kind,starts_on,ends_on,status) values
  ('bagamoyo','pilgrimage','2027-09-25','2027-09-26','approved');

-- Novena of the Holy Spirit: 9 days from the day after Ascension (Thursday)
insert into celebrations (id,rank,precedence,color,category,is_moveable,status) values
  ('pentecost','solemnity',2,'red','lord',true,'approved');
insert into novenas (id,celebration_id,kind,day_count,start_rule,status) values
  ('novena-ya-roho-mtakatifu','pentecost','feast',9,'easter+40','approved');
insert into novena_days (novena_id,day_number) select 'novena-ya-roho-mtakatifu', g from generate_series(1,9) g;
insert into novena_prayers (novena_id,prayer_id,position) values ('novena-ya-roho-mtakatifu','salamu-maria','daily');

-- Lectionary: one set whose gospel is rendered from the Bible
insert into lectionary_sets (key,kind,celebration_id,status) values ('proper:st-joseph','sanctoral','st-joseph','approved');
insert into readings (set_id,position,bible_ref,sort)
  select id,'gospel','Matt.1.16,18-21,24a',4 from lectionary_sets where key='proper:st-joseph';
insert into reading_ranges (reading_id,seq,book_code,chapter_from,verse_from,chapter_to,verse_to)
  select r.id, x.seq, 'Matt', 1, x.vf, 1, x.vt from readings r,
    (values (1,16,16),(2,18,21),(3,24,24)) x(seq,vf,vt)
  where r.bible_ref='Matt.1.16,18-21,24a';
insert into reading_translations (reading_id,lang,display_ref,heading,status)
  select id,'sw','Mt 1:16, 18-21, 24a','Injili: Mathayo','approved' from readings;

insert into liturgical_days (calendar_id,date,liturgical_year,season,week,weekday,sunday_cycle,weekday_cycle,
  celebration_id,rank,precedence,color,lectionary_key,saint_of_day_id,engine_version)
values ('dar-es-salaam','2027-03-19',2027,'lent',4,5,'A','I','st-joseph','solemnity',3,'white','proper:st-joseph','st-joseph','0.1.0');
