#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fase B del rehost media: carica media-staging/articoli/*  ->  media.tuttoitalia.ch/articoli/
su Hostpoint via FTPS. Ripartibile: salta i file gia' presenti con la stessa dimensione.
Riconnette se la connessione cade.
  python scripts/ftps-upload-media.py
"""
import os, sys, ftplib, time

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
STAGE = os.path.join(ROOT, "media-staging", "articoli")
REMOTE = "media.tuttoitalia.ch/articoli"

env = {}
for line in open(os.path.join(ROOT, ".ftp"), encoding="utf-8"):
    line = line.strip()
    if "=" in line and not line.startswith("#"):
        k, _, v = line.partition("="); env[k.strip()] = v.strip()

def connect():
    f = ftplib.FTP_TLS(); f.connect(env["server"], 21, timeout=60)
    f.login(env["user"], env["password"]); f.prot_p()
    # assicura le cartelle remote
    for part in REMOTE.split("/"):
        try: f.cwd(part)
        except ftplib.error_perm: f.mkd(part); f.cwd(part)
    f.cwd("/")
    return f

def remote_size(f, rp):
    try: return f.size(rp)
    except Exception: return None

files = sorted(os.listdir(STAGE))
print(f"File in staging: {len(files)}")
f = connect()
up = skip = err = 0
for i, name in enumerate(files):
    lp = os.path.join(STAGE, name)
    rp = f"{REMOTE}/{name}"
    lsize = os.path.getsize(lp)
    try:
        if remote_size(f, rp) == lsize:
            skip += 1; continue
        with open(lp, "rb") as fh:
            f.storbinary(f"STOR {rp}", fh)
        up += 1
    except (ftplib.error_temp, ftplib.error_proto, OSError, EOFError) as e:
        err += 1
        print(f"  ! riconnetto dopo {name}: {e}")
        try: f.quit()
        except Exception: pass
        time.sleep(2); f = connect()
        try:
            with open(lp, "rb") as fh: f.storbinary(f"STOR {rp}", fh)
            up += 1; err -= 1
        except Exception as e2:
            print(f"  x fallito 2 volte {name}: {e2}")
    if (up + skip) % 200 == 0:
        print(f"  …{up+skip}/{len(files)} (caricati {up}, saltati {skip})")
try: f.quit()
except Exception: pass
print(f"FATTO — caricati {up}, gia' presenti {skip}, errori {err}")
