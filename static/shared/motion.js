// Each animation has a scroll position, not a running clock. Touch, keys,
// anchor jumps and trackpads all use the same native document scroll.
export function startScenes(setup) {
  if (!Element.prototype.animate || !window.IntersectionObserver) return;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 800px)');
  const tall = matchMedia('(min-height: 550px)');
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const scenes = new Map();
  const active = new Set();
  const opening = document.querySelector('.opening');
  const cover = opening?.querySelector('.cover');

  let frame = 0;

  function render() {
    frame = 0;
    // Read stable, unanimated boxes before writing any animation times.
    const height = innerHeight;
    const remaining = Math.max(0, root.scrollHeight - height - scrollY);
    const updates = [];
    for (const el of active) {
      // A block that lifts itself needs its layout position, independent
      // of its current translation. Otherwise the motion feeds back on itself.
      const parent = el.hasAttribute('data-reveal') && el.offsetParent;
      const top = parent
        ? parent.getBoundingClientRect().top + parent.clientTop + el.offsetTop
        : el.getBoundingClientRect().top;
      // Mobile browser chrome can change innerHeight mid-swipe. Tie the
      // opening to the actual sticky travel, which uses stable viewport units.
      const span =
        el === opening && tall.matches ? Math.max(1, opening.offsetHeight - cover.offsetHeight) : height;
      for (const cue of scenes.get(el)) {
        // The last caption must finish even on very tall screens.
        const end =
          cue.end > 0
            ? Math.min(cue.start - 0.04, Math.max(cue.end, (top - remaining) / span))
            : cue.end;
        const progress = clamp((cue.start - top / span) / (cue.start - end));
        if (progress !== cue.progress) updates.push([cue, progress]);
      }
    }
    for (const [cue, progress] of updates) {
      cue.animation.currentTime = progress * 1000;
      cue.progress = progress;
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) active.add(entry.target);
        else active.delete(entry.target);
      }
      schedule();
    },
    { rootMargin: '240px 0px' },
  );

  function cue(anchor, target, start, end, frames, easing = 'cubic-bezier(.22,.65,.34,1)') {
    if (!anchor || !target) return;
    const animation = target.animate(frames, { duration: 1000, fill: 'both', easing });
    animation.pause();
    if (!scenes.has(anchor)) {
      scenes.set(anchor, []);
      observer.observe(anchor);
      active.add(anchor);
    }
    scenes.get(anchor).push({ animation, start, end });
  }

  // Each block travels with its own position, including after reflow or filtering.
  function reveal(el, delay = 0, distance = 32) {
    if (!el) return;
    el.setAttribute('data-reveal', '');
    const title = el.matches('h2,h3,.journal-heading,.closing-print p');
    const from = { opacity: 0, transform: 'translateY(' + distance + 'px)' };
    const to = { opacity: 1, transform: 'none' };
    if (title) {
      // Reveal the type from the baseline as the whole line rises.
      from.clipPath = 'inset(0% -8% 95% -8%)';
      to.clipPath = 'inset(-22% -8% -22% -8%)';
    }
    cue(el, el, 1 - delay, (title ? 0.61 : 0.67) - delay, [from, to], 'cubic-bezier(.33,.08,.24,1)');
  }

  function build() {
    observer.disconnect();
    for (const el of document.querySelectorAll('[data-reveal]')) el.removeAttribute('data-reveal');
    active.clear();
    for (const cues of scenes.values()) for (const { animation } of cues) animation.cancel();
    scenes.clear();
    root.classList.toggle('has-motion', !reduced.matches);
    if (reduced.matches) return;

    const find = (selector) => document.querySelector(selector);
    const mobile = compact.matches;
    const rise = mobile ? 54 : 88;
    const rest = { opacity: 1, transform: 'none' };
    const lift = (y = rise) => [{ opacity: 0, transform: 'translateY(' + y + 'px)' }, rest];

    const options = { cue, reveal, mobile, tall: tall.matches, find, lift, rest, rise, opening };
    setup(options);
    render();
  }

  [compact, tall, reduced].forEach((query) => query.addEventListener('change', build));
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  // Filters change geometry without necessarily scrolling the document.
  document.addEventListener('tabschange', schedule, true);
  build();
}
