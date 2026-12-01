# Guida all'Avvio in Locale — Pianificatore Familiare

Questo documento spiega come avviare in locale l'applicazione **Pianificatore Familiare e Turni Domestici** usando **due
terminali** nella cartella `pianificatore-familiare/frontend`.

---

## 1. Perché servono due processi attivi

* **`npm run server`** avvia `json-server` su `http://localhost:3001` leggendo `src/database/db.json` e resta in ascolto
per rispondere alle richieste (`GET`, `POST`, `PATCH`, `DELETE`).
* **`npm run dev`** avvia il server di sviluppo di Vite per l'interfaccia React e resta in ascolto per l'aggiornamento
in tempo reale (HMR).

Poiché entrambi i comandi restano in esecuzione continua finché non vengono fermati, è consigliabile aprirli in **due
terminali separati**.

---

## 2. Passaggi per avviare il progetto

1. **Aprire il primo terminale** nella cartella `pianificatore-familiare/frontend` e avviare il server API mock:

```bash
npm run server
