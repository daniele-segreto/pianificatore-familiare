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
        │   ├── accessoContestoFamiglia.js
        │   └── ContestoFamiglia.jsx
        ├── pages/
        │   ├── PanoramicaOggi.jsx
        │   ├── BachecaTurni.jsx
        │   ├── GrigliaMenuSettimanale.jsx
        │   ├── ElencoSpeseRicorrenti.jsx
        │   └── PannelloAttivitaBambini.jsx
        └── components/
            ├── BarraNavigazione.jsx
            ├── MessaggioStato.jsx
            └── SchedaTurno.jsx