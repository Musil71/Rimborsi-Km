# Project memory

## Product intent & audience

- App di gestione trasferte lavorative (viaggi di lavoro) con veicoli, tariffe chilometriche mensili e costi/spese documentate; usata da un amministratore che gestisce più persone (es. dipendenti) e le loro macchine aziendali.
- Stack: Vite + React. Genera report mensili (PDF) con trasferte, km e veicolo.
- Database gestito da Bolt: l'utente NON ha accesso al pannello Supabase e non può verificare/configurare backup da lì.

## Brand personality & voice

- Comunicazione in italiano, tono diretto e onesto anche per cattive notizie; spiegazioni passo-passo e piani d'azione numerati.

## Visual design & UX direction

- Operazioni distruttive (es. eliminazione macchina) devono prevedere conferma esplicita con avviso sullo storico collegato.
- Preferire pattern "disattiva/riattiva" alle cancellazioni per entità con storico collegato: entità disattivate restano visibili ma escluse dalle selezioni nuove (es. menu veicoli nelle nuove trasferte), con etichetta "Non attiva".
- Le trasferte storiche devono conservare il riferimento alla macchina originaria per report retroattivi corretti.

## Decisions, constraints & rationale

- ⚠️ Incidente: eliminando la macchina di "Vetere Carlo" sono state eliminate a cascata le trasferte collegate e le tariffe km dei mesi precedenti; nessun cestino/soft-delete esiste, recupero possibile solo da PDF stampati (reinserimento manuale) o da backup, non garantiti su database Bolt/Supabase piano gratuito.
- Decisione: implementare disattivazione macchine al posto della cancellazione, con riattivazione possibile.
- Decisione: eliminazione macchina bloccata se ha trasferte collegate; l'app offre la disattivazione come alternativa. Il rischio di cancellazioni a cascata è così rimosso a livello di app, indipendentemente dai backup.
- Le spese documentate non sono collegate a cascata alla macchina e sono rimaste intatte.
- Verifiche sui dati direttamente via database richiedono che il database sia nuovamente raggiungibile; in alternativa l'utente verifica i comportamenti dall'app (disattiva/riattiva, storico).
- Motivazione: preservare l'integrità dello storico per report mensili e rimborsi km.

## Open questions & assumptions

- Istruzioni globali e regole esplicite risiedono in `.bolt/prompt` (se presente) e non vengono duplicate qui.
- L'utente dispone di report PDF dei mesi passati da cui ricostruire le trasferte di Vetere Carlo? Da confermare.
- Definire la soglia esatta di "trasferte recenti" per bloccare l'eliminazione di una macchina.
- Da confermare: verifica da parte dell'utente dei nuovi comportamenti disattiva/riattiva e storico nell'app.