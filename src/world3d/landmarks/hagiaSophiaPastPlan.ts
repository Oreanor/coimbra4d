import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { HAGIA, HAGIA_SOPHIA_ENTRY, hagiaSophiaSolids, type HagiaParts, type Minaret } from './hagiaSophiaPlan.ts';
import { box, groundOf, ringAt, type P } from './oldPlan.ts';

// Hagia Sophia through its ages, in today's frame (hagiaSophiaPlan): the timber-roofed basilica of 415, then
// Justinian's church out of today's own pieces, each there from the time it was built. Every look stands for a
// stretch of years in which the outside stayed the same.

/** The ground the game draws (it smooths the height data) over the anchor's, every 20 m from x -160, z -100. */
export const sophiaGround = groundOf(-160, -100, 20, [
  [-9.6, -8.6, -7.5, -6.4, -5.1, -3.7, -2.1, -0.5, 1.4, 3.2, 4.5, 5.1, 4.8, 3.7, 2],
  [-9.6, -8.8, -7.8, -6.8, -5.5, -4.1, -2.4, -0.7, 1.1, 2.9, 4.2, 4.8, 4.6, 3.7, 1.8],
  [-9.4, -8.6, -7.8, -6.9, -5.8, -4.3, -2.7, -1, 0.9, 2.5, 3.9, 4.4, 4.2, 3, 1.4],
  [-8.7, -8.2, -7.6, -6.7, -5.8, -4.3, -2.7, -1, 0.6, 2.1, 3.4, 4, 3.5, 2.3, 0.6],
  [-8, -7.6, -7, -6.5, -5.4, -4.2, -2.6, -1.1, 0.3, 1.7, 3.1, 3.4, 2.6, 1.3, -0.5],
  [-7.1, -6.8, -6.5, -5.8, -5, -3.9, -2.6, -1.3, 0, 1.2, 2.4, 2.5, 1.6, 0, -1.8],
  [-6, -6, -5.6, -5.1, -4.5, -3.5, -2.7, -1.5, -0.4, 0.5, 1.2, 1.4, 0.2, -1.4, -3.1],
  [-4.9, -4.9, -4.8, -4.4, -3.9, -3.4, -2.6, -1.9, -0.9, -0.2, 0.1, -0.1, -1.2, -2.7, -4.4],
  [-3.8, -4.1, -4, -3.8, -3.5, -3.1, -2.6, -2.1, -1.4, -1, -0.9, -1.3, -2.4, -3.8, -5.3],
  [-2.9, -3.3, -3.5, -3.4, -3.2, -3, -2.6, -2.2, -2, -1.7, -1.8, -2.3, -3.3, -4.7, -6.2],
  [-2.2, -2.7, -2.9, -3.1, -3, -2.9, -2.7, -2.4, -2.3, -2.3, -2.5, -3.1, -4.2, -5.5, -6.8],
  [-1.6, -2.2, -2.6, -2.8, -3, -2.9, -2.9, -2.8, -2.8, -2.9, -3.2, -3.8, -4.8, -6.1, -7.3],
]);
const g = sophiaGround;

/** A court with roofed walks on three sides, the church on the fourth (at x1): outer walls, how deep the walks are, the bays of the west and of each side. */
export type Court = { x0: number; x1: number; z0: number; z1: number; deep: number; west: number; side: number };
export const COURT = { wall: 7.4, eaves: 5.7, spring: 3.4, gate: 5.6, gateHalf: 2.6 } as const;
/** Justinian's: 42 m deep before the outer narthex, as long as that is wide. */
export const ATRIUM: Court = { x0: -99, x1: -57, z0: -35.3, z1: 29.5, deep: 7, west: 7, side: 4 };
export const OLD_ATRIUM: Court = { x0: -62, x1: -37.6, z0: -25, z1: 25, deep: 5.5, west: 5, side: 2 };
export type Bay = { x: number; z: number; half: number; nx: number; nz: number; lift: number; gate: boolean };
/** The bays of the walks: the middle of each on the outer wall's line, the way out of the court. */
export function courtBays(c: Court): Bay[] {
  const out: Bay[] = [], w = (c.z1 - c.z0 - 2 * c.deep) / c.west, s = (c.x1 - c.x0 - c.deep) / c.side;
  const at = (x: number, z: number, nx: number, nz: number, half: number, gate = false) => out.push({ x, z, nx, nz, half, gate, lift: g(x - nx * c.deep / 2, z - nz * c.deep / 2) });
  for (let k = 0; k < c.west; k++) at(c.x0, c.z0 + c.deep + (k + 0.5) * w, -1, 0, w / 2, k === c.west >> 1);
  for (let k = 0; k < c.side; k++) for (const n of [-1, 1]) at(c.x0 + c.deep + (k + 0.5) * s, n < 0 ? c.z0 : c.z1, 0, n, s / 2);
  return out;
}
/** The two square corners between the walks. */
export const courtCorners = (c: Court) => [-1, 1].map((s) => { const x = c.x0 + c.deep / 2, z = s < 0 ? c.z0 + c.deep / 2 : c.z1 - c.deep / 2; return { x, z, s, lift: g(x, z) }; });
/** Piers and pairs of columns along the court's side of a bay, from its middle. */
export const courtPosts = (half: number, gate: boolean): { u: number; pier: boolean }[] => gate ? [{ u: -half, pier: true }, { u: half, pier: true }] : [{ u: -half, pier: true }, { u: -half / 3, pier: false }, { u: half / 3, pier: false }, { u: half, pier: true }];

function courtSolids(c: Court): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], C = COURT;
  for (const b of courtBays(c)) {
    // a box of the bay: along the wall from u0 to u1, inwards from d0 to d1
    const q = (u0: number, u1: number, d0: number, d1: number): P[] => [[u0, d0], [u1, d0], [u1, d1], [u0, d1]].map(([u, d]): P => [b.x + b.nz * u - b.nx * d, b.z - b.nx * u - b.nz * d]);
    const put = (r: P[], base: number, top: number) => out.push({ rings: [r], base, top, lift: b.lift });
    if (b.gate) {
      put(q(-b.half, -C.gateHalf, 0, 0.6), -3, C.wall); put(q(C.gateHalf, b.half, 0, 0.6), -3, C.wall); put(q(-C.gateHalf, C.gateHalf, 0, 0.6), C.gate, C.wall);
    } else put(q(-b.half, b.half, 0, 0.6), -3, C.wall);
    put(q(-b.half, b.half, 0, c.deep), b.gate ? C.gate : C.eaves - 0.6, 6.6);
    for (const { u, pier } of courtPosts(b.half, b.gate)) { const r = pier ? 0.5 : 0.35; put(q(u - r, u + r, c.deep - 0.9, c.deep - 0.1), -3, 5); }
  }
  for (const k of courtCorners(c)) {
    const d = c.deep / 2;
    out.push({ rings: [box(k.x - d, k.s < 0 ? k.z - d : k.z + d - 0.6, k.x + d, k.s < 0 ? k.z - d + 0.6 : k.z + d)], base: -3, top: C.wall, lift: k.lift }, { rings: [box(k.x - d, k.z - d, k.x - d + 0.6, k.z + d)], base: -3, top: C.wall, lift: k.lift }, { rings: [box(k.x - d, k.z - d, k.x + d, k.z + d)], base: C.eaves - 0.6, top: 7, lift: k.lift });
  }
  return out;
}
/** The fountain in the middle of a court: basin's radius, the little dome's top. */
export const FOUNTAIN = { x: -75, z: -2.9, r: 3.4, top: 8.2 } as const;
const fountainSolids = (): LandmarkSolid[] => { const F = FOUNTAIN, lift = g(F.x, F.z); return [{ rings: [ringAt(F.x, F.z, F.r + 0.9, 10)], base: -3, top: 1.2, lift }, { rings: [ringAt(F.x, F.z, F.r + 0.3, 10)], base: 4.4, top: 7, lift }]; };

/** Justinian's column on the square south of the west front: seven steps, the pedestal, the shaft in bronze, the horseman. */
export const COLUMN = { x: -62, z: 90, steps: 7, half: 6.6, step: 0.42, pedestal: 3.3, foot: 10.4, r: 2.5, neck: 46, cap: 49, plinth: 50.4, statue: 7.5 } as const;
function columnSolids(horseman: boolean): LandmarkSolid[] {
  const K = COLUMN, lift = g(K.x, K.z), sq = (h: number) => box(K.x - h, K.z - h, K.x + h, K.z + h), y = K.steps * K.step, put = (r: P[], base: number, top: number): LandmarkSolid => ({ rings: [r], base, top, lift });
  return [put(sq(K.half), -3, y * 0.45), put(sq(K.half - 1.5), -3, y), put(sq(K.pedestal), -3, K.foot), put(ringAt(K.x, K.z, K.r, 10), K.foot, K.neck), put(sq(3.2), K.neck, K.plinth), ...(horseman ? [put(box(K.x - 2.6, K.z - 1, K.x + 2.8, K.z + 1), K.plinth, K.plinth + 6)] : [])];
}

/** The bell tower over the second and third of the west front's four old buttresses. */
export const BELFRY = { x0: -61.6, x1: -55.4, z0: -6.1, z1: 4, foot: 10.2, floors: [15.2, 20.2, 25.4], top: 28.6 } as const;
/** The first minaret, of timber, on the great buttress beside the western half dome. */
export const TIMBER = { x: -15, z: 25.6, half: 1.9, foot: 34, neck: 40.5, r: 1.15, balcony: 50.5, cone: 54, top: 60.5 } as const;
const F = HAGIA.flyers.z, S = HAGIA.spurs, [SINAN_A, SINAN_B, BRICK, BAYEZID] = HAGIA.minarets as readonly Minaret[];
/** The brick minaret before the Fossatis raised it to the others' height. */
const LOW_BRICK: Minaret = { ...BRICK, balcony: 40.5, cone: 46.4, top: 53.6 };

/** What the outside is faced with: marble slabs, bare plaster, the Fossatis' yellow with red stripes. */
export type Skin = 'marble' | 'plaster' | 'striped';
export type Age = HagiaParts & {
  skin: Skin;
  /** the masses against the walls in brick, plainly newer than the church */
  brick?: boolean;
  sign: 'cross' | 'crescent';
  belfry?: 'bells' | 'empty';
  timber?: boolean;
  atrium?: boolean;
  column?: 'horseman' | 'bare';
};
const HIGH = { spring: HAGIA.drum.spring, top: HAGIA.dome.top }, INNER = F.slice(1, 5), PORCHES = [S[2], S[6]], PROPS = [...PORCHES, S[4], S[5], S[8]];
/** Justinian's church by the first year of each age. */
export const AGES: Record<number, Age> = {
  537: { skin: 'marble', sign: 'cross', spurs: PORCHES, flyers: [], minarets: [], dome: { spring: 43.9, top: 50 }, atrium: true, column: 'horseman' },
  562: { skin: 'marble', sign: 'cross', spurs: PORCHES, flyers: [], minarets: [], dome: HIGH, atrium: true, column: 'horseman' },
  1317: { skin: 'plaster', brick: true, sign: 'cross', spurs: PROPS, flyers: INNER, minarets: [], dome: HIGH, belfry: 'bells', atrium: true, column: 'horseman' },
  1453: { skin: 'plaster', brick: true, sign: 'crescent', spurs: PROPS, flyers: INNER, minarets: [], dome: HIGH, belfry: 'empty', timber: true, atrium: true, column: 'bare' },
  1515: { skin: 'plaster', brick: true, sign: 'crescent', spurs: PROPS, flyers: INNER, minarets: [LOW_BRICK, BAYEZID], dome: HIGH, belfry: 'empty', timber: true, atrium: true },
  1577: { skin: 'plaster', sign: 'crescent', spurs: S, flyers: F, minarets: [SINAN_A, SINAN_B, LOW_BRICK, BAYEZID], dome: HIGH, belfry: 'empty', atrium: true },
  1849: { skin: 'striped', sign: 'crescent', spurs: S, flyers: F, minarets: HAGIA.minarets, dome: HIGH },
};
/** With minarets at the west corners the court's side walks begin behind their feet. */
export const courtOf = (a: Age): Court | null => a.atrium ? a.minarets.length > 2 ? { ...ATRIUM, x1: -58.2 } : ATRIUM : null;
export function ageSolids(a: Age): LandmarkSolid[] {
  const out = hagiaSophiaSolids(a), B = BELFRY, T = TIMBER, court = courtOf(a), lift = HAGIA.level;
  if (a.belfry) out.push({ rings: [box(B.x0, B.z0, B.x1, B.z1)], base: B.foot, top: B.floors[2] + 1, lift });
  if (a.timber) out.push({ rings: [box(T.x - T.half, T.z - T.half, T.x + T.half, T.z + T.half)], base: T.foot, top: T.neck, lift }, { rings: [ringAt(T.x, T.z, T.r + 0.2, 6)], base: T.neck, top: T.cone + 2, lift });
  if (court) out.push(...courtSolids(court), ...fountainSolids());
  if (a.column) out.push(...columnSolids(a.column === 'horseman'));
  return out;
}

/** The church of 415: walls by |z| of the rows, eaves and ridges over its own floor. */
export const OLD = { level: -1, foot: -8, x0: -30, x1: 40, nave: 8.4, side: 23.5, eaves: 9.6, lean: 15.6, wall: 23, ridge: 28.4, narthex: -36.6, narthexTop: 8.4, narthexLean: 11.4, apse: 7, apseTop: 15.4, porch: { half: 14, out: 7.4, h: 9.4 } } as const;
function oldSolids(): LandmarkSolid[] {
  const O = OLD, out: LandmarkSolid[] = [], put = (r: P[], base: number, top: number, lift: number = O.level) => out.push({ rings: [r], base, top, lift }), R = HAGIA.treasury;
  put(box(O.x0, -O.side, O.x1, O.side), O.foot, O.eaves + 1);
  put(box(O.x0, -O.side * 0.68, O.x1, O.side * 0.68), O.eaves, O.lean - 1.5);
  put(box(O.x0, -O.nave, O.x1, O.nave), O.lean - 2, O.wall + 1.4);
  put(box(O.x0, -O.nave * 0.4, O.x1, O.nave * 0.4), O.wall, O.ridge - 1);
  put(box(O.narthex, -O.side, O.x0, O.side), O.foot, O.narthexTop + 1);
  put(ringAt(O.x1, 0, O.apse, 12), O.foot, O.apseTop + 1);
  put(ringAt(R.x, R.z, R.r, 12), HAGIA.foot, R.top, R.level); put(ringAt(R.x, R.z, 5, 12), R.top, R.dome - 1, R.level);
  out.push(...courtSolids(OLD_ATRIUM));
  // the porch on the street: its columns (the middle way is open), what they carry
  const p = O.porch, x = OLD_ATRIUM.x0, lift = porchLift;
  for (const u of porchColumns) put(box(x - p.out + 0.2, u - 0.7, x - p.out + 1.6, u + 0.7), -3, p.h, lift);
  put(box(x - p.out, -p.half, x, p.half), p.h - 1.8, p.h + 1.6, lift);
  return out;
}
export const porchLift = g(OLD_ATRIUM.x0 - 4, 0);
/** The porch's columns by z: pairs either side of the wide arch in the middle. */
export const porchColumns = [-13.1, -8.4, -3.7, 3.7, 8.4, 13.1] as const;

/** The square south-west of the church with the sultans' tombs, the school and the fountain; its western half alone, without the three great tombs. */
const TOMBS: [number, number][] = [[-95, 56], [-48, 56], [-36, 64], [-18, 64], [-16, 56], [50, 56], [50, 100], [-95, 100]], YARD: [number, number][] = [[-95, 56], [-48, 56], [-36, 64], [-26, 66], [-26, 100], [-95, 100]];
const E = HAGIA_SOPHIA_ENTRY;
const look = (year: number, until: number, name: string, sourceRefs: string[], collider: LandmarkSolid[], o: { bounds: Landmark['bounds']; clearRings?: Landmark['clearRings'] }): PastLook => ({
  of: 'hagia_sophia', year, until,
  shows: [{
    id: `hagia_sophia@${year}`, name, city: E.city, country: E.country, anchor: E.anchor, heading: E.heading, sourceRefs, collider,
    dimensionsMeters: [o.bounds[3] - o.bounds[0], o.bounds[4], o.bounds[5] - o.bounds[2]], bounds: o.bounds, lods: [380, 1500], clear: E.clear, clearRings: o.clearRings, status: 'review_needed', assetRequests: [],
  }],
});
const early = (year: number, top: number) => ({ bounds: [-99.8, -11, -59.2, 63.3, top, year < 1500 ? 98 : 62.4] as Landmark['bounds'], clearRings: [TOMBS] });
const HISTORY = 'istanbultarihi.ist/assets/uploads/pdf/ayasofya-300.pdf (Büyük İstanbul Tarihi, Ayasofya)', LEGACY = 'thebyzantinelegacy.com/hagia-sophia', WIKI = 'en.wikipedia.org/wiki/Hagia_Sophia';
const SQUARE = `Justinian's court: ${LEGACY}: 42 m from the outer narthex, pairs of columns between piers on three sides, a marble fountain in the middle; its height and roofs by eye`;
const STANDING = 'Justinian\'s column: en.wikipedia.org/wiki/Column_of_Justinian: brick under bronze plaques on seven marble steps, the horseman with a globe, his right hand to the east; a review of Boeck\'s book in Byzantinische Rezension: over 50 m, the statue 7.5 m; its exact place on the square is a guess';

export const HAGIA_SOPHIA_PAST: PastLook[] = [
  look(415, 532, 'Святая София Феодосия', [
    `${HISTORY}: the church of 415 a basilica under a pitched timber roof, its porch with twelve lambs in relief found by Schneider before today's west front, the round treasury already there`,
    `${LEGACY}: a gabled monumental porch before the court; a basilica of three or five aisles`,
    'Guesses: the size of the church (five aisles, 47 m across, its west end behind the porch that was found), all heights, the windows and colours',
  ], oldSolids(), { bounds: [-71.4, -11, -59.2, 47.8, 30.6, 26], clearRings: [TOMBS] }),
  look(537, 558, 'Святая София Юстиниана', [
    `${LEGACY}: the first dome larger and lower, its curve that of the pendentives, about 6 m under today's; walls faced with white Proconnesian marble`, SQUARE, STANDING,
    'Today\'s body, half domes and great buttresses without anything known to be later; how far the marble facing went and the side porches are guesses',
  ], ageSolids(AGES[537]), early(537, 60)),
  look(562, 1204, 'Святая София с новым куполом', [
    `${WIKI}: the dome fell in 558, the new one of 562 stands 20 Byzantine feet higher; its west side mended after 989 and its east after 1346 to the same shape`, SQUARE, STANDING,
  ], ageSolids(AGES[562]), early(562, 62.6)),
  look(1317, 1453, 'Святая София с контрфорсами', [
    `${HISTORY}: four buttresses before the west front, of the 10th, 13th or 14th century, a bell tower over the second and third`,
    `${WIKI}: in 1317 Andronikos II had great buttresses built on the north and east sides`, 'smarthistory.org: Grelot\'s and van Hove\'s prints of about 1680 for the bell tower over the buttresses', SQUARE, STANDING,
    'Guesses: which of today\'s masses on the north and east are of 1317, the bell tower\'s sizes, the worn plaster',
  ], ageSolids(AGES[1317]), early(1317, 62.6)),
  look(1453, 1481, 'Мечеть Айя-София', [
    `${HISTORY}: Mehmed II had a timber minaret put on the turret beside the western half dome`, 'medievalists.net on Raby: the horseman was taken down under Mehmed II, the column stood into the 16th century', SQUARE,
    'Guesses: the timber minaret\'s height and shape',
  ], ageSolids(AGES[1453]), early(1453, 61)),
  look(1515, 1573, 'Айя-София с первыми минаретами', [
    `${HISTORY}: the first brick minaret of Mehmed II or Bayezid II, lower than the others till the 19th century; ${WIKI}: the north-east one of Bayezid II`, 'Justinian\'s column gone by about 1515', SQUARE,
    'The sources disagree about which minaret is whose; how much lower the brick one was, and that the timber one stood till Sinan\'s works, are guesses',
  ], ageSolids(AGES[1515]), early(1515, 63.2)),
  look(1577, 1680, 'Айя-София Синана', [
    `${HISTORY}: Sinan added a long buttress wall at either end of the four old ones; the sultans' tombs beside the church (1577 to 1608) stand as they do today`, `${WIKI}: the two great western minarets by Sinan`,
    'Grelot\'s print of 1680 still has the bell tower; when it went is not known, so the years after it are left out', SQUARE,
  ], ageSolids(AGES[1577]), { bounds: [-99.8, -11, -59.2, 63.3, 66.5, 62.4], clearRings: [YARD] }),
  look(1849, 1935, 'Айя-София братьев Фоссати', [
    `${WIKI}: the Fossatis' works of 1847 to 1849: plaster tinted yellow and red, the minarets evened`, 'caareviews.org/reviews/270: fresh plaster with red horizontal stripes', 'When the stripes went is not known: the last year is that of the museum; the width of the stripes by eye',
  ], ageSolids(AGES[1849]), { bounds: E.bounds, clearRings: E.clearRings }),
];
