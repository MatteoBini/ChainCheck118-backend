# ChainCheck118 – backend

Certificazione su blockchain delle checklist dei mezzi di soccorso 118.
Progetto d'esame del corso di **Tecnologie Internet** (Università di Parma, prof. Michele Tomaiuolo).

**Stack:** Node 22 + TypeScript, Express, Prisma/PostgreSQL, Socket.IO, ethers + contratto
Solidity `ChainCheckRegistry` su nodo Hardhat. Frontend in `ChainCheck118-frontend`.

Ogni checklist (`TURN_CHECK`) o ispezione (`INSPECTION`) confermata viene serializzata in JSON
canonico, se ne calcola lo SHA-256 e l'hash viene scritto on-chain con `writeRecord`.

## Avvio (sviluppo)
```sh
docker compose -f docker-compose.dev.yml up --build -d    # API → http://localhost:3000
```
Lo stack parte da solo: la chain deploya il contratto, l'API applica le migrazioni, esegue il
seed e si riavvia a ogni modifica in `src/`. Debugger sulla porta 9229 (VS Code: "Attach to API (Docker)").

| Utente (seed) | Ruolo | Password |
| --- | --- | --- |
| `soccorritore` | SOCCORRITORE | `password123` |
| `ispettore` | ISPETTORE | `password123` |
| `operatore` | OPERATORE | `password123` |

Comandi utili (prefisso `docker compose -f docker-compose.dev.yml`):
- `exec api npm test` / `exec api npm run test:integration`: test unitari e di integrazione realtime
- `exec api npx prisma migrate dev --name <nome>`: nuova migrazione
- `--profile tools up -d studio`: Prisma Studio su http://localhost:5555
- `restart chain`: rideploy dopo modifiche ai contratti (la chain è in memoria e riparte da zero)
- `down -v`: reset del database

## Produzione
```sh
docker compose up --build -d                    # richiede JWT_SECRET nel .env
docker compose run --rm migrate npm run seed    # facoltativo
```

## API
Tutte le rotte tranne `/health` e `POST /auth/login` richiedono `Authorization: Bearer <jwt>`.

| Rotta | Descrizione |
| --- | --- |
| `POST /auth/login`, `GET /auth/me` | login (JWT) e utente corrente |
| `GET/POST /checklists` | storico e certificazione delle checklist di turno |
| `GET /inspections/pending`, `POST /inspections` | ispezioni da fare e loro certificazione |
| `GET/POST/PATCH /vehicles`, `/users` | anagrafiche mezzi e personale |
| `GET /recents`, `GET /reports` | attività recenti e segnalazioni |

Mappa in tempo reale (Socket.IO su `/socket.io`): contratto degli eventi e regole in
[docs/architecture.md](docs/architecture.md).
