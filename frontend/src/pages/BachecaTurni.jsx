// ============================================================================
// BACHECA TURNI DOMESTICI (src/pages/BachecaTurni.jsx)
// Pagina dedicata alla rotta "/turni": consente di creare un nuovo turno
// domestico (titolo, data, membro assegnato, stato), filtrare l'elenco per
// membro o stato, cambiare stato e rimuovere turni sincronizzando con l'API.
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

// Membri della famiglia disponibili per l'assegnazione e il filtro
const MEMBRI_FAMIGLIA = ["Papà", "Mamma", "Bambini", "Tutti"];

export default function BachecaTurni() {
    const {
        turniDomestici,
        aggiungiTurnoDomestico,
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
            {/* Intestazione della sezione e riepilogo numerico */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
                <div>
                    <h1 className="h3 fw-bold mb-1">Agenda e Turni Domestici</h1>
                    <p className="text-muted mb-0">
                        Organizzi le incombenze quotidiane assegnando compiti, date e stati
                        di avanzamento.
                    </p>
                </div>

                <div className="d-flex flex-wrap gap-2">
                    <span className="badge text-bg-warning text-dark px-3 py-2">
                        Da fare: {turniDaFareCount}
                    </span>
                    <span className="badge text-bg-success px-3 py-2">
                        Completati: {turniCompletatiCount}
                    </span>
                </div>
            </div>

            {/* Eventuale messaggio di validazione o errore locale */}
            <MessaggioStato testo={erroreLocale} variante="danger" />

            {/* Form per la creazione di un nuovo turno domestico */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                    <h2 className="h5 fw-bold mb-3">Nuovo turno domestico</h2>

                    <form
                        onSubmit={gestisciCreazioneTurno}
                        className="row g-3 align-items-end"
                    >
                        <div className="col-12 col-md-5">
                            <label
                                htmlFor="campoTitoloTurno"
                                className="form-label fw-medium"
                            >
                                Attività / Turno
                            </label>
                            <input
                                id="campoTitoloTurno"
                                type="text"
                                className="form-control"
                                placeholder="Es. Fare la spesa, stendere il bucato..."
                                value={titoloTurno}
                                onChange={(evento) => impostaTitoloTurno(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-3">
                            <label htmlFor="campoDataTurno" className="form-label fw-medium">
                                Data
                            </label>
                            <input
                                id="campoDataTurno"
                                type="date"
                                className="form-control"
                                value={dataTurno}
                                onChange={(evento) => impostaDataTurno(evento.target.value)}
                                disabled={inSalvataggio}
                            />
                        </div>

                        <div className="col-12 col-sm-6 col-md-2">
                            <label
                                htmlFor="campoAssegnatoTurno"
                                className="form-label fw-medium"
                            >
                                Assegnato a
                            </label>
                            <select
                                id="campoAssegnatoTurno"
                                className="form-select"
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
                            <label htmlFor="campoStatoTurno" className="form-label fw-medium">
                                Stato iniziale
                            </label>
                            <select
                                id="campoStatoTurno"
                                className="form-select"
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
                                className="btn btn-primary"
                                disabled={inSalvataggio}
                            >
                                {inSalvataggio ? "Salvataggio in corso..." : "Aggiungi turno"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Barra dei filtri rapidi per membro e per stato */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-3 p-md-4">
                    <div className="row g-3 align-items-center">
                        <div className="col-12 col-md-6">
                            <span className="small fw-semibold text-muted d-block mb-2">
                                Filtra per membro della famiglia
                            </span>
                            <div className="d-flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    className={`btn btn-sm ${filtroMembro === "tutti"
                                            ? "btn-primary"
                                            : "btn-outline-secondary"
                                        }`}
                                    onClick={() => impostaFiltroMembro("tutti")}
                                >
                                    Tutti
                                </button>
                                {MEMBRI_FAMIGLIA.map((membro) => (
                                    <button
                                        key={membro}
                                        type="button"
                                        className={`btn btn-sm ${filtroMembro === membro
                                                ? "btn-primary"
                                                : "btn-outline-secondary"
                                            }`}
                                        onClick={() => impostaFiltroMembro(membro)}
                                    >
                                        {membro}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="col-12 col-md-6">
                            <span className="small fw-semibold text-muted d-block mb-2">
                                Filtra per stato
                            </span>
                            <div className="d-flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    className={`btn btn-sm ${filtroStato === "tutti"
                                            ? "btn-dark"
                                            : "btn-outline-secondary"
                                        }`}
                                    onClick={() => impostaFiltroStato("tutti")}
                                >
                                    Tutti ({turniDomestici.length})
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-sm ${filtroStato === "da fare"
                                            ? "btn-warning text-dark"
                                            : "btn-outline-secondary"
                                        }`}
                                    onClick={() => impostaFiltroStato("da fare")}
                                >
                                    Da fare ({turniDaFareCount})
                                </button>
                                <button
                                    type="button"
                                    className={`btn btn-sm ${filtroStato === "completato"
                                            ? "btn-success"
                                            : "btn-outline-secondary"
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
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-4 text-center text-muted">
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
