(() => {
  const detailRoot = document.querySelector('[data-shop-detail]');
  const resolvePath = window.CasaRosierSite?.resolvePath || ((value) => value);
  const shop = window.CasaRosierShop;

  if (!detailRoot || !shop) return;

  const pathSegments = window.location.pathname.split('/').filter(Boolean);
  const lastSegment = pathSegments[pathSegments.length - 1] || '';
  const inferredSlug = lastSegment.includes('.') ? (pathSegments[pathSegments.length - 2] || '') : lastSegment;
  const slug = detailRoot.dataset.shopSlug || inferredSlug;
  const piece = shop.bySlug(slug);

  if (!piece) return;

  document.title = piece.seoTitle;
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) metaDescription.setAttribute('content', piece.seoDescription);

  const hero = document.querySelector('[data-shop-hero]');
  if (hero) {
    hero.style.setProperty('--page-hero-image', `url("${resolvePath(piece.image)}")`);
    hero.dataset.headerTitle = piece.name;
    hero.dataset.headerEyebrow = piece.categoryLabel;
  }

  const heroTitle = document.querySelector('[data-shop-hero-title]');
  if (heroTitle) heroTitle.textContent = piece.name;

  const contentRoot = document.querySelector('[data-shop-content]');
  if (!contentRoot) return;

  const detailsMarkup = Object.entries(piece.details).map(([label, value]) => `
    <div class="shop-detail__spec-row">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join('');

  contentRoot.innerHTML = `
    <section class="shop-detail__media-column">
      <div class="shop-gallery">
        <img class="shop-gallery__main" data-shop-gallery-main src="${resolvePath(piece.gallery[0] || piece.image)}" alt="${piece.name}" />
        <div class="shop-gallery__thumbs" data-shop-gallery-thumbs></div>
      </div>

      <div class="shop-sidecard">
        <h3>Disponibilidad</h3>
        <p>${piece.availability}</p>
        <p>${piece.availabilityNote}</p>
      </div>
    </section>

    <section class="shop-detail__content-column">
      <header class="shop-detail__head">
        <p class="shop-detail__eyebrow">${piece.categoryLabel}</p>
        <h1 class="shop-detail__title">${piece.name}</h1>
        <p class="shop-detail__price-main">${piece.price}</p>
        <p class="shop-detail__highlight">${piece.description}</p>
      </header>

      <section class="shop-detail__facts">
        <div class="shop-detail__fact-block">
          <h2>Detalles tecnicos</h2>
          <div class="shop-detail__specs">${detailsMarkup}</div>
        </div>
        <div class="shop-detail__fact-block">
          <h2>Estado</h2>
          <p class="shop-detail__duration">${piece.availability}</p>
          <div class="shop-detail__schedule">
            <div class="shop-detail__schedule-item">
              <h4>Informacion</h4>
              <p>${piece.availabilityNote}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="shop-detail__text-block">
        <h2>La pieza</h2>
        <p>${piece.description}</p>
      </section>

      <section class="shop-detail__cta">
        <a class="shop-detail__button shop-detail__button--primary" href="https://wa.me/34633788860" target="_blank" rel="noreferrer">Comprar</a>
      </section>
    </section>
  `;

  const thumbsRoot = document.querySelector('[data-shop-gallery-thumbs]');
  if (thumbsRoot) {
    thumbsRoot.innerHTML = '';
    piece.gallery.forEach((image, index) => {
      const button = document.createElement('button');
      button.className = `shop-gallery__thumb ${index === 0 ? 'is-active' : ''}`;
      button.type = 'button';
      button.setAttribute('aria-label', `Ver imagen ${index + 1} de ${piece.name}`);
      button.innerHTML = `<img src="${resolvePath(image)}" alt="${piece.name} ${index + 1}" />`;
      button.addEventListener('click', () => {
        const mainImage = document.querySelector('[data-shop-gallery-main]');
        if (mainImage) mainImage.src = resolvePath(image);
        thumbsRoot.querySelectorAll('.shop-gallery__thumb').forEach((thumb) => thumb.classList.remove('is-active'));
        button.classList.add('is-active');
      });
      thumbsRoot.appendChild(button);
    });
  }

  window.CasaRosierSite?.initInternalPageReveal?.();
})();
