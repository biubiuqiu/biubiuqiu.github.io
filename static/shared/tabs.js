export function setupTabs(group, buttons) {
  const indicator = document.createElement('span');
  indicator.className = 'tabs-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  group.prepend(indicator);
  const sync = () => {
    const selected = buttons.find((b) => b.getAttribute('aria-pressed') === 'true');
    if (!selected) return;
    group.style.setProperty('--tab-x', selected.offsetLeft + 'px');
    group.style.setProperty('--tab-y', selected.offsetTop + 'px');
    group.style.setProperty('--tab-w', selected.offsetWidth + 'px');
    group.style.setProperty('--tab-h', selected.offsetHeight + 'px');
  };
  new ResizeObserver(sync).observe(group);
  group.addEventListener('tabschange', sync);
  group.addEventListener('keydown', (event) => {
    if (
      !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) ||
      !buttons.includes(event.target)
    )
      return;
    event.preventDefault();
    const index = buttons.indexOf(event.target);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? buttons.length - 1
          : (index + (event.key === 'ArrowLeft' ? -1 : 1) + buttons.length) % buttons.length;
    buttons[next].focus();
    buttons[next].click();
  });
  sync();
}
