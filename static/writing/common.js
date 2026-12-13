import '../shared/site.js';
import '../shared/liquid-nav.js';
import './transitions.js';

export const messages = JSON.parse(document.getElementById('writing-messages').textContent);
export function countLabel(key, value) {
  return messages[key].replace('{n}', String(value));
}

// A handoff is scoped to one tab and consumed by the intended destination.
const handoffKey = 'writing.archiveNavigation';
export function handoff(value) {
  try {
    sessionStorage.setItem(handoffKey, JSON.stringify(value));
  } catch {}
}
function arriving() {
  try {
    const value = JSON.parse(sessionStorage.getItem(handoffKey));
    sessionStorage.removeItem(handoffKey);
    if (value?.to === location.href && value.from === document.referrer) return value;
  } catch {}
  return null;
}
export const arrival = arriving();
export function ordinaryClick(e) {
  return !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}
