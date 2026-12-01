// ============================================================================
// BARRA DI NAVIGAZIONE (src/components/BarraNavigazione.jsx)
// Fornisce il menu principale responsive con Bootstrap 5 e i collegamenti
// alle rotte dell'applicazione tramite NavLink di react-router-dom.
// ============================================================================

import { NavLink, Link } from "react-router-dom";

// Voci di navigazione principali dell'agenda familiare
const VOCI_MENU = [
    { percorso: "/", etichetta: "Oggi", fineEsatta: true },
    { percorso: "/turni", etichetta: "Turni", fineEsatta: false },
    { percorso: "/menu", etichetta: "Menu", fineEsatta: false },
    { percorso: "/spese", etichetta: "Spese", fineEsatta: false },
    { percorso: "/bambini", etichetta: "Bambini", fineEsatta: false },
];

export default function BarraNavigazione() {
    return (
        <header>
            <nav
                className="navbar navbar-expand-lg bg-white border-bottom shadow-sm sticky-top"
                aria-label="Navigazione principale del pianificatore familiare"
            >
                <div className="container">
                    {/* Marchio / titolo essenziale dell'applicazione */}
                    <Link className="navbar-brand fw-bold text-primary" to="/">
                        Pianificatore Familiare
                    </Link>

                    {/* Pulsante hamburger per schermi piccoli (gestito dal bundle JS di Bootstrap) */}
                    <button
                        className="navbar-toggler"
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
                        <ul className="navbar-nav ms-auto gap-1 pt-2 pt-lg-0">
                            {VOCI_MENU.map((voce) => (
                                <li className="nav-item" key={voce.percorso}>
                                    <NavLink
                                        to={voce.percorso}
                                        end={voce.fineEsatta}
                                        className={({ isActive }) =>
                                            `nav-link px-3 rounded ${isActive
                                                ? "active fw-semibold bg-primary-subtle text-primary"
                                                : "text-secondary"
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
