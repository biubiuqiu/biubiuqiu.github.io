const root = document.documentElement;
const home = document.querySelector('.home-page .site-header');
if (home) {
  const nav = home.querySelector('.liquid-nav');
  const toggle = home.querySelector('.nav-toggle');
  root.classList.add('enhanced-nav');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    home.classList.toggle('menu-open', open);
  });
  const closeNav = () => {
    toggle.setAttribute('aria-expanded', 'false');
    home.classList.remove('menu-open');
  };
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) closeNav();
  });
  document.addEventListener('click', (e) => {
    if (!home.contains(e.target)) closeNav();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && home.classList.contains('menu-open')) {
      closeNav();
      toggle.focus();
    }
  });
  let last;
  function update() {
    const fixed = scrollY > 120;
    if (last !== fixed) {
      home.classList.toggle('is-docked', fixed);
      dispatchEvent(new Event('navmaterialchange'));
      last = fixed;
    }
    const hashLinks = [...nav.querySelectorAll('a[href^="#"]')];
    const current = hashLinks
      .filter((a) => document.querySelector(a.hash)?.getBoundingClientRect().top < 160)
      .sort(
        (a, b) =>
          document.querySelector(b.hash).getBoundingClientRect().top -
          document.querySelector(a.hash).getBoundingClientRect().top,
      )[0];
    hashLinks.forEach((a) => a.toggleAttribute('data-current', a === current));
    if (nav.dataset.currentHref !== (current?.hash || '')) {
      nav.dataset.currentHref = current?.hash || '';
      dispatchEvent(new Event('navselectionchange'));
    }
  }
  let pending = false;
  addEventListener(
    'scroll',
    () => {
      if (!pending) {
        pending = true;
        requestAnimationFrame(() => {
          pending = false;
          update();
        });
      }
    },
    { passive: true },
  );
  update();
}

// Non-home pages keep a compact reading toolbar within reach.
const readingHeader = document.querySelector('.writing-header,.album-bar');
if (readingHeader) {
  const threshold = document.querySelector('.post-hero');
  let docked = false,
    scheduled = false;
  const refresh = () => {
    scheduled = false;
    const next = scrollY > (threshold ? Math.min(threshold.offsetHeight * 0.78, 430) : 72);
    if (next !== docked) {
      readingHeader.classList.toggle('is-docked', next);
      dispatchEvent(new Event('navmaterialchange'));
      docked = next;
    }
  };
  addEventListener(
    'scroll',
    () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(refresh);
      }
    },
    { passive: true },
  );
  refresh();
}
