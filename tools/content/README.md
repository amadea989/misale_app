# Content generators

The three largest JSON files are generated from compact tables in these scripts. Edit the tables here, then regenerate (run from the repo root):

```bash
python3 -I tools/content/build_grc.py      packages/liturgical-calendar/data/general-roman.json
python3 -I tools/content/build_litanies.py content/sw/litanies.json
python3 -I tools/content/build_saints.py   packages/liturgical-calendar/data/general-roman.json content/sw/saints.json
```

| Script | Writes |
|---|---|
| `build_grc.py` | General Roman Calendar: 219 saints and feasts, Swahili and English names |
| `build_litanies.py` | The three litanies (our translations from the public-domain Latin) |
| `build_saints.py` + `saints_a.py`, `saints_b.py` | Saint-of-the-day profiles (52 so far) |

CI regenerates all three and fails if the committed JSON differs, so the tables and the JSON can't drift apart.
