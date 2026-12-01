// ============================================================================
// GRIGLIA MENU SETTIMANALE (src/pages/GrigliaMenuSettimanale.jsx)
// Pagina dedicata alla rotta "/menu": visualizza i 7 giorni della settimana
// (Pranzo, Cena e Note ingredienti) e permette di modificarli in modo
// semplice sincronizzando le modifiche con il contesto globale e l'API REST.
// ============================================================================

import { useState } from "react";
import { useContestoFamiglia } from "../context/accessoContestoFamiglia";
import MessaggioStato from "../components/MessaggioStato";

// Ordine canonico dei giorni della settimana per garantire una griglia sempre ordinata
const ORDINE_GIORNI = [
    "Lunedì",
    "Martedì",
    "Mercoledì",
    "Giovedì",
    "Venerdì",
    "Sabato",
    "Domenica",
];

// Restituisce il nome del giorno corrente in italiano con iniziale maiuscola
function ottieniGiornoCorrente() {
    const giorni = [
        "Domenica",
        "Lunedì",
        "Martedì",
        "Mercoledì",
        "Giovedì",
        "Venerdì",
        "Sabato",
    ];
    return giorni[new Date().getDay()];
}

export default function GrigliaMenuSettimanale() {
    const { menuSettimanale, aggiornaPastoSettimanale } = useContestoFamiglia();

    // Identificativo del giorno attualmente in fase di modifica inline
    const [idGiornoInModifica, impostaIdGiornoInModifica] = useState(null);

    // Bozza dei campi modificabili per il giorno selezionato
    const [bozzaPranzo, impostaBozzaPranzo] = useState("");
    const [bozzaCena, impostaBozzaCena] = useState("");
    const [bozzaNoteIngredienti, impostaBozzaNoteIngredienti] = useState("");

    // Stato di salvataggio e messaggi di errore locale in caso di problema di rete
    const [inSalvataggio, impostaInSalvataggio] = useState(false);
    const [erroreLocale, impostaErroreLocale] = useState(null);

    const giornoOggi = ottieniGiornoCorrente();

    // Ordiniamo i giorni secondo Lunedì -> Domenica anche se il backend li restituisse in altro ordine
    const menuOrdinato = [...menuSettimanale].sort((giornoA, giornoB) => {
        const indiceA = ORDINE_GIORNI.indexOf(giornoA.giorno);
        const indiceB = ORDINE_GIORNI.indexOf(giornoB.giorno);
        const pesoA = indiceA === -1 ? ORDINE_GIORNI.length : indiceA;
        const pesoB = indiceB === -1 ? ORDINE_GIORNI.length : indiceB;
        return pesoA - pesoB;
    });

    // Avvia la modifica per uno specifico giorno precompilando i campi con i valori attuali
    function avviaModificaGiorno(voceMenu) {
        impostaErroreLocale(null);
        impostaIdGiornoInModifica(voceMenu.id);
        impostaBozzaPranzo(voceMenu.pranzo || "");
        impostaBozzaCena(voceMenu.cena || "");
        impostaBozzaNoteIngredienti(voceMenu.noteIngredienti || "");
    }

    // Annulla la modifica corrente senza salvare alcun cambiamento
    function annullaModificaGiorno() {
        impostaIdGiornoInModifica(null);
        impostaBozzaPranzo("");
        impostaBozzaCena("");
        impostaBozzaNoteIngredienti("");
        impostaErroreLocale(null);
    }

    // Salva su API e contesto globale i piatti e le note ingredienti del giorno modificato
    async function gestisciSalvataggioGiorno(evento, identificativoGiorno) {
        evento.preventDefault();
        impostaErroreLocale(null);
        impostaInSalvataggio(true);

        try {
            await aggiornaPastoSettimanale(identificativoGiorno, {
                pranzo: bozzaPranzo.trim(),
                cena: bozzaCena.trim(),
                noteIngredienti: bozzaNoteIngredienti.trim(),
            });

            // Chiudiamo la modalità di modifica dopo il salvataggio andato a buon fine
            impostaIdGiornoInModifica(null);
        } catch (errore) {
            impostaErroreLocale(
                "Non è stato possibile aggiornare il menu del giorno. Verifichi la connessione al server.",
            );
            console.error("Errore aggiornamento menu settimanale:", errore);
        } finally {
            impostaInSalvataggio(false);
        }
    }

    return (
        <div>
            {/* Intestazione della sezione */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
                <div>
                    <h1 className="h3 fw-bold mb-1">Menu Settimanale</h1>
                    <p className="text-muted mb-0">
                        Pianifichi pranzi, cene e note ingredienti per tutta la settimana in
                        modo chiaro.
                    </p>
                </div>

                <span className="badge text-bg-light border text-dark align-self-start align-self-md-auto px-3 py-2">
                    Oggi: {giornoOggi}
                </span>
            </div>

            {/* Messaggio di errore locale in caso di mancata sincronizzazione */}
            <MessaggioStato testo={erroreLocale} variante="danger" />

            {/* Griglia dei 7 giorni della settimana */}
            {menuOrdinato.length === 0 ? (
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-4 text-center text-muted">
                        Nessun giorno configurato nel menu settimanale.
                    </div>
                </div>
            ) : (
                <div className="row g-4">
                    {menuOrdinato.map((voceMenu) => {
                        const inModifica = idGiornoInModifica === voceMenu.id;
                        const isOggi =
                            voceMenu.giorno.toLowerCase() === giornoOggi.toLowerCase();

                        return (
                            <div className="col-12 col-md-6 col-xl-4" key={voceMenu.id}>
                                <div
                                    className={`card border-0 shadow-sm h-100 ${isOggi ? "border-start border-4 border-primary" : ""
                                        }`}
                                >
                                    <div className="card-body p-4 d-flex flex-column justify-content-between gap-3">
                                        {/* Intestazione del singolo giorno */}
                                        <div>
                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <h2 className="h5 fw-bold mb-0">{voceMenu.giorno}</h2>
                                                {isOggi && (
                                                    <span className="badge text-bg-primary">Oggi</span>
                                                )}
                                            </div>

                                            {inModifica ? (
                                                /* Modalità modifica inline per pranzo, cena e note ingredienti */
                                                <form
                                                    onSubmit={(evento) =>
                                                        gestisciSalvataggioGiorno(evento, voceMenu.id)
                                                    }
                                                >
                                                    <div className="mb-3">
                                                        <label
                                                            htmlFor={`pranzo-${voceMenu.id}`}
                                                            className="form-label small fw-semibold"
                                                        >
                                                            Pranzo
                                                        </label>
                                                        <input
                                                            id={`pranzo-${voceMenu.id}`}
                                                            type="text"
                                                            className="form-control form-control-sm"
                                                            placeholder="Indichi il piatto del pranzo..."
                                                            value={bozzaPranzo}
                                                            onChange={(evento) =>
                                                                impostaBozzaPranzo(evento.target.value)
                                                            }
                                                            disabled={inSalvataggio}
                                                        />
                                                    </div>

                                                    <div className="mb-3">
                                                        <label
                                                            htmlFor={`cena-${voceMenu.id}`}
                                                            className="form-label small fw-semibold"
                                                        >
                                                            Cena
                                                        </label>
                                                        <input
                                                            id={`cena-${voceMenu.id}`}
                                                            type="text"
                                                            className="form-control form-control-sm"
                                                            placeholder="Indichi il piatto della cena..."
                                                            value={bozzaCena}
                                                            onChange={(evento) =>
                                                                impostaBozzaCena(evento.target.value)
                                                            }
                                                            disabled={inSalvataggio}
                                                        />
                                                    </div>

                                                    <div className="mb-3">
                                                        <label
                                                            htmlFor={`note-${voceMenu.id}`}
                                                            className="form-label small fw-semibold"
                                                        >
                                                            Note ingredienti
                                                        </label>
                                                        <textarea
                                                            id={`note-${voceMenu.id}`}
                                                            rows="2"
                                                            className="form-control form-control-sm"
                                                            placeholder="Promemoria spesa o preparazioni..."
                                                            value={bozzaNoteIngredienti}
                                                            onChange={(evento) =>
                                                                impostaBozzaNoteIngredienti(evento.target.value)
                                                            }
                                                            disabled={inSalvataggio}
                                                        />
                                                    </div>

                                                    <div className="d-flex justify-content-end gap-2">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-secondary"
                                                            onClick={annullaModificaGiorno}
                                                            disabled={inSalvataggio}
                                                        >
                                                            Annulla
                                                        </button>
                                                        <button
                                                            type="submit"
                                                            className="btn btn-sm btn-primary"
                                                            disabled={inSalvataggio}
                                                        >
                                                            {inSalvataggio ? "Salvataggio..." : "Salva"}
                                                        </button>
                                                    </div>
                                                </form>
                                            ) : (
                                                /* Modalità lettura ordinata di pranzo, cena e note ingredienti */
                                                <div>
                                                    <div className="mb-3">
                                                        <span className="badge text-bg-light border text-dark mb-1">
                                                            Pranzo
                                                        </span>
                                                        <p className="mb-0 fw-medium">
                                                            {voceMenu.pranzo || "Non indicato"}
                                                        </p>
                                                    </div>

                                                    <div className="mb-3">
                                                        <span className="badge text-bg-light border text-dark mb-1">
                                                            Cena
                                                        </span>
                                                        <p className="mb-0 fw-medium">
                                                            {voceMenu.cena || "Non indicato"}
                                                        </p>
                                                    </div>

                                                    <div className="p-2 rounded bg-light border">
                                                        <small className="text-muted d-block fw-semibold">
                                                            Note ingredienti
                                                        </small>
                                                        <small className="text-secondary">
                                                            {voceMenu.noteIngredienti ||
                                                                "Nessuna nota inserita"}
                                                        </small>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Pulsante di modifica visibile quando il giorno non è già in editing */}
                                        {!inModifica && (
                                            <div className="pt-2 border-top d-flex justify-content-end">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => avviaModificaGiorno(voceMenu)}
                                                >
                                                    Modifica giorno
                                                </button>
                                            </div>
                                        )}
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
