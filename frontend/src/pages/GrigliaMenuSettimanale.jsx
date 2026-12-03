// ============================================================================
// GRIGLIA MENU SETTIMANALE (src/pages/GrigliaMenuSettimanale.jsx)
// Pagina dedicata alla rotta "/menu": visualizza i 7 giorni della settimana
// con Pranzo, Cena e Note ingredienti, permettendo la modifica diretta sul
// posto di un singolo giorno alla volta e il salvataggio persistente su API.
// ============================================================================

import { useState } from "react";
import { useContestoFamiglia } from "../context/accessoContestoFamiglia";
import MessaggioStato from "../components/MessaggioStato";

// Icona SVG essenziale per avviare la modifica diretta (matita)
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

// Icona SVG essenziale per confermare il salvataggio della modifica (spunta)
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

export default function GrigliaMenuSettimanale() {
    // Recuperiamo dal contesto globale l'elenco dei giorni e la funzione di aggiornamento
    const { menuSettimanale, aggiornaPastoSettimanale } = useContestoFamiglia();

    // Identificativo del giorno attualmente in modifica diretta (null se nessuno)
    const [giornoInModificaId, impostaGiornoInModificaId] = useState(null);

    // Bozza locale dei campi modificabili direttamente per il giorno selezionato
    const [bozzaMenu, impostaBozzaMenu] = useState({
        pranzo: "",
        cena: "",
        noteIngredienti: "",
    });

    // Stati per gestire il salvataggio sul server e gli eventuali avvisi/errori
    const [giornoSalvataggioId, impostaGiornoSalvataggioId] = useState(null);
    const [messaggioEsito, impostaMessaggioEsito] = useState(null);
    const [messaggioErrore, impostaMessaggioErrore] = useState(null);

    // Attiva la modifica diretta per un giorno specifico precompilando i campi
    function avviaModificaGiorno(voceGiorno) {
        impostaMessaggioEsito(null);
        impostaMessaggioErrore(null);
        impostaGiornoInModificaId(voceGiorno.id);
        impostaBozzaMenu({
            pranzo: voceGiorno.pranzo || "",
            cena: voceGiorno.cena || "",
            noteIngredienti: voceGiorno.noteIngredienti || "",
        });
    }

    // Annulla la modifica corrente senza salvare modifiche
    function annullaModificaGiorno() {
        impostaGiornoInModificaId(null);
        impostaMessaggioErrore(null);
    }

    // Aggiorna un singolo campo della bozza durante la modifica diretta
    function gestisciCambioCampoBozza(nomeCampo, valore) {
        impostaBozzaMenu((bozzaPrecedente) => ({
            ...bozzaPrecedente,
            [nomeCampo]: valore,
        }));
    }

    // Salva su json-server le modifiche del giorno corrente tramite il contesto
    async function salvaModificaGiorno(voceGiorno) {
        impostaMessaggioEsito(null);
        impostaMessaggioErrore(null);
        impostaGiornoSalvataggioId(voceGiorno.id);

        try {
            await aggiornaPastoSettimanale(voceGiorno.id, {
                pranzo: bozzaMenu.pranzo.trim(),
                cena: bozzaMenu.cena.trim(),
                noteIngredienti: bozzaMenu.noteIngredienti.trim(),
            });

            impostaGiornoInModificaId(null);
            impostaMessaggioEsito(
                `Menu di ${voceGiorno.giorno} aggiornato correttamente.`,
            );
        } catch (errore) {
            impostaMessaggioErrore(
                `Impossibile salvare il menu di ${voceGiorno.giorno}. Riprovi.`,
            );
            console.error("Errore aggiornamento menu giornaliero:", errore);
        } finally {
            impostaGiornoSalvataggioId(null);
        }
    }

    // Gestisce l'invio del form da pulsante o invio su input testuali
    async function gestisciSalvataggioGiorno(evento, voceGiorno) {
        evento.preventDefault();
        await salvaModificaGiorno(voceGiorno);
    }

    // Supporta annullamento con Esc e conferma rapida con Invio (esclusa la textarea note)
    async function gestisciTastiRapidiGiorno(evento, voceGiorno) {
        if (evento.key === "Escape") {
            evento.preventDefault();
            annullaModificaGiorno();
        } else if (evento.key === "Enter" && evento.target.tagName !== "TEXTAREA") {
            evento.preventDefault();
            await salvaModificaGiorno(voceGiorno);
        }
    }

    return (
        <div>
            {/* Intestazione della pagina in stile chiaro con accenti neri */}
            <div className="mb-4 pb-3 border-bottom">
                <h1 className="h4 fw-bold text-dark mb-1">Menu Settimanale</h1>
                <p className="text-secondary small mb-0">
                    Pianifichi pranzi, cene e note ingredienti per tutta la settimana.
                    Clicchi sull&rsquo;icona di modifica sul giorno desiderato.
                </p>
            </div>

            {/* Messaggi di conferma o errore */}
            <MessaggioStato testo={messaggioEsito} variante="success" />
            <MessaggioStato testo={messaggioErrore} variante="danger" />

            {/* Griglia responsive dei 7 giorni */}
            <div className="row g-4">
                {menuSettimanale.map((voceGiorno) => {
                    const inModifica = giornoInModificaId === voceGiorno.id;
                    const inSalvataggio = giornoSalvataggioId === voceGiorno.id;

                    return (
                        <div className="col-12 col-md-6 col-xl-4" key={voceGiorno.id}>
                            <div
                                className="card bg-white h-100"
                                onKeyDown={
                                    inModifica
                                        ? (evento) => gestisciTastiRapidiGiorno(evento, voceGiorno)
                                        : undefined
                                }
                            >
                                <div className="card-body p-4 d-flex flex-column justify-content-between">
                                    {inModifica ? (
                                        /* Modalità di modifica diretta sul posto per il singolo giorno */
                                        <form
                                            onSubmit={(evento) =>
                                                gestisciSalvataggioGiorno(evento, voceGiorno)
                                            }
                                            className="d-flex flex-column justify-content-between h-100 gap-3"
                                        >
                                            <div>
                                                <div className="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom">
                                                    <h2 className="h6 fw-bold text-uppercase text-dark mb-0">
                                                        {voceGiorno.giorno}
                                                    </h2>
                                                    <span className="small text-secondary fst-italic">
                                                        Modifica diretta
                                                    </span>
                                                </div>

                                                <div className="small">
                                                    <div className="py-2 border-bottom">
                                                        <label
                                                            htmlFor={`pranzo-${voceGiorno.id}`}
                                                            className="fw-bold text-uppercase text-secondary d-block mb-1"
                                                        >
                                                            Pranzo
                                                        </label>
                                                        <input
                                                            id={`pranzo-${voceGiorno.id}`}
                                                            type="text"
                                                            className="form-control form-control-sm border-0 border-bottom border-dark rounded-0 bg-transparent px-0 py-1 fw-medium text-dark shadow-none"
                                                            placeholder="Es. Pasta al pomodoro e insalata"
                                                            value={bozzaMenu.pranzo}
                                                            onChange={(evento) =>
                                                                gestisciCambioCampoBozza(
                                                                    "pranzo",
                                                                    evento.target.value,
                                                                )
                                                            }
                                                            disabled={inSalvataggio}
                                                            autoFocus
                                                        />
                                                    </div>

                                                    <div className="py-2 border-bottom">
                                                        <label
                                                            htmlFor={`cena-${voceGiorno.id}`}
                                                            className="fw-bold text-uppercase text-secondary d-block mb-1"
                                                        >
                                                            Cena
                                                        </label>
                                                        <input
                                                            id={`cena-${voceGiorno.id}`}
                                                            type="text"
                                                            className="form-control form-control-sm border-0 border-bottom border-dark rounded-0 bg-transparent px-0 py-1 fw-medium text-dark shadow-none"
                                                            placeholder="Es. Minestrone di verdure e pane"
                                                            value={bozzaMenu.cena}
                                                            onChange={(evento) =>
                                                                gestisciCambioCampoBozza(
                                                                    "cena",
                                                                    evento.target.value,
                                                                )
                                                            }
                                                            disabled={inSalvataggio}
                                                        />
                                                    </div>

                                                    <div className="pt-2">
                                                        <label
                                                            htmlFor={`note-${voceGiorno.id}`}
                                                            className="fw-bold text-uppercase text-secondary d-block mb-1"
                                                        >
                                                            Note ingredienti
                                                        </label>
                                                        <textarea
                                                            id={`note-${voceGiorno.id}`}
                                                            rows={2}
                                                            className="form-control form-control-sm border-0 border-bottom border-dark rounded-0 bg-transparent px-0 py-1 text-secondary shadow-none"
                                                            placeholder="Es. Verificare passata, zucchine e pane fresco"
                                                            value={bozzaMenu.noteIngredienti}
                                                            onChange={(evento) =>
                                                                gestisciCambioCampoBozza(
                                                                    "noteIngredienti",
                                                                    evento.target.value,
                                                                )
                                                            }
                                                            disabled={inSalvataggio}
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Azioni essenziali tramite icone per salvare o annullare */}
                                            <div className="d-flex justify-content-end align-items-center gap-1 pt-3 border-top">
                                                <button
                                                    type="submit"
                                                    className="btn btn-sm btn-dark d-inline-flex align-items-center justify-content-center p-2"
                                                    disabled={inSalvataggio}
                                                    title="Salva modifiche del giorno"
                                                    aria-label={`Salva menu di ${voceGiorno.giorno}`}
                                                >
                                                    <IconaConferma />
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-dark d-inline-flex align-items-center justify-content-center p-2"
                                                    disabled={inSalvataggio}
                                                    onClick={annullaModificaGiorno}
                                                    title="Annulla modifica del giorno"
                                                    aria-label={`Annulla modifica menu di ${voceGiorno.giorno}`}
                                                >
                                                    <IconaAnnulla />
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        /* Modalità di sola lettura */
                                        <div>
                                            <div className="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom">
                                                <h2 className="h6 fw-bold text-uppercase text-dark mb-0">
                                                    {voceGiorno.giorno}
                                                </h2>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-dark d-inline-flex align-items-center justify-content-center p-2"
                                                    onClick={() => avviaModificaGiorno(voceGiorno)}
                                                    title={`Modifica menu di ${voceGiorno.giorno}`}
                                                    aria-label={`Modifica menu di ${voceGiorno.giorno}`}
                                                >
                                                    <IconaModifica />
                                                </button>
                                            </div>

                                            <div className="small">
                                                <div className="py-2 border-bottom">
                                                    <span className="fw-bold text-uppercase text-secondary d-block mb-1">
                                                        Pranzo
                                                    </span>
                                                    <p className="mb-0 fw-medium text-dark">
                                                        {voceGiorno.pranzo || (
                                                            <span className="text-secondary fst-italic">
                                                                Non impostato
                                                            </span>
                                                        )}
                                                    </p>
                                                </div>

                                                <div className="py-2 border-bottom">
                                                    <span className="fw-bold text-uppercase text-secondary d-block mb-1">
                                                        Cena
                                                    </span>
                                                    <p className="mb-0 fw-medium text-dark">
                                                        {voceGiorno.cena || (
                                                            <span className="text-secondary fst-italic">
                                                                Non impostata
                                                            </span>
                                                        )}
                                                    </p>
                                                </div>

                                                <div className="pt-2">
                                                    <span className="fw-bold text-uppercase text-secondary d-block mb-1">
                                                        Note ingredienti
                                                    </span>
                                                    <p className="mb-0 text-secondary">
                                                        {voceGiorno.noteIngredienti || (
                                                            <span className="fst-italic">Nessuna nota</span>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
