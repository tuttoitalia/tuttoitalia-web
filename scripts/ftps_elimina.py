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
    ftp.quit()
    print(f"Pulizia: {tolti} file tolti, {assenti} gia' assenti o non eliminabili.")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"::warning::pulizia dei file vecchi non riuscita: {e}")
