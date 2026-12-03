// ============================================================================
// PANNELLO ATTIVITÀ BAMBINI (src/pages/PannelloAttivitaBambini.jsx)
// Pagina dedicata alla rotta "/bambini": consente di registrare attività
// extra-scolastiche, giornate, orari, occorrente e note per i bambini,
// modificare direttamente i campi su ciascuna scheda e rimuovere voci.
// ============================================================================

import { useState } from "react";
import { useContestoFamiglia } from "../context/accessoContestoFamiglia";
import MessaggioStato from "../components/MessaggioStato";

// Icona SVG essenziale per avviare la modifica diretta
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

// Icona SVG essenziale per eliminare un'attività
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

// Icona SVG per confermare la modifica diretta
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

// Icona SVG per annullare la modifica diretta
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

export default function PannelloAttivitaBambini() {
    const {
        attivitaBambini,
        aggiungiAttivitaBambino,
        modificaAttivitaBambino,
        rimuoviAttivitaBambino,
    } = useContestoFamiglia();

    // Stati del form per inserire una nuova attività per i bambini
    const [nomeBambino, impostaNomeBambino] = useState("");
    const [nomeAttivita, impostaNomeAttivita] = useState("");
    const [giorniOrari, impostaGiorniOrari] = useState("");
    const [occorrente, impostaOccorrente] = useState("");
    const [noteAttivita, impostaNoteAttivita] = useState("");

    // Stati per la modifica diretta sul posto di una singola scheda attività
    const [idAttivitaInModifica, impostaIdAttivitaInModifica] = useState(null);
    const [bozzaAttivita, impostaBozzaAttivita] = useState({
        bambino: "",
        attivita: "",
        giorniOrari: "",
        occorrente: "",
        note: "",
    });

    // Stati per feedback visivo ed errori locali
    const [inSalvataggio, impostaInSalvataggio] = useState(false);
    const [idAttivitaInCorso, impostaIdAttivitaInCorso] = useState(null);
    const [erroreLocale, impostaErroreLocale] = useState(null);

    // Valida e crea una nuova attività tramite il contesto e l'API
    async function gestisciAggiuntaAttivita(evento) {
        evento.preventDefault();
        impostaErroreLocale(null);

        const bambinoPulito = nomeBambino.trim();
        const attivitaPulita = nomeAttivita.trim();
        const orariPuliti = giorniOrari.trim();

        if (!bambinoPulito || !attivitaPulita || !orariPuliti) {
            impostaErroreLocale(
                "Compili almeno il nome del bambino, l'attività e i giorni/orari.",
            );
            return;
        }

        impostaInSalvataggio(true);
        try {
            await aggiungiAttivitaBambino({
                bambino: bambinoPulito,
                attivita: attivitaPulita,
                giorniOrari: orariPuliti,
                occorrente: occorrente.trim(),
                note: noteAttivita.trim(),
            });

            impostaNomeBambino("");
            impostaNomeAttivita("");
            impostaGiorniOrari("");
            impostaOccorrente("");
            impostaNoteAttivita("");
        } catch (errore) {
            impostaErroreLocale(
                "Impossibile salvare l'attività. Verifichi la connessione al server.",
            );
            console.error("Errore aggiunta attività bambino:", errore);
        } finally {
            impostaInSalvataggio(false);
        }
    }

    // Avvia la modifica diretta sui caratteri della scheda selezionata
    function avviaModificaAttivita(elemento) {
        impostaErroreLocale(null);
        impostaIdAttivitaInModifica(elemento.id);
        impostaBozzaAttivita({
            bambino: elemento.bambino || "",
            attivita: elemento.attivita || "",
            giorniOrari: elemento.giorniOrari || "",
            occorrente: elemento.occorrente || "",
            note: elemento.note || "",
        });
    }

    // Annulla la modifica diretta senza salvare
    function annullaModificaAttivita() {
        impostaErroreLocale(null);
        impostaIdAttivitaInModifica(null);
    }

    // Aggiorna un singolo campo della bozza durante la modifica diretta
    function gestisciCambioBozzaAttivita(nomeCampo, valore) {
        impostaBozzaAttivita((bozzaPrecedente) => ({
            ...bozzaPrecedente,
            [nomeCampo]: valore,
        }));
    }

    // Valida e salva la modifica diretta di un'attività
    async function confermaModificaAttivita(identificativoAttivita) {
        impostaErroreLocale(null);

        const bambinoPulito = bozzaAttivita.bambino.trim();
        const attivitaPulita = bozzaAttivita.attivita.trim();
        const orariPuliti = bozzaAttivita.giorniOrari.trim();

        if (!bambinoPulito || !attivitaPulita || !orariPuliti) {
            impostaErroreLocale(
                "Bambino, attività e giorni/orari non possono restare vuoti.",
            );
            return;
        }

        impostaIdAttivitaInCorso(identificativoAttivita);
        try {
            await modificaAttivitaBambino(identificativoAttivita, {
                bambino: bambinoPulito,
                attivita: attivitaPulita,
                giorniOrari: orariPuliti,
                occorrente: bozzaAttivita.occorrente.trim(),
                note: bozzaAttivita.note.trim(),
            });
            impostaIdAttivitaInModifica(null);
        } catch (errore) {
            impostaErroreLocale(
                "Impossibile aggiornare l'attività. Verifichi la connessione al server.",
            );
            console.error("Errore modifica attività bambino:", errore);
        } finally {
            impostaIdAttivitaInCorso(null);
        }
    }

    // Supporta salvataggio rapido con Invio e annullamento rapido con Esc
    function gestisciTastiRapidiAttivita(evento, identificativoAttivita) {
        if (evento.key === "Escape") {
            evento.preventDefault();
            annullaModificaAttivita();
        } else if (evento.key === "Enter") {
            evento.preventDefault();
            confermaModificaAttivita(identificativoAttivita);
        }
    }

    // Rimuove un'attività esistente
    async function gestisciEliminaAttivita(identificativoAttivita) {
        impostaErroreLocale(null);
        impostaIdAttivitaInCorso(identificativoAttivita);
        try {
            await rimuoviAttivitaBambino(identificativoAttivita);
            if (idAttivitaInModifica === identificativoAttivita) {
                impostaIdAttivitaInModifica(null);
            }
        } catch (errore) {
            impostaErroreLocale("Impossibile rimuovere l'attività selezionata.");
            console.error("Errore rimozione attività bambino:", errore);
        } finally {
            impostaIdAttivitaInCorso(null);
        }
    }

    return (
        <div>
            {/* Intestazione della sezione in stile chiaro/nero */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4 pb-3 border-bottom">
                <div>
                    <h1 className="h4 fw-bold text-dark mb-1">Attività Bambini</h1>
                    <p className="text-secondary small mb-0">
                        Tenga traccia di corsi, orari, attrezzatura necessaria e promemoria
                        per i più piccoli.
                    </p>
                </div>

                <span className="small fw-semibold text-dark">
                    Attività registrate: {attivitaBambini.length}
                </span>
            </div>

            {/* Messaggio di errore locale */}
            <MessaggioStato testo={erroreLocale} variante="danger" />

            {/* Form per inserire una nuova attività o promemoria */}
            <div className="card bg-white mb-4">
                <div className="card-body p-4">
                    <h2 className="h6 fw-bold text-uppercase text-dark pb-2 mb-3 border-bottom">
                        Nuova Attività o Promemoria
                    </h2>

                    <form onSubmit={gestisciAggiuntaAttivita} className="row g-3">
                        <div className="col-12 col-md-4">
                            <label
                                htmlFor="campoNomeBambino"
                                className="form-label small fw-semibold text-dark"
                            >
                                Bambino/a
                            </label>
                            <input
                                id="campoNomeBambino"
                                type="text"
                                className="form-control border-dark-subtle"
                                placeholder="Es. Sofia, Mattia..."
                                value={nomeBambino}
                                onChange={(evento) => impostaNomeBambino(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-md-4">
                            <label
                                htmlFor="campoNomeAttivita"
                                className="form-label small fw-semibold text-dark"
                            >
                                Attività
                            </label>
                            <input
                                id="campoNomeAttivita"
                                type="text"
                                className="form-control border-dark-subtle"
                                placeholder="Es. Nuoto, musica, inglese..."
                                value={nomeAttivita}
                                onChange={(evento) => impostaNomeAttivita(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-md-4">
                            <label
                                htmlFor="campoGiorniOrari"
                                className="form-label small fw-semibold text-dark"
                            >
                                Giorni e orari
                            </label>
                            <input
                                id="campoGiorniOrari"
                                type="text"
                                className="form-control border-dark-subtle"
                                placeholder="Es. Lun e Mer 17:00 - 18:00"
                                value={giorniOrari}
                                onChange={(evento) => impostaGiorniOrari(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label
                                htmlFor="campoOccorrente"
                                className="form-label small fw-semibold text-dark"
                            >
                                Occorrente da preparare
                            </label>
                            <input
                                id="campoOccorrente"
                                type="text"
                                className="form-control border-dark-subtle"
                                placeholder="Es. Cuffia, accappatoio, ciabatte, borraccia..."
                                value={occorrente}
                                onChange={(evento) => impostaOccorrente(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label
                                htmlFor="campoNoteAttivita"
                                className="form-label small fw-semibold text-dark"
                            >
                                Note organizzative
                            </label>
                            <input
                                id="campoNoteAttivita"
                                type="text"
                                className="form-control border-dark-subtle"
                                placeholder="Es. Accompagna il papà, ritiro entro le 18:15..."
                                value={noteAttivita}
                                onChange={(evento) => impostaNoteAttivita(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 d-flex justify-content-end pt-1">
                            <button
                                type="submit"
                                className="btn btn-dark px-4"
                                disabled={inSalvataggio}
                            >
                                {inSalvataggio ? "Salvataggio..." : "Salva attività"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Elenco delle attività registrate */}
            {attivitaBambini.length === 0 ? (
                <div className="card bg-white">
                    <div className="card-body p-4 text-center text-secondary">
                        Nessuna attività per i bambini inserita finora.
                    </div>
                </div>
            ) : (
                <div className="row g-4">
                    {attivitaBambini.map((elemento) => {
                        const inOperazione = idAttivitaInCorso === elemento.id;
                        const inModifica = idAttivitaInModifica === elemento.id;

                        return (
                            <div className="col-12 col-md-6 col-xl-4" key={elemento.id}>
                                <div
                                    className="card bg-white h-100"
                                    onKeyDown={
                                        inModifica
                                            ? (evento) =>
                                                gestisciTastiRapidiAttivita(evento, elemento.id)
                                            : undefined
                                    }
                                >
                                    <div className="card-body p-4 d-flex flex-column justify-content-between gap-3">
                                        <div>
                                            {/* Intestazione con nome del bambino e giorni/orari modificabili sul posto */}
                                            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-3 border-bottom">
                                                {inModifica ? (
                                                    <input
                                                        type="text"
                                                        aria-label="Nome del bambino"
                                                        className="form-control form-control-sm w-auto border-0 border-bottom border-dark rounded-0 bg-transparent px-1 py-0 small fw-bold text-uppercase text-dark shadow-none"
                                                        style={{ maxWidth: "130px" }}
                                                        value={bozzaAttivita.bambino}
                                                        onChange={(evento) =>
                                                            gestisciCambioBozzaAttivita(
                                                                "bambino",
                                                                evento.target.value,
                                                            )
                                                        }
                                                        disabled={inOperazione}
                                                        autoFocus
                                                    />
                                                ) : (
                                                    <span className="small fw-bold text-uppercase text-dark">
                                                        {elemento.bambino}
                                                    </span>
                                                )}

                                                {inModifica ? (
                                                    <input
                                                        type="text"
                                                        aria-label="Giorni e orari attività"
                                                        className="form-control form-control-sm w-auto border-0 border-bottom border-dark rounded-0 bg-transparent px-1 py-0 small fw-semibold text-dark shadow-none"
                                                        style={{ maxWidth: "160px" }}
                                                        value={bozzaAttivita.giorniOrari}
                                                        onChange={(evento) =>
                                                            gestisciCambioBozzaAttivita(
                                                                "giorniOrari",
                                                                evento.target.value,
                                                            )
                                                        }
                                                        disabled={inOperazione}
                                                    />
                                                ) : (
                                                    <span className="small fw-semibold text-dark">
                                                        {elemento.giorniOrari}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Nome dell'attività modificabile direttamente sul carattere */}
                                            {inModifica ? (
                                                <div className="mb-2">
                                                    <input
                                                        type="text"
                                                        aria-label="Nome dell'attività"
                                                        className="form-control border-0 border-bottom border-dark rounded-0 bg-transparent px-0 py-1 h6 fw-bold text-dark shadow-none mb-0"
                                                        value={bozzaAttivita.attivita}
                                                        onChange={(evento) =>
                                                            gestisciCambioBozzaAttivita(
                                                                "attivita",
                                                                evento.target.value,
                                                            )
                                                        }
                                                        disabled={inOperazione}
                                                    />
                                                </div>
                                            ) : (
                                                <h3 className="h6 fw-bold text-dark mb-2">
                                                    {elemento.attivita}
                                                </h3>
                                            )}

                                            {/* Occorrente modificabile sul posto */}
                                            <div className="d-flex flex-wrap align-items-baseline gap-1 small text-secondary mb-2">
                                                <span>Occorrente:</span>
                                                {inModifica ? (
                                                    <input
                                                        type="text"
                                                        aria-label="Occorrente da preparare"
                                                        className="form-control form-control-sm flex-grow-1 border-0 border-bottom border-dark rounded-0 bg-transparent px-1 py-0 small fw-semibold text-dark shadow-none"
                                                        placeholder="Nessuno indicato"
                                                        value={bozzaAttivita.occorrente}
                                                        onChange={(evento) =>
                                                            gestisciCambioBozzaAttivita(
                                                                "occorrente",
                                                                evento.target.value,
                                                            )
                                                        }
                                                        disabled={inOperazione}
                                                    />
                                                ) : (
                                                    <strong className="text-dark">
                                                        {elemento.occorrente || "Nessuno indicato"}
                                                    </strong>
                                                )}
                                            </div>

                                            {/* Note organizzative modificabili sul posto */}
                                            <div className="d-flex flex-wrap align-items-baseline gap-1 small text-secondary mb-0">
                                                <span>Note:</span>
                                                {inModifica ? (
                                                    <input
                                                        type="text"
                                                        aria-label="Note organizzative"
                                                        className="form-control form-control-sm flex-grow-1 border-0 border-bottom border-dark rounded-0 bg-transparent px-1 py-0 small text-dark shadow-none"
                                                        placeholder="Nessuna nota"
                                                        value={bozzaAttivita.note}
                                                        onChange={(evento) =>
                                                            gestisciCambioBozzaAttivita(
                                                                "note",
                                                                evento.target.value,
                                                            )
                                                        }
                                                        disabled={inOperazione}
                                                    />
                                                ) : (
                                                    <span>{elemento.note || "Nessuna nota"}</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Azioni in basso tramite icone essenziali */}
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
                                                            onClick={() =>
                                                                confermaModificaAttivita(elemento.id)
                                                            }
                                                            title="Salva modifiche attività"
                                                            aria-label={`Salva modifiche per ${elemento.attivita}`}
                                                        >
                                                            <IconaConferma />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-dark d-inline-flex align-items-center justify-content-center p-2"
                                                            disabled={inOperazione}
                                                            onClick={annullaModificaAttivita}
                                                            title="Annulla modifica attività"
                                                            aria-label={`Annulla modifica per ${elemento.attivita}`}
                                                        >
                                                            <IconaAnnulla />
                                                        </button>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <span className="small text-secondary">
                                                        Scheda attività
                                                    </span>

                                                    <div className="d-flex align-items-center gap-1">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-dark d-inline-flex align-items-center justify-content-center p-2"
                                                            disabled={inOperazione}
                                                            onClick={() => avviaModificaAttivita(elemento)}
                                                            title="Modifica attività"
                                                            aria-label={`Modifica attività ${elemento.attivita}`}
                                                        >
                                                            <IconaModifica />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-dark d-inline-flex align-items-center justify-content-center p-2"
                                                            disabled={inOperazione}
                                                            onClick={() =>
                                                                gestisciEliminaAttivita(elemento.id)
                                                            }
                                                            title="Elimina attività"
                                                            aria-label={`Elimina attività ${elemento.attivita}`}
                                                        >
                                                            <IconaElimina />
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
