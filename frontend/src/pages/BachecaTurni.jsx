// ============================================================================
// BACHECA TURNI DOMESTICI (src/pages/BachecaTurni.jsx)
// Pagina dedicata alla rotta "/turni": consente di creare un nuovo turno
// domestico (titolo, data, membro assegnato, stato), modificare qualsiasi
// campo di un turno esistente direttamente sulla scheda, filtrare l'elenco
// per membro o stato, cambiare stato e rimuovere turni con l'API.
// ============================================================================

import { useState } from "react";
import { useContestoFamiglia } from "../context/accessoContestoFamiglia";
import SchedaTurno from "../components/SchedaTurno";
import MessaggioStato from "../components/MessaggioStato";

// Restituisce la data odierna in formato YYYY-MM-DD come valore predefinito del form
function ottieniDataOggiIso() {
    const oggi = new Date();
    const anno = oggi.getFullYear();
    const mese = String(oggi.getMonth() + 1).padStart(2, "0");
    const giorno = String(oggi.getDate()).padStart(2, "0");
    return `${anno}-${mese}-${giorno}`;
}

// Membri della famiglia disponibili per l'assegnazione del turno
const MEMBRI_FAMIGLIA = ["Papà", "Mamma", "Bambini", "Tutti"];

// Singoli assegnatari mostrati come pill di filtro dopo il pulsante generale "Tutti"
const FILTRI_ASSEGNATARI = ["Papà", "Mamma", "Bambini"];

export default function BachecaTurni() {
    const {
        turniDomestici,
        aggiungiTurnoDomestico,
        modificaTurnoDomestico,
        cambiaStatoTurno,
        rimuoviTurnoDomestico,
    } = useContestoFamiglia();

    // Stato del form per la creazione di un nuovo turno domestico
    const [titoloTurno, impostaTitoloTurno] = useState("");
    const [dataTurno, impostaDataTurno] = useState(ottieniDataOggiIso);
    const [assegnatoATurno, impostaAssegnatoATurno] = useState("Papà");
    const [statoTurno, impostaStatoTurno] = useState("da fare");

    // Stati per i filtri rapidi della bacheca
    const [filtroMembro, impostaFiltroMembro] = useState("tutti");
    const [filtroStato, impostaFiltroStato] = useState("tutti");

    // Stati per gestire invio del form, operazioni in corso ed eventuali errori locali
    const [inSalvataggio, impostaInSalvataggio] = useState(false);
    const [idTurnoInCorso, impostaIdTurnoInCorso] = useState(null);
    const [erroreLocale, impostaErroreLocale] = useState(null);

    // Gestisce l'invio del form per aggiungere un nuovo turno tramite API
    async function gestisciCreazioneTurno(evento) {
        evento.preventDefault();
        impostaErroreLocale(null);

        const titoloPulito = titoloTurno.trim();
        if (!titoloPulito) {
            impostaErroreLocale(
                "Inserisca un titolo descrittivo per il turno domestico.",
            );
            return;
        }

        if (!dataTurno) {
            impostaErroreLocale("Selezioni una data valida per il turno.");
            return;
        }

        impostaInSalvataggio(true);
        try {
            await aggiungiTurnoDomestico({
                titolo: titoloPulito,
                data: dataTurno,
                assegnatoA: assegnatoATurno,
                stato: statoTurno,
            });

            // Resettiamo il titolo mantenendo comoda la data selezionata
            impostaTitoloTurno("");
            impostaStatoTurno("da fare");
        } catch (errore) {
            impostaErroreLocale(
                "Non è stato possibile salvare il nuovo turno. Verifichi la connessione al server.",
            );
            console.error("Errore creazione turno:", errore);
        } finally {
            impostaInSalvataggio(false);
        }
    }

    // Salva la modifica completa di un turno esistente tramite il contesto
    async function gestisciModificaTurno(identificativoTurno, datiAggiornati) {
        impostaErroreLocale(null);
        impostaIdTurnoInCorso(identificativoTurno);

        try {
            await modificaTurnoDomestico(identificativoTurno, datiAggiornati);
            return true;
        } catch (errore) {
            impostaErroreLocale(
                "Impossibile salvare le modifiche del turno. Verifichi la connessione al server.",
            );
            console.error("Errore modifica turno:", errore);
            return false;
        } finally {
            impostaIdTurnoInCorso(null);
        }
    }

    // Alterna lo stato di un turno mostrando uno stato di attesa mirato su quel turno
    async function gestisciCambioStato(identificativoTurno, statoAttuale) {
        impostaErroreLocale(null);
        impostaIdTurnoInCorso(identificativoTurno);

        try {
            await cambiaStatoTurno(identificativoTurno, statoAttuale);
        } catch (errore) {
            impostaErroreLocale("Impossibile aggiornare lo stato del turno.");
            console.error("Errore cambio stato turno:", errore);
        } finally {
            impostaIdTurnoInCorso(null);
        }
    }

    // Elimina un turno domestico esistente
    async function gestisciEliminazioneTurno(identificativoTurno) {
        impostaErroreLocale(null);
        impostaIdTurnoInCorso(identificativoTurno);

        try {
            await rimuoviTurnoDomestico(identificativoTurno);
        } catch (errore) {
            impostaErroreLocale("Impossibile eliminare il turno selezionato.");
            console.error("Errore eliminazione turno:", errore);
        } finally {
            impostaIdTurnoInCorso(null);
        }
    }

    // Filtra i turni in base al membro selezionato e allo stato ("tutti", "da fare", "completato")
    const turniFiltrati = turniDomestici.filter((turno) => {
        const corrispondeMembro =
            filtroMembro === "tutti" || turno.assegnatoA === filtroMembro;
        const corrispondeStato =
            filtroStato === "tutti" || turno.stato === filtroStato;
        return corrispondeMembro && corrispondeStato;
    });

    // Conteggi sintetici per avere subito il polso della bacheca
    const turniDaFareCount = turniDomestici.filter(
        (turno) => turno.stato === "da fare",
    ).length;
    const turniCompletatiCount = turniDomestici.filter(
        (turno) => turno.stato === "completato",
    ).length;

    return (
        <div>
            {/* Intestazione della sezione e riepilogo essenziale in stile chiaro/nero */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4 pb-3 border-bottom">
                <div>
                    <h1 className="h4 fw-bold text-dark mb-1">
                        Agenda e Turni Domestici
                    </h1>
                    <p className="text-secondary small mb-0">
                        Organizzi le incombenze quotidiane assegnando compiti, date e stati
                        di avanzamento.
                    </p>
                </div>

                <div className="d-flex flex-wrap gap-3 small fw-semibold text-dark">
                    <span>Da fare: {turniDaFareCount}</span>
                    <span className="text-secondary">·</span>
                    <span>Completati: {turniCompletatiCount}</span>
                </div>
            </div>

            {/* Eventuale messaggio di validazione o errore locale */}
            <MessaggioStato testo={erroreLocale} variante="danger" />

            {/* Form per la creazione di un nuovo turno domestico */}
            <div className="card bg-white mb-4">
                <div className="card-body p-4">
                    <h2 className="h6 fw-bold text-uppercase text-dark pb-2 mb-3 border-bottom">
                        Nuovo Turno Domestico
                    </h2>

                    <form
                        onSubmit={gestisciCreazioneTurno}
                        className="row g-3 align-items-end"
                    >
                        <div className="col-12 col-md-5">
                            <label
                                htmlFor="campoTitoloTurno"
                                className="form-label small fw-semibold text-dark"
                            >
                                Attività / Turno
                            </label>
                            <input
                                id="campoTitoloTurno"
                                type="text"
                                className="form-control border-dark-subtle"
                                placeholder="Es. Fare la spesa, stendere il bucato..."
                                value={titoloTurno}
                                onChange={(evento) => impostaTitoloTurno(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-3">
                            <label
                                htmlFor="campoDataTurno"
                                className="form-label small fw-semibold text-dark"
                            >
                                Data
                            </label>
                            <input
                                id="campoDataTurno"
                                type="date"
                                className="form-control border-dark-subtle"
                                value={dataTurno}
                                onChange={(evento) => impostaDataTurno(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-2">
                            <label
                                htmlFor="campoAssegnatoTurno"
                                className="form-label small fw-semibold text-dark"
                            >
                                Assegnato a
                            </label>
                            <select
                                id="campoAssegnatoTurno"
                                className="form-select border-dark-subtle"
                                value={assegnatoATurno}
                                onChange={(evento) =>
                                    impostaAssegnatoATurno(evento.target.value)
                                }
                                disabled={inSalvataggio}
                            >
                                {MEMBRI_FAMIGLIA.map((membro) => (
                                    <option key={membro} value={membro}>
                                        {membro}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-sm-6 col-md-2">
                            <label
                                htmlFor="campoStatoTurno"
                                className="form-label small fw-semibold text-dark"
                            >
                                Stato iniziale
                            </label>
                            <select
                                id="campoStatoTurno"
                                className="form-select border-dark-subtle"
                                value={statoTurno}
                                onChange={(evento) => impostaStatoTurno(evento.target.value)}
                                disabled={inSalvataggio}
                            >
                                <option value="da fare">Da fare</option>
                                <option value="completato">Completato</option>
                            </select>
                        </div>

                        <div className="col-12 d-flex justify-content-end pt-1">
                            <button
                                type="submit"
                                className="btn btn-dark px-4"
                                disabled={inSalvataggio}
                            >
                                {inSalvataggio ? "Salvataggio in corso..." : "Aggiungi turno"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Barra dei filtri rapidi per membro e per stato */}
            <div className="card bg-white mb-4">
                <div className="card-body p-3 p-md-4">
                    <div className="row g-3 align-items-center">
                        <div className="col-12 col-md-6">
                            <span className="small fw-bold text-uppercase text-dark d-block mb-2">
                                Filtra per persona
                            </span>
                            <div className="d-flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    className={`btn btn-sm rounded-pill px-3 ${filtroMembro === "tutti" ? "btn-dark" : "btn-outline-dark"
                                        }`}
                                    onClick={() => impostaFiltroMembro("tutti")}
                                >
                                    Tutti
                                </button>
                                {FILTRI_ASSEGNATARI.map((membro) => (
                                    <button
                                        key={membro}
                                        type="button"
                                        className={`btn btn-sm rounded-pill px-3 ${filtroMembro === membro ? "btn-dark" : "btn-outline-dark"
                                            }`}
                                        onClick={() => impostaFiltroMembro(membro)}
                                    >
                                        {membro}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="col-12 col-md-6">
                            <span className="small fw-bold text-uppercase text-dark d-block mb-2">
                                Filtra per stato
                            </span>
                            <div className="d-flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    className={`btn btn-sm rounded-pill px-3 ${filtroStato === "tutti" ? "btn-dark" : "btn-outline-dark"
                                        }`}
                                    onClick={() => impostaFiltroStato("tutti")}
                                >
                                    Tutti ({turniDomestici.length})
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-sm rounded-pill px-3 ${filtroStato === "da fare" ? "btn-dark" : "btn-outline-dark"
                                        }`}
                                    onClick={() => impostaFiltroStato("da fare")}
                                >
                                    Da fare ({turniDaFareCount})
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-sm rounded-pill px-3 ${filtroStato === "completato"
                                            ? "btn-dark"
                                            : "btn-outline-dark"
                                        }`}
                                    onClick={() => impostaFiltroStato("completato")}
                                >
                                    Completati ({turniCompletatiCount})
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Elenco dei turni filtrati */}
            {turniFiltrati.length === 0 ? (
                <div className="card bg-white">
                    <div className="card-body p-4 text-center text-secondary">
                        Nessun turno domestico corrisponde ai filtri selezionati.
                    </div>
                </div>
            ) : (
                <div className="row g-4">
                    {turniFiltrati.map((turno) => (
                        <div className="col-12 col-md-6 col-xl-4" key={turno.id}>
                            <SchedaTurno
                                turno={turno}
                                onCambiaStato={gestisciCambioStato}
                                onModificaTurno={gestisciModificaTurno}
                                onEliminaTurno={gestisciEliminazioneTurno}
                                inOperazione={idTurnoInCorso === turno.id}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
