export function openingScenes({ cue, find, mobile, opening, rest, tall, lift }) {
  // Opening: let the lettering drift away, then let the photograph
  // become a print on the same paper as the article index.
  if (tall) {
    const exit = 'cubic-bezier(.4,0,.65,1)';
    cue(
      opening,
      find('.hero'),
      0,
      -0.62,
      [
        { opacity: 1, transform: 'none', visibility: 'visible' },
        { opacity: 1, offset: 0.24 },
        { opacity: 0, transform: 'translateY(-13svh) scale(.84)', visibility: 'hidden' },
      ],
      exit,
    );
    cue(
      opening,
      find('.ridge'),
      0,
      -0.53,
      [rest, { opacity: 0, transform: 'translateY(-38px) scale(.8)' }],
      exit,
    );
    cue(opening, find('.explore-scroll'), 0, -0.28, [
      { opacity: 1, visibility: 'visible' },
      { opacity: 0, visibility: 'hidden' },
    ]);
    cue(opening, find('.print-caption'), -0.08, -0.44, [
      rest,
      { opacity: 0, transform: 'translateY(-12px)' },
    ]);
    cue(
      opening,
      find('.cover-photo'),
      0,
      -0.88,
      [
        { transform: 'none' },
        { transform: mobile ? 'translateY(-6%) scale(1.22)' : 'translateY(-8%) scale(1.3)' },
      ],
      'linear',
    );

    // Dusk dissolves into night. Let the three lines settle before
    // the photograph starts moving up with the article index.
    // Replace the lower ridge first so the two skylines don't overlap.
    const night = find('.night-scene');
    if (CSS.supports('mask-position', '50% 100%')) {
      cue(
        opening,
        night,
        -0.23,
        -0.72,
        [
          { maskPosition: '50% 0%', visibility: 'hidden' },
          { maskPosition: '50% 100%', visibility: 'visible' },
        ],
        exit,
      );
    } else {
      cue(
        opening,
        night,
        -0.3,
        -0.7,
        [
          { opacity: 0, visibility: 'hidden' },
          { opacity: 1, visibility: 'visible' },
        ],
        exit,
      );
    }
    cue(
      opening,
      find('.night-sky'),
      -0.24,
      -1.12,
      [{ transform: 'scale(1.38)' }, { transform: 'none' }],
      'cubic-bezier(.28,.14,.3,1)',
    );
    cue(opening, find('.night-label'), -0.44, -0.66, lift(24));
    cue(
      opening,
      find('.night-scene strong'),
      -0.49,
      -0.81,
      [
        { opacity: 0, transform: 'translateY(.85em)', clipPath: 'inset(0 0 100% 0)' },
        { opacity: 1, transform: 'none', clipPath: 'inset(-20% -10% -20% -10%)' },
      ],
      'cubic-bezier(.3,.1,.25,1)',
    );
    cue(opening, find('.night-caption'), -0.61, -0.9, lift(36));
    cue(
      opening,
      find('.cover-frame'),
      -1,
      -1.45,
      [
        { clipPath: 'inset(0% 0% 0% round 0px)' },
        { clipPath: mobile ? 'inset(15% 5% 4% round 14px)' : 'inset(17% 5% 4% round 20px)' },
      ],
      exit,
    );
  } else {
    // Landscape phones have little vertical space for a pinned title.
    cue(
      opening,
      find('.cover-photo'),
      0,
      -0.9,
      [{ transform: 'none' }, { transform: 'scale(1.12)' }],
      'linear',
    );
  }
}
