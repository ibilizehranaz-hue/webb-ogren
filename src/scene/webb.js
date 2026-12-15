// Oyuncak tarzı, kodla çizilmiş James Webb modeli.
// Birimler yaklaşık metre. Y yukarı; teleskop +Z yönüne bakar; Güneş aşağıda (sıcak taraf).
import * as THREE from 'three';
import { toonGradient } from './stage.js';

const COL = {
  gold: 0xe8a92a,
  back: 0x1f2633,
  graphite: 0x3a4252,
  strut: 0x8d99b0,
  isim: 0x34425c,
  isimTrim: 0xb8a265,
  radiator: 0xcfd5df,
  bus: 0xd3d8e1,
  busPanel: 0x7d889c,
  solarFrame: 0xc2c8d2,
  dish: 0xf0f1f3,
  tower: 0x9aa3b4,
  pallet: 0x3b4252,
  layers: [0x9b7fc4, 0xab93cf, 0xa9b0c0, 0xb5bccb, 0xc2c8d5],
};

// Ana ayna geometrisi: düz kenarlı altıgen, kenardan kenara 1,32 m
export const SEG_R = 1.32 / Math.sqrt(3); // ≈ 0.762 (köşe yarıçapı)
const H = 1.32;
// [sütun x, sütundaki y adımları] — 3 + 4 + 4 + 4 + 3 = 18
const COLUMNS = [
  [-3 * SEG_R, [-1, 0, 1], 'L'],
  [-1.5 * SEG_R, [-1.5, -0.5, 0.5, 1.5], 'C'],
  [0, [-2, -1, 1, 2], 'C'],
  [1.5 * SEG_R, [-1.5, -0.5, 0.5, 1.5], 'C'],
  [3 * SEG_R, [-1, 0, 1], 'R'],
];
const FOCAL = 8; // görünüm için içbükeylik
const MIRROR_Y = 4.25; // OTE içinde ayna merkezinin yüksekliği

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;

// Açılma sırası (gerçek takvim: 25 Ara 2021 – 8 Oca 2022)
export const DEPLOY_STAGES = [
  { id: 'solar', from: 0.0, to: 0.08 },
  { id: 'antenna', from: 0.08, to: 0.15 },
  { id: 'pallets', from: 0.15, to: 0.3 },
  { id: 'tower', from: 0.3, to: 0.4 },
  { id: 'flap', from: 0.4, to: 0.45 },
  { id: 'booms', from: 0.45, to: 0.6 },
  { id: 'tension', from: 0.6, to: 0.7 },
  { id: 'secondary', from: 0.7, to: 0.8 },
  { id: 'radiator', from: 0.8, to: 0.84 },
  { id: 'wingL', from: 0.84, to: 0.92 },
  { id: 'wingR', from: 0.92, to: 1.0 },
];
export function stageT(d, id) {
  const s = DEPLOY_STAGES.find((x) => x.id === id);
  return smooth(s.from, s.to, d);
}

export function buildWebb() {
  const gradientMap = toonGradient();
  const partMats = {};
  const pickables = [];
  const lineMat = new THREE.LineBasicMaterial({ color: 0x05080f, transparent: true, opacity: 0.55 });

  function mat(color, part, extra = {}) {
    const m = new THREE.MeshToonMaterial({ color, gradientMap, ...extra });
    m.userData.baseEmissive = new THREE.Color(0x000000);
    (partMats[part] ||= []).push(m);
    return m;
  }
  function mesh(geom, material, part, { edges = true, angle = 28, lines = lineMat } = {}) {
    const m = new THREE.Mesh(geom, material);
    m.userData.part = part;
    pickables.push(m);
    if (edges) {
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(geom, angle), lines);
      e.raycast = () => {};
      m.add(e);
    }
    return m;
  }
  function strutBetween(a, b, radius, material, part) {
    const len = a.distanceTo(b);
    const g = new THREE.CylinderGeometry(radius, radius, 1, 8, 1);
    const m = mesh(g, material, part, { edges: false });
    placeStrut(m, a, b);
    m.userData.len = len;
    return m;
  }

  const root = new THREE.Group();
  root.name = 'webb';
  const attitude = new THREE.Group(); // tüm gözlemevinin yönelimi
  root.add(attitude);
  const anchors = {};
  const anchor = (id, parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    anchors[id] = o;
    return o;
  };

  // ================= GÜNEŞ KALKANI =================
  const HZ = 1.9; // palet menteşelerinin z konumu
  const L = 10.6; // uzun eksenin yarısı (21,2 m)
  const W = 7.08; // genişliğin yarısı (14,16 m)
  const TIP = 1.6; // uçlardaki düz kenarın yarısı
  const GAP = 0.24;
  const hexPoly = [
    [TIP, L], [W, 0], [TIP, -L], [-TIP, -L], [-W, 0], [-TIP, L],
  ];
  const shield = { core: new THREE.Group(), fore: new THREE.Group(), aft: new THREE.Group(), layers: [] };
  shield.fore.position.z = HZ;
  shield.aft.position.z = -HZ;
  const shieldGroup = new THREE.Group();
  shieldGroup.add(shield.core, shield.fore, shield.aft);
  attitude.add(shieldGroup);

  for (let i = 0; i < 5; i++) {
    const s = 1 - i * 0.035;
    const poly = hexPoly.map(([x, z]) => [x * s, z * s]);
    const color = COL.layers[i];
    const m = mat(color, 'sunshield', { side: THREE.DoubleSide });
    const edgeMat = new THREE.LineBasicMaterial({ color: i < 2 ? 0x6d5a8c : 0x6c7484, transparent: true, opacity: 0.9 });
    const pieces = {
      core: clipZ(poly, -HZ, HZ),
      fore: clipZ(poly, HZ, 99).map(([x, z]) => [x, z - HZ]),
      aft: clipZ(poly, -99, -HZ).map(([x, z]) => [x, z + HZ]),
    };
    const layer = { meshes: [], material: m, base: new THREE.Color(color) };
    for (const k of ['core', 'fore', 'aft']) {
      const geo = polyGeometry(pieces[k]);
      const me = mesh(geo, m, 'sunshield', { lines: edgeMat, angle: 1 });
      me.position.y = i * GAP;
      me.userData.layer = i;
      shield[k].add(me);
      layer.meshes.push(me);
    }
    shield.layers.push(layer);
  }
  // Paletler ve arka denge kanadı
  const palletMat = mat(COL.pallet, 'sunshield');
  const palletF = mesh(new THREE.BoxGeometry(TIP * 2 + 0.6, 0.35, 0.7), palletMat, 'sunshield');
  palletF.position.set(0, -0.15, L - HZ - 0.1);
  shield.fore.add(palletF);
  const palletA = mesh(new THREE.BoxGeometry(TIP * 2 + 0.6, 0.35, 0.7), palletMat, 'sunshield');
  palletA.position.set(0, -0.15, -(L - HZ - 0.1));
  shield.aft.add(palletA);
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, 0.1, -(L - HZ + 0.2));
  shield.aft.add(flapPivot);
  const flap = mesh(new THREE.BoxGeometry(2.6, 0.06, 1.6), mat(0x2b3140, 'sunshield'), 'sunshield');
  flap.position.set(0, 0, -0.8);
  flapPivot.add(flap);
  anchor('sunshield', shield.fore, 3.4, 4 * GAP + 0.05, 2.6);

  // ================= GÖVDE (BUS) + KULE =================
  const busGroup = new THREE.Group();
  busGroup.position.set(0, -1.35, -0.8);
  attitude.add(busGroup);
  const busMat = mat(COL.bus, 'bus');
  const busPanelMat = mat(COL.busPanel, 'bus');
  const bus = mesh(new THREE.BoxGeometry(3.3, 1.5, 3.3), busMat, 'bus');
  busGroup.add(bus);
  for (const sx of [-1, 1]) {
    const p = mesh(new THREE.BoxGeometry(0.05, 1.1, 2.6), busPanelMat, 'bus');
    p.position.set(sx * 1.68, 0, 0);
    busGroup.add(p);
  }
  // yıldız izleyiciler
  for (const sx of [-0.6, 0.6]) {
    const st = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.42, 12), busPanelMat, 'bus');
    st.rotation.x = 0.5;
    st.position.set(sx, 0.55, 1.75);
    busGroup.add(st);
  }
  // iticiler
  for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) {
    const th = mesh(new THREE.ConeGeometry(0.1, 0.25, 8), mat(COL.graphite, 'bus'), 'bus', { edges: false });
    th.position.set(x, -0.85, z);
    th.rotation.x = Math.PI;
    busGroup.add(th);
  }
  anchor('bus', busGroup, 1.65, 0.1, 1.2);

  const tower = mesh(new THREE.CylinderGeometry(0.32, 0.38, 1, 12), mat(COL.tower, 'bus'), 'bus');
  attitude.add(tower);

  // ================= GÜNEŞ PANELİ =================
  const solarPivot = new THREE.Group();
  solarPivot.position.set(0, -2.05, -2.45);
  attitude.add(solarPivot);
  const solarTex = solarTexture();
  const solarMats = [
    mat(COL.solarFrame, 'solar'), mat(COL.solarFrame, 'solar'),
    mat(0xffffff, 'solar', { map: solarTex }), mat(0xffffff, 'solar', { map: solarTex }),
    mat(COL.solarFrame, 'solar'), mat(COL.solarFrame, 'solar'),
  ];
  const solar = mesh(new THREE.BoxGeometry(2.3, 0.07, 5.9), solarMats, 'solar');
  solar.position.set(0, 0, -2.95);
  solarPivot.add(solar);
  anchor('solar', solarPivot, 0.9, 0, -4.4);

  // ================= ANTEN =================
  const antPivot = new THREE.Group();
  antPivot.position.set(1.0, -2.1, 0.5);
  attitude.add(antPivot);
  const boomMat = mat(COL.tower, 'antenna');
  const boom = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 8), boomMat, 'antenna', { edges: false });
  boom.position.y = -0.65;
  antPivot.add(boom);
  const dishPts = [];
  for (let i = 0; i <= 8; i++) {
    const r = (i / 8) * 0.34;
    dishPts.push(new THREE.Vector2(r, (r * r) / 0.5));
  }
  const dishGeo = new THREE.LatheGeometry(dishPts, 20);
  const dish = mesh(dishGeo, mat(COL.dish, 'antenna', { side: THREE.DoubleSide }), 'antenna', { angle: 40 });
  dish.position.y = -1.3;
  dish.rotation.x = Math.PI; // çanak aşağı (Dünya’ya) bakar
  antPivot.add(dish);
  const feed = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), boomMat, 'antenna', { edges: false });
  feed.position.y = -1.48;
  antPivot.add(feed);
  anchor('antenna', antPivot, 0, -1.35, 0);

  // ================= OTE: ayna + aletler =================
  const ote = new THREE.Group();
  attitude.add(ote);
  ote.position.set(0, 1.9, -0.6);
  const mirror = new THREE.Group();
  mirror.position.y = MIRROR_Y;
  ote.add(mirror);
  const mirrorScaleGroup = new THREE.Group(); // Ders 2: ayna çapı kaydırıcısı
  mirror.add(mirrorScaleGroup);

  const segShape = hexShape(SEG_R * 0.955);
  const segGeo = new THREE.ExtrudeGeometry(segShape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
  const backGeo = new THREE.ExtrudeGeometry(hexShape(SEG_R * 0.99), { depth: 0.28, bevelEnabled: false });
  backGeo.translate(0, 0, -0.32);
  const backMat = mat(COL.back, 'primary');
  const segments = [];
  const wings = {};
  for (const [x, ys, side] of COLUMNS) {
    let parent = mirrorScaleGroup;
    if (side !== 'C') {
      const hinge = new THREE.Group();
      const hx = Math.sign(x) * 2.25 * SEG_R;
      hinge.position.set(hx, 0, -0.18);
      mirrorScaleGroup.add(hinge);
      wings[side] = hinge;
      parent = new THREE.Group();
      parent.position.set(-hx, 0, 0.18);
      hinge.add(parent);
    }
    for (const yk of ys) {
      const y = yk * H;
      const g = new THREE.Group();
      g.position.set(x, y, (x * x + y * y) / (4 * FOCAL));
      g.rotation.set(y / (2 * FOCAL), -x / (2 * FOCAL), 0);
      const m = mat(COL.gold, 'primary', { emissive: 0x000000 });
      const seg = mesh(segGeo, m, 'primary', { angle: 30 });
      seg.userData.segIndex = segments.length;
      g.add(seg);
      g.add(mesh(backGeo, backMat, 'primary', { edges: false }));
      parent.add(g);
      segments.push({ group: g, mesh: seg, material: m, home: g.position.clone(), col: x, row: y });
    }
  }
  // Orta delikten çıkan arka optik (AOS) ve arka destek çerçevesi
  const aos = mesh(new THREE.CylinderGeometry(0.26, 0.42, 0.9, 14), mat(COL.graphite, 'primary'), 'primary');
  aos.rotation.x = Math.PI / 2;
  aos.position.set(0, 0, 0.42);
  mirrorScaleGroup.add(aos);
  const spine = mesh(new THREE.BoxGeometry(2.6, 5.6, 0.5), backMat, 'primary');
  spine.position.set(0, 0, -0.62);
  mirrorScaleGroup.add(spine);
  anchor('primary', mirrorScaleGroup, -1.2, 1.9, 0.35);

  // İkincil ayna tripodu (alt menteşe etrafında açılır)
  const strutMat = mat(COL.strut, 'struts');
  const hingeY = -2.62;
  const tripod = new THREE.Group();
  tripod.position.set(0, hingeY, 0.3);
  mirror.add(tripod);
  const SEC = new THREE.Vector3(0, -hingeY, 7.0); // menteşeye göre ikincil ayna
  const secGroup = new THREE.Group();
  secGroup.position.copy(SEC);
  tripod.add(secGroup);
  const secMirror = mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.1, 6), mat(COL.gold, 'secondary'), 'secondary');
  secMirror.rotation.x = Math.PI / 2;
  secGroup.add(secMirror);
  const secHousing = mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.32, 6), mat(COL.graphite, 'secondary'), 'secondary');
  secHousing.rotation.x = Math.PI / 2;
  secHousing.position.z = 0.2;
  secGroup.add(secHousing);
  anchors.secondary = secGroup;
  const lowerL = strutBetween(new THREE.Vector3(-1.62, 0, 0), SEC, 0.07, strutMat, 'struts');
  const lowerR = strutBetween(new THREE.Vector3(1.62, 0, 0), SEC, 0.07, strutMat, 'struts');
  tripod.add(lowerL, lowerR);
  anchor('struts', tripod, 0.81, SEC.y * 0.5, SEC.z * 0.5);
  const topStrut = strutBetween(new THREE.Vector3(0, 3.3, 0.3), new THREE.Vector3(0, 0, 7.3), 0.07, strutMat, 'struts');
  mirror.add(topStrut);
  const TOP_ATTACH = new THREE.Vector3(0, 3.3, 0.3);

  // Bilim aletleri bölmesi (ISIM) + açılır radyatör
  const isimGroup = new THREE.Group();
  isimGroup.position.set(0, 2.75, -1.55);
  ote.add(isimGroup);
  const isimBox = mesh(new THREE.BoxGeometry(2.3, 2.4, 1.5), mat(COL.isim, 'isim'), 'isim');
  isimGroup.add(isimBox);
  const trim = mesh(new THREE.BoxGeometry(2.36, 0.18, 1.56), mat(COL.isimTrim, 'isim'), 'isim');
  trim.position.y = 0.9;
  isimGroup.add(trim);
  const radPivot = new THREE.Group();
  radPivot.position.set(0, 1.2, -0.78);
  isimGroup.add(radPivot);
  const radiator = mesh(new THREE.BoxGeometry(2.0, 2.1, 0.06), mat(COL.radiator, 'isim'), 'isim');
  radiator.position.set(0, -1.05, 0);
  radPivot.add(radiator);
  anchor('isim', isimGroup, -1.15, 0.6, -0.4);

  // ================= Durum / API =================
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  let deploy = 1;
  let spread = 1; // katman ayrımı çarpanı (Ders 6 patlatılmış görünüm)
  let highlight = null;
  let hover = null;
  let mirrorScale = 1;
  const segGlow = new Float32Array(18); // Ders 3: tek tek ayna parçası parlatma
  let tint = null; // Ders 6: ısı parıltısı { parts, color, k }

  function apply() {
    const d = deploy;
    const t = (id) => stageT(d, id);

    solarPivot.rotation.x = lerp(-Math.PI / 2, -0.08, t('solar'));
    antPivot.rotation.x = lerp(Math.PI / 2 - 0.05, -0.55, t('antenna'));
    antPivot.rotation.z = lerp(0, -0.3, t('antenna'));

    const tp = t('pallets');
    shield.fore.rotation.x = lerp(-Math.PI / 2, 0, tp);
    shield.aft.rotation.x = lerp(Math.PI / 2, 0, tp);
    const lenScale = lerp(0.42, 1, tp);
    shield.fore.scale.z = shield.aft.scale.z = lenScale;

    const tt = t('tower');
    ote.position.y = lerp(0.7, 1.9, tt);
    const towerTop = ote.position.y + 0.3;
    const towerBottom = -0.6;
    tower.scale.y = towerTop - towerBottom;
    tower.position.set(0, (towerTop + towerBottom) / 2, -1.0);

    flapPivot.rotation.x = lerp(-Math.PI / 2 - 0.4, 0.35, t('flap'));

    const tb = t('booms');
    const xs = lerp(0.16, 1, tb);
    shield.core.scale.x = shield.fore.scale.x = shield.aft.scale.x = xs;

    const tn = t('tension');
    const sep = lerp(0.12, 1, tn) * spread;
    for (const layer of shield.layers) for (const m of layer.meshes) m.position.y = m.userData.layer * GAP * sep;

    tripod.rotation.x = lerp(-1.12, 0, t('secondary'));
    radPivot.rotation.x = lerp(0, 0.55, t('radiator'));
    if (wings.L) wings.L.rotation.y = lerp(-1.62, 0, t('wingL'));
    if (wings.R) wings.R.rotation.y = lerp(1.62, 0, t('wingR'));

    // üst kol: ayna üstünden ikincil aynaya
    mirror.updateMatrixWorld(true);
    secGroup.getWorldPosition(tmpB);
    mirror.worldToLocal(tmpB);
    tmpA.copy(TOP_ATTACH);
    tmpA.multiplyScalar(mirrorScale);
    placeStrut(topStrut, tmpA, tmpB);
  }
  apply();

  function setEmissive(id, color, k) {
    for (const m of partMats[id] || []) m.emissive.copy(color).multiplyScalar(k);
  }
  const C_HL = new THREE.Color(0x4cc3f0);
  const C_HOVER = new THREE.Color(0xe3b23c);
  const C_BLACK = new THREE.Color(0);

  const model = {
    root,
    attitude,
    anchors,
    pickables,
    partMats,
    segments,
    segGlow,
    shield,
    ote,
    mirror,
    mirrorScaleGroup,
    secGroup,
    isimGroup,
    busGroup,
    tower,
    get deploy() {
      return deploy;
    },
    setDeploy(v) {
      deploy = Math.min(1, Math.max(0, v));
      apply();
    },
    setSpread(v) {
      spread = v;
      apply();
    },
    setMirrorScale(s) {
      mirrorScale = s;
      mirrorScaleGroup.scale.setScalar(s);
      // ikincil ayna tripodu da orantılı küçülsün
      tripod.scale.setScalar(s);
      tripod.position.set(0, hingeY * s, 0.3 * s);
      apply();
    },
    highlight(id) {
      highlight = id;
    },
    setTint(t) {
      tint = t ? { ...t, color: new THREE.Color(t.color) } : null;
    },
    hover(id) {
      hover = id;
    },
    setLayerColors(colors) {
      shield.layers.forEach((l, i) => l.material.color.set(colors ? colors[i] : l.base));
    },
    update(dt, time) {
      for (const id of Object.keys(partMats)) {
        if (id === highlight) setEmissive(id, C_HL, 0.28 + 0.16 * Math.sin(time * 4));
        else if (id === hover) setEmissive(id, C_HOVER, 0.16);
        else setEmissive(id, C_BLACK, 0);
      }
      if (tint && tint.k > 0.001) for (const id of tint.parts) setEmissive(id, tint.color, tint.k);
      for (let i = 0; i < segments.length; i++) {
        const g = segGlow[i];
        if (g > 0) segments[i].material.emissive.setRGB(0.3 * g, 0.75 * g, 0.95 * g);
      }
    },
  };
  return model;
}

// ---------- yardımcılar ----------
function placeStrut(m, a, b) {
  const len = a.distanceTo(b);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.scale.set(1, Math.max(len, 0.001), 1);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3().subVectors(b, a).normalize());
}

export function hexShape(r) {
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const x = r * Math.cos(a);
    const y = r * Math.sin(a);
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

// Çokgeni z aralığına kırp (Sutherland–Hodgman, iki yarı düzlem)
function clipZ(poly, zmin, zmax) {
  const clip = (pts, keep, at) => {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const ka = keep(a);
      const kb = keep(b);
      if (ka) out.push(a);
      if (ka !== kb) {
        const t = (at - a[1]) / (b[1] - a[1]);
        out.push([a[0] + (b[0] - a[0]) * t, at]);
      }
    }
    return out;
  };
  let p = clip(poly, (q) => q[1] >= zmin, zmin);
  p = clip(p, (q) => q[1] <= zmax, zmax);
  return p;
}

// XZ düzleminde (y = 0) düz çokgen
function polyGeometry(pts) {
  const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ShapeGeometry(shape);
  g.rotateX(-Math.PI / 2); // (x, -z) → (x, 0, z)
  return g;
}

function solarTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 320;
  const x = c.getContext('2d');
  x.fillStyle = '#c2c8d2';
  x.fillRect(0, 0, 128, 320);
  const cols = 4;
  const rows = 10;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      x.fillStyle = (i + j) % 2 ? '#1d3f8f' : '#22479c';
      x.fillRect(6 + i * 29.5, 6 + j * 30.8, 27, 28.5);
      x.strokeStyle = 'rgba(120,170,255,.35)';
      x.beginPath();
      x.moveTo(6 + i * 29.5 + 13.5, 6 + j * 30.8);
      x.lineTo(6 + i * 29.5 + 13.5, 6 + j * 30.8 + 28.5);
      x.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
