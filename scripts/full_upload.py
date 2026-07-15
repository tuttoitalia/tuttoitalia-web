#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Upload robusto di out/ su Hostpoint via FTPS (riconnette se cade). Sovrascrive."""
import os, sys, time
from ftplib import FTP_TLS

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "out")
BASE = "tuttoitalia-web"

env = {}
for line in open(os.path.join(ROOT, ".ftp"), encoding="utf-8"):
    if "=" in line:
        k, _, v = line.strip().partition("="); env[k] = v

def connect():
    f = FTP_TLS(); f.connect(env["server"], 21, timeout=40)
    f.login(env["user"], env["password"]); f.prot_p()
    f.sendcmd("TYPE I")
    return f

made = set()
def ensure_dir(f, remote_dir):
    # remote_dir es. "tuttoitalia-web/rubrica/eventi"
    parts = remote_dir.split("/")
    cur = ""
    for p in parts:
        cur = p if not cur else cur + "/" + p
        if cur in made:
            continue
        try:
            f.mkd(cur)
        except Exception:
            pass
        made.add(cur)

# raccogli file
files = []
for root, _, fnames in os.walk(OUT):
    for fn in fnames:
        lp = os.path.join(root, fn)
        rel = os.path.relpath(lp, OUT).replace("\\", "/")
        files.append((lp, BASE + "/" + rel))
total = len(files)
print(f"Da caricare: {total} file", flush=True)

f = connect()
done = 0
for lp, rp in files:
    rdir = rp.rsplit("/", 1)[0]
    for attempt in range(4):
        try:
            ensure_dir(f, rdir)
            with open(lp, "rb") as fh:
                f.storbinary(f"STOR {rp}", fh)
            done += 1
            break
        except Exception as e:
            try: f.close()
            except Exception: pass
            time.sleep(2)
            try: f = connect()
            except Exception: time.sleep(5); f = connect()
    if done % 300 == 0:
        print(f"  {done}/{total} …", flush=True)

# cleanup zip + unzip.php
for junk in [BASE + "/site.zip", BASE + "/unzip.php"]:
    try: f.delete(junk); print("rimosso", junk)
    except Exception as e: print("cleanup", junk, e)

print(f"COMPLETATO: {done}/{total} file caricati.", flush=True)
try: f.quit()
except Exception: pass
