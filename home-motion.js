// Choreography for the home page. The shared clock is in scenes.js.
window.homeScenes = ({cue, reveal, mobile, tall, find, lift, rest, rise, opening}) => {
  // Opening: let the lettering drift away, then let the photograph
  // become a print on the same paper as the article index.
  if (tall) {
    const exit = 'cubic-bezier(.4,0,.65,1)';
    cue(opening, find('.hero'), 0, -.62, [
      {opacity:1, transform:'none', visibility:'visible'},
      {opacity:1, offset:.24},
      {opacity:0, transform:'translateY(-13svh) scale(.84)', visibility:'hidden'}
    ], exit);
    cue(opening, find('.ridge'), 0, -.53, [
      rest, {opacity:0, transform:'translateY(-38px) scale(.8)'}
    ], exit);
    cue(opening, find('.explore-scroll'), 0, -.28, [
      {opacity:1,visibility:'visible'}, {opacity:0,visibility:'hidden'}
    ]);
    cue(opening, find('.print-caption'), -.08, -.44, [
      rest, {opacity:0, transform:'translateY(-12px)'}
    ]);
    cue(opening, find('.cover-photo'), 0, -.88, [
      {transform:'none'},
      {transform:mobile ? 'translateY(-6%) scale(1.22)' : 'translateY(-8%) scale(1.3)'}
    ], 'linear');

    // Dusk dissolves into night. Let the three lines settle before
    // the photograph starts moving up with the article index.
    // Replace the lower ridge first so the two skylines don't overlap.
    const night = find('.night-scene');
    if (CSS.supports('mask-position', '50% 100%')) {
      cue(opening, night, -.23, -.72, [
        {maskPosition:'50% 0%', visibility:'hidden'},
        {maskPosition:'50% 100%', visibility:'visible'}
      ], exit);
    } else {
      cue(opening, night, -.3, -.7, [
        {opacity:0, visibility:'hidden'}, {opacity:1, visibility:'visible'}
      ], exit);
    }
    cue(opening, find('.night-sky'), -.24, -1.12, [
      {transform:'scale(1.38)'}, {transform:'none'}
    ], 'cubic-bezier(.28,.14,.3,1)');
    cue(opening, find('.night-label'), -.44, -.66, lift(24));
    cue(opening, find('.night-scene strong'), -.49, -.81, [
      {opacity:0, transform:'translateY(.85em)', clipPath:'inset(0 0 100% 0)'},
      {opacity:1, transform:'none', clipPath:'inset(-20% -10% -20% -10%)'}
    ], 'cubic-bezier(.3,.1,.25,1)');
    cue(opening, find('.night-caption'), -.61, -.90, lift(36));
    cue(opening, find('.cover-frame'), -1, -1.45, [
      {clipPath:'inset(0% 0% 0% round 0px)'},
      {clipPath:mobile ? 'inset(15% 5% 4% round 14px)' : 'inset(17% 5% 4% round 20px)'}
    ], exit);
  } else {
    // Landscape phones have little vertical space for a pinned title.
    cue(opening, find('.cover-photo'), 0, -.9, [
      {transform:'none'}, {transform:'scale(1.12)'}
    ], 'linear');
  }

  const heading = find('.journal-heading');
  reveal(heading, 0, rise);
  const landscape = find('.lead-landscape');
  cue(landscape, landscape, 1, .51, [
    {opacity:0, clipPath:'inset(18% 24% 23% 24% round 20px)'},
    {opacity:1, clipPath:'inset(0% 0% 0% 0% round 0px)'}
  ], 'cubic-bezier(.36,.08,.24,1)');
  reveal(find('.latest-title'), 0, rise);
  reveal(find('.latest-excerpt'), .035, 28);
  reveal(find('.journal-lead .journal-meta'), .055, 18);
  document.querySelectorAll('.journal-rows li').forEach(row => reveal(row, 0, 36));

  cue(find('.project-showcase'), find('.project-inner'), 1, .33, [
    {clipPath:'inset(0 38% 0 38% round 22px)'}, {clipPath:'inset(0 0% 0 0% round 0px)'}
  ]);
  // Draw the architecture in execution order.
  const project = find('.project-grid');
  reveal(find('.project-label'), 0, 20);
  reveal(find('#project-title'), .025, rise);
  reveal(find('.project-lead'), .04);
  reveal(find('.project-name-story'), .06);
  reveal(find('.project-intro .text-link'), .07, 18);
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
    reveal(item.querySelector('dt'), 0, 24);
    reveal(item.querySelector('dd'), .04, 18);
  });

  // A pinned cut from the foggy pass to the sunlit glacier.
  const pass = find('.passage');
  const sweep = 'cubic-bezier(.48,0,.22,1)';
  cue(pass, find('.passage-stage'), 1, .08, [
    {clipPath:'inset(14% 17% round 32px)'}, {clipPath:'inset(0% 0% round 0px)'}
  ]);
  cue(pass, find('.passage img'), 1, -.5, [
    {transform:'scale(1.3)'}, {transform:'none'}
  ], 'linear');
  cue(pass, find('.passage img + img'), .22, mobile ? -.36 : -.56, [
    {clipPath:'polygon(0 110%, 100% 100%, 100% 100%, 0 100%)', transform:'scale(1.18)'},
    {clipPath:'polygon(0 0%, 100% -10%, 100% 100%, 0 100%)', transform:'none'}
  ], sweep);
  cue(pass, find('.passage-title'), .8, -.75, [
    {opacity:0,transform:'translateY(8vh) scale(.75)'},
    {opacity:1,transform:'none',offset:.38},
    {opacity:1,transform:'scale(1.06)',offset:.68},
    {opacity:0,transform:'scale(1.38)'}
  ], 'linear');
  cue(pass, find('.passage-title i'), .4, -.32, [
    {transform:'scaleX(0)'}, {transform:'scaleX(1)'}
  ], 'linear');

  // Keep the thumbnail links and horizontal carousel tracks stationary.
  const mountain = find('.featured-photo');
  cue(mountain, mountain?.querySelector('figure'), 1, .42, [
    {clipPath:'inset(15% 30% round 30px)'}, {clipPath:'inset(0% 0% round 0px)'}
  ]);
  cue(mountain, mountain?.querySelector('img'), 1, .26, [
    {transform:'scale(1.28)'}, {transform:'none'}
  ]);
  reveal(find('#hiking-title'), 0, rise);
  reveal(find('.hiking-intro'), .04);
  reveal(find('.trail-copy .text-link'), .05, 18);
  const routes = find('.route-list');
  routes?.querySelectorAll('li').forEach((route, i) => {
    cue(routes, route, 1 - i*.024, .76 - i*.024, lift(20));
  });
  document.querySelectorAll('.thumbnail-photo').forEach((thumb, i) => {
    const lag = (i % (mobile ? 4 : 7)) * .022;
    cue(thumb, thumb.querySelector('figure'), 1-lag, .74-lag, lift(26));
  });

  // Let headings, captions and paragraphs arrive at their actual reading
  // positions. In particular, the games text follows the entire poster row.
  document.querySelectorAll('#leisure-title,#movies-title,#games-title,#agent-title').forEach(el => reveal(el, 0, rise));
  document.querySelectorAll('.movies > p,.games > p,.agent > p,.f1 > p').forEach(el => reveal(el, .015));
  document.querySelectorAll('.game-notes > div').forEach(el => reveal(el));
  document.querySelectorAll('.film-posters,.game-posters').forEach(track => {
    [...track.children].forEach((card,i) => {
      const offset = Math.min(i,mobile ? 2 : 5)*.035;
      const tilt = track.matches('.film-posters') ? -1 : 1;
      cue(track.parentElement, card, 1-offset, .56-offset, [
        {opacity:0, transform:'perspective(820px) translateY('+ (rise+38) +'px) rotateY('+tilt*42+'deg) scale(.76)'}, rest
      ]);
    });
  });

  // Use the stationary wrapper as the clock. The name sits below the
  // photo on phones, so its entrance starts later than the photograph.
  const race = find('.race-intro');
  const sweepIn = [
    {clipPath:'polygon(118% 0, 118% 0, 100% 100%, 100% 100%)'},
    {clipPath:'polygon(0% 0, 118% 0, 100% 100%, -18% 100%)'}
  ];
  const speed = 'cubic-bezier(.34,.05,.21,1)';
  cue(race, find('.race-day'), mobile ? .9 : .62, .16, [
    {opacity:.1, transform:'translateX(19%) scale(1.45)'}, rest
  ], speed);
  const switchAt = tall && mobile ? .26 : .18;
  cue(race, find('.race-backdrop'), switchAt, tall && mobile ? .005 : -.11, sweepIn, sweep);
  cue(race, find('.race-backdrop'), switchAt, -.36, [
    {transform:'scale(1.24)', transformOrigin:'42% 100%'},
    {transform:'none', transformOrigin:'42% 100%'}
  ], 'linear');
  const start = mobile ? .56 : .79;
  cue(race, find('.race-number'), start, start-.4, [
    {opacity:0, transform:'translateX(-110%) scale(1.55)'}, rest
  ], speed);
  cue(race, find('.race-series'), start-.06, start-.36, lift(24), speed);
  race.querySelectorAll('#f1-title span').forEach((word,i) => {
    cue(race, word, start-.1-i*.075, start-.45-i*.075, [
      {opacity:0, transform:'translateX(52%) skewX(-14deg)'}, rest
    ], speed);
  });
  document.querySelectorAll('.f1-figure').forEach((photo,i) => {
    const lag = mobile ? 0 : i*.055;
    const link = photo.querySelector('.media-photo');
    cue(photo, link, .98-lag, .54-lag, sweepIn, speed);
    cue(photo, link, 1-lag, .5-lag, [
      {opacity:.2,transform:'translateY(56px)'}, rest
    ], speed);
    reveal(photo.querySelector('figcaption'), 0, 24);
  });
  const closing = find('.closing-print');
  cue(closing, closing?.querySelector('img'), 1, .12, [
    {transform:'scale(1.2) translateY(-6%)'}, {transform:'none'}
  ], 'linear');
  reveal(closing?.querySelector('p'), 0, rise);
  reveal(closing?.querySelector('a'), 0, 24);
};
