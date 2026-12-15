// 3D sahne: renderer, izometrik (ortografik) kamera, kamera kontrolü, seçme, küçük resim çekme.
import * as THREE from 'three';
import { settings, emit } from '../state.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const damp = (cur, goal, k, dt) => cur + (goal - cur) * (1 - Math.exp(-k * dt));

export const HOME_VIEW = { theta: 0.62, phi: 1.08, zoom: 1.3, target: [0, 2.6, 0] };

// Toon gölgelendirme için 4 tonlu geçiş haritası
let gradient;
export function toonGradient() {
  if (gradient) return gradient;
  const data = new Uint8Array([60, 60, 60, 255, 120, 120, 120, 255, 185, 185, 185, 255, 235, 235, 235, 255]);
  gradient = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
}

export class Stage {
  constructor(canvas, host) {
    this.canvas = canvas;
    this.host = host;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.applyQuality();

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 400);
    this.frustum = 30; // dikeyde görünen dünya birimi (zoom = 1 iken)
    this.shift = 0; // sol tarafta pencere açıkken sahneyi sağa kaydır (ekran oranı)
    this.shiftGoal = 0;

    // Işıklar: yumuşak gökyüzü + ana ışık + camgöbeği arka ışık
    this.scene.add(new THREE.HemisphereLight(0xcfdcff, 0x1d1830, 0.8));
    const key = new THREE.DirectionalLight(0xfff6e8, 1.7);
    key.position.set(12, 22, 16);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x6fd0ff, 0.7);
    rim.position.set(-16, 6, -14);
    this.scene.add(rim);
    const under = new THREE.DirectionalLight(0xffd9a0, 0.55); // alttan Güneş tarafı
    under.position.set(0, -20, 4);
    this.scene.add(under);

    // Kamera düzeni
    this.rig = {
      theta: HOME_VIEW.theta, phi: HOME_VIEW.phi, zoom: HOME_VIEW.zoom,
      target: new THREE.Vector3(...HOME_VIEW.target),
    };
    this.goal = { theta: this.rig.theta, phi: this.rig.phi, zoom: this.rig.zoom, target: this.rig.target.clone() };
    this.homeView = { ...HOME_VIEW };

    this.updaters = new Set();
    this.pickables = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.onPick = null;
    this.onHover = null;
    this.paused = false;
    this.lastInput = 0;

    this.bindInput();
    this.resize();
    new ResizeObserver(() => this.resize()).observe(host);
    this.clock = new THREE.Clock();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  applyQuality() {
    const q = settings.quality;
    const dpr = window.devicePixelRatio || 1;
    const pr = q === 'low' ? 1 : q === 'high' ? Math.min(dpr, 2.5) : Math.min(dpr, 2);
    this.renderer.setPixelRatio(pr);
    if (this.w) this.renderer.setSize(this.w, this.h, false);
  }

  resize() {
    const r = this.host.getBoundingClientRect();
    this.w = Math.max(1, r.width);
    this.h = Math.max(1, r.height);
    this.renderer.setSize(this.w, this.h, false);
    this.updateProjection();
  }

  updateProjection() {
    const aspect = this.w / this.h;
    // Dar ekranda modelin sığması için dikey alanı büyüt
    const f = aspect < 1 ? this.frustum / Math.max(aspect, 0.55) : this.frustum;
    const sx = this.shift * f * aspect;
    this.camera.left = (-f * aspect) / 2 - sx;
    this.camera.right = (f * aspect) / 2 - sx;
    this.camera.top = f / 2;
    this.camera.bottom = -f / 2;
    this.camera.updateProjectionMatrix();
  }

  // ---- Kamera API ----
  setView(v, instant = false) {
    if (v.theta !== undefined) this.goal.theta = this.nearestAngle(v.theta);
    if (v.phi !== undefined) this.goal.phi = v.phi;
    if (v.zoom !== undefined) this.goal.zoom = v.zoom;
    if (v.target) this.goal.target.set(...v.target);
    if (instant) {
      this.rig.theta = this.goal.theta;
      this.rig.phi = this.goal.phi;
      this.rig.zoom = this.goal.zoom;
      this.rig.target.copy(this.goal.target);
    }
  }
  nearestAngle(a) {
    // Kısa yoldan dön
    const cur = this.goal.theta;
    let d = ((a - cur) % TAU + TAU) % TAU;
    if (d > Math.PI) d -= TAU;
    return cur + d;
  }
  setShift(v) {
    this.shiftGoal = window.innerWidth <= 900 ? 0 : v;
  }
  setHome(v) {
    this.homeView = { ...HOME_VIEW, ...v };
  }
  reset() {
    this.setView(this.homeView);
  }
  rotate(d) {
    this.goal.theta += d;
    this.lastInput = performance.now();
  }
  zoomBy(f) {
    this.goal.zoom = clamp(this.goal.zoom * f, 0.45, 5);
    this.lastInput = performance.now();
  }
  pan(dxPx, dyPx) {
    // ekran pikselini dünya birimine çevir
    const worldPerPx = (this.camera.top - this.camera.bottom) / this.rig.zoom / this.h;
    const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1);
    this.goal.target.addScaledVector(right, -dxPx * worldPerPx);
    this.goal.target.addScaledVector(up, dyPx * worldPerPx);
    this.lastInput = performance.now();
  }

  bindInput() {
    const c = this.canvas;
    c.tabIndex = 0;
    const pointers = new Map();
    let mode = null;
    let last = null;
    let moved = 0;
    let pinchDist = 0;

    c.addEventListener('contextmenu', (e) => e.preventDefault());
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
        mode = 'pinch';
      } else {
        mode = e.button === 2 || e.shiftKey || e.button === 1 ? 'pan' : 'rotate';
      }
      last = { x: e.clientX, y: e.clientY };
      c.classList.add('grabbing');
    });
    c.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) {
        this.hoverAt(e);
        return;
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (mode === 'pinch' && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist > 0) this.goal.zoom = clamp(this.goal.zoom * (d / pinchDist), 0.45, 5);
        pinchDist = d;
        moved += 10;
        return;
      }
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
      moved += Math.abs(dx) + Math.abs(dy);
      if (mode === 'rotate') {
        this.goal.theta -= dx * 0.0085;
        this.goal.phi = clamp(this.goal.phi - dy * 0.0065, 0.12, 2.75);
      } else if (mode === 'pan') {
        this.pan(dx, dy);
      }
      this.lastInput = performance.now();
    });
    const end = (e) => {
      if (pointers.has(e.pointerId) && moved < 5 && mode !== 'pinch') this.pickAt(e);
      pointers.delete(e.pointerId);
      if (pointers.size === 0) {
        mode = null;
        c.classList.remove('grabbing');
      } else if (pointers.size === 1) {
        mode = 'rotate';
        last = [...pointers.values()][0];
      }
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.zoomBy(Math.exp(-e.deltaY * 0.0012));
      },
      { passive: false },
    );

    // Klavye: WASD kaydır, Q/E döndür, +/- yakınlaş, R sıfırla
    const keys = new Set();
    window.addEventListener('keydown', (e) => {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if ('wasdqe'.includes(k) && k.length === 1) keys.add(k);
      if (k === '+' || k === '=') this.zoomBy(1.15);
      if (k === '-' || k === '_') this.zoomBy(1 / 1.15);
      if (k === 'r') this.reset();
    });
    window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => keys.clear());
    this.keys = keys;
  }

  ndc(e) {
    const r = this.canvas.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }
  intersect(e) {
    if (!this.pickables.length) return null;
    this.ndc(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, false);
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.part) o = o.parent;
      if (o && o.visible !== false) return o.userData.part;
    }
    return null;
  }
  pickAt(e) {
    const id = this.intersect(e);
    this.onPick?.(id, e);
  }
  hoverAt(e) {
    const now = performance.now();
    if (now - (this._hoverT || 0) < 50) return;
    this._hoverT = now;
    const id = this.intersect(e);
    this.canvas.style.cursor = id ? 'pointer' : '';
    if (id !== this._hoverId) {
      this._hoverId = id;
      this.onHover?.(id);
    }
  }

  // ---- Döngü ----
  add(fn) {
    this.updaters.add(fn);
    return () => this.updaters.delete(fn);
  }

  loop() {
    requestAnimationFrame(this.loop);
    if (document.hidden) return;
    this.tick(Math.min(this.clock.getDelta(), 0.05));
  }

  // Geliştirme: kare kare zorla çiz (gizli panelde test için)
  forceFrames(n = 30) {
    for (let i = 0; i < n; i++) this.tick(0.05);
  }

  tick(dt) {
    const t = this.clock.elapsedTime;

    // klavye
    if (this.keys.size) {
      const s = 420 * dt;
      if (this.keys.has('a')) this.pan(s, 0);
      if (this.keys.has('d')) this.pan(-s, 0);
      if (this.keys.has('w')) this.pan(0, s);
      if (this.keys.has('s')) this.pan(0, -s);
      if (this.keys.has('q')) this.rotate(1.6 * dt);
      if (this.keys.has('e')) this.rotate(-1.6 * dt);
    }
    if (settings.autoRotate && performance.now() - this.lastInput > 3000) this.goal.theta += dt * 0.12;

    const r = this.rig;
    const g = this.goal;
    r.theta = damp(r.theta, g.theta, 8, dt);
    r.phi = damp(r.phi, g.phi, 8, dt);
    r.zoom = damp(r.zoom, g.zoom, 8, dt);
    r.target.x = damp(r.target.x, g.target.x, 8, dt);
    r.target.y = damp(r.target.y, g.target.y, 8, dt);
    r.target.z = damp(r.target.z, g.target.z, 8, dt);
    if (Math.abs(this.shift - this.shiftGoal) > 0.0005) {
      this.shift = damp(this.shift, this.shiftGoal, 6, dt);
      this.updateProjection();
    }

    const dist = 120;
    const sp = Math.sin(r.phi);
    this.camera.position.set(
      r.target.x + dist * sp * Math.sin(r.theta),
      r.target.y + dist * Math.cos(r.phi),
      r.target.z + dist * sp * Math.cos(r.theta),
    );
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(r.target);
    if (this.camera.zoom !== r.zoom) {
      this.camera.zoom = r.zoom;
      this.camera.updateProjectionMatrix();
    }
    this.camera.updateMatrixWorld();

    for (const fn of this.updaters) fn(dt, t);
    this.renderer.render(this.scene, this.camera);
    emit('frame', { theta: r.theta, phi: r.phi });
  }

  // Yansıtma: dünya noktası → sahne pikseli
  project(v3, out = { x: 0, y: 0, behind: false }) {
    const v = _v.copy(v3).project(this.camera);
    out.x = (v.x * 0.5 + 0.5) * this.w;
    out.y = (-v.y * 0.5 + 0.5) * this.h;
    out.behind = v.z > 1;
    return out;
  }

  // Ayrı bir küçük renderer ile anlık görüntü (ders kartları için)
  snapshotter(w = 258, h = 168) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1);
    r.setSize(w, h, false);
    r.outputColorSpace = THREE.SRGBColorSpace;
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
    const self = this;
    return {
      shoot(view) {
        const aspect = w / h;
        const f = self.frustum;
        cam.left = (-f * aspect) / 2;
        cam.right = (f * aspect) / 2;
        cam.top = f / 2;
        cam.bottom = -f / 2;
        cam.zoom = view.zoom ?? 1;
        const tgt = new THREE.Vector3(...(view.target || HOME_VIEW.target));
        const th = view.theta ?? HOME_VIEW.theta;
        const ph = view.phi ?? HOME_VIEW.phi;
        cam.position.set(tgt.x + 120 * Math.sin(ph) * Math.sin(th), tgt.y + 120 * Math.cos(ph), tgt.z + 120 * Math.sin(ph) * Math.cos(th));
        cam.lookAt(tgt);
        cam.updateProjectionMatrix();
        r.setClearColor(0x0a1622, 1);
        r.render(self.scene, cam);
        return canvas.toDataURL('image/png');
      },
      dispose() {
        r.dispose();
        r.forceContextLoss?.();
      },
    };
  }
}

const _v = new THREE.Vector3();
