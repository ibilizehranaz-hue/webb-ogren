// Sayfa iskeleti: sol menü, ilerleme + saat, yükleme ekranı, sahne araç çubuğu, süsler, bildirim.
import { icon, logoSVG } from './icons.js';
import { progress, on } from '../state.js';

const LAUNCH = Date.UTC(2021, 11, 25, 12, 20, 0); // 25 Ara 2021 12:20 UTC
const MONTHS = ['OCA', 'ŞUB', 'MAR', 'NİS', 'MAY', 'HAZ', 'TEM', 'AĞU', 'EYL', 'EKİ', 'KAS', 'ARA'];

export const NAV = [
  ['home', 'home', 'ANA SAYFA'],
  ['dersler', 'book', 'DERSLER'],
  ['parcalar', 'parts', 'PARÇALAR'],
  ['simulator', 'play', 'SİMÜLATÖR'],
  ['ayarlar', 'gear', 'AYARLAR'],
];

export function initShell({ onNav, total }) {
  document.querySelectorAll('[data-logo]').forEach((el) => (el.innerHTML = logoSVG()));
  document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));

  // Sol menü
  const app = document.getElementById('app');
  const toggle = document.getElementById('side-toggle');
  toggle.innerHTML = icon('chevR');
  toggle.addEventListener('click', () => app.classList.toggle('side-open'));
  const items = document.getElementById('side-items');
  items.innerHTML = NAV.map(
    ([id, ic, label]) => `<button class="side-item" data-nav="${id}" title="${label}">${icon(ic)}<span class="side-label">${label}</span>${
      id === 'parcalar' ? '<span class="side-badge">8</span>' : ''
    }</button>`,
  ).join('');
  items.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => onNav(b.dataset.nav)));

  // İlerleme
  const fill = document.getElementById('progress-fill');
  const count = document.getElementById('progress-count');
  const renderProgress = () => {
    const n = progress.count();
    fill.style.width = `${(n / total) * 100}%`;
    count.textContent = `${n}/${total}`;
  };
  renderProgress();
  on('progress', renderProgress);

  // Saat + görev saati
  const dEl = document.getElementById('clock-date');
  const tEl = document.getElementById('clock-time');
  const mEl = document.getElementById('clock-met');
  const tick = () => {
    const now = new Date();
    dEl.textContent = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
    tEl.textContent = now.toLocaleTimeString('tr-TR', { hour12: false });
    const s = Math.floor((now.getTime() - LAUNCH) / 1000);
    const days = Math.floor(s / 86400);
    const hh = String(Math.floor((s % 86400) / 3600)).padStart(2, '0');
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    mEl.textContent = `GÖREV +${days.toLocaleString('tr-TR')}g ${hh}:${mm}`;
  };
  tick();
  setInterval(tick, 1000);

  drawDecor(document.getElementById('decor'));

  return {
    setNav(id) {
      items.querySelectorAll('[data-nav]').forEach((b) => b.classList.toggle('active', b.dataset.nav === id));
    },
  };
}

// Sahne araç çubuğu: döndür, yakınlaş, sıfırla, etiket kipi, yardım
export function initSceneTools(el, { stage, onLabels, onDeployToggle }) {
  el.innerHTML = `
    <button class="tool-btn" data-t="rotL" title="Sola döndür (Q)">${icon('rotL')}</button>
    <button class="tool-btn" data-t="rotR" title="Sağa döndür (E)">${icon('rotR')}</button>
    <span class="tool-sep"></span>
    <button class="tool-btn" data-t="out" title="Uzaklaş (−)">${icon('minus')}</button>
    <button class="tool-btn" data-t="in" title="Yakınlaş (+)">${icon('plus')}</button>
    <button class="tool-btn" data-t="reset" title="Görünümü sıfırla (R)">${icon('reset')}</button>
    <span class="tool-sep"></span>
    <button class="tool-btn" data-t="labels" title="Etiket kartlarını aç/kapat">${icon('tag')}</button>
    <button class="tool-btn" data-t="help" title="Kontroller">${icon('info')}</button>`;
  const help = document.getElementById('scene-help');
  help.innerHTML = `<b>Sürükle</b> döndür · <b>Sağ tık / Shift + sürükle</b> kaydır · <b>Tekerlek</b> yakınlaş<br><b>WASD</b> kaydır · <b>Q / E</b> döndür · <b>R</b> sıfırla · <b>Parçaya tıkla</b> öğren`;
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    const t = b.dataset.t;
    if (t === 'rotL') stage.rotate(Math.PI / 4);
    if (t === 'rotR') stage.rotate(-Math.PI / 4);
    if (t === 'in') stage.zoomBy(1.25);
    if (t === 'out') stage.zoomBy(0.8);
    if (t === 'reset') stage.reset();
    if (t === 'labels') b.classList.toggle('on', onLabels() === 'cards');
    if (t === 'help') {
      help.hidden = !help.hidden;
      b.classList.toggle('on', !help.hidden);
    }
  });
  return {
    setLabelsOn(on) {
      el.querySelector('[data-t="labels"]').classList.toggle('on', on);
    },
  };
}

// Yükleme ekranı
export function loader() {
  const box = document.getElementById('loader');
  const fill = document.getElementById('loader-fill');
  const text = document.getElementById('loader-text');
  return {
    set(p, msg) {
      fill.style.width = `${Math.round(p * 100)}%`;
      if (msg) text.textContent = msg;
    },
    done() {
      fill.style.width = '100%';
      setTimeout(() => box.classList.add('done'), 250);
      setTimeout(() => box.remove(), 1000);
    },
  };
}

let toastTimer;
export function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 1800);
}

// Köşe süsleri: yörünge yayları ve ölçü çizgileri (referanstaki devre izlerinin karşılığı)
function drawDecor(host) {
  const s = (w, h, style, body) =>
    `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="${style}" fill="none" stroke="#009BDB" stroke-opacity=".28" stroke-width="1">${body}</svg>`;
  host.innerHTML =
    s(
      260, 220, 'right:0;top:0',
      `<path d="M260 30 A230 230 0 0 0 30 220"/><path d="M260 70 A190 190 0 0 0 70 220" stroke-dasharray="3 5"/><circle cx="118" cy="128" r="3" fill="#009BDB" fill-opacity=".5"/><path d="M200 8h52M252 8v20" stroke="#E3B23C" stroke-opacity=".45"/>`,
    ) +
    s(
      300, 180, 'left:60px;bottom:0',
      `<path d="M0 40 A260 260 0 0 1 260 180" /><path d="M0 90 A200 200 0 0 1 200 180" stroke-dasharray="2 6"/><rect x="138" y="96" width="6" height="6" fill="#009BDB" fill-opacity=".45" stroke="none"/><path d="M12 170h40" stroke="#E3B23C" stroke-opacity=".45"/>`,
    ) +
    s(
      140, 140, 'left:42%;top:0',
      `<path d="M0 12h60l14 14h66" /><circle cx="74" cy="26" r="2.5"/><path d="M20 12v10" />`,
    );
}
