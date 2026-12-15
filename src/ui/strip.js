// Alt şerit: yatay kayan ders kartları (küçük 3D önizleme + başlık + tamamlandı işareti).
import { icon } from './icons.js';
import { esc } from './rich.js';
import { progress, on } from '../state.js';

export function initStrip({ lessons, onOpen }) {
  const track = document.getElementById('strip-track');
  const left = document.getElementById('strip-left');
  const right = document.getElementById('strip-right');
  left.innerHTML = icon('chevL');
  right.innerHTML = icon('chevR');
  left.addEventListener('click', () => track.scrollBy({ left: -480 }));
  right.addEventListener('click', () => track.scrollBy({ left: 480 }));

  track.innerHTML = lessons
    .map(
      (l) => `<button class="lesson-card" data-l="${l.id}" title="${esc(l.title)}">
      <span class="lc-thumb"><img alt="" data-thumb="${l.id}"></span>
      <span class="lc-name"><small>DERS ${l.no}</small>${esc(l.title)}</span>
      <span class="lc-chev">${icon('chevR')}</span>
    </button>`,
    )
    .join('');
  track.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => onOpen(b.dataset.l)));

  // dikey tekerleği yatay kaydırmaya çevir
  track.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        track.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    },
    { passive: false },
  );

  const renderChecks = () => {
    track.querySelectorAll('[data-l]').forEach((b) => {
      const has = progress.has(b.dataset.l);
      let c = b.querySelector('.lc-check');
      if (has && !c) {
        c = document.createElement('span');
        c.className = 'lc-check';
        c.innerHTML = icon('check');
        b.append(c);
      } else if (!has && c) c.remove();
    });
  };
  renderChecks();
  on('progress', renderChecks);

  return {
    setActive(id) {
      track.querySelectorAll('[data-l]').forEach((b) => {
        const a = b.dataset.l === id;
        b.classList.toggle('active', a);
        if (a) {
          const r = b.offsetLeft - track.clientWidth / 2 + b.clientWidth / 2;
          track.scrollTo({ left: r });
        }
      });
    },
    setThumb(id, url) {
      const img = track.querySelector(`[data-thumb="${id}"]`);
      if (img) img.src = url;
    },
  };
}
