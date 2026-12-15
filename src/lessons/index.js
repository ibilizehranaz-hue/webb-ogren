// Ders listesi (zorluk sırası; her ders bir öncekinin üstüne kurulur).
import tanis from './l01-tanis.js';
import isik from './l02-isik.js';
import hizala from './l03-hizala.js';
import kilit from './l04-kilit.js';
import kizilotesi from './l05-kizilotesi.js';
import soguk from './l06-soguk.js';
import filtre from './l07-filtre.js';
import dedektor from './l08-dedektor.js';
import tayf from './l09-tayf.js';
import l2 from './l10-l2.js';
import gorev from './l11-gorev.js';

const list = [
  tanis,
  isik,
  hizala,
  kilit,
  kizilotesi,
  soguk,
  filtre,
  dedektor,
  tayf,
  l2,
  gorev,
];

export const LESSONS = list.map((l, i) => ({ ...l, no: i + 1, params: l.params || {} }));
export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
