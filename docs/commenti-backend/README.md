# Backend commenti + membri del sito (my.tuttoitalia.ch)

Il front-end è già sul sito (`components/Commenti.tsx`, `components/MeinungConta.tsx`).
Finché questi endpoint non sono online, la sezione commenti mostra solo lo
spunto/invito editoriale (nessun form rotto). Appena gli endpoint rispondono,
si accende da sola.

Auth **autonoma**: tabella propria `commenti_utenti`, password con scrypt nativo
di Node, token firmato HMAC. NON tocca `auth.users` / `profiles` / `clienti` /
`membri` del gestionale.

## Passi per andare live

1. **DDL** (la lancia Cirano nell'SQL Editor di Supabase): esegui tutto
   [`migration.sql`](migration.sql). Crea `commenti_utenti`, `commenti`,
   `commenti_spunti`, `reazioni_articolo` + due funzioni di incremento atomico,
   tutte con RLS chiusa (solo service_role).

2. **File nel repo `tuttoitalia-platform`** (sono file NUOVI, additivi):
   - `lib-commenti.ts`   → `src/lib/commenti.ts`
   - `auth.route.ts`     → `src/app/api/pubblico/auth/route.ts`
   - `commenti.route.ts` → `src/app/api/pubblico/commenti/route.ts`
   - `reazioni.route.ts` → `src/app/api/pubblico/reazioni/route.ts`

3. **Env** su my.tuttoitalia.ch (Vercel → Environment Variables): aggiungi
   `COMMENTI_JWT_SECRET` con una stringa casuale lunga (32+ caratteri). Usa le
   già presenti `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`
   (via `createAdminClient()`), nessun'altra chiave nuova.

4. **Deploy** del platform (push → Vercel). Fatto: la sezione commenti sul sito
   diventa attiva.

## Contratto API (già atteso dal sito)

- `POST /api/pubblico/auth` `{action:'login'|'register', email, password, nome?}`
  → `{ token, nome }` (401 credenziali errate, 409 email già usata).
- `GET  /api/pubblico/commenti?articolo=<slug>` → `{ spunto, commenti[] }`.
- `POST /api/pubblico/commenti` (Bearer) `{articolo, testo, parent_id?}` → commento.
- `POST /api/pubblico/commenti?action=reazione&id=&voto=su|giu` → pollice commento.
- `GET  /api/pubblico/reazioni?articolo=<slug>` → `{ su, giu }`.
- `POST /api/pubblico/reazioni?articolo=&voto=su|giu` → pollice articolo.

CORS: allowlist origine (www/anteprima/localhost), come `api/pubblico/form`.

## Gestione redazionale (nell'attesa di una UI nel gestionale)

**Spunto della redazione** per un articolo (compare in cima ai commenti):
```sql
insert into public.commenti_spunti (articolo, testo) values
  ('slug-articolo', 'La domanda che apre la discussione…')
on conflict (articolo) do update set testo = excluded.testo, updated_at = now();
```

**Post della Redazione** dentro la discussione (badge, non un finto lettore):
```sql
insert into public.commenti (articolo, nome, testo, redazione, approvato)
values ('slug-articolo', 'Redazione Tuttoitalia', 'Il nostro punto…', true, true);
```

**Moderazione**: nascondere un commento → `update public.commenti set approvato=false where id='…';`
Bloccare un utente → `update public.commenti_utenti set bloccato=true where email='…';`

Prossimo passo (facoltativo): una scheda `/admin/commenti` nel gestionale per
approvare/nascondere e scrivere spunti senza SQL.
