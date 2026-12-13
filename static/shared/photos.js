// One step per horizontal swipe, including its momentum tail.
function horizontalSwipe(step) {
  let last = -Infinity,
    distance = 0,
    moved = false;
  return (event) => {
    if (event.ctrlKey || event.metaKey) return false;
    const x = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
    if (!x || (!event.shiftKey && Math.abs(x) <= Math.abs(event.deltaY))) return false;
    event.preventDefault();
    const delta = x * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerWidth : 1);
    if (event.timeStamp - last > 150 || (distance * delta < 0 && Math.abs(delta) >= 5)) {
      distance = 0;
      moved = false;
    }
    last = event.timeStamp;
    if (!moved) {
      distance += delta;
      if (Math.abs(distance) >= 16) {
        moved = true;
        step(Math.sign(distance));
      }
    }
    return true;
  };
}

/* PhotoSwipe is imported only when an image is opened. Original URLs remain native links. */
const selector = '.photo-link,.media-photo:not(.game-poster)';
const labels = {
  'zh-CN': {
    close: '关闭',
    zoom: '缩放',
    prev: '上一张',
    next: '下一张',
    original: '查看原图',
    error: '图片无法加载。请打开原图重试。',
  },
  en: {
    close: 'Close',
    zoom: 'Zoom',
    prev: 'Previous',
    next: 'Next',
    original: 'View original',
    error: 'The image could not load. Open the original to retry.',
  },
  ja: {
    close: '閉じる',
    zoom: '拡大・縮小',
    prev: '前の画像',
    next: '次の画像',
    original: '原画像を開く',
    error: '画像を読み込めません。原画像を開いてください。',
  },
}[document.documentElement.lang];
let dimensions,
  library,
  opening = false;
function loadStyle() {
  if (document.querySelector('link[data-photoswipe]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/vendor/photoswipe/photoswipe.css';
  link.dataset.photoswipe = '';
  document.head.append(link);
}
const article = document.querySelector('.article-body');
if (article) {
  for (const img of article.querySelectorAll('img')) {
    if (img.closest('a')) continue;
    const a = document.createElement('a');
    a.href = img.currentSrc || img.src;
    a.className = 'photo-link';
    img.before(a);
    a.append(img);
  }
}
document.addEventListener('click', async (event) => {
  const link = event.target.closest(selector);
  if (
    !link ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  const img = link.querySelector('img');
  if (!img) return;
  event.preventDefault();
  if (opening) return;
  opening = true;
  try {
    loadStyle();
    const [module, sizes] = await Promise.all([
      (library ||= import('/vendor/photoswipe/photoswipe.esm.min.js')),
      (dimensions ||= fetch('/src/photo-dimensions.json').then((r) => {
        if (!r.ok) throw Error(r.status);
        return r.json();
      })),
    ]);
    const scope = link.closest('.interest-story,.article-body') || link.parentElement;
    const group = [...scope.querySelectorAll(selector)].filter(
      (a) => !a.closest('[hidden]') && a.querySelector('img'),
    );
    const data = group.map((a) => {
      const thumb = a.querySelector('img');
      const url = new URL(a.href);
      const size = sizes[url.pathname] || [
        Number(thumb.width) || thumb.naturalWidth || 1200,
        Number(thumb.height) || thumb.naturalHeight || 800,
      ];
      return {
        src: a.href,
        width: size[0],
        height: size[1],
        alt: thumb.alt,
        msrc: thumb.currentSrc || thumb.src,
        element: a,
        caption: a.dataset.caption || thumb.alt,
      };
    });
    const low = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pswp = new module.default({
      dataSource: data,
      index: Math.max(0, group.indexOf(link)),
      wheelToZoom: true,
      bgOpacity: 0.97,
      showAnimationDuration: low ? 0 : 330,
      hideAnimationDuration: low ? 0 : 300,
      returnFocus: true,
      closeTitle: labels.close,
      zoomTitle: labels.zoom,
      arrowPrevTitle: labels.prev,
      arrowNextTitle: labels.next,
      errorMsg: labels.error,
      padding: { top: 58, bottom: 90, left: 18, right: 18 },
    });
    if (group.length > 1) {
      const swipe = horizontalSwipe((dir) => (dir > 0 ? pswp.next() : pswp.prev()));
      pswp.on('wheel', (event) => {
        if (swipe(event.originalEvent)) event.preventDefault();
      });
    }
    pswp.addFilter('thumbEl', (_, item) => item.element.querySelector('img'));
    pswp.on('uiRegister', () => {
      pswp.ui.registerElement({
        name: 'original-link',
        order: 7,
        isButton: false,
        appendTo: 'bar',
        onInit: (el, pswp) => {
          const a = document.createElement('a');
          a.target = '_blank';
          a.rel = 'noopener';
          a.textContent = labels.original;
          a.className = 'pswp__original-link';
          el.append(a);
          const sync = () => (a.href = pswp.currSlide.data.src);
          pswp.on('change', sync);
          if (pswp.currSlide) sync();
        },
      });
      pswp.ui.registerElement({
        name: 'custom-caption',
        order: 9,
        isButton: false,
        appendTo: 'root',
        onInit: (el, pswp) => {
          const sync = () => {
            const item = pswp.currSlide.data;
            el.replaceChildren(document.createTextNode(item.caption || ''));
            const small = document.createElement('small');
            small.textContent = item.width + ' × ' + item.height;
            el.append(small);
          };
          pswp.on('change', sync);
          if (pswp.currSlide) sync();
        },
      });
    });
    pswp.on('destroy', () => {
      opening = false;
      document.documentElement.classList.remove('viewer-open');
      link.focus({ preventScroll: true });
    });
    document.documentElement.classList.add('viewer-open');
    pswp.init();
  } catch (error) {
    console.warn('Photo viewer failed to initialize', error);
    opening = false;
    document.documentElement.classList.remove('viewer-open');
    library = null;
    dimensions = null;
    location.href = link.href;
  }
});
