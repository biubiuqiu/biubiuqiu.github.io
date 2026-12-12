// Each animation has a scroll position, not a running clock. Touch, keys,
// anchor jumps and trackpads all use the same native document scroll.
(() => {
  if (!Element.prototype.animate || !window.IntersectionObserver) return;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 800px)');
  const tall = matchMedia('(min-height: 640px)');
  const clamp = n => Math.max(0, Math.min(1, n));
  const scenes = new Map();
  const active = new Set();
  const opening = document.querySelector('.opening');
  const cover = opening?.querySelector('.cover');
  if (!cover) return;
  let frame = 0;

  function render() {
    frame = 0;
    // Read stable, unanimated boxes before writing any animation times.
    const height = innerHeight;
    const updates = [];
    for (const el of active) {
      const {top} = el.getBoundingClientRect();
      // Mobile browser chrome can change innerHeight mid-swipe. Tie the
      // opening to the actual sticky travel, which uses stable viewport units.
      const span = el === opening && tall.matches
        ? Math.max(1, opening.offsetHeight - cover.offsetHeight)
        : height;
      for (const cue of scenes.get(el)) {
        const progress = clamp((cue.start - top / span) / (cue.start - cue.end));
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
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) active.add(entry.target);
      else active.delete(entry.target);
    }
    schedule();
  }, {rootMargin:'240px 0px'});

  function cue(anchor, target, start, end, frames, easing='cubic-bezier(.22,.65,.34,1)') {
    if (!anchor || !target) return;
    const animation = target.animate(frames, {duration:1000, fill:'both', easing});
    animation.pause();
    if (!scenes.has(anchor)) {
      scenes.set(anchor, []);
      observer.observe(anchor);
      active.add(anchor);
    }
    scenes.get(anchor).push({animation, start, end});
  }

  function build() {
    observer.disconnect();
    active.clear();
    for (const cues of scenes.values()) for (const {animation} of cues) animation.cancel();
    scenes.clear();
    root.classList.toggle('has-motion', !reduced.matches);
    if (reduced.matches) return;

    const find = selector => document.querySelector(selector);
    const mobile = compact.matches;
    const rise = mobile ? 32 : 64;
    const rest = {opacity:1, transform:'none'};
    const lift = (y=rise) => [{opacity:0, transform:'translateY('+y+'px)'}, rest];
    // Opening: let the lettering drift away, then let the photograph
    // become a print on the same paper as the article index.
    if (tall.matches) {
      const exit = 'cubic-bezier(.4,0,.65,1)';
      cue(opening, find('.hero'), 0, -1, [
        {opacity:1, transform:'none', visibility:'visible'},
        {opacity:1, offset:.24},
        {opacity:0, transform:'translateY(-10svh) scale(.9)', visibility:'hidden'}
      ], exit);
      cue(opening, find('.ridge'), 0, -.78, [
        rest, {opacity:0, transform:'translateY(-38px) scale(.8)'}
      ], exit);
      cue(opening, find('.explore-scroll'), 0, -.28, [
        {opacity:1,visibility:'visible'}, {opacity:0,visibility:'hidden'}
      ]);
      cue(opening, find('.print-caption'), -.08, -.65, [
        rest, {opacity:0, transform:'translateY(-12px)'}
      ]);
      cue(opening, find('.cover-photo'), 0, -1.75, [
        {transform:'none'},
        {transform:mobile ? 'translateY(-5%) scale(1.16)' : 'translateY(-6%) scale(1.22)'}
      ], 'linear');
      cue(opening, find('.cover-frame'), -.54, -1.28, [
        {clipPath:'inset(0% 0% 0% round 0px)'},
        {clipPath:mobile ? 'inset(15% 5% 4% round 14px)' : 'inset(17% 5% 4% round 20px)'}
      ], exit);
    } else {
      // Landscape phones have little vertical space for a pinned title.
      cue(opening, find('.cover-photo'), 0, -.9, [
        {transform:'none'}, {transform:'scale(1.12)'}
      ], 'linear');
    }

    cue(find('.journal-index'), find('.journal-heading'), 1, .68, lift());
    cue(find('.journal-columns'), find('.journal-lead'), 1, .56, [
      {opacity:.25, transform:'translateY(42px) scale(.93)'}, rest
    ]);
    document.querySelectorAll('.journal-rows li').forEach((row,i) => {
      cue(row, row.querySelector('a'), .99, .74-i*.04, lift(28));
    });

    // Draw the architecture in execution order.
    const project = find('.project-grid');
    cue(find('.project-inner'), find('.project-intro > div'), 1, .54, [
      {opacity:.1, transform:'translateY(42px) scale(.86)'}, rest
    ]);
    cue(project, find('.runtime-card'), 1, .6, [
      {opacity:.2, transform:'perspective(1100px) rotateX(12deg) scale(.9)'}, rest
    ]);
    const flow = find('.runtime-flow');
    if (flow) [...flow.children].forEach((node,i) => {
      const wire = node.classList.contains('flow-wire');
      cue(project, node, .91-i*.075, .72-i*.075, [
        {opacity:.12, transform:wire ? 'scaleX(0)' : 'scale(.86)'}, rest
      ]);
    });
    document.querySelectorAll('.project-features > div').forEach(item => {
      cue(item, item.querySelector('dd'), 1, .78, lift(18));
    });

    // Keep the thumbnail links and horizontal carousel tracks stationary.
    const mountain = find('.featured-photo');
    cue(mountain, mountain?.querySelector('figure'), 1, .42, [
      {clipPath:'inset(9% 24% round 24px)'}, {clipPath:'inset(0% 0% round 0px)'}
    ]);
    cue(mountain, mountain?.querySelector('img'), 1, .26, [
      {transform:'scale(1.18)'}, {transform:'none'}
    ]);
    cue(find('.trail-copy'), find('.hiking-intro'), .96, .64, lift());
    document.querySelectorAll('.film-posters,.game-posters').forEach(track => {
      [...track.children].forEach((card,i) => {
        const offset = Math.min(i,mobile ? 2 : 5)*.035;
        cue(track.parentElement, card, 1-offset, .68-offset, lift(rise+12));
      });
    });

    const race = find('.race-head');
    cue(race, find('.race-number'), 1, .56, [
      {opacity:0, transform:'translateX(-75%) scale(1.4)'}, rest
    ]);
    cue(race, race?.querySelector('div'), .93, .55, [
      {opacity:0, transform:'translateX(12%)'}, rest
    ]);
    cue(find('.f1 .carousel-shell'), find('.f1 .carousel-viewport'), 1, .5, [
      {clipPath:'inset(0 58% 0 0)'}, {clipPath:'inset(0 0% 0 0)'}
    ]);
    const closing = find('.closing-print');
    cue(closing, closing?.querySelector('img'), 1, .12, [
      {transform:'scale(1.2) translateY(-6%)'}, {transform:'none'}
    ], 'linear');
    cue(closing, closing?.querySelector('div'), .95, .56, lift());
    render();
  }

  [compact,tall,reduced].forEach(query => query.addEventListener('change', build));
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  build();
})();
