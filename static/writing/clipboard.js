import { messages } from './common.js';

var toastTimer;
function toast(text) {
  var box = document.querySelector('.writing-toast');
  if (!box) return;
  box.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    box.textContent = '';
  }, 3500);
}
async function copy(text) {
  try {
    var focused = document.activeElement;
    var input = document.createElement('textarea');
    input.value = text;
    input.style.cssText = 'position:fixed;opacity:0;left:-9999px';
    document.body.append(input);
    input.select();
    var done = document.execCommand('copy');
    input.remove();
    if (focused) focused.focus({ preventScroll: true });
    if (done) return true;
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise(function (_, reject) {
        setTimeout(function () {
          reject(new Error('timeout'));
        }, 2000);
      }),
    ]);
    return true;
  } catch (_) {
    toast(messages.manual_copy);
    return false;
  }
}
document.querySelectorAll('[data-copy-link]').forEach(function (b) {
  b.addEventListener('click', async function () {
    if (await copy(document.querySelector('link[rel=canonical]').href)) toast(messages.link_copied);
  });
});
var share = document.querySelector('[data-share]');
if (share)
  share.addEventListener('click', async function () {
    var url = document.querySelector('link[rel=canonical]').href;
    try {
      if (navigator.share)
        await navigator.share({ title: document.querySelector('h1').textContent, url: url });
      else if (await copy(url)) toast(messages.share_copied);
    } catch (e) {
      if (e.name !== 'AbortError') toast(messages.share_failed);
    }
  });
document.querySelectorAll('.code-window').forEach(function (block) {
  const button = block.querySelector('.code-copy');
  const code = block.querySelector('pre code');
  let reset;
  button.hidden = false;
  button.addEventListener('click', async function () {
    if (!(await copy(code.textContent))) return;
    clearTimeout(reset);
    button.classList.add('is-copied');
    button.title = messages.copied;
    toast(messages.code_copied);
    reset = setTimeout(() => {
      button.classList.remove('is-copied');
      button.title = messages.copy_code;
    }, 1800);
  });
});
