#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Normalizza l'export Webflow in un content-set pulito per il sito statico.
Produce data/site/{articoli.json, categorie.json, autori.json, meta.json}."""
import os, json, re

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data")
OUT = os.path.join(DATA, "site")
os.makedirs(OUT, exist_ok=True)

def L(f): return json.load(open(os.path.join(DATA, f), encoding="utf-8"))

schema = L("news_schema.json")
news = L("news_items.json")
cats = L("ref_category.json")["items"]
authors = L("ref_author.json")["items"]
tags_ref = L("ref_tags.json")["items"]

# --- mappa opzione lingua (id -> codice it/de/fr/en) ---
lang_map = {}
for fld in schema.get("fields", []):
    if fld.get("slug") == "article-language":
        for opt in (fld.get("validations") or {}).get("options", []):
            n = (opt.get("name") or "").lower()
            code = ("it" if "ital" in n else "de" if ("deuts" in n or "german" in n or "tedes" in n)
                    else "fr" if ("fran" in n or "french" in n) else "en" if ("engl" in n or "ingl" in n) else None)
            if code: lang_map[opt.get("id")] = code
print("Lingue:", lang_map)

def img(v):
    return v.get("url") if isinstance(v, dict) and v.get("url") else None

# --- categorie: id -> {name, slug, lang} (lingua dedotta dal suffisso slug o dal nome) ---
def cat_lang(slug, name):
    s = (slug or "").lower(); n = (name or "").lower()
    if s.endswith(("-french", "-fr")) or "french" in n or "(fra" in n: return "fr"
    if s.endswith(("-german", "-deutsch")) or "german" in n or "deutsch" in n: return "de"
    if s.endswith(("-english",)) or "english" in n: return "en"
    # italiane e ambigue -> per esclusione; le slug pulite (attualita, eventi, ...) sono IT
    if any(x in s for x in ("evenement","aktuell","kino","veranstalt","unternehmen","motoren","tourismus","musik","actuality","events","gastronomy","business","car-motorcycle","sports","tourism","music","actualite","cinema-french","gastronomie","entreprises","moteurs","tourisme","musique")):
        # gia gestite sopra per lingua; fallback
        return "it"
    return "it"

categorie = []
cat_by_id = {}
for c in cats:
    fd = c.get("fieldData", {})
    lang = cat_lang(fd.get("slug"), fd.get("name"))
    o = {"id": c["id"], "name": fd.get("name"), "slug": fd.get("slug"), "lang": lang}
    cat_by_id[c["id"]] = o
    categorie.append(o)

aut_by_id = {a["id"]: (a.get("fieldData", {}).get("name") or "") for a in authors}

# --- tag: id -> {name, slug} (per pillole tag sull'articolo e pagine-tag) ---
tag_by_id = {}
for t in tags_ref:
    fd = t.get("fieldData", {})
    if fd.get("slug") and fd.get("name"):
        tag_by_id[t["id"]] = {"name": fd["name"], "slug": fd["slug"]}

# --- articoli ---
articoli = []
for it in news:
    if it.get("isDraft") or it.get("isArchived"): continue
    fd = it.get("fieldData", {})
    if not fd.get("slug") or not fd.get("name"): continue
    lang = lang_map.get(fd.get("article-language"))
    cat = cat_by_id.get(fd.get("category"))
    gallery = [img(g) for g in (fd.get("galleria-articolo") or []) if img(g)]
    articoli.append({
        "id": it["id"],
        "slug": fd["slug"],
        "lang": lang or (cat["lang"] if cat else "it"),
        "title": fd.get("name"),
        "subtitle": fd.get("brief-summary"),
        "body": fd.get("article-body"),
        "date": fd.get("data"),
        "category_slug": cat["slug"] if cat else None,
        "category_name": cat["name"] if cat else None,
        "author": aut_by_id.get(fd.get("author")),
        "thumb": img(fd.get("thumbnail-image")),
        "image": img(fd.get("main-image")) or img(fd.get("thumbnail-image")),
        "video": fd.get("video-link") or None,
        "gallery": gallery,
        "featured": bool(fd.get("featured-post")),
        "featured_mobile": bool(fd.get("pubblica-in-prima-pagina-su-mobile")),
        "cinema_cover": img(fd.get("foto-copertina-per-cinema")),
        "tags": [tag_by_id[t] for t in (fd.get("tags") or []) if t in tag_by_id],
    })

# ordina per data desc
def dkey(a): return a.get("date") or ""
articoli.sort(key=dkey, reverse=True)

json.dump(articoli, open(os.path.join(OUT, "articoli.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(categorie, open(os.path.join(OUT, "categorie.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(sorted(set(aut_by_id.values())), open(os.path.join(OUT, "autori.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# --- indice tag: SOLO i tag con abbastanza articoli hanno una pagina-tag ---
# (evita pagine "thin" con un solo articolo, che Google penalizza). Le pillole
# sull'articolo si mostrano comunque tutte; solo quelle con pagina diventano link.
SOGLIA_TAG = 2
_tag_count, _tag_name = {}, {}
for a in articoli:
    for tg in a["tags"]:
        _tag_count[tg["slug"]] = _tag_count.get(tg["slug"], 0) + 1
        _tag_name.setdefault(tg["slug"], tg["name"])
tags_index = [{"slug": s, "name": _tag_name[s], "count": c} for s, c in _tag_count.items() if c >= SOGLIA_TAG]
tags_index.sort(key=lambda x: (-x["count"], x["name"].lower()))
json.dump(tags_index, open(os.path.join(OUT, "tags.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"Tag unici: {len(_tag_count)} | con pagina (>= {SOGLIA_TAG} articoli): {len(tags_index)}")

from collections import Counter
per_lang = Counter(a["lang"] for a in articoli)
per_cat = Counter(a["category_slug"] for a in articoli if a["category_slug"])
meta = {"totale": len(articoli), "per_lingua": dict(per_lang), "top_categorie": per_cat.most_common(12)}
json.dump(meta, open(os.path.join(OUT, "meta.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("Articoli pubblicati:", len(articoli), "| per lingua:", dict(per_lang))
print("Categorie:", len(categorie), "| Autori:", len(set(aut_by_id.values())))
