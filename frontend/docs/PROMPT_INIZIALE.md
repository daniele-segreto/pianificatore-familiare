# Pianificatore Familiare e Turni Domestici — Prompt Iniziale

Agisci come uno sviluppatore Senior Frontend specializzato in React e architettura software pulita.
Partiamo da zero (Fase 0 - Setup iniziale del progetto): creo la cartella radice `pianificatore-familiare` e all'interno realizzo la parte React nella sottocartella `frontend` (lasciando aperta per il futuro l'eventuale cartella `backend` con Laravel, senza crearla ora). Devo inizializzare e realizzare l'applicazione web "Pianificatore Familiare e Turni Domestici": un'agenda condivisa essenziale, ordinata e senza rumore visivo per organizzare impegni e turni domestici, pasti settimanali, spese ricorrenti e attività dei bambini.

### 1. Stack Tecnologico, Dipendenze da Installare e Vincoli Tecnici
- **Inizializzazione (Fase 0):** Creiamo `pianificatore-familiare`, entriamo in `frontend` e inizializziamo un progetto nuovo con **Vite + React** in JavaScript moderno (ES6+).
- **Pacchetti e Strumenti da installare dentro `pianificatore-familiare/frontend`:**
  - `bootstrap` (Bootstrap 5 per griglia responsive, spaziature, componenti UI e classi utility).
  - `react-router-dom` (per gestire la navigazione tramite rotte reali e pulite tra le diverse sezioni dell'app).
  - `json-server` (come dipendenza di sviluppo per simulare il backend REST).
  - `repomix` (come dipendenza di sviluppo o strumento da riga di comando per generare snapshot del repository e monitorare l'evoluzione della struttura di cartelle e file).
- **Gestione dello Stato:** Solo React nativo (`useState`, `useEffect`, `useReducer` e `Context API`). Non utilizzare Redux.
- **Stile e Responsive Design:** Utilizza **Bootstrap 5** per tutta la griglia responsive, la spaziatura, i componenti UI (card, bottoni, badge, tabelle, modali, navbar) e le personalizzazioni di stile tramite classi utility, in modo da ridurre al minimo i file CSS custom (massimo un solo file `index.css` o `App.css` strettamente indispensabile per ritocchi minimali). L'interfaccia deve essere completamente responsive (mobile-first, tablet e desktop), pulita, leggibile, con buon contrasto cromatico e priva di affollamento visivo.
- **Backend Mock (Fase Frontend):** Utilizza **json-server** con il file `src/database/db.json` per simulare le API REST (`GET`, `POST`, `PATCH`, `DELETE`) su tutti i moduli, configurando lo script apposito in `package.json` (`json-server --watch src/database/db.json --port 3001`) e preparando un livello di servizi facilmente sostituibile in futuro con un backend sviluppato in **Laravel**.
- **Workflow Repomix e `.gitignore`:**
  - Prevedi nel `.gitignore` l'esclusione dei file generati da Repomix (`frontend-gemini.md`, `backend-gemini.md`, `fullstack-gemini.md`, `repomix-output.xml`).
  - Configura in `package.json` lo script `"impacchetta"` per includere codice (`src/**/*`), `package.json` e i file in `docs/` (`docs/PROMPT_INIZIALE.md`, `docs/ARCHITETTURA.md`) nel file `frontend-gemini.md`.

### 2. Convenzioni di Nomenclatura e Commenti (Requisito Fondamentale)
- **Nomi di cartelle:** In **inglese** (`components`, `context`, `database`, `services`, oltre a `docs`).
- **Nomi di file e componenti React:** Tutti rigorosamente in **italiano** (componenti in formato PascalCase, es. `BarraNavigazione.jsx`, `PanoramicaOggi.jsx`, `BachecaTurni.jsx`, `SchedaTurno.jsx`, `GrigliaMenuSettimanale.jsx`, `ElencoSpeseRicorrenti.jsx`, `PannelloAttivitaBambini.jsx`, `MessaggioStato.jsx`).
- **Nomi di funzioni, variabili, hook e stati:** Tutti rigorosamente in **italiano** in formato camelCase (es. `caricaDatiFamiglia`, `aggiungiTurnoDomestico`, `cambiaStatoTurno`, `aggiornaPastoSettimanale`, `segnaSpesaPagata`, `aggiungiAttivitaBambino`, `filtraTurniPerMembro`).
- **Commenti nel codice:** Il codice deve essere **ricco di commenti esplicativi con `//`** in italiano. Ogni componente, funzione, rotta, chiamata API, stato e blocco logico importante deve essere commentato in modo chiaro e discorsivo per spiegare *cosa* fa quel pezzo di codice e *perché* è scritto in quel modo, con finalità anche didattica.

### 3. Funzionalità Richieste per Modulo
1. **Oggi (`PanoramicaOggi` - rotta `/`):** Riepilogo immediato delle priorità odierne senza dover navigare in tutte le schede.
2. **Agenda e Turni Domestici (`BachecaTurni` - rotta `/turni`):** Creazione nuovo turno (titolo, data, membro famiglia assegnato, stato), filtro rapido per membro o stato, cambio stato immediato (`da fare` / `completato`) ed eliminazione.
3. **Menu Settimanale (`GrigliaMenuSettimanale` - rotta `/menu`):** Visualizzazione ordinata dei 7 giorni della settimana (Pranzo e Cena) con possibilità di modificare il piatto e le note ingredienti in modo semplice.
4. **Spese Ricorrenti (`ElencoSpeseRicorrenti` - rotta `/spese`):** Inserimento spesa fissa, calcolo del totale mensile e del totale ancora da pagare, toggle rapido per segnare la spesa come pagata.
5. **Attività dei Bambini (`PannelloAttivitaBambini` - rotta `/bambini`):** Elenco attività per singolo bambino con giorni/orari, campo "Occorrente da preparare" evidenziato e note.