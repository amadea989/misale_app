-- =====================================================================
-- Misale migration 0003: reference data (lookups, calendars, dioceses,
-- the 73 books of the Catholic Bible, offices, rosary sets, packs).
-- Swahili labels are marked traditional_verify: have an editor confirm.
-- =====================================================================
set search_path = misale, public;

insert into languages (code, name, name_en, is_default, sort) values
  ('sw','Kiswahili','Swahili', true, 1),
  ('en','English','English', false, 2);

-- Theme tokens are starting values; the design thread may tune them.
insert into liturgical_colors (code,label,light_primary,light_on,light_surface,dark_primary,dark_on,dark_surface,sort) values
  ('green',  '{"sw":"Kijani","en":"Green"}',       '#2E7D32','#FFFFFF','#F1F7F1','#81C784','#0B1F0C','#101712',1),
  ('violet', '{"sw":"Zambarau","en":"Violet"}',    '#5B2A86','#FFFFFF','#F5F0FA','#C3A3E6','#1C0B2B','#16111C',2),
  ('white',  '{"sw":"Nyeupe","en":"White"}',       '#A8842C','#FFFFFF','#FFFDF6','#E6C66E','#2A2008','#17150F',3),
  ('gold',   '{"sw":"Dhahabu","en":"Gold"}',       '#B8860B','#FFFFFF','#FFF9E8','#F0C75E','#2A1E02','#18140A',4),
  ('red',    '{"sw":"Nyekundu","en":"Red"}',       '#B3261E','#FFFFFF','#FCF1F0','#F2948D','#2D0604','#1A1010',5),
  ('rose',   '{"sw":"Waridi","en":"Rose"}',        '#B04A72','#FFFFFF','#FCF1F5','#F3A6C4','#2E0B19','#1B1115',6),
  ('black',  '{"sw":"Nyeusi","en":"Black"}',       '#262626','#FFFFFF','#F4F4F4','#BDBDBD','#111111','#121212',7);

insert into seasons (code,label,default_color,sort) values
  ('advent',   '{"sw":"Majilio","en":"Advent"}',                     'violet',1),
  ('christmas','{"sw":"Noeli","en":"Christmas"}',                    'white', 2),
  ('ordinary', '{"sw":"Kipindi cha Kawaida","en":"Ordinary Time"}',  'green', 3),
  ('lent',     '{"sw":"Kwaresima","en":"Lent"}',                     'violet',4),
  ('triduum',  '{"sw":"Siku Tatu Kuu za Pasaka","en":"Paschal Triduum"}','white',5),
  ('easter',   '{"sw":"Pasaka","en":"Easter"}',                      'white', 6);

insert into celebration_ranks (code,label,sort) values
  ('solemnity',        '{"sw":"Sherehe","en":"Solemnity"}',1),
  ('sunday',           '{"sw":"Dominika","en":"Sunday"}',2),
  ('feast',            '{"sw":"Sikukuu","en":"Feast"}',3),
  ('memorial',         '{"sw":"Kumbukumbu","en":"Memorial"}',4),
  ('optional_memorial','{"sw":"Kumbukumbu ya hiari","en":"Optional memorial"}',5),
  ('weekday',          '{"sw":"Siku ya juma","en":"Weekday"}',6);

insert into sources (id,kind,title,attribution,notes) values
  ('misale-original','original','Misale editorial team','Imeandikwa na timu ya Misale',null),
  ('roman-calendar','chancery','General Roman Calendar (Universal Norms)','Calendarium Romanum Generale',null),
  ('placeholder','other','Placeholder text','Placeholder, not for release','Replace before launch');

insert into calendars (id,kind,parent_id,country_code,epiphany_on_sunday,ascension_on_sunday,corpus_christi_on_sunday,sort) values
  ('universal','universal',null,null,false,false,false,1),
  -- TZ transfers are placeholders until TEC confirms (see technical plan, open questions)
  ('tz','national','universal','TZ',true,true,true,2),
  ('dar-es-salaam','diocesan','tz','TZ',null,null,null,3),
  ('bagamoyo','diocesan','tz','TZ',null,null,null,4);

-- Matches packages/liturgical-calendar/data/*.json (cathedral of Dar es Salaam not yet confirmed).
insert into dioceses (id,type,metropolitan_id,erected_on,cathedral_name,sort) values
  ('dar-es-salaam','archdiocese',null,null,'St Joseph''s Cathedral, Dar es Salaam (to confirm)',1),
  ('bagamoyo','diocese','dar-es-salaam','2025-03-07','Cathedral of the Immaculate Heart of Mary, Bagamoyo',2);
insert into diocese_translations (diocese_id,lang,name,short_name) values
  ('dar-es-salaam','sw','Jimbo Kuu Katoliki la Dar es Salaam','Dar es Salaam'),
  ('dar-es-salaam','en','Catholic Archdiocese of Dar es Salaam','Dar es Salaam'),
  ('bagamoyo','sw','Jimbo Katoliki la Bagamoyo','Bagamoyo'),
  ('bagamoyo','en','Catholic Diocese of Bagamoyo','Bagamoyo');

-- 73 books, Catholic order, OSIS codes. Chapter counts follow the
-- Jerusalem Bible numbering (Joel 4, Mal 3, Dan 14, Bar 6, Esth 10+additions).
insert into bible_books (code,testament,canon_order,category,is_deuterocanonical,chapter_count) values
 ('Gen','OT',1,'pentateuch',false,50),('Exod','OT',2,'pentateuch',false,40),('Lev','OT',3,'pentateuch',false,27),
 ('Num','OT',4,'pentateuch',false,36),('Deut','OT',5,'pentateuch',false,34),('Josh','OT',6,'history',false,24),
 ('Judg','OT',7,'history',false,21),('Ruth','OT',8,'history',false,4),('1Sam','OT',9,'history',false,31),
 ('2Sam','OT',10,'history',false,24),('1Kgs','OT',11,'history',false,22),('2Kgs','OT',12,'history',false,25),
 ('1Chr','OT',13,'history',false,29),('2Chr','OT',14,'history',false,36),('Ezra','OT',15,'history',false,10),
 ('Neh','OT',16,'history',false,13),('Tob','OT',17,'history',true,14),('Jdt','OT',18,'history',true,16),
 ('Esth','OT',19,'history',false,10),('1Macc','OT',20,'history',true,16),('2Macc','OT',21,'history',true,15),
 ('Job','OT',22,'wisdom',false,42),('Ps','OT',23,'wisdom',false,150),('Prov','OT',24,'wisdom',false,31),
 ('Eccl','OT',25,'wisdom',false,12),('Song','OT',26,'wisdom',false,8),('Wis','OT',27,'wisdom',true,19),
 ('Sir','OT',28,'wisdom',true,51),('Isa','OT',29,'prophets',false,66),('Jer','OT',30,'prophets',false,52),
 ('Lam','OT',31,'prophets',false,5),('Bar','OT',32,'prophets',true,6),('Ezek','OT',33,'prophets',false,48),
 ('Dan','OT',34,'prophets',false,14),('Hos','OT',35,'prophets',false,14),('Joel','OT',36,'prophets',false,4),
 ('Amos','OT',37,'prophets',false,9),('Obad','OT',38,'prophets',false,1),('Jonah','OT',39,'prophets',false,4),
 ('Mic','OT',40,'prophets',false,7),('Nah','OT',41,'prophets',false,3),('Hab','OT',42,'prophets',false,3),
 ('Zeph','OT',43,'prophets',false,3),('Hag','OT',44,'prophets',false,2),('Zech','OT',45,'prophets',false,14),
 ('Mal','OT',46,'prophets',false,3),
 ('Matt','NT',47,'gospels',false,28),('Mark','NT',48,'gospels',false,16),('Luke','NT',49,'gospels',false,24),
 ('John','NT',50,'gospels',false,21),('Acts','NT',51,'acts',false,28),('Rom','NT',52,'letters',false,16),
 ('1Cor','NT',53,'letters',false,16),('2Cor','NT',54,'letters',false,13),('Gal','NT',55,'letters',false,6),
 ('Eph','NT',56,'letters',false,6),('Phil','NT',57,'letters',false,4),('Col','NT',58,'letters',false,4),
 ('1Thess','NT',59,'letters',false,5),('2Thess','NT',60,'letters',false,3),('1Tim','NT',61,'letters',false,6),
 ('2Tim','NT',62,'letters',false,4),('Titus','NT',63,'letters',false,3),('Phlm','NT',64,'letters',false,1),
 ('Heb','NT',65,'letters',false,13),('Jas','NT',66,'letters',false,5),('1Pet','NT',67,'letters',false,5),
 ('2Pet','NT',68,'letters',false,3),('1John','NT',69,'letters',false,5),('2John','NT',70,'letters',false,1),
 ('3John','NT',71,'letters',false,1),('Jude','NT',72,'letters',false,1),('Rev','NT',73,'revelation',false,22);

insert into offices (id,default_times,sort) values
  ('morning','{06:00}',1),('angelus','{06:00,12:00,18:00}',2),('evening','{18:30}',3),('night','{21:00}',4);
insert into office_translations (office_id,lang,name) values
  ('morning','sw','Sala ya Asubuhi'),('angelus','sw','Malaika wa Bwana'),
  ('evening','sw','Sala ya Jioni'),('night','sw','Sala ya Usiku'),
  ('morning','en','Morning Prayer'),('angelus','en','The Angelus'),
  ('evening','en','Evening Prayer'),('night','en','Night Prayer');

insert into rosary_mystery_sets (id,weekdays,sunday_seasons,sort) values
  ('joyful',   '{1,6}', '{advent,christmas}',1),
  ('luminous', '{4}',   null,2),
  ('sorrowful','{2,5}', '{lent}',3),
  ('glorious', '{0,3}', null,4);
insert into rosary_mystery_set_translations (set_id,lang,name) values
  ('joyful','sw','Matendo ya Furaha'),('luminous','sw','Matendo ya Mwanga'),
  ('sorrowful','sw','Matendo ya Uchungu'),('glorious','sw','Matendo ya Utukufu'),
  ('joyful','en','Joyful Mysteries'),('luminous','en','Luminous Mysteries'),
  ('sorrowful','en','Sorrowful Mysteries'),('glorious','en','Glorious Mysteries');

insert into prayer_categories (id,parent_id,icon,sort) values
  ('sala-za-msingi',null,'hands',1),('sala-za-kila-siku',null,'sun',2),
  ('rozari',null,'rosary',3),('litania',null,'list',4),('novena',null,'calendar',5),
  ('sala-za-watakatifu',null,'halo',6),('sala-za-majira',null,'leaf',7),('sala-mbalimbali',null,'book',8);
insert into prayer_category_translations (category_id,lang,name) values
  ('sala-za-msingi','sw','Sala za Msingi'),('sala-za-kila-siku','sw','Sala za Kila Siku'),
  ('rozari','sw','Rozari Takatifu'),('litania','sw','Litania'),('novena','sw','Novena'),
  ('sala-za-watakatifu','sw','Sala za Watakatifu'),('sala-za-majira','sw','Sala za Majira'),
  ('sala-mbalimbali','sw','Sala Mbalimbali'),
  ('sala-za-msingi','en','Basic Prayers'),('sala-za-kila-siku','en','Daily Prayers'),
  ('rozari','en','Holy Rosary'),('litania','en','Litanies'),('novena','en','Novenas'),
  ('sala-za-watakatifu','en','Prayers to the Saints'),('sala-za-majira','en','Seasonal Prayers'),
  ('sala-mbalimbali','en','Other Prayers');

insert into content_packs (id,kind,lang,calendar_id,is_required,bundled_in_app,description) values
  ('core-sw','core','sw',null,true,true,'Prayers, litanies, rosary, novenas, saints, celebrations, calendar rules (Swahili)'),
  ('lectionary-sw','lectionary','sw',null,true,true,'All lectionary sets and readings (Swahili)'),
  ('calendar-dar-es-salaam','calendar',null,'dar-es-salaam',false,true,'Ordo and Jimbo occasions for Dar es Salaam'),
  ('calendar-bagamoyo','calendar',null,'bagamoyo',false,true,'Ordo and Jimbo occasions for Bagamoyo'),
  ('updates-sw','updates','sw',null,false,false,'Small corrections and announcements since the last full packs');
