// Ders 4 — Hedefe kilitlen: görüş bölgesi (85°–135°), dönüş, yıldız izleyici ve FGS ile kilitlenme.
import * as THREE from 'three';
import { rng, clamp, lerp, tr, sources } from './util.js';

const DEG = Math.PI / 180;
// Örnek hedefler: ε = Güneş’e açı (bugün için örnek değerler), az = Güneş ekseni etrafındaki yön
const TARGETS = {
  karina: { name: 'Karina Bulutsusu', e: 112, az: 35 },
  halka: { name: 'Güney Halka Bulutsusu', e: 95, az: -55 },
  stephan: { name: 'Stephan Beşlisi', e: 88, az: 110 },
  derin: { name: 'Derin alan (GOODS-S)', e: 128, az: 170 },
  jupiter: { name: 'Jüpiter', e: 62, az: -120 },
  mars: { name: 'Mars', e: 152, az: 75 },
};
const inFoR = (e) => e >= 85 && e <= 135;
const dirOf = (t, r = 15) => {
  const e = t.e * DEG;
  const a = t.az * DEG;
  return new THREE.Vector3(Math.sin(e) * Math.sin(a) * r, -Math.cos(e) * r, Math.sin(e) * Math.cos(a) * r);
};

export default {
  id: 'kilit',
  title: 'Hedefe kilitlen',
  view: { theta: 0.95, phi: 1.4, zoom: 0.82, target: [0, 0.5, 0], labels: 'tags', only: ['bus', 'sunshield'] },
  thumb: { theta: 0.95, phi: 1.3, zoom: 1.2, target: [0, 2, 0], attitude: -0.35 },

  tabs: {
    overview: {
      title: 'Doğru yere bak, kıpırdama',
      text: 'Webb her yöne bakamaz: güneş kalkanı aynayı hep gölgede tutmalı. Bu yüzden teleskop yalnızca Güneş’e 85° ile 135° arası açıdaki bir gökyüzü bandına bakabilir. Hedef bu banttaysa Webb {{reaksiyon|reaksiyon tekerleriyle}} döner, sonra bir {{kilavuz|kılavuz yıldıza}} kilitlenip saatlerce kıpırdamadan durur.',
      bullets: [
        ['sun', 'Görüş bölgesi: Güneş’e 85°–135°; herhangi bir anda gökyüzünün yaklaşık %39’u'],
        ['rotL', 'Dönüş yakıtla değil, hızı değişen tekerleklerle yapılır; 90°’lik dönüş bir saatten kısa sürer'],
        ['target', 'İnce yönlendirme sensörü (FGS) her 64 ms’de ölçüm yapar; titreşim yaklaşık 1 mili açı saniyesi'],
      ],
      more: 'Webb Güneş’in çevresinde dolanırken bu bant da gökyüzünde günde yaklaşık 1° kayar; altı ayda bütün gökyüzü taranmış olur. Ekliptiğin kutuplarına yakın küçük bölgeler ise yıl boyu görülebilir: bunlara **sürekli görüş bölgesi** denir.<br><br>Güneş ışığının basıncı dev kalkanı hafifçe iter. Bu itme reaksiyon tekerlerinde açısal momentum biriktirir. Arka denge kanadı bu etkiyi azaltır; biriken momentum ara sıra iticilerle boşaltılır.',
    },
    parts: {
      head: ['SİSTEM', 'NEREDE', 'GÖREVİ'],
      rows: [
        ['Reaksiyon tekerleri', 'Uzay aracı gövdesi', 'Teleskobu yakıt harcamadan döndürür'],
        ['Yıldız izleyiciler (2)', 'Gövde', 'Bilinen yıldızlara bakıp kaba yönü bulur (~8″)'],
        ['Jiroskoplar', 'Gövde', 'Dönüş hızını ölçer'],
        ['FGS', 'Bilim aletleri bölmesi', 'Kılavuz yıldızı 64 ms’de bir ölçer'],
        ['Hassas yönlendirme aynası', 'Arka optik', 'Küçük titreşimleri anında düzeltir'],
        ['İticiler', 'Gövde', 'Yörünge düzeltmesi ve momentum boşaltma'],
      ],
    },
    how: {
      intro: 'Sahnede camgöbeği bant Webb’in o an bakabileceği gökyüzünü, alttaki sarı ışık Güneş’i gösteriyor. Noktalar örnek hedefler.',
      steps: [
        '<code>check_sun_angle()</code> hedefin Güneş’e açısını (ε) kontrol eder. 85°’den küçükse Güneş aynayı görür; 135°’den büyükse kalkan doğru açıda tutulamaz.',
        '<code>slew()</code> teleskobu reaksiyon tekerleriyle döndürür. Ardından yıldız izleyiciler yönü yaklaşık 8 açı saniyesi içinde doğrular.',
        '<code>fgs.acquire()</code> ve <code>fgs.track()</code> kılavuz yıldızı bulur ve kilitlenir. GÖRÜNTÜ penceresindeki grafik yönelim hatasının saniyeler içinde binlerce kat küçüldüğünü gösterir.',
        'Önce <b>Jüpiter</b> ya da <b>Mars</b>’ı seçip ▶’e bas; neden reddedildiğini oku. Sonra bant içindeki bir hedefi dene.',
      ],
      more: 'Buradaki açı değerleri örnektir; gerçek açılar Dünya’nın Güneş çevresindeki konumuna göre gün gün değişir. Planlamacılar her gözlemi hedefin bant içinde kaldığı günlere yerleştirir.',
    },
    specs: {
      rows: [
        ['Görüş bölgesi', 'Güneş’e 85° – 135°'],
        ['Anlık erişilebilir gökyüzü', '≈ %39'],
        ['Kaba yönelim (FGS öncesi)', '≈ 8″ (1σ)'],
        ['FGS güncelleme aralığı', '64 ms'],
        ['Yönelim kararlılığı (ölçülen)', '≈ 1 mas'],
        ['90° dönüş', '< 60 dakika'],
        ['Yıldız izleyici', '2 adet · ~16° görüş'],
      ],
      sources: [sources.jdoxFor, sources.jdoxAcs, sources.commissioning],
    },
  },

  params: {
    hedef: {
      type: 'select',
      label: 'hedef',
      value: 'jupiter',
      options: Object.entries(TARGETS).map(([k, t]) => [k, `${t.name} · ${t.e}°`]),
    },
  },
  code: [
    ['const hedef = ', { p: 'hedef' }, ';'],
    'check_sun_angle(hedef);   // 85°–135° arası mı?',
    'slew(hedef);              // reaksiyon tekerleri',
    'star_trackers.verify();   // kaba yön: ±8″',
    'fgs.acquire();            // kılavuz yıldızı bul',
    'fgs.track();              // her 64 ms’de düzelt',
  ],

  setup(env, params) {
    const { model, props, monitor } = env;
    model.attitude.rotation.order = 'YXZ';
    const mon = monitor.open({ title: 'GÖRÜNTÜ', sub: '· FGS KILAVUZ', size: 'sm', aspect: 16 / 11, chip: 'BEKLEMEDE' });

    // Güneş
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('#ffd27a'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sun.position.set(0, -12, 0);
    sun.scale.set(7, 7, 1);
    props.add(sun);
    const sunLabel = textSprite('GÜNEŞ', '#ffd27a');
    sunLabel.position.set(0, -15.6, 0);
    props.add(sunLabel);
    const rays = new THREE.Group();
    const rayMat = new THREE.LineBasicMaterial({ color: 0xffc85a, transparent: true, opacity: 0.22 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -11, 0), new THREE.Vector3(Math.cos(a) * 6, -0.3, Math.sin(a) * 8)]);
      rays.add(new THREE.Line(g, rayMat));
    }
    props.add(rays);

    // Görüş bölgesi bandı: Güneş’ten 85°–135° → +Y’den 45°–95°
    const band = new THREE.Mesh(
      new THREE.SphereGeometry(15, 72, 6, 0, Math.PI * 2, 45 * DEG, 50 * DEG),
      new THREE.MeshBasicMaterial({ color: 0x009bdb, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }),
    );
    props.add(band);
    for (const th of [45, 95]) {
      const rr = 15 * Math.sin(th * DEG);
      const y = 15 * Math.cos(th * DEG);
      const pts = Array.from({ length: 97 }, (_, i) => new THREE.Vector3(Math.cos((i / 96) * Math.PI * 2) * rr, y, Math.sin((i / 96) * Math.PI * 2) * rr));
      props.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x4cc3f0, transparent: true, opacity: 0.55 })));
    }

    // Hedef işaretleri
    const markers = {};
    for (const [k, t] of Object.entries(TARGETS)) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(inFoR(t.e) ? '#4cc3f0' : '#f64137'), transparent: true, depthWrite: false }));
      m.position.copy(dirOf(t));
      m.scale.set(1.3, 1.3, 1);
      props.add(m);
      const lbl = textSprite(t.name, inFoR(t.e) ? '#a9dff5' : '#ff8a82', 22);
      lbl.position.copy(dirOf(t, 16.6));
      props.add(lbl);
      markers[k] = { m, lbl };
    }

    // Bakış ekseni (teleskobun +Z yönü)
    const boreGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 6.15, 0.5), new THREE.Vector3(0, 6.15, 15.5)]);
    const boreMat = new THREE.LineDashedMaterial({ color: 0xe3b23c, dashSize: 0.5, gapSize: 0.35, transparent: true, opacity: 0.9 });
    const bore = new THREE.Line(boreGeo, boreMat);
    bore.computeLineDistances();
    model.attitude.add(bore);
    // Seçili hedefe önizleme çizgisi
    const aimGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const aim = new THREE.Line(aimGeo, new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.3, gapSize: 0.4, transparent: true, opacity: 0.5 }));
    props.add(aim);
    env.onDispose(() => {
      model.attitude.remove(bore);
      boreGeo.dispose();
      boreMat.dispose();
      model.attitude.rotation.set(0, 0, 0);
    });

    // FGS görünümü
    const r = rng(44);
    const field = Array.from({ length: 70 }, () => ({ x: r() * 2 - 1, y: r() * 2 - 1, m: r() }));
    const st = {
      mon,
      drift: { x: 0, y: 0 },
      speed: 0,
      err: [], // yönelim hatası geçmişi (mas)
      errNow: 8000,
      box: 0, // arama kutusu 1 → kilit
      locked: false,
      phase: 'BEKLEMEDE',
      highlight() {
        const k = params.hedef.value;
        const t = TARGETS[k];
        for (const [kk, mm] of Object.entries(markers)) {
          const s = kk === k ? 2.2 : 1.3;
          mm.m.scale.set(s, s, 1);
          mm.lbl.material.opacity = kk === k ? 1 : 0.55;
        }
        const p = dirOf(t);
        aimGeo.setFromPoints([new THREE.Vector3(0, 6.15, 0), p]);
        aim.computeLineDistances();
        mon.setFoot(`${t.name}: ε = <b>${t.e}°</b> · ${inFoR(t.e) ? '<b style="color:#4cc3f0">görüş bölgesinde ✓</b>' : '<b style="color:#f64137">bölge dışında ✕</b>'}`);
      },
      live() {
        st.highlight();
      },
      draw(dt = 0) {
        const c = mon.ctx;
        const W = mon.w;
        const H = mon.h;
        const fh = H * 0.68;
        c.fillStyle = '#020308';
        c.fillRect(0, 0, W, H);
        // yıldız alanı
        st.drift.x += st.speed * dt * 0.9;
        st.drift.y += st.speed * dt * 0.35;
        const jit = st.locked ? 0.15 : st.box > 0 ? 2.5 : 0;
        for (const s of field) {
          let x = ((s.x * 0.5 + 0.5 + st.drift.x) % 1 + 1) % 1;
          let y = ((s.y * 0.5 + 0.5 + st.drift.y) % 1 + 1) % 1;
          c.fillStyle = `rgba(220,230,255,${0.25 + s.m * 0.6})`;
          if (st.speed > 0.05) {
            c.fillRect(x * W - st.speed * 30, y * fh, st.speed * 30 + 1.5, 1.2);
          } else c.fillRect(x * W, y * fh, 1.4 + s.m, 1.4 + s.m);
        }
        // kılavuz yıldız
        const gx = W / 2 + (Math.random() - 0.5) * jit;
        const gy = fh / 2 + (Math.random() - 0.5) * jit;
        if (st.speed < 0.05) {
          const g = c.createRadialGradient(gx, gy, 0, gx, gy, 9);
          g.addColorStop(0, 'rgba(255,255,255,1)');
          g.addColorStop(1, 'rgba(255,240,210,0)');
          c.fillStyle = g;
          c.beginPath();
          c.arc(gx, gy, 9, 0, Math.PI * 2);
          c.fill();
        }
        // artı işareti + arama kutusu
        c.strokeStyle = st.locked ? 'rgba(76,195,240,.9)' : 'rgba(227,178,60,.8)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(W / 2 - 18, fh / 2);
        c.lineTo(W / 2 - 6, fh / 2);
        c.moveTo(W / 2 + 6, fh / 2);
        c.lineTo(W / 2 + 18, fh / 2);
        c.moveTo(W / 2, fh / 2 - 18);
        c.lineTo(W / 2, fh / 2 - 6);
        c.moveTo(W / 2, fh / 2 + 6);
        c.lineTo(W / 2, fh / 2 + 18);
        c.stroke();
        if (st.box > 0) {
          const b = lerp(24, 150, st.box);
          c.setLineDash([4, 4]);
          c.strokeRect(W / 2 - b / 2, fh / 2 - b / 2, b, b);
          c.setLineDash([]);
        }
        c.fillStyle = 'rgba(232,232,228,.75)';
        c.font = '500 12px "DM Mono", monospace';
        c.fillText(st.phase, 12, 20);
        // hata grafiği (log ölçek)
        const gy0 = fh + 8;
        const gh = H - gy0 - 8;
        c.fillStyle = 'rgba(0,50,71,.35)';
        c.fillRect(0, fh, W, H - fh);
        c.strokeStyle = 'rgba(232,232,228,.08)';
        const ys = (v) => gy0 + gh - (Math.log10(clamp(v, 0.5, 20000)) + 0.3) / 4.6 * gh;
        for (const v of [1, 10, 100, 1000, 10000]) {
          c.beginPath();
          c.moveTo(40, ys(v));
          c.lineTo(W, ys(v));
          c.stroke();
          c.fillStyle = 'rgba(169,180,190,.6)';
          c.font = '400 10px "DM Mono", monospace';
          c.fillText(v >= 1000 ? `${v / 1000}″` : `${v} mas`, 4, ys(v) + 3);
        }
        if (st.err.length > 1) {
          c.strokeStyle = st.locked ? '#4cc3f0' : '#e3b23c';
          c.lineWidth = 1.6;
          c.beginPath();
          st.err.forEach((v, i) => {
            const x = 44 + (i / 199) * (W - 50);
            if (i === 0) c.moveTo(x, ys(v));
            else c.lineTo(x, ys(v));
          });
          c.stroke();
        }
      },
      pushErr(v) {
        st.errNow = v;
        st.err.push(v * (0.8 + Math.random() * 0.4));
        if (st.err.length > 200) st.err.shift();
      },
      onStop() {
        st.speed = 0;
        st.box = 0;
      },
    };
    let acc = 0;
    env.loop((dt) => {
      acc += dt;
      if (acc > 0.05) {
        st.pushErr(st.errNow);
        acc = 0;
      }
      st.draw(dt);
    });
    st.highlight();
    return st;
  },

  async run(ctx, st) {
    const { model } = ctx.env;
    const k = ctx.params.hedef;
    const t = TARGETS[k];
    st.locked = false;
    st.box = 0;
    st.err = [];
    st.errNow = 20000;
    st.phase = 'BEKLEMEDE';
    st.mon.chip('HAZIRLIK', 'live');

    ctx.line(1);
    ctx.log(`hedef = "${t.name}"`, `Seçilen hedef. Güneş’e açısı ε = ${t.e}°.`);
    await ctx.wait(700);
    ctx.line(2);
    if (!inFoR(t.e)) {
      const why =
        t.e < 85
          ? 'Güneş’e çok yakın: teleskop bu yöne dönerse Güneş ışığı kalkanın kenarından aynaya ve aletlere ulaşır.'
          : 'Güneş’e göre çok “arkada”: bu açıda kalkan teleskobu gölgede tutacak biçimde eğilemez.';
      ctx.log(`check_sun_angle → ε = ${t.e}° ✕`, `${why} İzin verilen aralık 85°–135°.`, 'err');
      ctx.log('abort()', 'Gözlem reddedildi. Bant içinde (camgöbeği) bir hedef seç ve tekrar dene.', 'warn');
      st.mon.chip('REDDEDİLDİ', 'live');
      return false;
    }
    ctx.log(`check_sun_angle → ε = ${t.e}° ✓`, 'Hedef görüş bölgesinde; kalkan teleskobu gölgede tutabilir.', 'ok');
    await ctx.wait(600);

    // Dönüş
    ctx.line(3);
    st.phase = 'DÖNÜŞ';
    const from = { x: model.attitude.rotation.x, y: model.attitude.rotation.y };
    const to = { x: -(t.e - 90) * DEG, y: t.az * DEG };
    let dy = to.y - from.y;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const angle = Math.round(Math.hypot((to.x - from.x) / DEG, dy / DEG));
    ctx.log('slew()', `Reaksiyon tekerleri hızlanıyor; teleskop ters yöne dönüyor. Dönüş ≈ ${angle}° (gerçekte yaklaşık ${Math.max(5, Math.round(angle * 0.6))} dk).`);
    await ctx.tween(3600, (q) => {
      model.attitude.rotation.x = lerp(from.x, to.x, q);
      model.attitude.rotation.y = from.y + dy * q;
      st.speed = Math.sin(q * Math.PI) * 0.9;
      st.errNow = 20000;
    });
    st.speed = 0;

    ctx.line(4);
    st.phase = 'YILDIZ İZLEYİCİ';
    ctx.log('star_trackers.verify()', 'Yıldız izleyiciler bilinen yıldızları tanıyor: yön yaklaşık 8 açı saniyesi içinde doğru.');
    await ctx.tween(1200, (q) => (st.errNow = lerp(20000, 8000, q)));

    ctx.line(5);
    st.phase = 'FGS · ARAMA';
    ctx.log('fgs.acquire()', 'İnce yönlendirme sensörü kılavuz yıldızı arıyor…');
    await ctx.tween(2200, (q) => {
      st.box = 1 - q * 0.85;
      st.errNow = lerp(8000, 120, q);
    });

    ctx.line(6);
    st.phase = 'FGS · KİLİTLİ';
    st.locked = true;
    st.box = 0;
    st.mon.chip('KİLİTLİ', 'ok');
    ctx.log('fgs.track()', 'Kılavuz yıldızın konumu her 64 ms’de ölçülüyor; hassas yönlendirme aynası küçük titreşimleri düzeltiyor.', 'ok');
    await ctx.tween(1600, (q) => (st.errNow = lerp(120, 1, q)), (x) => 1 - Math.pow(1 - x, 4));
    ctx.log('pointing ≈ 1 mas', `${t.name} üzerine kilitlendi. Kararlılık ≈ 1 mili açı saniyesi: yaklaşık 16 km uzaktaki bir saç telinin kalınlığı kadar.`, 'done');
    return true;
  },
};

// ---------- doku yardımcıları ----------
function glowTexture(color) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function textSprite(text, color = '#e8e8e4', px = 26) {
  const c = document.createElement('canvas');
  const x = c.getContext('2d');
  x.font = `600 ${px}px "Barlow Semi Condensed", sans-serif`;
  const w = Math.ceil(x.measureText(text).width) + 16;
  c.width = w;
  c.height = px + 12;
  x.font = `600 ${px}px "Barlow Semi Condensed", sans-serif`;
  x.fillStyle = color;
  x.textBaseline = 'middle';
  x.fillText(text, 8, c.height / 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
  const k = 0.034;
  s.scale.set(c.width * k, c.height * k, 1);
  s.renderOrder = 10;
  return s;
}
export { glowTexture, tr };
