import './style.css';
import * as THREE from 'three';
import { Stage, HOME_VIEW } from './scene/stage.js';
import { buildWebb } from './scene/webb.js';
import { Labels } from './ui/labels.js';
import { Monitor } from './ui/monitor.js';
import { Panel } from './ui/panel.js';
import { initShell, initSceneTools, loader, toast } from './ui/shell.js';
import { logoSVG } from './ui/icons.js';
import { initStrip } from './ui/strip.js';
import { startStars } from './ui/stars.js';
import { initTooltips } from './ui/rich.js';
import { createRunContext, Stopped } from './lessons/runtime.js';
import { LESSONS, LESSON_BY_ID } from './lessons/index.js';
import { buildSim } from './lessons/sim.js';
import { PART_BY_ID } from './data/parts.js';
import { settings, progress, on } from './state.js';

document.querySelectorAll('[data-logo]').forEach((el) => (el.innerHTML = logoSVG()));
const L = loader();
const nextFrame = () => new Promise((r) => setTimeout(r, 16));

async function boot() {
  L.set(0.05, 'TELESKOP KURULUYOR');
  startStars(document.getElementById('stars'));
  initTooltips(document.getElementById('tooltip'));
  await nextFrame();

  const stageEl = document.getElementById('stage');
  const stage = new Stage(document.getElementById('scene'), stageEl);
  const model = buildWebb();
  stage.scene.add(model.root);
  stage.pickables = model.pickables;
  stage.add((dt, t) => model.update(dt, t));
  stage.scene.add(blueprintFloor());
  L.set(0.3, 'TELESKOP KURULUYOR');
  await nextFrame();

  const labels = new Labels(stage, document.getElementById('labels'), document.getElementById('label-lines'), model);
  labels.setVisible(settings.labels);
  const monitor = new Monitor(document.getElementById('monitor'));

  // ---------------- Uygulama durumu ----------------
  const app = {
    route: null,
    lesson: null,
    env: null,
    state: null,
    run: null,
    selected: null,
  };
  const panel = new Panel(document.getElementById('panel'), app);
  const shell = initShell({ onNav: (id) => navigate(id), total: LESSONS.length });
  const tools = initSceneTools(document.getElementById('scene-tools'), {
    stage,
    onLabels: () => {
      const m = labels.toggleMode();
      return m;
    },
  });
  const strip = initStrip({ lessons: LESSONS, onOpen: (id) => go(id) });

  // ---- sahneyi varsayılana döndür ----
  function resetModel() {
    model.setMirrorScale(1);
    model.setSpread(1);
    model.setDeploy(1);
    model.setLayerColors(null);
    model.attitude.rotation.set(0, 0, 0);
    model.root.visible = true;
    for (const s of model.segments) {
      s.group.position.copy(s.home);
      s.material.color.set(0xe3b23c);
    }
    model.highlight(null);
    model.setTint(null);
    model.shield.layers.forEach((l) => l.meshes.forEach((m) => (m.visible = true)));
    labels.setOnly(null);
    labels.setActive(null);
  }

  // ---- ders ortamı (sahne nesneleri + döngüler; ders kapanınca temizlenir) ----
  function makeEnv() {
    const props = new THREE.Group();
    stage.scene.add(props);
    const disposers = [];
    return {
      THREE,
      stage,
      model,
      monitor,
      labels,
      props,
      loop(fn) {
        disposers.push(stage.add(fn));
      },
      onDispose(fn) {
        disposers.push(fn);
      },
      dispose() {
        disposers.splice(0).forEach((d) => d());
        stage.scene.remove(props);
        props.traverse((o) => {
          o.geometry?.dispose?.();
          if (o.material) [].concat(o.material).forEach((m) => {
            m.map?.dispose?.();
            m.dispose?.();
          });
        });
        monitor.close();
      },
    };
  }

  function leaveCurrent() {
    app.token = (app.token || 0) + 1;
    stopLesson(true);
    app.env?.dispose();
    app.env = null;
    app.state = null;
    app.lesson = null;
    stage.setShift(0);
    resetModel();
  }

  // ---------------- Yönlendirme ----------------
  function go(id) {
    const h = id === 'home' ? '' : `#${id}`;
    if (location.hash === h || (h === '' && !location.hash)) route();
    else location.hash = h;
  }
  function navigate(navId) {
    if (navId === 'dersler') {
      const next = LESSONS.find((l) => !progress.has(l.id)) || LESSONS[0];
      go(app.lesson ? app.lesson.id : next.id);
      document.getElementById('strip').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    go(navId);
  }

  function route() {
    const id = decodeURIComponent(location.hash.slice(1));
    const lesson = LESSON_BY_ID[id];
    leaveCurrent();
    if (lesson) return openLesson(lesson);
    strip.setActive(null);
    labels.setMode('tags');
    tools.setLabelsOn(false);
    if (id === 'parcalar') {
      app.route = 'parcalar';
      shell.setNav('parcalar');
      document.title = "Parçalar · Webb'i Öğren";
      stage.setHome(HOME_VIEW);
      stage.reset();
      panel.showParts(app.selected);
      if (app.selected) selectPart(app.selected);
    } else if (id === 'simulator') {
      app.route = 'simulator';
      shell.setNav('simulator');
      document.title = "Simülatör · Webb'i Öğren";
      stage.setHome(HOME_VIEW);
      stage.reset();
      app.env = makeEnv();
      buildSim({ env: app.env, panel, app });
    } else if (id === 'ayarlar') {
      app.route = 'ayarlar';
      shell.setNav('ayarlar');
      document.title = "Ayarlar · Webb'i Öğren";
      panel.showSettings();
    } else {
      app.route = 'home';
      shell.setNav('home');
      document.title = "Webb'i Öğren — James Webb'i 3D derslerle keşfet";
      stage.setHome(HOME_VIEW);
      stage.reset();
      panel.showHome(LESSONS);
    }
  }

  function openLesson(lesson) {
    app.route = 'lesson';
    app.lesson = lesson;
    shell.setNav('dersler');
    strip.setActive(lesson.id);
    document.title = `${lesson.title} · Webb'i Öğren`;
    const v = { ...HOME_VIEW, ...lesson.view };
    stage.setHome(v);
    stage.setView(v);
    if (lesson.view?.deploy !== undefined) model.setDeploy(lesson.view.deploy);
    labels.setMode(lesson.view?.labels === 'cards' ? 'cards' : lesson.view?.labels === 'off' ? 'off' : 'tags');
    tools.setLabelsOn(lesson.view?.labels === 'cards');
    labels.setOnly(lesson.view?.only || null);
    if (lesson.view?.focus) {
      model.highlight(lesson.view.focus);
      labels.setActive(lesson.view.focus);
    }
    panel.showLesson(lesson, LESSONS.length);
    app.env = makeEnv();
    app.state = lesson.setup?.(app.env, lesson.params) || {};
    const mon = document.getElementById('monitor');
    stage.setShift(mon.hidden ? 0 : mon.classList.contains('lg') ? 0.17 : 0.13);
  }

  // ---------------- Çalıştır / Durdur ----------------
  app.runLesson = async (lesson) => {
    if (app.run) return;
    const values = Object.fromEntries(Object.entries(lesson.params || {}).map(([k, p]) => [k, p.value]));
    const ctx = createRunContext({
      lesson,
      params: values,
      env: app.env,
      consoleUI: panel.consoleUI,
      codeUI: panel.codeUI,
    });
    ctx.state = app.state;
    app.run = ctx;
    const token = app.token;
    const alive = () => app.token === token;
    panel.consoleUI.clear();
    panel.setRunState('run');
    try {
      const ok = await lesson.run(ctx, app.state);
      if (!alive()) return;
      app.run = null;
      if (ok === false) {
        panel.setRunState('err');
        return;
      }
      panel.setRunState('ok');
      if (progress.mark(lesson.id)) toast(progress.count() === LESSONS.length ? 'TEBRİKLER! 11/11 DERS TAMAM 🎉' : 'DERS TAMAMLANDI ✓');
      panel.showDone(lesson);
    } catch (e) {
      if (!alive()) return;
      app.run = null;
      if (e instanceof Stopped) {
        panel.setRunState('stop');
        panel.consoleUI.add({ t: '■', code: 'abort()', tr: 'Durduruldu. Değerleri değiştirip yeniden çalıştırabilirsin.', kind: 'warn' });
        app.state?.onStop?.();
      } else {
        console.error(e);
        panel.setRunState('err');
        panel.consoleUI.add({ t: '!', code: String(e.message || e), tr: 'Beklenmeyen bir hata oluştu.', kind: 'err' });
      }
    }
  };
  function stopLesson(silent) {
    if (!app.run) return;
    app.run.stop();
    if (silent) app.run = null;
  }
  app.stopLesson = () => stopLesson(false);
  app.paramChanged = (lesson, key, value) => {
    app.state?.live?.(key, value, lesson.params);
  };
  app.nextLesson = (lesson) => LESSONS[LESSONS.indexOf(lesson) + 1] || null;
  app.go = go;
  app.toast = toast;

  // ---------------- Parça seçimi ----------------
  function focusPart(id) {
    const a = model.anchors[id];
    if (!a) return;
    const p = new THREE.Vector3();
    a.getWorldPosition(p);
    stage.setView({ target: [p.x * 0.6, p.y * 0.7 + 1.2, p.z * 0.6], zoom: 1.45 });
  }
  function selectPart(id) {
    app.selected = id;
    model.highlight(id);
    labels.setActive(id);
    if (!id) return;
    if (app.route === 'parcalar') {
      panel.showParts(id);
      focusPart(id);
    } else if (app.route === 'home') {
      go('parcalar');
    } else if (app.route === 'lesson') {
      toast(PART_BY_ID[id].name.toLocaleUpperCase('tr'));
    }
  }
  app.selectPart = (id) => {
    if (app.route !== 'parcalar' && app.route !== 'lesson' && app.route !== 'simulator') {
      app.selected = id;
      go('parcalar');
      return;
    }
    selectPart(id);
  };
  labels.onSelect = (id) => {
    if (labels.mode === 'tags') {
      labels.setMode('cards');
      tools.setLabelsOn(true);
    }
    app.selectPart(id);
  };
  stage.onPick = (id) => {
    if (!id) {
      if (app.lesson?.view?.focus) return;
      app.selected = null;
      model.highlight(null);
      labels.setActive(null);
      return;
    }
    app.selectPart(id);
  };
  stage.onHover = (id) => model.hover(id);

  // ---------------- Ayarlar ----------------
  on('settings', ({ k, v }) => {
    if (k === 'labels') labels.setVisible(v);
    if (k === 'quality') stage.applyQuality();
  });

  // Konsol sesleri (isteğe bağlı)
  let audio;
  app.blip = (kind) => {
    if (!settings.sound) return;
    try {
      audio ||= new AudioContext();
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = 'sine';
      o.frequency.value = kind === 'err' ? 220 : kind === 'ok' || kind === 'done' ? 880 : 620;
      g.gain.setValueAtTime(0.0001, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.04, audio.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.12);
      o.connect(g).connect(audio.destination);
      o.start();
      o.stop(audio.currentTime + 0.13);
    } catch {
      /* ses yok */
    }
  };

  // ---------------- Ders kartı önizlemeleri ----------------
  const snap = stage.snapshotter();
  for (let i = 0; i < LESSONS.length; i++) {
    const l = LESSONS[i];
    L.set(0.35 + (0.6 * i) / LESSONS.length, `DERSLER ÇİZİLİYOR · ${i + 1}/${LESSONS.length}`);
    const th = { ...HOME_VIEW, zoom: 1.6, target: [0, 2.5, 0], ...l.view, ...l.thumb };
    if (!l.thumb?.zoom && l.view?.zoom) th.zoom = l.view.zoom * 1.35;
    resetModel();
    model.setDeploy(th.deploy ?? 1);
    if (th.mirrorScale) model.setMirrorScale(th.mirrorScale);
    if (th.spread) model.setSpread(th.spread);
    if (th.layerColors) model.setLayerColors(th.layerColors);
    if (th.attitude) model.attitude.rotation.x = th.attitude;
    const hl = th.highlight || l.view?.focus;
    if (hl) {
      model.highlight(hl);
      model.update(0, Math.PI / 8);
    }
    strip.setThumb(l.id, snap.shoot(th));
    model.highlight(null);
    model.update(0, 0);
    await nextFrame();
  }
  snap.dispose();
  resetModel();

  // Dar ekranda görüntü penceresini sahnenin altına taşı (sahneyi kapatmasın)
  const monEl = document.getElementById('monitor');
  const slot = document.getElementById('monitor-slot');
  const mq = window.matchMedia('(max-width: 900px)');
  const placeMonitor = () => {
    if (mq.matches && monEl.parentElement !== slot) slot.append(monEl);
    if (!mq.matches && monEl.parentElement !== stageEl) stageEl.append(monEl);
  };
  mq.addEventListener('change', placeMonitor);
  placeMonitor();

  if (import.meta.env.DEV) window.__webb = { stage, model, labels, app };
  window.addEventListener('hashchange', route);
  route();
  L.set(1, 'HAZIR');
  L.done();
}

// Modelin altındaki blueprint zemin (kutupsal ızgara)
function blueprintFloor() {
  const g = new THREE.Group();
  const pts = [];
  const y = -3.7;
  for (const r of [4, 8, 12, 16]) {
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const b = ((i + 1) / 96) * Math.PI * 2;
      if (r === 16 && i % 2) continue;
      pts.push(r * Math.cos(a), y, r * Math.sin(a), r * Math.cos(b), y, r * Math.sin(b));
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    pts.push(2 * Math.cos(a), y, 2 * Math.sin(a), 16 * Math.cos(a), y, 16 * Math.sin(a));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x009bdb, transparent: true, opacity: 0.16 }));
  g.add(lines);
  // gölge benzeri koyu disk
  const disk = new THREE.Mesh(
    new THREE.CircleGeometry(12, 48),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }),
  );
  disk.rotation.x = -Math.PI / 2;
  disk.position.y = y - 0.01;
  g.add(disk);
  g.name = 'floor';
  return g;
}

boot().catch((e) => {
  console.error(e);
  document.getElementById('loader-text').textContent = 'BİR HATA OLUŞTU — SAYFAYI YENİLE';
});
