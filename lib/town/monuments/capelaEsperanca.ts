import { facade, rect, swept, turned, v3, UP, type Facade, type MeshKit } from './medievalKit.ts';
import { flat, hole, pierced, tiled, under, type Hole } from './medievalParts.ts';
import { crossOn, steps, walling } from './modernParts.ts';
import type { Builder } from '../build.ts';

// The chapel of Our Lady of Hope at the top of the climb to Santa Clara, built in 1695-1702 at the cost of King Pedro II in place of an older hermitage
// (Santuario Mariano IV, 1712, pp. 371-373; Pedro Dias gives the design to Manuel do Couto).
//   KNOWN: every height of roof, cornice, gable and cross, and the slopes of all the roofs: the laser survey of 2024 (DGT), good to 0.2 m; the outline: OpenStreetMap.
//   KNOWN: the front, the side towards the town, the back and the yard: two photographs of 27 July 2025 (Wikimedia Commons), measured with the cameras found
//     from the survey, good to 0.2 m on the front and 0.4 m elsewhere. The gables fall gently for a metre west of the cross and then steeply: so in both photographs.
//   KNOWN since 1869: the same front, piers, pinnacles and two high windows stand in the photograph by Laurent; on the plan of 1932-38 (gaps1-523) the chapel, its two low
//     rooms, the yard with its gate and the edge of the terrace over the road are all where they are today.
//   GUESSED: the side towards the hill, which no photograph at hand shows: two windows as on the other side, one small one in the low room.
// Not drawn: the first hermitage (about 1510-1695), lower down where the convent stands. No picture or measure of it is known.

const NAVE = 12.1, CORNICE = 8.2, HEAD = 7.3, CHANCEL = 3.2, LOW = 5.6, EAST = 6.1, WEST = 6.9, YARD = -0.12;
type Skin = { wall: string; tile: string };

/** A pier on a corner of a box, a little out of both its walls; `sx`, `sz` show the way out. */
function pier(kit: MeshKit, x: number, z: number, sx: number, sz: number, foot: number, top: number, detail: 0 | 1 | 2) {
  const at = (out: number, y0: number, y1: number, w = 1.1) => kit.box(x + sx * (out - w) / 2, z + sz * (out - w) / 2, y0, y1, (w + out) / 2, (w + out) / 2);
  kit.material = 'stone';
  if (detail === 2) { at(0.12, foot, top); return; }
  at(0.12, 0.7, top); kit.material = 'stoneOld'; at(0.3, foot, 0.5, 1.22);
  if (detail === 0) { at(0.24, 0.5, 0.62, 1.18); at(0.18, 0.62, 0.74, 1.14); kit.material = 'stone'; at(0.2, top - 0.2, top - 0.05, 1.16); }
}
/** A pinnacle: a square pedestal, a cap, a pyramid and a ball. */
function pinnacle(kit: MeshKit, x: number, z: number, y: number, k: number, detail: 0 | 1 | 2) {
  const r = Math.SQRT2, q = Math.PI / 4; kit.material = 'stoneOld';
  if (detail === 2) { turned(kit, x, z, [[0.36 * r * k, y], [0.36 * r * k, y + 1.4 * k], [0, y + 3 * k]], 4, q); return; }
  if (detail === 1) { turned(kit, x, z, [[0.33 * r * k, y], [0.33 * r * k, y + 1.6 * k], [0.04, y + 2.95 * k], [0, y + 3.2 * k]], 4, q); return; }
  turned(kit, x, z, ([[0.33, 0], [0.33, 1.15], [0.4, 1.2], [0.4, 1.32], [0.28, 1.4], [0.28, 1.6], [0.36, 1.66], [0.05, 2.94]] as [number, number][]).map(([a, b]) => [a * r * k, y + b * k]), 4, q);
  turned(kit, x, z, ([[0.05, 2.9], [0.13, 2.99], [0.13, 3.09], [0, 3.2]] as [number, number][]).map(([a, b]) => [a * k, y + b * k]), 6);
}
/** A gable wall under its coping, `half` wide, from `y0`: its ends stand at `end`, its top at `top`, and `west` tells on which hand it is cut gently before it falls. */
function gable(f: Facade, g: { half: number; y0: number; end: number; top: number; flat: number; west: 1 | -1; thick: number }, skin: Skin, detail: 0 | 1 | 2) {
  const { kit, at, out } = f, { half, y0, end, top, west, thick } = g, line: [number, number][] = [[-west * half, end], [-west * 0.2, top], [west * (g.flat - 0.2), top - 0.1], [west * half, end]];
  const ring = [[west * half, y0], [-west * half, y0], ...line] as [number, number][];
  kit.material = skin.wall; kit.fan(ring.map(([u, y]) => at(u, y, 0)), out); kit.fan(ring.map(([u, y]) => at(u, y, -thick)), out.clone().negate());
  for (const s of [-1, 1]) kit.quad(at(s * half, y0, 0), at(s * half, y0, -thick), at(s * half, end, -thick), at(s * half, end, 0), at(s, 0, 0).sub(at(0, 0, 0)));
  kit.material = 'stoneOld';
  for (let i = 0; i < 3; i++) kit.beam(at(...line[i], -thick / 2 + 0.03), at(...line[i + 1], -thick / 2 + 0.03), thick + 0.1, 0.32, UP, [true, true]);
}
/** A round window drawn on a wall: a stone ring about a dark pane. */
function oculus(f: Facade, u: number, y: number, r: number, detail: 0 | 1 | 2) {
  const { kit, at, out } = f, n = detail ? 6 : 12, p = (k: number, a: number, d: number) => at(u + Math.cos(k / n * Math.PI * 2) * a, y + Math.sin(k / n * Math.PI * 2) * a, d);
  kit.material = 'dark'; kit.fan(Array.from({ length: n }, (_, k) => p(k, r * 0.68, 0.03)), out);
  if (detail === 2) return;
  kit.material = 'stone';
  for (let k = 0; k < n; k++) { kit.quad(p(k, r * 0.66, 0.08), p(k + 1, r * 0.66, 0.08), p(k + 1, r, 0.08), p(k, r, 0.08), out); if (!detail) kit.quad(p(k, r, 0), p(k + 1, r, 0), p(k + 1, r, 0.08), p(k, r, 0.08), p(k, 2, 0).sub(p(k, 1, 0))); }
}
/** One of the two low rooms beside the chancel: its roof leans on the chancel and the nave and falls outwards and to the back. */
function room(kit: MeshKit, s: 1 | -1, wide: number, back: number, foot: number, skin: Skin, detail: 0 | 1 | 2) {
  const z0 = -NAVE - back, x = (a: number) => s * a, deep = wide - CHANCEL, eaves = 3.3, top = 4.55, e = 0.32, y = eaves - e * (top - eaves) / deep;
  const side = facade(kit, x(wide), z0 + back / 2, s, 0), rear = facade(kit, x((wide + CHANCEL) / 2), z0, 0, -1), h = back / 2;
  kit.material = skin.wall; pierced(side, -h, h, foot, eaves, [[hole(s * 0.5, 0.72, 1.72, 2.36, 0)]], detail, { reveal: 'stone', trim: 'stone', w: 0.2, depth: 0.4 }); rear.panel(-deep / 2, deep / 2, foot, eaves, 0);
  if (detail < 2) for (const [f, l] of [[side, h], [rear, deep / 2]] as const) { kit.material = 'stoneOld'; f.block(-l, l, foot, 0.7, 0, 0.05); kit.material = 'stone'; f.block(-l, l, eaves - 0.32, eaves - 0.12, 0, 0.12); f.block(-l, l, eaves - 0.12, eaves, 0, 0.26); }
  pier(kit, x(wide), z0, s, -1, foot, eaves - 0.05, detail);
  const a = v3(x(wide + e), y, z0 - e), b = v3(x(wide + e), y, -NAVE), c = v3(x(CHANCEL), top, -NAVE), d = v3(x(CHANCEL), top, z0 + deep), g = v3(x(CHANCEL), y, z0 - e);
  kit.material = skin.tile; kit.quad(a, b, c, d, v3(s, 1, 0)); kit.tri(a, g, d, v3(0, 1, -1));
  if (detail < 2) { const l = 0.13, o = (p: typeof a) => v3(p.x, p.y - l, p.z); kit.quad(a, b, o(b), o(a), v3(s, 0, 0)); kit.quad(a, g, o(g), o(a), v3(0, 0, -1)); }
}

/** hopeChapel. size: across the front, deep with the chancel, up to the gables. The yard before the door goes with it. */
const hopeChapel: Builder = (kit, it, ground, detail, year) => {
  const [w, d] = it.size, W = w / 2, foot = under(ground, [-WEST, -d, EAST, 1]), skin: Skin = year > 2018 ? { wall: 'white', tile: 'tile' } : { wall: 'limeOld', tile: 'tileOld' };
  const mid = -NAVE / 2, f = facade(kit, 0, 0, 0, 1), east = facade(kit, -W, mid, -1, 0), west = facade(kit, W, mid, 1, 0), back = facade(kit, 0, -NAVE, 0, -1), H = NAVE / 2;
  // the front: a door between two low barred windows
  const door: Hole = { u: 0, half: 0.7, y0: 0.15, spring: 2.88, rise: 0 }, low = [-2.26, 2.36].map((u): Hole => ({ u, half: 0.37, y0: 0.88, spring: 1.88, rise: 0 }));
  kit.material = skin.wall;
  if (detail === 0) f.wall(-W, W, foot, HEAD, [low[0], door, low[1]], 1, { depth: 0.4, reveal: 'stone' }); else f.panel(-W, W, foot, HEAD, 0);
  const pane = detail === 0 ? -0.38 : 0.06; kit.material = 'door'; f.fill(door, pane, 1);
  if (year===2026 && detail===0) {
    // Two panelled leaves and the small stone above the carved lintel (Commons 02).
    for (const x of [-.65,0,.65]) f.block(x-.04,x+.04,.16,2.87,pane,pane+.035);
    for (const y of [.23,.86,1.46,2.07,2.81]) f.block(-.61,.61,y-.04,y+.04,pane,pane+.028);
    kit.material='stoneOld';
    f.block(-.102,.102,5.08,5.34,0,.049);
    kit.material='iron';
    for(const o of low) for(const offset of [-.22,0,.22])
      f.block(o.u+offset-.013,o.u+offset+.013,o.y0,o.spring,-.12,-.096);
  }
  if (detail < 2) { kit.material = 'dark'; for (const o of low) f.fill(o, pane, 1); }
  if (detail === 0) { kit.material = 'iron'; for (const o of low) for (let k = 1; k < 5; k++) f.block(o.u - o.half, o.u + o.half, o.y0 + k * 0.2 - 0.015, o.y0 + k * 0.2 + 0.015, -0.15, -0.12); }
  // the two long sides: high windows, and a door towards the town
  const high = [-3.25, 2.15].map((u) => hole(u, 1.1, 4.3, 6.05, 0)), gate = hole(-0.25, 1, 0.35, 2.6, 0);
  kit.material = skin.wall;
  pierced(west, -H, H, foot, HEAD, [high.map((o) => ({ ...o, u: -o.u })).reverse()], detail, { reveal: 'stone', trim: 'stone', w: 0.2, depth: 0.55 });
  if (detail === 0) east.wall(-H, H, foot, 3.4, [gate], 1, { depth: 0.4, reveal: 'stone', back: 'door' }); else { east.panel(-H, H, foot, 3.4, 0); if (detail === 1) { kit.material = 'door'; east.fill(gate, 0.06, 1); } }
  kit.material = skin.wall; pierced(east, -H, H, 3.4, HEAD, [high], detail, { reveal: 'stone', trim: 'stone', w: 0.2, depth: 0.55 }); back.panel(-W, W, foot, HEAD, 0);
  // stone: the foot of the walls, the frames, the corner piers, the cornice all round
  if (detail < 2) {
    kit.material = 'stoneOld';
    for (const s of [-1, 1]) f.block(Math.min(s, s * W), Math.max(s, s * W), foot, 0.7, 0, 0.05);
    west.block(-H, H, foot, 0.7, 0, 0.05); east.block(-H, gate.u - 0.7, foot, 0.7, 0, 0.05); east.block(gate.u + 0.7, H, foot, 0.7, 0, 0.05);
    kit.material = 'stone';
    f.surround(door, 0.3, 0.1, 1); east.surround(gate, 0.2, 0.09, 1);
    f.block(-1.05, 1.05, 3.18, 3.5, 0, 0.12); f.block(-1.33, 1.33, 3.5, 3.72, 0, 0.32); east.block(gate.u - 0.72, gate.u + 0.72, 2.8, 3.02, 0, 0.12); east.block(gate.u - 0.95, gate.u + 0.95, 3.02, 3.2, 0, 0.3);
    if (detail === 0) for (const o of low) { f.surround(o, 0.21, 0.07, 1); f.block(o.u - 0.58, o.u + 0.58, 0.68, o.y0, 0, 0.07); }
    // the parapet over the door: three posts and hanging folds between them
    f.block(-1.05, 1.05, 3.72, 4.12, 0.02, 0.12); f.block(-0.2, 0.2, 3.72, 4.66, 0, 0.17); for (const s of [-1, 1]) f.block(s * 0.98 - 0.12, s * 0.98 + 0.12, 3.72, 4.58, 0, 0.17);
    if (detail === 0) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const p = (i: number) => f.at(s * (0.24 + i * 0.15), 4.32 - 0.24 * Math.sin(i / 4 * Math.PI), 0.14); kit.beam(p(k), p(k + 1), 0.09, 0.1, f.out, [true, true]); }
  }
  for (const [x, z, sx, sz] of [[-W, 0, -1, 1], [W, 0, 1, 1], [-W, -NAVE, -1, -1], [W, -NAVE, 1, -1]] as const) pier(kit, x, z, sx, sz, foot, HEAD + 0.05, detail);
  kit.material = 'stone';
  swept(kit, rect(-W, -NAVE, W, 0), detail === 2 ? [[0, HEAD], [0.42, 8], [0.42, CORNICE]] : [[0, HEAD], [0.12, HEAD], [0.12, HEAD + 0.16], [0.08, HEAD + 0.2], [0.08, 7.72], [0.2, 7.84], [0.42, 8.02], [0.42, CORNICE]]);
  // over the cornice a white band under the tiles, a gable at each end, a pinnacle on each corner
  kit.material = skin.wall; for (const g of [east, west]) g.panel(-H + 0.3, H - 0.3, CORNICE, 9.08, -0.03);
  tiled(kit, [-W, -NAVE + 0.5, W, -0.5], 9.1, 12, 'z', detail, { over: 0.3, ends: ['open', 'open'], tile: skin.tile });
  const top = { half: 4.7, y0: CORNICE, end: 9.4, top: 12.14, flat: 1.15, thick: 0.6 };
  gable(f, { ...top, west: 1 }, skin, detail); gable(back, { ...top, west: -1 }, skin, detail);
  oculus(f, 0.1, 9.4, 0.77, detail); oculus(back, -0.1, 9.4, 0.77, detail);
  for (const x of [-W, W]) for (const z of [0, -NAVE]) pinnacle(kit, x - Math.sign(x) * 0.42, z ? z + 0.36 : -0.36, CORNICE, 1, detail);
  kit.material = 'stone'; crossOn(f, -0.2, 12.25, 1.65, -0.3, detail); crossOn(back, 0.2, 12.25, 1.65, -0.3, detail);
  // the chancel: the same church again in small
  const m = -(NAVE + d) / 2, L = (d - NAVE) / 2, end = facade(kit, 0, -d, 0, -1), hatch = (u: number): Hole[] => [hole(u, 0.78, 3.62, 4.18, 0)];
  kit.material = skin.wall;
  for (const [s, u] of [[-1, m + 17.5], [1, m + 17.5]] as const) { kit.material = skin.wall; pierced(facade(kit, s * CHANCEL, m, s, 0), -L, L, foot, 5.15, [hatch(s * u)], detail, { reveal: 'stone', trim: 'stone', w: 0.18, depth: 0.4 }); }
  kit.material = skin.wall; pierced(end, -CHANCEL, CHANCEL, foot, 5.15, [[hole(0, 0.6, 1.5, 2.05, 0)], [hole(0, 0.6, 3.15, 4.2, 0)]], detail, { reveal: 'stone', trim: 'stone', w: 0.17, depth: 0.5 });
  if (detail < 2) { kit.material = 'stoneOld'; end.block(-CHANCEL, CHANCEL, foot, 0.7, 0, 0.05); for (const s of [-1, 1]) facade(kit, s * CHANCEL, m, s, 0).block(-L, L, foot, 0.7, 0, 0.05); }
  for (const s of [-1, 1] as const) { pier(kit, s * CHANCEL, -d, s, -1, foot, 5.2, detail); pinnacle(kit, s * (CHANCEL - 0.42), -d + 0.36, LOW, 0.93, detail); }
  kit.material = 'stone'; swept(kit, rect(-CHANCEL, -d, CHANCEL, -NAVE - 0.05), detail === 2 ? [[0, 5.1], [0.36, LOW]] : [[0, 5.1], [0.1, 5.1], [0.1, 5.22], [0.2, 5.32], [0.36, 5.48], [0.36, LOW]]);
  tiled(kit, [-CHANCEL, -d + 0.5, CHANCEL, -NAVE], 5.88, 7.6, 'z', detail, { over: 0.36, ends: ['open', 'open'], tile: skin.tile });
  gable(end, { half: 2.35, y0: LOW, end: 6.65, top: 7.8, flat: 0.7, west: -1, thick: 0.5 }, skin, detail); kit.material = 'stone'; crossOn(end, 0.2, 7.9, 1.7, -0.25, detail);
  room(kit, -1, EAST, 6, foot, skin, detail); room(kit, 1, WEST, 5.6, foot, skin, detail);
  // a small niche with a cross on a shelf, set on the back of the pier towards the town
  if (detail < 2) {
    const u = W - 0.5, n = hole(u, 0.5, 4.85, 6.35); kit.material = 'stoneOld';
    back.block(u - 0.36, u + 0.36, 4.35, 4.7, 0.1, 0.4); back.block(u - 0.56, u + 0.56, 4.7, 4.85, 0.1, 0.52); kit.material = 'dark'; back.fill(n, 0.16, 5); kit.material = 'stoneOld';
    if (detail === 0) { back.surround(n, 0.16, 0.36, 6); for (const s of [-1, 1]) back.block(u + s * 0.46 - 0.06, u + s * 0.46 + 0.06, 4.85, 6.1, 0.1, 0.44); kit.material = 'white'; crossOn(back, u, 6.6, 0.95, 0.24, detail); }
  }
  yard(kit, ground, detail, W, skin);
  kit.material = 'stoneOld'; steps(east, gate.u, 0.75, 0.33, ground, detail, { landing: 0.4, run: 0.28, rise: 0.2 });
};

/** The yard before the door: paved, walled to the waist, open in the middle and at both ends by the chapel; on one corner the foot of a lost cross or post. */
function yard(kit: MeshKit, ground: (x: number, z: number) => number, detail: 0 | 1 | 2, W: number, skin: Skin) {
  const X = 6.05, Z = 7.7, t = 0.45, rim = 0.25, gap = 1.25, near = 1.4, r = t / 2, low = Math.min(ground(-X, 0), ground(-X, Z), ground(X, Z), ground(0, Z), YARD) - 0.7;
  kit.material = 'paving'; flat(kit, [-X + 0.05, 0, X - 0.05, Z - 0.05], YARD);
  const faces: [Facade, number][] = [[facade(kit, 0, Z - 0.05, 0, 1), X - 0.05], [facade(kit, -X + 0.05, Z / 2, -1, 0), Z / 2], [facade(kit, X - 0.05, Z / 2, 1, 0), Z / 2]];
  kit.material = 'stoneOld'; for (const [g, l] of faces) g.panel(-l, l, low, YARD, 0);
  for (const s of [-1, 1]) {
    walling(kit, [s * (X - r), near], [s * (X - r), Z], t, ground, skin.wall, detail, { top: rim, cope: 'stoneOld' });
    walling(kit, s < 0 ? [-X + t, Z - r] : [gap, Z - r], s < 0 ? [-gap, Z - r] : [X - t, Z - r], t, ground, skin.wall, detail, { top: rim, cope: 'stoneOld' });
  }
  if (detail === 2) return;
  kit.material = 'stoneOld';
  for (const s of [-1, 1]) { kit.box(s * (X - r), (near + Z) / 2, rim, rim + 0.12, r + 0.04, (Z - near) / 2 + 0.04); kit.box(s * (gap + X) / 2, Z - r, rim, rim + 0.12, (X - gap) / 2 + 0.04, r + 0.04); }
  kit.box(0, 0.75, YARD - 0.1, 0.05, W - 1.2, 0.75);
  steps(faces[0][0], 0, gap, YARD, ground, detail, { landing: 0.02, spread: false }); for (const [g, u] of [[faces[1][0], -Z / 2 + near / 2], [faces[2][0], Z / 2 - near / 2]] as const) steps(g, u, near / 2 - 0.08, YARD, ground, detail, { landing: 0.02, spread: false });
  if (detail === 0) swept(kit, rect(-X - 0.02, Z - 1, -X + 0.98, Z), [[0, rim + 0.12], [0, rim + 0.32], [-0.06, rim + 0.36], [-0.1, rim + 0.46], [-0.18, rim + 0.5]]);
}

/**
 * terraceCross: the tall stone cross on the parapet of the terrace over the road, east of the chapel, and the wall it stands on. size: along the wall, thick, high.
 * KNOWN: the photograph of 2 February 2023 (Vitor Oliveira) and the air photograph of about 1955-1975; its place by that photograph and the edge of the terrace in the laser survey, good to 2 m.
 * Its year is unknown: the moulded foot looks older than 1900, so it is shown in 1934 too, as a guess.
 */
const terraceCross: Builder = (kit, it, ground, detail) => {
  const [l] = it.size, L = l / 2, t = 0.45, top = 0.62;
  walling(kit, [-L, 0], [L, 0], t, ground, 'limeGrey', detail, { top }); kit.material = 'stoneOld';
  if (detail < 2) kit.box(0, 0, top, top + 0.12, L, t / 2 + 0.06);
  const low = Math.min(ground(0, 0.4), 0) - 1; kit.box(0, 0.1, low, top + 0.2, 0.5, 0.5);
  if (detail === 2) { kit.box(0, 0.1, top + 0.2, 4.7, 0.18, 0.16); return; }
  swept(kit, rect(-0.44, -0.34, 0.44, 0.54), [[0, top + 0.2], [0, top + 0.62], [0.05, top + 0.68], [-0.04, top + 0.82], [-0.18, top + 0.92]]);
  kit.material = 'stone'; kit.box(0, 0.1, top + 0.9, 4.75, 0.19, 0.17); kit.box(0, 0.1, 3.95, 4.32, 0.82, 0.165);
};

export const ESPERANCA_KINDS: Record<string, Builder> = { hopeChapel, terraceCross };
