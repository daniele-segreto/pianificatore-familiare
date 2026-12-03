// ============================================================================
// CONTESTO GLOBALE FAMIGLIA (src/context/ContestoFamiglia.jsx)
// Esporta esclusivamente il componente Provider FornitoreContestoFamiglia,
// gestendo lo stato condiviso dell'applicazione con useState e useEffect
// (senza Redux) e sincronizzando le modifiche con il servizio API.
// ============================================================================

import { useState, useEffect, useCallback } from "react";
import { ContestoFamiglia } from "./accessoContestoFamiglia";
import {
    ottieniTurniDomesticiApi,
    creaTurnoDomesticoApi,
    aggiornaTurnoDomesticoApi,
    eliminaTurnoDomesticoApi,
    ottieniMenuSettimanaleApi,
    aggiornaGiornoMenuApi,
    ottieniSpeseRicorrentiApi,
    creaSpesaRicorrenteApi,
    aggiornaSpesaRicorrenteApi,
    eliminaSpesaRicorrenteApi,
    ottieniAttivitaBambiniApi,
    creaAttivitaBambinoApi,
    aggiornaAttivitaBambinoApi,
    eliminaAttivitaBambinoApi,
} from "../services/apiFamiglia";

// Componente Provider che custodisce i dati, il caricamento iniziale e le operazioni CRUD
export function FornitoreContestoFamiglia({ children }) {
    // Stati principali delle quattro aree del pianificatore familiare
    const [turniDomestici, impostaTurniDomestici] = useState([]);
    const [menuSettimanale, impostaMenuSettimanale] = useState([]);
    const [speseRicorrenti, impostaSpeseRicorrenti] = useState([]);
    const [attivitaBambini, impostaAttivitaBambini] = useState([]);

    // Stati per feedback visivo di caricamento, errore di rete e messaggi di conferma
    const [inCaricamento, impostaInCaricamento] = useState(true);
    const [erroreServer, impostaErroreServer] = useState(null);
    const [messaggioConferma, impostaMessaggioConferma] = useState(null);

    // Mostra una notifica temporanea (3 secondi) dopo un'operazione completata
    function mostraNotificaConferma(testoAvviso) {
        impostaMessaggioConferma(testoAvviso);
        setTimeout(() => {
            impostaMessaggioConferma(null);
        }, 3000);
    }

    // Carica in parallelo tutte le risorse dal backend mock e aggiorna gli stati
    const caricaDatiFamiglia = useCallback(async () => {
        impostaInCaricamento(true);
        impostaErroreServer(null);

        try {
            const [datiTurni, datiMenu, datiSpese, datiBambini] = await Promise.all([
                ottieniTurniDomesticiApi(),
                ottieniMenuSettimanaleApi(),
                ottieniSpeseRicorrentiApi(),
                ottieniAttivitaBambiniApi(),
            ]);

            impostaTurniDomestici(datiTurni || []);
            impostaMenuSettimanale(datiMenu || []);
            impostaSpeseRicorrenti(datiSpese || []);
            impostaAttivitaBambini(datiBambini || []);
        } catch (errore) {
            impostaErroreServer(
                "Impossibile collegarsi a json-server su http://localhost:3001. Verifichi che 'npm run server' sia attivo.",
            );
            console.error("Errore durante il caricamento dei dati:", errore);
        } finally {
            impostaInCaricamento(false);
        }
    }, []);

    // Al primo montaggio avvia il caricamento tramite callback asincrona
    useEffect(() => {
        let annullato = false;

        async function avviaCaricamentoIniziale() {
            try {
                const [datiTurni, datiMenu, datiSpese, datiBambini] = await Promise.all(
                    [
                        ottieniTurniDomesticiApi(),
                        ottieniMenuSettimanaleApi(),
                        ottieniSpeseRicorrentiApi(),
                        ottieniAttivitaBambiniApi(),
                    ],
                );

                // Evitiamo di aggiornare lo stato se il componente è già stato smontato
                if (annullato) return;

                impostaTurniDomestici(datiTurni || []);
                impostaMenuSettimanale(datiMenu || []);
                impostaSpeseRicorrenti(datiSpese || []);
                impostaAttivitaBambini(datiBambini || []);
                impostaErroreServer(null);
            } catch (errore) {
                if (annullato) return;

                impostaErroreServer(
                    "Impossibile collegarsi a json-server su http://localhost:3001. Verifichi che 'npm run server' sia attivo.",
                );
                console.error("Errore durante il caricamento dei dati:", errore);
            } finally {
                if (!annullato) {
                    impostaInCaricamento(false);
                }
            }
        }

        avviaCaricamentoIniziale();

        // Funzione di pulizia per evitare aggiornamenti su componente smontato
        return () => {
            annullato = true;
        };
    }, []);

    // --- OPERAZIONI TURNI DOMESTICI ---

    // Aggiunge un nuovo turno domestico e aggiorna lo stato locale
    async function aggiungiTurnoDomestico(nuovoTurno) {
        const turnoSalvato = await creaTurnoDomesticoApi(nuovoTurno);
        impostaTurniDomestici((turniPrecedenti) => [
            ...turniPrecedenti,
            turnoSalvato,
        ]);
        mostraNotificaConferma("Turno domestico aggiunto con successo.");
    }

    // Modifica i campi di un turno esistente (titolo, data, assegnatoA, stato)
    async function modificaTurnoDomestico(identificativoTurno, datiAggiornati) {
        const turnoAggiornato = await aggiornaTurnoDomesticoApi(
            identificativoTurno,
            datiAggiornati,
        );

        impostaTurniDomestici((turniPrecedenti) =>
            turniPrecedenti.map((turno) =>
                turno.id === identificativoTurno ? turnoAggiornato : turno,
            ),
        );
        mostraNotificaConferma("Turno domestico aggiornato.");
    }

    // Alterna lo stato di un turno tra "da fare" e "completato"
    async function cambiaStatoTurno(identificativoTurno, statoAttuale) {
        const prossimoStato =
            statoAttuale === "completato" ? "da fare" : "completato";
        const turnoAggiornato = await aggiornaTurnoDomesticoApi(
            identificativoTurno,
            {
                stato: prossimoStato,
            },
        );

        impostaTurniDomestici((turniPrecedenti) =>
            turniPrecedenti.map((turno) =>
                turno.id === identificativoTurno ? turnoAggiornato : turno,
            ),
        );
        mostraNotificaConferma(`Turno segnato come "${prossimoStato}".`);
    }

    // Elimina un turno domestico esistente
    async function rimuoviTurnoDomestico(identificativoTurno) {
        await eliminaTurnoDomesticoApi(identificativoTurno);
        impostaTurniDomestici((turniPrecedenti) =>
            turniPrecedenti.filter((turno) => turno.id !== identificativoTurno),
        );
        mostraNotificaConferma("Turno domestico eliminato.");
    }

    // --- OPERAZIONI MENU SETTIMANALE ---

    // Aggiorna pranzo, cena o note ingredienti di un giorno della settimana
    async function aggiornaPastoSettimanale(
        identificativoGiorno,
        datiAggiornati,
    ) {
        const giornoSalvato = await aggiornaGiornoMenuApi(
            identificativoGiorno,
            datiAggiornati,
        );
        impostaMenuSettimanale((menuPrecedente) =>
            menuPrecedente.map((giorno) =>
                giorno.id === identificativoGiorno ? giornoSalvato : giorno,
            ),
        );
        mostraNotificaConferma(`Menu di ${giornoSalvato.giorno} aggiornato.`);
    }

    // --- OPERAZIONI SPESE RICORRENTI ---

    // Inserisce una nuova spesa ricorrente
    async function aggiungiSpesaRicorrente(nuovaSpesa) {
        const spesaSalvata = await creaSpesaRicorrenteApi(nuovaSpesa);
        impostaSpeseRicorrenti((spesePrecedenti) => [
            ...spesePrecedenti,
            spesaSalvata,
        ]);
        mostraNotificaConferma("Spesa ricorrente aggiunta.");
    }

    // Modifica i campi di una spesa ricorrente (voce, importo, scadenzaGiorno, categoria, pagato)
    async function modificaSpesaRicorrente(identificativoSpesa, datiAggiornati) {
        const spesaAggiornata = await aggiornaSpesaRicorrenteApi(
            identificativoSpesa,
            datiAggiornati,
        );

        impostaSpeseRicorrenti((spesePrecedenti) =>
            spesePrecedenti.map((spesa) =>
                spesa.id === identificativoSpesa ? spesaAggiornata : spesa,
            ),
        );
        mostraNotificaConferma("Spesa ricorrente aggiornata.");
    }

    // Alterna lo stato "pagato" di una spesa ricorrente
    async function segnaSpesaPagata(identificativoSpesa, statoPagatoAttuale) {
        const spesaAggiornata = await aggiornaSpesaRicorrenteApi(
            identificativoSpesa,
            {
                pagato: !statoPagatoAttuale,
            },
        );

        impostaSpeseRicorrenti((spesePrecedenti) =>
            spesePrecedenti.map((spesa) =>
                spesa.id === identificativoSpesa ? spesaAggiornata : spesa,
            ),
        );
        mostraNotificaConferma(
            !statoPagatoAttuale
                ? "Spesa segnata come pagata."
                : "Spesa segnata come da pagare.",
        );
    }

    // Rimuove una spesa ricorrente
    async function rimuoviSpesaRicorrente(identificativoSpesa) {
        await eliminaSpesaRicorrenteApi(identificativoSpesa);
        impostaSpeseRicorrenti((spesePrecedenti) =>
            spesePrecedenti.filter((spesa) => spesa.id !== identificativoSpesa),
        );
        mostraNotificaConferma("Spesa ricorrente eliminata.");
    }

    // --- OPERAZIONI ATTIVITÀ BAMBINI ---

    // Aggiunge una nuova attività o promemoria per un bambino
    async function aggiungiAttivitaBambino(nuovaAttivita) {
        const attivitaSalvata = await creaAttivitaBambinoApi(nuovaAttivita);
        impostaAttivitaBambini((attivitaPrecedenti) => [
            ...attivitaPrecedenti,
            attivitaSalvata,
        ]);
        mostraNotificaConferma("Attività per i bambini aggiunta.");
    }

    // Modifica i campi di un'attività dei bambini (bambino, attivita, giorniOrari, occorrente, note)
    async function modificaAttivitaBambino(
        identificativoAttivita,
        datiAggiornati,
    ) {
        const attivitaAggiornata = await aggiornaAttivitaBambinoApi(
            identificativoAttivita,
            datiAggiornati,
        );

        impostaAttivitaBambini((attivitaPrecedenti) =>
            attivitaPrecedenti.map((attivita) =>
                attivita.id === identificativoAttivita ? attivitaAggiornata : attivita,
            ),
        );
        mostraNotificaConferma("Attività per i bambini aggiornata.");
    }

    // Elimina un'attività dei bambini
    async function rimuoviAttivitaBambino(identificativoAttivita) {
        await eliminaAttivitaBambinoApi(identificativoAttivita);
        impostaAttivitaBambini((attivitaPrecedenti) =>
            attivitaPrecedenti.filter(
                (attivita) => attivita.id !== identificativoAttivita,
            ),
        );
        mostraNotificaConferma("Attività rimossa.");
    }

    // Valore esposto a tutti i componenti figli tramite il Provider
    const valoreContesto = {
        turniDomestici,
        menuSettimanale,
        speseRicorrenti,
        attivitaBambini,
        inCaricamento,
        erroreServer,
        messaggioConferma,
        caricaDatiFamiglia,
        aggiungiTurnoDomestico,
        modificaTurnoDomestico,
        cambiaStatoTurno,
        rimuoviTurnoDomestico,
        aggiornaPastoSettimanale,
        aggiungiSpesaRicorrente,
        modificaSpesaRicorrente,
        segnaSpesaPagata,
        rimuoviSpesaRicorrente,
        aggiungiAttivitaBambino,
        modificaAttivitaBambino,
        rimuoviAttivitaBambino,
    };

    return (
        <ContestoFamiglia.Provider value={valoreContesto}>
            {children}
        </ContestoFamiglia.Provider>
    );
}
