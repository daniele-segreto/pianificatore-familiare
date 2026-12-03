// ============================================================================
// GRIGLIA MENU SETTIMANALE (src/pages/GrigliaMenuSettimanale.jsx)
// Pagina dedicata alla rotta "/menu": visualizza i 7 giorni della settimana
// con Pranzo, Cena e Note ingredienti, permettendo la modifica rapida di un
// singolo giorno alla volta e il salvataggio persistente tramite API.
// ============================================================================

import { useState } from "react";
import { useContestoFamiglia } from "../context/accessoContestoFamiglia";
import MessaggioStato from "../components/MessaggioStato";

export default function GrigliaMenuSettimanale() {
    const { menuSettimanale, aggiornaMenuGiorno } = useContestoFamiglia();

    // Identificativo del giorno attualmente in fase di modifica (null se nessuno)
    const [giornoInModificaId, impostaGiornoInModificaId] = useState(null);

    // Bozza locale dei campi modificabili per il giorno selezionato
    const [bozzaMenu, impostaBozzaMenu] = useState({
        pranzo: "",
        cena: "",
        noteIngredienti: "",
    });

    // Stati per gestire il salvataggio sul server e gli eventuali avvisi/errori
    const [giornoSalvataggioId, impostaGiornoSalvataggioId] = useState(null);
    const [messaggioEsito, impostaMessaggioEsito] = useState(null);
    const [messaggioErrore, impostaMessaggioErrore] = useState(null);

    // Attiva la modalità di modifica per un giorno specifico precompilando i campi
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

    // Aggiorna un singolo campo della bozza in modifica
    function gestisciCambioCampoBozza(nomeCampo, valore) {
        impostaBozzaMenu((bozzaPrecedente) => ({
            ...bozzaPrecedente,
            [nomeCampo]: valore,
        }));
    }

    // Salva su json-server le modifiche del giorno corrente tramite il contesto
    async function gestisciSalvataggioGiorno(evento, voceGiorno) {
        evento.preventDefault();
        impostaMessaggioEsito(null);
        impostaMessaggioErrore(null);
        impostaGiornoSalvataggioId(voceGiorno.id);

        try {
            await aggiornaMenuGiorno(voceGiorno.id, {
                ...voceGiorno,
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

    return (
        <div>
            {/* Intestazione della pagina in stile chiaro con accenti neri */}
            <div className="mb-4 pb-3 border-bottom">
                <h1 className="h4 fw-bold text-dark mb-1">Menu Settimanale</h1>
                <p className="text-secondary small mb-0">
                    Pianifichi pranzi, cene e note ingredienti per tutta la settimana.
                    Clicchi su &ldquo;Modifica&rdquo; sul giorno desiderato.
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
                            <div className="card bg-white h-100">
                                <div className="card-body p-4 d-flex flex-column justify-content-between">
                                    {inModifica ? (
                                        /* Modalità di modifica per il singolo giorno */
                                        <form
                                            onSubmit={(evento) =>
                                                gestisciSalvataggioGiorno(evento, voceGiorno)
                                            }
                                        >
                                            <div className="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom">
                                                <h2 className="h6 fw-bold text-uppercase text-dark mb-0">
                                                    {voceGiorno.giorno}
                                                </h2>
                                                <span className="small fw-semibold text-secondary">
                                                    Modifica
                                                </span>
                                            </div>

                                            <div className="mb-3">
                                                <label
                                                    htmlFor={`pranzo-${voceGiorno.id}`}
                                                    className="form-label small fw-semibold text-dark"
                                                >
                                                    Pranzo
                                                </label>
                                                <input
                                                    id={`pranzo-${voceGiorno.id}`}
                                                    type="text"
                                                    className="form-control form-control-sm border-dark-subtle"
                                                    placeholder="Es. Pasta al pomodoro e insalata"
                                                    value={bozzaMenu.pranzo}
                                                    onChange={(evento) =>
                                                        gestisciCambioCampoBozza(
                                                            "pranzo",
                                                            evento.target.value,
                                                        )
                                                    }
                                                    disabled={inSalvataggio}
                                                />
                                            </div>

                                            <div className="mb-3">
                                                <label
                                                    htmlFor={`cena-${voceGiorno.id}`}
                                                    className="form-label small fw-semibold text-dark"
                                                >
                                                    Cena
                                                </label>
                                                <input
                                                    id={`cena-${voceGiorno.id}`}
                                                    type="text"
                                                    className="form-control form-control-sm border-dark-subtle"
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

                                            <div className="mb-3">
                                                <label
                                                    htmlFor={`note-${voceGiorno.id}`}
                                                    className="form-label small fw-semibold text-dark"
                                                >
                                                    Note ingredienti / spesa
                                                </label>
                                                <textarea
                                                    id={`note-${voceGiorno.id}`}
                                                    rows={2}
                                                    className="form-control form-control-sm border-dark-subtle"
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

                                            <div className="d-flex justify-content-end gap-2 pt-2 border-top">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-dark"
                                                    onClick={annullaModificaGiorno}
                                                    disabled={inSalvataggio}
                                                >
                                                    Annulla
                                                </button>
                                                <button
                                                    type="submit"
                                                    className="btn btn-sm btn-dark"
                                                    disabled={inSalvataggio}
                                                >
                                                    {inSalvataggio ? "Salvataggio..." : "Salva giorno"}
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        /* Modalità di sola lettura */
                                        <>
                                            <div>
                                                <div className="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom">
                                                    <h2 className="h6 fw-bold text-uppercase text-dark mb-0">
                                                        {voceGiorno.giorno}
                                                    </h2>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-dark py-1 px-2"
                                                        onClick={() => avviaModificaGiorno(voceGiorno)}
                                                    >
                                                        Modifica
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
                                        </>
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
