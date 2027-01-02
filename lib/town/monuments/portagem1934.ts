import { thick } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, Monument, P } from '../city.ts';
import { drape } from '../draped.ts';
import type { GroundCut } from '../groundCut.ts';
import { besideWalk } from '../navarroWalk.ts';
import { deck, faceOf } from './estrela.ts';
import { front, ledge, round, shaped, v3, type Facade, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The corner of the Largo da Portagem and the avenue about 1935, before the tourist office: the garage of 1902, by then of two floors (№625), and the garden wedge before its end, with a
// kiosk, under the wall of the Couraça da Estrela. The place of the tourist office (№3737) was this garden.
// Measured off portugal-286 (1935), its camera worked out from five corners of the houses, good to 1-2 px of 1321; the garage also by the picture of 1906 (pdfview-3f290d8c3873b681-0145-01), its
// end and the kiosk by the card delcampe-391131745, all outlines by sheet 16 of the town plan of 1934 (alta-422). GUESSED: the colours, the back and the end towards the hotel, the roof behind the
// parapets, how far off the white booth stood (it is on the street over the wall, for its top is at 29 m). Names of firms are left out. Dossier: sites/coimbra-timeline/dossiers/1934/portagem-corner-1329.md. Metres along a front from its left end, and over the floor.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const length = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** The string between the floors, the under side of the cornice, the top of the parapet. */
const BAND = 5.9, CORNICE = 10.45, TOP = 11.9;
/** Where the three parts of the long front meet, and its piers. */
const PARTS = [0, 11.95, 19.95] as const;
/** An opening in the middle of its own piece of wall: where, half the piece, the opening. */
type Bay = readonly [number, number, Row];
/** A floor of a front from `u0` to `u1`: the bays, plain wall between them. */
function floor(f: Facade, half: number, u0: number, u1: number, y0: number, y1: number, bays: readonly Bay[], skin: Skin, detail: Detail) {
  let from = u0; const piece = (a: number, b: number, rows: Row[]) => { if (b - a > 0.01) front(f, a - half, b - half, y0, y1, rows, skin, detail, { n: 1, cellar: false }); };
  for (const [u, h, row] of bays) { piece(from, u - h, []); piece(u - h, u + h, [row]); from = u + h; }
  piece(from, u1, []);
}
/** An attic over the parapet with a white rim, its field in the colour of the wall. */
function attic(f: Facade, u: number, line: readonly (readonly [number, number])[], field: readonly (readonly [number, number])[], skin: Skin, detail: Detail) {
  f.kit.material = skin.trim; shaped(f, u, line, -0.3, 0.14);
  if (detail < 2) { f.kit.material = skin.wall; shaped(f, u, field, 0.1, 0.17, false); }
}

/** The garage of two floors: three gates with flat arches on the avenue, a round attic over the middle; three windows and a small gable on the square. */
export const garage1934: Builder = (kit, it, ground, detail) => {
  const ring = it.outline!.map(([x, z]): P => [x - it.at[0], z - it.at[1]]), foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1, skin: Skin = { wall: 'yellow', trim: 'white', roof: 'tile' };
  const near = detail === 0, ends = detail === 2 ? 3 : near ? 10 : 5;
  const up: Row = { y: 6.9, t: 9.25, w: 0.52, frame: 0.2, bars: [2, 3], deep: true }, slim: Row = { ...up, w: 0.42, frame: 0.17 };
  const faces = ring.map((p, i) => ({ ...faceOf(kit, p, ring[(i + 1) % 4]), wide: length(p, ring[(i + 1) % 4]) })), [long, side, back, end] = faces;
  // the avenue, its pavement half a metre lower at the far end
  const fall = (u: number) => -0.5 * u / long.wide, low = (w = 0.52): Row => ({ y: 1.25, t: 3.6, w, frame: 0.2, bars: [2, 3], deep: true });
  const gate = (u: number, w: number): Row => ({ y: fall(u) + 0.1, t: 3.75, rise: 0.4, w, frame: 0.2, bars: [4, 3], back: 'timberDark', deep: true });
  const down: Bay[] = [[2.95, 1.1, low()], [6.4, 1.8, gate(6.4, 1.2)], [9.7, 1.1, low()], [13.5, 0.9, low(0.42)], [16, 1.58, gate(16, 1.1)], [18.5, 0.9, low(0.42)], [22.5, 1.1, low()], [26.1, 1.8, gate(26.1, 1.2)], [29.8, 1.1, low()]];
  const door: Row = { ...slim, y: BAND + 0.05, bars: [2, 4] }, high: Bay[] = down.map(([u, h], i) => [u, i === 4 ? 1 : h, i === 4 ? door : i > 2 && i < 6 ? slim : up] as const);
  floor(long.f, long.half, 0, long.wide, foot, BAND, down, skin, detail); floor(long.f, long.half, 0, long.wide, BAND, CORNICE, high, skin, detail);
  // the end on the square: by 1935 the left window was made wide
  const show: Row = { ...up, w: 1.15, bars: [5, 3] }, leaf: Row = { y: 0, t: 3.2, w: 0.6, frame: 0.2, back: 'timberDark', deep: true };
  floor(end.f, end.half, 0, end.wide, foot, BAND, [[4.72, 1.1, leaf], [7.2, 1.1, low()]], skin, detail); floor(end.f, end.half, 0, end.wide, BAND, CORNICE, [[2.25, 1.65, show], [4.95, 1.05, up], [7.2, 1.05, up]], skin, detail);
  // towards the hotel and the hill behind
  floor(side.f, side.half, 0, side.wide, foot, CORNICE, [], skin, detail); floor(back.f, back.half, 0, back.wide, foot, CORNICE, [22.5, 25].filter(() => detail < 2).map((u) => [u, 1, up] as const), skin, detail);
  for (const [i, { f, half }] of faces.entries()) {
    const street = i === 0 || i === 3, wall = i === 2 ? CORNICE + 0.45 : TOP; kit.material = skin.wall; f.panel(-half, half, CORNICE, TOP - (TOP - wall), 0);
    kit.quad(f.at(half, CORNICE, -0.3), f.at(-half, CORNICE, -0.3), f.at(-half, wall, -0.3), f.at(half, wall, -0.3), f.out.clone().negate()); kit.material = skin.trim; thick(f, -half, half, wall - 0.14, wall, -0.34, 0.06);
    if (!street) continue;
    ledge(f, -half, half, CORNICE, CORNICE + 0.35, 0.35, detail);
    if (detail === 2) continue;
    f.block(-half, half, BAND - 0.1, BAND + 0.08, 0, 0.07); kit.material = 'stoneOld'; if (i === 3) f.block(-half, half, foot, 0.4, 0, 0.05);
    kit.material = skin.trim; for (const u of i === 0 ? [0.3, PARTS[1], PARTS[2], long.wide - 0.3] : [0.3, end.wide - 0.3]) { const a = Math.max(-half, u - half - 0.3), b = Math.min(half, u - half + 0.3); f.block(a, b, foot, CORNICE, 0, 0.08); }
  }
  // the balcony in the middle
  if (detail < 2) {
    const f = long.f, u = 16 - long.half; kit.material = 'stone'; f.block(u - 0.95, u + 0.95, BAND - 0.12, BAND + 0.03, 0, 0.62); kit.material = 'iron';
    for (const [a, b, c, d] of [[-0.9, 0.9, 0.56, 0.6], [-0.9, -0.86, 0.05, 0.6], [0.86, 0.9, 0.05, 0.6]]) { f.block(u + a, u + b, BAND + 0.95, BAND + 1, c, d); f.block(u + a, u + b, BAND + 0.08, BAND + 0.12, c, d); }
    if (near) { for (let k = 0; k <= 14; k++) { const v = u - 0.88 + k * 0.126; f.block(v - 0.012, v + 0.012, BAND + 0.12, BAND + 0.95, 0.57, 0.594); } for (const s of [-0.88, 0.88]) for (let k = 0; k < 4; k++) f.block(u + s - 0.012, u + s + 0.012, BAND + 0.12, BAND + 0.95, 0.08 + k * 0.13, 0.104 + k * 0.13); }
  }
  // the two attics
  const P0 = TOP - 0.05;
  attic(long.f, 16 - long.half, [[3.75, P0], [3.75, P0 + 1.35], [3.5, P0 + 1.5], ...round(3.5, P0 + 1.5, 1.65, ends)], [[3.2, P0 + 0.25], [3.2, P0 + 1.4], ...round(3.2, P0 + 1.4, 1.35, ends)], skin, detail);
  attic(end.f, 0, [[2.75, P0], [2.2, P0 + 0.35], [2.05, P0 + 1.05], [2.25, P0 + 1.15], [2.25, P0 + 1.35], [0, P0 + 2.5]], [[1.75, P0 + 0.1], [1.75, P0 + 1.1], [0, P0 + 2.05]], skin, detail);
  if (detail < 2) { const n = near ? 5 : 3; kit.material = skin.trim; shaped(end.f, 0, [[0.52, P0 + 0.1], [0.52, P0 + 1], ...round(0.52, P0 + 1, 0.4, n)], 0.1, 0.22, false); kit.material = 'glass'; shaped(end.f, 0, [[0.36, P0 + 0.22], [0.36, P0 + 1], ...round(0.36, P0 + 1, 0.27, n)], 0.1, 0.235, false); }
  roof(kit, ring, CORNICE + 0.1, 2.7);
};
/** Four slopes behind the parapets, the ridge along the avenue. */
function roof(kit: MeshKit, ring: readonly P[], y: number, rise: number) {
  const m = mix(mix(ring[0], ring[2], 0.5), mix(ring[1], ring[3], 0.5), 0.5), q = ring.map((p) => mix(m, p, 1 - 0.3 / length(m, p))), a = mix(q[0], q[3], 0.5), b = mix(q[1], q[2], 0.5), l = length(a, b), r = [mix(a, b, length(q[0], q[3]) / 2 / l), mix(b, a, length(q[1], q[2]) / 2 / l)];
  const at = ([x, z]: P, h: number) => v3(x, h, z), out = (p: P, o: P) => v3(p[0] + o[0] - 2 * m[0], 5, p[1] + o[1] - 2 * m[1]); kit.material = 'tile';
  for (const [i, k] of [[0, 1], [2, 3]]) kit.quad(at(q[i], y), at(q[k], y), at(r[i ? 0 : 1], y + rise), at(r[i ? 1 : 0], y + rise), out(q[i], q[k])); kit.tri(at(q[1], y), at(q[2], y), at(r[1], y + rise), out(q[1], q[2])); kit.tri(at(q[3], y), at(q[0], y), at(r[0], y + rise), out(q[3], q[0]));
}

/** The wall under the Couraça, from the tip of the wedge to the corner of the garage; the corner on the avenue; the tip there. In the town's metres. */
export const TIP: P = [-302.5, 230.1], HILL: P = [-278, 241.9], HOUSE: P = [-284, 249.2], KERB: P = [-304, 231.8];
/** The eaves of the kiosk, from its western corner round by the avenue, the garage and the hill: 7.2 m along the avenue, 5 across. */
export const KIOSK: P[] = [[-290.5, 241.8], [-285.27, 246.75], [-281.83, 243.12], [-287.06, 238.17]];
/** How much higher than the pavement the kiosk stands. */
const STAGE = 0.9;
export const BOOTH: P = [-297, 231.3];
/** The edge of the lane as the streets have it. */
const STREET: P[] = [[-303, 226.8], [-276.5, 237]];
const FLOOR = 23.4;
/** The hill is left out over the garden, as far as the middle of the wall. */
export const wedgeCuts: readonly GroundCut[] = [{ from: 1902, to: 1955, above: FLOOR - 0.05, ring: [[TIP[0] + 0.09, TIP[1] - 0.18], [HILL[0] + 0.09, HILL[1] - 0.18], HOUSE, KERB] }];

const inset = (ring: readonly P[], d: number) => { const m = mix(ring[0], ring[2], 0.5), [u, n] = [[ring[1], ring[0]], [ring[3], ring[0]]].map(([a, b]) => { const l = length(a, b); return [(a[0] - b[0]) / l, (a[1] - b[1]) / l, l / 2 - d]; }); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]): P => [m[0] + u[0] * s * u[2] + n[0] * t * n[2], m[1] + u[1] * s * u[2] + n[1] * t * n[2]]); };

/** The stand: dark walls on a pale base with round-headed windows, its gable with a round light to the square, the ridge under a louvred lantern. */
function kiosk(kit: MeshKit, eaves: readonly P[], foot: number, detail: Detail) {
  const body = inset(eaves, 0.45), E = STAGE + 3.35, R = 1.8, near = detail === 0, skin: Skin = { wall: 'brickPale', trim: 'white', roof: 'tile' }, at = ([x, z]: P, y: number) => v3(x, y, z);
  const light: Row = { y: STAGE + 1.2, t: STAGE + 2.3, rise: 0.4, w: 0.42, frame: 0.12, bars: [2, 2], deep: true }, door: Row = { ...light, y: STAGE + 0.05, back: 'timberDark' };
  for (const [i, p] of body.entries()) {
    const { f, half } = faceOf(kit, p, body[(i + 1) % 4]), rows = i === 3 ? [[-1, door], [1, light]] as const : i === 0 ? [[-2, light], [0, light], [2, light]] as const : i === 1 ? [[0, door]] as const : [];
    floor(f, half, 0, half * 2, foot, E, rows.map(([u, row]) => [half + u, 0.95, row] as const), skin, detail);
    if (detail < 2) { kit.material = 'white'; f.block(-half, half, E - 0.28, E, 0, 0.12); kit.material = 'stone'; let from = -half; for (const [u, row] of [...rows, [half + 0.6, door]] as const) { if (row !== door) continue; if (u - 0.56 > from) f.block(from, Math.min(half, u - 0.56), foot, STAGE + 0.5, 0, 0.07); from = u + 0.56; } }
  }
  // the raised floor round it
  const pad = inset(eaves, -0.15); kit.material = 'stoneOld'; for (const [i, p] of pad.entries()) { const { f, half } = faceOf(kit, p, pad[(i + 1) % 4]); f.panel(-half, half, foot, STAGE, 0); } deck(kit, pad, STAGE, 'setts');
  // gable to the square (the last side, from the hill to the avenue), hip to the garage
  const [w, s, e, n] = eaves, a = mix(w, n, 0.5), b0 = mix(s, e, 0.5), b = mix(b0, a, 2.3 / length(a, b0)), m = mix(a, b0, 0.5), out = (p: P, o: P) => v3(p[0] + o[0] - 2 * m[0], 4, p[1] + o[1] - 2 * m[1]), top = E + R;
  kit.material = 'tile'; kit.quad(at(w, E), at(s, E), at(b, top), at(a, top), out(w, s)); kit.quad(at(e, E), at(n, E), at(a, top), at(b, top), out(e, n)); kit.tri(at(s, E), at(e, E), at(b, top), out(s, e));
  kit.material = 'timberDark'; kit.quad(at(w, E), at(s, E), at(e, E), at(n, E), DOWN);
  const g = faceOf(kit, n, w), h = g.half; kit.material = skin.wall; kit.tri(g.f.at(-h + 0.3, E, -0.3), g.f.at(h - 0.3, E, -0.3), g.f.at(0, top - 0.2, -0.3), g.f.out); kit.material = 'timberDark'; for (const k of [-1, 1]) kit.quad(g.f.at(k * h, E, 0), g.f.at(0, top, 0), g.f.at(0, top - 0.2, -0.3), g.f.at(k * (h - 0.3), E, -0.3), v3(0, -1, 0));
  if (detail < 2) {
    kit.material = 'white'; for (const k of [-1, 1]) { kit.quad(g.f.at(k * h, E - 0.02, 0.03), g.f.at(k * (h - 0.45), E - 0.02, 0.03), g.f.at(0, top - 0.32, 0.03), g.f.at(0, top + 0.03, 0.03), g.f.out); kit.quad(g.f.at(k * h, E - 0.02, 0.03), g.f.at(0, top + 0.03, 0.03), g.f.at(0, top + 0.03, -0.02), g.f.at(k * h, E - 0.02, -0.02), UP); }
    const c = near ? 14 : 6, disc = (r: number, d: number) => { for (let i = 0; i < c; i++) { const [p, q] = [i, i + 1].map((k) => k / c * Math.PI * 2); kit.tri(g.f.at(0, E + 0.72, d), g.f.at(Math.cos(p) * r, E + 0.72 + Math.sin(p) * r, d), g.f.at(Math.cos(q) * r, E + 0.72 + Math.sin(q) * r, d), g.f.out); } };
    disc(0.42, -0.26); kit.material = 'glass'; disc(0.28, -0.24);
  }
  // the lantern
  const c = mix(a, b, 0.55), d: P = [(b[0] - a[0]) / length(a, b), (b[1] - a[1]) / length(a, b)], box = (x: number, z: number): P[] => [[-x, -z], [x, -z], [x, z], [-x, z]].map(([p, q]): P => [c[0] + d[0] * p - d[1] * q, c[1] + d[1] * p + d[0] * q]), lo = box(1.1, 0.6), ov = box(1.4, 0.9), turn = (r: P[]) => [r[3], r[2], r[1], r[0]];
  const L = turn(lo), O = turn(ov), cap = top + 0.62, peak = [mix(c, [c[0] + d[0], c[1] + d[1]], -0.5), mix(c, [c[0] + d[0], c[1] + d[1]], 0.5)];
  for (const [i, p] of L.entries()) { const { f, half } = faceOf(kit, p, L[(i + 1) % 4]); kit.material = 'timberDark'; f.panel(-half, half, top - 0.75, cap, 0); if (near) { kit.material = 'timber'; for (let k = 0; k < 4; k++) f.block(-half, half, top + 0.05 + k * 0.14, top + 0.1 + k * 0.14, 0, 0.05); } }
  kit.material = 'tile'; const far = (p: P, q: P) => v3(p[0] + q[0] - 2 * c[0], 2, p[1] + q[1] - 2 * c[1]); for (const [i, p] of O.entries()) { const q = O[(i + 1) % 4], close = (x: P) => length(x, peak[0]) < length(x, peak[1]) ? peak[0] : peak[1], [u, v] = [close(p), close(q)]; if (u === v) kit.tri(at(p, cap), at(q, cap), at(u, cap + 0.5), far(p, q)); else kit.quad(at(p, cap), at(q, cap), at(v, cap + 0.5), at(u, cap + 0.5), far(p, q)); }
  kit.material = 'timberDark'; kit.quad(at(O[0], cap), at(O[1], cap), at(O[2], cap), at(O[3], cap), DOWN);
}
/** The small white booth with a wide slab and a low dome. */
function booth(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  const n = [16, 8, 4][detail], ringAt = (r: number, h: number) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2; return v3(x + Math.cos(a) * r, h, z + Math.sin(a) * r); }), band = (r: number, h: number, s: number, k: number, up = 0) => { const p = ringAt(r, h), q = ringAt(s, k); for (let i = 0; i < n; i++) { const j = (i + 1) % n; kit.quad(p[i], p[j], q[j], q[i], up ? v3(0, up, 0) : v3(p[i].x + p[j].x - 2 * x, r > s ? 1 : 0, p[i].z + p[j].z - 2 * z)); } };
  kit.material = 'white'; band(1.1, y - 1, 1.1, y + 2.9); band(1.1, y + 2.9, 1.9, y + 2.9, -1); band(1.9, y + 2.9, 1.9, y + 3.05); band(1.9, y + 3.05, 1.15, y + 3.12); band(1.15, y + 3.12, 0.95, y + 3.5); band(0.95, y + 3.5, 0.02, y + 3.7);
  if (detail === 2) return;
  // a door to the square and a window to each side
  for (const [a, w, y0, y1, matter] of [[215, 0.42, 0.1, 2.1, 'timberDark'], [125, 0.5, 1, 2, 'glass'], [305, 0.5, 1, 2, 'glass']] as const) { const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), p = (u: number, h: number) => v3(x + c * 1.13 - s * u, y + h, z + s * 1.13 + c * u); kit.material = matter; kit.quad(p(-w, y0), p(w, y0), p(w, y1), p(-w, y1), v3(c, 0, s)); }
}
/** The garden wedge: its level floor, a bed with shrubs, the wall under the Couraça with the street above, the kiosk and the booth. */
export const wedge1934: Builder = (kit, it: Monument, land: Ground, detail) => {
  const ground = besideWalk(land, it.at, it.floor ?? 0, 1934);
  const own = ([x, z]: P): P => [x - it.at[0], z - it.at[1]], [T, H, C, K] = [TIP, HILL, HOUSE, KERB].map(own), y = 0.05, near = detail === 0;
  // the last metre by the avenue goes with the pavement there, a little over the edge of what is cut out
  const long = length(K, C), sx = (C[0] - K[0]) / long, sz = (C[1] - K[1]) / long, rim = (t: number, d: number): P => { const [a, b] = mix(K, C, t); return [a - sz * d, b + sx * d]; }, parts = [10, 5, 2][detail], flat = (p: P, h: number) => v3(p[0], h, p[1]);
  deck(kit, [T, H, rim(1, -1), rim(0.04, -1)], y, 'setts');
  for (let i = 0; i < parts; i++) {
    const [a, b] = [i / parts, (i + 1) / parts], [p, q, r, e] = [rim(a, -1), rim(b, -1), rim(b, 0.3), rim(a, 0.3)], [hr, he] = [r, e].map((g) => ground(...g) + 0.07);
    kit.material = 'setts'; kit.quad(flat(p, y), flat(q, y), flat(r, hr), flat(e, he), UP); kit.material = 'stoneOld'; kit.quad(flat(e, he - 0.6), flat(r, hr - 0.6), flat(r, hr), flat(e, he), v3(-sz, 0, sx));
  }
  // and the same at the tip
  { const g = [T, rim(0, 0.3)].map(([a, b]): P => [a - sx * 0.4, b - sz * 0.4]), [h0, h1] = g.map((p) => ground(...p) + 0.07); kit.material = 'setts'; kit.quad(flat(T, y), flat(rim(0, -1), y), flat(g[1], h1), flat(g[0], h0), UP); kit.tri(flat(T, y), flat(rim(0.04, -1), y), flat(rim(0, -1), y), UP); kit.tri(flat(rim(0, -1), y), flat(rim(0, 0.3), h1), flat(g[1], h1), UP); }
  // the wall: its foot is the garden's floor, its top goes with the street
  const n = [12, 5, 2][detail], dx = (H[0] - T[0]) / length(T, H), dz = (H[1] - T[1]) / length(T, H), q = (t: number, d: number): P => { const [a, b] = mix(T, H, t); return [a + dz * d, b - dx * d]; }, high = (t: number) => Math.max(0.5, ground(...q(t, 0.6))) + Math.min(0.9, 0.35 + t), v = ([a, b]: P, h: number) => v3(a, h, b);
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n], [s, t] = [high(a), high(b)], [p0, p1, r0, r1] = [q(a, 0), q(b, 0), q(a, 0.4), q(b, 0.4)];
    kit.material = 'rubbleWarm'; kit.quad(v(p0, -0.5), v(p1, -0.5), v(p1, t), v(p0, s), v3(-dz, 0, dx)); kit.quad(v(r0, Math.min(s - 1.2, 0)), v(r1, Math.min(t - 1.2, 0)), v(r1, t), v(r0, s), v3(dz, 0, -dx));
    kit.material = 'white'; const o = 0.06, [c0, c1, e0, e1] = [q(a, -o), q(b, -o), q(a, 0.4 + o), q(b, 0.4 + o)]; kit.quad(v(c0, s + 0.12), v(c1, t + 0.12), v(e1, t + 0.12), v(e0, s + 0.12), UP); kit.quad(v(c0, s - 0.03), v(c1, t - 0.03), v(c1, t + 0.12), v(c0, s + 0.12), v3(-dz, 0, dx)); kit.quad(v(e0, s - 0.03), v(e1, t - 0.03), v(e1, t + 0.12), v(e0, s + 0.12), v3(dz, 0, -dx));
  }
  { const [a, b, h] = [q(0, 0), q(0, 0.4), high(0)]; kit.material = 'rubbleWarm'; kit.quad(v(a, -0.5), v(b, -0.5), v(b, h), v(a, h), v3(-dx, 0, -dz)); }
  // the bed between the tip and the kiosk
  const eaves = KIOSK.map(own), bed = [mix(T, H, 0.17), mix(T, H, 0.5), mix(eaves[0], eaves[3], 0.35), mix(K, C, 0.27)].map((p, i): P => i < 2 ? [p[0] - dz * 0.5, p[1] + dx * 0.5] : p), B = [bed[0], bed[1], [bed[2][0] - 1.5, bed[2][1] - 1], bed[3]] as P[];
  deck(kit, B, y + 0.12, 'lawn');
  if (detail < 2) { kit.material = 'stoneOld'; for (const [i, p] of B.entries()) { const w = faceOf(kit, B[(i + 1) % 4], p); w.f.panel(-w.half, w.half, y, y + 0.12, 0); const o = faceOf(kit, p, B[(i + 1) % 4]); o.f.panel(-o.half, o.half, y, y + 0.12, 0); } }
  // a clipped hedge before the kiosk on the avenue, and the street over the wall out to the lane
  if (detail < 2) { const { f, half } = faceOf(kit, mix(eaves[0], eaves[3], -0.1), mix(eaves[1], eaves[2], -0.1)); kit.material = 'hedge'; for (const [a, b] of [[-half, -0.8], [0.8, half - 0.6]]) { thick(f, a, b, y, y + 0.85, -0.25, 0.25); } }
  kit.material = 'cobbles'; if (detail < 2) drape(kit, [T, ...STREET.map(own), H], (x, z) => ground(x, z) + 0.1, [1, 3][detail], it.at[0], it.at[1]);
  kiosk(kit, eaves, y - 0.1, detail); booth(kit, own(BOOTH), ground(...own(BOOTH)) + 0.05, detail);
};
export const PORTAGEM_1934_KINDS: Record<string, Builder> = { wedge1934 };
