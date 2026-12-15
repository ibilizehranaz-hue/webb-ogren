// Ders 10 — L2 ve eve veri: yörünge, Derin Uzay Ağı ve veri indirme.
import * as THREE from 'three';
import { clamp, lerp, tr, sources } from './util.js';
import { glowTexture, textSprite } from './l04-kilit.js';

const DEG = Math.PI / 180;
const STATIONS = {
  goldstone: { name: 'Goldstone', place: 'Kaliforniya, ABD', lon: -116.9, lat: 35.4 },
  madrid: { name: 'Madrid', place: 'İspanya', lon: -4.2, lat: 40.4 },
  canberra: { name: 'Kanberra', place: 'Avustralya', lon: 149.0, lat: -35.4 },
};
const RATES = [
  [0.875, '0,875 MB/s'],
  [1.75, '1,75 MB/s'],
  [3.5, '3,5 MB/s'],
];
const SSR_GB = 65; // ≈ bilim verisi kapasitesi (STScI)
const EARTH = new THREE.Vector3(4, 2, 0);
const L2 = new THREE.Vector3(13, 2, 0);

export default {
  id: 'l2',
  title: 'L2 ve eve veri',
  view: { theta: 0.25, phi: 1.12, zoom: 0.95, target: [2.2, 1.6, 0], labels: 'off' },
  thumb: { theta: 2.2, phi: 1.85, zoom: 1.9, target: [0, -1.8, 0], highlight: 'antenna' },

  tabs: {
    overview: {
      title: '1,5 milyon km öteden haber',
      text: 'Webb, Dünya’nın etrafında değil, Güneş’in etrafında dolanır: Dünya’nın 1,5 milyon km “arkasındaki” {{l2|L2}} noktasının çevresinde. Burada Güneş, Dünya ve Ay hep aynı tarafta kalır; tek bir kalkan üçünü birden gölgeleyebilir. Webb her gün topladığı verileri {{dsn|Derin Uzay Ağı}}’nın dev antenleriyle Dünya’ya gönderir.',
      bullets: [
        ['orbit', 'L2 çevresinde ~6 ayda bir turlayan büyük bir {{halo|halo yörünge}}; Ay’ın yörüngesi büyüklüğünde'],
        ['antenna', 'Bilim verisi {{kaband|Ka-bant}} anteniyle saniyede 3,5 MB’a kadar iner'],
        ['globe', 'Kaliforniya, İspanya ve Avustralya’daki istasyonlar Dünya dönerken nöbetleşir'],
      ],
      more: 'L2 neden tam yerinde durmaz? L2 kararsız bir dengedir: tepedeki bir top gibi. Webb, bu noktanın etrafında dolanır ve birkaç haftada bir küçük itici ateşlemeleriyle yörüngesini düzeltir. Hubble 90 dakikada bir Dünya’nın gölgesine girip çıkarken, Webb’in görüşü kesintisizdir.<br><br>Fırlatmadan L2 yörüngesinin başına varmak yaklaşık 30 gün sürdü (24 Ocak 2022). Işık Webb’den Dünya’ya yaklaşık 5 saniyede ulaşır.',
    },
    parts: {
      head: ['SİSTEM', 'DEĞER', 'GÖREVİ'],
      rows: [
        ['antenna', '0,6 m · Ka-bant', 'Bilim verisini indirir'],
        ['Orta kazançlı anten', '0,2 m · S-bant', 'Komut alır, 40 kbps durum verisi gönderir'],
        ['Katı hâl kaydedici', '≈ 65 GB bilim verisi', 'İndirme sırasını bekleyen verileri saklar'],
        ['Derin Uzay Ağı', '3 istasyon', 'Kanberra, Madrid, Goldstone'],
      ],
    },
    how: {
      intro: 'Sahne ölçekli değildir: Güneş solda, ortada Dünya ve Ay’ın yörüngesi, sağda L2 ve çevresindeki halo yörüngede Webb. Dünya döndükçe istasyonlar Webb’i görür ya da göremez.',
      steps: [
        '<code>contact(istasyon)</code> seçilen istasyonun Webb’i görüp görmediğini kontrol eder. Görmüyorsa Dünya’nın dönüp istasyonu Webb’e çevirmesini bekler.',
        '<code>downlink(hız)</code> kaydedicideki veriyi Ka-bant anteniyle gönderir. Bir temas penceresi yaklaşık 4 saat sürer.',
        'Işık hızında bile sinyal yaklaşık 5 saniyede gelir; komutlar ise daha yavaş S-bant üzerinden gider.',
        'Önce Dünya’nın arka yüzündeki bir istasyonu seç, ▶’e bas ve bekle. Sonra hızı 0,875 MB/s’ye düşürüp aynı verinin ne kadar sürede indiğine bak.',
      ],
      more: 'Planlamacılar genellikle günde iki 4 saatlik temas penceresi ayırır; her pencerede en az 28,6 GB veri iner, yani günde ~57 GB. Webb komutların bir haftalığını önceden yükler, gerektiğinde günlük güncellemeler yapılır.',
    },
    specs: {
      rows: [
        ['L2 uzaklığı', '1,5 milyon km'],
        ['Halo yörünge turu', '≈ 6 ay'],
        ['L2’ye varış', '24 Ocak 2022'],
        ['Ka-bant hızları', '0,875 · 1,75 · 3,5 MB/s'],
        ['S-bant durum verisi', '40 kbps'],
        ['Kaydedici (bilim)', '≈ 65 GB'],
        ['Günlük veri', '≈ 57 GB (2 × 4 saat)'],
        ['Işık süresi', '≈ 5 s'],
      ],
      sources: [sources.orbit, sources.jdoxComm, sources.jdoxSsr],
    },
  },

  params: {
    istasyon: { type: 'select', label: 'istasyon', value: 'madrid', options: Object.entries(STATIONS).map(([k, s]) => [k, s.name]) },
    hiz: { type: 'select', label: 'hız', value: 3.5, options: RATES },
  },
  code: [
    ['const istasyon = ', { p: 'istasyon' }, ';  // Derin Uzay Ağı'],
    ['const hız = ', { p: 'hiz' }, ';      // Ka-bant'],
    'contact(istasyon);         // Webb görünüyor mu?',
    'downlink(kaydedici, hız);  // ≈ 4 saatlik pencere',
  ],

  setup(env, params) {
    const { model, props, monitor, stage } = env;
    model.root.visible = false;
    const floor = stage.scene.getObjectByName('floor');
    if (floor) floor.visible = false;
    env.onDispose(() => {
      model.root.visible = true;
      if (floor) floor.visible = true;
    });
    const mon = monitor.open({ title: 'VERİ BAĞLANTISI', sub: '· Ka-BANT', size: 'sm', aspect: 16 / 10, width: 380, chip: 'BEKLEMEDE' });

    // Güneş
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('#ffc85a'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sun.position.set(-15, 2, 0);
    sun.scale.set(9, 9, 1);
    props.add(sun);
    const lbl = (t, p, col) => {
      const s = textSprite(t, col, 26);
      s.position.copy(p);
      props.add(s);
      return s;
    };
    lbl('GÜNEŞ', new THREE.Vector3(-15, -2.2, 0), '#ffd27a');
    // Dünya (döner) + istasyonlar
    const earthTex = earthTexture();
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1.3, 48, 32), new THREE.MeshBasicMaterial({ map: earthTex }));
    earth.position.copy(EARTH);
    props.add(earth);
    const atm = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('#4cc3f0'), transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
    atm.scale.set(4.2, 4.2, 1);
    atm.position.copy(EARTH);
    props.add(atm);
    lbl('DÜNYA', new THREE.Vector3(EARTH.x, -0.6, 0), '#a9dff5');
    const stMarks = {};
    for (const [k, s] of Object.entries(STATIONS)) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe3b23c }));
      const phi = (90 - s.lat) * DEG;
      const th = (s.lon + 180) * DEG;
      m.position.set(-1.33 * Math.sin(phi) * Math.cos(th), 1.33 * Math.cos(phi), 1.33 * Math.sin(phi) * Math.sin(th));
      earth.add(m);
      stMarks[k] = m;
    }
    // Ay yörüngesi + Ay
    const moonOrbit = circle(3.0, 0x6e7c88, 0.5);
    moonOrbit.position.copy(EARTH);
    props.add(moonOrbit);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 14), new THREE.MeshBasicMaterial({ color: 0x9aa3b4 }));
    props.add(moon);
    // L2 ve halo yörünge
    const l2mark = new THREE.Group();
    const cross = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.5, 0, 0), new THREE.Vector3(0.5, 0, 0), new THREE.Vector3(0, -0.5, 0), new THREE.Vector3(0, 0.5, 0)]),
      new THREE.LineBasicMaterial({ color: 0x4cc3f0 }),
    );
    l2mark.add(cross);
    l2mark.position.copy(L2);
    props.add(l2mark);
    lbl('L2', new THREE.Vector3(L2.x + 0.9, L2.y + 0.6, 0), '#4cc3f0');
    const halo = new THREE.Group();
    halo.position.copy(L2);
    halo.rotation.set(0.35, 0, 0.25);
    const haloLine = ellipse(3.2, 2.0, 0x4cc3f0, 0.6);
    haloLine.rotation.y = Math.PI / 2;
    halo.add(haloLine);
    props.add(halo);
    // ölçü çizgisi
    const dim = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(EARTH.x, -1.8, 0), new THREE.Vector3(L2.x, -1.8, 0)]),
      new THREE.LineDashedMaterial({ color: 0xe8e8e4, dashSize: 0.25, gapSize: 0.2, transparent: true, opacity: 0.5 }),
    );
    dim.computeLineDistances();
    props.add(dim);
    lbl('1,5 milyon km', new THREE.Vector3((EARTH.x + L2.x) / 2, -2.4, 0), '#e8e8e4');
    lbl('150 milyon km (ölçekli değil)', new THREE.Vector3(-5.5, -2.4, 0), '#6e7c88');

    // Mini Webb: kalkanı Güneş’e dönük
    const mini = model.root.clone(true);
    mini.visible = true;
    env.onDispose(() => props.remove(mini)); // paylaşılan geometrileri silme
    mini.scale.setScalar(0.13);
    mini.rotation.set(0, 0, -Math.PI / 2);
    props.add(mini);
    const tag = lbl('WEBB', new THREE.Vector3(), '#e3b23c');
    // Sinyal ışını
    const beamGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const beam = new THREE.Line(beamGeo, new THREE.LineDashedMaterial({ color: 0xe3b23c, dashSize: 0.3, gapSize: 0.25, transparent: true, opacity: 0.9 }));
    props.add(beam);

    const tmp = new THREE.Vector3();
    const st = {
      mon,
      earthRot: 0.4,
      spin: 0.25, // rad/s görsel dönüş
      haloT: 0,
      ssr: 46, // GB
      sent: 0,
      linked: false,
      rate: params.hiz.value,
      // istasyon Webb’e bakıyor mu? (yüzey normali · Webb yönü)
      facing(k) {
        earth.rotation.y = st.earthRot;
        earth.updateMatrixWorld();
        stMarks[k].getWorldPosition(tmp);
        const n = tmp.clone().sub(EARTH).normalize();
        const toWebb = mini.position.clone().sub(EARTH).normalize();
        return n.dot(toWebb);
      },
      draw() {
        const c = mon.ctx;
        const W = mon.w;
        const H = mon.h;
        c.fillStyle = '#020308';
        c.fillRect(0, 0, W, H);
        c.font = '600 18px "Barlow Semi Condensed", sans-serif';
        c.fillStyle = '#e8e8e4';
        c.fillText('KATI HÂL KAYDEDİCİ', 24, 40);
        // kaydedici çubuğu
        const bx = 24;
        const by = 56;
        const bw = W - 48;
        c.fillStyle = 'rgba(232,232,228,.08)';
        c.fillRect(bx, by, bw, 34);
        c.fillStyle = '#e3b23c';
        c.fillRect(bx, by, (bw * st.ssr) / SSR_GB, 34);
        c.fillStyle = '#e8e8e4';
        c.font = '500 16px "DM Mono", monospace';
        c.fillText(`${tr(st.ssr, 1)} / ${SSR_GB} GB`, bx + 10, by + 23);
        // istasyonlar
        c.font = '600 18px "Barlow Semi Condensed", sans-serif';
        c.fillText('DERİN UZAY AĞI', 24, 136);
        let y = 166;
        for (const [k, s] of Object.entries(STATIONS)) {
          const f = st.facing(k);
          const vis = f > 0.15;
          const sel = k === params.istasyon.value;
          c.fillStyle = vis ? '#4cc3f0' : '#4a5560';
          c.beginPath();
          c.arc(34, y - 6, 7, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = sel ? '#e3b23c' : '#a9b4be';
          c.font = `${sel ? 600 : 500} 16px "DM Mono", monospace`;
          c.fillText(`${s.name.padEnd(10)} ${vis ? 'GÖRÜYOR' : 'göremiyor'}`, 52, y);
          y += 30;
        }
        // durum
        c.font = '500 16px "DM Mono", monospace';
        c.fillStyle = st.linked ? '#4cc3f0' : '#6e7c88';
        c.fillText(st.linked ? `▲ İNDİRİLİYOR ${RATES.find(([v]) => v === st.rate)?.[1] ?? ''}` : '— bağlantı yok', 24, H - 52);
        c.fillStyle = '#a9b4be';
        c.fillText(`gönderilen: ${tr(st.sent, 1)} GB · ışık süresi ≈ 5 s`, 24, H - 24);
      },
      live() {
        st.rate = params.hiz.value;
        st.draw();
      },
      onStop() {
        st.linked = false;
      },
    };

    env.loop((dt, t) => {
      st.earthRot += dt * st.spin;
      earth.rotation.y = st.earthRot;
      earth.updateMatrixWorld();
      moon.position.set(EARTH.x + Math.cos(t * 0.3) * 3.0, EARTH.y, EARTH.z + Math.sin(t * 0.3) * 3.0);
      st.haloT += dt * 0.25;
      const hp = new THREE.Vector3(0, Math.sin(st.haloT) * 2.0, Math.cos(st.haloT) * 3.2).applyEuler(halo.rotation).add(L2);
      mini.position.copy(hp);
      tag.position.set(hp.x + 1.2, hp.y + 1.1, hp.z);
      if (st.linked) {
        stMarks[params.istasyon.value].getWorldPosition(tmp);
        beamGeo.setFromPoints([hp, tmp.clone()]);
        beam.computeLineDistances();
        beam.material.dashOffset = -t * 3;
        beam.visible = true;
      } else beam.visible = false;
      st.draw();
    });
    st.draw();
    return st;
  },

  async run(ctx, st) {
    const k = ctx.params.istasyon;
    const s = STATIONS[k];
    st.rate = ctx.params.hiz;
    st.sent = 0;
    st.ssr = 46;
    st.linked = false;
    ctx.line(1);
    ctx.log(`istasyon = "${s.name}"`, `${s.place}. 34 m ve 70 m çaplı çanak antenler.`);
    ctx.line(2);
    ctx.log(`hız = ${RATES.find(([v]) => v === st.rate)[1]}`, st.rate === 3.5 ? 'En yüksek Ka-bant hızı (varsayılan).' : 'Düşük hız: bağlantı zayıfken kullanılır.');
    await ctx.wait(600);

    ctx.line(3);
    st.mon.chip('TEMAS', 'live');
    if (st.facing(k) <= 0.15) {
      ctx.log(`contact("${s.name}") ✕`, `${s.name} şu an Dünya’nın öbür yüzünde; Webb’i göremiyor. Dünya’nın dönmesi bekleniyor…`, 'warn');
      let guard = 0;
      while (st.facing(k) < 0.45 && guard++ < 200) {
        st.earthRot += 0.09; // Dünya’yı hızlıca döndür (kare hızından bağımsız)
        await ctx.wait(60);
      }
    }
    ctx.log(`contact("${s.name}") ✓`, `${s.name} Webb’i görüyor. Sinyal 1,5 milyon km’yi yaklaşık 5 saniyede aşıyor.`, 'ok');
    await ctx.wait(500);

    ctx.line(4);
    st.linked = true;
    st.mon.chip('İNDİRME', 'ok');
    const total = st.ssr;
    const realH = (total * 1000) / st.rate / 3600;
    ctx.log('downlink()', `${tr(total, 1)} GB veri gönderiliyor; bu hızla gerçekte ~${tr(realH, 1)} saat sürer${realH > 4 ? ' — bir temas penceresine sığmaz, kalan veri sonraki pencereye kalır' : ''}.`);
    const winGB = Math.min(total, st.rate * 3600 * 4 / 1000); // 4 saatlik pencere
    await ctx.tween(4200, (q) => {
      st.sent = winGB * q;
      st.ssr = total - st.sent;
    }, (x) => x);
    st.linked = false;
    const left = total - winGB;
    if (left > 0.05) {
      st.mon.chip('PENCERE BİTTİ');
      ctx.log(`pencere bitti · kalan ${tr(left, 1)} GB`, 'Kalan veri bir sonraki temas penceresini bekleyecek. Hızı 3,5 MB/s’ye çıkarıp tekrar dene.', 'warn');
    } else {
      st.mon.chip('TAMAM', 'ok');
      ctx.log('downlink.ok', 'Kaydedici boşaldı; veriler STScI’ye (Baltimore) ulaştı ve işlenmeye hazır.', 'ok');
    }
    ctx.log('done', 'Webb her gün böyle iki pencerede ~57 GB veri gönderiyor.', 'done');
    return true;
  },
};

// ---------- yardımcılar ----------
function circle(r, color, opacity) {
  const pts = Array.from({ length: 129 }, (_, i) => new THREE.Vector3(Math.cos((i / 128) * Math.PI * 2) * r, 0, Math.sin((i / 128) * Math.PI * 2) * r));
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}
function ellipse(a, b, color, opacity) {
  const pts = Array.from({ length: 129 }, (_, i) => new THREE.Vector3(Math.cos((i / 128) * Math.PI * 2) * a, Math.sin((i / 128) * Math.PI * 2) * b, 0));
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}
function earthTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#1d4f9c';
  x.fillRect(0, 0, 256, 128);
  // çok kaba kıtalar (eğitim amaçlı)
  x.fillStyle = '#3f8a4a';
  const blob = (cx, cy, rx, ry) => {
    x.beginPath();
    x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    x.fill();
  };
  blob(45, 40, 22, 16); // K. Amerika
  blob(70, 85, 12, 22); // G. Amerika
  blob(130, 38, 14, 12); // Avrupa
  blob(135, 72, 16, 24); // Afrika
  blob(185, 40, 38, 18); // Asya
  blob(215, 92, 14, 9); // Avustralya
  x.fillStyle = '#e8eef5';
  x.fillRect(0, 0, 256, 6);
  x.fillRect(0, 120, 256, 8);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export { clamp, lerp };
