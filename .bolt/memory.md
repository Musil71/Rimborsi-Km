# Project memory

## Product intent & audience

- App di gestione trasferte lavorative (viaggi di lavoro) con veicoli, tariffe chilometriche mensili e costi/spese documentate; usata da un amministratore che gestisce più persone (es. dipendenti) e le loro macchine aziendali.
- Stack: Vite + React, backend Supabase. Genera report mensili (PDF) con trasferte, km e veicolo.

## Brand personality & voice

- Comunicazione in italiano, tono diretto e onesto anche per cattive notizie; spiegazioni passo-passo e piani d'azione numerati.

## Visual design & UX direction

- Operazioni distruttive (es. eliminazione macchina) devono prevedere conferma esplicita con avviso sullo storico collegato.
- Preferire pattern "disattiva/riattiva" alle cancellazioni per entità con storico collegato: entità disattivate restano visibili ma escluse dalle selezioni nuove (es. menu veicoli nelle nuove trasferte), con etichetta "non attiva".
- Le trasferte storiche devono conservare il riferimento alla macchina originaria per report retroattivi corretti.

## Decisions, constraints & rationale

- ⚠️ Incidente: eliminando la macchina di "Vetere Carlo" sono state eliminate a cascata le trasferte collegate e le tariffe km dei mesi precedenti; nessun cestino/soft-delete esiste, recupero possibile solo da PDF stampati (reinserimento manuale) o da backup Supabase se attivo (non garantito su piano gratuito).
- Decisione: implementare disattivazione macchine al posto della cancellazione, con riattivazione possibile.
- Decisione: eliminazione macchina bloccata se ha trasferte recenti collegate; altrimenti consentita solo con conferma esplicita e avviso di perdita storico.
- Le spese documentate non sono collegate a cascata alla macchina e sono rimaste intatte.
- Motivazione: preservare l'integrità dello storico per report mensili e rimborsi km.

## Open questions & assumptions

- Istruzioni globali e regole esplicite risiedono in `.bolt/prompt` (se presente) e non vengono duplicate qui.
- L'utente dispone di report PDF dei mesi passati da cui ricostruire le trasferte di Vetere Carlo? Da confermare.
- Backup giornaliero Supabase attivo? Da verificare nel pannello utente.
- Definire la soglia esatta di "trasferte recenti" per bloccare l'eliminazione di una macchina.