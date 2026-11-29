document.addEventListener('DOMContentLoaded', () => {
  const URL_EVENTI_CSV =
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vRFFs7Wr_DX3msBHxwO5Bffon66aiEn8vzAtpLhyKED0uJPPmV8roJ-QPbKFM1rPFhj-KJbFmM5mmyz/pub?gid=1666300241&single=true&output=csv';
  const URL_SEDI_CSV =
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vRFFs7Wr_DX3msBHxwO5Bffon66aiEn8vzAtpLhyKED0uJPPmV8roJ-QPbKFM1rPFhj-KJbFmM5mmyz/pub?gid=194087618&single=true&output=csv';
  const statoEl = document.getElementById('stato-programma');
  const grigliaEl = document.getElementById('griglia-eventi');

  // Converte la data YYYY-MM-DD in "Giorno GG mese" (es. "Venerdì 12 giugno")
  function formattaData(dataISO) {
    const [anno, mese, giorno] = dataISO.split('-').map(Number);
    const dataObj = new Date(anno, mese - 1, giorno);
    const formattata = new Intl.DateTimeFormat('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(dataObj);

    return formattata.charAt(0).toUpperCase() + formattata.slice(1);
  }

  // Scarica e analizza un CSV tramite Papa Parse mantenendo tutti i valori come testo
  function caricaCSV(url) {
    return new Promise((resolve, reject) => {
      Papa.parse(url, {
        download: true,
        header: true,
        skipEmptyLines: true,
        dynamicTyping: false,
        complete: (risultato) => {
          if (risultato.errors && risultato.errors.length > 0 && risultato.data.length === 0) {
            reject(new Error('Errore nel parsing del file CSV.'));
            return;
          }
          resolve(risultato.data);
        },
        error: (errore) => {
          reject(errore);
        },
      });
    });
  }
  
  async function caricaProgramma() {
    statoEl.textContent = 'Caricamento del programma in corso...';
    statoEl.hidden = false;

    try {
      const [eventi, sedi] = await Promise.all([
        caricaCSV(URL_EVENTI_CSV),
        caricaCSV(URL_SEDI_CSV),
      ]);

      if (!Array.isArray(eventi) || eventi.length === 0) {
        statoEl.textContent = 'Nessun evento in programma al momento.';
        return;
      }

      // Mappa delle sedi indicizzata per id (come stringa pulita)
      const mappaSedi = new Map(
        sedi
          .filter((sede) => sede.id)
          .map((sede) => [String(sede.id).trim(), sede])
      );

      // Nasconde il messaggio di caricamento e svuota la griglia
      statoEl.hidden = true;
      grigliaEl.innerHTML = '';

      eventi.forEach((evento) => {
        const sedeId = evento.sede_id ? String(evento.sede_id).trim() : '';
        const sedeTrovata = mappaSedi.get(sedeId);
        // Se la sede esiste, mostra il nome breve prima del trattino lungo (come nelle card originali)
        const nomeSede = sedeTrovata
          ? sedeTrovata.nome.split(' — ')[0]
          : 'Sede da definire';

        const articolo = document.createElement('article');
        articolo.className = 'event-card';

        const img = document.createElement('img');
        img.src = evento.immagine;
        img.alt = evento.immagine_alt;
        img.width = 900;
        img.height = 600;

        const body = document.createElement('div');
        body.className = 'event-body';

        const meta = document.createElement('p');
        meta.className = 'event-meta';
        meta.textContent = `${formattaData(evento.data)} · ${evento.orario} · ${evento.categoria}`;

        const titolo = document.createElement('h3');
        titolo.textContent = evento.titolo;

        const descrizione = document.createElement('p');
        descrizione.textContent = evento.descrizione;

        const luogo = document.createElement('p');
        luogo.className = 'event-place';
        const strongSede = document.createElement('strong');
        strongSede.textContent = 'Sede: ';
        luogo.append(strongSede, document.createTextNode(nomeSede));

        body.append(meta, titolo, descrizione, luogo);
        articolo.append(img, body);
        grigliaEl.appendChild(articolo);
      });
    } catch (errore) {
      console.error(errore);
      statoEl.textContent = 'Impossibile caricare il programma. Riprova più tardi.';
      statoEl.hidden = false;
    }
  }

  caricaProgramma();
});