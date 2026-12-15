// Metin işaretleme: {{anahtar|yazı}} → sözlük terimi, **kalın** → <b>.
import { GLOSSARY } from '../data/glossary.js';

export function rich(s = '') {
  return String(s)
    .replace(/\{\{([\w]+)\|([^}]+)\}\}/g, (_, k, t) => `<span class="term" data-k="${k}" tabindex="0">${t}</span>`)
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
}

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Sözlük ipucu: fareyle üstüne gel / dokun / klavye odağı
export function initTooltips(tip) {
  let current = null;
  function show(el) {
    const g = GLOSSARY[el.dataset.k];
    if (!g) return;
    current = el;
    tip.innerHTML = `<b>${g[0]}</b>${g[1]}`;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    let x = r.left + r.width / 2 - tw / 2;
    x = Math.max(8, Math.min(window.innerWidth - tw - 8, x));
    let y = r.top - th - 8;
    if (y < 8) y = r.bottom + 8;
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  }
  function hide() {
    current = null;
    tip.hidden = true;
  }
  document.addEventListener('mouseover', (e) => {
    const el = e.target.closest?.('.term');
    if (el) show(el);
    else if (current) hide();
  });
  document.addEventListener('focusin', (e) => {
    if (e.target.classList?.contains('term')) show(e.target);
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('.term');
    if (el) show(el);
  });
  document.addEventListener('scroll', hide, true);
}
