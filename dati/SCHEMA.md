# Schema dati — Supabase

I dati del festival sono ospitati su **Supabase** (database PostgreSQL) in due tabelle collegate: `sedi` ed `eventi`.
Chi gestisce i contenuti li aggiorna direttamente dal pannello di Supabase (**Table Editor**), senza modificare il codice e senza effettuare nuovi commit.

## Sicurezza e permessi
- **Row Level Security (RLS):** attiva su entrambe le tabelle.
- **Policy di lettura:** regola `SELECT` pubblica (*Enable read access for all users*) su `sedi` ed `eventi` per consentire la sola lettura dal frontend tramite la *publishable key*. Nessuna operazione di scrittura, modifica o eliminazione è consentita dall'esterno.
- **Permessi SQL:** `grant select on sedi to anon;` e `grant select on eventi to anon;`.

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : "ospita"
    SEDE {
        int8 id PK
        text nome
        text indirizzo
        text luogo
        text immagine
        text immagine_alt
        float8 latitudine
        float8 longitudine
    }
    EVENTO {
        int8 id PK
        text titolo
        text data
        text orario
        text categoria
        text descrizione
        text immagine
        text immagine_alt
        int8 sede_id FK
    }