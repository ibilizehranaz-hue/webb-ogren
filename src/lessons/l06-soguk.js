// Ders 6 — Soğuk kal: 5 katlı kalkan, soğuma ve MIRI’nin 7 K kriyosoğutucusu.
import * as THREE from 'three';
import { clamp, lerp, tr, sources, rng } from './util.js';
import { loadImage } from '../ui/monitor.js';
import { glowTexture } from './l04-kilit.js';

const IMG = '/img/weic2207a.jpg'; // sol NIRCam, sağ MIRI
const CREDIT = 'NASA, ESA, CSA, STScI, Webb ERO Production Team';
// Katman sayısına göre soğuk taraf sıcaklığı (eğitim amaçlı yaklaşık; gerçek tasarım 5 katman)
const COLD = [230, 140, 90, 60, 40];
const HOT = 383; // K, 1. katmanın en yüksek sıcaklığı (NASA)
const K2C = (k) => Math.round(k - 273.15);

function heatColor(T) {
  // 40 K (koyu mavi) → 383 K (kırmızı-turuncu)
  const stops = [
    [30, [0.12, 0.25, 0.75]],
    [70, [0.3, 0.45, 1.0]],
    [130, [0.62, 0.52, 0.95]],
    [220, [0.95, 0.62, 0.35]],
    [300, [1.0, 0.45, 0.18]],
    [390, [1.0, 0.25, 0.1]],
  ];
  for (let i = 1; i < stops.length; i++) {
    if (T <= stops[i][0]) {
      const [t0, c0] = stops[i - 1];
      const [t1, c1] = stops[i];
      const k = clamp((T - t0) / (t1 - t0), 0, 1);
      return new THREE.Color(lerp(c0[0], c1[0], k), lerp(c0[1], c1[1], k), lerp(c0[2], c1[2], k));
    }
  }
  return new THREE.Color(1, 0.25, 0.1);
}

export default {
  id: 'soguk',
  title: 'Soğuk kal',
  view: { theta: 1.32, phi: 1.42, zoom: 1.15, target: [0, 1.8, 0], labels: 'tags', only: ['sunshield', 'isim'] },
  thumb: { theta: 1.3, phi: 1.35, zoom: 1.45, target: [0, 1.5, 0], spread: 2.6, layerColors: ['#ff4a1c', '#f58a3c', '#b49be8', '#5b77f0', '#2a4bc0'] },

  tabs: {
    overview: {
      title: 'Kızılötesi teleskop neden soğuk olmalı?',
      text: 'Her sıcak cisim {{kizilotesi|kızılötesi}} ışık yayar; insan vücudu bile. Webb oda sıcaklığında olsaydı kendi ısısıyla parlardı ve evrenin derinliklerinden gelen sönük ışık bu parıltıda kaybolurdu. Bu yüzden ayna ve aletler −233 °C civarında tutulur; orta kızılötesine bakan MIRI ise 7 K’ye (−266 °C) kadar soğutulur.',
      bullets: [
        ['shield', '5 katlı kalkan: Güneş’e bakan taraf ~+85 °C, teleskop tarafı ~−233 °C'],
        ['layers', 'Her katman ısının bir kısmını yansıtır; aralardaki boşluklar ısıyı yanlardan uzaya atar'],
        ['thermo', 'MIRI için kalkan yetmez: helyumla çalışan bir {{kriyo|kriyosoğutucu}} onu 7 K’ye indirir'],
      ],
      more: 'Kalkan neden 5 katman? Mühendisler 2 ile 7 katman arası tasarımları modelledi; 5 katman ağırlık, karmaşıklık ve soğutma arasında en iyi denge oldu. Katmanlar merkezde birkaç santim, kenarlarda yaklaşık 25 cm aralıklıdır; ısı bu açık kenarlardan uzaya kaçar.<br><br>Alttaki iki katmanın Güneş’e bakan yüzü, silisyum kaplama yüzünden leylak/pembe renktedir. Bu kaplama Güneş ışığını ve ısısını geri yansıtmaya yardım eder.',
    },
    parts: {
      head: ['YER', 'SICAKLIK', 'AÇIKLAMA'],
      rows: [
        ['1. katman (Güneş tarafı)', 'en çok 383 K (+110 °C)', 'En kalın katman (0,05 mm), leylak renkli'],
        ['5. katman (teleskop tarafı)', 'en az 36 K (−237 °C)', 'En soğuk katman'],
        ['Ayna ve teleskop', '< 50 K', 'Kendi ısısıyla parlamaması için'],
        ['NIRCam · NIRSpec · FGS/NIRISS', '≈ 39 K (−234 °C)', 'Kalkan sayesinde pasif soğuma'],
        ['MIRI', '7 K (−266 °C)', 'Helyum kriyosoğutucu ile'],
      ],
    },
    how: {
      intro: 'Sahnede kalkan katmanları ayrık gösterildi ve sıcaklıklarına göre renklendi: kırmızı sıcak, mavi soğuk. GÖRÜNTÜ penceresi MIRI’nin Güney Halka Bulutsusu’na bakışını gösteriyor.',
      steps: [
        '<code>sunshield.layers</code> katman sayısıdır. Her ek katman, alttakinden gelen ısının bir kısmını geri yansıtır; soğuk taraf giderek soğur.',
        '<code>cooldown()</code> fırlatmadan sonraki ~105 günü canlandırır. Gerçekte teleskop haftalar içinde soğudu; MIRI Nisan 2022’de 7 K’nin altına indi.',
        '<code>kriyo</code> kapalıyken MIRI ~39 K’de kalır; dedektörleri kendi ısıl gürültüsünde boğulur.',
        'Katman sayısını 2’ye indirip ▶’e bas: teleskop parlar, görüntü sislenir. Sonra 5 katman ve kriyo açıkken tekrar dene.',
      ],
      more: 'Buradaki katman–sıcaklık eşleşmesi eğitim amaçlı yaklaşık bir modeldir; gerçek kalkan yalnızca 5 katmanla tasarlandı ve test edildi. Sıcaklık farkı kalkan boyunca yaklaşık 300 °C’dir.',
    },
    specs: {
      rows: [
        ['Kalkan boyutu', '21,2 × 14,2 m'],
        ['Katman', '5 · Kapton + alüminyum'],
        ['Katman kalınlığı', '0,05 mm (1.) · 0,025 mm (2–5.)'],
        ['Sıcak taraf', '≈ +85 °C'],
        ['Soğuk taraf', '≈ −233 °C'],
        ['Teleskop çalışma sıcaklığı', '< 50 K'],
        ['MIRI', '7 K · helyum kriyosoğutucu'],
        ['Makara / kablo', '≈ 400 / ≈ 90'],
      ],
      note: 'Görsel: NASA, ESA, CSA, STScI, Webb ERO Production Team. CC BY 4.0.',
      sources: [sources.sunshield, sources.factSheet],
    },
  },

  params: {
    katman: { type: 'range', label: 'katman', min: 1, max: 5, step: 1, value: 5, fmt: (v) => `${v}` },
    kriyo: { type: 'toggle', value: true, on: 'açık', off: 'kapalı' },
  },
  code: [
    ['sunshield.layers = ', { p: 'katman' }, ';  // katman sayısı'],
    ['const kriyo = ', { p: 'kriyo' }, ';  // MIRI helyum soğutucusu'],
    'cooldown(105);              // fırlatmadan sonraki günler',
    'miri.image("Güney Halka");  // orta kızılötesi',
  ],

  setup(env, params) {
    const { model, props, monitor } = env;
    model.setSpread(2.6);
    const mon = monitor.open({ title: 'GÖRÜNTÜ', sub: '· MIRI · GÜNEY HALKA', size: 'sm', aspect: 4 / 3, width: 400, chip: 'SOĞUK', credit: CREDIT });

    // Güneş (aşağıda) ve ışınlar
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('#ffd27a'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sun.position.set(0, -11, 0);
    sun.scale.set(6, 6, 1);
    props.add(sun);
    const rayMat = new THREE.LineBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.35 });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -10, 0), new THREE.Vector3(Math.cos(a) * 5.5, -0.2, Math.sin(a) * 8)]);
      props.add(new THREE.Line(g, rayMat));
    }

    let img = null;
    const r = rng(9);
    const noise = document.createElement('canvas');
    noise.width = 160;
    noise.height = 120;
    const nx = noise.getContext('2d');
    const nd = nx.createImageData(160, 120);
    for (let i = 0; i < nd.data.length; i += 4) {
      const v = r();
      nd.data[i] = 255 * v;
      nd.data[i + 1] = 120 * v * v;
      nd.data[i + 2] = 40 * v;
      nd.data[i + 3] = 255;
    }
    nx.putImageData(nd, 0, 0);

    const st = {
      mon,
      Ttel: COLD[4],
      Tmiri: 7,
      layerT: [],
      // Katman sıcaklıkları: 1. katman sıcak → son katman soğuk (geometrik)
      computeLayers(n, Tcold) {
        const out = [];
        for (let i = 0; i < 5; i++) {
          if (i >= n) out.push(null);
          else out.push(n === 1 ? HOT : HOT * (Tcold / HOT) ** (i / (n - 1)));
        }
        return out;
      },
      apply() {
        const n = params.katman.value;
        model.shield.layers.forEach((l, i) => l.meshes.forEach((m) => (m.visible = i < n)));
        const temps = st.layerT;
        model.setLayerColors(temps.map((T, i) => (T == null ? model.shield.layers[i].base : heatColor(T))));
        const glow = clamp((st.Ttel - 45) / 160, 0, 1);
        model.setTint({ parts: ['primary', 'secondary', 'struts', 'isim'], color: 0xff5a1a, k: glow * 0.55 });
        st.draw();
        st.foot();
      },
      preview() {
        const n = params.katman.value;
        st.Ttel = COLD[n - 1];
        st.Tmiri = params.kriyo.value ? 7 : Math.max(39, st.Ttel);
        st.layerT = st.computeLayers(n, st.Ttel);
        st.apply();
      },
      draw() {
        const c = mon.ctx;
        const W = mon.w;
        const H = mon.h;
        c.fillStyle = '#020308';
        c.fillRect(0, 0, W, H);
        const tel = clamp((st.Ttel - 45) / 160, 0, 1); // teleskobun kendi parıltısı
        const det = clamp((st.Tmiri - 7) / 26, 0, 1); // dedektör ısıl gürültüsü
        const fog = Math.max(tel, det * 0.9);
        if (img) {
          c.globalAlpha = 1 - fog * 0.85;
          const pw = 638;
          const ph = img.height;
          const s = Math.max(W / pw, H / ph);
          c.drawImage(img, 642, 0, pw, ph, (W - pw * s) / 2, (H - ph * s) / 2, pw * s, ph * s);
          c.globalAlpha = 1;
        }
        if (fog > 0.01) {
          c.globalAlpha = fog * 0.9;
          c.globalCompositeOperation = 'screen';
          c.drawImage(noise, Math.random() * -40, Math.random() * -30, W + 40, H + 30);
          c.globalCompositeOperation = 'source-over';
          const g = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.7);
          g.addColorStop(0, `rgba(255,110,40,${0.5 * tel})`);
          g.addColorStop(1, `rgba(120,30,10,${0.6 * tel})`);
          c.fillStyle = g;
          c.fillRect(0, 0, W, H);
          c.globalAlpha = 1;
        }
        // termometre şeridi
        const bx = 14;
        const by = 30;
        const bh = H - 60;
        c.fillStyle = 'rgba(5,8,15,.7)';
        c.fillRect(bx - 6, by - 20, 92, bh + 34);
        c.font = '500 11px "DM Mono", monospace';
        c.fillStyle = '#a9b4be';
        c.fillText('SICAKLIK', bx, by - 6);
        const ys = (T) => by + bh - (Math.log10(T) - Math.log10(5)) / (Math.log10(400) - Math.log10(5)) * bh;
        const grd = c.createLinearGradient(0, ys(400), 0, ys(5));
        grd.addColorStop(0, '#ff3b1a');
        grd.addColorStop(0.5, '#b49be8');
        grd.addColorStop(1, '#2a4bc0');
        c.fillStyle = grd;
        c.fillRect(bx, by, 8, bh);
        const mark = (T, label, col) => {
          const y = ys(T);
          c.fillStyle = col;
          c.fillRect(bx - 2, y - 1, 14, 2);
          c.fillText(`${label} ${Math.round(T)}K`, bx + 16, y + 4);
        };
        mark(st.Ttel, 'Tel', '#e3b23c');
        mark(st.Tmiri, 'MIRI', '#4cc3f0');
        c.fillStyle = 'rgba(232,232,228,.75)';
        c.fillText(fog > 0.35 ? 'SİSLİ: TELESKOP/DEDEKTÖR SICAK' : 'NET GÖRÜNTÜ', W - 250, 20);
      },
      foot() {
        mon.setFoot(`Teleskop <b>${Math.round(st.Ttel)} K</b> (${K2C(st.Ttel)} °C) · MIRI <b>${Math.round(st.Tmiri)} K</b> (${K2C(st.Tmiri)} °C) · katman <b>${params.katman.value}</b>`);
      },
      live() {
        st.preview();
      },
      onStop() {
        st.preview();
      },
    };
    loadImage(IMG).then((im) => {
      img = im;
      st.draw();
    });
    env.loop(() => {
      if (st.Ttel > 50 || st.Tmiri > 8) st.draw(); // sis kıpırdasın
    });
    env.onDispose(() => model.setSpread(1));
    st.preview();
    return st;
  },

  async run(ctx, st) {
    const n = ctx.params.katman;
    const kriyo = ctx.params.kriyo;
    const Tfinal = COLD[n - 1];
    const Tmiri = kriyo ? 7 : Math.max(39, Tfinal);
    ctx.line(1);
    ctx.clock('GÜN 0');
    ctx.log(`sunshield.layers = ${n}`, n === 5 ? 'Gerçek Webb tasarımı: 5 katman.' : `${n} katmanla soğuk taraf ancak ~${Tfinal} K’ye inebilir (yaklaşık model).`, n === 5 ? 'info' : 'warn');
    ctx.line(2);
    ctx.log(`kriyo = ${kriyo ? 'açık' : 'kapalı'}`, kriyo ? 'MIRI’nin helyum kriyosoğutucusu hazır.' : 'Kriyosoğutucu kapalı: MIRI kalkanın sağladığı sıcaklıkta kalacak.', kriyo ? 'info' : 'warn');
    await ctx.wait(600);

    ctx.line(3);
    st.mon.chip('SOĞUMA', 'live');
    const T0 = 290;
    const marks = [
      [0.02, 'Fırlatma: teleskop oda sıcaklığına yakın (~290 K).'],
      [0.1, 'Kalkan gerildi (Gün 10): soğuk taraf gölgede kaldı, ısı uzaya ışınımla gidiyor.'],
      [0.3, 'Ayna ve aletler hızla soğuyor.'],
      [0.6, 'Yakın kızılötesi aletler çalışma sıcaklığına yaklaştı.'],
    ];
    let mi = 0;
    await ctx.tween(6500, (k) => {
      const day = Math.round(105 * k);
      ctx.clock(`GÜN ${day}`);
      const cool = 1 - Math.exp(-k * 6);
      st.Ttel = lerp(T0, Tfinal, cool);
      // MIRI: önce teleskopla soğur, Gün ~70’ten sonra kriyosoğutucu
      const passive = Math.max(st.Ttel, Math.max(39, Tfinal));
      st.Tmiri = kriyo && k > 0.66 ? lerp(passive, Tmiri, (k - 0.66) / 0.34) : passive;
      st.layerT = st.computeLayers(n, st.Ttel).map((T, i) => (T == null ? null : lerp(T0, T, cool)));
      if (n === 1) st.layerT[0] = lerp(T0, HOT, cool);
      st.apply();
      if (mi < marks.length && k >= marks[mi][0]) {
        ctx.log(`T_tel ≈ ${Math.round(st.Ttel)} K`, marks[mi][1]);
        mi++;
      }
      if (mi === marks.length && kriyo && k > 0.66) {
        ctx.log('cryocooler.on()', 'MIRI kriyosoğutucusu devrede: helyum gazı MIRI’yi kalkanın sağlayamayacağı sıcaklığa indiriyor.');
        mi++;
      }
    }, (x) => x);
    st.Ttel = Tfinal;
    st.Tmiri = Tmiri;
    st.layerT = st.computeLayers(n, Tfinal);
    st.apply();
    ctx.log(`T_tel = ${Tfinal} K · T_MIRI = ${Tmiri} K`, kriyo ? 'Nisan 2022: MIRI 7 K’nin altına indi ✓' : 'MIRI ~39 K’de kaldı.', kriyo ? 'ok' : 'warn');

    ctx.line(4);
    if (Tfinal > 60) {
      st.mon.chip('SİSLİ', 'live');
      ctx.log('miri.image()', 'Teleskop kendi ısısıyla parlıyor: orta kızılötesi görüntü sisin içinde kayboldu. 5 katmanla tekrar dene.', 'warn');
    } else if (!kriyo) {
      st.mon.chip('GÜRÜLTÜLÜ', 'live');
      ctx.log('miri.image()', 'MIRI dedektörleri ısıl gürültüde boğuluyor. Kriyoyu açıp tekrar dene.', 'warn');
    } else {
      st.mon.chip('NET', 'ok');
      ctx.log('miri.image()', 'Güney Halka Bulutsusu, orta kızılötesinde: ölmekte olan bir yıldızın saçtığı toz ve gaz kabukları.', 'ok');
    }
    ctx.log('done', 'Kızılötesi gökbilimin kuralı: önce soğu, sonra bak.', 'done');
    return true;
  },
};
