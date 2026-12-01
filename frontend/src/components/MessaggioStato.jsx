// ============================================================================
// MESSAGGIO DI STATO (src/components/MessaggioStato.jsx)
// Componente riutilizzabile per visualizzare conferme, avvisi o errori con
// stile Bootstrap 5 ed eventuale azione di recupero (es. "Riprova connessione").
// ============================================================================

export default function MessaggioStato({
    testo,
    variante = "info",
    testoAzione = null,
    onAzione = null,
}) {
    // Se non c'è alcun testo da mostrare non renderizziamo nulla
    if (!testo) {
        return null;
    }

    // Mappiamo la variante semantica sulla classe di bordo del pulsante associato
    const classeBottoneAzione =
        variante === "danger"
            ? "btn-outline-danger"
            : variante === "success"
                ? "btn-outline-success"
                : "btn-outline-secondary";

    return (
        <div
            className={`alert alert-${variante} d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 shadow-sm mb-4`}
            role="alert"
        >
            <span>{testo}</span>

            {/* Pulsante opzionale per eseguire un'azione rapida (es. riprovare una chiamata API) */}
            {testoAzione && typeof onAzione === "function" && (
                <button
                    type="button"
                    className={`btn btn-sm ${classeBottoneAzione} flex-shrink-0`}
                    onClick={onAzione}
                >
                    {testoAzione}
                </button>
            )}
        </div>
    );
}
