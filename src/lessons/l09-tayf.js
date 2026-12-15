// Ders 9 — Işığı parçala: WASP-39 b geçişi ve atmosferdeki moleküllerin parmak izi.
import * as THREE from 'three';
import { clamp, lerp, tr, rng, gauss, sources } from './util.js';
import { glowTexture } from './l04-kilit.js';

// Basitleştirilmiş geçiş tayfı (% geçiş derinliği). Biçim, yayınlanmış WASP-39 b
// NIRSpec PRISM sonuçlarını kabaca taklit eder; değerler eğitim amaçlıdır.
const BASE = 2.12;
const MOL = {
  h2o: { name: 'H₂O', label: 'su buharı', bands: [[1.15, 0.05, 0.025], [1.4, 0.09, 0.05], [1.85, 0.12, 0.06], [2.7, 0.18, 0.09]] },
  co2: { name: 'CO₂', label: 'karbondioksit', bands: [[4.3, 0.22, 0.14], [2.75, 0.05, 0.03]] },
  so2: { name: 'SO₂', label: 'kükürt dioksit', bands: [[4.05, 0.08, 0.05]] },
  ch4: { name: 'CH₄', label: 'metan', bands: [[3.3, 0.16, 0.11], [2.3, 0.1, 0.06]] },
};
const TRUTH = ['h2o', 'co2', 'so2']; // “veride” olanlar (CH₄ belirgin değil)
const gaussBand = (l, c, w) => Math.exp(-0.5 * ((l - c) / w) ** 2);
function model(lam, set) {
  let d = BASE;
  for (const k of set) for (const [c, w, a] of MOL[k].bands) d += a * gaussBand(lam, c, w);
  // Na (0,59 µm) ve kısa dalga saçılması: her modelde ortak
  d += 0.025 * gaussBand(lam, 0.59, 0.02) + 0.03 * Math.max(0, 1 - lam / 0.9);
  return d;
}
const LAMS = Array.from({ length: 64 }, (_, i) => 0.6 + (i / 63) * 4.7);
const DATA = (() => {
  const r = rng(39);
  return LAMS.map((l) => ({ l, d: model(l, TRUTH) + gauss(r) * 0.018, e: 0.02 }));
})();
const chi2 = (set) => DATA.reduce((s, p) => s + ((p.d - model(p.l, set)) / p.e) ** 2, 0) / DATA.length;

export default {
  id: 'tayf',
  title: 'Işığı parçala',
  view: { theta: -0.5, phi: 1.18, zoom: 1.15, target: [2, 5, 4], labels: 'tags', only: ['isim', 'primary'] },
  thumb: { theta: -0.5, phi: 1.15, zoom: 1.5, target: [0, 4, 0], highlight: 'isim' },

  tabs: {
    overview: {
      title: 'Bir gezegenin havasını okumak',
      text: 'Işığı renklerine ayırınca ortaya bir {{tayf|tayf}} çıkar. Her molekül belirli dalga boylarında ışığı yutar; bu, onun parmak izidir. Bir {{otegezegen|ötegezegen}} yıldızının önünden geçerken yıldız ışığının küçük bir kısmı gezegenin atmosferinden süzülür. Webb bu süzülmüş ışığın tayfına bakarak, yüzlerce ışık yılı uzaktaki bir gezegenin havasında ne olduğunu okuyabilir.',
      bullets: [
        ['planet', 'WASP-39 b: Satürn kütleli, çok sıcak bir gaz devi; yaklaşık 700 ışık yılı uzakta'],
        ['wave', 'Atmosfer hangi dalga boyunda ışığı yutuyorsa gezegen orada biraz daha “büyük” görünür'],
        ['atom', 'Webb, bir ötegezegen atmosferinde karbondioksiti ilk kez kesin olarak burada buldu (2022)'],
      ],
      more: 'Bu yönteme {{transit|geçiş}} tayfölçümü denir. Gezegen yıldızın önünden geçerken yıldızın ışığı yaklaşık %2 azalır. Atmosferdeki moleküller bazı dalga boylarında ışığı daha çok yuttuğundan, o dalga boylarında azalma biraz daha fazladır; fark yalnızca on binde birler düzeyindedir.<br><br>WASP-39 b’de 4,3 µm’deki belirgin tümsek karbondioksitin işaretidir. 4,05 µm civarındaki küçük tümsek kükürt dioksitten gelir; bu molekül, yıldız ışığının atmosferde başlattığı kimyasal tepkimelerle (fotokimya) oluşur. Bu, bir ötegezegende fotokimyanın ilk doğrudan kanıtıydı.',
    },
    parts: {
      head: ['MOLEKÜL', 'İZİ (µm)', 'NE ANLATIR'],
      rows: [
        ['H₂O (su buharı)', '1,4 · 1,9 · 2,7', 'Sıcak atmosferlerde yaygın'],
        ['CO₂ (karbondioksit)', '4,3', 'Atmosferin metal oranı, gezegenin oluşumu'],
        ['SO₂ (kükürt dioksit)', '≈ 4,05', 'Yıldız ışığıyla süren fotokimya'],
        ['CH₄ (metan)', '2,3 · 3,3', 'Daha soğuk atmosferlerde beklenir'],
        ['{{nirspec|NIRSpec}} PRISM', '0,6 – 5,3', 'Tek seferde geniş tayf'],
      ],
    },
    how: {
      intro: 'GÖRÜNTÜ penceresinin üstünde ışık eğrisi (yıldızın parlaklığı), altında geçiş tayfı var. Noktalar “gözlem”, çizgi senin seçtiğin moleküllerle kurulan model.',
      steps: [
        '<code>observe_transit()</code> gezegen yıldızın önünden geçerken yıldızın ışığını saatlerce ölçer. Işık eğrisinde yaklaşık %2’lik bir çukur görülür.',
        '<code>nirspec.mode = "PRISM"</code> ışığı 0,6–5,3 µm arasında yüzlerce dalga boyuna ayırır; çukurun derinliği her dalga boyunda ayrı ölçülür.',
        '<code>fit()</code> seçtiğin moleküllerle bir model kurar ve gözlemle karşılaştırır. Uyum değeri (χ²) 1’e ne kadar yakınsa model o kadar iyi.',
        'Molekülleri aç/kapat ve en iyi uyumu bul. İpucu: 4,3 µm’deki büyük tümseğe ve 3,3 µm’de tümsek olmadığına dikkat et.',
      ],
      more: 'Buradaki “gözlem” noktaları, gerçek WASP-39 b NIRSpec sonuçlarının genel biçimini taklit eden <b>basitleştirilmiş</b> verilerdir; tümsek yükseklikleri ve hata çubukları yaklaşıktır. Gerçek analizde sıcaklık, bulutlar ve onlarca molekül birlikte modellenir.',
    },
    specs: {
      rows: [
        ['Gezegen', 'WASP-39 b'],
        ['Uzaklık', '≈ 700 ışık yılı (Başak)'],
        ['Yörünge süresi', '≈ 4 gün'],
        ['Kütle', '≈ Satürn kadar'],
        ['Geçiş derinliği', '≈ %2'],
        ['CO₂ tespiti', 'Ağustos 2022 · NIRSpec PRISM'],
        ['SO₂ tespiti', 'Kasım 2022'],
      ],
      sources: [['NASA: Webb, WASP-39 b’de CO₂', 'https://science.nasa.gov/missions/webb/nasas-webb-detects-carbon-dioxide-in-exoplanet-atmosphere/'], ['NASA: WASP-39 b kimyası', 'https://science.nasa.gov/missions/webb/nasas-webb-reveals-an-exoplanet-atmosphere-as-never-seen-before/']],
    },
  },

  params: {
    h2o: { type: 'toggle', value: true, on: 'H₂O', off: 'H₂O' },
    co2: { type: 'toggle', value: false, on: 'CO₂', off: 'CO₂' },
    ch4: { type: 'toggle', value: true, on: 'CH₄', off: 'CH₄' },
    so2: { type: 'toggle', value: false, on: 'SO₂', off: 'SO₂' },
  },
  code: [
    'target("WASP-39 b");     // sıcak, Satürn kütleli gezegen',
    'nirspec.mode = "PRISM";  // 0,6–5,3 µm tek seferde',
    'observe_transit(8);      // saat',
    ['fit(', { p: 'h2o' }, ', ', { p: 'co2' }, ', ', { p: 'ch4' }, ', ', { p: 'so2' }, ');'],
  ],

  setup(env, params) {
    const { props, monitor } = env;
    const mon = monitor.open({ title: 'GÖRÜNTÜ', sub: '· NIRSpec · WASP-39 b', size: 'lg', aspect: 16 / 11, chip: 'HAZIR' });
    const W = mon.w;
    const H = mon.h;

    // 3D: uzakta yıldız ve önünden geçen gezegen
    const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('#ffcf8a'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    star.scale.set(6, 6, 1);
    star.position.set(7, 9, 18);
    props.add(star);
    const planet = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), new THREE.MeshBasicMaterial({ color: 0x1a1f2b }));
    props.add(planet);
    const beam = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(7, 9, 18), new THREE.Vector3(0, 6.2, 0.6)]),
      new THREE.LineDashedMaterial({ color: 0xffcf8a, dashSize: 0.4, gapSize: 0.3, transparent: true, opacity: 0.5 }),
    );
    beam.computeLineDistances();
    props.add(beam);

    const st = {
      mon,
      phase: 0, // geçiş ilerlemesi 0–1
      shown: DATA.length, // gösterilen veri noktası
      fitOn: true,
      setPlanet() {
        const x = lerp(-3.2, 3.2, st.phase);
        planet.position.set(7 + x, 9 + x * 0.1, 18.6);
      },
      sel() {
        return Object.keys(MOL).filter((k) => params[k].value);
      },
      draw() {
        const c = mon.ctx;
        c.fillStyle = '#020308';
        c.fillRect(0, 0, W, H);
        // --- ışık eğrisi ---
        const lx = 50;
        const ly = 34;
        const lw = W - 200;
        const lh = 110;
        c.font = '600 15px "Barlow Semi Condensed", sans-serif';
        c.fillStyle = '#e8e8e4';
        c.fillText('IŞIK EĞRİSİ · YILDIZIN PARLAKLIĞI', lx, 22);
        c.strokeStyle = 'rgba(232,232,228,.12)';
        c.strokeRect(lx, ly, lw, lh);
        const fluxAt = (p) => {
          const ing = clamp((p - 0.3) / 0.06, 0, 1);
          const eg = clamp((0.7 - p) / 0.06, 0, 1);
          return 1 - 0.0212 * Math.min(ing, eg);
        };
        const Y = (f) => ly + 10 + ((1 - f) / 0.03) * (lh - 20);
        c.strokeStyle = '#e3b23c';
        c.lineWidth = 2;
        c.beginPath();
        const steps = Math.round(200 * st.phase);
        for (let i = 0; i <= steps; i++) {
          const p = i / 200;
          const x = lx + p * lw;
          i === 0 ? c.moveTo(x, Y(fluxAt(p))) : c.lineTo(x, Y(fluxAt(p)));
        }
        c.stroke();
        c.lineWidth = 1;
        c.fillStyle = '#a9b4be';
        c.font = '400 12px "DM Mono", monospace';
        c.fillText('%100', 6, Y(1) + 4);
        c.fillText('%98', 12, Y(0.98) + 4);
        // yıldız diski + gezegen
        const sx = W - 80;
        const sy = ly + lh / 2;
        const g = c.createRadialGradient(sx, sy, 0, sx, sy, 52);
        g.addColorStop(0, '#fff3d6');
        g.addColorStop(0.8, '#ffb85a');
        g.addColorStop(1, 'rgba(255,140,40,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(sx, sy, 52, 0, Math.PI * 2);
        c.fill();
        const px = sx + lerp(-70, 70, st.phase);
        c.fillStyle = 'rgba(120,180,255,.35)';
        c.beginPath();
        c.arc(px, sy + 8, 13, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#05080f';
        c.beginPath();
        c.arc(px, sy + 8, 10, 0, Math.PI * 2);
        c.fill();
        // --- geçiş tayfı ---
        const tx = 50;
        const ty = ly + lh + 44;
        const tw = W - 70;
        const th = H - ty - 30;
        c.font = '600 15px "Barlow Semi Condensed", sans-serif';
        c.fillStyle = '#e8e8e4';
        c.fillText('GEÇİŞ TAYFI · DALGA BOYUNA GÖRE ÇUKUR DERİNLİĞİ', tx, ty - 12);
        c.strokeStyle = 'rgba(232,232,228,.12)';
        c.strokeRect(tx, ty, tw, th);
        const XL = (l) => tx + ((l - 0.5) / 4.9) * tw;
        const YD = (d) => ty + th - ((d - 2.0) / 0.42) * th;
        // molekül bantları
        for (const [k, m] of Object.entries(MOL)) {
          const [cc] = m.bands[0];
          c.fillStyle = params[k].value ? 'rgba(76,195,240,.85)' : 'rgba(110,124,136,.6)';
          c.font = '500 12px "DM Mono", monospace';
          c.fillText(m.name, XL(cc) - 12, ty + 14);
        }
        // eksen
        c.fillStyle = '#6e7c88';
        c.font = '400 12px "DM Mono", monospace';
        for (const l of [1, 2, 3, 4, 5]) c.fillText(`${l} µm`, XL(l) - 14, ty + th + 16);
        c.fillText('%2,1', 8, YD(2.1) + 4);
        c.fillText('%2,3', 8, YD(2.3) + 4);
        // veri
        for (let i = 0; i < st.shown; i++) {
          const p = DATA[i];
          c.strokeStyle = 'rgba(232,232,228,.5)';
          c.beginPath();
          c.moveTo(XL(p.l), YD(p.d - p.e));
          c.lineTo(XL(p.l), YD(p.d + p.e));
          c.stroke();
          c.fillStyle = '#e8e8e4';
          c.beginPath();
          c.arc(XL(p.l), YD(p.d), 2.6, 0, Math.PI * 2);
          c.fill();
        }
        // model
        if (st.fitOn) {
          const set = st.sel();
          c.strokeStyle = '#e3b23c';
          c.lineWidth = 2.2;
          c.beginPath();
          for (let i = 0; i <= 200; i++) {
            const l = 0.6 + (i / 200) * 4.7;
            const x = XL(l);
            const y = YD(model(l, set));
            i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
          }
          c.stroke();
          c.lineWidth = 1;
        }
      },
      foot() {
        const set = st.sel();
        const x2 = chi2(set);
        const verdict = x2 < 1.6 ? 'mükemmel uyum ✓' : x2 < 4 ? 'fena değil' : 'zayıf uyum ✕';
        mon.setFoot(`Model: <b>${set.map((k) => MOL[k].name).join(' + ') || 'yalnızca düz çizgi'}</b> · χ² ≈ <b>${tr(x2, 1)}</b> · ${verdict}`);
      },
      live() {
        st.draw();
        st.foot();
      },
      onStop() {
        st.phase = 1;
        st.shown = DATA.length;
        st.fitOn = true;
        st.live();
      },
    };
    st.phase = 1;
    st.setPlanet();
    env.loop((dt, t) => {
      beam.material.dashOffset = -t * 2;
    });
    st.live();
    return st;
  },

  async run(ctx, st) {
    const set = st.sel();
    ctx.line(1);
    ctx.log('target("WASP-39 b")', 'Başak takımyıldızında, ~700 ışık yılı uzakta bir sıcak gaz devi. Yıldızının etrafını ~4 günde dolanıyor.');
    await ctx.wait(700);
    ctx.line(2);
    ctx.log('nirspec.mode = "PRISM"', 'Prizma ışığı 0,6–5,3 µm arasında yüzlerce renge ayırıyor.');
    await ctx.wait(600);

    ctx.line(3);
    st.mon.chip('GEÇİŞ', 'live');
    st.shown = 0;
    st.fitOn = false;
    ctx.log('observe_transit(8)', 'Gezegen yıldızın önünden geçiyor; ışık her dalga boyunda ayrı ölçülüyor…');
    let logged = false;
    await ctx.tween(5200, (k) => {
      st.phase = k;
      st.setPlanet();
      st.shown = Math.floor(clamp((k - 0.35) / 0.55, 0, 1) * DATA.length);
      if (!logged && k > 0.5) {
        logged = true;
        ctx.log('flux −%2,1', 'Yıldızın ışığı yaklaşık %2 azaldı: gezegen diskin önünde. Atmosferden süzülen ışık tayfa iz bırakıyor.');
      }
      st.draw();
    }, (x) => x);
    st.shown = DATA.length;
    st.draw();
    ctx.log('spectrum.ok', '64 dalga boyunda çukur derinliği ölçüldü.', 'ok');
    await ctx.wait(600);

    ctx.line(4);
    st.fitOn = true;
    st.mon.chip('MODEL', 'gold');
    st.live();
    const x2 = chi2(set);
    ctx.log(`fit(${set.map((k) => MOL[k].name).join(', ') || '—'})`, `Uyum: χ² ≈ ${tr(x2, 1)}.`, x2 < 1.6 ? 'ok' : 'warn');
    const missing = TRUTH.filter((k) => !set.includes(k));
    const extra = set.filter((k) => !TRUTH.includes(k));
    if (missing.includes('co2')) ctx.log('ipucu', '4,3 µm’deki büyük tümsek açıklanamıyor: bu, karbondioksitin parmak izi. CO₂’yi aç.', 'warn');
    if (extra.includes('ch4')) ctx.log('ipucu', 'Model 3,3 µm’de bir metan tümseği bekliyor ama veride yok. CH₄’ü kapat.', 'warn');
    if (missing.includes('so2') && !missing.includes('co2')) ctx.log('ipucu', '4,05 µm civarında küçük bir fazlalık kaldı: kükürt dioksit (SO₂) olabilir mi?', 'warn');
    if (missing.includes('h2o')) ctx.log('ipucu', '1,4 · 1,9 · 2,7 µm’deki tümsekler su buharının izi. H₂O’yu aç.', 'warn');
    if (!missing.length && !extra.length) {
      st.mon.chip('BULUNDU', 'ok');
      ctx.log('atmosfer = H₂O + CO₂ + SO₂', 'Tıpkı 2022’deki gerçek sonuç gibi: su buharı, karbondioksit ve fotokimyayla oluşan kükürt dioksit.', 'done');
    } else {
      ctx.log('done', 'Molekülleri değiştir ve ▶ ile tekrar dene; χ² 1’e yaklaşınca doğru atmosferi bulmuş olursun.', 'done');
    }
    return true;
  },
};
