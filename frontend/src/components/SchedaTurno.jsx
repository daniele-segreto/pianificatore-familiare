// ============================================================================
// SCHEDA TURNO (src/components/SchedaTurno.jsx)
// Rappresenta un singolo turno domestico all'interno della BachecaTurni,
// permettendo di alternare rapidamente lo stato ("da fare" / "completato"),
// modificare direttamente i campi sulla scheda senza aprire un form pesante
// oppure eliminare il turno tramite icone essenziali.
// ============================================================================

import { useState } from "react";

// Membri della famiglia disponibili per la riassegnazione durante la modifica
const MEMBRI_TURNO = ["Papà", "Mamma", "Bambini", "Tutti"];

// Icona SVG per segnare il turno come completato (spunta)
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

// Icona SVG per riaprire un turno completato e riportarlo "da fare"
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

// Icona SVG essenziale per avviare la modifica (matita)
function IconaModifica() {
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
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
    );
}

// Icona SVG essenziale per eliminare il turno (cestino)
function IconaElimina() {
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
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </svg>
    );
}

// Icona SVG essenziale per confermare il salvataggio (spunta)
function IconaConferma() {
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

// Icona SVG essenziale per annullare la modifica (croce)
function IconaAnnulla() {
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
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    );
}

export default function SchedaTurno({
    turno,
    onCambiaStato,
    onModificaTurno,
    onEliminaTurno,
    inOperazione = false,
}) {
    // Controlla se la scheda corrente è in modifica diretta sul posto
    const [inModifica, impostaInModifica] = useState(false);

    // Valori modificabili direttamente sui caratteri della scheda
    const [bozzaTurno, impostaBozzaTurno] = useState({
        titolo: turno.titolo || "",
        data: turno.data || "",
        assegnatoA: turno.assegnatoA || "Papà",
        stato: turno.stato || "da fare",
    });

    // Eventuale avviso rapido se un campo obbligatorio resta vuoto
    const [erroreScheda, impostaErroreScheda] = useState(null);

    const completato = turno.stato === "completato";

    // Prepara la bozza con i valori correnti ed entra in modifica diretta
    function avviaModificaLocale() {
        impostaErroreScheda(null);
        impostaBozzaTurno({
            titolo: turno.titolo || "",
            data: turno.data || "",
            assegnatoA: turno.assegnatoA || "Papà",
            stato: turno.stato || "da fare",
        });
        impostaInModifica(true);
    }

    // Annulla la modifica e ripristina l'aspetto normale della scheda
    function annullaModificaLocale() {
        impostaErroreScheda(null);
        impostaInModifica(false);
    }

    // Aggiorna un singolo campo durante la modifica diretta
    function gestisciCambioCampo(nomeCampo, valore) {
        impostaBozzaTurno((bozzaPrecedente) => ({
            ...bozzaPrecedente,
            [nomeCampo]: valore,
        }));
    }

    // Salva le modifiche su API e chiude la modalità di modifica diretta
    async function confermaModificaLocale() {
        impostaErroreScheda(null);

        const titoloPulito = bozzaTurno.titolo.trim();
        if (!titoloPulito) {
            impostaErroreScheda("Inserisca un titolo per il turno.");
            return;
        }

        if (!bozzaTurno.data) {
            impostaErroreScheda("Indichi una data valida.");
            return;
        }

        const salvato = await onModificaTurno(turno.id, {
            titolo: titoloPulito,
            data: bozzaTurno.data,
            assegnatoA: bozzaTurno.assegnatoA,
            stato: bozzaTurno.stato,
        });

        if (salvato) {
            impostaInModifica(false);
        }
    }

    // Supporta salvataggio rapido con Invio e annullamento rapido con Esc
    function gestisciTastiRapidi(evento) {
        if (evento.key === "Escape") {
            evento.preventDefault();
            annullaModificaLocale();
        } else if (evento.key === "Enter" && evento.target.tagName !== "SELECT") {
            evento.preventDefault();
            confermaModificaLocale();
        }
    }

    return (
        <div
            className={`card h-100 ${completato ? "bg-light" : "bg-white"}`}
            onKeyDown={inModifica ? gestisciTastiRapidi : undefined}
        >
            <div className="card-body p-4 d-flex flex-column justify-content-between gap-3">
                <div>
                    {/* Riga superiore: stato e membro assegnato, modificabili al volo */}
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-3 border-bottom">
                        {inModifica ? (
                            <select
                                aria-label="Stato del turno"
                                className="form-select form-select-sm w-auto border-0 border-bottom border-dark rounded-0 bg-transparent px-1 py-0 small fw-semibold text-uppercase text-dark shadow-none"
                                value={bozzaTurno.stato}
                                onChange={(evento) =>
                                    gestisciCambioCampo("stato", evento.target.value)
                                }
                                disabled={inOperazione}
                            >
                                <option value="da fare">Da fare</option>
                                <option value="completato">Completato</option>
                            </select>
                        ) : (
                            <span
                                className={`small fw-semibold text-uppercase ${completato ? "text-secondary" : "text-dark"
                                    }`}
                            >
                                {completato ? "Completato" : "Da fare"}
                            </span>
                        )}

                        {inModifica ? (
                            <select
                                aria-label="Persona assegnata al turno"
                                className="form-select form-select-sm w-auto border-0 border-bottom border-dark rounded-0 bg-transparent px-1 py-0 small fw-semibold text-dark shadow-none"
                                value={bozzaTurno.assegnatoA}
                                onChange={(evento) =>
                                    gestisciCambioCampo("assegnatoA", evento.target.value)
                                }
                                disabled={inOperazione}
                            >
                                {MEMBRI_TURNO.map((membro) => (
                                    <option key={membro} value={membro}>
                                        {membro}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <span className="small fw-semibold text-dark">
                                {turno.assegnatoA}
                            </span>
                        )}
                    </div>

                    {/* Titolo modificabile direttamente sul testo della scheda */}
                    {inModifica ? (
                        <div className="mb-2">
                            <input
                                type="text"
                                aria-label="Titolo del turno"
                                className="form-control border-0 border-bottom border-dark rounded-0 bg-transparent px-0 py-1 h6 fw-bold text-dark shadow-none mb-0"
                                value={bozzaTurno.titolo}
                                onChange={(evento) =>
                                    gestisciCambioCampo("titolo", evento.target.value)
                                }
                                disabled={inOperazione}
                                autoFocus
                            />
                        </div>
                    ) : (
                        <h3
                            className={`h6 fw-bold mb-2 ${completato
                                    ? "text-decoration-line-through text-secondary"
                                    : "text-dark"
                                }`}
                        >
                            {turno.titolo}
                        </h3>
                    )}

                    {/* Data modificabile direttamente sulla riga della data */}
                    <div className="d-flex align-items-center gap-2 text-secondary small">
                        <span>Data prevista:</span>
                        {inModifica ? (
                            <input
                                type="date"
                                aria-label="Data prevista del turno"
                                className="form-control form-control-sm w-auto border-0 border-bottom border-dark rounded-0 bg-transparent px-1 py-0 small fw-semibold text-dark shadow-none"
                                value={bozzaTurno.data}
                                onChange={(evento) =>
                                    gestisciCambioCampo("data", evento.target.value)
                                }
                                disabled={inOperazione}
                            />
                        ) : (
                            <strong className="text-dark">{turno.data}</strong>
                        )}
                    </div>

                    {erroreScheda && (
                        <div className="small text-danger fw-medium mt-2">
                            {erroreScheda}
                        </div>
                    )}
                </div>

                {/* Barra azioni inferiore essenziale con icone */}
                <div className="d-flex justify-content-between align-items-center gap-2 pt-3 border-top">
                    {inModifica ? (
                        <>
                            <span className="small text-secondary fst-italic">
                                Modifica diretta
                            </span>

                            <div className="d-flex align-items-center gap-1">
                                <button
                                    type="button"
                                    className="btn btn-sm btn-dark d-inline-flex align-items-center justify-content-center p-2"
                                    disabled={inOperazione}
                                    onClick={confermaModificaLocale}
                                    title="Salva modifiche"
                                    aria-label="Salva modifiche del turno"
                                >
                                    <IconaConferma />
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-dark d-inline-flex align-items-center justify-content-center p-2"
                                    disabled={inOperazione}
                                    onClick={annullaModificaLocale}
                                    title="Annulla modifica"
                                    aria-label="Annulla modifica del turno"
                                >
                                    <IconaAnnulla />
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                className={`btn btn-sm d-inline-flex align-items-center justify-content-center p-2 ${completato ? "btn-outline-dark" : "btn-dark"
                                    }`}
                                disabled={inOperazione}
                                onClick={() => onCambiaStato(turno.id, turno.stato)}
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

                            <div className="d-flex align-items-center gap-1">
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-dark d-inline-flex align-items-center justify-content-center p-2"
                                    disabled={inOperazione}
                                    onClick={avviaModificaLocale}
                                    title="Modifica turno"
                                    aria-label={`Modifica turno ${turno.titolo}`}
                                >
                                    <IconaModifica />
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-dark d-inline-flex align-items-center justify-content-center p-2"
                                    disabled={inOperazione}
                                    onClick={() => onEliminaTurno(turno.id)}
                                    title="Elimina turno"
                                    aria-label={`Elimina turno ${turno.titolo}`}
                                >
                                    <IconaElimina />
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
