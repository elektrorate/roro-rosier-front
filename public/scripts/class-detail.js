(() => {
  try {
    const detailRoot = document.querySelector('[data-class-detail]');
    const resolvePath = window.CasaRosierSite?.resolvePath || ((value) => value);
    const cartStorageKey = 'casarosier_cart_v1';
    const cartUrl = resolvePath('carrito/index.html');

    if (!detailRoot) return;

    const pathSegments = window.location.pathname.split('/').filter(Boolean);
    const lastSegment = pathSegments[pathSegments.length - 1] || '';
    const inferredSlug = lastSegment.includes('.') ? (pathSegments[pathSegments.length - 2] || '') : lastSegment;
    const classSlug = detailRoot.dataset.classSlug || inferredSlug;
    const classData = window.CasaRosierClasses?.bySlug(classSlug);
    const isGiftCard = classData?.kind === 'gift-card';

    if (!classData) {
      window.CasaRosierDebug?.report?.('class-detail.js', `No data found for slug "${classSlug}"`);
      return;
    }

  const readCart = () => {
    try {
      const raw = window.localStorage.getItem(cartStorageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  };

  const writeCart = (items) => {
    try {
      window.localStorage.setItem(cartStorageKey, JSON.stringify(items));
    } catch (error) {
      // Keep the detail page usable even if storage is blocked.
    }
  };

  document.title = classData.seoTitle;
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) metaDescription.setAttribute('content', classData.seoDescription);

  const hero = document.querySelector('[data-class-hero]');
  if (hero) {
    hero.style.setProperty('--page-hero-image', `url("${resolvePath(classData.heroImage)}")`);
    hero.dataset.headerTitle = classData.heroTitle;
    hero.dataset.headerEyebrow = classData.category || '';
  }

  const heroTitle = document.querySelector('[data-class-hero-title]');
  if (heroTitle) heroTitle.textContent = classData.heroTitle;

  const contentRoot = document.querySelector('[data-class-content]');

  if (contentRoot) {
    const paragraphs = classData.description.map((text) => `<p>${text}</p>`).join('');
    const learn = classData.whatYouWillLearn.map((text) => `<p>${text}</p>`).join('');
    const join = classData.whoCanJoin.map((text) => `<p>${text}</p>`).join('');
    const defaultPrice = classData.priceOptions.length <= 1
      ? (classData.priceOptions[0]?.price || '')
      : classData.priceOptions.map((option) => `${option.label}: ${option.price}`).join(' / ');
    const priceOptions = classData.priceOptions.map((option) => `
      <div class="class-detail__price-row">
        <span>${option.label}</span>
        <strong>${option.price}</strong>
      </div>
    `).join('');
    const giftCardTypeOptions = (classData.giftCardTypeOptions || []).map((option) => `
      <option value="${option}">${option}</option>
    `).join('');
    const schedule = classData.schedule.map((item) => `
      <div class="class-detail__schedule-item">
        <h4>${item.day}</h4>
        ${item.slots.map((slot) => `<p>${slot}</p>`).join('')}
      </div>
    `).join('');
    const included = classData.included.map((item) => `<li>${item}</li>`).join('');
    const paymentMethods = classData.paymentMethods.map((item) => `<li>${item}</li>`).join('');
    const factsPrimaryBlock = isGiftCard ? `
      <div class="class-detail__fact-block class-detail__fact-block--selector">
        <h2>Tipo de tarjeta</h2>
        <div class="gift-card-selector">
          <label class="gift-card-selector__label" for="gift-card-type-select">
            ${classData.giftCardTypeLabel || 'Tarjeta digital o fisica?'}
          </label>
          <div class="gift-card-selector__control">
            <select id="gift-card-type-select" class="gift-card-selector__input" data-gift-card-type-select>
              <option value="">Elige una opcion</option>
              ${giftCardTypeOptions}
            </select>
          </div>
        </div>
      </div>
    ` : `
      <div class="class-detail__fact-block">
        <h2>Precio</h2>
        <div class="class-detail__price-list">${priceOptions}</div>
      </div>
    `;
    const includesAction = isGiftCard
      ? 'Comprar'
      : 'Consultar';
    const primaryAction = isGiftCard ? `
      <button
        class="class-detail__button class-detail__button--primary class-detail__button--disabled"
        type="button"
        data-gift-card-add
        disabled
        aria-disabled="true"
      >
        Anadir al carrito
      </button>
      <div class="gift-card-cart-feedback" data-gift-card-feedback hidden>
        <p class="gift-card-cart-feedback__message">Selecciona un tipo de tarjeta para continuar.</p>
        <div class="gift-card-cart-feedback__summary" data-gift-card-summary hidden></div>
        <a class="class-detail__button" href="${cartUrl}">Ver carrito</a>
      </div>
    ` : `
      <a class="class-detail__button class-detail__button--primary" href="${classData.ctaHref}" target="_blank" rel="noreferrer">Inscribirme</a>
    `;

    contentRoot.innerHTML = `
      <section class="class-detail__media-column">
        <div class="class-gallery">
          <img class="class-gallery__main" data-gallery-main src="${resolvePath(classData.galleryImages[0] || classData.coverImage)}" alt="${classData.title}" />
          <div class="class-gallery__thumbs" data-gallery-thumbs></div>
          <a class="class-gallery__video-card" href="${classData.ctaHref}" target="_blank" rel="noreferrer">
            <img src="${resolvePath(classData.videoCardImage)}" alt="${classData.title}" />
            <span>${classData.videoCardLabel}</span>
          </a>
        </div>

        <div class="class-sidecard">
          <h3>Metodos de pago</h3>
          <p>Puedes pagar con cualquiera de estos medios</p>
          <ul>${paymentMethods}</ul>
        </div>

        <div class="class-sidecard class-sidecard--soft">
          <h3>Informacion adicional</h3>
          <p>${classData.additionalInfo}</p>
        </div>
      </section>

      <section class="class-detail__content-column">
        <header class="class-detail__head">
          <p class="class-detail__eyebrow">${classData.category}</p>
          <h1 class="class-detail__title">${classData.subtitle}</h1>
          <p class="class-detail__question">Te apasiona la creatividad y deseas explorar el mundo de la ceramica?</p>
          <p class="class-detail__highlight">${classData.introHighlight}</p>
        </header>

        <div class="class-detail__copy">${paragraphs}</div>

        <section class="class-detail__facts">
          ${factsPrimaryBlock}
          <div class="class-detail__fact-block">
            <h2>Duracion</h2>
            <p class="class-detail__duration">${classData.duration}</p>
            <div class="class-detail__schedule">
              ${schedule}
            </div>
          </div>
        </section>

        <section class="class-detail__includes">
          <h2>Incluye</h2>
          <ul>${included}</ul>
          <a class="class-detail__button" href="${classData.ctaHref}" target="_blank" rel="noreferrer">${includesAction}</a>
        </section>

        <section class="class-detail__text-block">
          <h2>Que aprenderas?</h2>
          ${learn}
        </section>

        <section class="class-detail__text-block">
          <h2>Quien puede participar?</h2>
          ${join}
        </section>

        <section class="class-detail__program">
          <h2>Contenido del curso</h2>
          <div class="course-accordion" data-course-accordion></div>
          ${primaryAction}
        </section>
      </section>
    `;

    if (isGiftCard) {
      const select = contentRoot.querySelector('[data-gift-card-type-select]');
      const addButton = contentRoot.querySelector('[data-gift-card-add]');
      const feedback = contentRoot.querySelector('[data-gift-card-feedback]');
      const feedbackMessage = contentRoot.querySelector('.gift-card-cart-feedback__message');
      const summary = contentRoot.querySelector('[data-gift-card-summary]');

      const updateGiftCardButtonState = () => {
        const hasSelection = Boolean(select?.value);
        if (!addButton) return;
        addButton.disabled = !hasSelection;
        addButton.setAttribute('aria-disabled', String(!hasSelection));
        addButton.classList.toggle('class-detail__button--disabled', !hasSelection);
        if (!hasSelection && feedbackMessage) {
          feedbackMessage.textContent = 'Selecciona un tipo de tarjeta para continuar.';
        }
      };

      const renderGiftCardSummary = (selectedType) => {
        if (!summary) return;
        summary.hidden = false;
        summary.innerHTML = `
          <div class="gift-card-cart-feedback__row">
            <span>Producto</span>
            <strong>${classData.title}</strong>
          </div>
          ${defaultPrice ? `
            <div class="gift-card-cart-feedback__row">
              <span>Precio</span>
              <strong>${defaultPrice}</strong>
            </div>
          ` : ''}
          <div class="gift-card-cart-feedback__row">
            <span>Tarjeta digital o fisica</span>
            <strong>${selectedType}</strong>
          </div>
        `;
      };

      updateGiftCardButtonState();

      select?.addEventListener('change', () => {
        updateGiftCardButtonState();
      });

      addButton?.addEventListener('click', () => {
        const selectedType = select?.value || '';
        if (!selectedType) {
          updateGiftCardButtonState();
          return;
        }

        const cartItems = readCart();
        cartItems.push({
          cartItemId: `${classData.id}-${Date.now()}`,
          productId: classData.id,
          slug: classData.slug,
          kind: classData.kind,
          title: classData.title,
          subtitle: classData.subtitle,
          price: defaultPrice,
          quantity: 1,
          giftCardType: selectedType,
          orderSummary: [
            {
              label: 'Tarjeta digital o fisica',
              value: selectedType
            }
          ],
          addedAt: new Date().toISOString()
        });
        writeCart(cartItems);

        if (feedback) feedback.hidden = false;
        if (feedbackMessage) {
          feedbackMessage.textContent = `Tarjeta digital o fisica: ${selectedType}`;
        }
        renderGiftCardSummary(selectedType);
      });
    }
  }

  const renderedThumbs = document.querySelector('[data-gallery-thumbs]');
  if (renderedThumbs) {
    renderedThumbs.innerHTML = '';
    classData.galleryImages.forEach((image, index) => {
      const button = document.createElement('button');
      button.className = `class-gallery__thumb ${index === 0 ? 'is-active' : ''}`;
      button.type = 'button';
      button.setAttribute('aria-label', `Ver imagen ${index + 1} de ${classData.title}`);
      button.innerHTML = `<img src="${resolvePath(image)}" alt="${classData.title} ${index + 1}" />`;
      button.addEventListener('click', () => {
        const mainImage = document.querySelector('[data-gallery-main]');
        if (mainImage) {
          mainImage.src = resolvePath(image);
        }
        renderedThumbs.querySelectorAll('.class-gallery__thumb').forEach((thumb) => thumb.classList.remove('is-active'));
        button.classList.add('is-active');
      });
      renderedThumbs.appendChild(button);
    });
  }

  const accordion = document.querySelector('[data-course-accordion]');
  if (accordion) {
    classData.program.forEach((item, index) => {
      const entry = document.createElement('div');
      entry.className = `course-accordion__item ${index === 0 ? 'is-open' : ''}`;
      const panelId = `course-panel-${index}`;
      const button = document.createElement('button');
      button.className = 'course-accordion__trigger';
      button.type = 'button';
      button.setAttribute('aria-expanded', String(index === 0));
      button.setAttribute('aria-controls', panelId);
      button.innerHTML = `
        <span>${item.title}</span>
        <span class="course-accordion__symbol" aria-hidden="true">${index === 0 ? '-' : '+'}</span>
      `;

      const panel = document.createElement('div');
      panel.className = 'course-accordion__panel';
      panel.id = panelId;
      panel.hidden = index !== 0;
      panel.innerHTML = `
        <div class="course-accordion__content">
          <p>${item.content}</p>
          ${item.points?.length ? `<ul>${item.points.map((point) => `<li>${point}</li>`).join('')}</ul>` : ''}
        </div>
      `;

      button.addEventListener('click', () => {
        const isOpen = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', String(!isOpen));
        panel.hidden = isOpen;
        entry.classList.toggle('is-open', !isOpen);
        const symbol = button.querySelector('.course-accordion__symbol');
        if (symbol) symbol.textContent = isOpen ? '+' : '-';
      });

      entry.appendChild(button);
      entry.appendChild(panel);
      accordion.appendChild(entry);
    });
  }

  window.CasaRosierSite?.initInternalPageReveal?.();
    window.CasaRosierDebug?.report?.('class-detail.js', `rendered ${classSlug}`);
  } catch (error) {
    window.CasaRosierDebug?.report?.('class-detail.js', error?.stack || String(error));
  }
})();
