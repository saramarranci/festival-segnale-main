document.addEventListener('DOMContentLoaded', () => {
  const SUPABASE_URL = 'https://werrdaxiuxiazrppdqco.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_tJtXII66VddoZ_MY3STDqA_A_EgnRLt';
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  const statoGalleriaEl = document.getElementById('stato-galleria');
  const swiperContainerEl = document.getElementById('contenitore-swiper');
  const galleriaSlidesEl = document.getElementById('galleria-slides');

  const statoSediEl = document.getElementById('stato-sedi');
  const grigliaSediEl = document.getElementById('griglia-sedi');

  function formattaDataBreve(dataISO) {
    const [anno, mese, giorno] = dataISO.trim().split('-').map(Number);
    const dataObj = new Date(anno, mese - 1, giorno);
    return new Intl.DateTimeFormat('it-IT', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
    }).format(dataObj);
  }

  function creaLinkIndicazioni(sede) {
    if (sede.latitudine && sede.longitudine) {
      return `https://www.openstreetmap.org/?mlat=${sede.latitudine}&mlon=${sede.longitudine}#map=17/${sede.latitudine}/${sede.longitudine}`;
    }
    return `https://www.openstreetmap.org/search?query=${encodeURIComponent(sede.indirizzo)}`;
  }

  async function caricaInfoELuoghi() {
    try {
      const [rispostaSedi, rispostaEventi] = await Promise.all([
        db.from('sedi').select('*').order('id', { ascending: true }),
        db.from('eventi').select('*').order('data', { ascending: true }).order('orario', { ascending: true }),
      ]);

      if (rispostaSedi.error) throw rispostaSedi.error;
      if (rispostaEventi.error) throw rispostaEventi.error;

      const sedi = rispostaSedi.data;
      const eventi = rispostaEventi.data || [];

      if (!Array.isArray(sedi) || sedi.length === 0) {
        statoGalleriaEl.textContent = 'Nessuna immagine disponibile al momento.';
        statoSediEl.textContent = 'Nessuna sede disponibile al momento.';
        return;
      }

      // 1. Popola la galleria Swiper
      galleriaSlidesEl.innerHTML = '';
      sedi.forEach((sede) => {
        const slide = document.createElement('div');
        slide.className = 'swiper-slide';

        const img = document.createElement('img');
        img.src = sede.immagine;
        img.alt = sede.immagine_alt || sede.luogo || sede.nome;
        img.width = 1200;
        img.height = 800;

        const caption = document.createElement('p');
        caption.className = 'swiper-caption';

        const strongLuogo = document.createElement('strong');
        strongLuogo.textContent = sede.luogo || sede.nome;
        caption.append(strongLuogo, document.createTextNode(` — ${sede.indirizzo}`));

        slide.append(img, caption);
        galleriaSlidesEl.appendChild(slide);
      });

      statoGalleriaEl.hidden = true;
      swiperContainerEl.hidden = false;

      // Avvia Swiper SOLO dopo che le slide sono state inserite nella pagina
      new Swiper('.info-swiper', {
        loop: false,
        autoplay: false,
        slidesPerView: 1,
        spaceBetween: 20,
        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
        },
        pagination: {
          el: '.swiper-pagination',
          clickable: true,
        },
      });

      // 2. Popola le schede delle sedi con i relativi eventi
      statoSediEl.hidden = true;
      grigliaSediEl.innerHTML = '';

      sedi.forEach((sede) => {
        const card = document.createElement('article');
        card.className = 'event-card';

        const body = document.createElement('div');
        body.className = 'event-body';

        const luogoEl = document.createElement('p');
        luogoEl.className = 'event-meta';
        luogoEl.textContent = sede.luogo || 'Sede del festival';

        const titoloEl = document.createElement('h3');
        titoloEl.textContent = sede.nome;

        const indirizzoEl = document.createElement('p');
        indirizzoEl.textContent = `${sede.indirizzo} · `;

        const linkMappa = document.createElement('a');
        linkMappa.href = creaLinkIndicazioni(sede);
        linkMappa.target = '_blank';
        linkMappa.rel = 'noopener';
        linkMappa.textContent = 'Indicazioni';
        indirizzoEl.appendChild(linkMappa);

        const titoloEventi = document.createElement('p');
        titoloEventi.className = 'event-place';
        const strongEventi = document.createElement('strong');
        strongEventi.textContent = 'Appuntamenti in questa sede:';
        titoloEventi.appendChild(strongEventi);

        body.append(luogoEl, titoloEl, indirizzoEl, titoloEventi);

        const eventiSede = eventi.filter((ev) => ev.sede_id === sede.id);

        if (eventiSede.length === 0) {
          const nessunEvento = document.createElement('p');
          nessunEvento.className = 'event-place';
          nessunEvento.textContent = 'Nessun evento previsto in questa sede.';
          body.appendChild(nessunEvento);
        } else {
          const listaEventi = document.createElement('ul');
          listaEventi.className = 'venues';

          eventiSede.forEach((ev) => {
            const li = document.createElement('li');
            const strongTitolo = document.createElement('strong');
            strongTitolo.textContent = ev.titolo;
            li.append(
              strongTitolo,
              document.createTextNode(` (${formattaDataBreve(ev.data)}, ore ${ev.orario})`)
            );
            listaEventi.appendChild(li);
          });

          body.appendChild(listaEventi);
        }

        card.appendChild(body);
        grigliaSediEl.appendChild(card);
      });

      // 3. Crea la mappa Leaflet dopo l'arrivo dei dati (latitudine, longitudine)
      const mappaEl = document.getElementById('mappa-sedi');
      if (mappaEl && typeof L !== 'undefined') {
        const mappa = L.map('mappa-sedi').setView([45.05, 7.66], 12);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(mappa);

        const punti = [];
        sedi.forEach((sede) => {
          if (sede.latitudine && sede.longitudine) {
            const coords = [Number(sede.latitudine), Number(sede.longitudine)];
            punti.push(coords);
            L.marker(coords)
              .addTo(mappa)
              .bindPopup(`<strong>${sede.nome}</strong><br>${sede.luogo}<br>${sede.indirizzo}`);
          }
        });

        if (punti.length > 0) {
          mappa.fitBounds(punti, { padding: [40, 40] });
        }
      }
    } catch (errore) {
      console.error('Errore nel caricamento di info e luoghi:', errore);
      statoGalleriaEl.textContent =
        'Galleria momentaneamente non disponibile. Il resto della pagina resta consultabile.';
      statoGalleriaEl.hidden = false;
      swiperContainerEl.hidden = true;

      statoSediEl.textContent =
        'Schede delle sedi momentaneamente non disponibili. Il resto della pagina resta consultabile.';
      statoSediEl.hidden = false;
    }
  }

  caricaInfoELuoghi();
});