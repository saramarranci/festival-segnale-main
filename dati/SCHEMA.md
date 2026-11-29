I dati relativi a sedi ed eventi sono gestiti tramite un foglio di calcolo pubblicato. L'aggiornamento dei contenuti avviene direttamente sul foglio da parte degli editor, senza la necessità di commit sul repository.

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : "ospita"
    SEDE {
        int id PK
        string nome
        string indirizzo
    }
    EVENTO {
        int id PK
        string titolo
        string data
        string orario
        string categoria
        string descrizione
        string immagine
        string immagine_alt
        int sede_id FK
    }
```
