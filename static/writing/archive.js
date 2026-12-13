import { messages, countLabel, handoff, arrival, ordinaryClick } from './common.js';
import { setupTabs } from '../shared/tabs.js';
import { startScenes } from '../shared/motion.js';
import { archiveScenes } from './archive-motion.js';
import { customSelect } from './select.js';

var form = document.querySelector('.archive-filters');
if (form) {
  const cards = Array.from(document.querySelectorAll('.archive-card'));
  const tags = Array.from(document.querySelectorAll('.archive-card .post-tags a'));
  const result = document.querySelector('.archive-result');
  const empty = document.querySelector('.archive-empty');
  const clear = document.querySelector('.filter-clear');
  const toggle = form.querySelector('.filter-toggle');
  const count = toggle.querySelector('.filter-count');
  const optionPanel = document.getElementById(toggle.getAttribute('aria-controls'));
  const search = form.elements.q;
  const fields = ['q', 'category', 'tag'];
  var dropdowns = [];
  form.querySelectorAll('select').forEach(function (select) {
    dropdowns.push(customSelect(select, dropdowns));
  });
  function showOptions(open) {
    if (!open) dropdowns.forEach((widget) => widget.close());
    optionPanel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => showOptions(optionPanel.hidden));
  form.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !optionPanel.hidden && event.target !== search) {
      event.preventDefault();
      showOptions(false);
      toggle.focus();
    }
  });
  const categoryField = form.elements.category;
  const categoryTabs = document.createElement('div');
  categoryTabs.className = 'ui-tabs archive-filter-tabs';
  categoryTabs.setAttribute('role', 'group');
  categoryTabs.setAttribute(
    'aria-label',
    categoryField.getAttribute('aria-labelledby')
      ? document.getElementById(categoryField.getAttribute('aria-labelledby')).textContent
      : 'Category',
  );
  let reveal;
  const categoryButtons = [...categoryField.options].map((opt) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = opt.textContent;
    button.dataset.category = opt.value;
    categoryTabs.append(button);
    button.addEventListener('click', () => {
      if (categoryField.value === opt.value) return;
      categoryField.value = opt.value;
      applyFilters(true);
      // Never hold the filter update behind a full-page snapshot.
      reveal?.cancel();
      if (grid.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        reveal = grid.animate(
          [
            { opacity: 0.45, translate: '0 12px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 290, easing: 'cubic-bezier(.22,.65,.34,1)' },
        );
      }
    });
    return button;
  });
  form.prepend(categoryTabs);
  setupTabs(categoryTabs, categoryButtons);
  function applyFilters(writeUrl) {
    dropdowns.forEach((widget) => widget.sync());
    const query = search.value.trim().toLocaleLowerCase();
    const category = form.elements.category.value;
    categoryButtons.forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.category === category)),
    );
    categoryTabs.dispatchEvent(new Event('tabschange'));
    const tag = form.elements.tag.value;
    const selected = [category, tag].filter(Boolean);
    tags.forEach((link) => {
      const selectedTag = tag !== '' && new URL(link.href).searchParams.get('tag') === tag;
      link.classList.toggle('glass-control', selectedTag);
    });
    let total = 0;
    cards.forEach((card) => {
      const matches =
        (!query || card.dataset.search.toLocaleLowerCase().includes(query)) &&
        (!category || card.dataset.category === category) &&
        (!tag || JSON.parse(card.dataset.tags).includes(tag));
      card.hidden = !matches;
      if (matches) total++;
    });
    const active = Boolean(query || selected.length);
    const message =
      (selected.length ? selected.join(' · ') + ' · ' : '') +
      (total === 1
        ? messages[active ? 'single_match' : 'single_result']
        : countLabel(active ? 'matches' : 'results', total));
    if (result.textContent !== message) result.textContent = message;
    count.hidden = !selected.length;
    count.textContent = selected.length ? String(selected.length) : '';
    toggle.classList.toggle('has-value', selected.length > 0);
    toggle.setAttribute(
      'aria-label',
      selected.length ? countLabel('filter_count', selected.length) : messages.filters,
    );
    clear.hidden = !active;
    empty.hidden = total !== 0;
    if (writeUrl) {
      const url = new URL(location.href);
      fields.forEach((name) => {
        const value = form.elements[name].value.trim();
        if (value) url.searchParams.set(name, value);
        else url.searchParams.delete(name);
      });
      if (url.href !== location.href) history.replaceState(history.state, '', url);
    }
  }
  function readLocation() {
    const params = new URLSearchParams(location.search);
    fields.forEach((name) => {
      form.elements[name].value = params.get(name) || '';
    });
    applyFilters(false);
  }
  search.addEventListener('input', (event) => {
    if (!event.isComposing) applyFilters(true);
  });
  search.addEventListener('compositionend', () => applyFilters(true));
  form.addEventListener('change', () => applyFilters(true));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    applyFilters(true);
  });
  form.addEventListener('reset', () => {
    showOptions(false);
    setTimeout(() => {
      applyFilters(true);
      search.focus();
    }, 0);
  });
  readLocation();
  form.hidden = false;
  const grid = document.querySelector('.archive-grid');
  grid.addEventListener('click', (event) => {
    const link = event.target.closest('.archive-entry h2 a');
    if (!link || !ordinaryClick(event)) return;
    const bookmark = {
      url: location.href,
      article: link.href,
      offset: link.getBoundingClientRect().top,
      expanded: !optionPanel.hidden,
    };
    history.replaceState({ ...history.state, archiveBookmark: bookmark }, '');
    handoff({ from: location.href, to: link.href, bookmark });
  });
  if (arrival?.bookmark)
    history.replaceState({ ...history.state, archiveBookmark: arrival.bookmark }, '');
  window.addEventListener('pageshow', () => {
    readLocation();
    const bookmark = history.state?.archiveBookmark;
    if (!bookmark || bookmark.url !== location.href) return;
    const link = [...grid.querySelectorAll('h2 a')].find((a) => a.href === bookmark.article);
    if (!link || link.closest('.archive-card').hidden) return;
    showOptions(bookmark.expanded);
    requestAnimationFrame(() => {
      window.scrollBy({ top: link.getBoundingClientRect().top - bookmark.offset, behavior: 'instant' });
      link.focus({ preventScroll: true });
    });
  });
  window.addEventListener('popstate', readLocation);
}

startScenes(archiveScenes);
