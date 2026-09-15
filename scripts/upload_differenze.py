#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Deploy INCREMENTALE di out/ su Hostpoint via FTPS: carica solo cio' che e' cambiato.

Un deploy completo di questo sito sono oltre 35mila file e dura ore. Dopo una
semplice sincronizzazione di contenuti (scripts/sync_nuovo_sito.mjs) cambiano
poche centinaia di file: questo script li individua confrontando la DIMENSIONE
del file remoto con quella locale, una MLSD per cartella invece di uno stat per
file, e carica soltanto i diversi o i mancanti.

    python scripts/upload_differenze.py            # tutto out/
    python scripts/upload_differenze.py news       # solo out/news
    python scripts/upload_differenze.py --dry      # elenca senza caricare

Limite noto: due file di dimensione identica ma contenuto diverso non vengono
visti. Per un deploy di codice (out/_next) usa full_upload.py o
upload_sottocartella.py, che sovrascrivono sempre.
"""
import os, sys, time
from ftplib import FTP_TLS, error_perm

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "out")
BASE = "tuttoitalia-web"

args = [a for a in sys.argv[1:] if not a.startswith("--")]
DRY = "--dry" in sys.argv
SOTTO = args[0] if args else ""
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


ftp = connect()
made = set()


def riconnetti(attesa=2):
    """Rifa' la sessione FTPS dopo una caduta. Le cartelle gia' create restano create."""
    global ftp
    try:
        ftp.close()
    except Exception:
        pass
    for tentativo in range(5):
        time.sleep(attesa + tentativo * 3)
        try:
            ftp = connect()
            return True
        except Exception as e:
            print("   ! riconnessione fallita (%s)" % e)
    return False


def ensure_dir(remote_dir):
    """Crea la cartella remota e tutte le intermedie, ricordando quelle gia' fatte.

    Il server chiude la connessione ogni tanto durante una sessione lunga: qui va
    gestito come nell'upload, altrimenti un MKD sfortunato fa morire tutto il deploy.
    """
    global ftp
    parts, cur = remote_dir.split("/"), ""
    for p in parts:
        cur = p if not cur else cur + "/" + p
        if cur in made:
            continue
        for tentativo in range(3):
            try:
                ftp.mkd(cur)
                break
            except error_perm:
                break  # esiste gia'
            except Exception as e:
                print("   ! mkd %s (%s), riconnetto" % (cur, e))
                if not riconnetti():
                    break
        made.add(cur)


def elenco_remoto(remote_dir):
    """{nome_file: dimensione} della cartella remota. {} se la cartella non c'e'."""
    global ftp
    for tentativo in range(3):
        out = {}
        try:
            for nome, fatti in ftp.mlsd(remote_dir, facts=["type", "size"]):
                if fatti.get("type") == "file":
                    out[nome] = int(fatti.get("size", -1))
            return out
        except error_perm:
            return {}      # cartella inesistente: tutto da caricare
        except Exception as e:
            # connessione caduta (sessioni lunghe) o MLSD non disponibile
            print("   ! elenco %s (%s), riconnetto" % (remote_dir, e))
            if not riconnetti():
                return {}
    return {}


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


t0 = time.time()
tot = uguali = caricati = falliti = 0
cartelle = 0

for dirpath, dirnames, filenames in os.walk(LOCALE):
    dirnames.sort(); filenames.sort()
    rel = os.path.relpath(dirpath, OUT).replace("\\", "/")
    remote_dir = BASE if rel == "." else BASE + "/" + rel
    if not filenames:
        continue
    cartelle += 1
    remoti = elenco_remoto(remote_dir)
    da_fare = []
    for nome in filenames:
        tot += 1
        locale = os.path.join(dirpath, nome)
        if remoti.get(nome, -1) == os.path.getsize(locale):
            uguali += 1
        else:
            da_fare.append(nome)
    if not da_fare:
        continue
    print("[%s] %d da caricare" % (remote_dir, len(da_fare)))
    if DRY:
        for nome in da_fare:
            print("   - " + nome)
        continue
    if not remoti:
        ensure_dir(remote_dir)
    for nome in da_fare:
        if carica(os.path.join(dirpath, nome), remote_dir + "/" + nome):
            caricati += 1
        else:
            falliti += 1
            print("   X NON caricato: " + remote_dir + "/" + nome)

print("\nCartelle viste %d | file %d | gia' uguali %d | caricati %d | falliti %d | %.1f min"
      % (cartelle, tot, uguali, caricati, falliti, (time.time() - t0) / 60))
try:
    ftp.quit()
except Exception:
    pass
