# Resoconto del lavoro con l’AI — Segnale

## Sessione 1 — 18 novembre 2026
**Chatbot utilizzato:** Gemini

* **Che cosa ho chiesto:** 
  Ho condiviso con il chatbot tutti i file di partenza del sito (`index.html`, `programma.html`, `info.html`, `style.css`, `galleria.js`, `eventi.json`, `sedi.json`)[cite: 1, 2, 3, 4, 5, 6, 7] e la traccia dell'esercitazione, chiedendo di affrontare e risolvere un punto alla volta:
  1. Completamento dei due file JSON (`sedi.json` ed `eventi.json`)[cite: 6, 7].
  2. Documentazione della struttura dati in `dati/SCHEMA.md` e creazione dello schema relazionale in Mermaid.
  3. Sostituzione delle schede statiche in `programma.html` con il caricamento dinamico da JSON tramite `fetch`[cite: 2].
  4. Aggiunta della sezione **Meteo a Torino adesso** in `info.html` collegata all'API pubblica di Open-Meteo[cite: 3].

* **Che cosa ho usato, modificato o scartato:**
  * **File JSON (`dati/sedi.json` e `dati/eventi.json`):** Ho usato le proposte generate dall'AI per aggiungere le due sedi mancanti (*Spazio Forma* e *Cortile Comune*)[cite: 1, 3] e i quattro eventi mancanti (*Materia seconda*, *La città in un manifesto*, *Mappe da abitare*, *Progettare insieme*)[cite: 2], collegando ogni evento alla rispettiva sede tramite il campo numerico `sede_id`[cite: 6].
  * **Documentazione (`dati/SCHEMA.md`):** Dalla proposta iniziale del documento completo ho chiesto di estrarre il solo blocco del diagramma Entità-Relazione (`erDiagram`) in sintassi Mermaid, inserendolo poi nella scheda dati scritta da me.
  * **Programma dinamico (`programma.html` e `programma.js`):** Ho rimosso i sei `<article class="event-card">` scritti a mano in `programma.html`[cite: 2] lasciando un contenitore vuoto (`#griglia-eventi`) e un paragrafo per i messaggi di stato (`#stato-programma`). Ho creato `programma.js` per caricare in parallelo i due file JSON con `Promise.all` e `fetch`, formattare le date ISO (`2026-06-12` → `Venerdì 12 giugno`) e generare gli elementi HTML mantenendo classi e layout originali[cite: 2, 4, 6].
  * **Meteo in tempo reale (`info.html`, `meteo.js`, `style.css`):** Ho inserito in `info.html` una nuova sezione dedicata al meteo attuale di Torino[cite: 3] e creato `meteo.js` per interrogare l'endpoint JSON di Open-Meteo, mostrando temperatura, velocità del vento, orario dell'ultimo rilevamento, licenza CC BY 4.0 e nota esplicativa (dato odierno e non previsione per giugno). Ho inoltre aggiunto in `style.css` la classe `.weather-box` riprendendo colori, bordi e spaziature delle schede già presenti nel sito[cite: 4].

* **Come ho verificato:**
  * Ho eseguito il progetto tramite un server web locale per testare correttamente le richieste `fetch` verso i file JSON locali e verso l'API esterna di Open-Meteo.
  * Ho verificato visivamente che `programma.html` mostrasse tutte e sei le schede complete di immagini, testi alternativi, orari e nomi delle sedi corretti[cite: 2, 6, 7].
  * Ho controllato che in `info.html` il carosello Swiper e la mappa uMap continuassero a funzionare senza interferenze insieme al nuovo riquadro meteo[cite: 3].

* **Problemi riscontrati e soluzioni:**
  * **Allineamento del nome sede nelle schede:** Nel file `sedi.json` il campo `nome` riporta sia il nome immaginario sia la sede reale separati dal trattino lungo `—` (es. `"Officina Nord — Sede centrale"`)[cite: 7], mentre nelle schede originali del programma compariva solo il nome breve (`"Officina Nord"`)[cite: 2]. In `programma.js` il problema è stato risolto estraendo la prima parte della stringa con `.split(' — ')[0]`.
  * **Gestione degli errori e casi limite:** Per evitare che la pagina resti vuota o si blocchi in caso di problemi di rete, file mancanti o riferimenti errati, sono stati implementati messaggi di stato accessibili (`aria-live="polite"`) per caricamento, elenco vuoto ed errori HTTP/fetch, più il controllo `«Sede da definire»` nel caso in cui un evento punti a un `sede_id` inesistente.
  
## Sessione 2 — 25 novembre 2026
**Chatbot utilizzato:** Gemini

**Che cosa ho chiesto:**

* Convertire i dati locali `eventi.json` e `sedi.json` in formato CSV, mantenendo i nomi dei campi nella prima riga, e importare le due tabelle in un nuovo foglio Google («Segnale — dati») con date e orari formattati come testo.
* Pubblicare sul web in formato CSV le schede `eventi` e `sedi` e modificare `programma.html` e `programma.js` per caricare i dati dai nuovi URL tramite la libreria Papa Parse (gestendo tutti i campi, inclusi `id` e `sede_id`, come stringhe di testo).
* Aggiungere una terza scheda `notizie` nel foglio Google per aggirare il blocco CORS del browser leggendo il feed RSS di ANSA Piemonte tramite `IMPORTFEED` e `CHOOSECOLS`, pubblicandola a sua volta in formato CSV.
* Integrare nella Home (`index.html`) una nuova sezione «Notizie da Torino» che mostri al massimo cinque notizie con data in italiano, titolo collegato all'articolo originale, citazione della fonte ANSA e gestione degli errori senza bloccare il resto della pagina.
* Configurare uno script su Google Apps Script con un attivatore temporale orario per aggiornare automaticamente ogni ora l'URL del feed nella cella `A2` aggiungendo il parametro `?v=`.

**Che cosa ho usato, modificato o scartato:**

* **Google Fogli e Google Apps Script:** creato il documento «Segnale — dati» con tre schede (`eventi`, `sedi`, `notizie`) pubblicate sul web in formato CSV; configurato lo script `aggiornaNotizie` e l'attivatore `attivaOgniOra` per forzare l'aggiornamento orario del feed RSS.
* **Libreria esterna:** inclusa la libreria **Papa Parse (v5.4.1)** da CDN in `programma.html` e `index.html` per scaricare e analizzare i file CSV con `header: true` e `dynamicTyping: false`.
* **File modificati:**
* `dati/eventi.json`: corretto prima della conversione in CSV rimuovendo un record duplicato (`id: 4`) e ripristinando l'evento mancante (`id: 2`, *«Materia seconda»*), per ottenere il set completo di sei eventi e tre sedi.
* `programma.html` e `programma.js`: sostituito il doppio `fetch()` ai file JSON locali con le richieste ai due URL CSV pubblicati, normalizzando `id` e `sede_id` come stringhe pulite (`.trim()`) per l'associazione con `mappaSedi` e mantenendo il fallback *«Sede da definire»*.
* `index.html`: aggiunta la sezione `<section class="content-section">` dedicata a *«Notizie da Torino»*, riutilizzando le classi CSS esistenti (`weather-box`, `weather-source`, `venues`, `event-meta`) per garantire coerenza visiva senza alterare `style.css`.


* **File creati:** `dati/eventi.csv`, `dati/sedi.csv` e il nuovo script `notizie.js` per il caricamento asincrono, la formattazione delle date in italiano (`Intl.DateTimeFormat`) e la gestione degli stati di caricamento ed errore nella Home.
* **Elementi scartati:** abbandonata la lettura diretta dei file JSON locali (`dati/eventi.json` e `dati/sedi.json`) da parte del frontend (mantenuti nella cartella `dati/` solo come copia di archivio) ed evitata la richiesta diretta dal browser al feed XML di ANSA a causa delle restrizioni CORS.

**Come ho verificato:**

* Aperti direttamente nel browser i tre indirizzi CSV pubblicati da Google Fogli per controllare la corretta formattazione delle intestazioni, l'assenza di conversioni automatiche su date (`2026-06-12`) e orari (`10:00`) e l'effettiva presenza delle 5 notizie nella scheda `notizie`.
* Testata la pagina `programma.html` verificando il caricamento di tutte e sei le schede evento, la corrispondenza corretta con i nomi delle rispettive sedi e il funzionamento dei messaggi di stato.
* Testata la pagina `index.html` controllando che nella sezione «Notizie da Torino» comparissero al massimo cinque notizie con data formattata in italiano, link funzionanti in nuova scheda verso ANSA Piemonte e la dicitura di attribuzione della fonte.
* Verificata in Google Apps Script (sezione *Attivatori*) la creazione del trigger orario e controllata la cella `A2` del foglio `notizie` per confermare l'aggiunta dinamica del parametro `?v=` all'indirizzo RSS.

**Problemi riscontrati e soluzioni:**

* **Record duplicato nel JSON di partenza:** in `eventi.json` l'evento con `id: 4` era presente due volte al posto dell'evento `id: 2`; il file è stato ripulito prima di generare `eventi.csv` e importarlo su Google Fogli.
* **Formato errato dei link di pubblicazione:** inizialmente i link copiati da *Pubblica sul web* puntavano al formato pagina web (`/pubhtml?gid=...&single=true`) anziché al formato CSV; il problema è stato risolto selezionando l'export CSV (`/pub?gid=...&single=true&output=csv`).
* **Differenza di tipi di dato tra JSON e CSV:** passando da JSON a CSV tutti i valori sono diventati stringhe di testo (inclusi `id` e `sede_id`); in `programma.js` è stato forzato `dynamicTyping: false` in Papa Parse e applicato `String(...).trim()` su entrambi gli identificativi per evitare mancate corrispondenze nella ricerca delle sedi.
* **Blocco CORS e cache del feed RSS:** per aggirare il blocco CORS sui feed esterni è stato utilizzato `IMPORTFEED` dentro Google Fogli, mentre per evitare che Google mantenesse in cache per giorni le stesse notizie è stato implementato lo script orario con parametro `?v=` variabile.