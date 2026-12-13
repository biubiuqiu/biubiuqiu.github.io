import { frameRacePhotos } from './race.js';
import { terms } from '../shared/locale.js';
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-carousel]').forEach((track) => {
  const shell = document.createElement('div');
  shell.className = 'carousel-shell';
  const toolbar = document.createElement('div');
  toolbar.className = 'carousel-toolbar';
  const viewport = document.createElement('div');
  viewport.className = 'carousel-viewport';
  const make = (label, txt) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ui-icon';
    b.setAttribute('aria-label', label);
    b.textContent = txt;
    return b;
  };
  const prev = make(terms.prev, '‹'),
    next = make(terms.next, '›');
  track.before(shell);
  shell.append(toolbar, viewport);
  toolbar.append(prev, next);
  viewport.append(track);
  viewport.tabIndex = 0;
  viewport.setAttribute(
    'aria-label',
    track.closest('section').querySelector('h2,h3')?.textContent || terms.gallery,
  );
  if (track.matches('.f1-gallery')) frameRacePhotos(track, viewport);
  // Fine pointers include Mac trackpads. Leave horizontal scrolling and
  // momentum to the browser, without a wheel threshold or snap-back.
  if (window.EmblaCarousel && matchMedia('(pointer: coarse) and (hover: none)').matches) {
    viewport.classList.add('is-embla');
    const api = window.EmblaCarousel(viewport, {
      align: 'start',
      dragFree: true,
      containScroll: 'trimSnaps',
      duration: quiet.matches ? 0 : 26,
    });
    const sync = () => {
      prev.disabled = !api.canScrollPrev();
      next.disabled = !api.canScrollNext();
    };
    api.on('select', sync).on('reInit', sync);
    sync();
    prev.onclick = () => api.scrollPrev();
    next.onclick = () => api.scrollNext();
  } else {
    const sync = () => {
      prev.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    };
    track.addEventListener('scroll', sync, { passive: true });
    new ResizeObserver(sync).observe(track);
    sync();
    function step(dir) {
      const left = track.getBoundingClientRect().left;
      const offsets = Array.from(track.children, (child) => child.getBoundingClientRect().left - left);
      if (dir < 0) offsets.reverse();
      const dx = offsets.find((x) => dir * x > 2) ?? dir * track.clientWidth;
      track.scrollBy({ left: dx, behavior: quiet.matches ? 'instant' : 'smooth' });
    }
    prev.onclick = () => step(-1);
    next.onclick = () => step(1);

    // Mouse dragging is separate from trackpad scrolling and touch.
    let drag = null,
      dragged = false;
    track.addEventListener('dragstart', (e) => e.preventDefault());
    track.addEventListener('pointerdown', (e) => {
      dragged = false;
      if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('button'))
        drag = { id: e.pointerId, x: e.clientX, left: track.scrollLeft };
    });
    track.addEventListener('pointermove', (e) => {
      if (drag?.id !== e.pointerId || !(e.buttons & 1)) return;
      const dx = drag.x - e.clientX;
      if (!dragged && Math.abs(dx) < 5) return;
      if (!dragged) track.setPointerCapture(e.pointerId);
      dragged = true;
      track.scrollLeft = drag.left + dx;
    });
    const release = () => {
      drag = null;
    };
    track.addEventListener('pointerup', release);
    track.addEventListener('pointercancel', release);
    track.addEventListener(
      'click',
      (e) => {
        if (dragged && e.detail) {
          e.preventDefault();
          e.stopPropagation();
          dragged = false;
        }
      },
      true,
    );
  }
  viewport.addEventListener('keydown', (e) => {
    if (e.target !== viewport) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      (e.key === 'ArrowLeft' ? prev : next).click();
    }
  });
});
