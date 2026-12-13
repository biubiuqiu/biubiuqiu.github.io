import { terms, lang, prefix } from './locale.js';

const toggles = [...document.querySelectorAll('.search-toggle')];
toggles.forEach((b) => {
  b.hidden = false;
  b.addEventListener('click', openSearch);
});
let searchPromise;
function openSearch() {
  if (document.querySelector('dialog[open]')) return;
  let d = document.querySelector('.command-dialog');
  if (!d) {
    d = createSearch();
    document.body.append(d);
  }
  d._trigger = document.activeElement;
  d.showModal();
  d.querySelector('input').focus();
}
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearch();
  }
});
function createSearch() {
  const d = document.createElement('dialog');
  d.className = 'ui-dialog command-dialog';
  d.setAttribute('aria-label', terms.search);
  const head = document.createElement('div');
  head.className = 'command-head';
  const icon = document.createElement('span');
  icon.className = 'search-icon';
  icon.setAttribute('aria-hidden', 'true');
  const input = document.createElement('input');
  input.type = 'search';
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-expanded', 'true');
  input.setAttribute('aria-controls', 'command-results');
  input.setAttribute('aria-autocomplete', 'list');
  input.placeholder = terms.placeholder;
  input.setAttribute('aria-label', terms.search);
  input.autocomplete = 'off';
  const close = document.createElement('button');
  close.className = 'ui-icon';
  close.type = 'button';
  close.textContent = '×';
  close.setAttribute('aria-label', terms.close);
  close.onclick = () => d.close();
  head.append(icon, input, close);
  const state = document.createElement('p');
  state.className = 'command-status';
  state.setAttribute('role', 'status');
  const list = document.createElement('ul');
  list.className = 'command-results';
  list.id = 'command-results';
  list.setAttribute('role', 'listbox');
  const footer = document.createElement('footer');
  footer.textContent = terms.keys;
  d.append(head, state, list, footer);
  let sequence = 0,
    timer,
    active = -1;
  function row(title, url, excerpt) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.id = 'command-result-' + list.children.length;
    a.setAttribute('role', 'option');
    a.href = url;
    const strong = document.createElement('strong');
    strong.textContent = title;
    a.append(strong);
    if (excerpt) {
      const p = document.createElement('p');
      const parsed = new DOMParser().parseFromString(excerpt, 'text/html');
      for (const node of parsed.body.childNodes) {
        if (node.nodeName === 'MARK') {
          const mark = document.createElement('mark');
          mark.textContent = node.textContent;
          p.append(mark);
        } else p.append(document.createTextNode(node.textContent || ''));
      }
      a.append(p);
    }
    li.append(a);
    list.append(li);
  }
  function select(index) {
    const links = [...list.querySelectorAll('a')];
    active = Math.max(0, Math.min(links.length - 1, index));
    links.forEach((a, i) => {
      a.classList.toggle('is-selected', i === active);
      a.setAttribute('aria-selected', String(i === active));
    });
    if (links[active]) {
      links[active].scrollIntoView({ block: 'nearest' });
      input.setAttribute('aria-activedescendant', links[active].id);
    } else input.removeAttribute('aria-activedescendant');
  }
  function quick() {
    list.replaceChildren();
    state.textContent = terms.quick;
    for (const [label, url] of [
      [terms.home, prefix],
      [terms.writing, prefix + 'writing/'],
      [terms.gallery, prefix + 'gallery/'],
      ['Lester', prefix + '#projects'],
    ])
      row(label, url);
    select(0);
  }
  async function run() {
    const q = input.value.trim();
    const token = ++sequence;
    if (!q) {
      quick();
      return;
    }
    state.textContent = terms.loading;
    list.replaceChildren();
    input.removeAttribute('aria-activedescendant');
    try {
      searchPromise ||= import('/pagefind/pagefind.js')
        .then(async (mod) => {
          await mod.options({ language: lang.toLowerCase(), baseUrl: '/' });
          await mod.init();
          return mod;
        })
        .catch((err) => {
          searchPromise = null;
          throw err;
        });
      const pf = await searchPromise;
      const found = await pf.search(q);
      const data = await Promise.all(found.results.slice(0, 15).map((r) => r.data()));
      if (token !== sequence) return;
      list.replaceChildren();
      state.textContent = data.length ? '' : terms.empty;
      for (const item of data) row(item.meta.title || item.url, item.url, item.excerpt);
      select(0);
    } catch (e) {
      if (token === sequence) state.textContent = terms.error;
    }
  }
  input.addEventListener('input', (e) => {
    if (e.isComposing) return;
    clearTimeout(timer);
    sequence++;
    timer = setTimeout(run, 130);
  });
  input.addEventListener('compositionend', () => {
    clearTimeout(timer);
    timer = setTimeout(run, 80);
  });
  d.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      d.close();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      select(active + (event.key === 'ArrowDown' ? 1 : -1));
    } else if (event.key === 'Enter' && event.target === input) {
      const result = list.querySelectorAll('a')[active];
      if (result) {
        event.preventDefault();
        result.click();
      }
    }
  });
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
  });
  d.addEventListener('close', () => {
    sequence++;
    clearTimeout(timer);
    input.value = '';
    quick();
    d._trigger?.focus({ preventScroll: true });
  });
  quick();
  return d;
}
