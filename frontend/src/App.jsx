// ============================================================================
// COMPONENTE PRINCIPALE DELL'APPLICAZIONE (src/App.jsx)
// Integra BarraNavigazione, MessaggioStato, il contesto globale e le rotte
// principali (con PanoramicaOggi sulla rotta "/" e segnaposti temporanei per
// le sezioni successive).
// ============================================================================

import { Routes, Route, Link } from "react-router-dom";
import { FornitoreContestoFamiglia } from "./context/ContestoFamiglia";
import { useContestoFamiglia } from "./context/accessoContestoFamiglia";
import BarraNavigazione from "./components/BarraNavigazione";
import MessaggioStato from "./components/MessaggioStato";
import PanoramicaOggi from "./components/PanoramicaOggi";

// Segnaposto temporaneo per le rotte che completeremo nei blocchi successivi
function SezioneInArrivo({ titoloSezione, percorsoRotta }) {
  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body p-4">
        <span className="badge text-bg-secondary mb-2">{percorsoRotta}</span>
        <h1 className="h4 fw-bold mb-2">{titoloSezione}</h1>
        <p className="text-muted mb-3">
          Modulo in preparazione nei prossimi blocchi di sviluppo.
        </p>
        <Link to="/" className="btn btn-sm btn-outline-primary">
          Torna a Oggi
        </Link>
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
      <BarraNavigazione />

      <main className="container py-4 flex-grow-1">
        {/* Avviso di conferma dopo un'operazione CRUD */}
        <MessaggioStato testo={messaggioConferma} variante="success" />

        {/* Avviso di errore di connessione con pulsante di riprova */}
        <MessaggioStato
          testo={erroreServer}
          variante="danger"
          testoAzione="Riprova connessione"
          onAzione={caricaDatiFamiglia}
        />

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
            <Route path="/" element={<PanoramicaOggi />} />
            <Route
              path="/turni"
              element={
                <SezioneInArrivo
                  titoloSezione="Agenda e Turni Domestici"
                  percorsoRotta="/turni"
                />
              }
            />
            <Route
              path="/menu"
              element={
                <SezioneInArrivo
                  titoloSezione="Menu Settimanale"
                  percorsoRotta="/menu"
                />
              }
            />
            <Route
              path="/spese"
              element={
                <SezioneInArrivo
                  titoloSezione="Spese Ricorrenti"
                  percorsoRotta="/spese"
                />
              }
            />
            <Route
              path="/bambini"
              element={
                <SezioneInArrivo
                  titoloSezione="Attività dei Bambini"
                  percorsoRotta="/bambini"
                />
              }
            />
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
