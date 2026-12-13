(() => {
  if (!('onpageswap' in window)) return;
  const slug = (url) => new URL(url, location.href).pathname.match(/\/writing\/([^/]+)\/$/)?.[1];
  function mark(id) {
    if (!id) return;
    const image = [...document.querySelectorAll('[data-transition-cover]')].find(
      (i) => i.dataset.transitionCover === id && !i.closest('[hidden]'),
    );
    if (image) image.style.viewTransitionName = 'article-cover';
  }
  addEventListener('pageswap', (event) => {
    if (!event.viewTransition) return;
    mark(slug(event.activation?.entry?.url || location.href) || slug(location.href));
    event.viewTransition.finished.finally(() =>
      document
        .querySelectorAll('[data-transition-cover]')
        .forEach((el) => el.style.removeProperty('view-transition-name')),
    );
  });
  addEventListener('pagereveal', (event) => {
    if (!event.viewTransition) return;
    mark(slug(location.href) || slug(window.navigation?.activation?.from?.url || location.href));
    event.viewTransition.finished.finally(() =>
      document
        .querySelectorAll('[data-transition-cover]')
        .forEach((el) => el.style.removeProperty('view-transition-name')),
    );
  });
})();
