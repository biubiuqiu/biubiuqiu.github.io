import { terms } from '../shared/locale.js';
const cards = document.querySelectorAll('.film-card,.game-poster');
for (const card of cards) {
  const link = card.matches('a') ? card : card.querySelector('a');
  const isFilm = card.matches('.film-card');
  const heading = isFilm
    ? card.querySelector('h4')?.textContent
    : card.querySelector('span')?.textContent;
  const description = isFilm
    ? card.querySelector('p')?.textContent
    : [...document.querySelectorAll('.game-notes dt')].find(
        (el) =>
          el.textContent === heading ||
          heading?.startsWith(el.textContent) ||
          el.textContent?.startsWith(heading || ''),
      )?.nextElementSibling?.textContent;
  const details = document.createElement('button');
  details.className = 'ui-button';
  details.type = 'button';
  details.textContent = terms.detail;
  details.setAttribute('aria-label', terms.detail + ' ' + heading);
  if (isFilm) card.append(details);
  else {
    link.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openDetail();
    });
  }
  function openDetail() {
    const d = document.createElement('dialog');
    d.className = 'ui-dialog detail-dialog';
    d.setAttribute('aria-label', heading);
    const body = document.createElement('div');
    body.className = 'detail-body';
    const close = document.createElement('button');
    close.className = 'ui-icon';
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', terms.close);
    const img = link.querySelector('img').cloneNode();
    img.removeAttribute('loading');
    const h = document.createElement('h2');
    h.textContent = heading;
    const p = document.createElement('p');
    p.textContent = description || '';
    const original = document.createElement('a');
    original.className = 'ui-button';
    original.href = link.href;
    original.target = '_blank';
    original.rel = 'noopener';
    original.textContent = terms.gallery || terms.detail;
    body.append(close, img, h, p, original);
    d.append(body);
    document.body.append(d);
    close.addEventListener('click', () => d.close());
    d.addEventListener('close', () => {
      d.remove();
      (isFilm ? details : link).focus({ preventScroll: true });
    });
    d.showModal();
  }
  if (isFilm) details.addEventListener('click', openDetail);
}
