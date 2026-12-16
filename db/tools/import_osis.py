#!/usr/bin/env python3
"""Import an OSIS XML Bible into Misale's bible_verses layout.

Usage:  python3 -I import_osis.py <osis.xml> <version_id> <out.tsv>
Writes a TSV ready for Postgres:
  \\copy misale.bible_verses(version_id,book_code,chapter,verse,part,sort_key,text) from 'out.tsv'
Book codes are OSIS, so TEC's file (once converted to OSIS or USFM->OSIS)
goes through the same path. Verse ids like 'Esth.1.1a' keep the 'a' as part.
"""
import re, sys, csv
import xml.etree.ElementTree as ET

CANON = ("Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Tob Jdt Esth "
         "1Macc 2Macc Job Ps Prov Eccl Song Wis Sir Isa Jer Lam Bar Ezek Dan Hos Joel Amos Obad Jonah "
         "Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess "
         "2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev").split()
ORDER = {c: i + 1 for i, c in enumerate(CANON)}
VID = re.compile(r"^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)([a-z]?)$")

def main(src, version_id, out):
    n = 0; skipped = []
    with open(out, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, delimiter="\t", quoting=csv.QUOTE_NONE, escapechar="\\", lineterminator="\n")
        for _, el in ET.iterparse(src, events=("end",)):
            if not el.tag.endswith("}verse") and el.tag != "verse":
                continue
            m = VID.match(el.get("osisID", ""))
            if not m or m.group(1) not in ORDER:
                skipped.append(el.get("osisID")); el.clear(); continue
            book, ch, vs, part = m.group(1), int(m.group(2)), int(m.group(3)), m.group(4)
            text = " ".join("".join(el.itertext()).split())
            if text:
                w.writerow([version_id, book, ch, vs, part, ORDER[book] * 1_000_000 + ch * 1000 + vs, text])
                n += 1
            el.clear()
    print(f"verses={n} skipped={len(skipped)} {skipped[:5]}")

if __name__ == "__main__":
    main(*sys.argv[1:4])
