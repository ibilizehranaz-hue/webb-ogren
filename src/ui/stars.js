// Arka plandaki yıldız alanı: yavaş kayan, hafif parıldayan, kamera dönünce biraz kayan (paralaks).
import { settings, on } from '../state.js';

export function startStars(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = 1;
  let stars = [];
  let par = 0; // kamera açısından gelen kayma
  let parGoal = 0;

  function seed() {
    const n = Math.round((w * h) / 3200);
    stars = Array.from({ length: n }, () => {
      const r = Math.random();
      const big = r > 0.985;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        z: 0.2 + Math.random() * 0.8, // derinlik → paralaks ve hız
        s: big ? 1.3 + Math.random() * 0.9 : 0.35 + Math.random() * 0.75,
        a: 0.25 + Math.random() * 0.6,
        tw: Math.random() * Math.PI * 2,
        tws: 0.4 + Math.random() * 1.6,
        c: Math.random() < 0.12 ? '#ffd9a8' : Math.random() < 0.18 ? '#a8d4ff' : '#ffffff',
        big,
      };
    });
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
    draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    // hafif bulutsu lekeleri
    const g1 = ctx.createRadialGradient(w * 0.32, h * 0.38, 0, w * 0.32, h * 0.38, w * 0.45);
    g1.addColorStop(0, 'rgba(0, 70, 110, 0.20)');
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);
    const g2 = ctx.createRadialGradient(w * 0.78, h * 0.85, 0, w * 0.78, h * 0.85, w * 0.35);
    g2.addColorStop(0, 'rgba(90, 50, 120, 0.12)');
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    for (const s of stars) {
      let x = (s.x + par * s.z * 60 + t * 2.2 * s.z) % w;
      if (x < 0) x += w;
      const a = s.a * (0.75 + 0.25 * Math.sin(t * s.tws + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = s.c;
      if (s.big) {
        ctx.beginPath();
        ctx.arc(x, s.y, s.s, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = a * 0.35;
        ctx.fillRect(x - s.s * 3, s.y - 0.3, s.s * 6, 0.6);
        ctx.fillRect(x - 0.3, s.y - s.s * 3, 0.6, s.s * 6);
      } else {
        ctx.fillRect(x, s.y, s.s, s.s);
      }
    }
    ctx.globalAlpha = 1;
  }

  let last = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    if (!settings.starMotion) {
      if (Math.abs(parGoal - par) > 0.001) {
        par = parGoal;
        draw(0);
      }
      return;
    }
    if (now - last < 33) return; // ~30 fps yeter
    last = now;
    par += (parGoal - par) * 0.15;
    draw(now / 1000);
  }

  on('frame', ({ theta }) => {
    parGoal = theta;
  });
  on('settings', ({ k }) => {
    if (k === 'starMotion') draw(0);
  });
  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(loop);
}
