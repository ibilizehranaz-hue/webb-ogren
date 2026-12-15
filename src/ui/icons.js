// İnce çizgili SVG ikonlar (24×24, currentColor).
const P = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 7h8M8 10.5h6"/>',
  parts: '<path d="m12 2.5 8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/><path d="m12 12 8.2-4.75M12 12v9.5M12 12 3.8 7.25"/>',
  play: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 9 5 3-5 3z"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  chevR: '<path d="m9 6 6 6-6 6"/>',
  chevL: '<path d="m15 6-6 6 6 6"/>',
  chevD: '<path d="m6 9 6 6 6-6"/>',
  chevU: '<path d="m6 15 6-6 6 6"/>',
  rotL: '<path d="M4 4v5h5"/><path d="M4.9 15a8 8 0 1 0 1.6-8.4L4 9"/>',
  rotR: '<path d="M20 4v5h-5"/><path d="M19.1 15a8 8 0 1 1-1.6-8.4L20 9"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  reset: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  run: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor" stroke="none"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  mirror: '<path d="m12 3 3.5 2v4L12 11 8.5 9V5z"/><path d="m5 9.5 3.5 2v4L5 17.5l-3.5-2v-4z" transform="translate(1.5 0)"/><path d="m19 9.5 3.5 2v4L19 17.5l-3.5-2v-4z" transform="translate(-1.5 0)"/><path d="m12 13 3.5 2v4L12 21l-3.5-2v-4z"/>',
  secondary: '<circle cx="12" cy="12" r="4"/><path d="M12 3v5M4.5 17.5 8.6 14M19.5 17.5 15.4 14"/>',
  struts: '<path d="M12 4 4 20M12 4l8 16M12 4v16"/><circle cx="12" cy="4" r="1.6"/>',
  shield: '<path d="M2 12 8 6.5h8l6 5.5-6 5.5H8z"/><path d="M5 12h14M8 9.5h8M8 14.5h8"/>',
  instrument: '<rect x="4" y="6" width="16" height="12" rx="1"/><circle cx="12" cy="12" r="3"/><path d="M4 10h3M17 14h3"/>',
  bus: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/><circle cx="16" cy="12.5" r="1"/>',
  solar: '<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M3 12h18M9 6v12M15 6v12"/>',
  antenna: '<path d="M5 10a7 7 0 0 0 9 9"/><path d="m9.5 14.5 5-5"/><circle cx="16" cy="8" r="1.6"/><path d="M8 21h8M12 17.5V21"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  thermo: '<path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  star: '<path d="m12 3 2.6 6 6.4.6-4.9 4.2 1.5 6.2L12 16.8 6.4 20l1.5-6.2L3 9.6 9.4 9z"/>',
  filter: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="7" r="2.2"/><circle cx="16.8" cy="13.6" r="2.2"/><circle cx="7.2" cy="13.6" r="2.2"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12.5 9 5 9-5M3 16.5l9 5 9-5"/>',
  wave: '<path d="M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0 2 3 2 3"/>',
  signal: '<path d="M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7"/><circle cx="12" cy="12" r="1.5"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  orbit: '<ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-20 12 12)"/><circle cx="12" cy="12" r="2.5"/><circle cx="20" cy="8" r="1.4"/>',
  camera: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  ruler: '<path d="m3 17 14-14 4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="1"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  rocket: '<path d="M12 2c3 2.5 4.5 6 4.5 10L14 15h-4l-2.5-3C7.5 8 9 4.5 12 2z"/><circle cx="12" cy="9" r="1.6"/><path d="M8.5 13 5.5 15.5 6 19l3-1.5M15.5 13l3 2.5L18 19l-3-1.5M10.5 18l1.5 3.5 1.5-3.5"/>',
  hex: '<path d="m12 2.5 8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3 18l3 3 6.2-6.2a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  data: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  compare: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M12 2v20"/><path d="m8.5 10-2 2 2 2M15.5 10l2 2-2 2"/>',
  atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
  planet: '<circle cx="12" cy="12" r="5.5"/><path d="M3 15.5c-1.6 1.8-.6 3 3 2.2 3.5-.8 8-3 11.2-5.4 3.2-2.4 4.3-4.4 2.8-5-1-.4-2.6 0-4.4.7"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
};

export function icon(name, cls = '') {
  const body = P[name] || P.hex;
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

// Logo: Webb'in 18 altıgen aynası (düz kenarlı altıgenler, 5 sütun).
export function logoSVG() {
  const r = 7.2;
  const h = Math.sqrt(3) * r;
  const cols = [
    [-3 * r, [-1, 0, 1]],
    [-1.5 * r, [-1.5, -0.5, 0.5, 1.5]],
    [0, [-2, -1, 1, 2]],
    [1.5 * r, [-1.5, -0.5, 0.5, 1.5]],
    [3 * r, [-1, 0, 1]],
  ];
  const hex = (cx, cy, rr) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i;
      return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`;
    }).join(' ');
  let s = '';
  for (const [x, ys] of cols) for (const y of ys) s += `<polygon points="${hex(x, y * h, r * 0.9)}"/>`;
  return `<svg viewBox="-34 -34 68 68" aria-hidden="true">
    <circle r="32" fill="none" stroke="#009BDB" stroke-opacity=".45" stroke-width="1.2"/>
    <g fill="#E3B23C" stroke="#7a5410" stroke-width=".8">${s}</g>
    <circle r="2.2" fill="#05080F" stroke="#E3B23C" stroke-width="1"/>
  </svg>`;
}
