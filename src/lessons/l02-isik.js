// Ders 2 — Işığı topla: ayna alanı × süre → ne kadar sönük cisim görünür?
import * as THREE from 'three';
import { rng, clamp, tr, sources } from './util.js';

const WEBB_D = 6.5;
const WEBB_AREA = 25; // m² (NASA)
const areaOf = (D) => WEBB_AREA * (D / WEBB_D) ** 2; // Webb biçiminde ölçeklenmiş ayna
// Sınır parlaklık (kadir): akı sınırı ∝ 1/√(alan·süre) → m_lim = m0 + 1,25·log10(A·t)
const M0 = 23.06; // Webb, 10 saat → ≈ 30,5 kadir olacak şekilde ayarlı (eğitim amaçlı yaklaşık)
const mLim = (A, t) => M0 + 1.25 * Math.log10(Math.max(1e-6, A * t));

const SURE = [
  [600, '10 dakika'],
  [3600, '1 saat'],
  [36000, '10 saat'],
];

export default {
  id: 'isik',
  title: 'Işığı topla',
  view: { theta: 0.42, phi: 1.22, zoom: 1.55, target: [0, 4.6, 2], labels: 'tags', only: ['primary', 'secondary'], focus: 'primary' },
  thumb: { theta: 0.3, phi: 1.2, zoom: 2.2, target: [0, 6, 0] },

  tabs: {
    overview: {
      title: 'Teleskop bir ışık kovasıdır',
      text: 'Uzak bir galaksiden gelen ışık o kadar zayıftır ki aynanın her metrekaresine saniyede yalnızca birkaç {{dalgaboyu|ışık}} parçacığı (foton) düşer. Ayna büyüdükçe aynı sürede daha çok foton toplanır ve daha sönük cisimler görünür hâle gelir. Yağmurda kova tutmak gibi: geniş kova daha çabuk dolar.',
      bullets: [
        ['mirror', 'Toplanan ışık ayna **alanı** ile, yani çapın karesiyle artar'],
        ['clock', 'Uzun {{pozlama|pozlama}} da aynı işi görür: süre 4 katına çıkınca sinyal/gürültü 2 katına çıkar'],
        ['eye', 'Webb’in ~25 m²’lik toplama alanı, Hubble’ın ~4,5 m²’sinin yaklaşık 5,6 katı'],
      ],
      more: 'Webb’in aynası neden tek parça değil? 6,5 m’lik tek bir ayna hem roketin burnuna sığmaz hem de çok ağır olurdu. Çözüm, katlanabilen 18 parça ve çok hafif {{berilyum|berilyum}}: Webb’in aynası, birim alan başına Hubble’ınkinin onda biri kadar kütleye sahip.<br><br>Altın neden? Altın {{kizilotesi|kızılötesi}} ışığı neredeyse tamamen yansıtır. Kaplama yalnızca 100 nm kalınlığında; tüm aynada toplam 48,25 g altın var, bir golf topu kadar.',
    },
    parts: {
      rows: [
        ['primary', 'Ön yüz', 'Işığı toplar ve ikincil aynaya yollar'],
        ['secondary', 'Kolların ucunda', 'Işığı ana aynanın ortasındaki delikten geri yollar'],
        ['Arka optik (AOS)', 'Ana aynanın ortasındaki çıkıntı', 'Saçılan ışığı keser, ışığı bilim aletlerine yönlendirir'],
        ['Arka destek yapısı', 'Aynaların arkasında', '2 400 kg’dan fazla yükü taşır, şeklini 32 nm içinde korur'],
      ],
      more: 'Webb bir **üç aynalı anastigmat** tasarımıdır: ana ayna ve ikincil aynadan sonra ışık, arka optikteki üçüncül aynaya ve ince yönlendirme aynasına gider. Bu düzen geniş bir görüş alanında keskin görüntü sağlar.',
    },
    how: {
      intro: 'Betik bir “derin alana” bakar: neredeyse hiç yıldız olmayan, ama arkasında binlerce sönük galaksi bulunan karanlık bir gökyüzü parçasına.',
      steps: [
        '<code>mirror.diameter</code> aynanın çapıdır. Alan çapın karesiyle büyür: çap 2 katına çıkarsa 4 kat ışık toplanır.',
        '<code>expose(süre)</code> ışık toplama süresidir. Her pikselde biriken foton sayısı <b>alan × süre</b> ile orantılıdır.',
        'Bir galaksinin “görünmesi” için sinyalinin {{gurultu|gürültü}}den belirgin biçimde büyük olması gerekir. Görülebilen en sönük parlaklık √(alan × süre) ile iyileşir.',
        'Çapı Hubble’ın 2,4 m’sine indir, ▶’e bas ve kaç galaksi göründüğüne bak. Sonra 6,5 m’ye çık ve süreyi değiştir.',
      ],
      more: 'Gökbilimciler parlaklığı **kadir** ile ölçer. Ölçek terstir: büyük sayı daha sönük demektir. 5 kadir fark, tam 100 kat parlaklık farkıdır. Buradaki sınır kadir değerleri eğitim amaçlı yaklaşık hesaplardır; gerçek değerler filtreye, dalga boyuna ve arka plan parlaklığına göre değişir.',
    },
    specs: {
      rows: [
        ['Ana ayna çapı', '6,5 m'],
        ['Toplama alanı', '25 m²'],
        ['Parça sayısı', '18 altıgen'],
        ['Parça boyu', '1,32 m (kenardan kenara)'],
        ['Parça kütlesi', '≈ 20 kg (berilyum)'],
        ['Ana ayna kütlesi', '705 kg'],
        ['Altın kaplama', '100 nm · toplam 48,25 g'],
        ['İkincil ayna', '0,74 m'],
        ['Odak uzaklığı', '131,4 m'],
        ['Çözünürlük', '≈ 0,1″'],
        ['Hubble ana aynası', '2,4 m · ≈ 4,5 m²'],
      ],
      sources: [sources.factSheet, sources.mirrors, ['NASA: Hubble–Webb ayna karşılaştırması', 'https://science.nasa.gov/asset/webb/hubble-webb-mirror-comparison/']],
    },
  },

  params: {
    cap: { type: 'range', label: 'çap', min: 1, max: 6.5, step: 0.1, value: 6.5, fmt: (v) => `${tr(v, 1)} m` },
    sure: { type: 'select', label: 'süre', value: 3600, options: SURE },
  },
  code: [
    ['mirror.diameter = ', { p: 'cap' }, ';  // Hubble: 2,4 m'],
    ['const süre = ', { p: 'sure' }, ';'],
    'point("derin_alan");',
    'const görüntü = expose(süre);',
    'count(görüntü);   // kaç galaksi göründü?',
  ],

  setup(env, params) {
    const { model, monitor } = env;
    const mon = monitor.open({ title: 'GÖRÜNTÜ', sub: '· NIRCam · DERİN ALAN', size: 'sm', aspect: 16 / 10, chip: 'BEKLEMEDE' });
    const field = makeField();
    const photons = makePhotons();
    model.mirror.add(photons.points);
    env.onDispose(() => {
      model.mirror.remove(photons.points);
      photons.points.geometry.dispose();
      photons.points.material.dispose();
    });

    const st = {
      exposure: 1, // 0–1 arası pozlama ilerlemesi
      apply() {
        const D = params.cap.value;
        model.setMirrorScale(D / WEBB_D);
        photons.setActive((D / WEBB_D) ** 2, D / WEBB_D);
        st.draw();
      },
      draw() {
        const D = params.cap.value;
        const A = areaOf(D);
        const t = params.sure.value * Math.max(0.0005, st.exposure);
        const lim = mLim(A, t);
        const n = field.draw(mon.ctx, mon.w, mon.h, lim);
        mon.setFoot(`Görünen: <b>${n}</b> galaksi · sınır <b>${tr(lim, 1)}</b> kadir · alan <b>${tr(A, 1)} m²</b>`);
        return { n, lim, A };
      },
      live() {
        st.exposure = 1;
        mon.chip('ÖNİZLEME');
        st.apply();
      },
      onStop() {
        st.exposure = 1;
        st.draw();
      },
      mon,
    };
    env.loop((dt) => photons.update(dt));
    st.apply();
    return st;
  },

  async run(ctx, st) {
    const p = ctx.params;
    const D = p.cap;
    const A = areaOf(D);
    const pct = Math.round((A / WEBB_AREA) * 100);
    ctx.line(1);
    ctx.log(`mirror.diameter = ${tr(D, 1)} m`, `Toplama alanı ≈ ${tr(A, 1)} m² (Webb’in %${pct}’i). ${D <= 2.5 ? 'Hubble boyutunda bir ayna (Hubble’ın gerçek dairesel aynası ≈ 4,5 m² toplar).' : ''}`);
    await ctx.wait(700);
    ctx.line(2);
    ctx.log(`süre = ${tr(p.sure)} s`, `Pozlama süresi: ${SURE.find(([v]) => v === p.sure)[1]}.`);
    await ctx.wait(500);
    ctx.line(3);
    ctx.log('point("derin_alan")', 'Neredeyse hiç yıldız olmayan karanlık bir gökyüzü parçasına dönülüyor.');
    await ctx.wait(800);

    ctx.line(4);
    st.mon.chip('POZLAMA', 'live');
    ctx.log('expose()', 'Deklanşör açık: fotonlar dedektörde birikiyor…');
    const marks = [0.25, 0.5, 1];
    let mi = 0;
    await ctx.tween(4500, (k) => {
      st.exposure = Math.max(0.002, k * k);
      const r = st.draw();
      if (mi < marks.length && k >= marks[mi]) {
        const snr = 5 * 10 ** (0.4 * (r.lim - 28));
        ctx.log(`%${Math.round(marks[mi] * 100)}`, `28 kadirlik sönük bir galaksi için sinyal/gürültü ≈ ${tr(snr, 1)} ${snr >= 5 ? '(görünür ✓)' : '(henüz gürültüde)'}`);
        mi++;
      }
    }, (t) => t);
    st.exposure = 1;
    const r = st.draw();
    st.mon.chip('TAMAM', 'ok');

    ctx.line(5);
    ctx.log(`count() → ${r.n}`, `${r.n} galaksi seçilebildi; en sönükleri yaklaşık ${tr(r.lim, 1)} kadir.`, 'ok');
    if (D < WEBB_D - 0.05) {
      const webbN = countVisible(mLim(WEBB_AREA, p.sure));
      ctx.log('compare("Webb")', `Aynı sürede 6,5 m’lik Webb ≈ ${webbN} galaksi görürdü.`, 'warn');
    }
    ctx.log('done', 'Sonuç: büyük ayna + uzun pozlama = daha derin bakış. Çapı ve süreyi değiştirip tekrar dene.', 'done');
    return true;
  },
};

// ---------------- Derin alan (yöntemsel) ----------------
const FIELD = (() => {
  const r = rng(2209);
  const gal = [];
  const m1 = 20;
  const m2 = 31;
  const a = 10 ** (0.2 * m1);
  const b = 10 ** (0.2 * m2);
  for (let i = 0; i < 560; i++) {
    const m = Math.log10(r() * (b - a) + a) / 0.2; // sönük olanlar daha çok
    const bright = m < 24;
    gal.push({
      x: r(),
      y: r(),
      m,
      size: clamp(11 - (m - 20) * 0.7, 2.2, 11) * (0.75 + r() * 0.6),
      e: 0.35 + r() * 0.65,
      ang: r() * Math.PI,
      hue: m > 28 ? 12 + r() * 18 : m > 25 ? 30 + r() * 20 : 40 + r() * 20,
      sat: m > 27 ? 85 : 45,
      spiral: bright && r() > 0.4,
    });
  }
  const stars = Array.from({ length: 4 }, () => ({ x: r(), y: r(), m: 17 + r() * 3 }));
  return { gal, stars };
})();

function countVisible(lim) {
  return FIELD.gal.filter((g) => g.m < lim - 0.25).length;
}

function makeField() {
  // gürültü dokusu (bir kez)
  const noise = document.createElement('canvas');
  noise.width = 320;
  noise.height = 200;
  const nx = noise.getContext('2d');
  const img = nx.createImageData(320, 200);
  const r = rng(77);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(r() * r() * 170);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  nx.putImageData(img, 0, 0);

  return {
    draw(ctx, w, h, lim) {
      ctx.fillStyle = '#03050a';
      ctx.fillRect(0, 0, w, h);
      let n = 0;
      for (const g of FIELD.gal) {
        const vis = clamp((lim - g.m) / 0.9, 0, 1);
        if (vis <= 0) continue;
        if (g.m < lim - 0.25) n++;
        const bright = clamp(0.55 + (lim - g.m) * 0.1, 0.55, 1) * vis;
        ctx.save();
        ctx.translate(g.x * w, g.y * h);
        ctx.rotate(g.ang);
        ctx.scale(1, g.e);
        const s = g.size;
        const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
        grd.addColorStop(0, `hsla(${g.hue}, ${g.sat}%, 88%, ${bright})`);
        grd.addColorStop(0.35, `hsla(${g.hue}, ${g.sat}%, 62%, ${bright * 0.6})`);
        grd.addColorStop(1, `hsla(${g.hue}, ${g.sat}%, 40%, 0)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(0, 0, s, 0, Math.PI * 2);
        ctx.fill();
        if (g.spiral) {
          ctx.strokeStyle = `hsla(${g.hue + 160}, 60%, 75%, ${bright * 0.35})`;
          ctx.lineWidth = 1.2;
          for (const k of [0, Math.PI]) {
            ctx.beginPath();
            for (let t = 0; t < 2.6; t += 0.2) {
              const rr = s * 0.25 + t * s * 0.32;
              ctx.lineTo(Math.cos(t + k) * rr, Math.sin(t + k) * rr);
            }
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      // ön plan yıldızları (Webb’in 8 kollu ışınımı)
      for (const st of FIELD.stars) {
        const x = st.x * w;
        const y = st.y * h;
        const k = clamp((lim - st.m) / 6, 0.4, 1);
        ctx.strokeStyle = `rgba(255,250,235,${0.55 * k})`;
        ctx.lineWidth = 1;
        for (const [ang, len] of [[Math.PI / 2, 26], [Math.PI / 6, 22], [(5 * Math.PI) / 6, 22], [0, 10]]) {
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(ang) * len * k, y - Math.sin(ang) * len * k);
          ctx.lineTo(x + Math.cos(ang) * len * k, y + Math.sin(ang) * len * k);
          ctx.stroke();
        }
        const g2 = ctx.createRadialGradient(x, y, 0, x, y, 5);
        g2.addColorStop(0, 'rgba(255,255,255,1)');
        g2.addColorStop(1, 'rgba(255,240,210,0)');
        ctx.fillStyle = g2;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      // gürültü: sınır düştükçe (kısa pozlama, küçük ayna) daha baskın
      const na = clamp(0.3 - (lim - 26) * 0.05, 0.06, 0.35);
      ctx.globalAlpha = na;
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(noise, Math.floor(Math.random() * 40) - 40, Math.floor(Math.random() * 20) - 20, w + 80, h + 40);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      return n;
    },
  };
}

// ---------------- Foton yağmuru (aynanın önünde) ----------------
function makePhotons() {
  const N = 420;
  const pos = new Float32Array(N * 3);
  const data = [];
  const r = rng(5);
  const SEC = new THREE.Vector3(0, 0, 7.3);
  for (let i = 0; i < N; i++) {
    const p = { phase: 0, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, speed: 7 + r() * 4, seed: r() };
    data.push(p);
  }
  let active = N;
  let scale = 1;
  const spawn = (p, fresh) => {
    // aynanın kabaca altıgen alanında rastgele bir nokta
    let x;
    let y;
    do {
      x = (r() * 2 - 1) * 3.1;
      y = (r() * 2 - 1) * 3.2;
    } while (Math.abs(x) * 0.6 + Math.abs(y) * 0.95 > 3.3 || Math.hypot(x, y) < 0.6);
    p.x = x * scale;
    p.y = y * scale;
    p.z = fresh ? 1 + r() * 16 : 15 + r() * 3;
    p.phase = 0;
  };
  data.forEach((p) => spawn(p, true));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0xffe3a0, size: 3.2, sizeAttenuation: false, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 5;
  return {
    points,
    setActive(fracArea, s) {
      active = Math.max(12, Math.round(N * fracArea));
      scale = s;
      data.forEach((p) => spawn(p, true));
      geo.setDrawRange(0, active);
    },
    update(dt) {
      for (let i = 0; i < active; i++) {
        const p = data[i];
        const v = p.speed * dt;
        if (p.phase === 0) {
          p.z -= v;
          const sag = (p.x * p.x + p.y * p.y) / 32 + 0.15;
          if (p.z <= sag) {
            p.phase = 1;
            p.tx = SEC.x * scale;
            p.ty = SEC.y * scale;
            p.tz = SEC.z * scale;
          }
        } else {
          const dx = p.tx - p.x;
          const dy = p.ty - p.y;
          const dz = p.tz - p.z;
          const d = Math.hypot(dx, dy, dz);
          if (d < v * 1.2) {
            if (p.phase === 1) {
              p.phase = 2; // ikincilden geri, ortadaki deliğe
              p.tx = 0;
              p.ty = 0;
              p.tz = 0.3;
            } else spawn(p, false);
          } else {
            p.x += (dx / d) * v * 1.4;
            p.y += (dy / d) * v * 1.4;
            p.z += (dz / d) * v * 1.4;
          }
        }
        pos[i * 3] = p.x;
        pos[i * 3 + 1] = p.y;
        pos[i * 3 + 2] = p.z;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
