(() => {
  const root = document.querySelector('[data-promo-entrada-root]');
  const resolvePath = window.CasaRosierSite?.resolvePath || ((value) => value);

  if (!root) return;

  const pagePromos = {
    home: {
      activa: true,
      etiqueta: 'Plazas limitadas',
      titulo: 'Regalate un dia de ceramica',
      subtitulo: 'Ven a probar el torno, tocar la arcilla y crear una pieza casarosierconcms\\casarosierconcms.',
      texto: 'No necesitas experiencia previa. Solo ganas de venir al taller y probar algo distinto.',
      ctaTexto: 'Reservar plaza',
      ctaUrl: 'clases/index.html',
      imagen: 'img/1766778567125-t8t5rt.png',
      imagenAlt: 'Composicion promocional de piezas ceramicas y retrato editorial',
      storage: 'none',
      storageKey: 'casarosier_promo_home_v1',
      localDurationDays: 7
    },
    class: {
      activa: false,
      etiqueta: 'Clases abiertas',
      titulo: 'Encuentra tu ritmo en el taller',
      subtitulo: 'Sesiones guiadas para empezar, practicar y construir una relacion propia con la arcilla.',
      texto: 'Clases regulares en Barcelona para torno, modelado y primeras piezas con acompanamiento cercano.',
      ctaTexto: 'Ver clases',
      ctaUrl: 'clases/index.html',
      imagen: 'img/clase-2.png',
      imagenAlt: 'Piezas de modelado ceramico en tonos claros',
      storage: 'none',
      storageKey: 'casarosier_promo_classes_v1',
      localDurationDays: 7
    },
    workshop: {
      activa: false,
      etiqueta: 'Nuevos workshops',
      titulo: 'Intensivos para explorar tecnicas concretas',
      subtitulo: 'Encuentros de ritmo concentrado para profundizar en materiales, gesto y procesos.',
      texto: 'Workshops de torno, gran formato y experimentacion material con plazas reducidas.',
      ctaTexto: 'Ver workshops',
      ctaUrl: 'workshops/index.html',
      imagen: 'img/workshop-2.jpg',
      imagenAlt: 'Alumno trabajando una pieza en torno',
      storage: 'none',
      storageKey: 'casarosier_promo_workshops_v1',
      localDurationDays: 7
    },
    'gift-card': {
      activa: false,
      etiqueta: 'Experiencias regalo',
      titulo: 'Regala tiempo de taller',
      subtitulo: 'Gift cards pensadas para ofrecer una experiencia sensible, manual y memorable.',
      texto: 'Tarjetas de regalo para primeras experiencias en torno, modelado y sesiones para compartir.',
      ctaTexto: 'Ver gift cards',
      ctaUrl: 'gift-card/index.html',
      imagen: 'img/gift-1.jpg',
      imagenAlt: 'Experiencia de torno para regalar',
      storage: 'none',
      storageKey: 'casarosier_promo_giftcard_v1',
      localDurationDays: 7
    }
  };

  const promoKey = document.body.dataset.promoPage
    || document.body.dataset.collectionKind
    || (document.querySelector('[data-header-home]') ? 'home' : '');
  const promoEntrada = pagePromos[promoKey];

  if (!promoEntrada) return;

  if (!promoEntrada.activa) return;

  const storage = promoEntrada.storage === 'local'
    ? window.localStorage
    : promoEntrada.storage === 'session'
      ? window.sessionStorage
      : null;
  const closeDurationMs = 320;
  const focusFallback = document.querySelector('.hero__logo') || document.body;
  let promoNode = null;
  let closeButton = null;
  let lastActiveElement = null;
  let isClosing = false;

  function readState() {
    if (!storage) return null;

    try {
      const rawValue = storage.getItem(promoEntrada.storageKey);
      if (!rawValue) return null;

      if (promoEntrada.storage !== 'local') return rawValue;

      const parsed = JSON.parse(rawValue);
      if (!parsed?.closedAt) return null;

      const ageMs = Date.now() - parsed.closedAt;
      const maxAgeMs = (promoEntrada.localDurationDays || 0) * 24 * 60 * 60 * 1000;

      if (maxAgeMs > 0 && ageMs > maxAgeMs) {
        storage.removeItem(promoEntrada.storageKey);
        return null;
      }

      return parsed;
    } catch (_err) {
      return null;
    }
  }

  function persistClosedState() {
    if (!storage) return;

    try {
      if (promoEntrada.storage === 'local') {
        storage.setItem(
          promoEntrada.storageKey,
          JSON.stringify({ closedAt: Date.now() })
        );
        return;
      }

      storage.setItem(promoEntrada.storageKey, 'closed');
    } catch (_err) {
      // Ignore storage write errors and still allow dismissing the overlay.
    }
  }

  function resolvePromoUrl(value = '') {
    const shortcuts = {
      clases: 'clases/index.html',
      workshops: 'workshops/index.html',
      'gift-card': 'gift-card/index.html',
      contacto: 'index.html#contacto-footer',
      whatsapp: 'https://wa.me/34633788860'
    };

    const normalizedValue = value.trim().toLowerCase();
    return resolvePath(shortcuts[normalizedValue] || value);
  }

  function createMarkup() {
    const imageMarkup = promoEntrada.imagen
      ? `<img class="promo-entrada__image" src="${resolvePath(promoEntrada.imagen)}" alt="${promoEntrada.imagenAlt || ''}" />`
      : `<div class="promo-entrada__placeholder" aria-hidden="true">Casa Rosier</div>`;

    root.innerHTML = `
      <section class="promo-entrada" data-promo-entrada role="dialog" aria-modal="true" aria-labelledby="promo-entrada-title">
        <div class="promo-entrada__shell">
          <button class="promo-entrada__close" type="button" aria-label="Cerrar aviso promocional" data-promo-close>
            <span class="promo-entrada__close-mark" aria-hidden="true">&times;</span>
          </button>
          <div class="promo-entrada__content">
            <div class="promo-entrada__content-inner">
              ${promoEntrada.etiqueta ? `<p class="promo-entrada__eyebrow">${promoEntrada.etiqueta}</p>` : ''}
              <h2 class="promo-entrada__title" id="promo-entrada-title">${promoEntrada.titulo}</h2>
              ${promoEntrada.subtitulo ? `<p class="promo-entrada__subtitle">${promoEntrada.subtitulo}</p>` : ''}
              ${promoEntrada.texto ? `<p class="promo-entrada__text">${promoEntrada.texto}</p>` : ''}
              <div class="promo-entrada__actions">
                <a class="promo-entrada__cta" href="${resolvePromoUrl(promoEntrada.ctaUrl)}" ${promoEntrada.ctaUrl === 'whatsapp' ? 'target="_blank" rel="noreferrer"' : ''} data-promo-cta>
                  ${promoEntrada.ctaTexto}
                </a>
              </div>
            </div>
          </div>
          <div class="promo-entrada__media">
            <figure class="promo-entrada__figure">
              ${imageMarkup}
            </figure>
          </div>
        </div>
      </section>
    `;

    promoNode = root.querySelector('[data-promo-entrada]');
    closeButton = root.querySelector('[data-promo-close]');
  }

  function closePromo({ persist = true } = {}) {
    if (!promoNode || isClosing) return;
    isClosing = true;

    if (persist) persistClosedState();

    promoNode.classList.add('is-closing');
    promoNode.classList.remove('is-visible');
    document.body.classList.remove('promo-entrada-open');

    window.setTimeout(() => {
      root.replaceChildren();
      promoNode = null;
      closeButton = null;
      isClosing = false;

      if (lastActiveElement instanceof HTMLElement) {
        lastActiveElement.focus();
      } else if (focusFallback instanceof HTMLElement) {
        focusFallback.focus();
      }
    }, closeDurationMs);
  }

  function openPromo() {
    createMarkup();

    if (!promoNode || !closeButton) return;

    lastActiveElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.classList.add('promo-entrada-open');

    closeButton.addEventListener('click', () => closePromo());
    root.querySelector('[data-promo-cta]')?.addEventListener('click', () => persistClosedState());

    window.requestAnimationFrame(() => {
      promoNode.classList.add('is-visible');
      closeButton.focus();
    });
  }

  if (readState()) return;

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && promoNode) closePromo();
  });

  openPromo();
})();

