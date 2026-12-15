// Ders 3 — Aynaları hizala: 18 bulanık noktadan tek, keskin bir yıldıza.
import { rng, clamp, lerp, tr, sources } from './util.js';

const HATA = [3000, 1000, 300, 150, 50, 20]; // nm, kaydırıcı adımları
const LAMBDA = 2000; // nm (NIRCam, 2 µm)
const strehl = (e) => Math.exp(-(((2 * Math.PI * e) / LAMBDA) ** 2));

export default {
  id: 'hizala',
  title: 'Aynaları hizala',
  view: { theta: 0.12, phi: 1.32, zoom: 1.75, target: [0, 5.2, 0], labels: 'tags', only: ['primary', 'secondary'], focus: 'primary' },
  thumb: { theta: 0.05, phi: 1.35, zoom: 2.4, target: [0, 6.1, 0] },

  tabs: {
    overview: {
      title: '18 ayna, tek bir ayna gibi',
      text: 'Webb’in aynası 18 ayrı parçadan oluşuyor. Uzayda açıldıklarında her biri kendi küçük teleskobu gibiydi: tek bir yıldıza bakınca 18 ayrı, bulanık görüntü verdiler. Mühendisler üç ay boyunca bu parçaları {{aktuator|aktüatörlerle}} nanometre adımlarla oynatıp 18 görüntüyü tek ve keskin bir yıldızda birleştirdiler.',
      bullets: [
        ['mirror', 'Her ana ayna parçasının arkasında 7 aktüatör var: 6’sı konum ve eğimi, 1’i eğriliği ayarlar'],
        ['target', 'Hedef: parçalar arasındaki yükseklik farkını ışığın dalga boyunun küçük bir kesrine indirmek'],
        ['star', 'Sonuç: keskin yıldızlar ve Webb’e özgü 8 kollu ışınım'],
      ],
      more: 'Bu iş için ayrı bir “ayar kamerası” yoktu: Webb’in bilim kamerası {{nircam|NIRCam}} kullanıldı. Kameradaki özel optikler, yıldız görüntüsünün bozulmasından aynaların nasıl yanlış durduğunu hesaplamaya yarar. Buna {{dalgacephesi|dalga cephesi}} algılama ve kontrolü denir.<br><br>Hizalama yedi adımda yapıldı: parça görüntülerini tanıma, parçaları hizalama, görüntüleri üst üste koyma, kaba eşleştirme, ince eşleştirme, tüm aletlerin görüş alanında hizalama ve son düzeltmeler.',
    },
    parts: {
      head: ['ADIM', 'NE ZAMAN', 'NE OLDU'],
      rows: [
        ['Parça tanıma', 'Şubat 2022', '18 nokta tek tek oynatılıp hangi parçaya ait olduğu bulundu'],
        ['Parça hizalama', 'Şubat 2022', 'Her parça eğilip odaklandı; noktalar küçüldü'],
        ['Üst üste koyma', 'Şubat 2022', '18 görüntü aynı noktaya taşındı'],
        ['Kaba eşleştirme', 'Mart 2022', 'Parçaların yükseklik farkları mikronlardan aşağı indi'],
        ['İnce eşleştirme', '11 Mart 2022', 'Dalga cephesi hatası onlarca nanometreye indi'],
        ['Tüm aletler', 'Nisan 2022', 'Hizalama tüm bilim aletlerinin görüş alanında doğrulandı'],
      ],
    },
    how: {
      intro: 'Betik, Webb’in 2022’deki gerçek hizalama adımlarını sırayla oynatır. GÖRÜNTÜ penceresi NIRCam’in gördüğünü gösterir.',
      steps: [
        '<code>identify(18)</code>: Görüntüdeki noktalara bak. Parçalar tek tek oynatılır; kımıldayan nokta o parçanındır. Noktaların üstüne gelince sahnede ait olduğu parça parlar.',
        '<code>align()</code> her parçayı eğip odaklar: bulanık altıgen lekeler küçük, keskin noktalara dönüşür.',
        '<code>stack()</code> 18 noktayı tek bir yere taşır. <code>phase()</code> parçaların yüksekliklerini eşitler; ışık dalgaları aynı adımda gelince yıldız keskinleşir.',
        'Çalıştırdıktan sonra <code>hata</code> kaydırıcısıyla kalan yüzey hatasını değiştir: 300 nm’de yıldızın nasıl dağıldığına, 20 nm’de nasıl keskinleştiğine bak.',
      ],
      more: '**Strehl oranı**, bir yıldız görüntüsünün kusursuz teleskobun vereceği görüntüye ne kadar benzediğini gösterir (1 = kusursuz). Burada yaklaşık olarak <code>exp(−(2π·hata/λ)²)</code> ile hesaplanıyor; λ = 2 µm. Hata dalga boyunun yirmide birinin altına inince görüntü neredeyse kusursuz olur.<br><br>8 kollu ışınım nereden geliyor? Altıgen parçaların kenarları 6 büyük kolu, ikincil aynayı tutan dikey kol ise 2 küçük yatay kolu oluşturur.',
    },
    specs: {
      rows: [
        ['Aktüatör (ana ayna parçası başına)', '7 (6 konum + 1 eğrilik)'],
        ['Aktüatör (ikincil ayna)', '6'],
        ['Hizalama hassasiyeti', 'onlarca nanometre'],
        ['Kılavuz hedef', 'HD 84406 (Büyükayı)'],
        ['İnce eşleştirme tamam', '11 Mart 2022'],
        ['Kullanılan kamera', 'NIRCam'],
        ['Arka yapı kararlılığı', '32 nm'],
      ],
      sources: [sources.mirrors, sources.factSheet],
    },
  },

  params: {
    hata: { type: 'range', label: 'hata', min: 0, max: 5, step: 1, value: 4, fmt: (v) => `${HATA[v]} nm` },
  },
  code: [
    'target("HD 84406");     // parlak, yalnız bir yıldız',
    'identify(18);           // hangi nokta hangi parça?',
    'align();                // her noktayı odakla',
    'stack();                // 18 görüntüyü üst üste koy',
    'phase("kaba"); phase("ince");',
    ['const hata = ', { p: 'hata' }, ';  // kalan yüzey hatası'],
  ],

  setup(env, params) {
    const { model, monitor } = env;
    const mon = monitor.open({ title: 'GÖRÜNTÜ', sub: '· NIRCam · HD 84406', size: 'lg', aspect: 16 / 10, chip: 'İLK IŞIK' });
    const segs = model.segments;
    const r = rng(318);
    const W = mon.w;
    const H = mon.h;

    // Parça adları: iç halka A, köşeler B, kenarlar C
    const names = nameSegments(segs);
    // Hizasız başlangıç: küçük rastgele eğimler
    const offs = segs.map(() => ({ rx: (r() - 0.5) * 0.12, ry: (r() - 0.5) * 0.12, z: (r() - 0.5) * 0.18 }));
    const home = segs.map((s) => ({ rx: s.group.rotation.x, ry: s.group.rotation.y, z: s.group.position.z }));
    const scattered = segs.map(() => ({ x: W * (0.1 + r() * 0.8), y: H * (0.14 + r() * 0.72) }));
    const k = H * 0.085;
    const hexArr = segs.map((s) => ({ x: W / 2 + (s.col / 1.32) * k * 1.05, y: H / 2 - (s.row / 1.32) * k * 1.05 }));
    const bg = Array.from({ length: 40 }, () => ({ x: r() * W, y: r() * H, a: 0.1 + r() * 0.3 }));
    const speck = Array.from({ length: 60 }, () => ({ a: r() * Math.PI * 2, d: 6 + r() * 34, s: 0.6 + r() * 1.6 }));

    const st = {
      mon,
      mis: 1, // 3D hizasızlık 1 → 0
      arrange: 0, // dağınık → altıgen dizilim
      focus: 0, // bulanık → odaklı
      stack: 0, // → merkez
      sharp: 0.05, // üst üste geldikten sonraki keskinlik
      blink: new Float32Array(18),
      hover: -1,
      phaseName: 'İLK IŞIK · 18 BULANIK NOKTA',
      done: false,
      apply3D() {
        segs.forEach((s, i) => {
          const o = offs[i];
          s.group.rotation.x = home[i].rx + o.rx * st.mis;
          s.group.rotation.y = home[i].ry + o.ry * st.mis;
          s.group.position.z = home[i].z + o.z * st.mis;
        });
      },
      draw() {
        const c = mon.ctx;
        c.fillStyle = '#020308';
        c.fillRect(0, 0, W, H);
        for (const b of bg) {
          c.fillStyle = `rgba(200,210,255,${b.a})`;
          c.fillRect(b.x, b.y, 1.3, 1.3);
        }
        const rad = lerp(17, 3.2, st.focus);
        if (st.stack < 1) {
          segs.forEach((s, i) => {
            const a = scattered[i];
            const b = hexArr[i];
            let x = lerp(a.x, b.x, st.arrange);
            let y = lerp(a.y, b.y, st.arrange);
            x = lerp(x, W / 2, st.stack);
            y = lerp(y, H / 2, st.stack);
            const hl = Math.max(st.blink[i], st.hover === i ? 1 : 0);
            hexBlob(c, x, y, rad * (1 + hl * 0.25), hl, 1 - st.stack * 0.6);
            if (hl > 0.5 && st.stack === 0) {
              c.fillStyle = 'rgba(76,195,240,.95)';
              c.font = '500 13px "DM Mono", monospace';
              c.fillText(names[i], x + rad + 4, y - rad - 2);
            }
            s.screen = { x, y, r: rad };
          });
        }
        if (st.stack > 0.6) psf(c, W / 2, H / 2, st.sharp, (st.stack - 0.6) / 0.4, speck);
        // HUD
        c.fillStyle = 'rgba(232,232,228,.75)';
        c.font = '500 12px "DM Mono", monospace';
        c.fillText(st.phaseName, 14, 22);
        c.fillStyle = 'rgba(169,180,190,.6)';
        c.fillText(`NIRCam · λ = 2 µm`, 14, H - 14);
        if (st.done) c.fillText(`Strehl ≈ %${Math.round(st.sharp * 100)}`, W - 150, H - 14);
      },
      live(key) {
        if (key !== 'hata') return;
        if (!st.done) {
          mon.setFoot('Kaydırıcının etkisini görmek için önce hizalamayı çalıştır (▶).');
          return;
        }
        st.sharp = strehl(HATA[params.hata.value]);
        st.updateFoot();
        st.draw();
      },
      updateFoot() {
        const e = HATA[params.hata.value];
        mon.setFoot(`Kalan hata <b>${e} nm</b> · Strehl <b>%${Math.round(strehl(e) * 100)}</b> · ${strehl(e) > 0.8 ? 'keskin ✓' : strehl(e) > 0.3 ? 'dağınık' : 'çok bulanık'}`);
      },
      reset() {
        st.mis = 1;
        st.arrange = 0;
        st.focus = 0;
        st.stack = 0;
        st.sharp = 0.05;
        st.done = false;
        st.phaseName = 'İLK IŞIK · 18 BULANIK NOKTA';
        st.blink.fill(0);
        model.segGlow.fill(0);
        st.apply3D();
        st.draw();
        mon.chip('İLK IŞIK');
        mon.setFoot('Noktaların üstüne gel: her biri aynanın bir parçasından geliyor.');
      },
      onStop() {
        model.segGlow.fill(0);
        st.blink.fill(0);
        st.draw();
      },
      names,
    };

    // Monitörde noktanın üstüne gelince 3D parçayı parlat
    const toCanvas = (e) => {
      const rc = mon.canvas.getBoundingClientRect();
      return { x: ((e.clientX - rc.left) / rc.width) * W, y: ((e.clientY - rc.top) / rc.height) * H };
    };
    mon.canvas.addEventListener('mousemove', (e) => {
      if (st.stack > 0) return;
      const p = toCanvas(e);
      let best = -1;
      let bd = 1e9;
      segs.forEach((s, i) => {
        if (!s.screen) return;
        const d = Math.hypot(s.screen.x - p.x, s.screen.y - p.y);
        if (d < s.screen.r + 10 && d < bd) {
          bd = d;
          best = i;
        }
      });
      if (best !== st.hover) {
        if (st.hover >= 0) model.segGlow[st.hover] = 0;
        st.hover = best;
        if (best >= 0) model.segGlow[best] = 1;
        st.draw();
      }
    });
    mon.canvas.addEventListener('mouseleave', () => {
      if (st.hover >= 0) model.segGlow[st.hover] = 0;
      st.hover = -1;
      st.draw();
    });

    env.onDispose(() => {
      model.segGlow.fill(0);
      segs.forEach((s, i) => {
        s.group.rotation.x = home[i].rx;
        s.group.rotation.y = home[i].ry;
        s.group.position.z = home[i].z;
      });
    });
    st.reset();
    return st;
  },

  async run(ctx, st) {
    const { model } = ctx.env;
    st.reset();
    ctx.line(1);
    ctx.clock('ŞUB 2022');
    ctx.log('target("HD 84406")', 'Büyükayı takımyıldızında parlak, yalnız bir yıldız. NIRCam’de 18 ayrı, bulanık görüntü var.');
    await ctx.wait(1200);

    // 1) Tanıma
    ctx.line(2);
    st.phaseName = 'PARÇA TANIMA';
    st.mon.chip('TANIMA', 'live');
    ctx.log('identify(18)', 'Parçalar tek tek oynatılıyor; görüntüde kımıldayan nokta o parçanın.');
    for (let i = 0; i < 18; i++) {
      model.segGlow.fill(0);
      st.blink.fill(0);
      model.segGlow[i] = 1;
      st.blink[i] = 1;
      st.draw();
      if (i % 6 === 5) ctx.log(`segment ${st.names[i]} → nokta ${i + 1}`, `${i + 1}/18 parça eşleşti.`);
      await ctx.wait(170);
    }
    model.segGlow.fill(0);
    st.blink.fill(0);
    ctx.log('arrange("altıgen")', 'Noktalar aynanın şekline göre diziliyor (Şubat 2022’deki ünlü görüntü).');
    await ctx.tween(1600, (k) => {
      st.arrange = k;
      st.draw();
    });

    // 2) Hizalama
    ctx.line(3);
    st.phaseName = 'PARÇA HİZALAMA';
    st.mon.chip('HİZALAMA', 'live');
    ctx.log('align()', 'Her parça aktüatörlerle eğilip odaklanıyor; lekeler keskin noktalara dönüşüyor.');
    await ctx.tween(2200, (k) => {
      st.focus = k;
      st.mis = 1 - k * 0.7;
      st.apply3D();
      st.draw();
    });

    // 3) Üst üste
    ctx.line(4);
    st.phaseName = 'ÜST ÜSTE KOYMA';
    ctx.log('stack()', '18 görüntü tek bir noktaya taşınıyor.');
    await ctx.tween(2000, (k) => {
      st.stack = k;
      st.mis = 0.3 - k * 0.15;
      st.apply3D();
      st.draw();
    });
    st.sharp = 0.08;
    st.draw();

    // 4) Eşleştirme
    ctx.line(5);
    ctx.clock('MAR 2022');
    st.phaseName = 'KABA EŞLEŞTİRME';
    ctx.log('phase("kaba")', 'Parçaların yükseklik farkları ölçülüyor ve mikronların altına indiriliyor.');
    await ctx.tween(1800, (k) => {
      st.sharp = lerp(0.08, 0.45, k);
      st.mis = lerp(0.15, 0.05, k);
      st.apply3D();
      st.draw();
    });
    st.phaseName = 'İNCE EŞLEŞTİRME';
    ctx.log('phase("ince")', '11 Mart 2022: dalga cephesi hatası onlarca nanometreye indi.');
    const target = strehl(HATA[ctx.params.hata]);
    await ctx.tween(2000, (k) => {
      st.sharp = lerp(0.45, target, k);
      st.mis = lerp(0.05, 0, k);
      st.apply3D();
      st.draw();
    });

    ctx.line(6);
    st.done = true;
    st.phaseName = 'HİZALANDI';
    st.mon.chip('KESKİN', 'ok');
    st.updateFoot();
    st.draw();
    ctx.log(`hata = ${HATA[ctx.params.hata]} nm`, `Strehl ≈ %${Math.round(target * 100)}. 8 kollu ışınım: 6 kol altıgen kenarlardan, 2 küçük yatay kol dikey destek kolundan.`, 'ok');
    ctx.log('done', 'Webb artık tek bir 6,5 m’lik ayna gibi çalışıyor. Şimdi hata kaydırıcısıyla oyna.', 'done');
    return true;
  },
};

// ---------- çizim yardımcıları ----------
function hexBlob(c, x, y, r, hl, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  const col = hl > 0 ? '120,205,245' : '255,236,200';
  g.addColorStop(0, `rgba(${col},${0.95 * alpha})`);
  g.addColorStop(0.7, `rgba(${col},${0.55 * alpha})`);
  g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath();
  c.fill();
}

function psf(c, x, y, s, alpha, speck) {
  c.save();
  c.globalAlpha = clamp(alpha, 0, 1);
  // hale (dağınık ışık)
  const haloR = lerp(60, 18, s);
  const h = c.createRadialGradient(x, y, 0, x, y, haloR);
  h.addColorStop(0, `rgba(255,236,200,${0.55 * (1 - s) + 0.2})`);
  h.addColorStop(1, 'rgba(255,236,200,0)');
  c.fillStyle = h;
  c.beginPath();
  c.arc(x, y, haloR, 0, Math.PI * 2);
  c.fill();
  // benekler (eşleşmemiş dalga cephesi)
  if (s < 0.7) {
    for (const p of speck) {
      c.fillStyle = `rgba(255,240,215,${(0.7 - s) * 0.7})`;
      c.beginPath();
      c.arc(x + Math.cos(p.a) * p.d * (1.2 - s), y + Math.sin(p.a) * p.d * (1.2 - s), p.s, 0, Math.PI * 2);
      c.fill();
    }
  }
  // ışınım kolları: 6 büyük + 2 küçük yatay
  const L = 30 + 190 * s;
  const spikes = [
    [Math.PI / 2, L, 2.2],
    [Math.PI / 6, L * 0.92, 2],
    [(5 * Math.PI) / 6, L * 0.92, 2],
    [0, L * 0.38, 1.2],
  ];
  for (const [ang, len, wdt] of spikes) {
    const dx = Math.cos(ang) * len;
    const dy = Math.sin(ang) * len;
    const g = c.createLinearGradient(x - dx, y - dy, x + dx, y + dy);
    g.addColorStop(0, 'rgba(255,240,215,0)');
    g.addColorStop(0.5, `rgba(255,245,225,${0.85 * s})`);
    g.addColorStop(1, 'rgba(255,240,215,0)');
    c.strokeStyle = g;
    c.lineWidth = wdt;
    c.beginPath();
    c.moveTo(x - dx, y - dy);
    c.lineTo(x + dx, y + dy);
    c.stroke();
  }
  // çekirdek
  const coreR = lerp(22, 5, s);
  const core = c.createRadialGradient(x, y, 0, x, y, coreR);
  core.addColorStop(0, 'rgba(255,255,255,1)');
  core.addColorStop(0.4, `rgba(255,244,220,${0.6 + 0.4 * s})`);
  core.addColorStop(1, 'rgba(255,230,190,0)');
  c.fillStyle = core;
  c.beginPath();
  c.arc(x, y, coreR, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function nameSegments(segs) {
  const out = new Array(segs.length);
  const groups = { A: [], B: [], C: [] };
  segs.forEach((s, i) => {
    const d = Math.hypot(s.col, s.row);
    const ang = Math.atan2(s.col, s.row); // tepeden saat yönünde
    const g = d < 1.6 ? 'A' : d > 2.5 ? 'B' : 'C';
    groups[g].push({ i, ang: (ang + Math.PI * 2) % (Math.PI * 2) });
  });
  for (const [g, arr] of Object.entries(groups)) {
    arr.sort((a, b) => a.ang - b.ang).forEach((x, k) => (out[x.i] = `${g}${k + 1}`));
  }
  return out;
}

export { tr };
