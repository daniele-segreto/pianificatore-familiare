// ============================================================================
// ELENCO SPESE RICORRENTI (src/pages/ElencoSpeseRicorrenti.jsx)
// Pagina dedicata alla rotta "/spese": consente di inserire una nuova spesa
// fissa mensile, visualizzare totale mensile e totale ancora da pagare,
// alternare rapidamente lo stato "pagato" / "da pagare" ed eliminare spese.
// ============================================================================

import { useState } from "react";
import { useContestoFamiglia } from "../context/accessoContestoFamiglia";
import MessaggioStato from "../components/MessaggioStato";

// Categorie principali per raggruppare o leggere con immediatezza le spese fisse
const CATEGORIE_SPESE = [
    "Casa",
    "Utenze",
    "Scuola",
    "Trasporti",
    "Salute",
    "Altro",
];

export default function ElencoSpeseRicorrenti() {
    const {
        speseRicorrenti,
        aggiungiSpesaRicorrente,
        segnaSpesaPagata,
        rimuoviSpesaRicorrente,
    } = useContestoFamiglia();

    // Stati del form per l'inserimento di una nuova spesa ricorrente
    const [voceSpesa, impostaVoceSpesa] = useState("");
    const [importoSpesa, impostaImportoSpesa] = useState("");
    const [scadenzaGiornoSpesa, impostaScadenzaGiornoSpesa] = useState("15");
    const [categoriaSpesa, impostaCategoriaSpesa] = useState("Utenze");
    const [pagatoIniziale, impostaPagatoIniziale] = useState(false);

    // Filtro rapido per visualizzare tutte le spese, solo da pagare o solo pagate
    const [filtroStatoSpesa, impostaFiltroStatoSpesa] = useState("tutte");

    // Stati di controllo per salvataggio, operazione su singola riga ed errori locali
    const [inSalvataggio, impostaInSalvataggio] = useState(false);
    const [idSpesaInCorso, impostaIdSpesaInCorso] = useState(null);
    const [erroreLocale, impostaErroreLocale] = useState(null);

    // Calcolo del totale mensile complessivo e del totale ancora da saldare
    const totaleMensile = speseRicorrenti.reduce(
        (somma, spesa) => somma + Number(spesa.importo || 0),
        0,
    );

    const speseDaPagare = speseRicorrenti.filter((spesa) => !spesa.pagato);
    const totaleDaPagare = speseDaPagare.reduce(
        (somma, spesa) => somma + Number(spesa.importo || 0),
        0,
    );

    const spesePagateCount = speseRicorrenti.length - speseDaPagare.length;

    // Filtra le spese in base al filtro selezionato ("tutte", "da-pagare", "pagate")
    const speseFiltrate = speseRicorrenti.filter((spesa) => {
        if (filtroStatoSpesa === "da-pagare") return !spesa.pagato;
        if (filtroStatoSpesa === "pagate") return Boolean(spesa.pagato);
        return true;
    });

    // Gestisce l'invio del form per creare una nuova spesa ricorrente su json-server
    async function gestisciCreazioneSpesa(evento) {
        evento.preventDefault();
        impostaErroreLocale(null);

        const vocePulita = voceSpesa.trim();
        const importoNumerico = Number(String(importoSpesa).replace(",", "."));
        const giornoNumerico = Number(scadenzaGiornoSpesa);

        if (!vocePulita) {
            impostaErroreLocale(
                "Inserisca una voce descrittiva per la spesa ricorrente.",
            );
            return;
        }

        if (Number.isNaN(importoNumerico) || importoNumerico <= 0) {
            impostaErroreLocale("Inserisca un importo numerico maggiore di zero.");
            return;
        }

        if (
            Number.isNaN(giornoNumerico) ||
            giornoNumerico < 1 ||
            giornoNumerico > 31
        ) {
            impostaErroreLocale(
                "Inserisca un giorno di scadenza mensile valido (da 1 a 31).",
            );
            return;
        }

        impostaInSalvataggio(true);
        try {
            await aggiungiSpesaRicorrente({
                voce: vocePulita,
                importo: importoNumerico,
                scadenzaGiorno: giornoNumerico,
                categoria: categoriaSpesa,
                pagato: pagatoIniziale,
            });

            // Ripristiniamo i campi del form lasciando pronti i valori predefiniti più comodi
            impostaVoceSpesa("");
            impostaImportoSpesa("");
            impostaScadenzaGiornoSpesa("15");
            impostaCategoriaSpesa("Utenze");
            impostaPagatoIniziale(false);
        } catch (errore) {
            impostaErroreLocale(
                "Non è stato possibile salvare la spesa ricorrente. Verifichi la connessione al server.",
            );
            console.error("Errore creazione spesa ricorrente:", errore);
        } finally {
            impostaInSalvataggio(false);
        }
    }

    // Alterna lo stato "pagato" / "da pagare" su una singola spesa
    async function gestisciTogglePagato(identificativoSpesa, statoPagatoAttuale) {
        impostaErroreLocale(null);
        impostaIdSpesaInCorso(identificativoSpesa);

        try {
            await segnaSpesaPagata(identificativoSpesa, statoPagatoAttuale);
        } catch (errore) {
            impostaErroreLocale(
                "Impossibile aggiornare lo stato di pagamento della spesa.",
            );
            console.error("Errore aggiornamento stato spesa:", errore);
        } finally {
            impostaIdSpesaInCorso(null);
        }
    }

    // Elimina una spesa ricorrente esistente
    async function gestisciEliminazioneSpesa(identificativoSpesa) {
        impostaErroreLocale(null);
        impostaIdSpesaInCorso(identificativoSpesa);

        try {
            await rimuoviSpesaRicorrente(identificativoSpesa);
        } catch (errore) {
            impostaErroreLocale("Impossibile eliminare la spesa selezionata.");
            console.error("Errore eliminazione spesa:", errore);
        } finally {
            impostaIdSpesaInCorso(null);
        }
    }

    return (
        <div>
            {/* Intestazione della sezione */}
            <div className="mb-4">
                <h1 className="h3 fw-bold mb-1">Spese Ricorrenti</h1>
                <p className="text-muted mb-0">
                    Tenga sotto controllo le uscite fisse mensili, le scadenze e gli
                    importi ancora da saldare.
                </p>
            </div>

            {/* Messaggio di validazione o errore locale */}
            <MessaggioStato testo={erroreLocale} variante="danger" />

            {/* Riepilogo sintetico: totale mensile e totale ancora da pagare */}
            <div className="row g-4 mb-4">
                <div className="col-12 col-md-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                            <span className="small text-muted fw-semibold d-block mb-1">
                                Totale mensile previsto
                            </span>
                            <div className="h4 fw-bold mb-1">
                                € {totaleMensile.toFixed(2)}
                            </div>
                            <small className="text-muted">
                                Su {speseRicorrenti.length}{" "}
                                {speseRicorrenti.length === 1
                                    ? "voce registrata"
                                    : "voci registrate"}
                            </small>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                                <span className="small text-muted fw-semibold">
                                    Totale ancora da pagare
                                </span>
                                <span className="badge text-bg-warning text-dark">
                                    {speseDaPagare.length} in sospeso
                                </span>
                            </div>
                            <div className="h4 fw-bold text-dark mb-1">
                                € {totaleDaPagare.toFixed(2)}
                            </div>
                            <small className="text-muted">
                                Già pagate: {spesePagateCount} · Da saldare:{" "}
                                {speseDaPagare.length}
                            </small>
                        </div>
                    </div>
                </div>
            </div>

            {/* Form per l'inserimento di una nuova spesa fissa */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                    <h2 className="h5 fw-bold mb-3">Nuova spesa ricorrente</h2>

                    <form
                        onSubmit={gestisciCreazioneSpesa}
                        className="row g-3 align-items-end"
                    >
                        <div className="col-12 col-md-4">
                            <label htmlFor="campoVoceSpesa" className="form-label fw-medium">
                                Voce di spesa
                            </label>
                            <input
                                id="campoVoceSpesa"
                                type="text"
                                className="form-control"
                                placeholder="Es. Bolletta acqua, abbonamento palestra..."
                                value={voceSpesa}
                                onChange={(evento) => impostaVoceSpesa(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-2">
                            <label
                                htmlFor="campoImportoSpesa"
                                className="form-label fw-medium"
                            >
                                Importo (€)
                            </label>
                            <input
                                id="campoImportoSpesa"
                                type="number"
                                step="0.01"
                                min="0.01"
                                className="form-control"
                                placeholder="0.00"
                                value={importoSpesa}
                                onChange={(evento) => impostaImportoSpesa(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-2">
                            <label
                                htmlFor="campoScadenzaSpesa"
                                className="form-label fw-medium"
                            >
                                Giorno scadenza
                            </label>
                            <input
                                id="campoScadenzaSpesa"
                                type="number"
                                min="1"
                                max="31"
                                className="form-control"
                                value={scadenzaGiornoSpesa}
                                onChange={(evento) =>
                                    impostaScadenzaGiornoSpesa(evento.target.value)
                                }
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-2">
                            <label
                                htmlFor="campoCategoriaSpesa"
                                className="form-label fw-medium"
                            >
                                Categoria
                            </label>
                            <select
                                id="campoCategoriaSpesa"
                                className="form-select"
                                value={categoriaSpesa}
                                onChange={(evento) =>
                                    impostaCategoriaSpesa(evento.target.value)
                                }
                                disabled={inSalvataggio}
                            >
                                {CATEGORIE_SPESE.map((categoria) => (
                                    <option key={categoria} value={categoria}>
                                        {categoria}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-sm-6 col-md-2">
                            <div className="form-check pb-2">
                                <input
                                    id="campoPagatoIniziale"
                                    type="checkbox"
                                    className="form-check-input"
                                    checked={pagatoIniziale}
                                    onChange={(evento) =>
                                        impostaPagatoIniziale(evento.target.checked)
                                    }
                                    disabled={inSalvataggio}
                                />
                                <label
                                    htmlFor="campoPagatoIniziale"
                                    className="form-check-label fw-medium"
                                >
                                    Già pagata
                                </label>
                            </div>
                        </div>

                        <div className="col-12 d-flex justify-content-end pt-1">
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={inSalvataggio}
                            >
                                {inSalvataggio ? "Salvataggio in corso..." : "Aggiungi spesa"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Filtri rapidi per stato di pagamento */}
            <div className="d-flex flex-wrap gap-2 mb-3">
                <button
                    type="button"
                    className={`btn btn-sm ${filtroStatoSpesa === "tutte" ? "btn-dark" : "btn-outline-secondary"
                        }`}
                    onClick={() => impostaFiltroStatoSpesa("tutte")}
                >
                    Tutte ({speseRicorrenti.length})
                </button>
                <button
                    type="button"
                    className={`btn btn-sm ${filtroStatoSpesa === "da-pagare"
                            ? "btn-warning text-dark"
                            : "btn-outline-secondary"
                        }`}
                    onClick={() => impostaFiltroStatoSpesa("da-pagare")}
                >
                    Da pagare ({speseDaPagare.length})
                </button>
                <button
                    type="button"
                    className={`btn btn-sm ${filtroStatoSpesa === "pagate"
                            ? "btn-success"
                            : "btn-outline-secondary"
                        }`}
                    onClick={() => impostaFiltroStatoSpesa("pagate")}
                >
                    Pagate ({spesePagateCount})
                </button>
            </div>

            {/* Elenco delle spese ricorrenti */}
            {speseFiltrate.length === 0 ? (
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-4 text-center text-muted">
                        Nessuna spesa ricorrente visualizzata con il filtro selezionato.
                    </div>
                </div>
            ) : (
                <div className="row g-3">
                    {speseFiltrate.map((spesa) => {
                        const isPagata = Boolean(spesa.pagato);
                        const inOperazione = idSpesaInCorso === spesa.id;

                        return (
                            <div className="col-12" key={spesa.id}>
                                <div
                                    className={`card border-0 shadow-sm ${isPagata ? "bg-light" : "bg-white"
                                        }`}
                                >
                                    <div className="card-body p-3 p-md-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                                        <div>
                                            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                                                <h2
                                                    className={`h6 fw-bold mb-0 ${isPagata
                                                            ? "text-decoration-line-through text-muted"
                                                            : ""
                                                        }`}
                                                >
                                                    {spesa.voce}
                                                </h2>
                                                <span className="badge text-bg-light border text-dark">
                                                    {spesa.categoria}
                                                </span>
                                                <span
                                                    className={`badge ${isPagata
                                                            ? "text-bg-success"
                                                            : "text-bg-warning text-dark"
                                                        }`}
                                                >
                                                    {isPagata ? "Pagata" : "Da pagare"}
                                                </span>
                                            </div>

                                            <small className="text-muted">
                                                Scadenza mensile: giorno{" "}
                                                <strong>{spesa.scadenzaGiorno}</strong>
                                            </small>
                                        </div>

                                        <div className="d-flex flex-wrap align-items-center justify-content-between justify-content-md-end gap-3">
                                            <span className="fs-6 fw-bold">
                                                € {Number(spesa.importo || 0).toFixed(2)}
                                            </span>

                                            <div className="d-flex gap-2">
                                                <button
                                                    type="button"
                                                    className={`btn btn-sm ${isPagata ? "btn-outline-secondary" : "btn-success"
                                                        }`}
                                                    disabled={inOperazione}
                                                    onClick={() =>
                                                        gestisciTogglePagato(spesa.id, isPagata)
                                                    }
                                                >
                                                    {isPagata ? "Segna da pagare" : "Segna pagata"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-danger"
                                                    disabled={inOperazione}
                                                    onClick={() => gestisciEliminazioneSpesa(spesa.id)}
                                                >
                                                    Elimina
                                                </button>
                                            </div>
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
