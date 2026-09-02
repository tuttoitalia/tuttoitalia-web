#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Carica su Hostpoint via FTPS una sola sottocartella di out/, invece di tutto.

Serve quando un deploy completo si interrompe e resta indietro solo una parte
(tipicamente out/_next, che porta il codice: senza quella il sito serve l'HTML
nuovo ma il JavaScript vecchio).

    python scripts/upload_sottocartella.py _next
    python scripts/upload_sottocartella.py            # equivale a tutto out/
"""
import os, sys, time
from ftplib import FTP_TLS

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "out")
BASE = "tuttoitalia-web"

SOTTO = sys.argv[1] if len(sys.argv) > 1 else ""
LOCALE = os.path.join(OUT, SOTTO) if SOTTO else OUT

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


files = []
for dirpath, _, filenames in os.walk(LOCALE):
    for name in filenames:
        files.append(os.path.join(dirpath, name))

print(f"Da caricare: {len(files)} file da out/{SOTTO}", flush=True)

f = connect()
fatti = 0
for local in files:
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
                break
            time.sleep(2)
            try:
                f.quit()
            except Exception:
                pass
            made.clear()
            f = connect()
    fatti += 1
    if fatti % 50 == 0:
        print(f"  {fatti}/{len(files)}", flush=True)

try:
    f.quit()
except Exception:
    pass
print(f"Fatto: {fatti} file caricati.", flush=True)
