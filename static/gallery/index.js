import '../shared/site.js';
import { terms } from '../shared/locale.js';
import { setupTabs } from '../shared/tabs.js';
import { startScenes } from '../shared/motion.js';

const album = document.querySelector('.album-index');
if (album) {
  const links = [...album.querySelectorAll('a')];
  const all = document.createElement('button');
  all.type = 'button';
  all.textContent = terms.all;
  all.dataset.group = 'all';
  all.setAttribute('aria-pressed', 'true');
  album.prepend(all);
  album.classList.add('ui-tabs');
  const controls = [all, ...links];
  const groups = [...document.querySelectorAll('.album-group')];
  function choose(id, write) {
    groups.forEach((el) => (el.hidden = id !== 'all' && el.id !== id));
    controls.forEach((el) =>
      el.setAttribute('aria-pressed', String((el.dataset.group || el.hash.slice(1)) === id)),
    );
    album.dispatchEvent(new Event('tabschange'));
    if (write) {
      const url = new URL(location.href);
      url.hash = id === 'all' ? '' : id;
      history.replaceState(history.state, '', url);
    }
  }
  controls.forEach((el) =>
    el.addEventListener('click', (event) => {
      event.preventDefault();
      if (el.getAttribute('aria-pressed') === 'true') return;
      choose(el.dataset.group || el.hash.slice(1), true);
    }),
  );
  setupTabs(album, controls);
  const read = () =>
    choose(groups.some((g) => '#' + g.id === location.hash) ? location.hash.slice(1) : 'all', false);
  read();
  addEventListener('hashchange', read);
}

function albumScenes({ cue, find, reveal, mobile }) {
  const cover = find('.album-heading');
  cue(
    cover,
    find('.album-scenery'),
    0,
    -0.7,
    [{ transform: 'scale(1.04)' }, { transform: 'translateY(9%) scale(1.31)' }],
    'linear',
  );
  for (const group of document.querySelectorAll('.album-group')) {
    reveal(group.querySelector('h2'), 0, 40);
    reveal(group.querySelector('header span'), 0.05, 20);
    group.querySelectorAll('figure').forEach((frame, i) => {
      const offset = mobile ? 0 : (i % 2) * 0.08;
      const crop = mobile ? '15% 12% 21% 12%' : i % 2 ? '8% 0% 8% 35%' : '8% 35% 8% 0%';
      cue(
        frame,
        frame.querySelector('a'),
        1 - offset,
        0.5 - offset,
        [
          { opacity: 0.08, clipPath: 'inset(' + crop + ')' },
          { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' },
        ],
        'cubic-bezier(.36,.08,.24,1)',
      );
      cue(frame, frame.querySelector('img'), 1 - offset, 0.24, [
        { transform: 'scale(1.3)' },
        { transform: 'none' },
      ]);
      reveal(frame.querySelector('figcaption'), 0, 18);
    });
  }
}

startScenes(albumScenes);
