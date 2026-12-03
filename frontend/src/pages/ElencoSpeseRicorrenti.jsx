// ============================================================================
// ELENCO SPESE RICORRENTI (src/pages/ElencoSpeseRicorrenti.jsx)
// Pagina dedicata alla rotta "/spese": consente di registrare nuove spese
// mensili fisse, modificare direttamente qualsiasi campo di una spesa sulla
// scheda, alternare lo stato "pagato" / "da pagare", rimuovere voci e
// visualizzare il totale mensile complessivo o il residuo da pagare.
// ============================================================================

import { useState } from "react";
import { useContestoFamiglia } from "../context/accessoContestoFamiglia";
import MessaggioStato from "../components/MessaggioStato";

// Categorie predefinite per organizzare le spese domestiche ricorrenti
const CATEGORIE_SPESA = [
    "Casa e Utenze",
    "Alimentari",
    "Bambini",
    "Trasporti",
    "Abbonamenti e Servizi",
    "Altro",
];

// Formatta un numero in valuta euro leggibile in italiano (es. 120.5 -> "120,50 €")
function formattaEuro(valoreNumerico) {
    const numeroPulito = Number(valoreNumerico) || 0;
    return `${numeroPulito.toFixed(2).replace(".", ",")} €`;
}

// Icona SVG per segnare la spesa come pagata
function IconaPaga() {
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

// Icona SVG per riportare una spesa pagata nello stato "da pagare"
function IconaRipristinaPagamento() {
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

// Icona SVG essenziale per eliminare una spesa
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

export default function ElencoSpeseRicorrenti() {
    const {
        speseRicorrenti,
        aggiungiSpesaRicorrente,
        modificaSpesaRicorrente,
        segnaSpesaPagata,
        rimuoviSpesaRicorrente,
    } = useContestoFamiglia();

    // Stati del form per inserire una nuova spesa ricorrente
    const [voceSpesa, impostaVoceSpesa] = useState("");
    const [importoSpesa, impostaImportoSpesa] = useState("");
    const [scadenzaGiorno, impostaScadenzaGiorno] = useState("15");
    const [categoriaSpesa, impostaCategoriaSpesa] = useState("Casa e Utenze");

    // Stati per la modifica diretta sul posto di una singola scheda spesa
    const [idSpesaInModifica, impostaIdSpesaInModifica] = useState(null);
    const [bozzaSpesa, impostaBozzaSpesa] = useState({
        voce: "",
        importo: "",
        scadenzaGiorno: "1",
        categoria: "Casa e Utenze",
        pagato: false,
    });

    // Stati per feedback visivo e gestione errori
    const [inSalvataggio, impostaInSalvataggio] = useState(false);
    const [idSpesaInCorso, impostaIdSpesaInCorso] = useState(null);
    const [erroreLocale, impostaErroreLocale] = useState(null);

    // Calcola il totale mensile complessivo e l'importo ancora da pagare
    const totaleMensile = speseRicorrenti.reduce(
        (somma, spesa) => somma + (Number(spesa.importo) || 0),
        0,
    );
    const totaleDaPagare = speseRicorrenti
        .filter((spesa) => !spesa.pagato)
        .reduce((somma, spesa) => somma + (Number(spesa.importo) || 0), 0);

    // Valida e crea una nuova spesa ricorrente tramite API
    async function gestisciAggiuntaSpesa(evento) {
        evento.preventDefault();
        impostaErroreLocale(null);

        const vocePulita = voceSpesa.trim();
        const importoNumerico = Number(String(importoSpesa).replace(",", "."));
        const giornoScadenza = Number(scadenzaGiorno);

        if (!vocePulita) {
            impostaErroreLocale("Inserisca il nome della spesa ricorrente.");
            return;
        }

        if (!Number.isFinite(importoNumerico) || importoNumerico <= 0) {
            impostaErroreLocale("Inserisca un importo valido maggiore di zero.");
            return;
        }

        if (
            !Number.isInteger(giornoScadenza) ||
            giornoScadenza < 1 ||
            giornoScadenza > 31
        ) {
            impostaErroreLocale(
                "Il giorno di scadenza deve essere compreso tra 1 e 31.",
            );
            return;
        }

        impostaInSalvataggio(true);
        try {
            await aggiungiSpesaRicorrente({
                voce: vocePulita,
                importo: importoNumerico,
                scadenzaGiorno: giornoScadenza,
                categoria: categoriaSpesa,
                pagato: false,
            });

            impostaVoceSpesa("");
            impostaImportoSpesa("");
            impostaScadenzaGiorno("15");
        } catch (errore) {
            impostaErroreLocale(
                "Impossibile salvare la spesa ricorrente. Verifichi la connessione al server.",
            );
            console.error("Errore aggiunta spesa:", errore);
        } finally {
            impostaInSalvataggio(false);
        }
    }

    // Avvia la modifica diretta sui caratteri della scheda selezionata
    function avviaModificaSpesa(spesa) {
        impostaErroreLocale(null);
        impostaIdSpesaInModifica(spesa.id);
        impostaBozzaSpesa({
            voce: spesa.voce || "",
            importo: String(spesa.importo ?? ""),
            scadenzaGiorno: String(spesa.scadenzaGiorno ?? "1"),
            categoria: spesa.categoria || "Casa e Utenze",
            pagato: Boolean(spesa.pagato),
        });
    }

    // Annulla la modifica diretta senza salvare
    function annullaModificaSpesa() {
        impostaErroreLocale(null);
        impostaIdSpesaInModifica(null);
    }

    // Aggiorna un singolo campo della bozza durante la modifica diretta
    function gestisciCambioBozzaSpesa(nomeCampo, valore) {
        impostaBozzaSpesa((bozzaPrecedente) => ({
            ...bozzaPrecedente,
            [nomeCampo]: valore,
        }));
    }

    // Valida e salva la modifica diretta di una spesa ricorrente
    async function confermaModificaSpesa(identificativoSpesa) {
        impostaErroreLocale(null);

        const vocePulita = bozzaSpesa.voce.trim();
        const importoNumerico = Number(
            String(bozzaSpesa.importo).replace(",", "."),
        );
        const giornoScadenza = Number(bozzaSpesa.scadenzaGiorno);

        if (!vocePulita) {
            impostaErroreLocale("Il nome della spesa non può essere vuoto.");
            return;
        }

        if (!Number.isFinite(importoNumerico) || importoNumerico <= 0) {
            impostaErroreLocale("Inserisca un importo valido maggiore di zero.");
            return;
        }

        if (
            !Number.isInteger(giornoScadenza) ||
            giornoScadenza < 1 ||
            giornoScadenza > 31
        ) {
            impostaErroreLocale(
                "Il giorno di scadenza deve essere compreso tra 1 e 31.",
            );
            return;
        }

        impostaIdSpesaInCorso(identificativoSpesa);
        try {
            await modificaSpesaRicorrente(identificativoSpesa, {
                voce: vocePulita,
                importo: importoNumerico,
                scadenzaGiorno: giornoScadenza,
                categoria: bozzaSpesa.categoria,
                pagato: bozzaSpesa.pagato,
            });
            impostaIdSpesaInModifica(null);
        } catch (errore) {
            impostaErroreLocale(
                "Impossibile aggiornare la spesa ricorrente. Verifichi la connessione al server.",
            );
            console.error("Errore modifica spesa:", errore);
        } finally {
            impostaIdSpesaInCorso(null);
        }
    }

    // Supporta salvataggio rapido con Invio e annullamento rapido con Esc
    function gestisciTastiRapidiSpesa(evento, identificativoSpesa) {
        if (evento.key === "Escape") {
            evento.preventDefault();
            annullaModificaSpesa();
        } else if (evento.key === "Enter" && evento.target.tagName !== "SELECT") {
            evento.preventDefault();
            confermaModificaSpesa(identificativoSpesa);
        }
    }

    // Alterna lo stato pagato / da pagare di una voce
    async function gestisciTogglePagato(identificativoSpesa, statoAttuale) {
        impostaErroreLocale(null);
        impostaIdSpesaInCorso(identificativoSpesa);
        try {
            await segnaSpesaPagata(identificativoSpesa, statoAttuale);
        } catch (errore) {
            impostaErroreLocale("Impossibile aggiornare lo stato di pagamento.");
            console.error("Errore toggle pagato:", errore);
        } finally {
            impostaIdSpesaInCorso(null);
        }
    }

    // Elimina una spesa ricorrente
    async function gestisciEliminaSpesa(identificativoSpesa) {
        impostaErroreLocale(null);
        impostaIdSpesaInCorso(identificativoSpesa);
        try {
            await rimuoviSpesaRicorrente(identificativoSpesa);
            if (idSpesaInModifica === identificativoSpesa) {
                impostaIdSpesaInModifica(null);
            }
        } catch (errore) {
            impostaErroreLocale("Impossibile eliminare la spesa selezionata.");
            console.error("Errore eliminazione spesa:", errore);
        } finally {
            impostaIdSpesaInCorso(null);
        }
    }

    return (
        <div>
            {/* Intestazione della sezione e riepilogo essenziale dei totali */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4 pb-3 border-bottom">
                <div>
                    <h1 className="h4 fw-bold text-dark mb-1">Spese Ricorrenti</h1>
                    <p className="text-secondary small mb-0">
                        Monitori utenze, rate e impegni mensili della famiglia con scadenza
                        e stato di pagamento.
                    </p>
                </div>

                <div className="d-flex flex-wrap gap-3 small fw-semibold text-dark">
                    <span>Totale mese: {formattaEuro(totaleMensile)}</span>
                    <span className="text-secondary">·</span>
                    <span>Da saldare: {formattaEuro(totaleDaPagare)}</span>
                </div>
            </div>

            {/* Messaggio di errore locale */}
            <MessaggioStato testo={erroreLocale} variante="danger" />

            {/* Form per aggiungere una nuova spesa ricorrente */}
            <div className="card bg-white mb-4">
                <div className="card-body p-4">
                    <h2 className="h6 fw-bold text-uppercase text-dark pb-2 mb-3 border-bottom">
                        Nuova Spesa Ricorrente
                    </h2>

                    <form
                        onSubmit={gestisciAggiuntaSpesa}
                        className="row g-3 align-items-end"
                    >
                        <div className="col-12 col-md-4">
                            <label
                                htmlFor="campoVoceSpesa"
                                className="form-label small fw-semibold text-dark"
                            >
                                Voce di spesa
                            </label>
                            <input
                                id="campoVoceSpesa"
                                type="text"
                                className="form-control border-dark-subtle"
                                placeholder="Es. Bolletta luce, affitto, piscina..."
                                value={voceSpesa}
                                onChange={(evento) => impostaVoceSpesa(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-6 col-md-2">
                            <label
                                htmlFor="campoImportoSpesa"
                                className="form-label small fw-semibold text-dark"
                            >
                                Importo (€)
                            </label>
                            <input
                                id="campoImportoSpesa"
                                type="number"
                                step="0.01"
                                min="0.01"
                                className="form-control border-dark-subtle"
                                placeholder="85.00"
                                value={importoSpesa}
                                onChange={(evento) => impostaImportoSpesa(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-6 col-md-2">
                            <label
                                htmlFor="campoScadenzaGiorno"
                                className="form-label small fw-semibold text-dark"
                            >
                                Giorno mese
                            </label>
                            <input
                                id="campoScadenzaGiorno"
                                type="number"
                                min="1"
                                max="31"
                                className="form-control border-dark-subtle"
                                value={scadenzaGiorno}
                                onChange={(evento) =>
                                    impostaScadenzaGiorno(evento.target.value)
                                }
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-md-4">
                            <label
                                htmlFor="campoCategoriaSpesa"
                                className="form-label small fw-semibold text-dark"
                            >
                                Categoria
                            </label>
                            <select
                                id="campoCategoriaSpesa"
                                className="form-select border-dark-subtle"
                                value={categoriaSpesa}
                                onChange={(evento) =>
                                    impostaCategoriaSpesa(evento.target.value)
                                }
                                disabled={inSalvataggio}
                            >
                                {CATEGORIE_SPESA.map((categoria) => (
                                    <option key={categoria} value={categoria}>
                                        {categoria}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 d-flex justify-content-end pt-1">
                            <button
                                type="submit"
                                className="btn btn-dark px-4"
                                disabled={inSalvataggio}
                            >
                                {inSalvataggio ? "Salvataggio..." : "Aggiungi spesa"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Elenco delle spese ricorrenti in griglia pulita e leggibile */}
            {speseRicorrenti.length === 0 ? (
                <div className="card bg-white">
                    <div className="card-body p-4 text-center text-secondary">
                        Nessuna spesa ricorrente registrata al momento.
                    </div>
                </div>
            ) : (
                <div className="row g-4">
                    {speseRicorrenti.map((spesa) => {
                        const inOperazione = idSpesaInCorso === spesa.id;
                        const inModifica = idSpesaInModifica === spesa.id;
                        const pagata = inModifica
                            ? Boolean(bozzaSpesa.pagato)
                            : Boolean(spesa.pagato);

                        return (
                            <div className="col-12 col-md-6 col-xl-4" key={spesa.id}>
                                <div
                                    className={`card h-100 ${pagata ? "bg-light" : "bg-white"}`}
                                    onKeyDown={
                                        inModifica
                                            ? (evento) => gestisciTastiRapidiSpesa(evento, spesa.id)
                                            : undefined
                                    }
                                >
                                    <div className="card-body p-4 d-flex flex-column justify-content-between gap-3">
                                        <div>
                                            {/* Riga superiore: categoria e stato di pagamento, modificabili sul posto */}
                                            <div className="d-flex justify-content-between align-items-center gap-2 pb-2 mb-3 border-bottom">
                                                {inModifica ? (
                                                    <select
                                                        aria-label="Categoria della spesa"
                                                        className="form-select form-select-sm w-auto border-0 border-bottom border-dark rounded-0 bg-transparent px-1 py-0 small fw-semibold text-dark shadow-none"
                                                        value={bozzaSpesa.categoria}
                                                        onChange={(evento) =>
                                                            gestisciCambioBozzaSpesa(
                                                                "categoria",
                                                                evento.target.value,
                                                            )
                                                        }
                                                        disabled={inOperazione}
                                                    >
                                                        {CATEGORIE_SPESA.map((categoria) => (
                                                            <option key={categoria} value={categoria}>
                                                                {categoria}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <span className="small fw-semibold text-dark">
                                                        {spesa.categoria}
                                                    </span>
                                                )}

                                                {inModifica ? (
                                                    <select
                                                        aria-label="Stato di pagamento"
                                                        className="form-select form-select-sm w-auto border-0 border-bottom border-dark rounded-0 bg-transparent px-1 py-0 small fw-semibold text-uppercase text-dark shadow-none"
                                                        value={bozzaSpesa.pagato ? "pagato" : "da_pagare"}
                                                        onChange={(evento) =>
                                                            gestisciCambioBozzaSpesa(
                                                                "pagato",
                                                                evento.target.value === "pagato",
                                                            )
                                                        }
                                                        disabled={inOperazione}
                                                    >
                                                        <option value="da_pagare">Da pagare</option>
                                                        <option value="pagato">Pagato</option>
                                                    </select>
                                                ) : (
                                                    <span
                                                        className={`small fw-semibold text-uppercase ${pagata ? "text-secondary" : "text-dark"
                                                            }`}
                                                    >
                                                        {pagata ? "Pagato" : "Da pagare"}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Voce modificabile direttamente sul carattere */}
                                            {inModifica ? (
                                                <div className="mb-2">
                                                    <input
                                                        type="text"
                                                        aria-label="Voce di spesa"
                                                        className="form-control border-0 border-bottom border-dark rounded-0 bg-transparent px-0 py-1 h6 fw-bold text-dark shadow-none mb-0"
                                                        value={bozzaSpesa.voce}
                                                        onChange={(evento) =>
                                                            gestisciCambioBozzaSpesa(
                                                                "voce",
                                                                evento.target.value,
                                                            )
                                                        }
                                                        disabled={inOperazione}
                                                        autoFocus
                                                    />
                                                </div>
                                            ) : (
                                                <h3 className="h6 fw-bold text-dark mb-2">
                                                    {spesa.voce}
                                                </h3>
                                            )}

                                            {/* Importo modificabile direttamente sul valore */}
                                            <div className="d-flex align-items-baseline gap-2 mb-2">
                                                {inModifica ? (
                                                    <>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            min="0.01"
                                                            aria-label="Importo della spesa in euro"
                                                            className="form-control w-auto border-0 border-bottom border-dark rounded-0 bg-transparent px-1 py-0 h5 fw-bold text-dark shadow-none mb-0"
                                                            style={{ maxWidth: "120px" }}
                                                            value={bozzaSpesa.importo}
                                                            onChange={(evento) =>
                                                                gestisciCambioBozzaSpesa(
                                                                    "importo",
                                                                    evento.target.value,
                                                                )
                                                            }
                                                            disabled={inOperazione}
                                                        />
                                                        <span className="h5 fw-bold text-dark mb-0">€</span>
                                                    </>
                                                ) : (
                                                    <p className="h5 fw-bold text-dark mb-0">
                                                        {formattaEuro(spesa.importo)}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Scadenza mensile modificabile direttamente sul giorno */}
                                            <div className="d-flex align-items-center gap-1 text-secondary small">
                                                <span>Scadenza mensile: giorno</span>
                                                {inModifica ? (
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        max="31"
                                                        aria-label="Giorno di scadenza mensile"
                                                        className="form-control form-control-sm w-auto border-0 border-bottom border-dark rounded-0 bg-transparent px-1 py-0 small fw-semibold text-dark shadow-none"
                                                        style={{ maxWidth: "56px" }}
                                                        value={bozzaSpesa.scadenzaGiorno}
                                                        onChange={(evento) =>
                                                            gestisciCambioBozzaSpesa(
                                                                "scadenzaGiorno",
                                                                evento.target.value,
                                                            )
                                                        }
                                                        disabled={inOperazione}
                                                    />
                                                ) : (
                                                    <strong className="text-dark">
                                                        {spesa.scadenzaGiorno}
                                                    </strong>
                                                )}
                                                <span>di ogni mese</span>
                                            </div>
                                        </div>

                                        {/* Azioni sulla singola spesa tramite icone essenziali */}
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
                                                            onClick={() => confermaModificaSpesa(spesa.id)}
                                                            title="Salva modifiche spesa"
                                                            aria-label={`Salva modifiche per ${spesa.voce}`}
                                                        >
                                                            <IconaConferma />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-dark d-inline-flex align-items-center justify-content-center p-2"
                                                            disabled={inOperazione}
                                                            onClick={annullaModificaSpesa}
                                                            title="Annulla modifica spesa"
                                                            aria-label={`Annulla modifica per ${spesa.voce}`}
                                                        >
                                                            <IconaAnnulla />
                                                        </button>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        type="button"
                                                        className={`btn btn-sm d-inline-flex align-items-center justify-content-center p-2 ${pagata ? "btn-outline-dark" : "btn-dark"
                                                            }`}
                                                        disabled={inOperazione}
                                                        onClick={() =>
                                                            gestisciTogglePagato(spesa.id, spesa.pagato)
                                                        }
                                                        title={
                                                            pagata
                                                                ? "Segna spesa come da pagare"
                                                                : "Segna spesa come pagata"
                                                        }
                                                        aria-label={
                                                            pagata
                                                                ? `Segna ${spesa.voce} come da pagare`
                                                                : `Segna ${spesa.voce} come pagata`
                                                        }
                                                    >
                                                        {pagata ? (
                                                            <IconaRipristinaPagamento />
                                                        ) : (
                                                            <IconaPaga />
                                                        )}
                                                    </button>

                                                    <div className="d-flex align-items-center gap-1">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-dark d-inline-flex align-items-center justify-content-center p-2"
                                                            disabled={inOperazione}
                                                            onClick={() => avviaModificaSpesa(spesa)}
                                                            title="Modifica spesa"
                                                            aria-label={`Modifica spesa ${spesa.voce}`}
                                                        >
                                                            <IconaModifica />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-dark d-inline-flex align-items-center justify-content-center p-2"
                                                            disabled={inOperazione}
                                                            onClick={() => gestisciEliminaSpesa(spesa.id)}
                                                            title="Elimina spesa"
                                                            aria-label={`Elimina spesa ${spesa.voce}`}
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
