(() => {
  const detailRoot = document.querySelector('[data-blog-post]');
  const resolvePath = window.CasaRosierSite?.resolvePath || ((value) => value);
  const blog = window.CasaRosierBlog;

  if (!detailRoot || !blog) return;

  const pathSegments = window.location.pathname.split('/').filter(Boolean);
  const lastSegment = pathSegments[pathSegments.length - 1] || '';
  const inferredSlug = lastSegment.includes('.') ? (pathSegments[pathSegments.length - 2] || '') : lastSegment;
  const slug = detailRoot.dataset.blogSlug || inferredSlug;
  const post = blog.bySlug(slug);

  if (!post) return;

  document.title = post.seoTitle || `${post.title} | Casa Rosier`;
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) {
    metaDescription.setAttribute('content', post.seoDescription || post.excerpt);
  }

  const hero = document.querySelector('[data-blog-hero]');
  if (hero) {
    hero.style.setProperty('--page-hero-image', `url("${resolvePath(post.coverImage)}")`);
    hero.dataset.headerTitle = post.title;
    hero.dataset.headerSubtitle = post.excerpt;
    hero.dataset.headerEyebrow = post.category || '';
  }

  const articleTitle = document.querySelector('[data-blog-article-title]');
  if (articleTitle) articleTitle.textContent = post.title;

  const contentRoot = document.querySelector('[data-blog-content]');
  const excerptRoot = document.querySelector('[data-blog-excerpt]');
  const relatedRoot = document.querySelector('[data-blog-related]');
  const navRoot = document.querySelector('[data-blog-nav]');
  const ctaRoot = document.querySelector('[data-blog-cta]');

  const createBlock = (block) => {
    switch (block.type) {
      case 'paragraph':
        return `<p>${block.content}</p>`;
      case 'heading':
        return block.level === 3 ? `<h3>${block.content}</h3>` : `<h2>${block.content}</h2>`;
      case 'quote':
        return `<blockquote class="blog-post__quote"><p>${block.content}</p></blockquote>`;
      case 'image':
        return `
          <figure class="blog-post__figure">
            <img src="${resolvePath(block.src)}" alt="${block.alt || ''}" />
            ${block.caption ? `<figcaption>${block.caption}</figcaption>` : ''}
          </figure>
        `;
      case 'list':
        return `<ul>${(block.items || []).map((item) => `<li>${item}</li>`).join('')}</ul>`;
      case 'gallery':
        return `
          <div class="blog-post__gallery">
            ${(block.images || []).map((image) => `
              <figure class="blog-post__gallery-item">
                <img src="${resolvePath(image.src)}" alt="${image.alt || ''}" />
              </figure>
            `).join('')}
          </div>
        `;
      case 'cta':
        return `
          <div class="blog-post__inline-cta">
            <a href="${resolvePath(block.href)}" class="blog-post__button">${block.text}</a>
          </div>
        `;
      default:
        return '';
    }
  };

  if (contentRoot) {
    contentRoot.innerHTML = post.contentBlocks.map(createBlock).join('');
  }

  if (excerptRoot) {
    excerptRoot.textContent = post.excerpt;
  }

  if (ctaRoot) {
    ctaRoot.innerHTML = `
      <p>Te apetece probar la ceramica en el taller?</p>
      <a class="blog-post__button" href="${resolvePath('clases/index.html')}">Ver clases</a>
    `;
  }

  if (navRoot) {
    const neighbors = blog.neighbors(post);
    navRoot.innerHTML = `
      <a href="${resolvePath('blog/index.html')}">Volver al blog</a>
      ${neighbors.previous ? `<a href="${resolvePath(`blog/${neighbors.previous.slug}/index.html`)}">Articulo anterior</a>` : ''}
      ${neighbors.next ? `<a href="${resolvePath(`blog/${neighbors.next.slug}/index.html`)}">Articulo siguiente</a>` : ''}
    `;
  }

  if (relatedRoot) {
    const relatedPosts = blog.related(post, 3);
    if (!relatedPosts.length) {
      relatedRoot.hidden = true;
    } else {
      relatedRoot.innerHTML = `
        <div class="container blog-related__container">
          <h2>Tambien puede interesarte</h2>
          <div class="blog-related__grid">
            ${relatedPosts.map((item) => `
              <article class="blog-related__card">
                <a class="blog-related__media" href="${resolvePath(`blog/${item.slug}/index.html`)}">
                  <img src="${resolvePath(item.coverImage)}" alt="${item.title}" />
                </a>
                <p class="blog-related__category">${item.category}</p>
                <h3><a href="${resolvePath(`blog/${item.slug}/index.html`)}">${item.title}</a></h3>
              </article>
            `).join('')}
          </div>
        </div>
      `;
    }
  }

  window.CasaRosierSite?.initInternalPageReveal?.();
})();
