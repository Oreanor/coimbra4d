import { AL_AQSA_MOSQUE_ENTRY, AQSA, BAYS, ZERO as AQSA_ZERO, WINGS } from './alAqsaMosquePlan.ts';
import { CELLS, DOME_OF_THE_ROCK_ENTRY, FLIGHTS, PAVILIONS, PLATFORM, PULPIT, ROCK } from './domeOfTheRockPlan.ts';
import { SEPULCHRE } from './holySepulchrePlan.ts';
import { BELFRY, JERUSALEM_1545_PAST } from './jerusalemAges1545Plan.ts';
import { wallLook, wallsOf } from './jerusalemAges570Plan.ts';
import { boundsAround, lessSolids, rowEntries, sizeOf } from './jerusalemAgesPlan.ts';
import { box, from, MOUNT, MOUNT_HEADING, mountPlace } from './jerusalemMountPlan.ts';
import { GATES, gateSolids, wallPiece, type Gate, type GateFrame, type Mouth, type WallPiece } from './jerusalemWallsPlan.ts';
import { along, builder, r2, slab } from './jerusalemYearsPlan.ts';
import { CHAIN_GATE, CORNER_GATE, EAST_GATE, MOUNT_WALLS_ENTRY, RIWAQS, STRETCHES, WEST_GATE, ZERO as COURT_ZERO } from './mountWallsPlan.ts';
import type { PastLook } from './past.ts';
import type { P2 } from './rangePlan.ts';
import type { Landmark, LandmarkSolid } from './registry.ts';
import { BRIDGE_WALLS, citadelEntry, CITADEL_ZERO, HALL, inBastion, OUTER_GATE } from './towerOfDavidPlan.ts';
import { COURT, KOTEL, WESTERN_WALL_ENTRY, ZERO as WALL_ZERO } from './westernWallPlan.ts';

// The Old City about 1150, in the crusaders' kingdom: the Church of the Holy Sepulchre just finished, the Dome of the
// Rock and Al-Aqsa as a church and the Templars' house, the court without the porticoes and minarets of later times,
// covered markets on the old main street, the medieval wall on today's line. Metres, in the plan of the Mount
// (jerusalemMountPlan). Most of it is today's models without what came later.

// ---- the town's wall: today's line and towers, plainer, lower, with gates of its own ----
const M = (u: number, half: number, spring: number, rise: number): Mouth => ({ u, half, spring, rise });
/** What each of today's gates was then: a plain gate tower with a pointed arch; where a postern or nothing stood, today's street keeps its opening. */
const MEDIEVAL: Record<string, Partial<Gate>> = {
  damascus: { id: 'stephen', h: 10.6, way: M(0, 2.2, 3.1, 2.75), flank: GATES(false).damascus.flank!.map(([a, b, c, d]) => [a, b, c, d, 11.6]) },
  jaffa: { id: 'david', h: 12.6, way: M(0, 1.9, 3.1, 2.4) }, zion: { id: 'sion', h: 12.4, way: M(-2.9, 2.1, 3, 2.6) }, lions: { id: 'jehoshaphat', h: 12.6, way: M(0, 2.2, 3.1, 2.75) },
  herod: { id: 'magdalene', h: 8.8, way: M(0, 2, 3, 2.5), shut: false }, new: { id: 'lazarus', h: 8.8, way: M(0, 2.2, 3.1, 2.75) }, dung: { id: 'dung', h: 7.2, way: M(0, 2.9, 2.9, 2.3) }, tanners: { id: 'tanners', h: 7.6, depth: 3.6, way: M(0, 1.65, 2.4, 1.9) },
};
const LOWER = 0.9;
/** The Tanners' postern a little wider than it was, so that a car goes through. */
const wider = (f: GateFrame, half: number, d: number): GateFrame => ({ ...f, o: f.at(0, d), half, at: (u, e) => f.at(u, e + d) });
export function piece1150(id: string): WallPiece {
  const p = wallPiece(id, id === 'jerusalem_walls_jaffa_gate');
  return {
    ...p, curtains: p.curtains.map(({ wall, bends }) => ({ bends, wall: { ...wall, h: r2(wall.h - LOWER), mh: 1.9, line: wall.line.map((q) => q.length === 3 ? [q[0], q[1], r2(q[2] - LOWER)] as [number, number, number] : q) } })),
    towers: p.towers.map((t) => ({ ...t, box: false, h: r2(t.h + 0.2) })), gates: p.gates.map(({ gate, frame, lift }) => ({ gate: { ...gate, niche: undefined, mh: 1.9, ...MEDIEVAL[gate.id] }, frame: gate.id === 'tanners' ? wider(frame, 2.7, 0.35) : frame, lift })),
  };
}
export const PIECES_1150 = Object.fromEntries((['', 'new_gate', 'jaffa_gate', 'west', 'zion_gate', 'dung_gate', 'lions_gate', 'herods_gate'] as const).map((k) => [`jerusalem_walls@1150${k && `-${k}`}`, piece1150(`jerusalem_walls${k && `_${k}`}`)]));
const wallSolids1150 = (p: WallPiece): LandmarkSolid[] => [...wallsOf(p), ...p.gates.flatMap(({ gate, frame, lift }) => gateSolids(gate, frame, lift))];

/** The court before St Stephen's Gate, in the gate's frame (u to the west, d outwards): its walls [u0, u1, d0, d1], the gatehouse opening to the east, an arch for today's street in the north wall. */
export const FORECOURT = {
  walls: [[9.9, 12, 5.9, 18.2], [3.1, 12, 16.2, 18.2], [-14.6, -2.3, 16.2, 18.2]] as readonly (readonly [number, number, number, number])[], h: 7.4,
  north: { u: 0.4, half: 2.7, d0: 16.2, d1: 18.2, spring: 2.7, rise: 3 }, house: { u0: -23, u1: -14.6, d0: 5.75, d1: 18.2, h: 10.2, d: 11.6, half: 2.2, spring: 3.1, rise: 2.75 },
} as const;
export const gate1150 = () => { const p = PIECES_1150['jerusalem_walls@1150']; return { f: p.gates[0].frame, lift: p.gates[0].lift }; };
function forecourtSolids(): LandmarkSolid[] {
  const { f, lift } = gate1150(), F = FORECOURT, H = F.house, N = F.north, add = (u0: number, u1: number, d0: number, d1: number, base: number, top: number): LandmarkSolid => ({ rings: [[f.at(u0, d1), f.at(u1, d1), f.at(u1, d0), f.at(u0, d0)]], base: r2(base), top: r2(top), lift });
  return [...F.walls.map(([a, b, c, d]) => add(a, b, c, d, -4, F.h + 1.4)), add(N.u - N.half, N.u + N.half, N.d0, N.d1, N.spring + N.rise * 0.7, F.h + 1.4),
    add(H.u0, H.u1, H.d0, H.d - H.half, -4, H.h + 1.4), add(H.u0, H.u1, H.d + H.half, H.d1, -4, H.h + 1.4), add(H.u0, H.u1, H.d - H.half, H.d + H.half, H.spring + H.rise * 0.7, H.h + 1.4)];
}
/** The great tower in the north-west corner: some 35 m square, 3 m out from the wall; the plan, the foot's level, the top. */
export const CORNER_TOWER = (() => { const f = along([-840.6, -246], [-892, -198.6]), at = (s: number, d: number): P2 => { const [x, z] = f.at(s, d); return [r2(x), r2(z)]; }; return { ring: [at(17.5, 3), at(52.5, 3), at(52.5, -32), at(17.5, -32)] as P2[], level: MOUNT.court + 48.6, h: 17.4 }; })();
const cornerTower = (p: WallPiece): LandmarkSolid => ({ rings: [from(p.zero, CORNER_TOWER.ring)], base: -6, top: CORNER_TOWER.h + 1.9, lift: r2(CORNER_TOWER.level - p.level) });

// ---- the covered markets: two of the three streets, side by side, over today's lanes ----
/** Blocks from north to south along the western lane: from, to, the ground at the lane in the middle. */
export const MARKETS: readonly { a: P2; b: P2; level: number }[] = (() => {
  const north = along([-411.6, -87.2], [-416.9, -37.1]), south = along([-416.9, -37.1], [-429.9, 66.1]), of = (f: typeof north, s0: number, s1: number, n: number, y: readonly number[]) => Array.from({ length: n }, (_, i) => ({ a: f.at(s0 + (s1 - s0) * i / n).map(r2) as P2, b: f.at(s0 + (s1 - s0) * (i + 1) / n).map(r2) as P2, level: MOUNT.court + y[i] }));
  return [...of(north, 21, 46.5, 2, [22.6, 22.4]), ...of(south, 24, 98, 5, [22.25, 22.45, 22.8, 23.35, 24])];
})();
/** Today's houses stand 2.4 m west of the lane, so the western wall is thin and the ways lie a little east of the lane. Across, to the right going south: the middles of the two ways, half a way, the outer faces, how thick the walls are; the vault's springing and rise, the roof. */
export const MARKET = { ways: [-0.35, -5.95], half: 2.3, out: [2.36, -9.25], spring: 3.1, rise: 2.7, top: 7.2, zero: [-422, -10] as P2, level: MOUNT.court + 22.25 } as const;
function marketSolids(): LandmarkSolid[] {
  const K = MARKET, { out, down, over } = builder(K.zero), walls = [[K.ways[0] + K.half, K.out[0]], [K.ways[1] + K.half, K.ways[0] - K.half], [K.out[1], K.ways[1] - K.half]];
  for (const m of MARKETS) { const f = along(m.a, m.b), y = m.level - K.level, strip = (d0: number, d1: number): P2[] => [f.at(0, d1), f.at(f.l, d1), f.at(f.l, d0), f.at(0, d0)]; for (const [a, b] of walls) down(strip(a, b), r2(y), r2(y + K.top + 0.5)); for (const w of K.ways) over(strip(w - K.half, w + K.half), r2(y + K.spring + K.rise * 0.7), r2(y + K.top)); }
  return out;
}

// ---- the Mount ----
/** The court's plain enclosing wall where the porticoes stand today, with gates [along it, half width]: shut ones as today's; outside on the left hand. */
export const ENCLOSURE = { h: 5, t: 1.1 } as const;
export const ENCLOSING: readonly { a: P2; b: P2; doors: readonly number[] }[] = (() => {
  const back = (i: number): [P2, P2] => { const r = RIWAQS[i], f = along(r.a, r.b); return [f.at(0, -r.depth), f.at(f.l, -r.depth)].map((q) => q.map(r2)) as [P2, P2]; }, x = back(1)[0][0], n0 = back(3), n3 = back(6), g = CHAIN_GATE, w = WEST_GATE;
  return [
    { a: [x, 100], b: [x, g.z1], doors: [] }, { a: [x, g.z0], b: [x, w.z + 3.8], doors: [53.3] }, { a: [x, w.z - 3.8], b: [x, n0[0][1]], doors: [78] },
    { a: [x, n0[0][1]], b: n0[1], doors: [] }, { a: n0[1], b: back(4)[1], doors: [58.4] }, { a: back(4)[1], b: back(5)[1], doors: [] }, { a: back(5)[1], b: [CORNER_GATE.x0, n3[1][1]], doors: [] },
  ];
})();
/** The breast wall along the south edge, where halls of later times stand today. */
export const SOUTH_EDGE: readonly (readonly [P2, P2])[] = [[[-112.2, 249.2], [AQSA.x0, 249.2]], [[WINGS[1].plan[1][0], 249.25], [69.2, 249.4]]];
export const EDGE = { h: 2.6, t: 0.9 } as const;
const COURT_ID = 'western_wall@1150-court';
function courtSolids(): LandmarkSolid[] {
  const o = COURT_ZERO, { out, down } = builder(o);
  // of today's court stay the floors, the outer walls and the gates
  const near = (x: number, z: number, x0: number, z0: number, x1: number, z1: number) => x > x0 && x < x1 && z > z0 && z < z1;
  const stays = (x: number, z: number, s: LandmarkSolid) => {
    const X = x + o[0], Z = z + o[1]; if (s.top < 0.1) return true;
    if (near(X, Z, -113.1, WEST_GATE.z - 3.9, -104.4, WEST_GATE.z + 3.9) || near(X, Z, CORNER_GATE.x0 - 0.1, CORNER_GATE.out - 0.1, CORNER_GATE.x1 + 0.1, CORNER_GATE.inn + 0.1) || near(X, Z, EAST_GATE.x0, EAST_GATE.z0, EAST_GATE.x1, EAST_GATE.z1)) return true;
    if (near(X, Z, CHAIN_GATE.x0, CHAIN_GATE.z0, CHAIN_GATE.x1, CHAIN_GATE.z1)) return s.top < 7;
    return STRETCHES.some((q) => { const f = along(q.a, q.b), t = (X - q.a[0]) * f.u[0] + (Z - q.a[1]) * f.u[1], d = Math.abs(-(X - q.a[0]) * f.u[1] + (Z - q.a[1]) * f.u[0]); return q.top > 0.1 && t > 0 && t < f.l && d < 1.6; });
  };
  const wall = (a: P2, b: P2, t: number, h: number, side: 1 | -1) => { const f = along(a, b); down([f.at(0, 0), f.at(f.l, 0), f.at(f.l, side * t), f.at(0, side * t)], 0, h); };
  for (const w of ENCLOSING) wall(w.a, w.b, ENCLOSURE.t, ENCLOSURE.h, 1); for (const [a, b] of SOUTH_EDGE) wall(a, b, EDGE.t, EDGE.h, -1);
  return [...lessSolids(MOUNT_WALLS_ENTRY.collider, stays), ...out];
}

/** Al-Aqsa's porch of that time: three bays before the three middle doors, from x0 to x1. */
export const PORCH = { x0: r2((BAYS[1].x + BAYS[2].x) / 2), x1: r2((BAYS[4].x + BAYS[5].x) / 2), z0: AQSA.z0, z1: AQSA.porch, h: 10.2 } as const;
function aqsaSolids(): LandmarkSolid[] {
  const o = AQSA_ZERO, A = AQSA, P = PORCH, { out, down, over } = builder(o), bays = BAYS.slice(2, 5);
  let edge: number = P.x0; for (const b of bays) { const h = b.big ? A.big[0] : A.small[0]; down(box(edge, P.z0, b.x - h, P.z0 + 1.6), 0, P.h); edge = b.x + h; } down(box(edge, P.z0, P.x1, P.z0 + 1.6), 0, P.h);
  over(box(P.x0, P.z0, P.x1, P.z1), 7.6, P.h);
  return [...lessSolids(AL_AQSA_MOSQUE_ENTRY.collider, (x, z) => { const X = x + o[0], Z = z + o[1]; return Z > A.porch && X > A.x0 && X < 41.5; }), ...out];
}

/** Arcades over the flights of steps that are older than 1150; the others were built from the 14th century on. */
export const OLD_ARCADES = ['south', 'southEast', 'east', 'west'] as const;
/** What stands on the Dome's platform today and did not then: whether a place in the plan belongs to it. */
export function later(x: number, z: number, y: number): boolean {
  const U = MOUNT.upper, inBox = (r: readonly P2[], e: number) => { const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]); return x > Math.min(...xs) - e && x < Math.max(...xs) + e && z > Math.min(...zs) - e && z < Math.max(...zs) + e; };
  // the arcades with the plinths of their end piers, which begin a little under the floor
  if (y > U + 0.04 || Math.abs(y - U + 0.1) < 0.005) for (const f of FLIGHTS) if (!(OLD_ARCADES as readonly string[]).includes(f.id)) { const l = along(f.a, f.b), s = (x - f.a[0]) * l.u[0] + (z - f.a[1]) * l.u[1], d = Math.abs(-(x - f.a[0]) * l.u[1] + (z - f.a[1]) * l.u[0]); if (s > -0.8 && s < l.l + 0.8 && d < 0.95) return true; }
  // the coping and the wall of the platform's edge run on where the cells stood
  const edge = Math.abs(z - PLATFORM[0][1] - (PLATFORM[1][1] - PLATFORM[0][1]) * (x - PLATFORM[0][0]) / (PLATFORM[1][0] - PLATFORM[0][0])) < 0.06;
  const flight = y < U + 0.45 && FLIGHTS.some((f) => { const l = along(f.a, f.b), t = (x - f.a[0]) * l.u[0] + (z - f.a[1]) * l.u[1], d = (z - f.a[1]) * l.u[0] - (x - f.a[0]) * l.u[1]; return t > -1.05 && t < l.l + 1.05 && d > 0.4 && d < f.run + 1.5; });
  const onWall = (c: (typeof CELLS)[number]) => c.plan.some(([a, b]) => Math.abs(x - a) < 0.01 || Math.abs(z - b) < 0.01);
  if (!edge || y > U + 0.37) for (const c of CELLS) if ((!flight || onWall(c)) && (c.floor === 0 || Math.abs(y - U) > 0.37) && inBox(c.plan, y > U + 0.37 ? 1.5 : 0.3) && (y > U || y > -0.45 && (x < -62.7 || z < -98 || Math.abs(y - (c.top - 1) / 3) < 0.03))) return true;
  if (y <= U + 0.04) return false;
  return Math.hypot(x - PAVILIONS[0][0], z - PAVILIONS[0][1]) < PAVILIONS[0][2] + 1.4 || Math.abs(x - PULPIT.x) < 1.3 && Math.abs(z - PULPIT.z) < 2.6;
}
/** The gilt cross on the dome: its foot over the platform, how high. */
export const DOME_CROSS = { y: ROCK.dome.top, h: 3.4 } as const;

/** What the bell tower lost in 1545: an eight-sided lantern with a dome over the fifth storey. */
export const LANTERN = { r: 3.3, foot: BELFRY.parapet - 0.6, wall: 39.4, dome: 43, cross: 1.7 } as const;
const T = SEPULCHRE.tower;

/** The Citadel without the Ottoman gate on the street, the bridge's walls and the hall of the mosque. */
export const inHall = (x: number, z: number, y: number) => { const o = inBastion(0, 0), e = inBastion(1, 0), n = inBastion(0, 1), a = (x - o[0]) * (e[0] - o[0]) + (z - o[1]) * (e[1] - o[1]), b = (x - o[0]) * (n[0] - o[0]) + (z - o[1]) * (n[1] - o[1]); return y > HALL.y0 + 0.65 && a > 5.4 && a < 17.6 && b > 3.4 && b < 14.6; };
export const atBridge = (x: number, z: number) => Math.hypot(x - OUTER_GATE.x, z - OUTER_GATE.z) < 5.6 || BRIDGE_WALLS.some((w) => w.some((q, i) => { if (!i) return false; const f = along(w[i - 1], q), dx = x - w[i - 1][0], dz = z - w[i - 1][1], t = dx * f.u[0] + dz * f.u[1]; return t > -0.6 && t < f.l + 0.6 && Math.abs(dz * f.u[0] - dx * f.u[1]) < 0.75; }));

const MOUNT_SRC = [
  'COJS, Dome of the Rock Renovations 1099-1187 (cojs.org/dome_of_the_rock_renovations-_1099-1187): the rock cased in marble with an altar and an iron grille; of the Templars\' new house on Al-Aqsa\'s west side Theoderich writes in the 1170s',
  'Wikipedia, Temple Mount and Minarets of Al-Aqsa: the porticoes along the west and the north and the four minarets are of the 13th-14th centuries and later',
];
const again = (e: Landmark, id: string, name: string, refs: string[], collider: LandmarkSolid[], more: Partial<Landmark> = {}, up = 3, down = 5): Landmark => { const bounds = boundsAround(collider, up, down); return { ...e, part: undefined, id, name, sourceRefs: refs, collider, bounds, dimensionsMeters: sizeOf(bounds), ...more }; };
const wallNames: Record<string, string> = { '': 'Ворота Святого Стефана', new_gate: 'Башня Танкреда', jaffa_gate: 'Ворота Давида', west: 'Западная стена города', zion_gate: 'Сионские ворота', dung_gate: 'Ворота Кожевников', lions_gate: 'Ворота Иосафата', herods_gate: 'Северная стена' };
const WALL_REFS = [
  'Israel Antiquities Authority on the walls of Jerusalem (antiquities.org.il/jerusalemwalls; seen only as a search result): the crusaders kept the Fatimid walls and only strengthened them; towers at intervals, strongholds in the corners',
  'deadseaquake.info, walls of Jerusalem: the wall of the 11th-12th centuries ran much as the Ottoman one does',
  'Wikipedia, Damascus Gate: St Stephen\'s Gate of the crusaders; excavations of 1964-66 found an outer gatehouse that opened to the east, joined to the old gate by a court between thick walls',
  'Wikipedia, Tancred\'s Tower (en.wikipedia.org/wiki/Tancred%27s_Tower): about 35 by 35 m in the north-west corner, 3 m out from under the later wall, probably of the 1060s; a postern beside it',
  'Guesses: the walls between the gates, all heights and battlements, the look of every gate; the towers stand where the Ottoman ones do. The gates of David, Sion and Jehoshaphat are put where the Jaffa, Zion and Lions\' Gates are. Openings where today\'s streets pass, though nothing says a gate stood there: the arch in the north wall of St Stephen\'s court, the Dung Gate, Herod\'s Gate; the New Gate stands for the postern by Tancred\'s Tower',
];

const sepulchre1545 = () => JERUSALEM_1545_PAST.find((l) => l.of === 'holy_sepulchre')!.shows[0];
export const JERUSALEM_1150_PAST: PastLook[] = [
  {
    of: 'western_wall', year: 1150, about: true,
    shows: [
      again(WESTERN_WALL_ENTRY, 'western_wall@1150', 'Западная стена', ['The wall as today (westernWallPlan) without the square\'s low walls, the timber way of 2007, the portico, halls and minaret over it', 'Guesses: that the wall stood as high as now (its topmost courses are later), that the ground before it was open and as high as today'],
        [...lessSolids(WESTERN_WALL_ENTRY.collider, (x, z, s) => { const X = x + WALL_ZERO[0]; return X > KOTEL.x - 2 && s.top <= KOTEL.top && !(s.top > COURT + 0.1 && X > KOTEL.x + 1.3) && s.base <= COURT; }), { rings: [from(WALL_ZERO, box(KOTEL.x, 162.9, KOTEL.x + 1.2, 166.1))], base: COURT, top: KOTEL.top }],
        { seat: WESTERN_WALL_ENTRY.seat, clearRings: undefined }),
      again(MOUNT_WALLS_ENTRY, COURT_ID, 'Стены двора', [...MOUNT_SRC, 'As today without the porticoes, minarets, the fountain house and the domed rooms; the eastern gate and the outer walls are left as they are', 'Guesses: a plain wall along the west and the north, where the porticoes\' back wall is; its height. The canons\' cloister north of the Dome, the Templars\' stores and gardens are known from writings only and are not drawn'], courtSolids(), { level: undefined, clearRings: undefined, seat: [...from(COURT_ZERO, [[...MOUNT.dome]])[0], 0] }, 3, 14),
    ],
  },
  {
    of: 'dome_of_the_rock', year: 1150, about: true,
    shows: [again(DOME_OF_THE_ROCK_ENTRY, 'dome_of_the_rock@1150', 'Храм Господень', [
      ...MOUNT_SRC, 'Wikipedia, Templum Domini (en.wikipedia.org/wiki/Templum_Domini): a church of Augustinian canons, dedicated on 1 April 1141; the Dome of the Ascension built as its baptistery', 'Smarthistory, What were the Crusades? (smarthistory.org): a gilded cross on the dome',
      'Wikipedia, Al-Mawazin (en.wikipedia.org/wiki/Al-Mawazin): the arcades with inscriptions are Mamluk, the others older than the crusades; which are which (north, north-east, north-west, south-west late) from memory, not checked',
      'Wikipedia, Dome of the Spirits: an old little dome, probably rebuilt in the 16th century; kept in today\'s form. The flights of steps are today\'s',
      'Guesses: the mosaic over the marble in green and gold (tiles took its place in the 16th century), the cross\'s form and size, plain lead on the dome',
    ], [...lessSolids(DOME_OF_THE_ROCK_ENTRY.collider, (x, z, s) => { const X = x + MOUNT.dome[0], Z = z + MOUNT.dome[1]; return (s.top <= MOUNT.upper + 0.01 && !CELLS.some((c) => c.foot < 0 && c.top < MOUNT.upper && Math.abs(X - (c.plan[0][0] + c.plan[2][0]) / 2) < 0.5 && Math.abs(Z - (c.plan[0][1] + c.plan[2][1]) / 2) < 0.5) || !later(X, Z, s.top)); })], {}, 5)],
  },
  {
    of: 'al_aqsa_mosque', year: 1150, about: true,
    shows: [again(AL_AQSA_MOSQUE_ENTRY, 'al_aqsa_mosque@1150', 'Дом тамплиеров', [
      ...MOUNT_SRC, 'Wikipedia, Al-Aqsa Mosque: the hall of 1035 with seven aisles and its front of 1065; the king\'s palace from 1104, the Templars\' house from 1119; a larger porch, an apse and a round window; the outer bays of today\'s porch are of 1217-18 and later',
      'Guesses: a porch of three bays with a flat top, that the hall stood then as it does now (much was rebuilt in 1938-42), the round window\'s place in the eastern room\'s wall, the date of that room',
      'The Templars\' great hall on the west, today the women\'s mosque, is left out: Theoderich calls it new in the 1170s',
    ], aqsaSolids(), {}, 6)],
  },
  {
    of: 'holy_sepulchre', year: 1150, about: true,
    shows: [(() => {
      const e = sepulchre1545(), q = LANTERN.r; return { ...e, id: 'holy_sepulchre@1150', name: 'Храм Гроба Господня', dimensionsMeters: [e.dimensionsMeters[0], 46, e.dimensionsMeters[2]] as [number, number, number], bounds: [...e.bounds.slice(0, 4), LANTERN.dome + LANTERN.cross + 0.6, e.bounds[5]] as Landmark['bounds'], sourceRefs: [
        ...e.sourceRefs.slice(0, -1), 'Wikipedia, Church of the Holy Sepulchre: the crusaders\' church finished in 1149; the tower lost its uppermost level in 1545',
        'Guesses: that the bell tower was already whole (it may be some years younger), the lantern with a dome on its top, the timber cone\'s height and opening, the two storeys lost in 1719',
      ], collider: [...e.collider, { rings: [slab(T.x, T.z, q, q)], base: BELFRY.storeys[1] - 0.2, top: LANTERN.dome }] };
    })()],
  },
  {
    of: 'tower_of_david', year: 1150, about: true,
    shows: [again(citadelEntry(true), 'tower_of_david@1150', 'Башня Давида', [
      ...citadelEntry(true).sourceRefs.slice(0, 2), 'Jewish Virtual Library, The Citadel of Jerusalem: in the 12th century the Citadel was widened to the north and the west beyond the old town wall; Wikipedia, Tower of David: a moat about it, the kings\' palace just south of it',
      'Guesses: that the walls and towers of the 12th century stood where those of 1310 stand now, all their heights. The kings\' palace is not drawn: nothing of it has been found that gives a plan',
    ], lessSolids(citadelEntry(true).collider, (x, z, s) => { const X = x + CITADEL_ZERO[0], Z = z + CITADEL_ZERO[1]; return !inHall(X, Z, s.top) && !(atBridge(X, Z) && s.top < 9 && s.lift === undefined); }), {}, 6)],
  },
  {
    of: 'jerusalem_walls', year: 1150, about: true,
    shows: [
      ...Object.entries(PIECES_1150).map(([id, p]) => { const key = id.slice(21); return wallLook(id, wallNames[key], p, [...wallSolids1150(p), ...(key === '' ? forecourtSolids() : key === 'new_gate' ? [cornerTower(p)] : [])], WALL_REFS, p.clear, key === 'new_gate' ? 4 : 1); }),
      (() => { const collider = marketSolids(), bounds = boundsAround(collider, 1), e: Landmark = { id: 'jerusalem_walls@1150-covered', name: 'Крытые рынки', city: 'Jerusalem', country: 'Jerusalem', anchor: mountPlace(...MARKET.zero), heading: MOUNT_HEADING, sourceRefs: [
        'Wikipedia, Butchers\' market (Jerusalem) and Perfumers\' Market: three covered streets side by side on the old main street, laid out under Queen Melisende in 1152; the western one is 125 m long, 3.71 m wide, its groin vaults on pointed arches 6.1 m high; openings in the vault for air and smoke',
        'Simplified: two streets of the three, 4.6 m wide for a car, 100 m long; a gap where today\'s steps and path cross; a plain pointed vault. The third, eastern street stays open, as today\'s houses stand there',
      ], dimensionsMeters: sizeOf(bounds), bounds, lods: [240, 800], clear: [], collider, status: 'review_needed', assetRequests: [] }; return e; })(),
      ...rowEntries('jerusalem_walls@1150'),
    ],
  },
];
