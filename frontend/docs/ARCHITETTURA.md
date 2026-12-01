# Pianificatore Familiare e Turni Domestici — Architettura e Evoluzione

## 1. Albero delle Cartelle e dei File

pianificatore-familiare/
└── frontend/
    ├── .gitignore
    ├── package.json
    ├── index.html
    ├── docs/
    │   ├── PROMPT_INIZIALE.md
    │   └── ARCHITETTURA.md
    └── src/
        ├── index.css
        ├── main.jsx
        ├── App.jsx
        ├── database/
        │   └── db.json
        ├── services/
        │   └── apiFamiglia.js
        ├── context/
        │   └── ContestoFamiglia.jsx
        └── components/
            ├── BarraNavigazione.jsx
            ├── MessaggioStato.jsx
            ├── PanoramicaOggi.jsx
            ├── BachecaTurni.jsx
            ├── SchedaTurno.jsx
            ├── GrigliaMenuSettimanale.jsx
            ├── ElencoSpeseRicorrenti.jsx
            └── PannelloAttivitaBambini.jsx