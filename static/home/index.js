import '../shared/site.js';
import '../shared/liquid-nav.js';
import './carousels.js';
import './details.js';
import { startScenes } from '../shared/motion.js';
import { openingScenes } from './opening.js';
import { raceScenes } from './race.js';

startScenes((options) => {
  const { cue, reveal, mobile, find, lift, rest, rise } = options;
  openingScenes(options);
  const heading = find('.journal-heading');
  reveal(heading, 0, rise);
  const landscape = find('.lead-landscape');
  cue(
    landscape,
    landscape,
    1,
    0.51,
    [
      { opacity: 0, clipPath: 'inset(18% 24% 23% 24% round 20px)' },
      { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 0px)' },
    ],
    'cubic-bezier(.36,.08,.24,1)',
  );
  reveal(find('.latest-title'), 0, rise);
  reveal(find('.latest-excerpt'), 0.035, 28);
  reveal(find('.journal-lead .journal-meta'), 0.055, 18);
  document.querySelectorAll('.journal-rows li').forEach((row) => reveal(row, 0, 36));

  cue(find('.project-showcase'), find('.project-inner'), 1, 0.33, [
    { clipPath: 'inset(0 38% 0 38% round 22px)' },
    { clipPath: 'inset(0 0% 0 0% round 0px)' },
  ]);
  // Draw the architecture in execution order.
  const project = find('.project-grid');
  reveal(find('.project-label'), 0, 20);
  reveal(find('#project-title'), 0.025, rise);
  reveal(find('.project-lead'), 0.04);
  reveal(find('.project-name-story'), 0.06);
  reveal(find('.project-intro .text-link'), 0.07, 18);
  cue(project, find('.runtime-card'), 1, 0.6, [
    { opacity: 0.2, transform: 'perspective(1100px) rotateX(12deg) scale(.9)' },
    rest,
  ]);
  const flow = find('.runtime-flow');
  if (flow)
    [...flow.children].forEach((node, i) => {
      const wire = node.classList.contains('flow-wire');
      cue(project, node, 0.91 - i * 0.075, 0.72 - i * 0.075, [
        { opacity: 0.12, transform: wire ? 'scaleX(0)' : 'scale(.86)' },
        rest,
      ]);
    });
  document.querySelectorAll('.project-features > div').forEach((item) => {
    reveal(item.querySelector('dt'), 0, 24);
    reveal(item.querySelector('dd'), 0.04, 18);
  });

  // A pinned cut from the foggy pass to the sunlit glacier.
  const pass = find('.passage');
  const sweep = 'cubic-bezier(.48,0,.22,1)';
  cue(pass, find('.passage-stage'), 1, 0.08, [
    { clipPath: 'inset(14% 17% round 32px)' },
    { clipPath: 'inset(0% 0% round 0px)' },
  ]);
  cue(
    pass,
    find('.passage img'),
    1,
    -0.5,
    [{ transform: 'scale(1.3)' }, { transform: 'none' }],
    'linear',
  );
  cue(
    pass,
    find('.passage img + img'),
    0.22,
    mobile ? -0.36 : -0.56,
    [
      { clipPath: 'polygon(0 110%, 100% 100%, 100% 100%, 0 100%)', transform: 'scale(1.18)' },
      { clipPath: 'polygon(0 0%, 100% -10%, 100% 100%, 0 100%)', transform: 'none' },
    ],
    sweep,
  );
  cue(
    pass,
    find('.passage-title'),
    0.8,
    -0.75,
    [
      { opacity: 0, transform: 'translateY(8vh) scale(.75)' },
      { opacity: 1, transform: 'none', offset: 0.38 },
      { opacity: 1, transform: 'scale(1.06)', offset: 0.68 },
      { opacity: 0, transform: 'scale(1.38)' },
    ],
    'linear',
  );
  cue(
    pass,
    find('.passage-title i'),
    0.4,
    -0.32,
    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    'linear',
  );

  // Keep the thumbnail links and horizontal carousel tracks stationary.
  const mountain = find('.featured-photo');
  cue(mountain, mountain?.querySelector('figure'), 1, 0.42, [
    { clipPath: 'inset(15% 30% round 30px)' },
    { clipPath: 'inset(0% 0% round 0px)' },
  ]);
  cue(mountain, mountain?.querySelector('img'), 1, 0.26, [
    { transform: 'scale(1.28)' },
    { transform: 'none' },
  ]);
  reveal(find('#hiking-title'), 0, rise);
  reveal(find('.hiking-intro'), 0.04);
  reveal(find('.trail-copy .text-link'), 0.05, 18);
  const routes = find('.route-list');
  routes?.querySelectorAll('li').forEach((route, i) => {
    cue(routes, route, 1 - i * 0.024, 0.76 - i * 0.024, lift(20));
  });
  document.querySelectorAll('.thumbnail-photo').forEach((thumb, i) => {
    const lag = (i % (mobile ? 4 : 7)) * 0.022;
    cue(thumb, thumb.querySelector('figure'), 1 - lag, 0.74 - lag, lift(26));
  });

  // Let headings, captions and paragraphs arrive at their actual reading
  // positions. In particular, the games text follows the entire poster row.
  document
    .querySelectorAll('#leisure-title,#movies-title,#games-title,#agent-title')
    .forEach((el) => reveal(el, 0, rise));
  document
    .querySelectorAll('.movies > p,.games > p,.agent > p,.f1 > p')
    .forEach((el) => reveal(el, 0.015));
  document.querySelectorAll('.game-notes > div').forEach((el) => reveal(el));
  document.querySelectorAll('.film-posters,.game-posters').forEach((track) => {
    [...track.children].forEach((card, i) => {
      const offset = Math.min(i, mobile ? 2 : 5) * 0.035;
      const tilt = track.matches('.film-posters') ? -1 : 1;
      cue(track.parentElement, card, 1 - offset, 0.56 - offset, [
        {
          opacity: 0,
          transform:
            'perspective(820px) translateY(' +
            (rise + 38) +
            'px) rotateY(' +
            tilt * 42 +
            'deg) scale(.76)',
        },
        rest,
      ]);
    });
  });

  raceScenes(options, sweep);
  const closing = find('.closing-print');
  cue(
    closing,
    closing?.querySelector('img'),
    1,
    0.12,
    [{ transform: 'scale(1.2) translateY(-6%)' }, { transform: 'none' }],
    'linear',
  );
  reveal(closing?.querySelector('p'), 0, rise);
  reveal(closing?.querySelector('a'), 0, 24);
});
