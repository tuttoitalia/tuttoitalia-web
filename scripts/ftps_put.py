#!/usr/bin/env python3
# Carica pochi file su Hostpoint via FTPS in una cartella remota.
# Hostpoint richiede il RIUSO della sessione TLS sul canale dati, altrimenti il
# trasferimento si appende: l'azione FTP standard non lo fa (per questo il deploy
# dei ~4000 file del sito restava bloccato). Qui carichiamo UN solo pacchetto zip
# (+ unzip.php) che poi viene estratto server-side.
#
# Uso: python3 ftps_put.py <cartella_remota> <file1> [file2 ...]
# Env: FTP_SERVER, FTP_USER, FTP_PASSWORD
import time
import os, sys, ssl
import ftplib
from ftplib import FTP, FTP_TLS


class ReusedFTP_TLS(FTP_TLS):
    def ntransfercmd(self, cmd, rest=None):
        conn, size = FTP.ntransfercmd(self, cmd, rest)
        if self._prot_p:
            conn = self.context.wrap_socket(
                conn, server_hostname=self.host, session=self.sock.session)
        return conn, size


def main():
    if len(sys.argv) < 3:
        print("Uso: ftps_put.py <cartella_remota> <file...>", file=sys.stderr)
        sys.exit(2)
    remote_dir = sys.argv[1].strip("/")
    files = sys.argv[2:]

    host = os.environ["FTP_SERVER"]
    user = os.environ["FTP_USER"]
    pwd = os.environ["FTP_PASSWORD"]

    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE

    # Hostpoint a volte rifiuta l'accesso per qualche secondo ("530 Login authentication
    # failed") anche con le credenziali giuste: due pubblicazioni fallite cosi' il 02.10.2026.
    # Si riprova con pause crescenti prima di arrendersi.
    # Stessa cosa per i guasti di rete ("Network is unreachable", timeout): il 14.10.2026
    # un rebuild e' fallito al primo tentativo di connessione senza riprovare.
    # Il 28.10.2026 il rifiuto e' durato piu' di 2 minuti (pubblicazione veloce caricata mentre
    # una ricostruzione completa caricava il suo pacchetto): ora 8 tentativi, circa 10 minuti.
    PAUSE = [20, 40, 60, 90, 120, 120, 150]
    for tentativo in range(len(PAUSE) + 1):
        try:
            ftp = ReusedFTP_TLS(context=ctx)
            ftp.connect(host, 21, timeout=60)
            ftp.login(user, pwd)
            break
        except (ftplib.error_perm, OSError) as e:
            rete = not isinstance(e, ftplib.error_perm)
            if tentativo == len(PAUSE) or not (rete or str(e).startswith("530")):
                raise
            attesa = PAUSE[tentativo]
            motivo = "Connessione FTP non riuscita" if rete else "Accesso FTP rifiutato"
            print(f"{motivo} ({e}), riprovo tra {attesa} s", flush=True)
            try:
                ftp.close()
            except Exception:
                pass
            time.sleep(attesa)
    ftp.prot_p()
    print("Connesso a", host)

    for part in remote_dir.split("/"):
        if not part:
            continue
        try:
            ftp.cwd(part)
        except Exception:
            ftp.mkd(part)
            ftp.cwd(part)

    for f in files:
        name = os.path.basename(f)
        size = os.path.getsize(f)
        with open(f, "rb") as fh:
            ftp.storbinary("STOR " + name, fh, blocksize=1024 * 1024)
        print(f"caricato {name} ({size} byte)")

    ftp.quit()
    print("Upload completato.")


if __name__ == "__main__":
    main()
