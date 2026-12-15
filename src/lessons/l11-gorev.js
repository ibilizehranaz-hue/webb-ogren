// Ders 11 — Görev: baştan sona bir gözlem. Önceki derslerin hepsi tek akışta.
import { clamp, lerp, tr, rng, gauss, sources } from './util.js';
import { loadImage } from '../ui/monitor.js';

const DEG = Math.PI / 180;
const TARGETS = {
  karina: { name: 'Kozmik Uçurumlar', obj: 'NGC 3324 · Karina Bulutsusu', img: '/img/weic2205a.jpg', crop: [0, 0, 1280, 741], e: 112, az: 35, dist: '≈ 7 600 ışık yılı', credit: 'NASA, ESA, CSA, STScI', what: 'Genç, sıcak yıldızların rüzgârlarının oyduğu dev bir gaz boşluğunun kenarı; içinde doğmakta olan yıldızlar.' },
  halka: { name: 'Güney Halka Bulutsusu', obj: 'NGC 3132', img: '/img/weic2207a.jpg', crop: [0, 0, 638, 594], e: 95, az: -55, dist: '≈ 2 500 ışık yılı', credit: 'NASA, ESA, CSA, STScI, Webb ERO Production Team', what: 'Ölmekte olan bir yıldızın binlerce yıldır dışarı saçtığı gaz ve toz kabukları.' },
  stephan: { name: 'Stephan Beşlisi', obj: 'Hickson Kompakt Grup 92', img: '/img/weic2208a.jpg', crop: [0, 180, 1280, 800], e: 88, az: 110, dist: '≈ 290 milyon ışık yılı', credit: 'NASA, ESA, CSA, STScI', what: 'Birbirini çekip şekillendiren galaksiler; çarpışmanın yarattığı şok dalgaları.' },
  smacs: { name: 'İlk Derin Alan', obj: 'SMACS 0723 gökada kümesi', img: '/img/weic2209a.jpg', crop: [0, 250, 1280, 800], e: 120, az: 170, dist: '≈ 4,6 milyar ışık yılı (küme)', credit: 'NASA, ESA, CSA, STScI', what: 'Kümenin kütleçekimi arkadaki galaksilerin ışığını büküp büyütüyor (kütleçekim merceği).' },
  sutunlar: { name: 'Yaratılış Sütunları', obj: 'Kartal Bulutsusu (M16)', img: '/img/weic2216d.jpg', crop: [1204, 0, 1196, 1159], e: 104, az: -20, dist: '≈ 6 500 ışık yılı', credit: 'NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (STScI)', what: 'Yeni yıldızların doğduğu soğuk gaz ve toz sütunları.' },
};
const SURE = [
  [1, '1 saat'],
  [4, '4 saat'],
  [12.5, '12,5 saat'],
];
const FILT = ['F090W', 'F200W', 'F444W'];

export default {
  id: 'gorev',
  title: 'Görev: bir gözlem yap',
  view: { theta: 0.7, phi: 1.12, zoom: 1.15, target: [0, 3, 0], labels: 'tags' },
  thumb: { theta: 0.7, phi: 1.1, zoom: 1.5, target: [0, 3, 0], attitude: -0.25 },

  tabs: {
    overview: {
      title: 'Baştan sona bir gözlem',
      text: 'Artık Webb’in bütün adımlarını biliyorsun. Bu son derste hepsi tek bir akışta: hedef seç, görüş bölgesinde mi bak, dön ve kılavuz yıldıza kilitlen, filtrelerle pozla, veriyi Dünya’ya indir, işle ve renklendir. Sonunda gerçek Webb görüntüsü ortaya çıkacak.',
      bullets: [
        ['target', 'Ders 4: görüş bölgesi, dönüş ve FGS ile kilitlenme'],
        ['filter', 'Ders 7–8: filtreler, rampa okuma ve kozmik ışın ayıklama'],
        ['signal', 'Ders 10: Ka-bant ile indirme, sonra STScI’de işleme'],
      ],
      more: 'Gerçek bir Webb gözlemi bir yıldan uzun önce başlar: Gökbilimciler bir öneri yazar, hakemler en iyilerini seçer ve planlamacılar her gözlemi hedefin görüş bölgesinde olduğu günlere yerleştirir. Gözlem otomatik yapılır; Webb komutları önceden yüklenmiş bir zaman çizelgesini izler. Veriler STScI’de (Baltimore) bir boru hattından geçer ve kısa süre sonra herkesin erişimine açılır.',
    },
    parts: {
      head: ['ADIM', 'DERS', 'NE OLUYOR'],
      rows: [
        ['check_sun_angle', '4', 'Hedef 85°–135° bandında mı?'],
        ['slew + fgs.track', '4', 'Dönüş, yıldız izleyici, kılavuz yıldız'],
        ['expose', '2 · 7 · 8', 'Işık toplama, filtreler, rampa'],
        ['downlink', '10', 'Ka-bant ile Derin Uzay Ağı’na'],
        ['process', '7', 'Kalibrasyon, birleştirme, renk'],
      ],
    },
    how: {
      intro: 'Beş gerçek Webb hedefinden birini seç. Uzun pozlama daha temiz bir görüntü verir.',
      steps: [
        '<code>hedef</code> ve <code>süre</code>’yi seç. İlk Derin Alan gerçekte 12,5 saatlik pozlamayla çekildi.',
        '▶’e bas: görev konsolu her adımı hangi derste öğrendiğinle birlikte anlatır.',
        'GÖRÜNTÜ penceresinde önce siyah-beyaz filtre görüntüleri, sonra işlenmiş renkli resim belirir.',
        'Farklı hedefleri ve süreleri dene. 1 saatlik pozlamayla 12,5 saatliği karşılaştır.',
      ],
      more: 'Bu derste gösterilen görüntüler yayınlanmış gerçek Webb görüntüleridir (CC BY 4.0). Pozlama süresine göre eklenen gürültü ve filtre katmanları eğitim amaçlı canlandırmadır.',
    },
    specs: {
      rows: [
        ['İlk Derin Alan pozlaması', '12,5 saat'],
        ['İlk görüntülerin yayını', '12 Temmuz 2022'],
        ['Veri işleme merkezi', 'STScI · Baltimore'],
        ['Görüntü lisansı', 'CC BY 4.0 (ESA/Webb)'],
      ],
      sources: [sources.factSheet, ['ESA/Webb görüntüleri', 'https://esawebb.org/images/']],
    },
  },

  params: {
    hedef: { type: 'select', label: 'hedef', value: 'karina', options: Object.entries(TARGETS).map(([k, t]) => [k, t.name]) },
    sure: { type: 'select', label: 'süre', value: 4, options: SURE },
  },
  code: [
    ['const hedef = ', { p: 'hedef' }, ';'],
    ['const süre = ', { p: 'sure' }, ';'],
    'check_sun_angle(hedef);           // Ders 4',
    'slew(hedef); fgs.track();         // Ders 4',
    'expose(["F090W","F200W","F444W"], süre);  // Ders 7–8',
    'downlink();                       // Ders 10',
    'process();                        // kalibre et, renklendir',
  ],

  setup(env, params) {
    const { model, monitor } = env;
    model.attitude.rotation.order = 'YXZ';
    env.onDispose(() => model.attitude.rotation.set(0, 0, 0));
    const mon = monitor.open({ title: 'GÖRÜNTÜ', sub: '· GÖREV', size: 'lg', aspect: 16 / 10, chip: 'HAZIR' });
    const W = mon.w;
    const H = mon.h;
    const N = W * H;
    const out = mon.ctx.createImageData(W, H);
    const r = rng(11);
    const noise = new Float32Array(N);
    for (let i = 0; i < N; i++) noise[i] = gauss(r) * 0.5 + 0.5 * (r() - 0.5);
    const cache = {};
    const st = {
      mon,
      chans: null,
      mode: 'idle', // idle | slew | filter | color
      filter: 0,
      reveal: 0,
      sigma: 0.3,
      color: 0,
      bar: -1,
      text: '',
      streak: 0,
      async loadTarget(k) {
        const t = TARGETS[k];
        if (!cache[k]) {
          const im = await loadImage(t.img);
          const cv = document.createElement('canvas');
          cv.width = W;
          cv.height = H;
          const x = cv.getContext('2d', { willReadFrequently: true });
          const [sx, sy, sw, sh] = t.crop;
          const s = Math.max(W / sw, H / sh);
          const dw = sw * s;
          const dh = sh * s;
          x.drawImage(im, sx, sy, sw, sh, (W - dw) / 2, (H - dh) / 2, dw, dh);
          const d = x.getImageData(0, 0, W, H).data;
          const ch = [new Float32Array(N), new Float32Array(N), new Float32Array(N)];
          for (let i = 0; i < N; i++) {
            ch[0][i] = d[i * 4] / 255;
            ch[1][i] = d[i * 4 + 1] / 255;
            ch[2][i] = d[i * 4 + 2] / 255;
          }
          cache[k] = ch;
        }
        st.chans = cache[k];
      },
      draw() {
        const c = mon.ctx;
        if (st.mode === 'idle' || st.mode === 'slew' || !st.chans) {
          c.fillStyle = '#020308';
          c.fillRect(0, 0, W, H);
          const rr = rng(5);
          for (let i = 0; i < 90; i++) {
            const x = (rr() * W + st.streak * 900 * rr()) % W;
            const y = rr() * H;
            c.fillStyle = `rgba(220,230,255,${0.2 + rr() * 0.5})`;
            c.fillRect(x, y, 1.5 + st.streak * 26, 1.4);
          }
          if (st.mode === 'slew' && st.streak < 0.05) {
            c.strokeStyle = 'rgba(76,195,240,.9)';
            c.beginPath();
            c.moveTo(W / 2 - 22, H / 2);
            c.lineTo(W / 2 + 22, H / 2);
            c.moveTo(W / 2, H / 2 - 22);
            c.lineTo(W / 2, H / 2 + 22);
            c.stroke();
          }
        } else {
          const d = out.data;
          const R = st.chans[0];
          const G = st.chans[1];
          const B = st.chans[2];
          const sg = st.sigma;
          const rv = st.reveal;
          const col = st.color;
          const fch = [B, G, R][st.filter];
          const off = Math.floor(Math.random() * 1000);
          for (let i = 0; i < N; i++) {
            const n = noise[(i + off) % N] * sg;
            const gray = clamp(fch[i] * 1.25 * rv + n, 0, 1);
            const rr = clamp(R[i] + n * 0.6, 0, 1);
            const gg = clamp(G[i] + n * 0.6, 0, 1);
            const bb = clamp(B[i] + n * 0.6, 0, 1);
            d[i * 4] = lerp(gray, rr, col) * 255;
            d[i * 4 + 1] = lerp(gray, gg, col) * 255;
            d[i * 4 + 2] = lerp(gray, bb, col) * 255;
            d[i * 4 + 3] = 255;
          }
          c.putImageData(out, 0, 0);
        }
        if (st.text) {
          c.font = '600 15px "Barlow Semi Condensed", sans-serif';
          const w = c.measureText(st.text).width + 16;
          c.fillStyle = 'rgba(5,8,15,.8)';
          c.fillRect(10, 10, w, 26);
          c.fillStyle = '#e8e8e4';
          c.fillText(st.text, 18, 28);
        }
        if (st.bar >= 0) {
          c.fillStyle = 'rgba(5,8,15,.85)';
          c.fillRect(W / 2 - 160, H / 2 - 24, 320, 48);
          c.fillStyle = 'rgba(232,232,228,.15)';
          c.fillRect(W / 2 - 140, H / 2 + 2, 280, 10);
          c.fillStyle = '#e3b23c';
          c.fillRect(W / 2 - 140, H / 2 + 2, 280 * st.bar, 10);
          c.fillStyle = '#e8e8e4';
          c.font = '500 13px "DM Mono", monospace';
          c.fillText('Ka-bant → Derin Uzay Ağı → STScI', W / 2 - 140, H / 2 - 6);
        }
      },
      foot() {
        const t = TARGETS[params.hedef.value];
        mon.setFoot(`<b>${t.name}</b> · ${t.obj} · ${t.dist} · Güneş’e açı <b>${t.e}°</b>`);
        mon.setCredit(st.mode === 'color' ? t.credit : '');
      },
      live() {
        st.mode = 'idle';
        st.text = 'HEDEF SEÇİLDİ — ▶ İLE GÖREVİ BAŞLAT';
        st.draw();
        st.foot();
        mon.chip('HAZIR');
      },
      onStop() {
        st.bar = -1;
        st.streak = 0;
      },
    };
    env.loop(() => {
      if (st.mode === 'slew') st.draw();
    });
    st.live();
    return st;
  },

  async run(ctx, st) {
    const { model } = ctx.env;
    const k = ctx.params.hedef;
    const t = TARGETS[k];
    const hrs = ctx.params.sure;
    const finalSigma = 0.16 / Math.sqrt(hrs); // uzun pozlama → az gürültü
    const loading = st.loadTarget(k);

    ctx.line(1);
    ctx.clock('PLAN');
    ctx.log(`hedef = "${t.name}"`, `${t.obj} · ${t.dist}.`);
    ctx.line(2);
    ctx.log(`süre = ${tr(hrs, 1)} saat`, hrs >= 12 ? 'Uzun bir derin pozlama: İlk Derin Alan da 12,5 saatte çekildi.' : 'Daha kısa pozlama: görüntüde biraz daha gürültü kalacak.');
    await ctx.wait(600);

    ctx.line(3);
    ctx.log(`check_sun_angle → ε = ${t.e}° ✓`, 'Hedef görüş bölgesinde (85°–135°). (Ders 4)', 'ok');
    await ctx.wait(500);

    ctx.line(4);
    ctx.clock('GÖZLEM');
    st.mode = 'slew';
    st.text = 'DÖNÜŞ · REAKSİYON TEKERLERİ';
    ctx.env.monitor.current?.chip('DÖNÜŞ', 'live');
    const from = { x: model.attitude.rotation.x, y: model.attitude.rotation.y };
    const to = { x: -(t.e - 90) * DEG, y: t.az * DEG };
    let dy = to.y - from.y;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    ctx.log('slew()', 'Reaksiyon tekerleri teleskobu yeni hedefe çeviriyor.');
    await ctx.tween(2600, (q) => {
      model.attitude.rotation.x = lerp(from.x, to.x, q);
      model.attitude.rotation.y = from.y + dy * q;
      st.streak = Math.sin(q * Math.PI);
    });
    st.streak = 0;
    st.text = 'FGS · KILAVUZ YILDIZ KİLİTLİ';
    st.draw();
    ctx.log('fgs.track()', 'Kılavuz yıldıza kilitlendi; kararlılık ≈ 1 mas. (Ders 4)', 'ok');
    await ctx.wait(800);
    await loading;

    ctx.line(5);
    st.mon.chip('POZLAMA', 'live');
    st.mode = 'filter';
    st.color = 0;
    for (let f = 0; f < 3; f++) {
      st.filter = f;
      st.text = `${FILT[f]} · SİYAH-BEYAZ · ${tr(hrs / 3, 1)} sa`;
      ctx.log(`expose("${FILT[f]}")`, f === 0 ? 'Filtre çarkı döndü; dedektörler sıfırlanmadan art arda okunuyor. (Ders 7–8)' : `Sonraki filtre: ${FILT[f]}.`);
      await ctx.tween(1500, (q) => {
        st.reveal = q;
        st.sigma = lerp(0.45, finalSigma * 1.4, q);
        st.draw();
      });
    }
    ctx.log('reject_cosmic_rays()', 'Kozmik ışın izleri rampalardan ayıklandı. (Ders 8)', 'ok');

    ctx.line(6);
    ctx.clock('İNDİRME');
    st.mon.chip('İNDİRME', 'gold');
    const gb = 2 + hrs * 1.6;
    ctx.log('downlink()', `≈ ${tr(gb, 0)} GB veri Ka-bant ile Derin Uzay Ağı’na gönderiliyor (≈ ${tr((gb * 1000) / 3.5 / 60, 0)} dk). (Ders 10)`);
    await ctx.tween(1800, (q) => {
      st.bar = q;
      st.draw();
    }, (x) => x);
    st.bar = -1;

    ctx.line(7);
    ctx.clock('İŞLEME');
    st.mon.chip('İŞLEME', 'gold');
    st.text = 'KALİBRASYON + BİRLEŞTİRME + RENK';
    ctx.log('process()', 'STScI’de kalibrasyon: karanlık akım, düz alan, birleştirme. Filtrelere kromatik sırayla renk atanıyor. (Ders 7)');
    st.mode = 'color';
    await ctx.tween(2200, (q) => {
      st.color = q;
      st.sigma = lerp(finalSigma * 1.4, finalSigma, q);
      st.draw();
    });
    st.text = `${t.name.toLocaleUpperCase('tr')} · WEBB`;
    st.draw();
    st.foot();
    st.mon.chip('TAMAM', 'ok');
    ctx.log(`${t.name} ✓`, t.what, 'ok');
    ctx.log('görev tamam', 'Tebrikler! Bir Webb gözlemini baştan sona yönettin. Başka bir hedef ya da süre dene.', 'done');
    return true;
  },
};
