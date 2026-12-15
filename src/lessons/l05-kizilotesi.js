// Ders 5 — Neden kızılötesi? Tozun ardını görmek ve kırmızıya kayan ilk galaksiler.
import { clamp, lerp, tr, sources } from './util.js';
import { loadImage } from '../ui/monitor.js';

const IMG = '/img/weic2216d.jpg'; // Hubble (sol) ve Webb (sağ) yan yana
const CREDIT = 'NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (STScI)';
// Geriye bakış süresi (milyar yıl), Planck kozmolojisiyle yaklaşık
const LOOKBACK = [[0, 0], [0.5, 5.0], [1, 7.9], [2, 10.4], [3, 11.5], [4, 12.1], [5, 12.5], [6, 12.8], [8, 13.1], [10, 13.3], [12, 13.4], [14, 13.5], [15, 13.5]];
const lookback = (z) => {
  for (let i = 1; i < LOOKBACK.length; i++) {
    const [z1, t1] = LOOKBACK[i];
    const [z0, t0] = LOOKBACK[i - 1];
    if (z <= z1) return lerp(t0, t1, (z - z0) / (z1 - z0));
  }
  return 13.5;
};
const LYA = 0.1216; // µm, Lyman alfa / kırılma

export default {
  id: 'kizilotesi',
  title: 'Neden kızılötesi?',
  view: { theta: 0.55, phi: 1.2, zoom: 1.3, target: [0, 3.6, 0], labels: 'tags', only: ['isim', 'primary'] },
  thumb: { theta: 0.5, phi: 1.15, zoom: 1.7, target: [0, 3.5, 0], highlight: 'isim' },

  tabs: {
    overview: {
      title: 'Gözümüzün göremediği ışık',
      text: 'Webb, Hubble gibi görünür ışığa değil, ağırlıklı olarak {{kizilotesi|kızılötesi}} ışığa bakar. Üç nedeni var: Evrenin ilk galaksilerinin ışığı yolculuk sırasında uzayarak kızılötesine kaymıştır; kızılötesi ışık toz bulutlarının içinden geçer; soğuk cisimler en çok kızılötesinde ışır.',
      bullets: [
        ['wave', 'Evren genişledikçe uzak galaksilerin ışığı uzar: morötesi ve görünür ışık kızılötesine kayar'],
        ['eye', 'Kızılötesi ışık tozdan geçer; yıldızların doğduğu bulutların içini gösterir'],
        ['thermo', 'Gezegenler, toz ve genç yıldızlar gibi soğuk cisimler en çok kızılötesinde ışır'],
      ],
      more: 'Webb 0,6–28,5 µm arasını görür. Hubble ise çoğunlukla morötesi ve görünür ışıkta çalışır; yakın kızılötesinde yaklaşık 1,7 µm’ye kadar uzanır. Bu yüzden Webb, Hubble’ın “halefi” değil, onu tamamlayan bir teleskoptur.<br><br>Görüntülerdeki renkler gerçek değildir: Kızılötesi dalga boyları görünür renklere çevrilir. Genelde en kısa dalga boyu maviye, en uzun kırmızıya atanır (Ders 7).',
    },
    parts: {
      head: ['ALET', 'DALGA BOYU', 'NE İÇİN'],
      rows: [
        ['{{nircam|NIRCam}}', '0,6 – 5 µm', 'Ana kamera: ilk galaksiler, yıldız oluşumu'],
        ['{{nirspec|NIRSpec}}', '0,6 – 5,3 µm', 'Tayf: uzaklık, sıcaklık, kimyasal içerik'],
        ['{{miri|MIRI}}', '5 – 28 µm', 'Toz, soğuk gaz, gezegen oluşum diskleri'],
        ['{{fgs|FGS/NIRISS}}', '0,8 – 5 µm', 'Kılavuz yıldız + ötegezegen tayfları'],
      ],
    },
    how: {
      intro: 'GÖRÜNTÜ penceresinin üstünde Kartal Bulutsusu’ndaki Yaratılış Sütunları var: solda Hubble (görünür, 2014), sağda Webb (yakın kızılötesi, 2022). Altta bir galaksinin ışığının tayf üzerinde nereye düştüğü görülüyor.',
      steps: [
        '<code>observe(…, "görünür")</code> ve <code>observe(…, "kızılötesi")</code> aynı bölgeye iki farklı ışıkla bakar. Görünür ışıkta toz opaktır; kızılötesinde sütunların içindeki yeni yıldızlar görünür.',
        '<code>redshift(galaksi, z)</code> galaksinin ışığını (1 + z) katı uzatır. z = 11’de dalga boyları 12 kat uzar: morötesindeki {{kirmiziyakayma|Lyman kırılması}} 0,12 µm’den yaklaşık 1,5 µm’ye kayar.',
        'Alttaki şeritte gökkuşağı rengindeki dar bölge gözümüzün gördüğü ışık; altın şerit Webb’in gördüğü aralık.',
        'GÖRÜNTÜ’deki sürgüyü sürükle. Sonra <code>z</code>’yi 0’dan 14’e kaydır ve galaksinin ışığının görünür bölgeden nasıl çıkıp gittiğine bak.',
      ],
      more: 'Lyman kırılması nedir? Genç galaksilerdeki sıcak yıldızlar çok morötesi ışık üretir. Ama 0,1216 µm’den kısa dalga boylu ışık, yolda galaksiler arası nötr hidrojen tarafından yutulur. Tayfta keskin bir “basamak” kalır. Gökbilimciler bu basamağın hangi filtrede kaybolduğuna bakarak galaksinin uzaklığını kabaca tahmin eder. Webb, z ≈ 14 civarında, yani Büyük Patlama’dan yaklaşık 300 milyon yıl sonra var olan galaksiler buldu.',
    },
    specs: {
      rows: [
        ['Webb dalga boyu', '0,6 – 28,5 µm'],
        ['Görünür ışık', '≈ 0,38 – 0,75 µm'],
        ['Hubble (yaklaşık)', '0,1 – 1,7 µm'],
        ['Yaratılış Sütunları', 'Kartal Bulutsusu · ≈ 6 500 ışık yılı'],
        ['Evrenin yaşı', '≈ 13,8 milyar yıl'],
        ['Webb’in geriye bakışı', '> 13,5 milyar yıl'],
      ],
      note: 'Görsel: NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (STScI). CC BY 4.0.',
      sources: [sources.factSheet, ['ESA/Webb weic2216d', 'https://esawebb.org/images/weic2216d/']],
    },
  },

  params: {
    z: { type: 'range', label: 'z', min: 0, max: 14, step: 0.5, value: 11, fmt: (v) => tr(v, 1) },
  },
  code: [
    ['const z = ', { p: 'z' }, ';  // kırmızıya kayma'],
    'observe("Yaratılış Sütunları", "görünür");    // Hubble · 2014',
    'observe("Yaratılış Sütunları", "kızılötesi"); // Webb · 2022',
    'redshift(galaksi, z);   // ışık (1 + z) kat uzar',
    'compare();              // sürgüyü kendin kaydır',
  ],

  setup(env, params) {
    const { monitor } = env;
    const mon = monitor.open({ title: 'GÖRÜNTÜ', sub: '· HUBBLE ↔ WEBB', size: 'lg', aspect: 1, width: 480, chip: 'KARŞILAŞTIR' });
    const W = mon.w;
    const H = mon.h;
    const imgH = Math.round(H * 0.64);
    let img = null;
    const st = {
      mon,
      split: 0.5,
      z: params.z.value,
      draw() {
        const c = mon.ctx;
        c.fillStyle = '#020308';
        c.fillRect(0, 0, W, H);
        if (img) {
          // her panel ≈ 1196 × 1159 piksel; ortadaki ince ayracı atla
          const pw = 1196;
          const ph = img.height;
          const s = W / pw;
          const dh = ph * s;
          const oy = -(dh - imgH) * 0.35;
          const sx = W * st.split;
          c.save();
          c.beginPath();
          c.rect(0, 0, sx, imgH);
          c.clip();
          c.drawImage(img, 0, 0, pw, ph, 0, oy, W, dh);
          c.restore();
          c.save();
          c.beginPath();
          c.rect(sx, 0, W - sx, imgH);
          c.clip();
          c.drawImage(img, 1204, 0, pw, ph, 0, oy, W, dh);
          c.restore();
          // ayraç
          c.fillStyle = '#e3b23c';
          c.fillRect(sx - 1, 0, 2, imgH);
          c.beginPath();
          c.arc(sx, imgH / 2, 11, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#1a1203';
          c.font = '600 13px "DM Mono", monospace';
          c.fillText('‹›', sx - 7, imgH / 2 + 4);
          tag(c, 'HUBBLE · GÖRÜNÜR · 2014', 10, 10, st.split > 0.18);
          tag(c, 'WEBB · KIZILÖTESİ · 2022', W - 10, 10, st.split < 0.82, true);
          c.font = '400 11px "DM Mono", monospace';
          c.fillStyle = 'rgba(232,232,228,.7)';
          c.fillText(CREDIT, 8, imgH - 7);
        } else {
          c.fillStyle = '#6e7c88';
          c.font = '500 14px "DM Mono", monospace';
          c.fillText('görsel yükleniyor…', 20, 30);
        }
        spectrum(c, 0, imgH, W, H - imgH, st.z);
      },
      live(key, v) {
        if (key === 'z') {
          st.z = v;
          st.draw();
          st.foot();
        }
      },
      foot() {
        const z = st.z;
        const lam = LYA * (1 + z);
        mon.setFoot(`z = <b>${tr(z, 1)}</b> · ışık <b>${tr(lookback(z), 1)} milyar yıl</b> önce yola çıktı · dalga boyları <b>${tr(1 + z, 1)}×</b> uzadı · kırılma <b>${tr(lam, 2)} µm</b>`);
      },
    };
    loadImage(IMG).then((im) => {
      img = im;
      st.draw();
    });
    // Sürgü: sürükle
    let drag = false;
    const setFrom = (e) => {
      const r = mon.canvas.getBoundingClientRect();
      const y = ((e.clientY - r.top) / r.height) * H;
      if (y > imgH && !drag) return false;
      st.split = clamp((e.clientX - r.left) / r.width, 0, 1);
      st.draw();
      return true;
    };
    mon.canvas.style.cursor = 'ew-resize';
    mon.canvas.addEventListener('pointerdown', (e) => {
      if (setFrom(e)) {
        drag = true;
        mon.canvas.setPointerCapture(e.pointerId);
      }
    });
    mon.canvas.addEventListener('pointermove', (e) => drag && setFrom(e));
    mon.canvas.addEventListener('pointerup', () => (drag = false));
    st.draw();
    st.foot();
    return st;
  },

  async run(ctx, st) {
    const z = ctx.params.z;
    ctx.line(1);
    ctx.log(`z = ${tr(z, 1)}`, `Bu galaksinin ışığı yaklaşık ${tr(lookback(z), 1)} milyar yıl önce yola çıktı.`);
    await ctx.wait(700);

    ctx.line(2);
    st.mon.chip('GÖRÜNÜR', 'gold');
    ctx.log('observe("görünür")', 'Hubble’ın görünür ışıkta gördüğü: toz sütunları opak, içleri karanlık.');
    const s0 = st.split;
    await ctx.tween(1400, (k) => {
      st.split = lerp(s0, 1, k);
      st.draw();
    });
    await ctx.wait(900);

    ctx.line(3);
    st.mon.chip('KIZILÖTESİ', 'ok');
    ctx.log('observe("kızılötesi")', 'Kızılötesi ışık tozdan geçiyor: sütunların içindeki genç yıldızlar ve arkadaki binlerce yıldız ortaya çıkıyor.');
    await ctx.tween(2400, (k) => {
      st.split = lerp(1, 0, k);
      st.draw();
    });
    await ctx.wait(700);

    ctx.line(4);
    st.mon.chip('KIRMIZIYA KAYMA', 'live');
    ctx.log('redshift(galaksi, z)', 'Galaksinin ışığı yolculuk boyunca uzuyor…');
    await ctx.tween(3200, (k) => {
      st.z = z * k;
      st.draw();
      st.foot();
    });
    const lam = LYA * (1 + z);
    ctx.log(
      `λ_kırılma = 0,12 × ${tr(1 + z, 1)} = ${tr(lam, 2)} µm`,
      lam > 0.75
        ? 'Galaksinin bütün ışığı görünür bölgenin dışına, kızılötesine kaydı. Bu galaksiyi ancak kızılötesi bir teleskop görebilir.'
        : 'Işığın bir kısmı hâlâ görünür bölgede. z’yi büyüt ve kırılmanın 0,75 µm’yi geçtiği yere bak.',
      lam > 0.75 ? 'ok' : 'warn',
    );

    ctx.line(5);
    st.mon.chip('KARŞILAŞTIR');
    await ctx.tween(1000, (k) => {
      st.split = lerp(0, 0.5, k);
      st.draw();
    });
    ctx.log('compare()', 'Sürgüyü kendin kaydır: aynı bölge, iki farklı ışık.', 'done');
    return true;
  },
};

function tag(c, text, x, y, show, right = false) {
  if (!show) return;
  c.font = '600 15px "Barlow Semi Condensed", sans-serif';
  const w = c.measureText(text).width + 16;
  const x0 = right ? x - w : x;
  c.fillStyle = 'rgba(5,8,15,.8)';
  c.fillRect(x0, y, w, 26);
  c.fillStyle = '#e8e8e4';
  c.fillText(text, x0 + 8, y + 18);
}

// Tayf şeridi: logaritmik dalga boyu ekseni (0,1–30 µm)
function spectrum(c, x0, y0, w, h, z) {
  c.fillStyle = '#04070f';
  c.fillRect(x0, y0, w, h);
  const L0 = Math.log10(0.1);
  const L1 = Math.log10(30);
  const X = (lam) => x0 + 34 + ((Math.log10(lam) - L0) / (L1 - L0)) * (w - 48);
  const base = y0 + h - 38;
  const top = y0 + 24;
  // Webb bandı
  c.fillStyle = 'rgba(227,178,60,.16)';
  c.fillRect(X(0.6), top, X(28.5) - X(0.6), base - top);
  c.strokeStyle = 'rgba(227,178,60,.6)';
  c.strokeRect(X(0.6), top, X(28.5) - X(0.6), base - top);
  c.fillStyle = '#e3b23c';
  c.font = '600 15px "Barlow Semi Condensed", sans-serif';
  c.fillText('WEBB 0,6–28,5 µm', X(2.2), top + 17);
  // Hubble bandı
  c.strokeStyle = 'rgba(76,195,240,.55)';
  c.setLineDash([3, 3]);
  c.strokeRect(X(0.1), top + 22, X(1.7) - X(0.1), base - top - 22);
  c.setLineDash([]);
  c.fillStyle = '#4cc3f0';
  c.fillText('HUBBLE', X(0.1) + 6, top + 40);
  // görünür ışık (gökkuşağı)
  const g = c.createLinearGradient(X(0.38), 0, X(0.75), 0);
  ['#7b2cff', '#2f6bff', '#18c3ff', '#2fe06a', '#f2e93a', '#ff9a2a', '#ff3b2a'].forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col));
  c.fillStyle = g;
  c.fillRect(X(0.38), base + 4, X(0.75) - X(0.38), 7);
  c.fillStyle = '#a9b4be';
  c.fillText('GÖZ', X(0.38), base + 24);
  // galaksi tayfı (durgun çerçeve şablonu → (1+z) kaydır)
  const f = (lr) => {
    if (lr < LYA) return 0;
    if (lr < 0.4) return 0.92 - 0.35 * Math.log10(lr / LYA) / Math.log10(0.4 / LYA);
    if (lr < 1.2) return 0.48 + 0.08 * Math.log10(lr / 0.4);
    return Math.max(0.05, 0.52 - 0.45 * Math.log10(lr / 1.2));
  };
  c.beginPath();
  c.moveTo(X(0.1), base);
  for (let i = 0; i <= 300; i++) {
    const lam = 10 ** (L0 + ((L1 - L0) * i) / 300);
    const v = f(lam / (1 + z));
    c.lineTo(X(lam), base - v * (base - top - 30));
  }
  c.lineTo(X(30), base);
  c.closePath();
  const gf = c.createLinearGradient(X(0.1), 0, X(30), 0);
  gf.addColorStop(0, 'rgba(160,120,255,.75)');
  gf.addColorStop((X(0.6) - X(0.1)) / (X(30) - X(0.1)), 'rgba(255,220,120,.75)');
  gf.addColorStop(1, 'rgba(200,70,40,.75)');
  c.fillStyle = gf;
  c.fill();
  // kırılma işareti
  const lx = X(LYA * (1 + z));
  c.strokeStyle = '#ffffff';
  c.setLineDash([2, 3]);
  c.beginPath();
  c.moveTo(lx, top + 4);
  c.lineTo(lx, base);
  c.stroke();
  c.setLineDash([]);
  c.fillStyle = '#ffffff';
  c.font = '600 14px "Barlow Semi Condensed", sans-serif';
  c.fillText(`kırılma ${tr(LYA * (1 + z), 2)} µm`, Math.min(lx + 5, x0 + w - 120), top + 58);
  // eksen
  c.fillStyle = '#6e7c88';
  c.font = '400 13px "DM Mono", monospace';
  for (const t of [0.1, 0.3, 1, 3, 10, 30]) {
    c.fillText(String(t).replace('.', ','), X(t) - 6, y0 + h - 6);
  }
  c.fillText('µm', x0 + w - 22, y0 + h - 6);
  c.fillStyle = '#e8e8e4';
  c.font = '600 15px "Barlow Semi Condensed", sans-serif';
  c.fillText(`GALAKSİ IŞIĞI · z = ${tr(z, 1)}`, x0 + 10, y0 + 15);
}
