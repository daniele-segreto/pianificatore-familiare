// ============================================================================
// ACCESSO AL CONTESTO FAMIGLIA (src/context/accessoContestoFamiglia.js)
// Custodisce l'istanza del contesto e l'hook personalizzato useContestoFamiglia.
// Separare questo file da ContestoFamiglia.jsx consente al Fast Refresh di Vite
// di funzionare correttamente e il prefisso "use" rispetta le regole di ESLint.
// ============================================================================

import { createContext, useContext } from "react";

// Contesto condiviso per i dati e le azioni dell'applicazione
export const ContestoFamiglia = createContext(null);

// Hook personalizzato per leggere stato e azioni del contesto in modo sicuro
export function useContestoFamiglia() {
    const contestoCorrente = useContext(ContestoFamiglia);
    
    // Segnaliamo con chiarezza se l'hook viene invocato fuori dal Provider
    if (!contestoCorrente) {
        throw new Error(
            "useContestoFamiglia deve essere usato all'interno di FornitoreContestoFamiglia"
        );
    }
    
    return contestoCorrente;
}