(() => {
  const grid = document.querySelector('[data-blog-grid]');
  const filtersRoot = document.querySelector('[data-blog-filters]');
  const emptyState = document.querySelector('[data-blog-empty]');
  const carouselRoot = document.querySelector('[data-featured-carousel]');
  const collection = window.CasaRosierBlog?.published || [];
  const featured = window.CasaRosierBlog?.featured || [];
  const categories = window.CasaRosierBlog?.categories || [];
  const resolvePath = window.CasaRosierSite?.resolvePath || ((value) => value);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!grid) return;

  const formatDate = (value) => new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(value));

  function renderCards(posts) {
    grid.replaceChildren();
    if (!posts.length) {
      if (emptyState) emptyState.hidden = false;
      return;
    }

    if (emptyState) emptyState.hidden = true;

    posts.forEach((post) => {
      const article = document.createElement('article');
      article.className = 'blog-card';
      article.innerHTML = `
        <a class="blog-card__media" href="${resolvePath(`blog/${post.slug}/index.html`)}">
          <img src="${resolvePath(post.coverImage)}" alt="${post.title}" />
        </a>
        <div class="blog-card__body">
          <p class="blog-card__category">${post.category}</p>
          <h2 class="blog-card__title"><a href="${resolvePath(`blog/${post.slug}/index.html`)}">${post.title}</a></h2>
          <p class="blog-card__excerpt">${post.excerpt}</p>
          <div class="blog-card__meta">
            <time datetime="${post.publishedAt}">${formatDate(post.publishedAt)}</time>
            <a class="blog-card__link" href="${resolvePath(`blog/${post.slug}/index.html`)}">leer mas</a>
          </div>
        </div>
      `;
      grid.appendChild(article);
    });
  }

  function createFilterButton(label, value, activeValue) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `blog-filter ${value === activeValue ? 'is-active' : ''}`;
    button.textContent = label;
    button.dataset.filterValue = value;
    return button;
  }

  if (filtersRoot) {
    const activeCategory = 'all';
    const buttons = [
      createFilterButton('Todo', 'all', activeCategory),
      ...categories.map((category) => createFilterButton(category, category, activeCategory))
    ];
    buttons.forEach((button) => filtersRoot.appendChild(button));

    filtersRoot.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement)) return;
      const value = target.dataset.filterValue || 'all';
      filtersRoot.querySelectorAll('.blog-filter').forEach((button) => button.classList.toggle('is-active', button === target));
      renderCards(value === 'all' ? collection : collection.filter((post) => post.category === value));
    });
  }

  function renderFeaturedCarousel(posts) {
    if (!carouselRoot || !posts.length) {
      if (carouselRoot) carouselRoot.closest('.blog-featured')?.setAttribute('hidden', 'true');
      return;
    }

    const track = carouselRoot.querySelector('[data-carousel-track]');
    const dotsRoot = carouselRoot.querySelector('[data-carousel-dots]');
    const prevButton = carouselRoot.querySelector('[data-carousel-prev]');
    const nextButton = carouselRoot.querySelector('[data-carousel-next]');
    if (!track || !dotsRoot || !prevButton || !nextButton) return;

    let currentIndex = 0;
    let autoplayId = 0;

    track.innerHTML = posts.map((post) => `
      <article class="featured-slide">
        <div class="featured-slide__peek featured-slide__peek--media">
          <img src="${resolvePath(post.featuredImage || post.coverImage)}" alt="${post.title}" />
        </div>
        <a class="featured-slide__main" href="${resolvePath(`blog/${post.slug}/index.html`)}">
          <img class="featured-slide__main-image" src="${resolvePath(post.featuredImage || post.coverImage)}" alt="${post.title}" />
          <span class="featured-slide__main-overlay">
            <span class="featured-slide__main-title">${post.title}</span>
          </span>
        </a>
        <article class="featured-slide__peek featured-slide__peek--content">
          <p class="featured-slide__category">${post.category}</p>
          <h3><a href="${resolvePath(`blog/${post.slug}/index.html`)}">${post.title}</a></h3>
          <p class="featured-slide__excerpt">${post.featuredExcerpt || post.excerpt}</p>
          <div class="featured-slide__meta">
            <span class="featured-slide__author-initial">${post.authorInitial || (post.author || 'C').charAt(0)}</span>
            <div>
              <strong>${post.author || 'Casa Rosier'}</strong>
              <span>${formatDate(post.publishedAt)}</span>
            </div>
          </div>
        </article>
      </article>
    `).join('');

    dotsRoot.innerHTML = posts.map((_, index) => `
      <button type="button" class="featured-carousel__dot ${index === 0 ? 'is-active' : ''}" aria-label="Ir al destacado ${index + 1}" data-dot-index="${index}"></button>
    `).join('');

    const dots = Array.from(dotsRoot.querySelectorAll('.featured-carousel__dot'));

    function updateCarousel() {
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
      dots.forEach((dot, index) => dot.classList.toggle('is-active', index === currentIndex));
    }

    function goTo(index) {
      currentIndex = (index + posts.length) % posts.length;
      updateCarousel();
    }

    function startAutoplay() {
      if (reducedMotion) return;
      stopAutoplay();
      autoplayId = window.setInterval(() => goTo(currentIndex + 1), 6000);
    }

    function stopAutoplay() {
      window.clearInterval(autoplayId);
    }

    prevButton.addEventListener('click', () => goTo(currentIndex - 1));
    nextButton.addEventListener('click', () => goTo(currentIndex + 1));
    dots.forEach((dot) => {
      dot.addEventListener('click', () => goTo(Number(dot.dataset.dotIndex || '0')));
    });

    carouselRoot.addEventListener('mouseenter', stopAutoplay);
    carouselRoot.addEventListener('mouseleave', startAutoplay);
    carouselRoot.addEventListener('focusin', stopAutoplay);
    carouselRoot.addEventListener('focusout', (event) => {
      const nextFocused = event.relatedTarget;
      if (nextFocused instanceof Node && carouselRoot.contains(nextFocused)) return;
      startAutoplay();
    });
    carouselRoot.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') goTo(currentIndex - 1);
      if (event.key === 'ArrowRight') goTo(currentIndex + 1);
    });

    updateCarousel();
    startAutoplay();
  }

  renderFeaturedCarousel(featured);
  renderCards(collection);
})();
