#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Carica su Hostpoint via FTPS un ELENCO preciso di file/cartelle di out/.

Serve dopo una sincronizzazione di contenuti, quando si sa esattamente quali
pagine sono cambiate e non ha senso rimettere in coda 35mila file. Accetta
percorsi relativi a out/: un file viene caricato, una cartella viene caricata
ricorsivamente. Sovrascrive sempre.

    python scripts/upload_elenco.py index.html de fr en rubrica
    python scripts/upload_elenco.py --da elenco.txt      # un percorso per riga
"""
import os, sys, time
from ftplib import FTP_TLS, error_perm

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "out")
BASE = "tuttoitalia-web"

voci = []
argv = sys.argv[1:]
i = 0
while i < len(argv):
    if argv[i] == "--da":
        i += 1
        with open(argv[i], encoding="utf-8") as fh:
            voci += [r.strip() for r in fh if r.strip()]
    else:
        voci.append(argv[i])
    i += 1
if not voci:
    print(__doc__); sys.exit(1)

env = {}
for line in open(os.path.join(ROOT, ".ftp"), encoding="utf-8"):
    if "=" in line:
        k, _, v = line.strip().partition("="); env[k] = v


def connect():
    f = FTP_TLS(); f.connect(env["server"], 21, timeout=40)
    f.login(env["user"], env["password"]); f.prot_p()
    f.sendcmd("TYPE I")
    return f


ftp = connect()
made = set()


def ensure_dir(remote_dir):
    parts, cur = remote_dir.split("/"), ""
    for p in parts:
        cur = p if not cur else cur + "/" + p
        if cur in made:
            continue
        try:
            ftp.mkd(cur)
        except error_perm:
            pass
        made.add(cur)


def carica(locale, remoto):
    global ftp
    for tentativo in range(4):
        try:
            with open(locale, "rb") as fh:
                ftp.storbinary("STOR " + remoto, fh, blocksize=32768)
            return True
        except Exception as e:
            print("   ! %s (%s), riconnetto" % (os.path.basename(locale), e))
            try:
                ftp.close()
            except Exception:
                pass
            time.sleep(2 + tentativo * 3)
            try:
                ftp = connect()
            except Exception:
                time.sleep(10)
                try:
                    ftp = connect()
                except Exception:
                    pass
    return False


def uno(rel):
    """rel = percorso dentro out/. File singolo o cartella (ricorsiva)."""
    locale = os.path.join(OUT, rel.replace("/", os.sep))
    if os.path.isfile(locale):
        remote_dir = BASE + "/" + os.path.dirname(rel) if os.path.dirname(rel) else BASE
        ensure_dir(remote_dir)
        ok = carica(locale, remote_dir + "/" + os.path.basename(rel))
        print(("  ok  " if ok else "  X   ") + rel)
        return 1, 0 if ok else 1
    if not os.path.isdir(locale):
        print("  ?   manca in out/: " + rel)
        return 0, 1
    n = e = 0
    for dirpath, dirnames, filenames in os.walk(locale):
        dirnames.sort(); filenames.sort()
        sub = os.path.relpath(dirpath, OUT).replace("\\", "/")
        remote_dir = BASE if sub == "." else BASE + "/" + sub
        if filenames:
            ensure_dir(remote_dir)
        for nome in filenames:
            if carica(os.path.join(dirpath, nome), remote_dir + "/" + nome):
                n += 1
            else:
                e += 1
                print("   X NON caricato: " + remote_dir + "/" + nome)
    print("  ok  %s (%d file%s)" % (rel, n, ", %d falliti" % e if e else ""))
    return n, e


t0 = time.time()
tot = err = 0
for rel in voci:
    a, b = uno(rel)
    tot += a; err += b
print("\nCaricati %d file, falliti %d, in %.1f min" % (tot, err, (time.time() - t0) / 60))
try:
    ftp.quit()
except Exception:
    pass
