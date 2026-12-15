// Uygulama durumu: ilerleme + ayarlar (tarayıcıda saklanır) ve basit olay yolu.
const KEY_DONE = 'webb-ogren:done';
const KEY_SET = 'webb-ogren:settings';

function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, v) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* gizli pencere vb. — yok say */
  }
}

const listeners = new Map();
export function on(evt, fn) {
  if (!listeners.has(evt)) listeners.set(evt, new Set());
  listeners.get(evt).add(fn);
  return () => listeners.get(evt).delete(fn);
}
export function emit(evt, data) {
  listeners.get(evt)?.forEach((fn) => fn(data));
}

// ---- İlerleme ----
const done = new Set(load(KEY_DONE, []));
export const progress = {
  has: (id) => done.has(id),
  count: () => done.size,
  mark(id) {
    if (done.has(id)) return false;
    done.add(id);
    save(KEY_DONE, [...done]);
    emit('progress', { id });
    return true;
  },
  reset() {
    done.clear();
    save(KEY_DONE, []);
    emit('progress', {});
  },
};

// ---- Ayarlar ----
const defaults = {
  labels: true, // etiketler görünsün
  starMotion: true, // yıldızlar yavaşça kaysın
  sound: false, // konsol sesleri
  tech: true, // konsolda teknik satırlar
  autoRotate: false,
  quality: 'auto', // auto | low | high
};
export const settings = { ...defaults, ...load(KEY_SET, {}) };
export function setSetting(k, v) {
  settings[k] = v;
  save(KEY_SET, settings);
  emit('settings', { k, v });
}
