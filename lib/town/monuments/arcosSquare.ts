import type { Builder, Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { AXIS } from '../aqueduct.ts';
import { bedOf, drape, drapedTop } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { pathOf } from '../wallPath.ts';
import { creeper, GROWTH, stem, STEMS, TRUNK, type Face } from './arcosCreepers.ts';
import { freitasKerb } from './freitasKerb1960.ts';
import { pavement, within } from './maioSquare.ts';
import { v3, type MeshKit } from './modernParts.ts';

// The open ground of setts on both sides of the Arcos do Jardim about 1960, after the houses that leaned on the arches came down in 1959 (alta-174) and before the roundabout: its kerbs, two narrow
// islands along the track of the garden's alley, the lawn in the shape of a horseshoe before the arch of honour with its low wall, the bed of flowers by it, and the creepers on the piers.
// Kerbs and islands: the town plan of 1960 (Gonçalves 2010, fig. 32), good to 1-2 m, moved 1.5 m south there, for the plan has the aqueduct so much and more too far north. What grows on the piers:
// arquin-24624 and 24625 (1951-53), commons-154 (1964), commons-126 (1968), makers-383 (1969). The lawn: commons-154. Dossier: sites/coimbra-timeline/dossiers/year-1960/arcos-do-jardim.md.

/** The square as data/streets.json has it from 1950 on; the horseshoe is left out of it. */
export const KERBS: readonly { kerb: P[]; wide: number; side: 1 | -1 }[] = [
  { kerb: [[447, 208.5], [452, 212.5], [462, 217], [472, 221.5], [480, 224.5], [487, 222.5], [489.8, 218]], wide: 1.9, side: -1 },
  { kerb: [[501.8, 216], [501.8, 229.5], [505.5, 235], [514, 238.5], [523, 242], [529.2, 239.1]], wide: 2, side: -1 },
  { kerb: [[537.8, 247.4], [524, 262.5], [507, 280.5]], wide: 2.2, side: -1 },
  { kerb: [[447.8, 279.4], [449.8, 282.5], [451.6, 290], [463.6, 343]], wide: 2.3, side: 1 },
];
export const NORTH_ISLAND: P[] = [[458.6, 281.8], [461.8, 281.4], [463.1, 283], [465.4, 296], [464.8, 298], [462.5, 298.6], [459.3, 297.6], [458.1, 295]];
export const SOUTH_ISLAND: P[] = [[464, 311.6], [466, 311], [467.2, 313], [470.2, 325], [472.6, 335.5], [472.8, 341], [470, 342], [467, 330], [464.7, 319]];
/** From its western side round its head to the eastern. */
export const HORSESHOE: P[] = [[479, 345], [476.4, 331], [475, 320], [475.6, 308], [476.4, 302], [478, 298.8], [480.6, 296.7], [484, 295.7], [487, 296], [489.6, 297.8], [491.2, 300.6], [491.8, 304], [491.8, 345]];
const WALK = 1.35, SQUARE = { id: 'arcos-do-jardim-1959', kind: 'square', width: 0, line: [], from: 1950, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];
const UP = v3(0, 1, 0), clamp01 = (t: number) => Math.min(1, Math.max(0, t)), ease = (t: number) => { const k = clamp01(t); return k * k * (3 - 2 * k); };
/** How high the lawn lies over the ground outside: knee-high along the alley, a kerb along the upper road, and down to the field behind. */
export const raised = (x: number, z: number) => (0.24 + 0.6 * ease((490 - x) / 11) * ease((z - 296) / 14)) * (1 - ease((z - 331) / 14));
/** The low wall before the houses of the Bairro Sousa Pinto: its eastern end by portugal-866 (camera at 501, 283.5, from the corners of the last house; good to a metre), the western one a guess. */
export const LANE_WALL: P[] = [[445.4, 253.3], [441, 252], [430, 248.1], [419.5, 243.9], [411, 239.7]];
/** The mast of concrete and the lamp of the northern island: arquin-24624, whose camera was worked out from the three arches (460, 321.5; good to 2-3 m). The lamp is lit and drawn by cities/coimbra/lamps.ts. */
export const MAST: P = [461.8, 294.8], LAMP: P = [459.4, 293.6];

const rnd = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

const arcosSquare: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, floor = it.floor ?? 84, own = ([x, z]: P): P => [x - x0, z - z0], town: Ground = (x, z) => ground(x - x0, z - z0) + floor, c = [4, 8, 20][detail];
  const bed = drapedTop(bedOf(town, liftOf(SQUARE, detail), c), c), y: Ground = (x, z) => bed(x + x0, z + z0) - floor;
  for (const { kerb, wide, side } of KERBS) { const line = kerb.map(own); pavement(kit, line, within(line, wide, side, false).reverse(), y, side, detail, x0, z0); }
  for (const ring of [NORTH_ISLAND, SOUTH_ISLAND]) pavement(kit, ring.map(own), [], y, 1, detail, x0, z0);
  // the horseshoe: a pavement, a low wall with a coping, and the lawn behind it
  const edge = HORSESHOE.map(own), foot = within(HORSESHOE, WALK, 1, false), back = within(HORSESHOE, WALK + 0.3, 1, false); pavement(kit, edge, foot.map(own).reverse(), y, 1, detail, x0, z0);
  const lawnAt = (x: number, z: number) => y(x, z) + 0.14 + raised(x + x0, z + z0);
  kit.material = 'lawn'; drape(kit, back.map(own), (x, z) => lawnAt(x, z) + (detail === 2 ? 0.1 : 0), c, x0, z0);
  const cut = (p: P, q: P, k: number): P => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  for (let i = 0; i + 1 < foot.length; i++) for (let k = 0, m = Math.max(1, Math.round(Math.hypot(foot[i + 1][0] - foot[i][0], foot[i + 1][1] - foot[i][1]) / [3, 8, 60][detail])); k < m; k++) {
    const [a, b] = [k / m, (k + 1) / m].map((t) => own(cut(foot[i], foot[i + 1], t))), [e, f] = [k / m, (k + 1) / m].map((t) => own(cut(back[i], back[i + 1], t))), top = ([x, z]: P, l: P) => v3(x, lawnAt(...l) + 0.06, z);
    if (raised(...foot[i]) + raised(...foot[i + 1]) < 0.02) continue;
    const out = v3(a[0] - e[0], 0, a[1] - e[1]); kit.material = 'stoneAncaOld';
    kit.quad(v3(a[0], y(...a) - 0.15, a[1]), v3(b[0], y(...b) - 0.15, b[1]), top(b, f), top(a, e), out); kit.quad(top(a, e), top(b, f), top(f, f), top(e, e), UP);
    if (detail < 2) kit.quad(top(e, e), top(f, f), v3(f[0], lawnAt(...f) - 0.15, f[1]), v3(e[0], lawnAt(...e) - 0.15, e[1]), v3(-out.x, 0, -out.z));
  }
  if (detail < 2) {
    // a round bed of bare earth in the head, a pale line along the wall and curls of it on the grass
    const line = (pts: P[], w: number, up: number) => { for (let i = 0; i + 1 < pts.length; i++) { const [p, q] = [pts[i], pts[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n: P = [-(q[1] - p[1]) / l * w / 2, (q[0] - p[0]) / l * w / 2], v = (r: P, s: number) => { const [x, z] = own([r[0] + n[0] * s, r[1] + n[1] * s]); return v3(x, lawnAt(x, z) + up, z); }; kit.quad(v(p, -1), v(q, -1), v(q, 1), v(p, 1), UP); } };
    kit.material = 'white'; line(within(HORSESHOE, WALK + 1.15, 1, false).filter(([, z]) => z < 332), 0.24, 0.03);
    const curl = (at: P, r: number, a0: number, turn: number): P[] => Array.from({ length: detail ? 8 : 18 }, (_, i) => { const t = i / (detail ? 7 : 17), a = a0 + turn * t * Math.PI * 2.2, k = r * (1 - 0.78 * t); return [at[0] + k * Math.cos(a), at[1] + k * Math.sin(a)]; });
    for (const [x, z, r, a, s] of [[481.6, 306.5, 1.9, 1.2, 1], [486.3, 309.5, 1.9, 4.2, -1], [481.2, 314.5, 2.1, 4.4, -1], [486.4, 318.5, 2, 1.3, 1], [482, 323, 1.9, 1.2, 1], [487, 326.5, 1.8, 4.2, -1]] as const) line(curl([x, z], r, a, s), 0.24, 0.03);
    kit.material = 'earth'; const o: P = [483.8, 300.6], n = detail ? 8 : 16, p = (i: number) => { const [x, z] = own([o[0] + 1.9 * Math.cos(i / n * 2 * Math.PI), o[1] + 1.5 * Math.sin(i / n * 2 * Math.PI)]); return v3(x, lawnAt(x, z) + 0.05, z); }, [ox, oz] = own(o);
    for (let i = 0; i < n; i++) kit.tri(p(i), p(i + 1), v3(ox, lawnAt(ox, oz) + 0.09, oz), UP);
  }
  const path = pathOf(AXIS), face: Face = (s, h, side, out) => { const q = path.spot(s), k = (q.nz > 0 ? 1 : -1) * side, lean = 1.65 + Math.max(0, 99.4 - h) * 0.045; return [[q.x + q.nx * k * (lean + out), q.z + q.nz * k * (lean + out)], h]; };
  GROWTH.forEach((g, i) => creeper(kit, own, g, face, floor, detail, i * 17 + 3));
  if (detail < 2) for (const [list, side, paint] of [[STEMS, 1, 'timberWorn'], [TRUNK, -1, 'stoneBrown']] as const) for (const line of list) {
    kit.material = paint; const foot = y(...own(face(line[0][0], 86, side, line[0][2])[0]));
    stem(kit, line.map(([s, h, out, r]) => { const [x, z] = own(face(s, 86, side, out)[0]); return { p: v3(x, foot + h, z), r }; }), detail);
  }
  // the bed with flowers at the foot of the pier, within a kerb (commons-154)
  if (detail < 2) {
    const q = (s: number, out: number): P => own(face(s, 86, 1, out)[0]), ring = [q(239.9, -0.3), q(244.3, -0.3), q(244.3, 1.9), q(239.9, 1.9)], h = (p: P, e: number) => v3(p[0], y(...p) + e, p[1]); kit.material = 'kerb';
    for (const [a, b] of [[1, 2], [2, 3], [3, 0]]) { const m: P = [(ring[0][0] + ring[2][0]) / 2, (ring[0][1] + ring[2][1]) / 2], d = v3((ring[a][0] + ring[b][0]) / 2 - m[0], 0, (ring[a][1] + ring[b][1]) / 2 - m[1]); kit.quad(h(ring[a], -0.1), h(ring[b], -0.1), h(ring[b], 0.28), h(ring[a], 0.28), d); }
    kit.material = 'leaf'; kit.quad(h(ring[0], 0.28), h(ring[1], 0.28), h(ring[2], 0.28), h(ring[3], 0.28), UP);
    if (!detail) for (let i = 0; i < 26; i++) { const [x, z] = q(240.2 + 3.8 * rnd(i, 1), 0.3 + 1.4 * rnd(i, 2)), e = y(x, z) + 0.28, r = 0.17; kit.material = i % 3 ? 'limeMadder' : 'limeRosa'; for (let k = 0; k < 3; k++) { const t = k * 2.1 + i, u = t + 2.1; kit.tri(v3(x + r * Math.cos(t), e, z + r * Math.sin(t)), v3(x + r * Math.cos(u), e, z + r * Math.sin(u)), v3(x, e + 0.34, z), v3(Math.cos(t + 1), 0.4, Math.sin(t + 1))); } }
  }
  // the low wall between the lane before the houses and the roadway of the Calçada, its foot on the lower ground, and the stone bench by the arch of honour (portugal-866)
  for (let i = 0; i + 1 < LANE_WALL.length; i++) for (let k = 0, m = detail === 2 ? 1 : 4; k < m; k++) {
    const [p, q] = [k / m, (k + 1) / m].map((u) => cut(LANE_WALL[i], LANE_WALL[i + 1], u)), l = Math.hypot(q[0] - p[0], q[1] - p[1]), e: P = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
    const land = (r: P) => [-1.5, 0, 1.5].map((s) => y(...own([r[0] + e[0] * s, r[1] + e[1] * s]))), c4 = (r: P, s: number, top: boolean) => { const [a, b] = own([r[0] + e[0] * s * 0.12, r[1] + e[1] * s * 0.12]), g = land(r); return v3(a, top ? Math.max(...g) + 0.62 : Math.min(...g) - 0.4, b); };
    kit.material = 'white'; for (const s of [1, -1]) kit.quad(c4(p, s, false), c4(q, s, false), c4(q, s, true), c4(p, s, true), v3(e[0] * s, 0, e[1] * s)); kit.quad(c4(p, 1, true), c4(q, 1, true), c4(q, -1, true), c4(p, -1, true), UP);
    for (const [r, o, last] of [[p, -1, !i && !k], [q, 1, i + 2 === LANE_WALL.length && k + 1 === m]] as const) if (last) kit.quad(c4(r, 1, false), c4(r, -1, false), c4(r, -1, true), c4(r, 1, true), v3((q[0] - p[0]) * o, 0, (q[1] - p[1]) * o));
  }
  if (detail < 2) {
    const at = (s: number, out: number): P => own(face(s, 86, -1, out)[0]), seat = (s0: number, s1: number, o0: number, o1: number, y0: number, y1: number) => { const r = [at(s0, o0), at(s1, o0), at(s1, o1), at(s0, o1)], m: P = [(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2], g = y(...m); r.forEach((p, i) => { const q = r[(i + 1) % 4]; kit.quad(v3(p[0], g + y0, p[1]), v3(q[0], g + y0, q[1]), v3(q[0], g + y1, q[1]), v3(p[0], g + y1, p[1]), v3((p[0] + q[0]) / 2 - m[0], 0, (p[1] + q[1]) / 2 - m[1])); }); kit.quad(v3(r[0][0], g + y1, r[0][1]), v3(r[1][0], g + y1, r[1][1]), v3(r[2][0], g + y1, r[2][1]), v3(r[3][0], g + y1, r[3][1]), UP); };
    kit.material = 'stoneAncaOld'; seat(255, 257.1, 0.25, 0.78, 0.33, 0.46); for (const s of [255.15, 256.55]) seat(s, s + 0.4, 0.32, 0.72, -0.15, 0.33);
  }
  // the mast of concrete with three arms of wires, and the white post with a globe (drawn without light: the island stood under the lamps of the street)
  const [mx, mz] = own(MAST), m0 = y(mx, mz); kit.material = 'concrete'; kit.beam(v3(mx, m0 - 0.2, mz), v3(mx, m0 + 9.4, mz), detail === 2 ? 0.34 : 0.26, detail === 2 ? 0.34 : 0.26, v3(0.35, 0, 0.94), [false, true]);
  if (detail < 2) { kit.material = 'iron'; for (const h of [8.2, 8.7, 9.2]) kit.beam(v3(mx - 0.55, m0 + h, mz - 0.2), v3(mx + 0.55, m0 + h, mz + 0.2), 0.06, 0.06, UP); }
};

export const ARCOS_SQUARE_KINDS: Record<string, Builder> = { arcosSquare, freitasKerb };
