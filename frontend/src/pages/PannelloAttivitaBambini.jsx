// ============================================================================
// PANNELLO ATTIVITÀ BAMBINI (src/pages/PannelloAttivitaBambini.jsx)
// Pagina dedicata alla rotta "/bambini": consente di visualizzare e filtrare
// le attività per singolo bambino, evidenziare giorni/orari, "Occorrente da
// preparare" e note, aggiungere nuove attività e rimuoverle tramite API.
// ============================================================================

import { useState } from "react";
import { useContestoFamiglia } from "../context/accessoContestoFamiglia";
import MessaggioStato from "../components/MessaggioStato";

// Bambini predefiniti nel form, pur lasciando aperta la possibilità di indicarne altri
const BAMBINI_PREDEFINITI = ["Bianca", "Alex"];

export default function PannelloAttivitaBambini() {
    const { attivitaBambini, aggiungiAttivitaBambino, rimuoviAttivitaBambino } =
        useContestoFamiglia();

    // Stati del form per aggiungere una nuova attività
    const [bambinoSelezionato, impostaBambinoSelezionato] = useState("Bianca");
    const [nomeAttivita, impostaNomeAttivita] = useState("");
    const [giorniOrari, impostaGiorniOrari] = useState("");
    const [occorrente, impostaOccorrente] = useState("");
    const [noteAttivita, impostaNoteAttivita] = useState("");

    // Filtro rapido per bambino ("tutti" oppure nome specifico, es. "Bianca", "Alex")
    const [filtroBambino, impostaFiltroBambino] = useState("tutti");

    // Stati di controllo per salvataggio, operazione su singola scheda ed errori locali
    const [inSalvataggio, impostaInSalvataggio] = useState(false);
    const [idAttivitaInCorso, impostaIdAttivitaInCorso] = useState(null);
    const [erroreLocale, impostaErroreLocale] = useState(null);

    // Ricaviamo l'elenco dei bambini presenti tra quelli predefiniti e quelli già registrati
    const elencoBambiniFiltro = Array.from(
        new Set([
            ...BAMBINI_PREDEFINITI,
            ...attivitaBambini.map((voce) => voce.bambino).filter(Boolean),
        ]),
    );

    // Filtra le attività in base al bambino selezionato
    const attivitaFiltrate = attivitaBambini.filter((voce) => {
        if (filtroBambino === "tutti") return true;
        return voce.bambino?.toLowerCase() === filtroBambino.toLowerCase();
    });

    // Gestisce l'invio del form per creare una nuova attività per un bambino
    async function gestisciCreazioneAttivita(evento) {
        evento.preventDefault();
        impostaErroreLocale(null);

        const bambinoPulito = bambinoSelezionato.trim();
        const attivitaPulita = nomeAttivita.trim();
        const giorniOrariPuliti = giorniOrari.trim();
        const occorrentePulito = occorrente.trim();
        const notePulite = noteAttivita.trim();

        if (!bambinoPulito) {
            impostaErroreLocale("Indichi o selezioni il nome del bambino.");
            return;
        }

        if (!attivitaPulita) {
            impostaErroreLocale("Inserisca il nome o la descrizione dell'attività.");
            return;
        }

        if (!giorniOrariPuliti) {
            impostaErroreLocale(
                "Inserisca i giorni e gli orari previsti per l'attività.",
            );
            return;
        }

        if (!occorrentePulito) {
            impostaErroreLocale(
                "Indichi almeno una voce nell'occorrente da preparare.",
            );
            return;
        }

        impostaInSalvataggio(true);
        try {
            await aggiungiAttivitaBambino({
                bambino: bambinoPulito,
                attivita: attivitaPulita,
                giorniOrari: giorniOrariPuliti,
                occorrente: occorrentePulito,
                note: notePulite,
            });

            // Ripuliamo i campi testuali mantenendo pratico il flusso di inserimento
            impostaNomeAttivita("");
            impostaGiorniOrari("");
            impostaOccorrente("");
            impostaNoteAttivita("");
        } catch (errore) {
            impostaErroreLocale(
                "Non è stato possibile salvare l'attività. Verifichi la connessione al server.",
            );
            console.error("Errore creazione attività bambino:", errore);
        } finally {
            impostaInSalvataggio(false);
        }
    }

    // Elimina un'attività esistente
    async function gestisciEliminazioneAttivita(identificativoAttivita) {
        impostaErroreLocale(null);
        impostaIdAttivitaInCorso(identificativoAttivita);

        try {
            await rimuoviAttivitaBambino(identificativoAttivita);
        } catch (errore) {
            impostaErroreLocale("Impossibile eliminare l'attività selezionata.");
            console.error("Errore eliminazione attività bambino:", errore);
        } finally {
            impostaIdAttivitaInCorso(null);
        }
    }

    return (
        <div>
            {/* Intestazione della sezione */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
                <div>
                    <h1 className="h3 fw-bold mb-1">Attività dei Bambini</h1>
                    <p className="text-muted mb-0">
                        Consulti impegni, orari, occorrente da preparare e note per ciascun
                        bambino.
                    </p>
                </div>

                <span className="badge text-bg-light border text-dark align-self-start align-self-md-auto px-3 py-2">
                    Attività totali: {attivitaBambini.length}
                </span>
            </div>

            {/* Messaggio di validazione o errore locale */}
            <MessaggioStato testo={erroreLocale} variante="danger" />

            {/* Form per aggiungere una nuova attività */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                    <h2 className="h5 fw-bold mb-3">Nuova attività per i bambini</h2>

                    <form onSubmit={gestisciCreazioneAttivita} className="row g-3">
                        <div className="col-12 col-md-3">
                            <label htmlFor="campoBambino" className="form-label fw-medium">
                                Bambino
                            </label>
                            <input
                                id="campoBambino"
                                list="suggerimentiBambini"
                                type="text"
                                className="form-control"
                                value={bambinoSelezionato}
                                onChange={(evento) =>
                                    impostaBambinoSelezionato(evento.target.value)
                                }
                                disabled={inSalvataggio}
                            />
                            <datalist id="suggerimentiBambini">
                                {elencoBambiniFiltro.map((nome) => (
                                    <option key={nome} value={nome} />
                                ))}
                            </datalist>
                        </div>

                        <div className="col-12 col-md-5">
                            <label
                                htmlFor="campoNomeAttivita"
                                className="form-label fw-medium"
                            >
                                Attività
                            </label>
                            <input
                                id="campoNomeAttivita"
                                type="text"
                                className="form-control"
                                placeholder="Es. Corso di nuoto, laboratorio musicale..."
                                value={nomeAttivita}
                                onChange={(evento) => impostaNomeAttivita(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-md-4">
                            <label
                                htmlFor="campoGiorniOrari"
                                className="form-label fw-medium"
                            >
                                Giorni e orari
                            </label>
                            <input
                                id="campoGiorniOrari"
                                type="text"
                                className="form-control"
                                placeholder="Es. Martedì e Giovedì · 17:00 - 18:00"
                                value={giorniOrari}
                                onChange={(evento) => impostaGiorniOrari(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label htmlFor="campoOccorrente" className="form-label fw-medium">
                                Occorrente da preparare
                            </label>
                            <input
                                id="campoOccorrente"
                                type="text"
                                className="form-control"
                                placeholder="Es. Costume, cuffia, ciabatte e accappatoio"
                                value={occorrente}
                                onChange={(evento) => impostaOccorrente(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label
                                htmlFor="campoNoteAttivita"
                                className="form-label fw-medium"
                            >
                                Note aggiuntive
                            </label>
                            <input
                                id="campoNoteAttivita"
                                type="text"
                                className="form-control"
                                placeholder="Promemoria orari, accompagnamento o avvisi..."
                                value={noteAttivita}
                                onChange={(evento) => impostaNoteAttivita(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 d-flex justify-content-end pt-1">
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={inSalvataggio}
                            >
                                {inSalvataggio
                                    ? "Salvataggio in corso..."
                                    : "Aggiungi attività"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Filtro rapido per singolo bambino */}
            <div className="d-flex flex-wrap align-items-center gap-2 mb-4">
                <span className="small fw-semibold text-muted me-1">
                    Filtra per bambino:
                </span>
                <button
                    type="button"
                    className={`btn btn-sm ${filtroBambino === "tutti" ? "btn-primary" : "btn-outline-secondary"
                        }`}
                    onClick={() => impostaFiltroBambino("tutti")}
                >
                    Tutti ({attivitaBambini.length})
                </button>

                {elencoBambiniFiltro.map((nomeBambino) => {
                    const conteggioBambino = attivitaBambini.filter(
                        (voce) => voce.bambino?.toLowerCase() === nomeBambino.toLowerCase(),
                    ).length;
                    const attivo =
                        filtroBambino.toLowerCase() === nomeBambino.toLowerCase();

                    return (
                        <button
                            key={nomeBambino}
                            type="button"
                            className={`btn btn-sm ${attivo ? "btn-primary" : "btn-outline-secondary"
                                }`}
                            onClick={() => impostaFiltroBambino(nomeBambino)}
                        >
                            {nomeBambino} ({conteggioBambino})
                        </button>
                    );
                })}
            </div>

            {/* Elenco delle attività filtrate */}
            {attivitaFiltrate.length === 0 ? (
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-4 text-center text-muted">
                        Nessuna attività trovata per il filtro selezionato.
                    </div>
                </div>
            ) : (
                <div className="row g-4">
                    {attivitaFiltrate.map((voce) => {
                        const inOperazione = idAttivitaInCorso === voce.id;

                        return (
                            <div className="col-12 col-md-6 col-xl-4" key={voce.id}>
                                <div className="card border-0 shadow-sm h-100">
                                    <div className="card-body p-4 d-flex flex-column justify-content-between gap-3">
                                        <div>
                                            {/* Nome del bambino e titolo attività */}
                                            <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                                <h2 className="h6 fw-bold mb-0">{voce.attivita}</h2>
                                                <span className="badge text-bg-info text-dark flex-shrink-0">
                                                    {voce.bambino}
                                                </span>
                                            </div>

                                            {/* Giorni e orari */}
                                            <p className="text-muted small mb-3">
                                                <strong>Giorni e orari:</strong> {voce.giorniOrari}
                                            </p>

                                            {/* Campo "Occorrente da preparare" ben evidenziato */}
                                            <div className="p-3 rounded bg-warning-subtle border border-warning-subtle mb-3">
                                                <div className="small fw-bold text-dark mb-1">
                                                    Occorrente da preparare
                                                </div>
                                                <div className="small text-dark">
                                                    {voce.occorrente || "Nessun occorrente indicato"}
                                                </div>
                                            </div>

                                            {/* Note opzionali */}
                                            <div className="p-2 rounded bg-light border">
                                                <small className="text-muted d-block fw-semibold">
                                                    Note
                                                </small>
                                                <small className="text-secondary">
                                                    {voce.note || "Nessuna nota aggiuntiva"}
                                                </small>
                                            </div>
                                        </div>

                                        {/* Azione di eliminazione */}
                                        <div className="pt-2 border-top d-flex justify-content-end">
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger"
                                                disabled={inOperazione}
                                                onClick={() => gestisciEliminazioneAttivita(voce.id)}
                                            >
                                                Elimina
                                            </button>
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
