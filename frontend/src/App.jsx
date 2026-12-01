// ============================================================================
// COMPONENTE PRINCIPALE DELL'APPLICAZIONE (src/App.jsx)
// Integra BarraNavigazione, MessaggioStato, il contesto globale e tutte le
// rotte principali dell'applicazione (/, /turni, /menu, /spese, /bambini).
// ============================================================================

import { Routes, Route } from "react-router-dom";
import { FornitoreContestoFamiglia } from "./context/ContestoFamiglia";
import { useContestoFamiglia } from "./context/accessoContestoFamiglia";
import BarraNavigazione from "./components/BarraNavigazione";
import MessaggioStato from "./components/MessaggioStato";
import PanoramicaOggi from "./pages/PanoramicaOggi";
import BachecaTurni from "./pages/BachecaTurni";
import GrigliaMenuSettimanale from "./pages/GrigliaMenuSettimanale";
import ElencoSpeseRicorrenti from "./pages/ElencoSpeseRicorrenti";
import PannelloAttivitaBambini from "./pages/PannelloAttivitaBambini";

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
            <Route path="/turni" element={<BachecaTurni />} />
            <Route path="/menu" element={<GrigliaMenuSettimanale />} />
            <Route path="/spese" element={<ElencoSpeseRicorrenti />} />
            <Route path="/bambini" element={<PannelloAttivitaBambini />} />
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
