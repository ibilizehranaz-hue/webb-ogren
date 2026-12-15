// Ders 7 — Filtreleri birleştir: siyah-beyaz filtre görüntülerinden renkli bir resim.
import * as THREE from 'three';
import { clamp, lerp, sources } from './util.js';
import { loadImage } from '../ui/monitor.js';
import { toonGradient } from '../scene/stage.js';

const IMG = '/img/weic2205a.jpg';
const CREDIT = 'NASA, ESA, CSA, STScI';
const FILTERS = [
  { key: 'f090', name: 'F090W', um: '0,9 µm', ch: 2 }, // görüntünün mavi kanalından
  { key: 'f200', name: 'F200W', um: '2,0 µm', ch: 1 }, // yeşil kanal
  { key: 'f444', name: 'F444W', um: '4,4 µm', ch: 0 }, // kırmızı kanal
];
const MAPS = {
  kromatik: [[0, 0, 1], [0, 1, 0], [1, 0, 0]], // kısa → mavi, uzun → kırmızı
  ters: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
};
const COLNAME = { kromatik: ['mavi', 'yeşil', 'kırmızı'], ters: ['kırmızı', 'yeşil', 'mavi'] };

export default {
  id: 'filtre',
  title: 'Filtreleri birleştir',
  view: { theta: 2.35, phi: 1.12, zoom: 1.9, target: [0, 4.2, -2.2], labels: 'tags', only: ['isim'], focus: 'isim' },
  thumb: { theta: 2.4, phi: 1.1, zoom: 2.2, target: [0, 4.5, -2], highlight: 'isim' },

  tabs: {
    overview: {
      title: 'Renkli görüntüler nasıl oluşur?',
      text: 'Webb’in dedektörleri renk görmez; her pikselde yalnızca ne kadar ışık geldiğini ölçer. Renk, {{filtre|filtreler}}den gelir: Teleskop aynı bölgeyi farklı dalga boylarını geçiren filtrelerle ayrı ayrı çeker. Bu siyah-beyaz görüntülere sonradan birer renk atanır ve üst üste konur.',
      bullets: [
        ['filter', 'NIRCam’in filtre çarkları, her pozlamada tek bir dalga boyu aralığını seçer'],
        ['layers', 'Her filtre ayrı bir siyah-beyaz görüntü verir'],
        ['sparkle', 'Genelde kısa dalga boyuna mavi, uzuna kırmızı atanır: buna kromatik sıralama denir'],
      ],
      more: 'Filtre adları bir şifre gibidir: <code>F444W</code> = Filtre, 4,44 µm, Wide (geniş bant). <code>N</code> dar, <code>M</code> orta bant demektir. Dar bant filtreler tek bir atomun ya da molekülün ışığını yakalar; örneğin F470N, molekül hâlindeki hidrojeni gösterir.<br><br>Gerçek “Kozmik Uçurumlar” görüntüsü 6 NIRCam filtresiyle yapıldı: F090W, F187N, F200W, F335M, F444W ve F470N. Bu dersteki üç filtre katmanı, yayınlanmış renkli görüntünün kanallarından türetilmiş <b>yaklaşık</b> katmanlardır; gerçek ham filtre görüntüleri değildir.',
    },
    parts: {
      head: ['FİLTRE', 'DALGA BOYU', 'BU GÖRÜNTÜDE'],
      rows: [
        ['F090W', '0,9 µm', 'Sıcak, genç yıldızlar; bulutsunun parlak kenarı'],
        ['F200W', '2,0 µm', 'Yıldızlar ve tozun ardındaki yapı'],
        ['F444W', '4,4 µm', 'Sıcak toz ve gaz; uçurumların “kırmızı” gövdesi'],
        ['(gerçekte) F187N, F335M, F470N', '1,87 · 3,35 · 4,7 µm', 'Hidrojen, karbon bileşikleri (PAH), moleküler hidrojen'],
      ],
    },
    how: {
      intro: 'Görüntü: Karina Bulutsusu’ndaki NGC 3324’ün kenarı, “Kozmik Uçurumlar”. Yaklaşık 7 600 ışık yılı uzakta.',
      steps: [
        '<code>use("F090W")</code> gibi satırlar filtre çarkını döndürür ve o filtreyle bir pozlama yapar. Çıkan görüntü siyah-beyazdır.',
        '<code>combine()</code> her filtre görüntüsüne bir renk atar (kromatik sırada kısa → mavi) ve hepsini toplar.',
        'Bir filtreyi kapatırsan o dalga boyunun bilgisi resimden çıkar; renk dengesi değişir.',
        '▶’e bas ve filtrelerin tek tek çekilişini izle. Sonra F444W’yi kapat ya da sırayı <b>ters</b> yap: tanıdık görüntünün nasıl değiştiğine bak.',
      ],
      more: 'Renk atamak bilimsel bir seçimdir, süs değil. Kromatik sıralama, gerçek renk sırasını (mavi kısa, kırmızı uzun dalga) korur; böylece görüntüde “daha kırmızı” bir bölge gerçekten daha uzun dalga boyunda daha parlaktır.',
    },
    specs: {
      rows: [
        ['Kısa dalga kanalı', '0,6 – 2,3 µm'],
        ['Uzun dalga kanalı', '2,4 – 5 µm'],
        ['Görüntülenen bölge', 'NGC 3324 · Karina Bulutsusu'],
        ['Uzaklık', '≈ 7 600 ışık yılı'],
      ],
      note: 'Görsel: NASA, ESA, CSA, STScI (weic2205a). CC BY 4.0. Filtre katmanları eğitim amaçlı yaklaşıktır.',
      sources: [['ESA/Webb weic2205a', 'https://esawebb.org/images/weic2205a/'], ['STScI JDox: NIRCam filtreleri', 'https://jwst-docs.stsci.edu/jwst-near-infrared-camera/nircam-instrumentation/nircam-filters']],
    },
  },

  params: {
    f090: { type: 'toggle', value: true, on: 'açık', off: 'kapalı' },
    f200: { type: 'toggle', value: true, on: 'açık', off: 'kapalı' },
    f444: { type: 'toggle', value: true, on: 'açık', off: 'kapalı' },
    sira: { type: 'select', label: 'sıra', value: 'kromatik', options: [['kromatik', 'kromatik'], ['ters', 'ters']] },
  },
  code: [
    ['use("F090W", ', { p: 'f090' }, ');   // 0,9 µm'],
    ['use("F200W", ', { p: 'f200' }, ');   // 2,0 µm'],
    ['use("F444W", ', { p: 'f444' }, ');   // 4,4 µm'],
    ['combine(', { p: 'sira' }, ');   // renk sırası'],
  ],

  setup(env, params) {
    const { model, monitor } = env;
    const mon = monitor.open({ title: 'GÖRÜNTÜ', sub: '· NIRCam · KOZMİK UÇURUMLAR', size: 'lg', aspect: 1280 / 741, chip: 'BİRLEŞİK', credit: CREDIT });
    const W = mon.w;
    const H = mon.h;
    let chans = null; // [R,G,B] Float32Array
    const out = mon.ctx.createImageData(W, H);

    // 3D: NIRCam filtre çarkı
    const wheel = new THREE.Group();
    const gm = toonGradient();
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 32), new THREE.MeshToonMaterial({ color: 0x3a4252, gradientMap: gm }));
    disk.rotation.x = Math.PI / 2;
    wheel.add(disk);
    const holeCols = [0x4b6bff, 0x37d27a, 0xff5a3a, 0x9b7bff, 0xffb84a, 0x2fc6ff, 0xff7ac0, 0xe8e8e4];
    holeCols.forEach((col, i) => {
      const a = (i / 8) * Math.PI * 2;
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 16), new THREE.MeshBasicMaterial({ color: col }));
      h.rotation.x = Math.PI / 2;
      h.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.01);
      wheel.add(h);
    });
    wheel.position.set(1.7, 0.4, 0.2);
    wheel.rotation.y = Math.PI / 2;
    model.isimGroup.add(wheel);
    env.onDispose(() => {
      model.isimGroup.remove(wheel);
      wheel.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
    });
    let wheelGoal = 0;
    env.loop((dt) => {
      wheel.rotation.z += (wheelGoal - wheel.rotation.z) * (1 - Math.exp(-6 * dt));
    });

    const st = {
      mon,
      weights: [1, 1, 1], // her filtrenin görüntüdeki katkısı (0–1)
      single: -1, // tek filtre gri gösterimi
      setWheel(i) {
        wheelGoal = -(i * Math.PI * 2) / 8 - (wheelGoal > 0 ? 0 : 0);
      },
      draw() {
        const c = mon.ctx;
        if (!chans) {
          c.fillStyle = '#020308';
          c.fillRect(0, 0, W, H);
          return;
        }
        const map = MAPS[params.sira.value];
        const d = out.data;
        const N = W * H;
        if (st.single >= 0) {
          const ch = chans[FILTERS[st.single].ch];
          const w = st.weights[st.single];
          for (let i = 0; i < N; i++) {
            const v = Math.min(255, ch[i] * 330 * w);
            d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
            d[i * 4 + 3] = 255;
          }
        } else {
          const on = FILTERS.map((f, k) => (params[f.key].value ? st.weights[k] : 0));
          for (let i = 0; i < N; i++) {
            let r = 0;
            let g = 0;
            let b = 0;
            for (let k = 0; k < 3; k++) {
              if (!on[k]) continue;
              const v = chans[FILTERS[k].ch][i] * on[k];
              r += v * map[k][0];
              g += v * map[k][1];
              b += v * map[k][2];
            }
            d[i * 4] = Math.min(255, r * 255);
            d[i * 4 + 1] = Math.min(255, g * 255);
            d[i * 4 + 2] = Math.min(255, b * 255);
            d[i * 4 + 3] = 255;
          }
        }
        c.putImageData(out, 0, 0);
        c.font = '600 12px "Barlow Semi Condensed", sans-serif';
        const label = st.single >= 0 ? `${FILTERS[st.single].name} · ${FILTERS[st.single].um} · SİYAH-BEYAZ` : `BİRLEŞİK · ${params.sira.value === 'kromatik' ? 'KROMATİK SIRA' : 'TERS SIRA'}`;
        const w = c.measureText(label).width + 14;
        c.fillStyle = 'rgba(5,8,15,.78)';
        c.fillRect(10, 10, w, 22);
        c.fillStyle = '#e8e8e4';
        c.fillText(label, 17, 25);
      },
      foot() {
        const names = COLNAME[params.sira.value];
        mon.setFoot(
          FILTERS.map((f, k) => {
            const on = params[f.key].value;
            const col = MAPS[params.sira.value][k].map((x) => Math.round(x * 255)).join(',');
            return `<span style="opacity:${on ? 1 : 0.4}"><b style="color:rgb(${col})">●</b> ${f.name} → ${on ? names[k] : 'kapalı'}</span>`;
          }).join(' · '),
        );
      },
      live() {
        st.single = -1;
        st.weights = [1, 1, 1];
        mon.chip('BİRLEŞİK');
        st.draw();
        st.foot();
      },
      onStop() {
        st.live();
      },
    };

    loadImage(IMG).then((im) => {
      const cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      const x = cv.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, 0, 0, W, H);
      const px = x.getImageData(0, 0, W, H).data;
      chans = [new Float32Array(W * H), new Float32Array(W * H), new Float32Array(W * H)];
      for (let i = 0; i < W * H; i++) {
        // yayınlanmış renkli görüntünün kanalları ≈ filtre katmanları
        chans[0][i] = px[i * 4] / 255;
        chans[1][i] = px[i * 4 + 1] / 255;
        chans[2][i] = px[i * 4 + 2] / 255;
      }
      st.draw();
    });
    st.foot();
    st.draw();
    return st;
  },

  async run(ctx, st) {
    const p = ctx.params;
    const active = FILTERS.map((f) => p[f.key]);
    if (!active.some(Boolean)) {
      ctx.log('combine()', 'Hiç filtre açık değil: birleştirilecek görüntü yok. En az bir filtreyi aç.', 'err');
      return false;
    }
    st.weights = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const f = FILTERS[k];
      ctx.line(k + 1);
      if (!active[k]) {
        ctx.log(`use("${f.name}") — atlandı`, `${f.um} filtresi kapalı; bu dalga boyunun bilgisi resimde olmayacak.`, 'warn');
        await ctx.wait(500);
        continue;
      }
      st.setWheel([0, 2, 4][k]);
      st.single = k;
      st.mon.chip(f.name, 'live');
      ctx.log(`use("${f.name}")`, `Filtre çarkı ${f.name} (${f.um}) konumuna döndü. Pozlama: görüntü siyah-beyaz.`);
      await ctx.tween(1800, (q) => {
        st.weights[k] = q;
        st.draw();
      });
      await ctx.wait(500);
    }
    ctx.line(4);
    st.single = -1;
    const names = COLNAME[p.sira];
    ctx.log(`combine("${p.sira}")`, `Renk atanıyor: ${FILTERS.map((f, k) => (active[k] ? `${f.name} → ${names[k]}` : null)).filter(Boolean).join(', ')}.`);
    const w0 = st.weights.slice();
    await ctx.tween(1600, (q) => {
      st.weights = w0.map((w) => lerp(w, 1, q));
      st.draw();
    });
    st.mon.chip('BİRLEŞİK', 'ok');
    st.foot();
    const all = active.every(Boolean);
    ctx.log(
      'done',
      p.sira === 'ters'
        ? 'Ters sırada sıcak toz mavi, yıldızlar kırmızımsı görünüyor: aynı veri, bambaşka bir izlenim. Bu yüzden kromatik sıra tercih edilir.'
        : all
          ? 'Üç siyah-beyaz görüntüden tek renkli bir resim! Bir filtreyi kapatıp farkı gör.'
          : 'Eksik filtreyle bazı yapılar soluk ya da tek renkli kaldı.',
      'done',
    );
    return true;
  },
};
