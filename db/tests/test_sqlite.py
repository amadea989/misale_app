#!/usr/bin/env python3
"""Device-side test: build content.db + user.db, build two packs as SQLite
files, install them atomically with ATTACH, re-install (update), and check
that a broken pack rolls back. Usage: python3 -I test_sqlite.py <db_dir> <verses.tsv>"""
import sqlite3, sys, os, csv, hashlib, tempfile

DB = sys.argv[1]; TSV = sys.argv[2]
with open(TSV, encoding="utf-8") as _f:
    EXPECTED = sum(1 for _ in _f)   # verses in the test Bible (61 in the fixture, 7,854 for the full NT)
work = tempfile.mkdtemp()
schema = open(os.path.join(DB, "sqlite/content.sql"), encoding="utf-8").read()

def new_db(path, sql):
    c = sqlite3.connect(path); c.executescript(sql); return c

def make_pack(path, pack_id, fill):
    """A pack is a SQLite file with the same tables (subset filled)."""
    if os.path.exists(path): os.remove(path)
    c = new_db(path, schema); fill(c, pack_id); c.commit(); c.close()
    return hashlib.sha256(open(path, "rb").read()).hexdigest()

CANON = ("Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Tob Jdt Esth 1Macc 2Macc "
         "Job Ps Prov Eccl Song Wis Sir Isa Jer Lam Bar Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech "
         "Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas "
         "1Pet 2Pet 1John 2John 3John Jude Rev").split()

def fill_bible(c, pid, edit=None):
    c.executemany("insert into bible_books values (?,?,?,?,?,?,?)",
        [(b, "OT" if i < 46 else "NT", i + 1, "x", 0, 0, pid) for i, b in enumerate(CANON)])
    c.execute("insert into bible_versions values ('sw-nt-placeholder','sw','Agano Jipya','AJ','nt_only',1,null,'placeholder',?)", (pid,))
    with open(TSV, encoding="utf-8") as f:
        rows = [(r[0], r[1], int(r[2]), int(r[3]), r[4], int(r[5]), (edit or (lambda t: t))(r[6]).replace("\\", ""), pid)
                for r in csv.reader(f, delimiter="\t", quoting=csv.QUOTE_NONE)]
    c.executemany("insert into bible_verses(version_id,book_code,chapter,verse,part,sort_key,text,pack_id) values (?,?,?,?,?,?,?,?)", rows)

def fill_core(c, pid):
    c.execute("insert into prayers(id,lang,kind,title,body,pack_id) values ('salamu-maria','sw','prayer','Salamu Maria','Salamu Maria, umejaa neema…',?)", (pid,))
    c.execute("insert into lectionary_sets(id,key,kind,pack_id) values (1,'proper:st-joseph','sanctoral',?)", (pid,))
    c.execute("insert into readings(id,lang,set_id,position,bible_ref,display_ref,pack_id) values (1,'sw',1,'gospel','Matt.1.16,18-21,24a','Mt 1:16, 18-21, 24a',?)", (pid,))
    c.executemany("insert into reading_ranges(reading_id,seq,book_code,chapter_from,verse_from,chapter_to,verse_to,pack_id) values (1,?, 'Matt',1,?,1,?,?)",
                  [(1,16,16,pid),(2,18,21,pid),(3,24,24,pid)])

TABLES = None
def install(main, pack_path, pack_id, kind, version, sha):
    """Atomic install: delete this pack's rows, copy from the attached file."""
    global TABLES
    TABLES = TABLES or [r[0] for r in main.execute(
        "select name from sqlite_master where type='table' and sql like '%pack_id%' and name not like '%fts%'")]
    main.execute("attach database ? as pk", (pack_path,))
    try:
        main.execute("begin")
        for t in TABLES:
            cols = [r[1] for r in main.execute(f"pragma main.table_info({t})")]
            if t == "bible_verses":          # local rowid: two Bible packs must not collide
                cols.remove("id")
            main.execute(f"delete from main.{t} where pack_id = ?", (pack_id,))
            main.execute(f"insert into main.{t}({','.join(cols)}) select {','.join(cols)} from pk.{t} where pack_id = ?", (pack_id,))
        main.execute("insert or replace into installed_packs values (?,?,?,1,?,datetime('now'))", (pack_id, kind, version, sha))
        main.execute("commit")
    except Exception:
        main.execute("rollback"); raise
    finally:
        main.execute("detach database pk")

main = new_db(os.path.join(work, "content.db"), schema)
main.isolation_level = None
user = new_db(os.path.join(work, "user.db"), open(os.path.join(DB, "sqlite/user.sql"), encoding="utf-8").read())

p1 = os.path.join(work, "bible.sqlite"); sha = make_pack(p1, "bible-sw-nt-placeholder", fill_bible)
install(main, p1, "bible-sw-nt-placeholder", "bible", 1, sha)
p2 = os.path.join(work, "core.sqlite"); sha2 = make_pack(p2, "core-sw", fill_core)
install(main, p2, "core-sw", "core", 1, sha2)

def check(label, got, ok):
    print(("PASS " if ok else "FAIL ") + label + ": " + str(got)[:110]); assert ok

n = main.execute("select count(*) from bible_verses").fetchone()[0]
check("verses installed", n, n == EXPECTED)
hit = main.execute("select v.book_code||' '||v.chapter||':'||v.verse from bible_fts f join bible_verses v on v.id=f.rowid where bible_fts match 'mwana daudi' order by v.sort_key limit 1").fetchone()
check("FTS search 'mwana daudi'", hit, hit is not None)
body = main.execute("select body from v_reading_text where key='proper:st-joseph'").fetchone()[0]
check("reading text from Bible", body, body.startswith("Yakobo alimzaa Yosefu"))

# Update: v2 of the Bible pack replaces v1 rows (and the FTS index follows)
sha = make_pack(p1, "bible-sw-nt-placeholder", lambda c, p: fill_bible(c, p, edit=lambda t: t.replace("Yesu", "YESU")))
install(main, p1, "bible-sw-nt-placeholder", "bible", 2, sha)
n2 = main.execute("select count(*) from bible_verses").fetchone()[0]
v = main.execute("select version from installed_packs where pack_id='bible-sw-nt-placeholder'").fetchone()[0]
fts = main.execute("select count(*) from bible_fts where bible_fts match 'YESU'").fetchone()[0]
check("update replaced rows, no duplicates", (n2, v, fts), n2 == EXPECTED and v == 2 and fts > 0)

# Broken pack: must roll back and leave v2 intact
bad = os.path.join(work, "bad.sqlite"); c = sqlite3.connect(bad); c.execute("create table bible_books(x)"); c.close()
try:
    install(main, bad, "bible-sw-nt-placeholder", "bible", 3, "x"); ok = False
except Exception as e:
    ok = True
n3 = main.execute("select count(*) from bible_verses").fetchone()[0]
v3 = main.execute("select version from installed_packs where pack_id='bible-sw-nt-placeholder'").fetchone()[0]
check("broken pack rolled back", (n3, v3), ok and n3 == EXPECTED and v3 == 2)

user.execute("insert into bookmarks(id,kind,target_type,target_key,created_at,updated_at) values ('u1','bookmark','verse','sw-nt-placeholder:John.3.16',datetime('now'),datetime('now'))")
check("user.db separate", user.execute("select count(*) from bookmarks").fetchone()[0], True)
print("sizes KB: content.db", os.path.getsize(os.path.join(work, "content.db")) // 1024,
      "bible pack", os.path.getsize(p1) // 1024)
