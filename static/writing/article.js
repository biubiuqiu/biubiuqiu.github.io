import { messages, countLabel, handoff, arrival, ordinaryClick } from './common.js';
import './clipboard.js';

const body = document.querySelector('.article-body');
const bookmark = arrival?.bookmark || history.state?.archiveOrigin;
if (
  bookmark?.article === location.href.split('#')[0] &&
  new URL(bookmark.url).origin === location.origin
) {
  history.replaceState({ ...history.state, archiveOrigin: bookmark }, '');
  const archivePath = document.querySelector('.writing-index-link').getAttribute('href');
  document.querySelectorAll('a[href]').forEach((link) => {
    if (link.getAttribute('href') !== archivePath || link.hreflang) return;
    link.href = bookmark.url;
    link.addEventListener('click', (event) => {
      if (ordinaryClick(event)) handoff({ from: location.href.split('#')[0], to: link.href, bookmark });
    });
  });
}
var panel = document.querySelector('.toc-panel');
var media = matchMedia('(max-width:900px)');
function layout() {
  panel.open = !media.matches;
  panel.querySelector('summary').tabIndex = media.matches ? 0 : -1;
}
layout();
media.addEventListener('change', layout);
var links = Array.from(document.querySelectorAll('.toc-content nav a'));
var tracer = document.createElement('li');
tracer.className = 'toc-tracer';
tracer.setAttribute('aria-hidden', 'true');
links[0]?.closest('ol').prepend(tracer);
var headings = links.map(function (a) {
  return document.getElementById(decodeURIComponent(a.hash.slice(1)));
});
const track = document.querySelector('.reading-progress-track');
const bar = track.querySelector('span');
const remaining = document.querySelector('[data-remaining]');
const minutes = Number(document.querySelector('[data-reading-minutes]').dataset.readingMinutes);
track.hidden = false;
var key = 'denis-reading:' + location.pathname;
var resume = document.querySelector('.reading-resume');
var saved = null;
var ignoreSaved = false;
var saveTime = 0;
var active = -1;
var positions = [];
var begin = 0;
var end = 0;
try {
  saved = JSON.parse(localStorage.getItem(key));
} catch (_) {}
if (
  saved &&
  saved.id &&
  document.getElementById(saved.id) &&
  saved.percent >= 5 &&
  saved.percent < 95 &&
  !location.hash
) {
  resume.hidden = false;
  resume.querySelector('strong').textContent = saved.label || messages.saved_position;
  resume.querySelector('[data-resume]').addEventListener('click', function () {
    resume.hidden = true;
    location.hash = saved.id;
  });
  resume.querySelector('[data-dismiss-resume]').addEventListener('click', function () {
    resume.hidden = true;
    ignoreSaved = true;
    try {
      localStorage.removeItem(key);
    } catch (_) {}
  });
}
function measure() {
  positions = headings.map(function (h) {
    return h.getBoundingClientRect().top + window.scrollY;
  });
  begin = body.getBoundingClientRect().top + window.scrollY;
  end = begin + body.offsetHeight;
  update();
}
function update() {
  var marker =
    window.scrollY +
    Math.max(
      110,
      (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) +
        (parseFloat(getComputedStyle(headings[0]).scrollMarginTop) || 0) +
        8,
    );
  var bottom = window.scrollY + window.innerHeight;
  var percent =
    bottom >= end
      ? 100
      : Math.round(
          Math.max(
            0,
            Math.min(1, (marker - begin) / Math.max(1, end - begin - window.innerHeight * 0.35)),
          ) * 100,
        );
  if (marker < begin) percent = 0;
  var idx = 0;
  for (var i = 0; i < positions.length; i++) {
    if (positions[i] <= marker) idx = i;
    else break;
  }
  if (bottom >= end) idx = positions.length - 1;
  if (idx !== active && links[idx]) {
    links.forEach(function (a) {
      a.removeAttribute('aria-current');
    });
    links[idx].setAttribute('aria-current', 'location');
    active = idx;
    tracer.style.setProperty('--trace-top', links[idx].offsetTop + 'px');
    tracer.style.setProperty('--trace-height', links[idx].offsetHeight + 'px');
    var list = links[idx].closest('ol');
    var top = links[idx].offsetTop - list.offsetTop;
    if (top < list.scrollTop || top + links[idx].offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = Math.max(0, top - list.clientHeight / 3);
  }
  track.setAttribute('aria-valuenow', String(percent));
  bar.style.transform = 'scaleX(' + percent / 100 + ')';
  remaining.textContent =
    percent === 100
      ? messages.finished
      : percent === 0
        ? countLabel('estimate', minutes)
        : countLabel('remaining', Math.max(1, Math.ceil(minutes * (1 - percent / 100))));
  if (!ignoreSaved && Date.now() - saveTime > 800 && percent >= 5) {
    saveTime = Date.now();
    try {
      if (percent >= 95) localStorage.removeItem(key);
      else if (headings[idx])
        localStorage.setItem(
          key,
          JSON.stringify({
            id: headings[idx].id,
            label: headings[idx].textContent.replace(/#$/, '').trim(),
            percent: percent,
          }),
        );
    } catch (_) {}
  }
}
var ticking = false;
window.addEventListener(
  'scroll',
  function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () {
        update();
        ticking = false;
      });
    }
  },
  { passive: true },
);
window.addEventListener('resize', measure);
window.addEventListener('load', measure);
if (window.ResizeObserver) new ResizeObserver(measure).observe(body);
links.forEach(function (a, index) {
  a.addEventListener('click', function () {
    if (!media.matches) return;
    panel.open = false;
    headings[index].tabIndex = -1;
    headings[index].focus({ preventScroll: true });
  });
});
measure();
