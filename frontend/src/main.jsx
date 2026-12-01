// ============================================================================
// PUNTO DI INGRESSO DELL'APPLICAZIONE (src/main.jsx)
// Carica Bootstrap 5 (CSS e bundle JS per componenti come il menu mobile),
// abilita BrowserRouter di React Router e monta il componente radice App.
// ============================================================================

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

// Foglio di stile e bundle JavaScript di Bootstrap 5
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

// Ritocchi CSS minimali dell'applicazione
import "./index.css";

// Componente radice
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
