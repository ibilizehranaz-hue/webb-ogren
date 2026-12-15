// Ders 8 — Dedektörü oku: pikseller, art arda okuma (rampa), gürültü ve kozmik ışınlar.
import { clamp, lerp, tr, rng, gauss, sources } from './util.js';
import { loadImage } from '../ui/monitor.js';

const IMG = '/img/weic2209a.jpg';
const COLS = 36;
const ROWS = 24;
const TF = 10.737; // s, NIRCam tam kare okuma süresi
const MAXG = 20;
const RN = 12; // e⁻, okuma gürültüsü (eğitim amaçlı)
const CREDIT = 'Veri kaynağı görüntü: NASA, ESA, CSA, STScI';

export default {
  id: 'dedektor',
  title: 'Dedektörü oku',
  view: { theta: 2.75, phi: 1.05, zoom: 1.9, target: [0, 4.3, -2.4], labels: 'tags', only: ['isim'], focus: 'isim' },
  thumb: { theta: 2.8, phi: 1.0, zoom: 2.3, target: [0, 4.4, -2], highlight: 'isim' },

  tabs: {
    overview: {
      title: 'Fotonlardan sayılara',
      text: 'Webb’in kameraları, milyonlarca küçük ışık algılayıcıdan ({{piksel|piksel}}) oluşan dedektörler kullanır. Her foton pikselde biraz elektrik yükü bırakır. Webb pikselleri sıfırlamadan art arda okur; yükün zamanla nasıl arttığına bakarak hem ışığın parlaklığını ölçer hem de sahte sinyalleri ayıklar.',
      bullets: [
        ['chip', 'NIRCam’de 10 dedektör var; her biri 2048 × 2048 piksel'],
        ['clock', 'Tam bir kare 10,737 saniyede okunur; her okuma bir “grup”tur'],
        ['bolt', 'Uzaydaki {{kozmikisin|kozmik ışınlar}} rampada ani sıçrama bırakır; yazılım bunları bulup ayıklar'],
      ],
      more: 'Bu yönteme {{rampa|“up-the-ramp”}} (rampa boyunca) örnekleme denir. Pikseldeki yük bir rampa gibi düzenli artar; rampanın <b>eğimi</b> gelen ışığın akısıdır (elektron/saniye). Çok sayıda okuma, okuma gürültüsünü yaklaşık okuma sayısının karekökü kadar azaltır.<br><br>Webb’in yakın kızılötesi dedektörleri cıva-kadmiyum-tellürür (HgCdTe) yapıdadır. Bu malzeme, kızılötesi fotonları yakalayabilecek kadar küçük bir enerji aralığına sahiptir.',
    },
    parts: {
      head: ['KAVRAM', 'NE DEMEK', 'NEDEN ÖNEMLİ'],
      rows: [
        ['Grup (okuma)', 'Pikselin bir kez okunması', 'Rampadaki bir nokta'],
        ['Eğim', 'Yükün zamana göre artışı', 'Işık akısı = sonuç görüntüsü'],
        ['Okuma gürültüsü', 'Her okumaya eklenen rastgele hata', 'Çok okumayla ortalaması alınır'],
        ['Foton gürültüsü', 'Işığın kendi rastgeleliği', 'Sinyal arttıkça göreli olarak azalır'],
        ['Kozmik ışın', 'Ani yük sıçraması', 'Ayıklanmazsa sahte parlak nokta olur'],
      ],
    },
    how: {
      intro: 'Sol: SMACS 0723 derin alanından küçük bir bölge, iri piksellerle. Sağ: seçili pikselin rampası (yük ↑, okuma →). Bir piksele tıklayarak seç.',
      steps: [
        '<code>nircam.read(gruplar)</code> pikseli sıfırlamadan <code>gruplar</code> kez okur. Az okumada görüntü karıncalı, çok okumada pürüzsüz.',
        'Rampa düzgün bir çizgi olmalı. Ani bir basamak varsa piksele bir kozmik ışın çarpmıştır.',
        '<code>reject_cosmic_rays()</code> basamakları bulur ve eğimi yalnızca temiz parçalardan hesaplar. Kapalıyken sıçrayan pikseller parlak noktalar olarak kalır.',
        'Grup sayısını 2’ye indirip ▶’e bas, sonra 20 yap. Ardından kozmik ışın ayıklamayı kapatıp beyaz noktaların nasıl çoğaldığına bak.',
      ],
      more: 'Kozmik ışınlar Webb için gerçek bir sorun: L2’de Dünya’nın manyetik kalkanı yok. Uzun gözlemler bu yüzden birden çok pozlamaya bölünür ve sonradan birleştirilir. Buradaki elektron sayıları ve gürültü değerleri eğitim amaçlı yaklaşık değerlerdir.',
    },
    specs: {
      rows: [
        ['Dedektör tipi', 'HgCdTe · 2048 × 2048'],
        ['NIRCam dedektörü', '10 (8 kısa + 2 uzun dalga)'],
        ['Tam kare okuma', '10,737 s'],
        ['Piksel okuma süresi', '10 µs'],
        ['Grup sayısı', 'çoğu kipte en çok 10 (DEEP kiplerinde 20)'],
      ],
      sources: [['STScI JDox: NIRCam okuma', 'https://jwst-docs.stsci.edu/jwst-near-infrared-camera/nircam-instrumentation/nircam-detector-overview/nircam-detector-readout']],
    },
  },

  params: {
    gruplar: { type: 'range', label: 'gruplar', min: 2, max: MAXG, step: 1, value: 10, fmt: (v) => `${v}` },
    temizle: { type: 'toggle', value: true, on: 'açık', off: 'kapalı' },
  },
  code: [
    ['const gruplar = ', { p: 'gruplar' }, ';  // her biri 10,7 s'],
    'nircam.read(gruplar);         // sıfırlamadan art arda oku',
    ['reject_cosmic_rays(', { p: 'temizle' }, ');'],
    'fit_slope();                  // eğim = ışık akısı',
  ],

  setup(env, params) {
    const { monitor } = env;
    const mon = monitor.open({ title: 'GÖRÜNTÜ', sub: '· NIRCam DEDEKTÖRÜ', size: 'lg', aspect: 16 / 10, chip: 'HAM VERİ', credit: CREDIT });
    const W = mon.w;
    const H = mon.h;
    const cell = 11;
    const gx = 14;
    const gy = 40;
    const px = { x: 432, y: 40, w: 196, h: COLS * 0 + ROWS * cell };

    // Rampaları önceden üret (aynı tohum → tutarlı sonuç)
    const N = COLS * ROWS;
    const flux = new Float32Array(N).fill(0.4);
    const ramps = Array.from({ length: N }, () => new Float32Array(MAXG));
    const jumps = Array.from({ length: N }, () => new Uint8Array(MAXG));
    const build = () => {
      const r = rng(808);
      for (let i = 0; i < N; i++) {
        let acc = 0;
        for (let k = 0; k < MAXG; k++) {
          const e = flux[i] * TF;
          acc += e + gauss(r) * Math.sqrt(Math.max(e, 0.01));
          if (r() < 0.0032) {
            acc += 300 + r() * 2200;
            jumps[i][k] = 1;
          } else jumps[i][k] = 0;
          ramps[i][k] = acc + gauss(r) * RN;
        }
      }
    };
    build();

    const st = {
      mon,
      reads: params.gruplar.value,
      reject: params.temizle.value,
      sel: -1,
      slope(i, n, rej) {
        const c = ramps[i];
        if (n < 2) return c[0] / TF;
        if (!rej) return (c[n - 1] - c[0]) / ((n - 1) * TF);
        const d = [];
        for (let k = 1; k < n; k++) d.push(c[k] - c[k - 1]);
        const sorted = d.slice().sort((a, b) => a - b);
        const med = sorted[Math.floor(sorted.length / 2)];
        const sig = Math.sqrt(Math.max(med, 1) + 2 * RN * RN);
        const good = d.filter((v) => v < med + 4 * sig);
        const m = good.length ? good.reduce((a, b) => a + b, 0) / good.length : med;
        return m / TF;
      },
      flagged(i, n) {
        for (let k = 1; k < n; k++) if (jumps[i][k]) return true;
        return false;
      },
      draw() {
        const c = mon.ctx;
        c.fillStyle = '#020308';
        c.fillRect(0, 0, W, H);
        const n = st.reads;
        let hits = 0;
        // piksel ızgarası
        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
            const i = y * COLS + x;
            const v = st.slope(i, n, st.reject);
            const b = clamp(Math.asinh(Math.max(v, 0) / 1.2) / Math.asinh(70 / 1.2), 0, 1);
            const g = Math.round(b * 255);
            c.fillStyle = `rgb(${g},${Math.round(g * 0.94)},${Math.round(g * 0.86)})`;
            c.fillRect(gx + x * cell, gy + y * cell, cell - 1, cell - 1);
            if (st.flagged(i, n)) {
              hits++;
              if (st.reject) {
                c.strokeStyle = 'rgba(76,195,240,.85)';
                c.strokeRect(gx + x * cell + 0.5, gy + y * cell + 0.5, cell - 2, cell - 2);
              }
            }
          }
        }
        if (st.sel >= 0) {
          const sx = st.sel % COLS;
          const sy = Math.floor(st.sel / COLS);
          c.strokeStyle = '#e3b23c';
          c.lineWidth = 2;
          c.strokeRect(gx + sx * cell - 1, gy + sy * cell - 1, cell + 1, cell + 1);
          c.lineWidth = 1;
        }
        c.font = '600 12px "Barlow Semi Condensed", sans-serif';
        c.fillStyle = '#e8e8e4';
        c.fillText(`EĞİM GÖRÜNTÜSÜ · ${n} GRUP · ${tr(n * TF, 0)} s`, gx, 28);
        // rampa grafiği
        st.drawRamp(c, n);
        st.hits = hits;
      },
      drawRamp(c, n) {
        const { x, y, w, h } = px;
        c.fillStyle = 'rgba(0,50,71,.3)';
        c.fillRect(x, y, w, h);
        c.strokeStyle = 'rgba(232,232,228,.15)';
        c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
        c.fillStyle = '#e8e8e4';
        c.font = '600 12px "Barlow Semi Condensed", sans-serif';
        c.fillText('SEÇİLİ PİKSELİN RAMPASI', x, 28);
        if (st.sel < 0) return;
        const ramp = ramps[st.sel];
        const maxC = Math.max(50, ...Array.from(ramp.slice(0, MAXG)));
        const X = (k) => x + 14 + (k / (MAXG - 1)) * (w - 24);
        const Y = (v) => y + h - 14 - (Math.max(v, 0) / maxC) * (h - 28);
        // eğim çizgisi
        const s = st.slope(st.sel, n, st.reject);
        c.strokeStyle = st.reject ? '#4cc3f0' : '#e3b23c';
        c.setLineDash([4, 3]);
        c.beginPath();
        c.moveTo(X(0), Y(ramp[0]));
        c.lineTo(X(n - 1), Y(ramp[0] + s * TF * (n - 1)));
        c.stroke();
        c.setLineDash([]);
        for (let k = 0; k < n; k++) {
          const jump = jumps[st.sel][k];
          c.fillStyle = jump ? '#f64137' : '#e8e8e4';
          c.beginPath();
          c.arc(X(k), Y(ramp[k]), jump ? 4 : 2.6, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#a9b4be';
        c.font = '400 10px "DM Mono", monospace';
        c.fillText('okuma →', x + w - 54, y + h - 3);
        c.fillText('yük ↑', x + 3, y + 11);
        c.fillStyle = '#e8e8e4';
        c.font = '500 11px "DM Mono", monospace';
        c.fillText(`eğim ≈ ${tr(s, 2)} e⁻/s`, x, y + h + 18);
        if (st.flagged(st.sel, n)) {
          c.fillStyle = '#f64137';
          c.fillText('● kozmik ışın sıçraması', x, y + h + 34);
        }
      },
      foot() {
        const n = st.reads;
        const noise = Math.sqrt(2) * RN / ((n - 1) * TF);
        mon.setFoot(`Okuma <b>${n}</b> × 10,7 s = <b>${tr(n * TF, 0)} s</b> · okuma gürültüsünün eğime etkisi ≈ <b>${tr(noise, 2)} e⁻/s</b> · kozmik ışın çarpan piksel: <b>${st.hits ?? 0}</b>${st.reject ? ' (ayıklandı)' : ''}`);
      },
      live() {
        st.reads = params.gruplar.value;
        st.reject = params.temizle.value;
        st.draw();
        st.foot();
      },
      onStop() {
        st.live();
      },
      pickHit(n) {
        // rampasında sıçrama olan, orta parlaklıkta bir piksel bul
        let best = -1;
        let bv = -1;
        for (let i = 0; i < N; i++) {
          if (!st.flagged(i, n)) continue;
          const v = flux[i];
          if (v > bv && v < 30) {
            bv = v;
            best = i;
          }
        }
        return best;
      },
    };

    loadImage(IMG).then((im) => {
      const cv = document.createElement('canvas');
      cv.width = COLS;
      cv.height = ROWS;
      const x = cv.getContext('2d', { willReadFrequently: true });
      // derin alandan galaksili bir bölge
      x.drawImage(im, 300, 380, 540, 360, 0, 0, COLS, ROWS);
      const d = x.getImageData(0, 0, COLS, ROWS).data;
      for (let i = 0; i < N; i++) {
        const L = (0.3 * d[i * 4] + 0.55 * d[i * 4 + 1] + 0.15 * d[i * 4 + 2]) / 255;
        flux[i] = 0.4 + 70 * L ** 1.7;
      }
      build();
      st.sel = st.pickHit(params.gruplar.value);
      st.draw();
      st.foot();
    });

    mon.canvas.addEventListener('click', (e) => {
      const r = mon.canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W;
      const y = ((e.clientY - r.top) / r.height) * H;
      const cx = Math.floor((x - gx) / cell);
      const cy = Math.floor((y - gy) / cell);
      if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) {
        st.sel = cy * COLS + cx;
        st.draw();
      }
    });
    mon.canvas.style.cursor = 'crosshair';
    st.draw();
    st.foot();
    return st;
  },

  async run(ctx, st) {
    const n = ctx.params.gruplar;
    const rej = ctx.params.temizle;
    ctx.line(1);
    ctx.log(`gruplar = ${n}`, `Toplam pozlama ≈ ${tr(n * 10.737, 0)} saniye.`);
    await ctx.wait(500);

    ctx.line(2);
    st.reject = false;
    st.mon.chip('OKUNUYOR', 'live');
    ctx.log('nircam.read()', 'Dedektör sıfırlandı; pikseller her 10,7 s’de bir, silinmeden okunuyor.');
    for (let k = 1; k <= n; k++) {
      st.reads = Math.max(2, k);
      if (k === 1) st.reads = 2;
      st.draw();
      if (k === 2) ctx.log('grup 2', 'İlk iki okumadan eğim hesaplanabiliyor ama görüntü karıncalı: okuma gürültüsü baskın.');
      if (k === Math.ceil(n / 2) && n > 4) ctx.log(`grup ${k}`, 'Okumalar arttıkça gürültü ortalanıyor; sönük galaksiler belirginleşiyor.');
      await ctx.wait(Math.max(160, 2600 / n));
    }
    st.reads = n;
    const hitSel = st.pickHit(n);
    if (hitSel >= 0) st.sel = hitSel;
    st.draw();
    st.foot();
    ctx.log(`kozmik ışın: ${st.hits} piksel`, 'Bazı pikseller ani sıçrama yaptı (sağdaki rampada kırmızı nokta). Ayıklanmazsa beyaz sahte noktalar olarak kalırlar.', 'warn');
    await ctx.wait(1200);

    ctx.line(3);
    if (rej) {
      st.reject = true;
      st.draw();
      ctx.log('reject_cosmic_rays()', `Sıçramalar bulundu ve eğim hesabından çıkarıldı (${st.hits} piksel, camgöbeği çerçeveli).`, 'ok');
    } else {
      ctx.log('reject_cosmic_rays(kapalı)', 'Ayıklama kapalı: kozmik ışın izleri görüntüde kalıyor.', 'warn');
    }
    await ctx.wait(900);

    ctx.line(4);
    st.mon.chip('EĞİM', 'ok');
    st.foot();
    ctx.log('fit_slope()', 'Her pikselin rampasına bir doğru oturtuldu; eğim, o pikseldeki ışık akısıdır. Sonuç: bilimsel görüntü.', 'ok');
    ctx.log('done', 'Grup sayısını ve ayıklamayı değiştirip farkı karşılaştır. Bir piksele tıklayıp rampasına bak.', 'done');
    return true;
  },
};

export { lerp };
