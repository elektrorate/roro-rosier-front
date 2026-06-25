(() => {
  try {
    const grid = document.querySelector('[data-collection-grid], [data-classes-grid]');
    const kind = document.body.dataset.collectionKind || 'class';
    const collection = window.CasaRosierClasses?.byKind(kind) || [];
    const resolvePath = window.CasaRosierSite?.resolvePath || ((value) => value);
    const detailBaseMap = {
      class: 'clases',
      workshop: 'workshops',
      'gift-card': 'gift-card',
      'private-booking': 'reservas-privadas'
    };
    const detailBase = detailBaseMap[kind] || 'clases';

    if (!grid) return;

    collection.forEach((item) => {
      const article = document.createElement('article');
      article.className = 'content-card classes-card';

      article.innerHTML = `
        <a class="content-card__media" href="${resolvePath(`${detailBase}/${item.slug}/index.html`)}">
          <img src="${resolvePath(item.coverImage)}" alt="${item.title}" />
        </a>
        <div class="content-card__body">
          <p class="content-card__meta">${item.category}</p>
          <h3 class="content-card__title card__title">${item.title}</h3>
          <p class="content-card__excerpt body-text">${item.excerpt}</p>
          <a class="content-card__cta" href="${resolvePath(`${detailBase}/${item.slug}/index.html`)}">leer mas</a>
        </div>
      `;

      grid.appendChild(article);
    });

    window.CasaRosierDebug?.report?.('classes-list.js', `rendered ${collection.length} items for ${kind}`);
  } catch (error) {
    window.CasaRosierDebug?.report?.('classes-list.js', error?.stack || String(error));
  }
})();
