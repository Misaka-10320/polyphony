'use strict';

(() => {
  const translations = {
    section: '学習センター',
    title: '学習と復習',
    description: '本の章を復習し、学習記録を読み、用語を調べる。',
    reading: '読書ノート',
    readingMeta: '『社会問題の社会学』全6章と『若者と労働』第1章。各章に要点とマインドマップを収録。',
    journal: '社会学<br>学習記録',
    journalMeta: '18件の記録 · 10月29日更新',
    sociology: '社会学<br>用語解説',
    sociologyMeta: '249用語 · 中文 / 日本語',
    international: '国際政治<br>用語解説',
    internationalMeta: '中国語版 · 大学・年度別の出題記録',
    enter: '開く <span aria-hidden="true">↗</span>',
    footnote: '概念を起点に、理解をつなげる。',
    languages: '検索 · お気に入り · 復習',
    replay: 'バブルの動きを再生 ↻',
    home: '← ホームへ',
  };

  const targets = [...document.querySelectorAll('[data-learning-ui]')].map((el) => ({
    el,
    zh: el.innerHTML,
    ja: translations[el.dataset.learningUi],
  }));

  function setLanguage(lang) {
    const ja = lang === 'ja';
    targets.forEach((t) => (t.el.innerHTML = ja ? t.ja : t.zh));
    document.documentElement.lang = ja ? 'ja' : 'zh-CN';
    document.title = ja ? '学習 · 复调' : '学习 · 复调';
    document.querySelectorAll('[data-learning-lang]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.learningLang === lang));
    });
    document.querySelector('.learning-bubbles')?.setAttribute('aria-label', ja ? '学習コンテンツを選ぶ' : '选择学习板块');
    document.querySelector('.learning-language')?.setAttribute('aria-label', ja ? '学習入口の言語切り替え' : '学习入口语言切换');
    try {
      localStorage.setItem('polyphony-sociology-language', lang);
    } catch {}
  }

  document.querySelectorAll('[data-learning-lang]').forEach((b) => {
    b.addEventListener('click', () => setLanguage(b.dataset.learningLang));
  });

  let lang = 'zh';
  try {
    lang = localStorage.getItem('polyphony-sociology-language') === 'ja' ? 'ja' : 'zh';
  } catch {}
  setLanguage(lang);

  // ========================================================================
  // Authentic iOS 7 Game Center Bubble Physics Engine
  // - Spring launch entrance with damped elastic bounce & jelly squash
  // - Continuous zero-G multi-axis Lissajous organic drift & breathing
  // - Interactive cursor fluid parallax, hover swelling & neighbor repulsion
  // ========================================================================
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const cluster = document.querySelector('.learning-bubbles');
  if (!cluster) return;

  const sequence = [
    { sel: '.orb-green', launchX: 70, fx: 0.42, fy: 0.58, ax: 11, ay: 14, phase: 0.4, scaleAmp: 0.024, depth: 1.15 },
    { sel: '.orb-sky', launchX: -55, fx: 0.51, fy: 0.44, ax: 12, ay: 10, phase: 2.1, scaleAmp: 0.03, depth: 1.3 },
    { sel: '.bubble-journal', launchX: 96, fx: 0.34, fy: 0.47, ax: 9, ay: 11, phase: 1.1, scaleAmp: 0.014, depth: 0.85 },
    { sel: '.bubble-sociology', launchX: -92, fx: 0.38, fy: 0.31, ax: 10, ay: 9, phase: 3.6, scaleAmp: 0.013, depth: 0.95 },
    { sel: '.orb-coral', launchX: 60, fx: 0.56, fy: 0.39, ax: 10, ay: 13, phase: 4.8, scaleAmp: 0.028, depth: 1.25 },
    { sel: '.orb-violet', launchX: -72, fx: 0.46, fy: 0.52, ax: 11, ay: 12, phase: 5.5, scaleAmp: 0.024, depth: 1.1 },
    { sel: '.bubble-international', launchX: 16, fx: 0.32, fy: 0.43, ax: 8, ay: 10, phase: 2.7, scaleAmp: 0.015, depth: 0.9 },
  ];

  const items = sequence
    .map((cfg) => {
      const el = cluster.querySelector(cfg.sel);
      if (!el) return null;
      return {
        ...cfg,
        el,
        isMain: el.classList.contains('study-bubble'),
        curX: 0,
        curY: 0,
        curScale: 1,
        hovered: false,
        pressed: false,
      };
    })
    .filter(Boolean);

  const running = new Set();
  let introWait = null;
  let rafId = null;
  let startTime = performance.now();
  let pointerX = 0;
  let pointerY = 0;
  let pointerActive = false;
  let hoveredItem = null;

  items.forEach((item) => {
    if (!item.isMain) return;
    item.el.addEventListener('pointerenter', () => {
      item.hovered = true;
      hoveredItem = item;
    });
    item.el.addEventListener('pointerleave', () => {
      item.hovered = false;
      item.pressed = false;
      if (hoveredItem === item) hoveredItem = null;
    });
    item.el.addEventListener('pointerdown', () => {
      item.pressed = true;
    });
    item.el.addEventListener('pointerup', () => {
      item.pressed = false;
    });
    item.el.addEventListener('pointercancel', () => {
      item.pressed = false;
    });
  });

  cluster.addEventListener(
    'pointermove',
    (e) => {
      const r = cluster.getBoundingClientRect();
      pointerX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      pointerY = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      pointerActive = true;
    },
    { passive: true }
  );

  cluster.addEventListener('pointerleave', () => {
    pointerActive = false;
    pointerX = 0;
    pointerY = 0;
  });

  function stopFloat() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function startFloat() {
    if (motion.matches || rafId) return;
    startTime = performance.now();

    function tick(now) {
      if (motion.matches) {
        stopFloat();
        return;
      }
      if (cluster.classList.contains('is-entering')) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const t = (now - startTime) * 0.001;
      const hoverRect = hoveredItem ? hoveredItem.el.getBoundingClientRect() : null;
      const hoverCx = hoverRect ? hoverRect.left + hoverRect.width * 0.5 : 0;
      const hoverCy = hoverRect ? hoverRect.top + hoverRect.height * 0.5 : 0;

      for (const item of items) {
        // Multi-axis organic zero-G Lissajous drift
        let targetX = Math.sin(t * item.fx * Math.PI + item.phase) * item.ax;
        let targetY = Math.cos(t * item.fy * Math.PI + item.phase * 1.3) * item.ay;

        // Gentle CoreMotion-style fluid sway from cursor
        if (pointerActive) {
          targetX += pointerX * 12 * item.depth;
          targetY += pointerY * 10 * item.depth;
        }

        // Neighbor gentle fluid repulsion when another bubble swells on hover
        if (hoveredItem && hoveredItem !== item && hoverRect) {
          const r = item.el.getBoundingClientRect();
          const dx = r.left + r.width * 0.5 - hoverCx;
          const dy = r.top + r.height * 0.5 - hoverCy;
          const dist = Math.hypot(dx, dy) || 1;
          const push = Math.max(0, 1 - dist / 460) * 18;
          targetX += (dx / dist) * push;
          targetY += (dy / dist) * push;
        }

        // Breathing + elastic hover swell + tactile jelly press
        let targetScale = 1 + Math.sin(t * (item.fx + item.fy) * 1.4 + item.phase) * item.scaleAmp;
        if (item.pressed) targetScale = 0.935;
        else if (item.hovered) targetScale = 1.072;

        // Smooth critically-damped interpolation
        const easePos = item.hovered ? 0.14 : 0.08;
        const easeScale = item.pressed ? 0.28 : 0.14;
        item.curX += (targetX - item.curX) * easePos;
        item.curY += (targetY - item.curY) * easePos;
        item.curScale += (targetScale - item.curScale) * easeScale;

        item.el.style.transform = `translate3d(${item.curX.toFixed(2)}px, ${item.curY.toFixed(2)}px, 0) scale(${item.curScale.toFixed(4)})`;
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  function enterBubbles() {
    running.forEach((a) => a.cancel());
    running.clear();
    if (motion.matches || typeof cluster.animate !== 'function') {
      items.forEach((item) => (item.el.style.transform = ''));
      return;
    }

    cluster.classList.add('is-entering');
    items.forEach((item, i) => {
      item.curX = 0;
      item.curY = 0;
      item.curScale = 1;
      item.el.style.transform = '';
      const rect = item.el.getBoundingClientRect();
      const rise = Math.max(280, innerHeight - rect.top + rect.height * 0.55);

      const animation = item.el.animate(
        [
          { opacity: 0, transform: `translate3d(${item.launchX}px, ${rise}px, 0) scale(0.62, 0.72)`, offset: 0, easing: 'cubic-bezier(0.16, 0.78, 0.24, 1)' },
          { opacity: 1, transform: `translate3d(${-item.launchX * 0.14}px, -28px, 0) scale(1.06, 0.96)`, offset: 0.62, easing: 'cubic-bezier(0.32, 0, 0.52, 1)' },
          { opacity: 1, transform: `translate3d(${item.launchX * 0.05}px, 11px, 0) scale(0.97, 1.03)`, offset: 0.82, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1, 1)', offset: 1 },
        ],
        { duration: 1650, delay: i * 85, fill: 'backwards' }
      );

      running.add(animation);
      animation.finished.then(
        () => {
          running.delete(animation);
          if (!running.size) {
            cluster.classList.remove('is-entering');
            startFloat();
          }
        },
        () => {
          running.delete(animation);
        }
      );
    });
  }

  function startWhenVisible() {
    if (document.body.classList.contains('modal-open')) {
      introWait = new MutationObserver(() => {
        if (!document.body.classList.contains('modal-open')) {
          introWait.disconnect();
          introWait = null;
          enterBubbles();
        }
      });
      introWait.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    } else {
      requestAnimationFrame(enterBubbles);
    }
  }

  document.querySelector('#replay-bubbles')?.addEventListener('click', enterBubbles);

  motion.addEventListener('change', () => {
    if (motion.matches) {
      running.forEach((a) => a.cancel());
      running.clear();
      stopFloat();
      cluster.classList.remove('is-entering');
      items.forEach((item) => (item.el.style.transform = ''));
    } else {
      startFloat();
    }
  });

  addEventListener('pagehide', () => {
    introWait?.disconnect();
    running.forEach((a) => a.cancel());
    running.clear();
    stopFloat();
    cluster.classList.remove('is-entering');
  });

  addEventListener('pageshow', (event) => {
    if (event.persisted) startWhenVisible();
  });

  startWhenVisible();
})();
