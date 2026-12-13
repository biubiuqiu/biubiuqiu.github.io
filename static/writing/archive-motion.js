export function archiveScenes({ cue, find, reveal, rest, mobile }) {
  const mast = find('.archive-masthead');
  cue(
    mast,
    mast.querySelector('h1'),
    0.05,
    -0.28,
    [rest, { opacity: 0.12, transform: 'translateY(28px) scale(.86)' }],
    'linear',
  );
  document.querySelectorAll('.archive-card').forEach((row) => {
    reveal(row.querySelector('.card-meta'), 0, 18);
    reveal(row.querySelector('h2'), 0.025, mobile ? 42 : 64);
    reveal(row.querySelector('.archive-entry p'), 0.045, 24);
    reveal(row.querySelector('.post-tags'), 0.055, 18);
    const thumb = row.querySelector('.archive-thumb');
    if (!thumb) return;
    // Keep the cover's full width, especially when it sits below the text.
    cue(
      thumb,
      thumb,
      1,
      0.58,
      [
        { opacity: 0.08, clipPath: 'inset(20% 8% 23% 8% round 14px)' },
        { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 4px)' },
      ],
      'cubic-bezier(.36,.08,.24,1)',
    );
    cue(thumb, thumb.querySelector('img'), 1, 0.42, [
      { transform: 'scale(1.23)' },
      { transform: 'none' },
    ]);
  });
}
