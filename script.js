'use strict';

// Preserve links to the journal's former location in the author page.
if (
  /\/misaka10320\.html$/.test(location.pathname) &&
  /^(#sociology-log|#chapter-one-map|#study-\d{4}-\d{2}-\d{2}|#sociology-)/.test(location.hash)
) {
  location.replace('sociology-log.html' + (location.hash === '#sociology-log' ? '' : location.hash));
}

// ==========================================================================
// 1. Apple Liquid Glass Morphing Lens inside Floating Navbar
// ==========================================================================
(() => {
  const navLinks = document.querySelector('.nav-links');
  if (!navLinks) return;

  const links = Array.from(navLinks.querySelectorAll('a'));
  if (!links.length) return;

  const lens = document.createElement('span');
  lens.className = 'lg-nav-lens';
  lens.setAttribute('aria-hidden', 'true');
  navLinks.prepend(lens);

  const activeLink = navLinks.querySelector('a[aria-current="page"]');

  function moveLensTo(target) {
    if (!target || !target.offsetWidth) {
      lens.classList.remove('is-visible');
      return;
    }
    lens.style.width = `${target.offsetWidth}px`;
    lens.style.transform = `translate3d(${target.offsetLeft}px, -50%, 0)`;
    lens.classList.add('is-visible');
  }

  if (activeLink) {
    requestAnimationFrame(() => moveLensTo(activeLink));
  }

  links.forEach((link) => {
    link.addEventListener('pointerenter', () => moveLensTo(link));
    link.addEventListener('focus', () => moveLensTo(link));
  });

  navLinks.addEventListener('pointerleave', () => {
    if (activeLink) moveLensTo(activeLink);
    else lens.classList.remove('is-visible');
  });

  navLinks.addEventListener('focusout', (e) => {
    if (!navLinks.contains(e.relatedTarget)) {
      if (activeLink) moveLensTo(activeLink);
      else lens.classList.remove('is-visible');
    }
  });

  addEventListener(
    'resize',
    () => {
      if (activeLink && lens.classList.contains('is-visible')) moveLensTo(activeLink);
    },
    { passive: true }
  );
})();

// ==========================================================================
// 2. Apple Liquid Glass Motion Engine: Smooth Scroll, Elastic Reveals & Hero
// ==========================================================================
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const easeOut = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const entranceSelectors =
    '[data-page-entrance], .home-masthead .hero-copy > *, .home-masthead .home-cover-link, .author-page .hero > *, .reading-head > *, .learning-heading';
  const revealSelectors =
    '[data-scroll-reveal], .home-section-heading, .home-author, .home-study-feature, .home-study-index li, .home-story, .home-photo-head, .home-gallery-card, .home-colophon, .feature, .research, .wang-feature, .essay-card, .rn-entry, .photo-series-head, .photo-card, .reading-related, .study-reading-entry, .sociology-card, .glossary-writing';

  let lenis = null;
  let observer = null;
  let entered = false;
  let hasViewTransition = false;
  const activeAnimations = new Set();
  const restored = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';

  addEventListener('pagereveal', (event) => {
    hasViewTransition = Boolean(event.viewTransition);
  });

  function animateEntranceItem(element, distance, delay) {
    if (reduced.matches || typeof element.animate !== 'function' || element.matches(':focus-within')) return;
    const anim = element.animate(
      [
        { opacity: 0, transform: `translate3d(0, ${distance}px, 0) scale(0.978)` },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
      ],
      { duration: 860, delay, easing: easeOut, fill: 'backwards' }
    );
    activeAnimations.add(anim);
    anim.finished.then(
      () => activeAnimations.delete(anim),
      () => activeAnimations.delete(anim)
    );
  }

  function playEntrance() {
    if (entered || document.body.classList.contains('modal-open')) return;
    entered = true;
    if (location.hash || restored || hasViewTransition || scrollY > 36) return;
    const items = Array.from(document.querySelectorAll(entranceSelectors));
    let visibleIdx = 0;
    items.forEach((element) => {
      if (element.getBoundingClientRect().top >= innerHeight * 1.05) return;
      const dist = element.matches('.home-cover-link') ? 34 : 24;
      animateEntranceItem(element, dist, Math.min(visibleIdx, 6) * 68);
      visibleIdx += 1;
    });
  }

  function syncModalState() {
    if (document.body.classList.contains('modal-open')) {
      lenis?.stop();
    } else {
      lenis?.start();
      playEntrance();
    }
  }

  new MutationObserver(syncModalState).observe(document.body, {
    attributes: true,
    attributeFilter: ['class'],
  });

  function setupScroll() {
    if (lenis) {
      lenis.destroy();
      lenis = null;
    }
    if (!reduced.matches && typeof window.Lenis === 'function') {
      lenis = new window.Lenis({
        autoRaf: true,
        lerp: 0.11,
        wheelMultiplier: 0.96,
        smoothWheel: true,
        syncTouch: false,
        anchors: { offset: -84 },
        stopInertiaOnNavigate: true,
        prevent: (node) =>
          Boolean(
            node.closest?.(
              'dialog, .contents, .chart-scroll, .table-scroll, .home-gallery-rail, [data-lenis-prevent]'
            )
          ),
      });
      if (document.body.classList.contains('modal-open')) lenis.stop();
    }
  }

  function setupReveals() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }

    const targets = Array.from(document.querySelectorAll(revealSelectors));
    if (reduced.matches || !('IntersectionObserver' in window)) {
      document.documentElement.classList.remove('ap-motion');
      targets.forEach((el) => {
        el.removeAttribute('data-ap-reveal');
        el.style.removeProperty('--ap-delay');
      });
      return;
    }

    document.documentElement.classList.add('ap-motion');

    const parentCounters = new WeakMap();
    const pendingTargets = [];

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < innerHeight * 0.94) {
        el.removeAttribute('data-ap-reveal');
        return;
      }
      const parent = el.parentElement;
      const siblingIndex = parent ? parentCounters.get(parent) || 0 : 0;
      if (parent) parentCounters.set(parent, siblingIndex + 1);
      el.style.setProperty('--ap-delay', `${Math.min(siblingIndex, 5) * 65}ms`);
      el.setAttribute('data-ap-reveal', 'hidden');
      pendingTargets.push(el);
    });

    function revealElement(el) {
      if (el.getAttribute('data-ap-reveal') !== 'visible') {
        el.setAttribute('data-ap-reveal', 'visible');
      }
    }

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
          if (isIntersecting || boundingClientRect.top < innerHeight * 0.92) {
            revealElement(target);
            observer?.unobserve(target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px -28px 0px' }
    );

    pendingTargets.forEach((el) => observer.observe(el));

    let sweepPending = false;
    function sweepVisible() {
      sweepPending = false;
      for (const el of pendingTargets) {
        if (el.getAttribute('data-ap-reveal') === 'visible') continue;
        if (el.getBoundingClientRect().top <= innerHeight * 0.98) {
          revealElement(el);
          observer?.unobserve(el);
        }
      }
    }
    addEventListener(
      'scroll',
      () => {
        if (!sweepPending) {
          sweepPending = true;
          requestAnimationFrame(sweepVisible);
        }
      },
      { passive: true }
    );
  }

  setupScroll();
  setupReveals();
  requestAnimationFrame(playEntrance);

  addEventListener('focusin', (event) => {
    activeAnimations.forEach((anim) => {
      if (anim.effect?.target?.contains(event.target)) anim.cancel();
    });
    const revealParent = event.target?.closest?.('[data-ap-reveal="hidden"]');
    if (revealParent) revealParent.setAttribute('data-ap-reveal', 'visible');
  });

  reduced.addEventListener('change', () => {
    activeAnimations.forEach((a) => a.cancel());
    setupScroll();
    setupReveals();
  });

  addEventListener('pageshow', () => {
    lenis?.resize();
    syncModalState();
  });
})();

document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// ==========================================================================
// 3. Single-Frame Scroll Choreography:
//    - Adaptive Floating Liquid Glass Capsule (Crystal Light <-> Smoked Dark)
//    - Hero Scroll-Driven Scale & Parallax
//    - Night Photography Depth Parallax
//    - Reading Progress Filament & Liquid Glass TOC Active Pill
// ==========================================================================
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('.nav');
  const navInner = nav?.querySelector('.nav-inner');
  const progress = document.querySelector('.progress');
  const article = document.querySelector('article.prose');

  const heroCopy = document.querySelector('.home-masthead .hero-copy');
  const heroFrame = document.querySelector('.home-cover-frame');
  const nightSection = document.querySelector('.home-night');

  const darkSections = Array.from(
    document.querySelectorAll('[data-nav-theme="dark"], .home-night, #photos-star, #photos-perseids')
  );

  const chapterLinks = Array.from(document.querySelectorAll('.contents a[href^="#"]'));
  const chapters = chapterLinks
    .map((link) => ({
      link,
      section: document.getElementById(decodeURIComponent(link.hash.slice(1))),
    }))
    .filter((item) => item.section)
    .sort((a, b) =>
      a.section === b.section
        ? 0
        : a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING
          ? -1
          : 1
    );

  const photoIndexLinks = Array.from(document.querySelectorAll('.photo-index a[href^="#"]'));
  const photoSeries = photoIndexLinks
    .map((link) => ({
      link,
      section: document.getElementById(decodeURIComponent(link.hash.slice(1))),
    }))
    .filter((item) => item.section);

  let pending = false;
  let activeChapter = null;
  let activePhotoSeries = null;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function updateFrame() {
    pending = false;
    const navRect = navInner ? navInner.getBoundingClientRect() : { top: 12, bottom: 66 };
    const navProbeBottom = navRect.bottom - 12;
    const navProbeTop = navRect.top + 12;

    if (nav) {
      nav.classList.toggle('is-scrolled', scrollY > 14);
      const overDark = darkSections.some((sec) => {
        const r = sec.getBoundingClientRect();
        return r.top <= navProbeBottom && r.bottom >= navProbeTop;
      });
      nav.classList.toggle('is-over-dark', overDark);
    }

    if (!reduced.matches) {
      if (heroFrame) {
        const rect = heroFrame.getBoundingClientRect();
        const total = innerHeight + rect.height;
        const raw = clamp((innerHeight - rect.top) / Math.max(1, total), 0, 1);
        heroFrame.style.setProperty('--hero-progress', raw.toFixed(4));
      }

      if (heroCopy && innerWidth > 600) {
        const fadeP = clamp(scrollY / 380, 0, 1);
        heroCopy.style.transform = `translate3d(0, ${(-fadeP * 16).toFixed(1)}px, 0)`;
        heroCopy.style.opacity = String((1 - fadeP * 0.38).toFixed(3));
      } else if (heroCopy) {
        heroCopy.style.transform = '';
        heroCopy.style.opacity = '';
      }

      if (nightSection) {
        const rect = nightSection.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight) {
          const centerOffset = (rect.top + rect.height * 0.5 - innerHeight * 0.5) / innerHeight;
          const shift = clamp(centerOffset * -48, -56, 56);
          nightSection.style.setProperty('--night-y', `${shift.toFixed(1)}px`);
        }
      }
    }

    if (progress && article) {
      const rect = article.getBoundingClientRect();
      const start = rect.top + scrollY - 120;
      const distance = Math.max(1, rect.height - innerHeight + 160);
      progress.style.width = `${clamp(((scrollY - start) / distance) * 100, 0, 100)}%`;
    }

    if (chapters.length) {
      let current = null;
      for (const item of chapters) {
        if (item.section.getBoundingClientRect().top <= 165) current = item;
        else break;
      }
      if (current !== activeChapter) {
        activeChapter?.link.removeAttribute('aria-current');
        current?.link.setAttribute('aria-current', 'location');
        activeChapter = current;
      }
    }

    if (photoSeries.length) {
      let currentSeries = photoSeries[0];
      for (const item of photoSeries) {
        if (item.section.getBoundingClientRect().top <= 180) currentSeries = item;
        else break;
      }
      if (currentSeries !== activePhotoSeries) {
        activePhotoSeries?.link.removeAttribute('aria-current');
        currentSeries?.link.setAttribute('aria-current', 'true');
        activePhotoSeries = currentSeries;
      }
    }
  }

  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(updateFrame);
    }
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('pageshow', schedule);
  if (article && 'ResizeObserver' in window) new ResizeObserver(schedule).observe(article);
  updateFrame();
})();

// ==========================================================================
// 4. Pointer-Reactive Liquid Glass Caustic Sheen on Capsules & Cards
// ==========================================================================
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = document.querySelectorAll(
    '.nav-inner, .home-author, .home-study-feature, .home-study-index a, .home-story, .author-page .research, .author-page .wang-feature, .author-page .essay-card, .rn-entry, .reading-page .reading-related-link, .study-reading-entry'
  );

  cards.forEach((card) => {
    card.classList.add('ap-spotlight');
    if (card.matches('.home-author-dark, .home-story-text, .essay-card')) {
      card.classList.add('ap-spotlight-dark');
    }
    card.addEventListener(
      'pointermove',
      (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
      },
      { passive: true }
    );
  });
})();

// ==========================================================================
// 5. Horizontal Photography Carousel Controls (Homepage)
// ==========================================================================
(() => {
  const rail = document.querySelector('[data-gallery-rail]');
  if (!rail) return;
  const prevBtn = document.querySelector('[data-gallery-prev]');
  const nextBtn = document.querySelector('[data-gallery-next]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function stepSize() {
    const firstCard = rail.querySelector('.home-gallery-card');
    return firstCard ? firstCard.getBoundingClientRect().width + 20 : 340;
  }

  function syncButtons() {
    const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth - 4);
    if (prevBtn) prevBtn.disabled = rail.scrollLeft <= 4;
    if (nextBtn) nextBtn.disabled = rail.scrollLeft >= maxScroll;
  }

  prevBtn?.addEventListener('click', () => {
    rail.scrollBy({ left: -stepSize(), behavior: reduced.matches ? 'auto' : 'smooth' });
  });
  nextBtn?.addEventListener('click', () => {
    rail.scrollBy({ left: stepSize(), behavior: reduced.matches ? 'auto' : 'smooth' });
  });

  rail.addEventListener('scroll', syncButtons, { passive: true });
  addEventListener('resize', syncButtons, { passive: true });
  syncButtons();
})();

// ==========================================================================
// 6. First-Visit iOS 26 Liquid Glass Introduction Sheet
// ==========================================================================
(() => {
  if (document.body.dataset.intro === 'manual' && !document.querySelector('[data-open-intro]')) return;
  const seenKey = 'polyphony-introduction-v1';
  const dialog = document.createElement('dialog');
  dialog.className = 'intro-dialog';
  dialog.setAttribute('aria-labelledby', 'intro-title');
  dialog.setAttribute('aria-describedby', 'intro-description');
  dialog.innerHTML =
    '<button class="intro-close" type="button" aria-label="关闭介绍">×</button>' +
    '<div class="intro-content">' +
    '<div class="intro-identity"><img class="intro-mark" src="assets/mark.svg?v=20261207" width="24" height="24" alt="" aria-hidden="true"><p class="eyebrow">复调 / POLYPHONY</p></div>' +
    '<h2 id="intro-title">写作，是把习以为常的世界，<span>重新变成一个问题。</span></h2>' +
    '<p class="intro-philosophy">我们不必拥有相同的答案，<br>但可以在彼此的文字里，重新理解人的处境。</p>' +
    '<p id="intro-description" class="intro-description">这里是 <strong>Misaka10320</strong> 与 <strong>花間堂 / florahals</strong> 共同发表文章的地方。我们分别写下文化研究、文学评论与社会观察，也用摄影记录城市、山水与夜空。<br>两种声音，各自成文；在此相遇。</p>' +
    '<button class="intro-enter" type="button">进入复调</button>' +
    '<p class="intro-note">让阅读，成为另一场思考。</p>' +
    '</div>';
  document.body.append(dialog);

  if (typeof dialog.showModal !== 'function') {
    dialog.remove();
    document.querySelectorAll('[data-open-intro]').forEach((b) => (b.hidden = true));
    return;
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let closing = false;
  let returnFocus = null;
  let backdropStarted = false;
  const remember = () => {
    try {
      sessionStorage.setItem(seenKey, '1');
    } catch {}
  };

  function show(trigger) {
    if (dialog.open || closing) return;
    returnFocus = trigger || null;
    dialog.classList.remove('is-closing');
    document.body.classList.add('modal-open');
    dialog.showModal();
  }

  function close() {
    if (!dialog.open || closing) return;
    closing = true;
    remember();
    const finish = () => {
      dialog.close();
      dialog.classList.remove('is-closing');
      document.body.classList.remove('modal-open');
      closing = false;
      if (returnFocus?.isConnected) {
        returnFocus.focus({ preventScroll: true });
      } else {
        const main = document.querySelector('main');
        if (main) {
          main.tabIndex = -1;
          main.focus({ preventScroll: true });
          main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true });
        }
      }
    };
    if (reduce.matches) finish();
    else {
      dialog.classList.add('is-closing');
      setTimeout(finish, 240);
    }
  }

  dialog.querySelector('.intro-close').addEventListener('click', close);
  dialog.querySelector('.intro-enter').addEventListener('click', close);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });

  const outside = (event) => {
    const r = dialog.getBoundingClientRect();
    return event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom;
  };
  dialog.addEventListener('pointerdown', (event) => {
    backdropStarted = outside(event);
  });
  dialog.addEventListener('click', (event) => {
    if (backdropStarted && outside(event)) close();
    backdropStarted = false;
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const items = Array.from(dialog.querySelectorAll('button:not([disabled])'));
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.querySelectorAll('[data-open-intro]').forEach((button) => {
    button.addEventListener('click', () => show(button));
  });

  let seen = false;
  try {
    seen = sessionStorage.getItem(seenKey) === '1';
  } catch {}
  if (!seen && document.body.dataset.intro !== 'manual') show();
})();

// ==========================================================================
// 7. Liquid Glass Cinema Photo Lightbox (Homepage Carousel & Author Gallery)
// ==========================================================================
(() => {
  const photos = Array.from(document.querySelectorAll('[data-photo]'));
  if (!photos.length || typeof HTMLDialogElement === 'undefined') return;

  const dialog = document.createElement('dialog');
  dialog.className = 'photo-lightbox';
  dialog.setAttribute('aria-label', 'Misaka10320 摄影作品');
  dialog.setAttribute('data-lenis-prevent', '');
  dialog.innerHTML =
    '<button type="button" class="lightbox-close" aria-label="关闭大图">×</button>' +
    '<div class="lightbox-stage"><img alt=""><p class="lightbox-status" role="status">正在载入照片…</p></div>' +
    '<div class="lightbox-bar">' +
    '<button type="button" class="lightbox-prev" aria-label="上一张照片">‹</button>' +
    '<p class="lightbox-caption" aria-live="polite"></p>' +
    '<button type="button" class="lightbox-next" aria-label="下一张照片">›</button>' +
    '</div>';
  document.body.append(dialog);

  if (typeof dialog.showModal !== 'function') {
    dialog.remove();
    return;
  }

  const img = dialog.querySelector('img');
  const caption = dialog.querySelector('.lightbox-caption');
  const status = dialog.querySelector('.lightbox-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let trigger = null;
  let closing = false;

  function display(next) {
    index = (next + photos.length) % photos.length;
    const photo = photos[index];
    img.hidden = true;
    status.hidden = false;
    status.textContent = '正在载入照片…';
    img.alt = photo.dataset.caption || '';
    caption.textContent = `${photo.dataset.caption || ''}  ·  ${index + 1} / ${photos.length}`;
    img.src = photo.href;
  }

  img.addEventListener('load', () => {
    img.hidden = false;
    status.hidden = true;
    if (!reduced.matches) {
      img.animate(
        [
          { opacity: 0, transform: 'scale(0.965)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 500, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      );
    }
    const preloadNext = new Image();
    preloadNext.src = photos[(index + 1) % photos.length].href;
  });

  img.addEventListener('error', () => {
    status.hidden = false;
    status.textContent = '照片暂时无法载入，请切换后重试。';
  });

  function close() {
    if (closing || !dialog.open) return;
    closing = true;
    const finish = () => {
      dialog.close();
      dialog.classList.remove('is-closing');
      document.body.classList.remove('modal-open');
      closing = false;
      trigger?.focus({ preventScroll: true });
    };
    if (reduced.matches) finish();
    else {
      dialog.classList.add('is-closing');
      setTimeout(finish, 220);
    }
  }

  photos.forEach((photo, n) => {
    photo.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = photo;
      display(n);
      document.body.classList.add('modal-open');
      dialog.showModal();
    });
  });

  dialog.querySelector('.lightbox-close').addEventListener('click', close);
  dialog.querySelector('.lightbox-prev').addEventListener('click', () => display(index - 1));
  dialog.querySelector('.lightbox-next').addEventListener('click', () => display(index + 1));
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      display(index - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      display(index + 1);
    }
  });

  dialog.querySelector('.lightbox-stage').addEventListener('click', (event) => {
    if (event.target === event.currentTarget) close();
  });

  let startX = 0;
  let startY = 0;
  const stage = dialog.querySelector('.lightbox-stage');
  stage.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length === 1) {
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
      }
    },
    { passive: true }
  );
  stage.addEventListener(
    'touchend',
    (event) => {
      const t = event.changedTouches[0];
      if (!t || event.touches.length) return;
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        display(index + (dx < 0 ? 1 : -1));
      }
    },
    { passive: true }
  );
})();
