// ============================================================================
// SCHEDA TURNO (src/components/SchedaTurno.jsx)
// Rappresenta un singolo turno domestico all'interno della BachecaTurni,
// permettendo di alternare rapidamente lo stato ("da fare" / "completato")
// oppure di eliminare il turno, con stile chiaro ed accenti neri.
// ============================================================================

export default function SchedaTurno({
    turno,
    onCambiaStato,
    onEliminaTurno,
    inOperazione = false,
}) {
    // Verifichiamo se il turno è già stato completato per applicare stile coerente
    const completato = turno.stato === "completato";

    return (
        <div className={`card h-100 ${completato ? "bg-light" : "bg-white"}`}>
            <div className="card-body p-4 d-flex flex-column justify-content-between gap-3">
                <div>
                    {/* Intestazione essenziale con stato e membro della famiglia assegnato */}
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-3 border-bottom">
                        <span
                            className={`small fw-semibold text-uppercase ${completato ? "text-secondary" : "text-dark"
                                }`}
                        >
                            {completato ? "Completato" : "Da fare"}
                        </span>

                        <span className="small fw-semibold text-dark">
                            {turno.assegnatoA}
                        </span>
                    </div>

                    {/* Titolo del turno domestico */}
                    <h3
                        className={`h6 fw-bold mb-2 ${completato
                                ? "text-decoration-line-through text-secondary"
                                : "text-dark"
                            }`}
                    >
                        {turno.titolo}
                    </h3>

                    {/* Data programmata del turno */}
                    <p className="text-secondary small mb-0">
                        Data prevista: <strong className="text-dark">{turno.data}</strong>
                    </p>
                </div>

                {/* Azioni rapide sul singolo turno */}
                <div className="d-flex justify-content-between align-items-center gap-2 pt-3 border-top">
                    <button
                        type="button"
                        className={`btn btn-sm ${completato ? "btn-outline-dark" : "btn-dark"
                            }`}
                        disabled={inOperazione}
                        onClick={() => onCambiaStato(turno.id, turno.stato)}
                    >
                        {completato ? "Segna da fare" : "Segna completato"}
                    </button>

                    <button
                        type="button"
                        className="btn btn-sm btn-outline-dark"
                        disabled={inOperazione}
                        onClick={() => onEliminaTurno(turno.id)}
                    >
                        Elimina
                    </button>
                </div>
            </div>
        </div>
    );
}
