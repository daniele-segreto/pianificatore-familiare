// ============================================================================
// PANORAMICA DI OGGI (src/pages/PanoramicaOggi.jsx)
// Pagina iniziale sulla rotta "/" che riunisce in modo ordinato ed essenziale
// le priorità della giornata: turni domestici, menu di oggi, spese da pagare
// e attività previste per i bambini, con stile chiaro ed accenti neri.
// ============================================================================

import { Link } from "react-router-dom";
import { useContestoFamiglia } from "../context/accessoContestoFamiglia";

// Restituisce il nome del giorno della settimana in italiano con iniziale maiuscola
function ottieniNomeGiornoOggi() {
    const giorniSettimana = [
        "Domenica",
        "Lunedì",
        "Martedì",
        "Mercoledì",
        "Giovedì",
        "Venerdì",
        "Sabato",
    ];
    const indiceGiorno = new Date().getDay();
    return giorniSettimana[indiceGiorno];
}

// Restituisce la data odierna in formato ISO (YYYY-MM-DD) nel fuso locale
function ottieniDataIsoOggi() {
    const oggi = new Date();
    const anno = oggi.getFullYear();
    const mese = String(oggi.getMonth() + 1).padStart(2, "0");
    const giorno = String(oggi.getDate()).padStart(2, "0");
    return `${anno}-${mese}-${giorno}`;
}

// Formatta un importo numerico in stile italiano (es. 145.5 -> "145,50 €")
function formattaEuro(valoreNumerico) {
    const numeroPulito = Number(valoreNumerico) || 0;
    return `${numeroPulito.toFixed(2).replace(".", ",")} €`;
}

// Icona SVG essenziale per segnare un turno come completato (spunta)
function IconaCompleta() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <polyline points="20 6 9 17 4 12" />
        </svg>
    );
}

// Icona SVG essenziale per riaprire un turno completato
function IconaRiapri() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
        </svg>
    );
}

export default function PanoramicaOggi() {
    const {
        turniDomestici,
        menuSettimanale,
        speseRicorrenti,
        attivitaBambini,
        cambiaStatoTurno,
    } = useContestoFamiglia();

    const dataOggiIso = ottieniDataIsoOggi();
    const nomeGiornoOggi = ottieniNomeGiornoOggi();

    // Individuiamo i turni assegnati per la data odierna; se non ce ne sono,
    // mostriamo comunque quelli ancora "da fare" per non lasciare il blocco vuoto
    const turniDiOggi = turniDomestici.filter(
        (turno) => turno.data === dataOggiIso,
    );
    const turniInEvidenza =
        turniDiOggi.length > 0
            ? turniDiOggi
            : turniDomestici.filter((turno) => turno.stato !== "completato");

    // Cerchiamo il giorno corrente nel menu settimanale
    const menuDiOggi =
        menuSettimanale.find(
            (voceMenu) =>
                voceMenu.giorno.toLowerCase() === nomeGiornoOggi.toLowerCase(),
        ) || null;

    // Calcoliamo le spese ancora da saldare per dare un'occhiata rapida al bilancio
    const speseDaPagare = speseRicorrenti.filter((spesa) => !spesa.pagato);
    const totaleDaPagare = speseDaPagare.reduce(
        (somma, spesa) => somma + Number(spesa.importo || 0),
        0,
    );

    return (
        <div>
            {/* Intestazione della giornata in stile editoriale sobrio */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4 pb-3 border-bottom">
                <div>
                    <h1 className="h4 fw-bold text-dark mb-1">Oggi — {nomeGiornoOggi}</h1>
                    <p className="text-secondary small mb-0">
                        {nomeGiornoOggi} · {dataOggiIso} — Riepilogo essenziale di turni,
                        pasti, scadenze e attività.
                    </p>
                </div>

                <Link
                    to="/turni"
                    className="link-dark fw-semibold small text-decoration-none border-bottom border-dark pb-1 align-self-start align-self-md-auto"
                >
                    Gestisci tutti i turni
                </Link>
            </div>

            {/* Griglia a due colonne su desktop con schede chiare e bordi sottili */}
            <div className="row g-4">
                {/* 1. Turni domestici */}
                <div className="col-12 col-lg-6">
                    <div className="card bg-white h-100">
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-baseline mb-3 pb-2 border-bottom">
                                <h2 className="h6 fw-bold text-uppercase text-dark mb-0">
                                    Oggi · Turni Domestici
                                </h2>
                                <span className="small text-secondary">
                                    {turniInEvidenza.length}{" "}
                                    {turniInEvidenza.length === 1 ? "voce" : "voci"}
                                </span>
                            </div>

                            {turniInEvidenza.length === 0 ? (
                                <p className="text-secondary small mb-0">
                                    Nessun turno in sospeso al momento.
                                </p>
                            ) : (
                                <ul className="list-group list-group-flush">
                                    {turniInEvidenza.map((turno) => {
                                        const completato = turno.stato === "completato";
                                        return (
                                            <li
                                                key={turno.id}
                                                className="list-group-item px-0 py-2 d-flex justify-content-between align-items-center gap-3"
                                            >
                                                <div className="min-w-0">
                                                    <div
                                                        className={`small fw-semibold ${completato
                                                                ? "text-decoration-line-through text-secondary"
                                                                : "text-dark"
                                                            }`}
                                                    >
                                                        {turno.titolo}
                                                    </div>
                                                    <small className="text-secondary">
                                                        {turno.assegnatoA} · {turno.data}
                                                    </small>
                                                </div>

                                                <button
                                                    type="button"
                                                    className={`btn btn-sm d-inline-flex align-items-center justify-content-center p-2 flex-shrink-0 ${completato ? "btn-outline-dark" : "btn-dark"
                                                        }`}
                                                    onClick={() =>
                                                        cambiaStatoTurno(turno.id, turno.stato)
                                                    }
                                                    title={
                                                        completato
                                                            ? "Riporta turno da fare"
                                                            : "Segna turno completato"
                                                    }
                                                    aria-label={
                                                        completato
                                                            ? `Riporta turno ${turno.titolo} da fare`
                                                            : `Segna turno ${turno.titolo} come completato`
                                                    }
                                                >
                                                    {completato ? <IconaRiapri /> : <IconaCompleta />}
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. Menu settimanale del giorno */}
                <div className="col-12 col-lg-6">
                    <div className="card bg-white h-100">
                        <div className="card-body p-4 d-flex flex-column justify-content-between">
                            <div>
                                <div className="d-flex justify-content-between align-items-baseline mb-3 pb-2 border-bottom">
                                    <h2 className="h6 fw-bold text-uppercase text-dark mb-0">
                                        Menu Settimanale · {nomeGiornoOggi}
                                    </h2>
                                    <Link
                                        to="/menu"
                                        className="link-dark small text-decoration-none border-bottom border-secondary"
                                    >
                                        Modifica menu
                                    </Link>
                                </div>

                                {menuDiOggi ? (
                                    <div className="small">
                                        <div className="py-2 border-bottom d-flex justify-content-between gap-3">
                                            <span className="fw-semibold text-secondary text-uppercase">
                                                Pranzo
                                            </span>
                                            <span className="fw-semibold text-dark text-end">
                                                {menuDiOggi.pranzo || "Non indicato"}
                                            </span>
                                        </div>

                                        <div className="py-2 border-bottom d-flex justify-content-between gap-3">
                                            <span className="fw-semibold text-secondary text-uppercase">
                                                Cena
                                            </span>
                                            <span className="fw-semibold text-dark text-end">
                                                {menuDiOggi.cena || "Non indicato"}
                                            </span>
                                        </div>

                                        {menuDiOggi.noteIngredienti && (
                                            <div className="pt-2 mt-1">
                                                <span className="fw-semibold text-dark d-block">
                                                    Note ingredienti
                                                </span>
                                                <span className="text-secondary">
                                                    {menuDiOggi.noteIngredienti}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-secondary small mb-0">
                                        Nessun piatto inserito per {nomeGiornoOggi}.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. Spese ricorrenti */}
                <div className="col-12 col-lg-6">
                    <div className="card bg-white h-100">
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-baseline mb-3 pb-2 border-bottom">
                                <h2 className="h6 fw-bold text-uppercase text-dark mb-0">
                                    Spese Ricorrenti
                                </h2>
                                <span className="small fw-bold text-dark">
                                    Da pagare: {formattaEuro(totaleDaPagare)}
                                </span>
                            </div>

                            {speseDaPagare.length === 0 ? (
                                <p className="text-dark small fw-medium mb-0">
                                    Tutte le spese ricorrenti del mese risultano pagate.
                                </p>
                            ) : (
                                <>
                                    <ul className="list-group list-group-flush mb-3">
                                        {speseDaPagare.map((spesa) => (
                                            <li
                                                key={spesa.id}
                                                className="list-group-item px-0 py-2 d-flex justify-content-between align-items-center gap-2"
                                            >
                                                <div className="small">
                                                    <div className="fw-semibold text-dark">
                                                        {spesa.voce}
                                                    </div>
                                                    <span className="text-secondary">
                                                        {spesa.categoria} · Scade il giorno{" "}
                                                        {spesa.scadenzaGiorno}
                                                    </span>
                                                </div>
                                                <span className="small fw-bold text-dark">
                                                    {formattaEuro(spesa.importo)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                    <Link
                                        to="/spese"
                                        className="link-dark small fw-semibold text-decoration-none border-bottom border-secondary"
                                    >
                                        Vai alle spese ricorrenti
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* 4. Attività dei bambini */}
                <div className="col-12 col-lg-6">
                    <div className="card bg-white h-100">
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-baseline mb-3 pb-2 border-bottom">
                                <h2 className="h6 fw-bold text-uppercase text-dark mb-0">
                                    Attività Bambini
                                </h2>
                                <Link
                                    to="/bambini"
                                    className="link-dark small text-decoration-none border-bottom border-secondary"
                                >
                                    Dettagli e occorrente
                                </Link>
                            </div>

                            {attivitaBambini.length === 0 ? (
                                <p className="text-secondary small mb-0">
                                    Nessuna attività registrata per i bambini.
                                </p>
                            ) : (
                                <ul className="list-group list-group-flush mb-0">
                                    {attivitaBambini.map((attivita) => (
                                        <li key={attivita.id} className="list-group-item px-0 py-2">
                                            <div className="d-flex justify-content-between align-items-baseline gap-2 small">
                                                <span className="fw-semibold text-dark">
                                                    {attivita.attivita}
                                                </span>
                                                <span className="fw-semibold text-secondary flex-shrink-0">
                                                    {attivita.bambino}
                                                </span>
                                            </div>
                                            <small className="text-secondary d-block">
                                                {attivita.giorniOrari}
                                            </small>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
