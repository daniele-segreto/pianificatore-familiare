// ============================================================================
// PANORAMICA DI OGGI (src/components/PanoramicaOggi.jsx)
// Vista iniziale sulla rotta "/" che riunisce in modo ordinato e leggibile
// le priorità della giornata: turni domestici, menu di oggi, spese da pagare
// e attività previste per i bambini.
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
    // mostriamo comunque quelli ancora "da fare" per non lasciare la card vuota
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
            {/* Intestazione della giornata con data leggibile */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
                <div>
                    <h1 className="h3 fw-bold mb-1">Oggi — {nomeGiornoOggi}</h1>
                    <p className="text-muted mb-0">
                        Riepilogo rapido di turni, pasti, scadenze e attività di famiglia (
                        {dataOggiIso}).
                    </p>
                </div>
                <Link
                    to="/turni"
                    className="btn btn-primary btn-sm align-self-start align-self-md-auto"
                >
                    Gestisci tutti i turni
                </Link>
            </div>

            {/* Griglia responsive a due colonne su desktop */}
            <div className="row g-4">
                {/* 1. Turni domestici in evidenza */}
                <div className="col-12 col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h2 className="h5 fw-bold mb-0">Turni domestici</h2>
                                <span className="badge text-bg-primary">
                                    {turniInEvidenza.length}
                                </span>
                            </div>

                            {turniInEvidenza.length === 0 ? (
                                <p className="text-muted mb-0">
                                    Nessun turno in sospeso al momento. Ottimo lavoro di squadra!
                                </p>
                            ) : (
                                <ul className="list-group list-group-flush">
                                    {turniInEvidenza.map((turno) => {
                                        const completato = turno.stato === "completato";
                                        return (
                                            <li
                                                key={turno.id}
                                                className="list-group-item px-0 d-flex justify-content-between align-items-start gap-3"
                                            >
                                                <div>
                                                    <div
                                                        className={`fw-semibold ${completato
                                                                ? "text-decoration-line-through text-muted"
                                                                : ""
                                                            }`}
                                                    >
                                                        {turno.titolo}
                                                    </div>
                                                    <small className="text-muted">
                                                        Assegnato a: <strong>{turno.assegnatoA}</strong> ·
                                                        Data: {turno.data}
                                                    </small>
                                                </div>

                                                <button
                                                    type="button"
                                                    className={`btn btn-sm flex-shrink-0 ${completato
                                                            ? "btn-outline-secondary"
                                                            : "btn-outline-success"
                                                        }`}
                                                    onClick={() =>
                                                        cambiaStatoTurno(turno.id, turno.stato)
                                                    }
                                                >
                                                    {completato ? "Riapri" : "Completa"}
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. Menu di oggi */}
                <div className="col-12 col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4 d-flex flex-column justify-content-between">
                            <div>
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h2 className="h5 fw-bold mb-0">
                                        Menu di oggi ({nomeGiornoOggi})
                                    </h2>
                                    <Link
                                        to="/menu"
                                        className="btn btn-sm btn-link text-decoration-none p-0"
                                    >
                                        Modifica menu
                                    </Link>
                                </div>

                                {menuDiOggi ? (
                                    <div>
                                        <div className="mb-3">
                                            <span className="badge text-bg-light border text-dark mb-1">
                                                Pranzo
                                            </span>
                                            <p className="mb-0 fw-medium">
                                                {menuDiOggi.pranzo || "Non indicato"}
                                            </p>
                                        </div>
                                        <div className="mb-3">
                                            <span className="badge text-bg-light border text-dark mb-1">
                                                Cena
                                            </span>
                                            <p className="mb-0 fw-medium">
                                                {menuDiOggi.cena || "Non indicato"}
                                            </p>
                                        </div>
                                        {menuDiOggi.noteIngredienti && (
                                            <div className="p-2 rounded bg-light border">
                                                <small className="text-muted d-block fw-semibold">
                                                    Note ingredienti
                                                </small>
                                                <small>{menuDiOggi.noteIngredienti}</small>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-muted mb-0">
                                        Nessun piatto inserito per {nomeGiornoOggi}.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. Spese ricorrenti ancora da pagare */}
                <div className="col-12 col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h2 className="h5 fw-bold mb-0">Spese ancora da pagare</h2>
                                <span className="badge text-bg-warning text-dark">
                                    € {totaleDaPagare.toFixed(2)}
                                </span>
                            </div>

                            {speseDaPagare.length === 0 ? (
                                <p className="text-success fw-medium mb-0">
                                    Tutte le spese ricorrenti del mese risultano pagate.
                                </p>
                            ) : (
                                <>
                                    <ul className="list-group list-group-flush mb-3">
                                        {speseDaPagare.map((spesa) => (
                                            <li
                                                key={spesa.id}
                                                className="list-group-item px-0 d-flex justify-content-between align-items-center"
                                            >
                                                <div>
                                                    <div className="fw-medium">{spesa.voce}</div>
                                                    <small className="text-muted">
                                                        {spesa.categoria} · Scade il giorno{" "}
                                                        {spesa.scadenzaGiorno}
                                                    </small>
                                                </div>
                                                <span className="fw-semibold">
                                                    € {Number(spesa.importo || 0).toFixed(2)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                    <Link to="/spese" className="btn btn-sm btn-outline-primary">
                                        Vai alle spese ricorrenti
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* 4. Attività dei bambini */}
                <div className="col-12 col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h2 className="h5 fw-bold mb-0">Attività dei bambini</h2>
                                <Link
                                    to="/bambini"
                                    className="btn btn-sm btn-link text-decoration-none p-0"
                                >
                                    Dettagli e occorrente
                                </Link>
                            </div>

                            {attivitaBambini.length === 0 ? (
                                <p className="text-muted mb-0">
                                    Nessuna attività registrata per i bambini.
                                </p>
                            ) : (
                                <ul className="list-group list-group-flush">
                                    {attivitaBambini.map((attivita) => (
                                        <li key={attivita.id} className="list-group-item px-0">
                                            <div className="d-flex justify-content-between align-items-center gap-2">
                                                <span className="fw-semibold">{attivita.attivita}</span>
                                                <span className="badge text-bg-info text-dark">
                                                    {attivita.bambino}
                                                </span>
                                            </div>
                                            <small className="text-muted d-block">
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
