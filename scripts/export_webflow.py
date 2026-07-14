#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Esporta TUTTO il contenuto CMS da Webflow (tuttoitalia.ch) in JSON locale:
- Collezione News (tutti gli articoli, tutti i campi)
- Collezioni referenziate: Autori, Categorie, Tags (ricavate dallo schema dei campi Reference)

Legge WEBFLOW_TOKEN e WEBFLOW_COLLECTION_NEWS da D:\\Upload articoli\\.env
Salva in ../data/*.json
"""
import os, sys, json, time
import requests

ENV = r"D:\Upload articoli\.env"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
API = "https://api.webflow.com/v2"

def load_env(p):
    d = {}
    with open(p, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, _, v = line.partition("=")
                d[k.strip()] = v.strip().strip('"').strip("'")
    return d

env = load_env(ENV)
TOKEN = env.get("WEBFLOW_TOKEN")
NEWS = env.get("WEBFLOW_COLLECTION_NEWS")
if not TOKEN or not NEWS:
    sys.exit("WEBFLOW_TOKEN / WEBFLOW_COLLECTION_NEWS mancanti")
H = {"Authorization": f"Bearer {TOKEN}", "accept": "application/json"}

def get(url, **params):
    for attempt in range(5):
        r = requests.get(url, headers=H, params=params or None)
        if r.status_code == 429:
            time.sleep(2 + attempt); continue
        r.raise_for_status()
        return r.json()
    r.raise_for_status()

def all_items(cid):
    items, offset = [], 0
    while True:
        j = get(f"{API}/collections/{cid}/items", limit=100, offset=offset)
        batch = j.get("items", [])
        items += batch
        total = j.get("pagination", {}).get("total", len(items))
        offset += len(batch)
        if not batch or offset >= total:
            break
    return items

def dump(name, obj):
    path = os.path.join(OUT, name)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
    print(f"  salvato {name}  ({len(obj) if isinstance(obj,list) else 'ok'})")

# 1) Schema News → collezioni referenziate
schema = get(f"{API}/collections/{NEWS}")
dump("news_schema.json", schema)
refs = {}
for fld in schema.get("fields", []):
    t = fld.get("type")
    if t in ("Reference", "MultiReference"):
        rc = (fld.get("validations") or {}).get("collectionId")
        if rc:
            refs[fld.get("slug")] = rc
print("Reference fields → collezioni:", refs)

# 2) News items
print("Scarico News…")
news = all_items(NEWS)
dump("news_items.json", news)

# 3) Collezioni referenziate (dedup per id)
seen = set()
for slug, cid in refs.items():
    if cid in seen:
        continue
    seen.add(cid)
    try:
        sc = get(f"{API}/collections/{cid}")
        nm = sc.get("displayName", slug)
        print(f"Scarico collezione ref '{nm}' ({slug}) …")
        items = all_items(cid)
        dump(f"ref_{slug}.json", {"collectionId": cid, "displayName": nm, "items": items})
    except Exception as e:
        print(f"  ! errore su {slug}: {e}")

print("FATTO. Articoli:", len(news))
PY_END = True
