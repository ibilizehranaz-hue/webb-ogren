// Sahnenin köşesindeki 2D "GÖRÜNTÜ" penceresi (dedektör, tayf, hizalama vb. canlandırmalar için).
import { icon } from './icons.js';

export class Monitor {
  constructor(el) {
    this.el = el;
    this.current = null;
  }

  open({ title, sub = '', size = 'sm', aspect = 16 / 10, credit = '', foot = '', chip = '', chipClass = '', width = 0 }) {
    this.close();
    const el = this.el;
    el.className = `monitor frame ${size === 'lg' ? 'lg' : ''}`;
    el.style.width = width ? `min(${width}px, 58%)` : '';
    el.hidden = false;
    el.innerHTML = `
      <div class="monitor-head">
        <span class="m-title">${title} <span class="m-sub">${sub}</span></span>
        <span class="chip ${chipClass}" data-chip ${chip ? '' : 'hidden'}>${chip}</span>
        <button class="m-btn" data-collapse aria-label="Pencereyi küçült">${icon('chevD')}</button>
      </div>
      <div class="monitor-body"><canvas></canvas><div class="monitor-credit">${credit}</div></div>
      <div class="monitor-foot" data-foot ${foot ? '' : 'hidden'}>${foot}</div>`;
    const canvas = el.querySelector('canvas');
    const W = 640;
    const Hh = Math.round(W / aspect);
    canvas.width = W;
    canvas.height = Hh;
    const ctx = canvas.getContext('2d');
    const chipEl = el.querySelector('[data-chip]');
    const footEl = el.querySelector('[data-foot]');
    const creditEl = el.querySelector('.monitor-credit');
    el.querySelector('[data-collapse]').addEventListener('click', () => {
      el.classList.toggle('collapsed');
      el.querySelector('[data-collapse]').innerHTML = icon(el.classList.contains('collapsed') ? 'chevU' : 'chevD');
    });
    const api = {
      canvas,
      ctx,
      w: W,
      h: Hh,
      foot: footEl,
      chip(text, cls = '') {
        chipEl.hidden = !text;
        chipEl.textContent = text || '';
        chipEl.className = `chip ${cls}`;
      },
      setFoot(html) {
        footEl.hidden = !html;
        footEl.innerHTML = html;
      },
      setCredit(t) {
        creditEl.textContent = t;
      },
      setTitle(t, s = '') {
        el.querySelector('.m-title').innerHTML = `${t} <span class="m-sub">${s}</span>`;
      },
    };
    this.current = api;
    return api;
  }

  close() {
    this.el.hidden = true;
    this.el.innerHTML = '';
    this.el.classList.remove('collapsed');
    this.current = null;
  }
}

// Görsel yükleyici (önbellekli)
const imgCache = new Map();
export function loadImage(src) {
  if (!imgCache.has(src)) {
    imgCache.set(
      src,
      new Promise((res, rej) => {
        const im = new Image();
        im.decoding = 'async';
        im.onload = () => res(im);
        im.onerror = rej;
        im.src = src;
      }),
    );
  }
  return imgCache.get(src);
}

// Görseli kanvasa "cover" biçiminde çiz
export function drawCover(ctx, img, w, h, zoom = 1, cx = 0.5, cy = 0.5) {
  const s = Math.max(w / img.width, h / img.height) * zoom;
  const dw = img.width * s;
  const dh = img.height * s;
  ctx.drawImage(img, (w - dw) * cx, (h - dh) * cy, dw, dh);
}
