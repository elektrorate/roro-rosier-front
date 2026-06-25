(() => {
  const isLocalDebugHost = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
  const ensureDebugRoot = () => {
    if (!isLocalDebugHost) return null;
    let node = document.getElementById('local-debug-overlay');
    if (node) return node;
    node = document.createElement('div');
    node.id = 'local-debug-overlay';
    node.style.position = 'fixed';
    node.style.left = '16px';
    node.style.right = '16px';
    node.style.bottom = '16px';
    node.style.zIndex = '5000';
    node.style.maxWidth = '720px';
    node.style.margin = '0 auto';
    node.style.padding = '12px 14px';
    node.style.background = 'rgba(35, 23, 16, 0.94)';
    node.style.color = '#fbfaf6';
    node.style.font = '12px/1.5 monospace';
    node.style.whiteSpace = 'pre-wrap';
    node.style.borderRadius = '12px';
    node.style.boxShadow = '0 14px 28px rgba(0,0,0,0.18)';
    document.body.appendChild(node);
    return node;
  };

  const reportLocalDebug = (label, detail) => {
    if (!isLocalDebugHost) return;
    const node = ensureDebugRoot();
    if (!node) return;
    const lines = [node.textContent, `[${label}] ${detail}`].filter(Boolean);
    node.textContent = lines.join('\n');
  };

  window.CasaRosierDebug = window.CasaRosierDebug || { report: reportLocalDebug };
  window.addEventListener('error', (event) => {
    const message = event?.error?.stack || event.message || 'Unknown error';
    reportLocalDebug('window.error', message);
  });
  window.addEventListener('unhandledrejection', (event) => {
    const message = event?.reason?.stack || event?.reason || 'Unhandled promise rejection';
    reportLocalDebug('unhandledrejection', String(message));
  });

  const siteRoot = document.body.dataset.siteRoot || '.';
  const headerHomeRoot = document.querySelector('[data-header-home]');
  const headerInternoRoot = document.querySelector('[data-header-interno]');
  const navbarRoot = document.querySelector('[data-navbar-global]');

  const menuItems = [
    { label: 'Inicio', href: 'index.html#hero', order: 1, visible: true },
    {
      label: 'Clases',
      href: 'clases/index.html',
      order: 2,
      visible: true,
      children: [
        { label: 'Todas las clases', href: 'clases/index.html', order: 1, visible: true },
        { label: 'Primer contacto con torno', href: 'clases/primer-contacto-con-torno/index.html', order: 2, visible: true },
        { label: 'Modelado expresivo', href: 'clases/modelado-expresivo/index.html', order: 3, visible: true },
        { label: 'Color y acabados', href: 'clases/color-y-acabados/index.html', order: 4, visible: true }
      ]
    },
    {
      label: 'Workshops',
      href: 'workshops/index.html',
      order: 3,
      visible: true,
      children: [
        { label: 'Todos los workshops', href: 'workshops/index.html', order: 1, visible: true },
        { label: 'Gran formato', href: 'workshops/gran-formato/index.html', order: 2, visible: true },
        { label: 'Torno avanzado', href: 'workshops/torno-avanzado/index.html', order: 3, visible: true },
        { label: 'Experimentacion material', href: 'workshops/experimentacion-material/index.html', order: 4, visible: true }
      ]
    },
    {
      label: 'Experiencias',
      href: 'reservas-privadas/index.html',
      order: 4,
      visible: true,
      children: [
        { label: 'Todas las experiencias', href: 'reservas-privadas/index.html', order: 1, visible: true },
        { label: 'Experiencia para dos', href: 'reservas-privadas/experiencia-para-dos/index.html', order: 2, visible: true },
        { label: 'Celebracion privada', href: 'reservas-privadas/celebracion-privada/index.html', order: 3, visible: true },
        { label: 'Sesion para equipos', href: 'reservas-privadas/sesion-para-equipos/index.html', order: 4, visible: true }
      ]
    },
    {
      label: 'Gift Card',
      href: 'gift-card/index.html',
      order: 5,
      visible: true,
      children: [
        { label: 'Todas las gift cards', href: 'gift-card/index.html', order: 1, visible: true },
        { label: 'Beginner Class', href: 'gift-card/beginner-class/index.html', order: 2, visible: true },
        { label: 'Sculpture Class', href: 'gift-card/sculpture-class/index.html', order: 3, visible: true }
      ]
    },
    {
      label: 'El estudio',
      href: 'el-estudio/index.html',
      order: 6,
      visible: true,
      children: [
        { label: 'El estudio', href: 'el-estudio/index.html', order: 1, visible: true },
        { label: 'Bitacora', href: 'blog/index.html', order: 2, visible: true }
      ]
    },
    {
      label: 'Shop',
      href: 'shop/index.html',
      order: 7,
      visible: true
    }
  ];

  const navBtn = navbarRoot?.querySelector('.nav-mobile');
  const mobileMenu = navbarRoot?.querySelector('[data-nav-root="mobile"]');
  const desktopMenu = navbarRoot?.querySelector('[data-nav-root="desktop"]');
  const modal = document.getElementById('ig-modal');
  const desktopMedia = window.matchMedia('(min-width: 769px)');
  let openDesktopDropdown = null;
  let desktopCloseTimer = 0;
  let openMobileAccordion = null;

  const resolvePath = (path = '') => {
    if (!path) return path;
    if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
    if (siteRoot === '.' || siteRoot === './') return path;
    return `${siteRoot.replace(/\/$/, '')}/${path.replace(/^\.\//, '')}`;
  };

  const sortAndFilterItems = (items) => items
    .filter((item) => item.visible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const normalizeLink = (href) => {
    try {
      return new URL(href, window.location.href);
    } catch (_err) {
      return null;
    }
  };

  const isCurrentHref = (href) => {
    const linkUrl = normalizeLink(resolvePath(href));
    if (!linkUrl) return false;
    const currentUrl = new URL(window.location.href);
    return linkUrl.pathname === currentUrl.pathname && (linkUrl.hash ? linkUrl.hash === currentUrl.hash : true);
  };

  function HeaderHome(root) {
    if (!root) return null;
    root.dataset.headerComponent = 'HeaderHome';
    root.classList.add('header-home--ready');
    return root;
  }

  function HeaderInterno(root) {
    if (!root) return null;

    const {
      headerTitle,
      headerSubtitle,
      headerEyebrow,
      headerBackgroundImage,
      headerMobileBackgroundImage,
      headerAlignment = 'center',
      headerHeight = 'medium',
      headerOverlay = 'warm'
    } = root.dataset;

    root.dataset.headerComponent = 'HeaderInterno';
    root.classList.add(
      'header-interno--ready',
      `header-interno--${headerAlignment}`,
      `header-interno--${headerHeight}`,
      `header-interno--overlay-${headerOverlay}`
    );

    if (headerBackgroundImage) {
      root.style.setProperty('--page-hero-image', `url("${resolvePath(headerBackgroundImage)}")`);
    }

    if (headerMobileBackgroundImage) {
      root.style.setProperty('--page-hero-mobile-image', `url("${resolvePath(headerMobileBackgroundImage)}")`);
    }

    const titleNode = root.querySelector('[data-header-interno-title]');
    const subtitleNode = root.querySelector('[data-header-interno-subtitle]');
    const eyebrowNode = root.querySelector('[data-header-interno-eyebrow]');

    if (titleNode && headerTitle) titleNode.textContent = headerTitle;
    if (subtitleNode && headerSubtitle) subtitleNode.textContent = headerSubtitle;
    if (eyebrowNode && headerEyebrow) eyebrowNode.textContent = headerEyebrow;

    const inner = root.querySelector('.page-hero__inner');
    const shouldDetachTitleBlock = inner && inner.getAttribute('aria-hidden') !== 'true';

    if (shouldDetachTitleBlock) {
      let titleBlock = root.nextElementSibling;

      if (!titleBlock || !titleBlock.matches('[data-page-title-block]')) {
        titleBlock = document.createElement('section');
        titleBlock.className = 'page-title-block';
        titleBlock.dataset.pageTitleBlock = '';
        root.insertAdjacentElement('afterend', titleBlock);
      }

      titleBlock.classList.remove(
        'page-title-block--left',
        'page-title-block--center',
        'page-title-block--small',
        'page-title-block--medium',
        'page-title-block--large'
      );
      titleBlock.classList.add(`page-title-block--${headerAlignment}`, `page-title-block--${headerHeight}`);

      inner.classList.remove('header-interno__inner', 'page-hero__inner');
      inner.classList.add('page-title-block__inner');
      titleBlock.appendChild(inner);
      root.classList.add('page-hero--nav-only');
    }

    return root;
  }

  function NavbarGlobal(root, items) {
    if (!root) return null;
    const contextualItems = headerHomeRoot
      ? items.filter((item) => item.label !== 'Inicio')
      : items;
    buildDesktopMenu(contextualItems);
    buildMobileMenu(contextualItems);
    return root;
  }

  function buildDesktopMenu(items) {
    if (!desktopMenu) return;

    const list = document.createElement('ul');
    list.className = 'hero__nav-list';

    sortAndFilterItems(items).forEach((item, index) => {
      const entry = document.createElement('li');
      entry.className = 'hero__nav-item';

      const children = sortAndFilterItems(item.children || []);
      const hasChildren = children.length > 0;
      if (hasChildren) entry.classList.add('hero__nav-item--has-children');

      const group = document.createElement('div');
      group.className = 'hero__nav-group';

      const link = document.createElement('a');
      link.className = 'hero__nav-link';
      link.href = resolvePath(item.href);
      link.textContent = item.label;
      if (item.target) link.target = item.target;
      if (isCurrentHref(item.href)) link.setAttribute('aria-current', 'page');
      group.appendChild(link);

      if (hasChildren) {
        const toggle = document.createElement('button');
        const submenuId = `desktop-submenu-${index}`;
        toggle.className = 'hero__nav-toggle';
        toggle.type = 'button';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-haspopup', 'menu');
        toggle.setAttribute('aria-controls', submenuId);
        toggle.setAttribute('aria-label', `Abrir submenu de ${item.label}`);

        const arrow = document.createElement('span');
        arrow.className = 'hero__plus';
        arrow.setAttribute('aria-hidden', 'true');
        toggle.appendChild(arrow);
        group.appendChild(toggle);
      }

      entry.appendChild(group);

      if (hasChildren) {
        const submenu = document.createElement('ul');
        submenu.className = 'nav-submenu';
        submenu.id = `desktop-submenu-${index}`;
        submenu.setAttribute('role', 'menu');

        children.forEach((child) => {
          const childItem = document.createElement('li');
          childItem.className = 'nav-submenu__item';
          childItem.setAttribute('role', 'none');

          const childLink = document.createElement('a');
          childLink.className = 'nav-submenu__link';
          childLink.href = resolvePath(child.href);
          childLink.textContent = child.label;
          childLink.setAttribute('role', 'menuitem');
          if (child.target) childLink.target = child.target;
          if (isCurrentHref(child.href)) childLink.setAttribute('aria-current', 'page');

          childItem.appendChild(childLink);
          submenu.appendChild(childItem);
        });

        entry.appendChild(submenu);
      }

      list.appendChild(entry);
    });

    desktopMenu.replaceChildren(list);
  }

  function buildMobileMenu(items) {
    if (!mobileMenu) return;

    const list = document.createElement('ul');
    list.className = 'mobile-menu__list';

    sortAndFilterItems(items).forEach((item, index) => {
      const entry = document.createElement('li');
      entry.className = 'mobile-menu__item';

      const row = document.createElement('div');
      row.className = 'mobile-menu__row';

      const link = document.createElement('a');
      link.className = 'mobile-menu__link';
      link.href = resolvePath(item.href);
      link.textContent = item.label;
      if (item.target) link.target = item.target;
      if (isCurrentHref(item.href)) link.setAttribute('aria-current', 'page');
      row.appendChild(link);

      const children = sortAndFilterItems(item.children || []);
      const hasChildren = children.length > 0;

      if (hasChildren) {
        const toggle = document.createElement('button');
        const submenuId = `mobile-submenu-${index}`;
        toggle.className = 'mobile-menu__toggle';
        toggle.type = 'button';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-haspopup', 'menu');
        toggle.setAttribute('aria-controls', submenuId);
        toggle.setAttribute('aria-label', `Abrir submenu de ${item.label}`);

        const arrow = document.createElement('span');
        arrow.className = 'hero__plus';
        arrow.setAttribute('aria-hidden', 'true');
        toggle.appendChild(arrow);
        row.appendChild(toggle);
      }

      entry.appendChild(row);

      if (hasChildren) {
        const submenu = document.createElement('div');
        submenu.className = 'mobile-submenu';
        submenu.id = `mobile-submenu-${index}`;

        const inner = document.createElement('div');
        inner.className = 'mobile-submenu__inner';

        const childList = document.createElement('ul');
        childList.className = 'mobile-submenu__list';

        children.forEach((child) => {
          const childItem = document.createElement('li');
          const childLink = document.createElement('a');
          childLink.className = 'mobile-submenu__link';
          childLink.href = resolvePath(child.href);
          childLink.textContent = child.label;
          if (child.target) childLink.target = child.target;
          if (isCurrentHref(child.href)) childLink.setAttribute('aria-current', 'page');
          childItem.appendChild(childLink);
          childList.appendChild(childItem);
        });

        inner.appendChild(childList);
        submenu.appendChild(inner);
        entry.appendChild(submenu);
      }

      list.appendChild(entry);
    });

    mobileMenu.replaceChildren(list);
  }

  function setDesktopDropdown(item, isOpen) {
    const toggle = item?.querySelector('.hero__nav-toggle');
    if (!item || !toggle) return;
    item.classList.toggle('hero__nav-item--open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    openDesktopDropdown = isOpen ? item : (openDesktopDropdown === item ? null : openDesktopDropdown);
  }

  function openDesktopItem(item) {
    if (!item || !desktopMedia.matches) return;
    window.clearTimeout(desktopCloseTimer);
    if (openDesktopDropdown && openDesktopDropdown !== item) {
      setDesktopDropdown(openDesktopDropdown, false);
    }
    setDesktopDropdown(item, true);
  }

  function queueDesktopClose(item) {
    window.clearTimeout(desktopCloseTimer);
    desktopCloseTimer = window.setTimeout(() => {
      if (item && !item.matches(':hover') && !item.contains(document.activeElement)) {
        setDesktopDropdown(item, false);
      }
    }, 140);
  }

  function closeDesktopDropdowns() {
    desktopMenu?.querySelectorAll('.hero__nav-item--open').forEach((item) => setDesktopDropdown(item, false));
    openDesktopDropdown = null;
  }

  function setMobileAccordion(item, isOpen) {
    const toggle = item?.querySelector('.mobile-menu__toggle');
    if (!item || !toggle) return;
    item.classList.toggle('mobile-menu__item--open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    openMobileAccordion = isOpen ? item : (openMobileAccordion === item ? null : openMobileAccordion);
  }

  function closeMobileMenu() {
    if (!mobileMenu || !navBtn) return;
    mobileMenu.hidden = true;
    navBtn.setAttribute('aria-expanded', 'false');
  }

  function prepareRevealElement(element, delayStep = 240) {
    if (!element) return;
    if (element.dataset.revealPrepared === 'true' && element.querySelector('.reveal-line-inner')) return;
    const rawHtml = element.innerHTML.trim();
    if (!rawHtml) return;

    const segments = rawHtml
      .split(/<br\s*\/?>/i)
      .map((segment) => segment.trim())
      .filter(Boolean);

    if (!segments.length) return;

    element.classList.add('reveal-text');
    element.innerHTML = segments.map((segment, index) => `
      <span class="reveal-line">
        <span class="reveal-line-inner" style="transition-delay: ${index * delayStep}ms">${segment}</span>
      </span>
    `).join('');
    element.dataset.revealPrepared = 'true';
  }

  function activateRevealBlock(block) {
    block.classList.add('is-visible');
    block.querySelectorAll('.reveal-text').forEach((item) => item.classList.add('is-visible'));
  }

  function observeRevealBlocks(blocks) {
    if (!blocks.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      blocks.forEach(activateRevealBlock);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        activateRevealBlock(entry.target);
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.2,
      rootMargin: '0px 0px -10% 0px'
    });

    blocks.forEach((block) => observer.observe(block));
  }

  function initStudioEditorialReveal() {
    const blocks = Array.from(document.querySelectorAll('.studio-editorial-intro'));
    if (!blocks.length) return;
    observeRevealBlocks(blocks);
  }

  function initInternalPageReveal(scope = document) {
    if (headerHomeRoot) return;

    const candidateBlocks = Array.from(scope.querySelectorAll(
      '.page-title-block__inner > div, .page-hero__inner > div, .featured__head, .shop-listing__head, .blog-intro__container'
    ));

    const blocks = candidateBlocks.filter((block) => {
      const targets = block.querySelectorAll(
        '.page-hero__eyebrow, .page-hero__title, .blog-hero__subtitle, [data-blog-category], .featured__title, .featured__subtitle, .shop-listing__title, .shop-listing__intro, .blog-intro__container h2, .blog-intro__container p'
      );

      let preparedCount = 0;
      targets.forEach((target) => {
        if (!target.textContent?.trim()) return;
        prepareRevealElement(target);
        preparedCount += 1;
      });

      return preparedCount > 0;
    });

    observeRevealBlocks(blocks);
  }

  HeaderHome(headerHomeRoot);
  HeaderInterno(headerInternoRoot);
  NavbarGlobal(navbarRoot, menuItems);
  initStudioEditorialReveal();
  initInternalPageReveal();

  navBtn?.addEventListener('click', () => {
    const expanded = navBtn.getAttribute('aria-expanded') === 'true';
    navBtn.setAttribute('aria-expanded', String(!expanded));
    if (mobileMenu) mobileMenu.hidden = expanded;
  });

  desktopMenu?.querySelectorAll('.hero__nav-item--has-children').forEach((item) => {
    const toggle = item.querySelector('.hero__nav-toggle');
    const links = item.querySelectorAll('.hero__nav-link, .nav-submenu__link');

    item.addEventListener('mouseenter', () => openDesktopItem(item));
    item.addEventListener('mouseleave', () => queueDesktopClose(item));
    item.addEventListener('focusin', () => openDesktopItem(item));
    item.addEventListener('focusout', (event) => {
      const nextFocused = event.relatedTarget;
      if (nextFocused instanceof Node && item.contains(nextFocused)) return;
      queueDesktopClose(item);
    });

    toggle?.addEventListener('click', (event) => {
      event.preventDefault();
      const isOpen = item.classList.contains('hero__nav-item--open');
      if (isOpen) {
        setDesktopDropdown(item, false);
      } else {
        openDesktopItem(item);
      }
    });

    links.forEach((link) => {
      link.addEventListener('click', () => closeDesktopDropdowns());
    });
  });

  mobileMenu?.querySelectorAll('.mobile-menu__item').forEach((item) => {
    const toggle = item.querySelector('.mobile-menu__toggle');
    const links = item.querySelectorAll('.mobile-menu__link, .mobile-submenu__link');

    toggle?.addEventListener('click', () => {
      const isOpen = item.classList.contains('mobile-menu__item--open');
      if (openMobileAccordion && openMobileAccordion !== item) {
        setMobileAccordion(openMobileAccordion, false);
      }
      setMobileAccordion(item, !isOpen);
    });

    links.forEach((link) => {
      link.addEventListener('click', () => closeMobileMenu());
    });
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;

    if (desktopMenu && !desktopMenu.contains(target)) closeDesktopDropdowns();
    if (mobileMenu && navBtn && !mobileMenu.hidden && !mobileMenu.contains(target) && !navBtn.contains(target)) {
      closeMobileMenu();
    }
  });

  const modalPanel = modal?.querySelector('.ig-modal__panel');
  const modalImage = document.getElementById('ig-image');
  const modalTitle = document.getElementById('ig-title');
  const modalBody = document.getElementById('ig-body');
  const modalDate = document.getElementById('ig-date');
  const socialTrack = document.querySelector('.social__track');
  const socialItems = Array.from(document.querySelectorAll('.social__item'));
  const closeBtn = document.getElementById('ig-close');
  const prevBtn = document.getElementById('ig-prev');
  const nextBtn = document.getElementById('ig-next');
  const studioLightbox = document.getElementById('studio-lightbox');
  const studioLightboxPanel = studioLightbox?.querySelector('.studio-lightbox__panel');
  const studioLightboxImage = document.getElementById('studio-lightbox-image');
  const studioLightboxClose = document.getElementById('studio-lightbox-close');
  const galleryLightboxTriggers = Array.from(document.querySelectorAll('[data-gallery-lightbox-trigger]'));
  const posts = [
    { img: resolvePath('img/social-1.jpg'), title: 'Serie en proceso', body: 'Nicolini es de esas alumnas que llegan con una idea clara... y salen con tres mejores. Disenadora de profesion y espiritu meticuloso por naturaleza, convierte cada pieza en un pequeno sistema perfectamente pensado.\nLa ves trabajar y entiendes todo: orden, sensibilidad y una creatividad que no pide permiso.\nAsi da gusto ensenar. Y asi da gusto ver crecer proyectos.', date: '10 DE DICIEMBRE DE 2025' },
    { img: resolvePath('img/social-2.jpg'), title: 'Texturas y color', body: 'Nicolini es de esas alumnas que llegan con una idea clara... y salen con tres mejores. Disenadora de profesion y espiritu meticuloso por naturaleza, convierte cada pieza en un pequeno sistema perfectamente pensado.\nLa ves trabajar y entiendes todo: orden, sensibilidad y una creatividad que no pide permiso.\nAsi da gusto ensenar. Y asi da gusto ver crecer proyectos.', date: '10 DE DICIEMBRE DE 2025' },
    { img: resolvePath('img/social-3.jpg'), title: 'Mesa de taller', body: 'Nicolini es de esas alumnas que llegan con una idea clara... y salen con tres mejores. Disenadora de profesion y espiritu meticuloso por naturaleza, convierte cada pieza en un pequeno sistema perfectamente pensado.\nLa ves trabajar y entiendes todo: orden, sensibilidad y una creatividad que no pide permiso.\nAsi da gusto ensenar. Y asi da gusto ver crecer proyectos.', date: '10 DE DICIEMBRE DE 2025' },
    { img: resolvePath('img/social-4.jpeg'), title: 'Horno y resultados', body: 'Nicolini es de esas alumnas que llegan con una idea clara... y salen con tres mejores. Disenadora de profesion y espiritu meticuloso por naturaleza, convierte cada pieza en un pequeno sistema perfectamente pensado.\nLa ves trabajar y entiendes todo: orden, sensibilidad y una creatividad que no pide permiso.\nAsi da gusto ensenar. Y asi da gusto ver crecer proyectos.', date: '10 DE DICIEMBRE DE 2025' }
  ];
  let currentPost = 0;
  let lastTrigger = null;
  let lastLightboxTrigger = null;

  const getFocusable = () => modal
    ? Array.from(modal.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')).filter((el) => !el.disabled)
    : [];

  function renderPost(index) {
    if (!modalImage || !modalTitle || !modalBody || !modalDate) return;
    const post = posts[index];
    modalImage.src = post.img;
    modalTitle.textContent = post.title;
    modalBody.textContent = post.body;
    modalDate.textContent = post.date;
  }

  function openModal(index, trigger) {
    if (!modal || !modalPanel) return;
    currentPost = index;
    lastTrigger = trigger;
    renderPost(currentPost);
    modal.hidden = false;
    modal.classList.add('is-open');
    document.body.classList.add('modal-open');
    modalPanel.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTrigger) lastTrigger.focus();
  }

  function openStudioLightbox(trigger) {
    if (!studioLightbox || !studioLightboxImage || !studioLightboxPanel) return;
    const imageNode = trigger.querySelector('img');
    const imageSrc = imageNode?.currentSrc || imageNode?.src || trigger.getAttribute('data-lightbox-src');
    const imageAlt = trigger.getAttribute('data-lightbox-alt') || '';
    if (!imageSrc) return;
    lastLightboxTrigger = trigger;
    studioLightboxImage.src = /^(https?:|file:|blob:|data:)/.test(imageSrc) ? imageSrc : resolvePath(imageSrc);
    studioLightboxImage.alt = imageAlt;
    studioLightbox.removeAttribute('hidden');
    studioLightbox.classList.add('is-open');
    document.body.classList.add('modal-open');
    studioLightboxPanel.focus();
  }

  function closeStudioLightbox() {
    if (!studioLightbox) return;
    studioLightbox.classList.remove('is-open');
    studioLightbox.setAttribute('hidden', '');
    document.body.classList.remove('modal-open');
    if (lastLightboxTrigger) lastLightboxTrigger.focus();
  }

  function nextPost() {
    currentPost = (currentPost + 1) % posts.length;
    renderPost(currentPost);
  }

  function prevPost() {
    currentPost = (currentPost - 1 + posts.length) % posts.length;
    renderPost(currentPost);
  }

  if (socialTrack && socialItems.length) {
    const clones = socialItems.map((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.tabIndex = -1;
      return clone;
    });
    clones.forEach((clone) => socialTrack.appendChild(clone));
    socialTrack.classList.add('is-animated');
  }

  socialTrack?.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const item = target.closest('.social__item');
    if (!item) return;
    const index = Number(item.getAttribute('data-index'));
    if (Number.isNaN(index)) return;
    openModal(index, item);
  });

  nextBtn?.addEventListener('click', nextPost);
  prevBtn?.addEventListener('click', prevPost);
  closeBtn?.addEventListener('click', closeModal);
  studioLightboxClose?.addEventListener('click', closeStudioLightbox);
  modal?.addEventListener('click', (event) => {
    if (event.target instanceof HTMLElement && event.target.dataset.closeModal === 'true') closeModal();
  });
  studioLightbox?.addEventListener('click', (event) => {
    if (event.target instanceof HTMLElement && event.target.dataset.closeStudioLightbox === 'true') closeStudioLightbox();
  });
  studioLightboxPanel?.addEventListener('click', (event) => {
    if (event.target === studioLightboxPanel) closeStudioLightbox();
  });

  galleryLightboxTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      openStudioLightbox(trigger);
    });
  });

  const cookieKey = 'casarosier_cookie_accept_v1';
  const cookieBar = document.getElementById('cookiebar');
  const cookieButtons = document.querySelectorAll('[data-cookie-action]');
  let cookiePref = null;

  function syncCookiebarLayout() {
    if (!cookieBar) return;
    const isVisible = !cookieBar.hidden;
    document.body.classList.toggle('cookiebar-visible', isVisible);
    document.body.style.setProperty('--cookiebar-offset', isVisible ? `${cookieBar.offsetHeight}px` : '0px');
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeDesktopDropdowns();
      if (openMobileAccordion) setMobileAccordion(openMobileAccordion, false);
      if (mobileMenu && !mobileMenu.hidden) closeMobileMenu();
      if (modal && !modal.hidden) closeModal();
      if (studioLightbox && !studioLightbox.hidden) closeStudioLightbox();
    }

    if (!modal || modal.hidden) return;
    if (event.key === 'ArrowRight') nextPost();
    if (event.key === 'ArrowLeft') prevPost();
    if (event.key === 'Tab') {
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  desktopMedia.addEventListener('change', (event) => {
    if (!event.matches) {
      closeDesktopDropdowns();
    } else if (mobileMenu && !mobileMenu.hidden) {
      closeMobileMenu();
    }
  });

  try {
    cookiePref = window.localStorage.getItem(cookieKey);
  } catch (_err) {
    cookiePref = null;
  }

  if (cookieBar && !cookiePref) cookieBar.hidden = false;
  syncCookiebarLayout();

  cookieButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-cookie-action') || 'accept';
      try {
        window.localStorage.setItem(cookieKey, action);
      } catch (_err) {
        // Ignore storage errors and still allow dismissing the banner.
      }
      if (cookieBar) cookieBar.hidden = true;
      syncCookiebarLayout();
    });
  });

  window.addEventListener('resize', syncCookiebarLayout);

  window.CasaRosierSite = {
    resolvePath,
    menuItems,
    HeaderHome,
    HeaderInterno,
    NavbarGlobal,
    initInternalPageReveal
  };

  reportLocalDebug('site.js', `loaded for ${window.location.pathname}`);
})();

