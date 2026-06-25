(() => {
  const introRoot = document.querySelector('[data-home-intro-slider]');
  const resolvePath = window.CasaRosierSite?.resolvePath || ((value) => value);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!introRoot) return;

  const slidesTrack = introRoot.querySelector('[data-intro-slider-slides]');
  const dotsWrap = introRoot.querySelector('[data-intro-slider-dots]');

  if (!slidesTrack || !dotsWrap) return;

  const fallbackSlides = [
    {
      id: 'intro-1',
      text: 'Un espacio para tocar la arcilla, aprender con calma y crear piezas con una mirada propia.',
      buttonText: 'Reserva una experiencia',
      buttonHref: 'clases/index.html',
      image: 'img/1766778567125-t8t5rt.png',
      imageAlt: 'Composicion visual de piezas ceramicas y retrato en Casa Rosier'
    },
    {
      id: 'intro-2',
      text: 'Ceramica, materia y tiempo para crear con las manos en Barcelona.',
      buttonText: 'Ver clases',
      buttonHref: 'clases/index.html',
      image: 'img/c0c8f2c3-1d13-4632-9fe8-1ad322e51abd.png',
      imageAlt: 'Retrato editorial junto a piezas ceramicas claras'
    },
    {
      id: 'intro-3',
      text: 'Clases y workshops para explorar la ceramica desde la practica y el proceso.',
      buttonText: 'Ver workshops',
      buttonHref: 'workshops/index.html',
      image: 'img/0429e735-6642-4339-8e1b-72bdade5c8ad.png',
      imageAlt: 'Piezas ceramicas esmaltadas en rojo y azul sobre pedestales'
    },
    {
      id: 'intro-4',
      text: 'Un taller para probar, equivocarse, volver a empezar y descubrir nuevas formas.',
      buttonText: 'Conoce el estudio',
      buttonHref: 'el-estudio/index.html',
      image: 'img/5fd27c84-15dd-43ef-b039-2e8458a3f1a6.png',
      imageAlt: 'Coleccion de cuencos y piezas ceramicas en tonos claros'
    }
  ];

  let introSlides = fallbackSlides;
  let index = 0;
  let autoplayId;
  let dots = [];

  function renderSlides() {
    slidesTrack.innerHTML = introSlides.map((slide) => `
      <article class="home-intro-slider__slide" id="${slide.id}" data-slide-id="${slide.id}">
        <div class="intro-slider-image">
          <img src="${resolvePath(slide.image)}" alt="${slide.imageAlt}" />
        </div>
        <div class="intro-slider-content">
          <div class="intro-slider-content__inner">
            <p class="intro-slider-content__text">${slide.text}</p>
            <a class="intro-slider-content__button" href="${resolvePath(slide.buttonHref)}">${slide.buttonText}</a>
          </div>
        </div>
      </article>
    `).join('');

    dotsWrap.innerHTML = '';

    introSlides.forEach((slide, slideIndex) => {
      const dot = document.createElement('button');
      dot.className = `home-intro-slider__dot ${slideIndex === 0 ? 'is-active' : ''}`;
      dot.type = 'button';
      dot.setAttribute('aria-label', `Ir al slide ${slideIndex + 1}`);
      dot.setAttribute('aria-controls', slide.id);
      dot.setAttribute('aria-pressed', String(slideIndex === 0));
      dot.addEventListener('click', () => goTo(slideIndex));
      dotsWrap.appendChild(dot);
    });

    dots = Array.from(dotsWrap.querySelectorAll('.home-intro-slider__dot'));
    update();
  }

  function update() {
    slidesTrack.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === index;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-pressed', String(isActive));
    });
  }

  function goTo(nextIndex) {
    index = (nextIndex + introSlides.length) % introSlides.length;
    update();
  }

  function stopAutoplay() {
    clearInterval(autoplayId);
  }

  function startAutoplay() {
    if (reducedMotion) return;
    stopAutoplay();
    autoplayId = window.setInterval(() => goTo(index + 1), 4000);
  }

  introRoot.addEventListener('mouseenter', stopAutoplay);
  introRoot.addEventListener('mouseleave', startAutoplay);
  introRoot.addEventListener('focusin', stopAutoplay);
  introRoot.addEventListener('focusout', (event) => {
    const nextFocused = event.relatedTarget;
    if (nextFocused instanceof Node && introRoot.contains(nextFocused)) return;
    startAutoplay();
  });

  renderSlides();
  startAutoplay();
})();

(() => {
  const resolvePath = window.CasaRosierSite?.resolvePath || ((value) => value);
  const track = document.querySelector('.testimonial__track');
  const slides = Array.from(document.querySelectorAll('.testimonial__slide'));
  const modal = document.getElementById('testimonial-modal');
  const modalPanel = modal?.querySelector('.testimonial-modal__panel');
  const modalAvatar = document.getElementById('tm-avatar');
  const modalQuote = document.getElementById('tm-quote');
  const modalAuthor = document.getElementById('tm-author');
  const closeBtn = document.getElementById('tm-close');
  const prevBtn = document.getElementById('tm-prev');
  const nextBtn = document.getElementById('tm-next');

  if (!track || !slides.length || !modal) return;

  const clones = slides.map((slide) => {
    const clone = slide.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.tabIndex = -1;
    return clone;
  });
  clones.forEach((clone) => track.appendChild(clone));
  track.classList.add('is-animated');

  let currentSlide = 0;
  let lastTrigger = null;

  function openModal(index, trigger) {
    if (!modal || !modalPanel || !slides[index]) return;
    currentSlide = index;
    lastTrigger = trigger;
    const slide = slides[currentSlide];
    const img = slide.querySelector('.testimonial__avatar');
    const quote = slide.querySelector('.testimonial__quote');
    const author = slide.querySelector('.testimonial__author');
    if (modalAvatar && img) modalAvatar.src = img.currentSrc || img.src || resolvePath(img.getAttribute('src'));
    if (modalAvatar && img) modalAvatar.alt = img.alt;
    if (modalQuote && quote) modalQuote.textContent = quote.textContent;
    if (modalAuthor && author) modalAuthor.textContent = author.textContent;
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

  function nextSlide() {
    currentSlide = (currentSlide + 1) % slides.length;
    openModal(currentSlide, null);
  }

  function prevSlide() {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    openModal(currentSlide, null);
  }

  track.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const item = target.closest('.testimonial__slide');
    if (!item) return;
    const index = Number(item.getAttribute('data-index'));
    if (Number.isNaN(index)) return;
    openModal(index, item);
  });

  prevBtn?.addEventListener('click', prevSlide);
  nextBtn?.addEventListener('click', nextSlide);
  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (event) => {
    if (event.target instanceof HTMLElement && event.target.dataset.closeTestimonial === 'true') closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (!modal || modal.hidden) return;
    if (event.key === 'Escape') closeModal();
    if (event.key === 'ArrowRight') nextSlide();
    if (event.key === 'ArrowLeft') prevSlide();
  });
})();

(() => {
  const track = document.querySelector('.footer-social__track');
  const items = Array.from(document.querySelectorAll('.footer-social__item'));
  if (!track || !items.length) return;
  const clones = items.map((item) => {
    const clone = item.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.tabIndex = -1;
    return clone;
  });
  clones.forEach((clone) => track.appendChild(clone));
  track.classList.add('is-animated');
})();
