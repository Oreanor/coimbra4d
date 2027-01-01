import type { Builder } from '../build.ts';
import { boxFaces, facade, finial, footOf, front, ledge, PLAIN, pilaster, portal, steps, v3, wing, window, type Box, type Detail, type Ground, type MeshKit, type Row, type Facade, type Skin, type Wing } from './modernParts.ts';

// The pilgrims' lodging of Santa Clara-a-Nova: the long range south of the church on the Calçada de Santa Isabel, and the low sacristy that
// joins it to the church. In hand by October 1691 (SIPA 2678), standing on Laurent's photograph of 1869, on Gröer's plan and today.
// x runs north along the front, z out of it; x = 0 is the joint of the two long parts. Heights are over 68 m: roofs off the laser survey of
// 2024, openings off a street view of June 2026.

/** Where one part ends and the next begins, m along the front. */
export const JOINTS = { south: -35, tower: -30.7, high: 0, end: 22.3, sacristy: 33.5, church: 46 } as const;
export const LODGING = { eaves: 11.5, ridge: 14.3, highRidge: 16, tower: 14.7, sacristy: 5.3 } as const;

const J = JOINTS, L = LODGING, SKIN: Skin = { ...PLAIN, trim: 'stoneOld' };
type Column = { u: number; half: number; rows: readonly Row[] };

const small = window(9.1, 1.15, 0.45, { frame: 0.26, bars: [2, 2], deep: true }), low = window(5.9, 1.3, 0.45, { frame: 0.26, bars: [2, 2], deep: true });
const gate: Row = { y: 0.15, t: 2.95, w: 1.35, rise: 1.4, frame: 0.2, back: 'door' }, open: Row = { ...gate, back: 'dark' }; // open on the photograph of 1869, today wooden leaves under a glazed fan
/** Where the third arch is today the photograph of 1869 has a low square opening. */
const square: Row = { y: 0.15, t: 2.7, w: 1.1, frame: 0.2, back: 'dark' };
/** The southern part: a door up its steps, a square gate, three arches; two rows of windows over them. */
const ARCHES: Column[] = [
  ...[-29, -24.9].map(u => ({ u, half: 1.35, rows: [low, small] })), { u: -21.4, half: 1.6, rows: [small] },
  { u: -18.6, half: 1.2, rows: [low, small] }, { u: -14.8, half: 1.4, rows: [{ y: 0.15, t: 3.3, w: 0.8, frame: 0.15, back: 'door' }, low, small] },
  ...[-9.9, -5.75, -1.95].map((u, i) => ({ u, half: i === 2 ? 1.9 : 1.95, rows: [gate, low, small] })),
];
const upper = window(9, 1.3, 0.36, { frame: 0.22, bars: [2, 2], deep: true }), tall = window(5.3, 1.9, 0.38, { frame: 0.22, bars: [2, 3], deep: true });
const HIGH: Column[] = [
  { u: 2.6, half: 1.2, rows: [{ y: -0.2, t: 1.8, w: 0.5, frame: 0.16, back: 'door' }, tall, upper] }, { u: 5.6, half: 1.2, rows: [tall, upper] }, { u: 8.6, half: 1, rows: [tall, upper] },
  { u: 10.7, half: 1, rows: [{ y: -0.8, t: 2, w: 0.5, frame: 0.16, back: 'door' }, tall, upper] }, { u: 13.4, half: 1.2, rows: [tall, upper] },
  { u: 16.4, half: 1.5, rows: [{ y: -1.5, t: 2.1, w: 0.75, rise: 0.75, frame: 0.2, back: 'door' }, tall, upper] }, { u: 20, half: 1.1, rows: [tall, upper] },
];
const grated = window(-0.4, 2.6, 0.7, { frame: 0.24, bars: [4, 6], deep: true });
const END: Column[] = [25.4, 29.9].map(u => ({ u, half: 1.6, rows: [grated, window(5.2, 2.3, 0.6, { frame: 0.24, bars: [2, 4], rail: true, deep: true }), window(9, 1.5, 0.6, { frame: 0.24, bars: [3, 3], deep: true })] }));

/** A front whose openings stand where they are, not at equal steps: each column in its own strip of wall. */
function street(kit: MeshKit, x0: number, x1: number, y0: number, y1: number, columns: readonly Column[], skin: Skin, detail: Detail) {
  const f = facade(kit, 0, 0, 0, 1); let u = x0;
  const plain = (a: number, b: number) => { if (b - a > 0.01) { kit.material = skin.wall; f.panel(a, b, y0, y1, 0); } };
  for (const c of columns) { plain(u, c.u - c.half); front(f, c.u - c.half, c.u + c.half, y0, y1, c.rows, skin, detail, { n: 1, cellar: false }); u = c.u + c.half; }
  plain(u, x1);
  if (detail < 2) { kit.material = skin.trim; ledge(f, x0, x1, y1 - 0.4, y1, 0.26, detail); f.block(x0, x1, y0, Math.max(y0 + 0.1, y0 + 0.9), 0, 0.07); }
  return f;
}
/** The other faces of a block, their windows in even steps. */
function sides(kit: MeshKit, box: Box, foot: number, top: number, hide: string, rows: readonly Row[], ground: Ground, detail: Detail) {
  for (const [i, { f, half }] of boxFaces(kit, ...box).entries()) if (!hide.includes('frbl'[i])) { front(f, -half, half, foot, top, rows, SKIN, detail, { step: 4.4, land: ground, cellar: false, lite: true }); if (detail < 2) { kit.material = SKIN.trim; ledge(f, -half, half, top - 0.4, top, 0.24, detail); } }
}
function chimney(kit: MeshKit, x: number, z: number, y0: number, y1: number, w: number, d: number, detail: Detail) {
  if (detail === 2) return;
  kit.material = 'white'; kit.box(x, z, y0, y1, w / 2, d / 2); kit.material = 'stoneOld'; kit.box(x, z, y1, y1 + 0.16, w / 2 + 0.1, d / 2 + 0.1);
}

/** A gabled block whose end walls reach the tiles: the shared one stops at the eaves' line, which leaves a slit under an overhanging roof. */
function gabled(kit: MeshKit, o: Wing & { along: 'x' | 'z' }, ground: Ground, detail: Detail) {
  wing(kit, { ...o, roof: 'gable' }, ground, detail);
  const [x0, z0, x1, z1] = o.box, x = o.along === 'x', half = (x ? z1 - z0 : x1 - x0) / 2, c = x ? (z0 + z1) / 2 : (x0 + x1) / 2, lift = o.rise * 0.45 / (half + 0.45);
  kit.material = 'white';
  for (const [e, s] of x ? [[x0, -1], [x1, 1]] : [[z0, -1], [z1, 1]]) for (const t of [-1, 1]) { const q = (u: number, y: number) => x ? v3(e, y, c + u) : v3(c + u, y, e); kit.quad(q(t * half, o.eaves), q(t * half, o.eaves + lift - 0.01), q(0, o.eaves + o.rise - 0.01), q(0, o.eaves + o.rise - lift * 0.12), x ? v3(s, 0, 0) : v3(0, 0, s));
    // the underside of the tiles beyond the wall
    const far = (u: number, y: number) => x ? v3(e + s * 0.2, y - 0.02, c + u) : v3(c + u, y - 0.02, e + s * 0.2), near = (u: number, y: number) => { const p = q(u, y); p.y -= 0.02; return p; };
    if (detail < 2) kit.quad(near(t * (half + 0.45), o.eaves), far(t * (half + 0.45), o.eaves), far(0, o.eaves + o.rise), near(0, o.eaves + o.rise), v3(0, -1, 0)); }
}
const pier = (f: Facade, u: number, w: number, y0: number, y1: number, d: number, detail: Detail) => detail === 1 ? f.block(u - w, u + w, y0, y1, 0, d) : pilaster(f, u, w, y0, y1, d, detail);

/** The high part: one long slope up from the street to a wall that drops to a lower roof behind. */
function high(kit: MeshKit, foot: number, detail: Detail) {
  const [x0, x1] = [J.high, J.end], zr = -9.4, zb = -14.4, step = 12.6, back = 10.8, up = v3(0, 1, 0.5);
  kit.material = 'tile';
  kit.quad(v3(x0, L.eaves, 0.45), v3(x1, L.eaves, 0.45), v3(x1, L.highRidge, zr), v3(x0, L.highRidge, zr), up);
  kit.quad(v3(x0, step, zr), v3(x1, step, zr), v3(x1, back, zb - 0.3), v3(x0, back, zb - 0.3), v3(0, 1, -0.4));
  kit.material = SKIN.trim; kit.quad(v3(x0, L.eaves - 0.02, 0.45), v3(x1, L.eaves - 0.02, 0.45), v3(x1, L.eaves - 0.02, -0.1), v3(x0, L.eaves - 0.02, -0.1), v3(0, -1, 0));
  kit.quad(v3(x0, back - 0.02, zb - 0.3), v3(x1, back - 0.02, zb - 0.3), v3(x1, back - 0.02, zb + 0.1), v3(x0, back - 0.02, zb + 0.1), v3(0, -1, 0));
  front(facade(kit, (x0 + x1) / 2, zr, 0, -1), -(x1 - x0) / 2, (x1 - x0) / 2, step - 0.1, L.highRidge, [], SKIN, detail, { cellar: false });
  kit.material = 'white';
  for (const [x, s] of [[x0, -1], [x1, 1]]) { kit.fan([v3(x, foot, 0), v3(x, foot, zb), v3(x, back, zb), v3(x, step, zr), v3(x, L.highRidge, zr), v3(x, L.eaves + 0.2, 0)], v3(s, 0, 0)); kit.tri(v3(x, L.eaves, 0.45), v3(x, L.eaves + 0.2, 0), v3(x, L.eaves, 0), v3(s, 0, 0)); }
}

/** The low sacristy by the church: a wall of stone piers with urns, four grated windows, a flat lean-to. */
function sacristy(kit: MeshKit, ground: Ground, detail: Detail) {
  const x0 = J.sacristy, x1 = J.church, foot = footOf(ground, [x0, -4.3, x1, 0]), piers = [0, 1, 2, 3].map(i => x0 + 0.4 + i * 3.05), top = L.sacristy;
  const columns = [0, 1, 2, 3].map(i => ({ u: x0 + 1.93 + i * 3.05, half: 1.2, rows: [grated] }));
  const f = street(kit, x0, x1, foot, top, columns, SKIN, detail);
  kit.material = 'tile'; kit.quad(v3(x0, top, 0.3), v3(x1, top, 0.3), v3(x1, top + 0.55, -5.2), v3(x0, top + 0.55, -5.2), v3(0, 1, 0.1));
  if (detail < 2) { kit.material = 'stoneOld'; kit.quad(v3(x0, top - 0.02, 0.3), v3(x1, top - 0.02, 0.3), v3(x1, top - 0.02, -0.1), v3(x0, top - 0.02, -0.1), v3(0, -1, 0)); for (const u of piers) if (u < x1) { pier(f, u, 0.32, foot, top, 0.3, detail); if (u > x0 + 1) finial(kit, u, 0.05, top, 1.5, detail, true); } }
  // closed at the church and behind
  const shut = (z0: number, z1: number, y0: number, y1: number) => { kit.material = 'white'; kit.quad(v3(x1, foot, z1), v3(x1, foot, z0), v3(x1, y0, z0), v3(x1, y1, z1), v3(1, 0, 0)); };
  shut(-5.2, 0, top + 0.55, top); kit.quad(v3(x0, foot, -5.2), v3(x1, foot, -5.2), v3(x1, top + 0.55, -5.2), v3(x0, top + 0.55, -5.2), v3(0, 0, -1));
}

export const claraLodging: Builder = (kit, _it, ground, detail, year = 2026) => {
  const today = year === 2026, foot = (a: number, b: number, z = -14) => footOf(ground, [a, z, b, 0.5]), whole = Math.min(foot(J.south, J.high), foot(J.high, J.sacristy)) - 0.2;
  const backs = [window(5.4, 1.3, 0.5, { bars: [2, 2] }), window(8.7, 1.3, 0.5, { bars: [2, 2] })];
  // the south end: a narrow bay of three small lights, raised to a tower in our time
  const lights = [3.4, 6.2, 9.1].map(y => window(y, 0.8, 0.34, { frame: 0.12, bars: [2, 1], deep: true })), edge = today ? L.tower : L.eaves;
  street(kit, J.south, J.tower, whole, edge, [{ u: J.south + 2, half: 1, rows: today ? [...lights, window(12.1, 1.4, 0.62, { frame: 0.12, bars: [2, 2], rail: true, deep: true })] : lights }], SKIN, detail);
  if (today) {
    const box: Box = [J.south, -21.5, J.tower, 0];
    sides(kit, box, whole, L.tower, 'f', [window(12, 1.3, 0.5, { bars: [2, 2] })], ground, detail);
    gabled(kit, { box, eaves: L.tower, rise: 1.2, along: 'z', hide: 'frbl', skin: SKIN }, ground, detail);
  }
  // the part with the arches
  const from = today ? J.tower : J.south, arches: Box = [from, -12, J.high, 0];
  const f = street(kit, J.tower, J.high, whole, L.eaves, today ? ARCHES : ARCHES.map(c => ({ ...c, rows: c.rows.map(r => r !== gate ? r : c.u > -3 ? square : open) })), SKIN, detail);
  sides(kit, arches, whole, L.eaves, 'fr', backs, ground, detail);
  gabled(kit, { box: arches, eaves: L.eaves, rise: L.ridge - L.eaves, along: 'x', hide: 'frbl', skin: SKIN }, ground, detail);
  portal(f, { u: -21.4, half: 0.95, top: 5.3, rise: 0.95, beam: 6.6, y0: 2.6, gable: 'none', columns: 0, out: 0.16 }, 'stoneOld', detail);
  kit.material = 'paving'; steps(f, -21.4, 1.5, 2.6, ground, detail, { landing: 1.2, run: 0.32 });
  if (detail < 2) { kit.material = 'stoneOld'; for (const u of [-11.9, -7.8, -3.85]) f.block(u - 0.35, u + 0.35, whole, 3, 0, 0.12); }
  if (today && !detail) for (const u of [-9.9, -5.75, -1.95]) { const n = 6; kit.material = 'glass'; f.fill({ u, half: 1.25, y0: 2.95, spring: 2.95, rise: 1.3 }, -0.18, 8); kit.material = 'door'; for (let i = 1; i < n; i++) { const a = Math.PI * i / n; kit.beam(f.at(u, 2.95, -0.15), f.at(u - Math.cos(a) * 1.28, 2.95 + Math.sin(a) * 1.33, -0.15), 0.07, 0.04, f.out); } }
  // the high part and the three-storeyed end next to the sacristy
  const g = street(kit, J.high, J.end, whole, L.eaves, HIGH, SKIN, detail);
  front(facade(kit, (J.high + J.end) / 2, -14.4, 0, -1), -(J.end - J.high) / 2, (J.end - J.high) / 2, whole, 10.8, backs, SKIN, detail, { step: 4.4, land: ground, cellar: false, lite: true });
  high(kit, whole, detail);
  street(kit, J.end, J.sacristy, whole, L.eaves, END, SKIN, detail);
  const end: Box = [J.end, -22, J.sacristy, 0];
  sides(kit, end, whole, L.eaves, 'f', backs, ground, detail);
  wing(kit, { box: end, eaves: L.eaves, rise: 2.8, along: 'z', hide: 'frbl', skin: SKIN }, ground, detail);
  if (detail < 2) {
    kit.material = 'stoneOld'; for (const [a, b] of [[J.high, J.end], [J.end, J.sacristy]]) ledge(g, a, b, 4.7, 5, 0.22, detail);
    for (const u of [J.high, J.end, J.sacristy - 0.45]) pier(g, u, 0.45, whole, L.eaves, 0.2, detail);
    pier(g, J.tower, 0.35, whole, L.eaves, 0.16, detail);
  }
  // two wings behind, both on Gröer's plan
  gabled(kit, { box: [-4.5, -21.5, 6, -11.9], eaves: 11.7, rise: 2.1, along: 'z', skin: SKIN, step: 3.6, rows: [window(8.6, 1.3, 0.5, { bars: [2, 2] })], cellar: false }, ground, detail);
  if (today) wing(kit, { box: [J.tower - 0.2, -20, -23, -11.9], eaves: 12.1, rise: 1.8, skin: SKIN, hide: 'l', step: 3.6, rows: [window(9.2, 1.3, 0.5, { bars: [2, 2] })], cellar: false }, ground, detail);
  else wing(kit, { box: [J.south, -20, -23, -11.9], eaves: 11.4, rise: 1.6, skin: SKIN, step: 3.6, rows: [window(8.8, 1.3, 0.5, { bars: [2, 2] })], cellar: false }, ground, detail);
  chimney(kit, 8.2, -5.6, 13.4, 16.6, 0.9, 1.3, detail); chimney(kit, 19, -7.2, 14, 17, 0.9, 1.3, detail);
  if (today) chimney(kit, -21, -7, 13, 15, 0.6, 0.6, detail);
  sacristy(kit, ground, detail);
};
export const CLARA_LODGING_KINDS: Record<string, Builder> = { claraLodging };
