export function customSelect(select, dropdowns) {
  var field = select.parentElement;
  var wrapper = document.createElement('div');
  wrapper.className = 'filter-select';
  var trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'filter-trigger';
  trigger.setAttribute('role', 'combobox');
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  var value = document.createElement('span');
  value.id = select.name + '-value';
  value.className = 'filter-value';
  var chevron = document.createElement('span');
  chevron.className = 'filter-chevron';
  chevron.setAttribute('aria-hidden', 'true');
  trigger.append(value, chevron);
  trigger.setAttribute('aria-labelledby', select.getAttribute('aria-labelledby') + ' ' + value.id);
  var menu = document.createElement('div');
  menu.id = select.name + '-options';
  menu.className = 'filter-options';
  menu.hidden = true;
  menu.setAttribute('role', 'listbox');
  menu.setAttribute('aria-labelledby', select.getAttribute('aria-labelledby'));
  trigger.setAttribute('aria-controls', menu.id);
  var options = Array.from(select.options);
  var active = 0;
  var query = '';
  var typedAt = 0;
  var items = options.map(function (option, index) {
    var item = document.createElement('div');
    item.className = 'filter-option';
    item.id = select.name + '-option-' + index;
    item.setAttribute('role', 'option');
    item.textContent = option.textContent;
    item.addEventListener('pointerdown', function (e) {
      e.preventDefault();
    });
    item.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'touch') return;
      menu.style.setProperty('--reflection-x', event.offsetX + 'px');
      if (active !== index) highlight(index, false);
    });
    item.addEventListener('click', function () {
      choose(index);
    });
    menu.append(item);
    return item;
  });
  function highlight(index, scroll) {
    menu.toggleAttribute(
      'data-gliding',
      trigger.hasAttribute('aria-activedescendant') && active !== index,
    );
    active = Math.max(0, Math.min(items.length - 1, index));
    const row = items[active];
    menu.style.setProperty('--row-y', row.offsetTop + 'px');
    menu.style.setProperty('--row-height', row.offsetHeight + 'px');
    if (scroll) menu.style.removeProperty('--reflection-x');
    items.forEach(function (item, i) {
      item.classList.toggle('is-active', i === active);
    });
    trigger.setAttribute('aria-activedescendant', items[active].id);
    if (scroll) {
      if (row.offsetTop < menu.scrollTop) menu.scrollTop = row.offsetTop;
      else if (row.offsetTop + row.offsetHeight > menu.scrollTop + menu.clientHeight) {
        menu.scrollTop = row.offsetTop + row.offsetHeight - menu.clientHeight;
      }
    }
  }
  function sync() {
    if (select.selectedIndex < 0) select.selectedIndex = 0;
    value.textContent = options[Math.max(0, select.selectedIndex)].textContent;
    items.forEach(function (item, i) {
      item.setAttribute('aria-selected', String(i === select.selectedIndex));
    });
    trigger.classList.toggle('has-value', Boolean(select.value));
  }
  function close() {
    menu.hidden = true;
    menu.removeAttribute('data-gliding');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.removeAttribute('aria-activedescendant');
    wrapper.classList.remove('is-open');
    query = '';
  }
  function open() {
    dropdowns.forEach(function (widget) {
      widget.close();
    });
    menu.hidden = false;
    wrapper.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    fitMenu();
    highlight(Math.max(0, select.selectedIndex), true);
  }
  function fitMenu() {
    if (menu.hidden) return;
    const bounds = trigger.getBoundingClientRect();
    const below = document.documentElement.clientHeight - bounds.bottom;
    const above = below < Math.min(230, menu.scrollHeight + 12) && bounds.top > below;
    menu.classList.toggle('opens-above', above);
    menu.style.maxHeight = Math.max(44, Math.min(296, (above ? bounds.top : below) - 14)) + 'px';
  }
  window.addEventListener('resize', () => {
    if (!menu.hidden) {
      fitMenu();
      highlight(active, true);
    }
  });
  function choose(index) {
    select.selectedIndex = index;
    sync();
    close();
    trigger.focus({ preventScroll: true });
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
  trigger.addEventListener('click', function () {
    if (menu.hidden) open();
    else close();
  });
  trigger.addEventListener('keydown', function (e) {
    var key = e.key;
    if (key === 'Tab') {
      close();
      return;
    }
    if (key === 'Escape') {
      if (!menu.hidden) {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
      return;
    }
    if (key === 'Enter' || key === ' ') {
      e.preventDefault();
      if (menu.hidden) open();
      else choose(active);
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
      e.preventDefault();
      var wasClosed = menu.hidden;
      if (wasClosed) open();
      if (key === 'Home') highlight(0, true);
      else if (key === 'End') highlight(items.length - 1, true);
      else if (!wasClosed) highlight(active + (key === 'ArrowDown' ? 1 : -1), true);
      return;
    }
    if (key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (menu.hidden) open();
      var now = Date.now();
      query = (now - typedAt > 700 ? '' : query) + key.toLocaleLowerCase();
      typedAt = now;
      var found = options.findIndex(function (option) {
        return option.textContent.toLocaleLowerCase().startsWith(query);
      });
      if (found >= 0) highlight(found, true);
    }
  });
  document.addEventListener('pointerdown', function (e) {
    if (!wrapper.contains(e.target)) close();
  });
  wrapper.addEventListener('focusout', function (e) {
    if (!wrapper.contains(e.relatedTarget)) close();
  });
  wrapper.append(trigger, menu);
  field.append(wrapper);
  select.hidden = true;
  sync();
  return { sync: sync, close: close };
}
