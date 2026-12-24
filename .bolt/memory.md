# Project memory

## Product intent & audience

- App di gestione trasferte lavorative (viaggi di lavoro) con veicoli, tariffe chilometriche mensili e costi/spese documentate; usata da un amministratore che gestisce più persone (es. dipendenti) e le loro macchine aziendali.
- Stack: Vite + React. Genera report mensili (PDF) con trasferte, km e veicolo.
- Database gestito da Bolt: l'utente NON ha accesso al pannello Supabase e non può verificare/configurare backup da lì.

## Brand personality & voice

- Comunicazione in italiano, tono diretto e onesto anche per cattive notizie; spiegazioni passo-passo e piani d'azione numerati.

## Visual design & UX direction

- Operazioni distruttive (es. eliminazione macchina) devono prevedere conferma esplicita con avviso sullo storico collegato.
- Preferire pattern "disattiva/riattiva" alle cancellazioni per entità con storico collegato: entità disattivate restano visibili ma escluse dalle selezioni nuove, con etichetta "Non attiva".
- Le trasferte storiche devono conservare il riferimento alla macchina originaria per report retroattivi corretti.

## Decisions, constraints & rationale

- ⚠️ Incidente: eliminando la macchina di "Vetere Carlo" sono state eliminate a cascata le trasferte collegate e le tariffe km dei mesi precedenti; nessun cestino/soft-delete esisteva. Le spese documentate non sono collegate a cascata e sono rimaste intatte.
- Decisione: disattivazione macchine al posto della cancellazione, con riattivazione possibile; eliminazione bloccata se ci sono trasferte collegate. Il rischio di cancellazioni a cascata è rimosso a livello di app, indipendentemente dai backup.
- Decisione finale: le trasferte di Vetere Carlo perse (settembre–novembre) NON verranno reinserite nell'app — l'ufficio paghe ha i PDF originali come documentazione contabile; reinserimento giudicato inutile e fonte di rischio duplicazioni.
- Pratica consigliata all'utente: scaricare e conservare i PDF mensili in una cartella come copia di sicurezza leggibile di ogni mese chiuso.
- Verifiche sui dati direttamente via database richiedono che il database sia nuovamente raggiungibile; in alternativa l'utente verifica i comportamenti dall'app (disattiva/riattiva, storico).
- Motivazione: preservare l'integrità dello storico per report mensili e rimborsi km.

## Open questions & assumptions

- Istruzioni globali e regole esplicite risiedono in `.bolt/prompt` (se presente) e non vengono duplicate qui.
- Da confermare: verifica da parte dell'utente dei comportamenti disattiva/riattiva e storico nell'app, e correttezza dei report di dicembre.
- Definire la soglia esatta di "trasferte recenti" per bloccare l'eliminazione di una macchina.