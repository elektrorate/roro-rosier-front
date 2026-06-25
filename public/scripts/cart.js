(() => {
  const cartStorageKey = 'casarosier_cart_v1';
  const root = document.querySelector('[data-cart-root]');

  if (!root) return;

  const emptyState = root.querySelector('[data-cart-empty]');
  const layout = root.querySelector('[data-cart-layout]');
  const list = root.querySelector('[data-cart-list]');
  const summary = root.querySelector('[data-cart-summary]');
  const clearButton = root.querySelector('[data-cart-clear]');

  const readCart = () => {
    try {
      const raw = window.localStorage.getItem(cartStorageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_error) {
      return [];
    }
  };

  const writeCart = (items) => {
    try {
      window.localStorage.setItem(cartStorageKey, JSON.stringify(items));
    } catch (_error) {
      // Ignore storage failures and keep the page usable.
    }
  };

  const escapeHtml = (value = '') => value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const removeCartItem = (cartItemId) => {
    const nextItems = readCart().filter((item) => item.cartItemId !== cartItemId);
    writeCart(nextItems);
    render();
  };

  const renderSummary = (items) => {
    if (!summary) return;
    const totalItems = items.reduce((count, item) => count + (item.quantity || 1), 0);
    summary.innerHTML = `
      <div class="cart__summary-row">
        <span>Articulos</span>
        <strong>${totalItems}</strong>
      </div>
      ${items.map((item) => `
        <div class="cart__summary-row cart__summary-row--stacked">
          <span>${escapeHtml(item.title || 'Producto')}</span>
          <strong>${escapeHtml(item.price || '')}</strong>
        </div>
      `).join('')}
    `;
  };

  const renderItems = (items) => {
    if (!list) return;
    list.innerHTML = items.map((item) => `
      <article class="cart-item">
        <div class="cart-item__content">
          <p class="cart-item__eyebrow">${escapeHtml(item.kind || 'producto')}</p>
          <h3 class="cart-item__title">${escapeHtml(item.title || 'Producto')}</h3>
          ${item.subtitle ? `<p class="cart-item__subtitle">${escapeHtml(item.subtitle)}</p>` : ''}
          ${item.price ? `<p class="cart-item__price">${escapeHtml(item.price)}</p>` : ''}
          <div class="cart-item__meta">
            ${(item.orderSummary || []).map((row) => `
              <div class="cart-item__meta-row">
                <span>${escapeHtml(row.label || '')}</span>
                <strong>${escapeHtml(row.value || '')}</strong>
              </div>
            `).join('')}
          </div>
        </div>
        <button class="cart-item__remove" type="button" data-cart-remove="${escapeHtml(item.cartItemId || '')}">
          Quitar
        </button>
      </article>
    `).join('');

    list.querySelectorAll('[data-cart-remove]').forEach((button) => {
      button.addEventListener('click', () => {
        removeCartItem(button.getAttribute('data-cart-remove') || '');
      });
    });
  };

  const render = () => {
    const items = readCart();
    const hasItems = items.length > 0;

    if (emptyState) emptyState.hidden = hasItems;
    if (layout) layout.hidden = !hasItems;

    if (!hasItems) {
      if (list) list.innerHTML = '';
      if (summary) summary.innerHTML = '';
      return;
    }

    renderItems(items);
    renderSummary(items);
  };

  clearButton?.addEventListener('click', () => {
    writeCart([]);
    render();
  });

  render();
})();
