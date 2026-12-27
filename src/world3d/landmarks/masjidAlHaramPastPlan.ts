import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { KAABA, MASJID_AL_HARAM_ENTRY } from './masjidAlHaramPlan.ts';
import { ringAt, type P } from './oldPlan.ts';
import { town, townSolids } from './hejazPlan.ts';

// The Great Mosque about 1880, in today's frame (masjidAlHaramPlan): Sinan's arcades of 1571 to 1577 with
// their small domes round an oblong court, seven slim minarets, the small buildings that stood round the
// Kaaba, the street from Safa to Marwa outside the eastern wall, tall stone houses against the others.

/** The mosque's own directions: u along it to the east, v across it to the south, from the Kaaba. */
const T = -6.4 / 180 * Math.PI, CU = Math.cos(T), SU = Math.sin(T);
export const TURN = T;
export const inOld = (u: number, v: number): P => [u * CU - v * SU, u * SU + v * CU];
export const toOld = (x: number, z: number): P => [x * CU + z * SU, -x * SU + z * CU];
const oldBox = (u0: number, v0: number, u1: number, v1: number): P[] => [inOld(u0, v0), inOld(u1, v0), inOld(u1, v1), inOld(u0, v1)];
export const inside = (x: number, z: number, r: readonly P[]) => { let h = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) h = !h; } return h; };
export const OLD = {
  /** 192 by 132 m outside, 164 by 108 within: the Kaaba stands nearer the southern arcade (88 paces to 115) */
  court: oldBox(-83, -60.3, 81, 47.7), outer: oldBox(-95, -72.3, 97, 59.7), top: 8.8,
  /** the added court on the north and its middle, the gate house on the west */
  ziyada: oldBox(-52, -103, -10, -72.3), ziyadaCourt: oldBox(-42, -94, -20, -72.4), west: oldBox(-114, -16, -95, 8), westTop: 12.5,
  minarets: [[-90, -67.5], [91, -67.5], [91.5, 54.5], [-90, 54.5], [94.5, -18], [-47.5, -98], [34, -68.5]].map(([u, v]) => inOld(u, v)),
} as const;
/** Small buildings of the court: middle, half sizes, height, kind. */
export type Small = { x: number; z: number; hx: number; hz: number; h: number; look: 'well' | 'dome' | 'pavilion' | 'two' };
export const SMALL: readonly Small[] = [
  { x: 26, z: 7, hx: 4.4, hz: 5.4, h: 5.6, look: 'well' }, { x: 41, z: 0, hx: 3, hz: 3, h: 4.8, look: 'dome' }, { x: 42, z: 9, hx: 3, hz: 3, h: 4.8, look: 'dome' },
  { x: -18, z: -27, hx: 5.6, hz: 3, h: 4, look: 'two' }, { x: -23, z: 16, hx: 2.2, hz: 2.2, h: 3.8, look: 'pavilion' }, { x: 15, z: 23, hx: 2.2, hz: 2.2, h: 3.8, look: 'pavilion' }, { x: 16.4, z: -11.4, hx: 1.6, hz: 1.6, h: 3, look: 'dome' },
];
export const ARCH = { x: 23.5, z: -16.3, half: 2.3, thick: 0.6, top: 6.4 } as const, PULPIT = { x: 9, z: -21, long: 2.6 } as const;
export const POLES = { r: 18, n: 32 } as const;
/** Paved ways from the oval to the arcades: where each ends, in the mosque's own directions. */
export const PATHS: readonly P[] = ([[81, -46], [81, 0], [40, 47.7], [-20, 47.7], [-83, 20], [-83, -20], [-31, -60.3]] as P[]).map(([u, v]) => inOld(u, v));

const TOWN: P[] = [[-222, 40], [-190, -80], [-140, -150], [-95, -215], [-90, -330], [130, -326], [168, -170], [172, 60], [130, 128], [66, 178], [-54, 200], [-180, 176], [-226, 110]];
/** The street between the two hills runs along the eastern wall. */
const street = (u: number) => u > 98 && u < 116;
export const HOUSES = town(TOWN, T, 23.4, [2, 5], (x, z, r) => {
  const [u, v] = toOld(x, z), e = r + 3;
  if (street(u + r) || street(u - r) || street(u)) return false;
  for (const [u0, v0, u1, v1] of [[-95, -72.3, 97, 59.7], [-52, -103, -10, -72], [-114, -16, -95, 8]]) if (u > u0 - e && u < u1 + e && v > v0 - e && v < v1 + e) return false;
  // open ground before the added court and the western gate
  return !(u > -114 - 40 && u < -95 && Math.abs(v + 4) < r + 5);
}, inside);

function solids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], put = (r: P[], base: number, top: number, holes: P[][] = []) => out.push({ rings: [r, ...holes], base, top });
  put([...KAABA.ring], -3, KAABA.h);
  put([...OLD.outer], -3, OLD.top, [[...OLD.court]]); put([...OLD.ziyada], -3, OLD.top, [[...OLD.ziyadaCourt]]); put([...OLD.west], -3, OLD.westTop);
  for (const [x, z] of OLD.minarets) put(ringAt(x, z, 2.4, 8), -3, 38);
  for (const s of SMALL) put([[s.x - s.hx, s.z - s.hz], [s.x + s.hx, s.z - s.hz], [s.x + s.hx, s.z + s.hz], [s.x - s.hx, s.z + s.hz]], -2, s.h);
  put(ringAt(PULPIT.x, PULPIT.z, 1.6, 6), -2, 6);
  out.push(...townSolids(HOUSES));
  return out;
}

export const MASJID_AL_HARAM_PAST: PastLook[] = [{
  of: 'masjid_al_haram', year: 1880, about: true,
  shows: [{
    id: 'masjid_al_haram@1880', name: 'Мечеть аль-Харам при османах', city: 'Mecca', country: 'Saudi Arabia', anchor: MASJID_AL_HARAM_ENTRY.anchor, heading: 0,
    sourceRefs: [
      'J. L. Burckhardt, Travels in Arabia (1829, gutenberg.org/ebooks/9457): the court 250 by 200 paces, the Kaaba 115 paces from the northern and 88 from the southern arcade, pillars three deep, four on the east, 152 domes, seven minarets, nineteen gates; the well house, four pavilions, two small domed buildings, the free-standing arch 15 by 18 feet, the pulpit, 32 gilt poles, seven paved ways',
      'en.wikipedia.org/wiki/Masjid_al-Haram: 192 by 132 m outside at the end of Ottoman rule, the arcades with domes begun by Sinan in 1571; the views taken from the hills in the 1880s for the look of houses, minarets and arcades',
      'By eye: the turn of the old court (along the street from Safa to Marwa, whose line today\'s gallery keeps), the heights of arcades and minarets, the exact places of the small buildings, every house of the town; the ground is today\'s flat floor, without the steps down into the court',
    ],
    dimensionsMeters: [400, 48, 530], bounds: [-246, -4, -345, 190, 50, 216], lods: [430, 1500],
    clear: MASJID_AL_HARAM_ENTRY.clear,
    // today's towers and hotels round the mosque are not there
    clearRings: [...MASJID_AL_HARAM_ENTRY.clearRings!, [[-300, 262], [-300, 560], [330, 560], [330, 200], [196, 180], [160, 215], [60, 262]], [[176, -345], [360, -345], [500, 200], [180, 180]], [[-560, 100], [-560, 300], [-300, 300], [-300, 100]], [[78, 128], [150, 128], [150, 205], [78, 205]]],
    collider: solids(), status: 'review_needed', assetRequests: [],
  }],
}];
export const MASJID_AL_HARAM_PAST_ENTRIES: Record<string, Landmark> = Object.fromEntries(MASJID_AL_HARAM_PAST.flatMap((l) => l.shows).map((s) => [s.id, s]));
