// Bir dersin "Çalıştır" akışını yürütür: konsola yazar, bekler, canlandırır, durdurulabilir.
export class Stopped extends Error {
  constructor() {
    super('stopped');
  }
}

export const ease = {
  linear: (t) => t,
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
};

export function createRunContext({ lesson, params, env, consoleUI, codeUI, speed = 1 }) {
  const ac = new AbortController();
  const t0 = performance.now();
  let clockLabel = null;

  const check = () => {
    if (ac.signal.aborted) throw new Stopped();
  };

  const ctx = {
    lesson,
    params,
    env,
    signal: ac.signal,
    get stopped() {
      return ac.signal.aborted;
    },
    stop() {
      ac.abort();
    },
    // Görev saati etiketi (ör. "Gün 3"); verilmezse geçen gerçek süre
    clock(label) {
      clockLabel = label;
    },
    log(code, tr, kind = 'info') {
      check();
      const s = Math.floor((performance.now() - t0) / 1000);
      const t = clockLabel || `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
      consoleUI.add({ t, code, tr, kind });
    },
    line(n) {
      codeUI.highlight(n);
    },
    wait(ms) {
      check();
      return new Promise((res, rej) => {
        const id = setTimeout(res, ms / speed);
        ac.signal.addEventListener(
          'abort',
          () => {
            clearTimeout(id);
            rej(new Stopped());
          },
          { once: true },
        );
      });
    },
    // fn(t) 0→1 arasında çağrılır
    tween(ms, fn, e = ease.inOut) {
      check();
      return new Promise((res, rej) => {
        const start = performance.now();
        const dur = Math.max(1, ms / speed);
        let raf;
        let to;
        let done = false;
        // rAF + zamanlayıcı yedeği: sekme arka plandayken de ilerler
        const step = () => {
          if (done || ac.signal.aborted) return;
          cancelAnimationFrame(raf);
          clearTimeout(to);
          const k = Math.min(1, (performance.now() - start) / dur);
          try {
            fn(e(k), k);
          } catch (err) {
            done = true;
            rej(err);
            return;
          }
          if (k < 1) {
            raf = requestAnimationFrame(step);
            to = setTimeout(step, 100);
          } else {
            done = true;
            res();
          }
        };
        raf = requestAnimationFrame(step);
        to = setTimeout(step, 100);
        ac.signal.addEventListener(
          'abort',
          () => {
            cancelAnimationFrame(raf);
            clearTimeout(to);
            rej(new Stopped());
          },
          { once: true },
        );
      });
    },
  };
  return ctx;
}
