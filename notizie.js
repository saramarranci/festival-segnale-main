document.addEventListener('DOMContentLoaded', () => {
  const URL_NOTIZIE_CSV =
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vRFFs7Wr_DX3msBHxwO5Bffon66aiEn8vzAtpLhyKED0uJPPmV8roJ-QPbKFM1rPFhj-KJbFmM5mmyz/pub?gid=559906159&single=true&output=csv';

  const statoEl = document.getElementById('stato-notizie');
  const listaEl = document.getElementById('lista-notizie');

  // Converte la data del feed RSS/Google Fogli in formato italiano leggibile (es. "29 novembre 2026")
  function formattaDataItaliano(valoreData) {
    if (!valoreData) return '';
    const testoPulito = String(valoreData).trim();
    const dataObj = new Date(testoPulito);

    // Se la data non è riconosciuta automaticamente da Date(), mostra il testo originale
    if (Number.isNaN(dataObj.getTime())) {
      return testoPulito;
    }

    return new Intl.DateTimeFormat('it-IT', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(dataObj);
  }

  function caricaCSV(url) {
    return new Promise((resolve, reject) => {
      Papa.parse(url, {
        download: true,
        header: true,
        skipEmptyLines: true,
        dynamicTyping: false,
        complete: (risultato) => {
          if (risultato.errors && risultato.errors.length > 0 && risultato.data.length === 0) {
            reject(new Error('Errore nella lettura del CSV delle notizie.'));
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

  async function caricaNotizie() {
    try {
      const righe = await caricaCSV(URL_NOTIZIE_CSV);
      const notizieValide = righe
        .filter((riga) => riga.titolo && riga.link)
        .slice(0, 5);

      if (notizieValide.length === 0) {
        statoEl.textContent = 'Nessuna notizia disponibile al momento.';
        return;
      }

      listaEl.innerHTML = '';

      notizieValide.forEach((notizia) => {
        const li = document.createElement('li');

        const dataFormattata = formattaDataItaliano(notizia.data);
        if (dataFormattata) {
          const spanData = document.createElement('span');
          spanData.className = 'event-meta';
          spanData.textContent = `${dataFormattata} — `;
          li.appendChild(spanData);
        }

        const link = document.createElement('a');
        link.href = String(notizia.link).trim();
        link.textContent = String(notizia.titolo).trim();
        link.target = '_blank';
        link.rel = 'noopener';

        li.appendChild(link);
        listaEl.appendChild(li);
      });

      statoEl.hidden = true;
      listaEl.hidden = false;
    } catch (errore) {
      console.error('Errore nel caricamento delle notizie:', errore);
      statoEl.textContent =
        'Notizie momentaneamente non disponibili. Il resto della pagina resta consultabile.';
      statoEl.hidden = false;
      listaEl.hidden = true;
    }
  }

  caricaNotizie();
});