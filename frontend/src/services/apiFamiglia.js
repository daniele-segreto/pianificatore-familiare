// ============================================================================
// SERVIZIO API FAMIGLIA (src/services/apiFamiglia.js)
// Centralizza le chiamate HTTP verso il backend REST.
// In questa fase punta a json-server su http://localhost:3001; in futuro
// potrà essere collegato a Laravel mantenendo invariate le funzioni esportate.
// ============================================================================

// Indirizzo base del server REST mock avviato con "npm run server"
const URL_BASE_API = "http://localhost:3001";

// Funzione ausiliaria condivisa per inviare richieste fetch e gestire errori HTTP
async function eseguiRichiestaHttp(percorsoEndpoint, opzioniRichiesta = {}) {
    // Costruiamo l'URL completo concatenando la base e il percorso della risorsa
    const indirizzoCompleto = `${URL_BASE_API}${percorsoEndpoint}`;

    // Impostiamo l'intestazione JSON e uniamo eventuali opzioni aggiuntive
    const configurazione = {
        headers: {
            "Content-Type": "application/json",
            ...(opzioniRichiesta.headers || {}),
        },
        ...opzioniRichiesta,
    };

    // Eseguiamo la richiesta verso il server
    const rispostaServer = await fetch(indirizzoCompleto, configurazione);

    // Controlliamo che la risposta rientri nei codici di successo HTTP (200-299)
    if (!rispostaServer.ok) {
        throw new Error(
            `Errore di comunicazione con il server (${rispostaServer.status}) su ${percorsoEndpoint}`,
        );
    }

    // Leggiamo il testo della risposta: su alcune DELETE il corpo può essere vuoto
    const testoRisposta = await rispostaServer.text();
    return testoRisposta ? JSON.parse(testoRisposta) : null;
}

// --- TURNI DOMESTICI ---

// Recupera l'elenco completo dei turni domestici
export async function ottieniTurniDomesticiApi() {
    return await eseguiRichiestaHttp("/turniDomestici");
}

// Crea un nuovo turno domestico tramite richiesta POST
export async function creaTurnoDomesticoApi(datiNuovoTurno) {
    return await eseguiRichiestaHttp("/turniDomestici", {
        method: "POST",
        body: JSON.stringify(datiNuovoTurno),
    });
}

// Aggiorna parzialmente un turno esistente tramite richiesta PATCH
export async function aggiornaTurnoDomesticoApi(
    identificativoTurno,
    campiAggiornati,
) {
    return await eseguiRichiestaHttp(`/turniDomestici/${identificativoTurno}`, {
        method: "PATCH",
        body: JSON.stringify(campiAggiornati),
    });
}

// Elimina un turno domestico tramite richiesta DELETE
export async function eliminaTurnoDomesticoApi(identificativoTurno) {
    return await eseguiRichiestaHttp(`/turniDomestici/${identificativoTurno}`, {
        method: "DELETE",
    });
}

// --- MENU SETTIMANALE ---

// Recupera il menu pianificato per i 7 giorni della settimana
export async function ottieniMenuSettimanaleApi() {
    return await eseguiRichiestaHttp("/menuSettimanale");
}

// Aggiorna pranzo, cena o note ingredienti di un giorno tramite richiesta PATCH
export async function aggiornaGiornoMenuApi(
    identificativoGiorno,
    campiGiornoAggiornati,
) {
    return await eseguiRichiestaHttp(`/menuSettimanale/${identificativoGiorno}`, {
        method: "PATCH",
        body: JSON.stringify(campiGiornoAggiornati),
    });
}

// --- SPESE RICORRENTI ---

// Recupera l'elenco delle spese ricorrenti mensili
export async function ottieniSpeseRicorrentiApi() {
    return await eseguiRichiestaHttp("/speseRicorrenti");
}

// Inserisce una nuova spesa ricorrente tramite richiesta POST
export async function creaSpesaRicorrenteApi(datiNuovaSpesa) {
    return await eseguiRichiestaHttp("/speseRicorrenti", {
        method: "POST",
        body: JSON.stringify(datiNuovaSpesa),
    });
}

// Aggiorna una spesa ricorrente (es. importo, scadenza o stato "pagato") tramite richiesta PATCH
export async function aggiornaSpesaRicorrenteApi(
    identificativoSpesa,
    campiSpesaAggiornati,
) {
    return await eseguiRichiestaHttp(`/speseRicorrenti/${identificativoSpesa}`, {
        method: "PATCH",
        body: JSON.stringify(campiSpesaAggiornati),
    });
}

// Elimina una spesa ricorrente tramite richiesta DELETE
export async function eliminaSpesaRicorrenteApi(identificativoSpesa) {
    return await eseguiRichiestaHttp(`/speseRicorrenti/${identificativoSpesa}`, {
        method: "DELETE",
    });
}

// --- ATTIVITÀ BAMBINI ---

// Recupera attività, orari e occorrente per i bambini
export async function ottieniAttivitaBambiniApi() {
    return await eseguiRichiestaHttp("/attivitaBambini");
}

// Inserisce una nuova attività per un bambino tramite richiesta POST
export async function creaAttivitaBambinoApi(datiNuovaAttivita) {
    return await eseguiRichiestaHttp("/attivitaBambini", {
        method: "POST",
        body: JSON.stringify(datiNuovaAttivita),
    });
}

// Aggiorna i dettagli di un'attività dei bambini tramite richiesta PATCH
export async function aggiornaAttivitaBambinoApi(
    identificativoAttivita,
    campiAttivitaAggiornati,
) {
    return await eseguiRichiestaHttp(
        `/attivitaBambini/${identificativoAttivita}`,
        {
            method: "PATCH",
            body: JSON.stringify(campiAttivitaAggiornati),
        },
    );
}

// Elimina un'attività di un bambino tramite richiesta DELETE
export async function eliminaAttivitaBambinoApi(identificativoAttivita) {
    return await eseguiRichiestaHttp(`/attivitaBambini/${identificativoAttivita}`, {
        method: "DELETE",
    });
}