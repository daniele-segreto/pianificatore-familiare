// ============================================================================
// BARRA DI NAVIGAZIONE (src/components/BarraNavigazione.jsx)
// Fornisce il menu principale responsive con Bootstrap 5 e i collegamenti
// alle rotte dell'applicazione tramite NavLink di react-router-dom.
// ============================================================================

import { NavLink, Link } from "react-router-dom";

// Voci di navigazione principali dell'agenda familiare
const VOCI_MENU = [
    { percorso: "/", etichetta: "Oggi", fineEsatta: true },
    { percorso: "/turni", etichetta: "Turni Domestici", fineEsatta: false },
    { percorso: "/menu", etichetta: "Menu Settimanale", fineEsatta: false },
    { percorso: "/spese", etichetta: "Spese Ricorrenti", fineEsatta: false },
    { percorso: "/bambini", etichetta: "Attività Bambini", fineEsatta: false },
];

export default function BarraNavigazione() {
    return (
        <header>
            <nav
                className="navbar navbar-expand-lg bg-white border-bottom sticky-top py-2"
                aria-label="Navigazione principale del pianificatore familiare"
            >
                <div className="container">
                    {/* Marchio / titolo essenziale con riquadro scuro ad alto contrasto */}
                    <Link
                        className="navbar-brand fw-bold text-dark d-flex align-items-center gap-2 py-1"
                        to="/"
                    >
                        <span
                            className="d-inline-flex align-items-center justify-content-center rounded-2 bg-dark text-white fw-bold"
                            style={{ width: "28px", height: "28px", fontSize: "0.85rem" }}
                            aria-hidden="true"
                        >
                            PF
                        </span>
                        <span>Pianificatore Familiare</span>
                    </Link>

                    {/* Pulsante hamburger per schermi piccoli (gestito dal bundle JS di Bootstrap) */}
                    <button
                        className="navbar-toggler border-0 shadow-none"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#menuPianificatoreFamiliare"
                        aria-controls="menuPianificatoreFamiliare"
                        aria-expanded="false"
                        aria-label="Apri o chiudi il menu di navigazione"
                    >
                        <span className="navbar-toggler-icon" />
                    </button>

                    {/* Elenco collassabile delle sezioni */}
                    <div
                        className="collapse navbar-collapse"
                        id="menuPianificatoreFamiliare"
                    >
                        <ul className="navbar-nav ms-auto align-items-lg-center gap-1 pt-3 pt-lg-0">
                            {VOCI_MENU.map((voce) => (
                                <li className="nav-item" key={voce.percorso}>
                                    <NavLink
                                        to={voce.percorso}
                                        end={voce.fineEsatta}
                                        className={({ isActive }) =>
                                            `nav-link px-3 py-2 rounded-2 small ${isActive
                                                ? "active fw-semibold bg-dark text-white"
                                                : "text-dark fw-medium"
                                            }`
                                        }
                                    >
                                        {voce.etichetta}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </nav>
        </header>
    );
}
