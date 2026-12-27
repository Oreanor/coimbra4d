import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { GREEN, MAIN_MINARET, PROPHETS_MOSQUE_ENTRY, SALAM_MINARET, SILVER } from './prophetsMosquePlan.ts';
import { ringAt, type P } from './oldPlan.ts';
import { town, townSolids } from './hejazPlan.ts';

// The Prophet's Mosque about 1900, in today's frame (prophetsMosquePlan): the red stone building of
// Sultan Abdulmejid, 1849 to 1861: the southern hall that still stands, an open court north of it with
// arcades on three sides, five minarets, the old town close about it.

export const MAJIDI = {
  /** 94 m wide in the south, narrower to the north; about 10 300 square metres in all */
  outer: [[-16.8, 110.7], [77.7, 110.7], [73.5, -7.5], [-8, -7.5]] as P[], court: [[10, 63.5], [58.5, 63.5], [57.5, 6], [12.5, 6]] as P[], top: 13.1,
  /** the north-eastern and north-western minarets, the short one on the west by the Gate of Mercy [x, z, height of the shaft] */
  minarets: [[69.5, -4, 33], [-4.5, -4, 33], [-15.5, 40, 22]] as [number, number, number][],
  /** the small fenced garden in the court, its palms */
  garden: [40, 38, 53, 56] as [number, number, number, number], palms: [[43, 41.5], [50, 43], [44.5, 48], [50.5, 51], [43.5, 53.5]] as P[],
} as const;
export const inside = (x: number, z: number, r: readonly P[]) => { let h = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) h = !h; } return h; };
const TOWN: P[] = [[-150, -70], [-70, -135], [60, -150], [170, -110], [215, 0], [205, 110], [150, 190], [20, 215], [-90, 190], [-160, 90]];
export const HOUSES = town(TOWN, 0.06, 21.5, [2, 4], (x, z, r) => {
  const e = r + 4.5;
  if (x > -17 - e && x < 78 + e && z > -7.5 - e && z < 111 + e) return false;
  // streets: to the Gate of Peace from the west, round the north; the line of today's road in the south stays open
  return Math.abs(z - 96) > r + 2.5 || x > -17 ? Math.abs(z - 133) > r + 4.5 : false;
}, inside);

function solids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], put = (r: P[], base: number, top: number) => out.push({ rings: [r], base, top });
  out.push({ rings: [[...MAJIDI.outer], [...MAJIDI.court]], base: -3, top: MAJIDI.top });
  put(ringAt(GREEN.x, GREEN.z, GREEN.r, 10), 12, 24); put(ringAt(SILVER.x, SILVER.z, SILVER.r * 0.9, 8), 12, 18);
  put(ringAt(...MAIN_MINARET, 2.8, 8), 10, 40); put(ringAt(...SALAM_MINARET, 2.7, 8), 10, 34);
  for (const [x, z, h] of MAJIDI.minarets) put(ringAt(x, z, 2.6, 8), -3, h + 3);
  const [x0, z0, x1, z1] = MAJIDI.garden; put([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], -1, 1.6);
  out.push(...townSolids(HOUSES));
  return out;
}

export const PROPHETS_MOSQUE_PAST: PastLook[] = [{
  of: 'prophets_mosque', year: 1900, about: true,
  shows: [{
    id: 'prophets_mosque@1900', name: 'Мечеть Пророка при османах', city: 'Medina', country: 'Saudi Arabia', anchor: PROPHETS_MOSQUE_ENTRY.anchor, heading: 0,
    sourceRefs: [
      'An Arabic history of the mosque\'s building (OpenITI, Shamela 8362): Abdulmejid\'s work of 1849 to 1861, about 10 300 square metres, the southern part of 4 056 kept, the northern of 6 246 taken down in the 1950s; five minarets; ar.wikipedia.org (المسجد النبوي): 170 lead domes, where the minarets stood; en.wikipedia.org/wiki/Prophet%27s_Mosque: red stone',
      'The southern hall, its width, the Green Dome and the two southern minarets are where the tiles have them today; the length to the north follows from the area',
      'By eye: the size of the court, how deep the arcades are, the heights of the three lost minarets, the garden with palms in the court, every house of the town',
    ],
    dimensionsMeters: [386, 46, 366], bounds: [-172, -4, -164, 228, 48, 228], lods: [400, 1500],
    clear: PROPHETS_MOSQUE_ENTRY.clear,
    // today's pavilions, shops and hotels round the courts are not there
    clearRings: [[[-300, -292], [350, -292], [350, 255], [-300, 255]], [[-275, 256], [222, 256], [222, 304], [-275, 304]]],
    collider: solids(), status: 'review_needed', assetRequests: [],
  }],
}];
export const PROPHETS_MOSQUE_PAST_ENTRIES: Record<string, Landmark> = Object.fromEntries(PROPHETS_MOSQUE_PAST.flatMap((l) => l.shows).map((s) => [s.id, s]));
