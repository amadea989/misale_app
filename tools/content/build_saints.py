import json, sys, importlib.util, pathlib
here = pathlib.Path(__file__).parent
def load(name):
    spec = importlib.util.spec_from_file_location(name, here / f"{name}.py"); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m.S
grc = {e["id"]: e for e in json.load(open(sys.argv[1]))["entries"]}
out = []
for (id_, years, patron, short, bio, prayer) in load("saints_a") + load("saints_b"):
    assert id_ in grc, id_
    e = grc[id_]
    out.append({"id": id_, "celebrationId": id_, "name": e["name"]["sw"], "nameEn": e["name"]["en"], "date": e["date"],
                "years": years or None, "patronage": patron or None, "shortBio": short, "biography": bio,
                "prayer": {"title": "Sala", "body": prayer, "verification": "placeholder",
                           "note": "Our own prayer, modelled on the Missal collect. Replace with the TEC Missal collect (Sala ya Mwanzo) for this day."},
                "verification": "placeholder"})
out.sort(key=lambda s: s["date"])
doc = {"lang": "sw",
       "about": "Saint of the day: short history and a prayer. Biographies are our own Swahili text from well-known historical facts (no copied text). verification 'placeholder' = needs review by a priest/editor named by the Jimbo. Keyed by celebration id (same ids as liturgical-calendar/data/general-roman.json). Coverage: the most important saints of the year plus all of December and the Christmas octave; the other saints in the calendar still need profiles (see README).",
       "saints": out}
json.dump(doc, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
print(len(out), "saint profiles")
