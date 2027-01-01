import * as THREE from 'three';
import { facade, turned, UP, DOWN, v3, type Detail, type V3 } from './medievalKit.ts';
import { front, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

/**
 * The bank on the corner of Rua da Sofia, today, where the terrace of São Miguel was. Ticket 462.
 * Heights over the street (20.7 m) and the plan by the laser survey of 2024 and the air photographs of 2021 and 2024 (CMC),
 * windows and columns by Street View, June 2026. Frame as in inquisition.ts: x along Rua da Sofia, z out to the street.
 * Guess: the windows of the tiled storey, the floor of the yard, the walls to the neighbours, the house at the back.
 */
type Q = readonly [number, number];
const WALL = 'limeCream', skin: Skin = { wall: WALL, trim: 'limeAsh', roof: 'tile' }; // (pale limestone all over)
/** Parapet and deck: of the two wings on the streets, of the colonnade, of the house behind them; eaves and ridge of the tiled storey. */
export const WINGS = [14.6, 14.1], PORCH = [11.1, 10.6], HOUSE = [15.6, 14.7], TILES = [18.3, 19.8], YARD = 4.5;
const FLOOR = 1.5, BEAM = 9.2; // the terraces are grey on the air photographs
const ROOF = 'lead';
/** The street side from the first wing round the corner to the second; the wall behind; the porch lies between their middles. */
export const WEST: readonly Q[] = [[38.7, 19.8], [56, 19.6], [56, 16.6], [56, 14.8], [38.7, 15]], EAST: readonly Q[] = [[77.5, 5.2], [82.9, -6.7], [79.4, -12.3], [73.7, 3.4]];
export const CURVE: readonly Q[] = [[56, 19.6], [61.1, 19.5], [65.6, 19], [69.1, 17.9], [71.6, 16.1], [73.4, 13.7], [77.5, 5.2]], BEHIND: readonly Q[] = [[56, 16.6], [60.4, 16.1], [65.8, 15.1], [68.4, 13.8], [70.3, 11.7], [73.7, 3.4]];
const BODY: readonly Q[] = [[38.7, 15], [56, 14.8], ...BEHIND, [79.4, -12.3], [72.5, -22.3], [70.4, -20], [62.9, -16.5], [41.8, -13.1], [38.7, -11.9]];
const COURT: readonly Q[] = [[46.5, 0.4], [57.5, 1.6], [60.2, -0.2], [63.9, -9.7], [56.4, -13], [53.8, -8.5], [50, -7], [46.7, -7]];
const OUTER: readonly Q[] = [[38.7, 9.3], [59.8, 9.1], [66.1, 4.5], [74.3, -13.3], [70.6, -19.6]], RIDGE: readonly Q[] = [[38.7, 5.5], [58.4, 5.4], [63.3, 2.4], [70.3, -12.7], [67.1, -18.1]], INNER: readonly Q[] = [[38.7, 1.5], [57.5, 1.6], [60.2, -0.2], [65.9, -12.4], [63.4, -16.6]];
const BACK: readonly Q[] = [[55.8, -17.9], [62.9, -16.5], [70.4, -20], [67.1, -27.2], [60.1, -24.3], [55.3, -21.3]];
export const COLUMNS = 10;

const p = ([x, z]: Q, y: number): V3 => v3(x, y, z), long = (a: Q, b: Q) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Out of a wall that runs from a to b, the way the street side runs. */
const out = (a: Q, b: Q) => { const l = long(a, b); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as const; };
const pairs = (line: readonly Q[], closed = false): [Q, Q][] => line.slice(0, closed ? undefined : -1).map((a, i) => [a, line[(i + 1) % line.length]]);
/** A line moved out by d, its corners on the lines that halve their angles. */
function moved(line: readonly Q[], d: number, closed = false): Q[] {
  const n = line.length, way = (i: number) => out(line[(i + n) % n], line[(i + 1 + n) % n]);
  return line.map((a, i) => { const e = way(closed || i > 0 ? i - 1 : i), g = way(closed || i < n - 1 ? i : i - 1), k = d / (1 + e[0] * g[0] + e[1] * g[1]); return [a[0] + (e[0] + g[0]) * k, a[1] + (e[1] + g[1]) * k]; });
}

export function inquisitionBank(kit: MeshKit, ground: Ground, detail: Detail) {
  const low = (...q: readonly Q[]) => Math.min(0, ...q.map(([x, z]) => ground(x, z))) - 1;
  const wall = (a: Q, b: Q, y0: number, y1: number, rows: readonly Row[] = [], n = 0) => {
    const [nx, nz] = out(a, b), h = long(a, b) / 2, f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz);
    if (rows.length && n && detail < 2) front(f, -h, h, y0, y1, rows, skin, detail, { n, cellar: false, far: 1 }); else { kit.material = WALL; f.panel(-h, h, y0, y1, 0); }
    return f;
  };
  const deck = (ring: readonly Q[], y: number, matter: string, hole: readonly Q[] = [], up = UP) => {
    const v = (q: readonly Q[]) => q.map(([x, z]) => new THREE.Vector2(x, z)), all = [...ring, ...hole]; kit.material = matter;
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(v(ring), hole.length ? [v(hole)] : [])) kit.tri(p(all[i], y), p(all[j], y), p(all[k], y), up);
  };
  /** The top of a wall and its inner face over the roof behind it. */
  const parapet = (line: readonly Q[], top: number, floor: number, closed = false) => {
    if (detail === 2) return;
    const inner = moved(line, -0.35, closed), a = pairs(line, closed), b = pairs(inner, closed); kit.material = WALL;
    a.forEach(([c, d], i) => { const [e, g] = b[i], [nx, nz] = out(c, d); kit.quad(p(c, top), p(d, top), p(g, top), p(e, top), UP); kit.quad(p(e, floor), p(g, floor), p(g, top), p(e, top), v3(-nx, 0, -nz)); });
  };
  /** A moulding under the edge of a roof. */
  const band = (line: readonly Q[], y0: number, y1: number, d: number) => {
    if (detail === 2) return;
    const far = moved(line, d), a = pairs(line), b = pairs(far); kit.material = 'limeAsh';
    a.forEach(([c, e], i) => { const [g, h] = b[i], [nx, nz] = out(c, e); kit.quad(p(g, y0), p(h, y0), p(h, y1), p(g, y1), v3(nx, 0, nz)); kit.quad(p(c, y1), p(e, y1), p(h, y1), p(g, y1), UP); kit.quad(p(c, y0), p(e, y0), p(h, y0), p(g, y0), DOWN); });
    for (const [i, s] of [[0, -1], [line.length - 1, 1]]) { const [nx, nz] = out(...a[s < 0 ? 0 : a.length - 1]); kit.quad(p(line[i], y0), p(far[i], y0), p(far[i], y1), p(line[i], y1), v3(nz * s, 0, -nx * s)); }
  };
  const three: Row[] = [{ y: 1.9, t: 4.9, w: 0.6, frame: 0.2, bars: [2, 3], deep: true }, { y: 7.2, t: 9.1, w: 0.62, frame: 0.22, bars: [2, 2], deep: true }, { y: 11.4, t: 12.6, w: 0.56, frame: 0.2, bars: [2, 1], deep: true }];
  const grilles = (a: Q, b: Q, n: number) => {
    if (detail) return;
    const [nx, nz] = out(a, b), l = long(a, b), f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz); kit.material = 'iron';
    for (let k = 0; k < n; k++) { const u = -l / 2 + (k + 0.5) * l / n; for (let i = -4; i <= 4; i++) f.panel(u + i * 0.18 - 0.015, u + i * 0.18 + 0.015, 1.7, 5.2, 0.2); for (const y of [1.8, 2.6, 5]) f.panel(u - 0.75, u + 0.75, y - 0.02, y + 0.02, 0.2); }
  };

  // the two wings on the streets, three rows of windows
  const wing = (ring: readonly Q[], bays: readonly number[]) => {
    const y = low(...ring);
    ring.slice(0, -1).forEach((a, i) => { const b = ring[i + 1]; if (i >= bays.length) return; wall(a, b, y, WINGS[0], bays[i] ? three : [], bays[i]); if (bays[i] > 1) grilles(a, b, bays[i]); });
    deck(ring, detail === 2 ? WINGS[0] : WINGS[1], ROOF); parapet(ring, WINGS[0], WINGS[1], true);
  };
  wing(WEST, [5, 0]); band(WEST.slice(0, 3), WINGS[0] - 0.45, WINGS[0] - 0.02, 0.28);
  wing(EAST, [4, 1]); band(EAST.slice(0, 3), WINGS[0] - 0.45, WINGS[0] - 0.02, 0.28);
  const side: [Q, Q] = [EAST[3], EAST[0]]; wall(...side, low(...side), WINGS[0]);
  const west: [Q, Q] = [WEST[4], WEST[0]]; wall(...west, low(...west), WINGS[0]);

  // the porch: steps, a floor, ten columns round the corner, a beam, a terrace on it
  const strip = (y: number, matter: string, up: V3, d = 0) => deck([...moved(CURVE, d), ...[...BEHIND].reverse()], y, matter, [], up), foot = low(...CURVE);
  strip(FLOOR, 'limeAsh', UP); strip(BEAM, 'white', DOWN); strip(detail === 2 ? PORCH[0] : PORCH[1], ROOF, UP);
  for (const [a, b] of pairs(CURVE)) { wall(a, b, BEAM, PORCH[0]); wall(a, b, foot, FLOOR); }
  const lip = moved(CURVE, -1.1); if (detail < 2) for (const [a, b] of pairs(lip)) { const [nx, nz] = out(a, b); kit.material = WALL; kit.quad(p(a, BEAM), p(b, BEAM), p(b, BEAM + 0.02), p(a, BEAM + 0.02), v3(-nx, 0, -nz)); }
  parapet(CURVE, ...PORCH as [number, number]); band(CURVE, PORCH[0] - 0.4, PORCH[0] - 0.02, 0.4);
  if (detail < 2) for (let k = 0; k < 3; k++) band(CURVE, foot, FLOOR - 0.3 - k * 0.3, 0.38 * (k + 1));
  kit.material = 'limeAsh'; const axis = moved(CURVE, -0.7), total = pairs(axis).reduce((s, [a, b]) => s + long(a, b), 0);
  for (let k = 0; k < COLUMNS; k++) {
    let s = (k + 0.5) * total / COLUMNS; const [a, b] = pairs(axis).find(([c, d]) => { const l = long(c, d); if (s <= l) return true; s -= l; return false; })!, t = s / long(a, b);
    turned(kit, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, detail === 2 ? [[0.5, FLOOR], [0.5, BEAM]] : [[0.62, FLOOR], [0.62, FLOOR + 0.7], [0.54, FLOOR + 0.75], [0.46, BEAM]], detail === 0 ? 14 : detail === 1 ? 6 : 3);
  }

  // the house behind: tall windows in the porch, the wall over the terraces, the lane side with its five slots
  for (const [i, [a, b]] of pairs(BODY, true).entries()) {
    const porch = i >= 2 && i <= 6, lane = i === 8, y = porch ? FLOOR : low(a, b), n = porch ? i === 4 ? 1 : i === 6 ? 3 : i === 5 ? 1 : 2 : 0;
    if (i === 1 || i === 7 || i === 0) { wall(a, b, WINGS[1] - 0.1, HOUSE[0]); continue; }
    if (porch) wall(a, b, y, HOUSE[0], i === 4 ? [{ y: FLOOR, t: 4.6, w: 0.75, frame: 0.3, back: 'door' }] : [{ y: 2.6, t: 8, w: 0.75, frame: 0.2, bars: [2, 3], deep: true }], n);
    else if (lane) {
      const [nx, nz] = out(a, b), h = long(a, b) / 2, f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz); kit.material = WALL;
      if (detail === 2) f.panel(-h, h, y, HOUSE[0], 0); else { f.panel(-h, -2.9, y, HOUSE[0], 0); f.panel(2.9, h, y, HOUSE[0], 0); front(f, -2.9, 2.9, y, HOUSE[0], [{ y: 7, t: 13.2, w: 0.27, frame: 0, bars: [1, 9], deep: true }], skin, detail, { n: 5, cellar: false, far: 1 }); }
      if (detail < 2) for (const u of [-1.2, 2]) { const land = ground(f.at(u, 0, 0.6).x, f.at(u, 0, 0.6).z); kit.material = 'door'; f.panel(u - 0.55, u + 0.55, land, land + 2.5, 0.04); }
    } else wall(a, b, y, HOUSE[0]);
  }
  deck(BODY, HOUSE[detail === 2 ? 0 : 1], ROOF, COURT); parapet(BODY, HOUSE[0], HOUSE[1], true);
  for (const [a, b] of pairs([...COURT].reverse(), true)) wall(a, b, YARD, HOUSE[detail === 2 ? 0 : 1]);
  deck(COURT, YARD, 'concrete');

  // the tiled storey round the yard, set back on every side
  const [eaves, ridge] = TILES, small: Row[] = [{ y: 16, t: 17.3, w: 0.5, frame: 0.1, bars: [2, 2] }], o = moved(OUTER, 0.3), q = moved(INNER, -0.3);
  for (const [i, [a, b]] of pairs(OUTER).entries()) {
    const [c, d] = [INNER[i + 1], INNER[i]], [e, g] = [RIDGE[i], RIDGE[i + 1]];
    wall(a, b, HOUSE[1], eaves, small, Math.max(1, Math.round(long(a, b) / 3))); wall(c, d, HOUSE[1], eaves, small, Math.max(1, Math.round(long(c, d) / 3)));
    kit.material = 'tile'; kit.quad(p(o[i], eaves - 0.08), p(o[i + 1], eaves - 0.08), p(g, ridge), p(e, ridge), UP); kit.quad(p(e, ridge), p(g, ridge), p(q[i + 1], eaves - 0.08), p(q[i], eaves - 0.08), UP);
    if (detail < 2) { kit.material = 'white'; kit.quad(p(a, eaves - 0.08), p(b, eaves - 0.08), p(o[i + 1], eaves - 0.08), p(o[i], eaves - 0.08), DOWN); kit.quad(p(c, eaves - 0.08), p(d, eaves - 0.08), p(q[i], eaves - 0.08), p(q[i + 1], eaves - 0.08), DOWN); }
  }
  for (const [i, s] of [[0, 1], [OUTER.length - 1, -1]]) {
    const [a, r, b] = [OUTER[i], RIDGE[i], INNER[i]], [nx, nz] = out(b, a), way = v3(nx * s, 0, nz * s); kit.material = WALL;
    kit.quad(p(a, HOUSE[1]), p(b, HOUSE[1]), p(b, eaves), p(a, eaves), way); kit.tri(p(a, eaves), p(b, eaves), p(r, ridge), way); kit.tri(p(a, eaves), p(o[i], eaves - 0.08), p(r, ridge), way); kit.tri(p(b, eaves), p(q[i], eaves - 0.08), p(r, ridge), way);
  }

  // the small tiled house at the back, under a hipped roof
  const r0: Q = [59, -20.3], r1: Q = [66.3, -22.5], tops: Q[][] = [[r0, r1], [r1], [r1], [r1, r0], [r0], [r0]];
  for (const [i, [a, b]] of pairs(BACK, true).entries()) {
    wall(a, b, low(a, b), eaves, i > 1 ? [{ y: 11.4, t: 12.9, w: 0.5, frame: 0.12, bars: [2, 2] }, { y: 15, t: 16.5, w: 0.5, frame: 0.12, bars: [2, 2] }] : [], i > 1 ? Math.max(1, Math.round(long(a, b) / 3.2)) : 0);
    kit.material = 'tile'; const [c, d] = tops[i]; if (d) kit.quad(p(a, eaves), p(b, eaves), p(d, 20.5), p(c, 20.5), UP); else kit.tri(p(a, eaves), p(b, eaves), p(c, 20.5), UP);
  }
}
