export function raceScenes({ cue, find, mobile, tall, rest, reveal, lift }, sweep) {
  // Use the stationary wrapper as the clock. The name sits below the
  // photo on phones, so its entrance starts later than the photograph.
  const race = find('.race-intro');
  const sweepIn = [
    { clipPath: 'polygon(118% 0, 118% 0, 100% 100%, 100% 100%)' },
    { clipPath: 'polygon(0% 0, 118% 0, 100% 100%, -18% 100%)' },
  ];
  const speed = 'cubic-bezier(.34,.05,.21,1)';
  cue(
    race,
    find('.race-day'),
    mobile ? 0.9 : 0.62,
    0.16,
    [{ opacity: 0.1, transform: 'translateX(19%) scale(1.45)' }, rest],
    speed,
  );
  const switchAt = tall && mobile ? 0.26 : 0.18;
  cue(race, find('.race-backdrop'), switchAt, tall && mobile ? 0.005 : -0.11, sweepIn, sweep);
  cue(
    race,
    find('.race-backdrop'),
    switchAt,
    -0.36,
    [
      { transform: 'scale(1.24)', transformOrigin: '42% 100%' },
      { transform: 'none', transformOrigin: '42% 100%' },
    ],
    'linear',
  );
  const start = mobile ? 0.56 : 0.79;
  cue(
    race,
    find('.race-number'),
    start,
    start - 0.4,
    [{ opacity: 0, transform: 'translateX(-110%) scale(1.55)' }, rest],
    speed,
  );
  cue(race, find('.race-series'), start - 0.06, start - 0.36, lift(24), speed);
  race.querySelectorAll('#f1-title span').forEach((word, i) => {
    cue(
      race,
      word,
      start - 0.1 - i * 0.075,
      start - 0.45 - i * 0.075,
      [{ opacity: 0, transform: 'translateX(52%) skewX(-14deg)' }, rest],
      speed,
    );
  });
  document.querySelectorAll('.f1-figure').forEach((photo, i) => {
    const lag = mobile ? 0 : i * 0.055;
    const link = photo.querySelector('.media-photo');
    cue(photo, link, 0.98 - lag, 0.54 - lag, sweepIn, speed);
    cue(photo, link, 1 - lag, 0.5 - lag, [{ opacity: 0.2, transform: 'translateY(56px)' }, rest], speed);
    reveal(photo.querySelector('figcaption'), 0, 24);
  });
}

export function frameRacePhotos(track, viewport) {
  // Observe each photo within the rail so both native scrolling and
  // Embla dragging can move the picture without moving its hit target.
  if (window.IntersectionObserver) {
    const framing = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const zoom = 1 + Math.max(0, 0.88 - entry.intersectionRatio) * 0.22;
          entry.target.style.setProperty('--race-zoom', zoom.toFixed(3));
        }
      },
      { root: viewport, threshold: Array.from({ length: 41 }, (_, i) => i / 40) },
    );
    for (const photo of track.children) framing.observe(photo);
  }
}
