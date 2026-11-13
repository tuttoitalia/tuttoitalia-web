#!/usr/bin/env python3
# Toglie dal server i file elencati in un file di testo (uno per riga, percorsi relativi
# alla cartella remota). Serve al deploy a pacchetto del sottosito eventi: unzip.php
# aggiunge e sovrascrive ma non cancella, l'elenco lo prepara eventi-solo-cambiati.mjs.
# Non fa mai fallire la pubblicazione: un file che non si toglie resta online come prima.
#
# Uso: python3 ftps_elimina.py <cartella_remota> <elenco.txt>
# Env: FTP_SERVER, FTP_USER, FTP_PASSWORD
import os, sys, ssl, time
import ftplib
from ftps_put import ReusedFTP_TLS


def main():
    remote_dir = sys.argv[1].strip("/")
    with open(sys.argv[2], encoding="utf-8") as fh:
        percorsi = [r.strip() for r in fh if r.strip()]
    if not percorsi:
        print("Nessun file da togliere.")
        return

    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE

    # Stessi tentativi di ftps_put.py: Hostpoint a volte rifiuta l'accesso per qualche secondo.
    for tentativo in range(4):
        try:
            ftp = ReusedFTP_TLS(context=ctx)
            ftp.connect(os.environ["FTP_SERVER"], 21, timeout=120)
            ftp.login(os.environ["FTP_USER"], os.environ["FTP_PASSWORD"])
            break
        except ftplib.error_perm as e:
            if tentativo == 3 or not str(e).startswith("530"):
                raise
            time.sleep(20 * (tentativo + 1))
    ftp.prot_p()
    ftp.cwd(remote_dir)

    tolti = assenti = 0
    for p in percorsi:
        if p.startswith("/") or ".." in p.split("/"):
            continue
        try:
            ftp.delete(p)
            tolti += 1
            print("tolto", p)
        except ftplib.error_perm:
            assenti += 1
    # Cartelle rimaste vuote (eventi/<slug>/ senza piu' file): Apache, senza indice, risponde 403
    # e Search Console la segnala come «accesso non autorizzato» (13.11.2026). RMD toglie solo le vuote.
    cartelle = sorted({p.rsplit("/", 1)[0] for p in percorsi if "/" in p and not p.startswith("/") and ".." not in p.split("/")},
                      key=lambda c: -c.count("/"))
    vuote = 0
    for c in cartelle:
        try:
            ftp.rmd(c)
            vuote += 1
        except ftplib.error_perm:
            pass
    ftp.quit()
    print(f"Pulizia: {tolti} file tolti, {assenti} gia' assenti o non eliminabili, {vuote} cartelle vuote tolte.")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"::warning::pulizia dei file vecchi non riuscita: {e}")
