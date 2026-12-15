// Simülatör: tüm kontrollerin açık olduğu serbest oyun alanı.
import { icon } from '../ui/icons.js';
import { PARTS } from '../data/parts.js';
import { settings, setSetting } from '../state.js';
import { DEPLOY_STAGES } from '../scene/webb.js';

const DEG = Math.PI / 180;
const STAGE_TR = {
  solar: 'Güneş paneli',
  antenna: 'Anten',
  pallets: 'Kalkan paletleri',
  tower: 'Kule',
  flap: 'Denge kanadı',
  booms: 'Yan kollar',
  tension: 'Katman gerdirme',
  secondary: 'İkincil ayna',
  radiator: 'Radyatör',
  wingL: 'Sol ayna kanadı',
  wingR: 'Sağ ayna kanadı',
};
const HEAT = ['#ff4a1c', '#f58a3c', '#b49be8', '#5b77f0', '#2a4bc0'];

export function buildSim({ env, panel }) {
  const { model, labels, stage } = env;
  model.attitude.rotation.order = 'YXZ';
  const s = { deploy: 100, spread: 1, sun: 90, mirror: 6.5, heat: false, playing: false };

  const ctl = (id, label, min, max, step, val, unit = '') =>
    `<div class="ctl"><div class="ctl-top"><label for="sim-${id}">${label}</label><output id="o-${id}">${val}${unit}</output></div><input type="range" id="sim-${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
  const sw = (id, label, on) => `<div class="ctl"><label class="switch"><span>${label}</span><input type="checkbox" id="sim-${id}" ${on ? 'checked' : ''}></label></div>`;

  const html = `<div class="card-head"><span class="grow">SİMÜLATÖR</span><span class="chip gold">SERBEST</span></div>
    <div class="card-body">
      <p class="p-text">Bütün kontroller açık: teleskobu katla, aç, eğ, aynayı büyüt küçült. Bir şeyi bozmak serbest; sahneyi sıfırlamak için <b>R</b>.</p>
      ${ctl('deploy', 'AÇILMA', 0, 100, 1, 100, '%')}
      <div class="ctl" style="padding-top:0"><span class="hint" id="sim-stage">Tamamen açık</span>
        <div class="row"><button class="btn" id="sim-play">${icon('run')} AÇILMAYI OYNAT</button><button class="btn" id="sim-fold">${icon('rotL')} KATLA</button></div></div>
      ${ctl('sun', 'GÜNEŞE AÇI (ε)', 50, 170, 1, 90, '°')}
      <div class="ctl" style="padding-top:0"><span class="hint" id="sim-sun-hint"></span></div>
      ${ctl('mirror', 'AYNA ÇAPI', 1, 6.5, 0.1, 6.5, ' m')}
      ${ctl('spread', 'KALKAN KATMAN ARALIĞI', 1, 4, 0.1, 1, '×')}
      ${sw('heat', 'ISI GÖRÜNÜMÜ (KALKAN)', false)}
      ${sw('cards', 'ETİKET KARTLARI', labels.mode === 'cards')}
      ${sw('rotate', 'OTOMATİK DÖNDÜR', settings.autoRotate)}
      <div class="ctl"><label>PARÇAYA GİT</label><div class="row" id="sim-parts"></div></div>
      <div class="row" style="margin-top:8px"><button class="btn" id="sim-reset">${icon('reset')} HER ŞEYİ SIFIRLA</button></div>
    </div>`;

  panel.showCustom(html, (card) => {
    const $ = (id) => card.querySelector(`#sim-${id}`);
    const out = (id, v) => (card.querySelector(`#o-${id}`).textContent = v);
    const stageName = (d) => {
      if (d >= 0.999) return 'Tamamen açık';
      if (d <= 0.001) return 'Fırlatma hâli (tamamen katlı)';
      const cur = DEPLOY_STAGES.find((x) => d >= x.from && d < x.to);
      return cur ? `Şu an: ${STAGE_TR[cur.id]}` : '';
    };
    const apply = () => {
      model.setDeploy(s.deploy / 100);
      model.setSpread(s.spread);
      model.setMirrorScale(s.mirror / 6.5);
      model.attitude.rotation.x = -(s.sun - 90) * DEG;
      model.setLayerColors(s.heat ? HEAT : null);
      card.querySelector('#sim-stage').textContent = stageName(s.deploy / 100);
      const ok = s.sun >= 85 && s.sun <= 135;
      const hint = card.querySelector('#sim-sun-hint');
      hint.innerHTML = ok
        ? '<span style="color:#4cc3f0">Görüş bölgesinde ✓ (85°–135°)</span>'
        : `<span style="color:#f64137">Bölge dışında ✕ — ${s.sun < 85 ? 'Güneş aynaya ulaşır' : 'kalkan teleskobu gölgeleyemez'}</span>`;
    };
    const bindRange = (id, key, unit, fmt = (v) => v) => {
      $(id).addEventListener('input', (e) => {
        s[key] = Number(e.target.value);
        if (key === 'deploy') s.playing = false;
        out(id, `${fmt(s[key])}${unit}`);
        apply();
      });
    };
    bindRange('deploy', 'deploy', '%');
    bindRange('sun', 'sun', '°');
    bindRange('mirror', 'mirror', ' m', (v) => v.toFixed(1).replace('.', ','));
    bindRange('spread', 'spread', '×', (v) => v.toFixed(1).replace('.', ','));
    $('heat').addEventListener('change', (e) => {
      s.heat = e.target.checked;
      apply();
    });
    $('cards').addEventListener('change', (e) => labels.setMode(e.target.checked ? 'cards' : 'tags'));
    $('rotate').addEventListener('change', (e) => setSetting('autoRotate', e.target.checked));
    $('play').addEventListener('click', () => {
      s.deploy = 0;
      s.playing = true;
    });
    $('fold').addEventListener('click', () => {
      s.playing = false;
      s.deploy = 0;
      $('deploy').value = 0;
      out('deploy', '0%');
      apply();
    });
    $('reset').addEventListener('click', () => {
      Object.assign(s, { deploy: 100, spread: 1, sun: 90, mirror: 6.5, heat: false, playing: false });
      for (const [id, v, u] of [['deploy', 100, '%'], ['sun', 90, '°'], ['mirror', 6.5, ' m'], ['spread', 1, '×']]) {
        $(id).value = v;
        out(id, `${String(v).replace('.', ',')}${u}`);
      }
      $('heat').checked = false;
      stage.reset();
      apply();
    });
    const parts = card.querySelector('#sim-parts');
    parts.innerHTML = PARTS.map((p) => `<button class="btn" data-part="${p.id}" style="padding:6px 9px">${icon(p.icon)} ${p.name.toLocaleUpperCase('tr')}</button>`).join('');
    parts.querySelectorAll('[data-part]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.dataset.part;
        model.highlight(id);
        labels.setActive(id);
        labels.setMode('cards');
        $('cards').checked = true;
      }),
    );

    env.loop((dt) => {
      if (!s.playing) return;
      s.deploy = Math.min(100, s.deploy + dt * 11);
      $('deploy').value = s.deploy;
      out('deploy', `${Math.round(s.deploy)}%`);
      apply();
      if (s.deploy >= 100) s.playing = false;
    });
    apply();
  });
}
