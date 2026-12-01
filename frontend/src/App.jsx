// ============================================================================
// COMPONENTE PRINCIPALE DELL'APPLICAZIONE (src/App.jsx)
// Avvolge l'applicazione nel FornitoreContestoFamiglia, gestisce gli stati
// globali di caricamento/errore/conferma e definisce le rotte principali.
// ============================================================================

import { Routes, Route, Link } from "react-router-dom";
import { FornitoreContestoFamiglia } from "./context/ContestoFamiglia";
import { useContestoFamiglia } from "./context/accessoContestoFamiglia";

// Segnaposto temporaneo in attesa dei componenti completi del Blocco 3 e oltre
function VistaInizialeTemporanea() {
  const { turniDomestici, menuSettimanale, speseRicorrenti, attivitaBambini } =
    useContestoFamiglia();

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body p-4">
        <h1 className="h4 fw-bold mb-2">
          Pianificatore Familiare — Contesto attivo
        </h1>
        <p className="text-muted mb-3">
          Il contesto globale è collegato a <code>json-server</code>. I dati
          caricati sono:
        </p>
        <ul className="list-group list-group-flush mb-3">
          <li className="list-group-item px-0">
            Turni domestici: <strong>{turniDomestici.length}</strong>
          </li>
          <li className="list-group-item px-0">
            Giorni nel menu settimanale:{" "}
            <strong>{menuSettimanale.length}</strong>
          </li>
          <li className="list-group-item px-0">
            Spese ricorrenti: <strong>{speseRicorrenti.length}</strong>
          </li>
          <li className="list-group-item px-0">
            Attività bambini: <strong>{attivitaBambini.length}</strong>
          </li>
        </ul>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/turni" className="btn btn-sm btn-outline-primary">
            Rotta /turni
          </Link>
          <Link to="/menu" className="btn btn-sm btn-outline-primary">
            Rotta /menu
          </Link>
          <Link to="/spese" className="btn btn-sm btn-outline-primary">
            Rotta /spese
          </Link>
          <Link to="/bambini" className="btn btn-sm btn-outline-primary">
            Rotta /bambini
          </Link>
        </div>
      </div>
    </div>
  );
}

// Contenuto interno che legge gli stati condivisi dal contesto globale
function ContenutoApplicazione() {
  const { inCaricamento, erroreServer, messaggioConferma, caricaDatiFamiglia } =
    useContestoFamiglia();

  return (
    <div className="min-vh-100 d-flex flex-column">
      <main className="container py-4 flex-grow-1">
        {/* Avviso discreto di conferma dopo un'azione CRUD */}
        {messaggioConferma && (
          <div className="alert alert-success shadow-sm" role="alert">
            {messaggioConferma}
          </div>
        )}

        {/* Avviso in caso di errore di connessione a json-server */}
        {erroreServer && (
          <div
            className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 shadow-sm"
            role="alert"
          >
            <span>{erroreServer}</span>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={caricaDatiFamiglia}
            >
              Riprova connessione
            </button>
          </div>
        )}

        {/* Indicatore durante il caricamento iniziale dei dati */}
        {inCaricamento ? (
          <div className="card border-0 shadow-sm my-4">
            <div className="card-body d-flex align-items-center gap-3 py-4">
              <div
                className="spinner-border text-primary"
                role="status"
                aria-hidden="true"
              />
              <span className="text-secondary fw-medium">
                Caricamento dell'agenda familiare in corso...
              </span>
            </div>
          </div>
        ) : (
          <Routes>
            <Route path="/" element={<VistaInizialeTemporanea />} />
            <Route path="/turni" element={<VistaInizialeTemporanea />} />
            <Route path="/menu" element={<VistaInizialeTemporanea />} />
            <Route path="/spese" element={<VistaInizialeTemporanea />} />
            <Route path="/bambini" element={<VistaInizialeTemporanea />} />
          </Routes>
        )}
      </main>
    </div>
  );
}

// Componente radice che fornisce il contesto globale a tutta l'app
export default function App() {
  return (
    <FornitoreContestoFamiglia>
      <ContenutoApplicazione />
    </FornitoreContestoFamiglia>
  );
}
