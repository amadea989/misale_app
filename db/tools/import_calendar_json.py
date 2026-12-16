#!/usr/bin/env python3
"""Turn packages/liturgical-calendar/data/<scope>.json into SQL for the server schema.
Usage: python3 -I import_calendar_json.py <data_dir> > calendar.sql
Precedence follows the Table of Liturgical Days (General Norms, no. 59) for the
default case; the engine refines it per date."""
import json, sys, os

PREC = {("solemnity", False): 3, ("solemnity", True): 3, ("feast", True): 5, ("feast", False): 7,
        ("memorial", False): 10, ("optional_memorial", False): 12}
q = lambda v: "null" if v is None else "'" + str(v).replace("'", "''") + "'"
d = sys.argv[1]
print("set search_path = misale, public;")
seen = set()
for scope in ["general-roman", "tz", "dar-es-salaam", "bagamoyo"]:
    data = json.load(open(os.path.join(d, scope + ".json"), encoding="utf-8"))
    cal = data["scope"]
    for e in data.get("entries", []):
        lord = bool(e.get("lord"))
        cat = "lord" if lord else "saint"
        ver = "official" if e.get("confirmed") else "traditional_verify"
        alt = (e.get("altColors") or [None])[0]
        if e["id"] not in seen:
            seen.add(e["id"])
            print(f"insert into celebrations (id,rank,precedence,color,color_alt,category,is_moveable,status,verification) values "
                  f"({q(e['id'])},{q(e['rank'])},{PREC.get((e['rank'], lord), 12)},{q(e['color'])},{q(alt)},{q(cat)},"
                  f"{'true' if e['date'] and not e['date'][:2].isdigit() else 'false'},'in_review',{q(ver)});")
            for lang, title in e["name"].items():
                print(f"insert into celebration_translations (celebration_id,lang,title,status) values ({q(e['id'])},{q(lang)},{q(title)},'in_review');")
        print(f"insert into calendar_entries (calendar_id,celebration_id,date_rule,only_in,notes,status,verification) values "
              f"({q(cal)},{q(e['id'])},{q(e['date'])},{q(e.get('onlyIn'))},{q(e.get('note'))},'in_review',{q(ver)});")
    for o in data.get("overrides", []):
        print(f"insert into calendar_entries (calendar_id,celebration_id,date_rule,rank_override,notes,status,verification) values "
              f"({q(cal)},{q(o['id'])},null,{q(o.get('rank'))},{q(o.get('note'))},'in_review','traditional_verify');")
    s = data.get("settings")
    if s:
        print(f"update calendars set epiphany_on_sunday={str(s['epiphanyOnSunday']).lower()}, "
              f"ascension_on_sunday={str(s['ascensionOnSunday']).lower()}, "
              f"corpus_christi_on_sunday={str(s['corpusChristiOnSunday']).lower()} where id={q(cal)};")
