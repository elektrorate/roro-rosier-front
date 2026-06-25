(() => {
  const filtersRoot = document.querySelector('[data-shop-filters]');
  const grid = document.querySelector('[data-shop-grid]');
  const resolvePath = window.CasaRosierSite?.resolvePath || ((value) => value);
  const shop = window.CasaRosierShop;

  if (!shop || !filtersRoot || !grid) return;

  let activeCategory = 'all';

  const renderGrid = () => {
    const collection = shop.byCategory(activeCategory);
    grid.replaceChildren();

    collection.forEach((item) => {
      const article = document.createElement('article');
      article.className = 'content-card classes-card shop-card';

      article.innerHTML = `
        <a class="content-card__media shop-card__media" href="${resolvePath(`shop/${item.slug}/index.html`)}" aria-label="Ver pieza ${item.name}">
          <img src="${resolvePath(item.image)}" alt="${item.name}" />
        </a>
        <div class="content-card__body shop-card__body">
          <p class="content-card__meta shop-card__meta">${item.categoryLabel}</p>
          <h3 class="content-card__title card__title">${item.name}</h3>
          <div class="shop-card__facts">
            <p class="shop-card__price">${item.price}</p>
            <p class="shop-card__availability">${item.availability}</p>
          </div>
          <a class="content-card__cta shop-card__cta" href="${resolvePath(`shop/${item.slug}/index.html`)}">Ver pieza</a>
        </div>
      `;

      grid.appendChild(article);
    });
  };

  const renderFilters = () => {
    filtersRoot.replaceChildren();

    shop.categories.forEach((category) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `shop-filter ${category.key === activeCategory ? 'is-active' : ''}`;
      button.textContent = category.label;
      button.setAttribute('aria-pressed', String(category.key === activeCategory));
      button.addEventListener('click', () => {
        activeCategory = category.key;
        renderFilters();
        renderGrid();
      });
      filtersRoot.appendChild(button);
    });
  };

  renderFilters();
  renderGrid();
  window.CasaRosierSite?.initInternalPageReveal?.();
})();
