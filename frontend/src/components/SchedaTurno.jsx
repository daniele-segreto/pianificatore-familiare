// ============================================================================
// SCHEDA TURNO (src/components/SchedaTurno.jsx)
// Rappresenta un singolo turno domestico all'interno della BachecaTurni,
// permettendo di alternare rapidamente lo stato ("da fare" / "completato")
// oppure di eliminare il turno.
// ============================================================================

export default function SchedaTurno({
    turno,
    onCambiaStato,
    onEliminaTurno,
    inOperazione = false,
}) {
    // Verifichiamo se il turno è già stato completato per applicare stile e badge coerenti
    const completato = turno.stato === "completato";

    return (
        <div
            className={`card border-0 shadow-sm h-100 ${completato ? "bg-light" : "bg-white"
                }`}
        >
            <div className="card-body p-4 d-flex flex-column justify-content-between gap-3">
                <div>
                    {/* Intestazione con badge dello stato e membro assegnato */}
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                        <span
                            className={`badge ${completato ? "text-bg-success" : "text-bg-warning text-dark"
                                }`}
                        >
                            {completato ? "Completato" : "Da fare"}
                        </span>

                        <span className="badge text-bg-primary-subtle text-primary border border-primary-subtle">
                            {turno.assegnatoA}
                        </span>
                    </div>

                    {/* Titolo del turno domestico */}
                    <h3
                        className={`h6 fw-bold mb-2 ${completato
                                ? "text-decoration-line-through text-muted"
                                : "text-dark"
                            }`}
                    >
                        {turno.titolo}
                    </h3>

                    {/* Data programmata del turno */}
                    <p className="text-muted small mb-0">
                        Data prevista: <strong>{turno.data}</strong>
                    </p>
                </div>

                {/* Azioni rapide sul singolo turno */}
                <div className="d-flex justify-content-between align-items-center gap-2 pt-2 border-top">
                    <button
                        type="button"
                        className={`btn btn-sm ${completato ? "btn-outline-secondary" : "btn-success"
                            }`}
                        disabled={inOperazione}
                        onClick={() => onCambiaStato(turno.id, turno.stato)}
                    >
                        {completato ? "Segna da fare" : "Segna completato"}
                    </button>

                    <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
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
