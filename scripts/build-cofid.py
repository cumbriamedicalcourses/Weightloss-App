"""Builds lib/data/cofid-foods.json from CoFID 2021 (sheet 1.3 Proximates).
Run: python3 scripts/build-cofid.py McCance_Widdowsons_CoFID_2021.xlsx lib/data/cofid-foods.json
"""
import json, sys, openpyxl
src, out = sys.argv[1], sys.argv[2]
wb = openpyxl.load_workbook(src, read_only=True)
rows = list(wb['1.3 Proximates'].iter_rows(values_only=True))[3:]
def num(v):
    if v is None or v == 'N': return None
    if v == 'Tr': return 0
    try: return round(float(v), 1)
    except: return None
foods, skipped = [], 0
for r in rows:
    code, name, group = r[0], r[1], r[3]
    kcal = num(r[12])
    if not code or not name or kcal is None: skipped += 1; continue
    # [code, name, kcal, protein, carbs, fat, group]; group Q (alcoholic drinks) is per 100 ml.
    f = [code, name.strip(), round(kcal), num(r[9]), num(r[11]), num(r[10]), str(group or '')]
    foods.append(f)
json.dump(foods, open(out, 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(foods), 'foods,', skipped, 'skipped', file=sys.stderr)
