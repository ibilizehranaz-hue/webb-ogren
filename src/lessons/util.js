// Derslerde ortak küçük yardımcılar.
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
// Tohumlu rastgele sayı (her açılışta aynı gökyüzü)
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const gauss = (r) => {
  let u = 0;
  let v = 0;
  while (u === 0) u = r();
  while (v === 0) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
// Türkçe sayı biçimi
export const tr = (n, d = 0) => Number(n).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const sources = {
  factSheet: ['NASA Webb Bilgi Sayfası', 'https://science.nasa.gov/mission/webb/fact-sheet/'],
  mirrors: ['NASA Webb Aynaları', 'https://science.nasa.gov/mission/webb/webbs-mirrors/'],
  sunshield: ['NASA Webb Güneş Kalkanı', 'https://science.nasa.gov/mission/webb/webbs-sunshield/'],
  orbit: ['NASA Webb Yörüngesi', 'https://science.nasa.gov/mission/webb/orbit/'],
  jdoxFor: ['STScI JDox: Görüş bölgesi', 'https://jwst-docs.stsci.edu/jwst-observatory-characteristics/jwst-target-viewing-constraints/jwst-field-of-regard-for'],
  jdoxAcs: ['STScI JDox: Yön kontrol sistemi', 'https://jwst-docs.stsci.edu/jwst-observatory-hardware/jwst-attitude-control-subsystem'],
  jdoxComm: ['STScI JDox: İletişim', 'https://jwst-docs.stsci.edu/jwst-observatory-hardware/jwst-spacecraft-bus/jwst-communications-subsystem'],
  jdoxSsr: ['STScI JDox: Veri kaydedici', 'https://jwst-docs.stsci.edu/jwst-observatory-hardware/jwst-solid-state-recorder'],
  commissioning: ['Rigby vd. 2023, JWST bilim performansı', 'https://arxiv.org/abs/2207.05632'],
};
