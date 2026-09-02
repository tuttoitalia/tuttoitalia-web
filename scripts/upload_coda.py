#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Carica su Hostpoint la CODA di out/, cioe' i file dopo una certa posizione.

I deploy completi di questo sito superano i 35mila file e si interrompono prima
della fine se girano in background. Questo script riprende dal punto indicato
invece di ricominciare da capo, percorrendo out/ nello stesso ordine.

    python scripts/upload_coda.py 25000        # dal 25000esimo in poi
    python scripts/upload_coda.py 25000 5000   # solo 5000 file da li'
"""
import os, sys, time
from ftplib import FTP_TLS

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "out")
BASE = "tuttoitalia-web"

DA = int(sys.argv[1]) if len(sys.argv) > 1 else 0
QUANTI = int(sys.argv[2]) if len(sys.argv) > 2 else 0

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
    parts = remote_dir.split("/")
    for i in range(1, len(parts) + 1):
        d = "/".join(parts[:i])
        if d in made:
            continue
        try:
            f.mkd(d)
        except Exception:
            pass
        made.add(d)


tutti = []
for dirpath, _, filenames in os.walk(OUT):
    for name in filenames:
        tutti.append(os.path.join(dirpath, name))

coda = tutti[DA:DA + QUANTI] if QUANTI else tutti[DA:]
print(f"Totale out/: {len(tutti)} file. Da caricare adesso: {len(coda)} (dal {DA}).", flush=True)

f = connect()
fatti = saltati = 0
for local in coda:
    rel = os.path.relpath(local, OUT).replace("\\", "/")
    remote = f"{BASE}/{rel}"
    for tentativo in range(4):
        try:
            ensure_dir(f, os.path.dirname(remote))
            with open(local, "rb") as fh:
                f.storbinary(f"STOR {remote}", fh)
            break
        except Exception as e:
            if tentativo == 3:
                print(f"SALTATO {rel}: {e}", flush=True)
                saltati += 1
                break
            time.sleep(2)
            try:
                f.quit()
            except Exception:
                pass
            made.clear()
            f = connect()
    fatti += 1
    if fatti % 500 == 0:
        print(f"  {fatti}/{len(coda)}", flush=True)

try:
    f.quit()
except Exception:
    pass
print(f"Fatto: {fatti} caricati, {saltati} saltati.", flush=True)
