import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import type { Ground } from '../city.ts';
import { facade, ledge, portal, shaped, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';

// The wing Gonçalo Byrne built on to the bishops' palace, opened in 2012, in its entry's own frame: x along the slope to the south, z out over it.
// Heights and edges: the laser survey of 2024. Glazing, openings and cladding: the project's elevations and photographs of the built wing in
// Freitas 2014, vol. 2, pp. 126-130. Dossier: sites/coimbra-timeline/dossiers/museum-wing.md

type Spot = readonly [number, number];
const UP = v3(0, 1, 0), WHITE = 'white', ASHLAR = 'marble', METAL = 'iron', FROST = 'glassRoof';
/** The street wall on the north, from the slope to Rua do Cabido's top: it leans 2 m inwards on its way. */
const NEAR: Spot = [-9.5, -12.5], FAR: Spot = [-11.7, -76.7];
const northAt = (z: number) => NEAR[0] + (FAR[0] - NEAR[0]) * (z - NEAR[1]) / (FAR[1] - NEAR[1]);
const SOUTH = 10.45, STEP = -45.6;
const HALL = 9.35, UPPER = 13.95, DECK = 0.65, EDGE = 0.35, LANDING = -2.6;
/** The storeys of dark sheet on the roof: x0, z0, x1, z1, eaves, ridge. */
const BOXES = { tank: [-5.2, -23.2, 8.9, -15.4, 16.45, 16.45], long: [-5.5, -60.7, 8.7, -26, 16.5, 16.82], end: [-6.1, -74.4, 9.9, -61.4, 18.4, 18.62] } as const;
const GLASS = [-8.6, -9.8, 11.6, 0.9] as const;
/** The terrace: its edge runs with the lane below, not with the glass. */
const TERRACE: readonly Spot[] = [[-14.5, 0.6], [-5.7, 1.45], [19.3, 8.9], [25.6, -8], [24.8, -9.8]];
/** What it stands on, for whoever walks by: the halls, the link behind the glass, the terrace with its stair. */
export const MUSEUM_RINGS: readonly (readonly Spot[])[] = [[FAR, [SOUTH, FAR[1]], [SOUTH, NEAR[1]], NEAR], [[-10, NEAR[1]], [SOUTH, NEAR[1]], [SOUTH, -9.8], [-10, -9.8]], [[-12.9, -13.2], [-13.7, -5.5], ...TERRACE, [-10, -9.8], [-10, -13.2]]];

const lowest = (ground: Ground, [ax, az]: Spot, [bx, bz]: Spot) => { let low = Infinity; for (let i = 0; i <= 6; i++) low = Math.min(low, ground(ax + (bx - ax) * i / 6, az + (bz - az) * i / 6)); return low - 0.6; };
/** A front from a to b, what is outside lying to the right of the way; u from its middle. */
function between(kit: MeshKit, a: Spot, b: Spot): { f: Facade; half: number } {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
  return { f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -dz / l, dx / l), half: l / 2 };
}
const flat = (kit: MeshKit, spots: readonly Spot[], y: number) => { for (let i = 1; i + 1 < spots.length; i++) kit.tri(v3(spots[0][0], y, spots[0][1]), v3(spots[i][0], y, spots[i][1]), v3(spots[i + 1][0], y, spots[i + 1][1]), UP); };
const sides = (kit: MeshKit, [x0, z0, x1, z1]: readonly number[]) => ({ front: between(kit, [x0, z1], [x1, z1]), right: between(kit, [x1, z1], [x1, z0]), back: between(kit, [x1, z0], [x0, z0]), left: between(kit, [x0, z0], [x0, z1]) });

export const museumWing: Builder = (kit, _it, ground, detail) => {
  halls(kit, ground, detail);
  sheets(kit, detail);
  cube(kit, detail);
  terrace(kit, ground, detail);
};

/** The white halls on the street, their foot of stone, the flat roof the dark storeys stand on. */
function halls(kit: MeshKit, ground: Ground, detail: Detail) {
  const at = (z: number): Spot => [northAt(z), z], back = FAR[1], base = 0.2;
  const wall = (a: Spot, b: Spot, top: number, bare = false) => {
    const { f, half } = between(kit, a, b), foot = lowest(ground, a, b), cut = bare ? foot : Math.max(foot, base);
    if (cut > foot) { kit.material = ASHLAR; f.panel(-half, half, foot, cut, 0); }
    kit.material = WHITE; f.panel(-half, half, cut, top, 0);
    if (detail < 2) { kit.material = METAL; ledge(f, -half, half, top - 0.16, top, 0.06, detail); }
    return { f, half };
  };
  const low = wall(at(STEP), at(NEAR[1]), HALL), high = wall(at(back), at(STEP), UPPER, true);
  wall(at(NEAR[1]), [SOUTH, NEAR[1]], HALL); wall([SOUTH, NEAR[1]], [SOUTH, BOXES.long[1]], HALL); wall([SOUTH, BOXES.long[1]], [SOUTH, back], UPPER, true); const street = wall([SOUTH, back], at(back), UPPER, true);
  streetDoor(kit, street.f, (SOUTH + FAR[0]) / 2 - DOOR, ground, detail);
  // the step between the two roofs, and the higher one's side towards the south
  kit.material = WHITE; const step = between(kit, at(STEP), [BOXES.long[0], STEP]); step.f.panel(-step.half, step.half, HALL, UPPER, 0);
  const inner = between(kit, [BOXES.long[2], BOXES.long[1]], [SOUTH, BOXES.long[1]]); inner.f.panel(-inner.half, inner.half, HALL, UPPER, 0);
  kit.material = 'gravel';
  const [x, z] = BOXES.long;
  flat(kit, [at(NEAR[1]), [SOUTH, NEAR[1]], [SOUTH, STEP], at(STEP)], HALL); flat(kit, [[x, STEP], [SOUTH, STEP], [SOUTH, z], [x, z]], HALL);
  flat(kit, [at(STEP), [x, STEP], [x, z], at(z)], UPPER); flat(kit, [at(z), [SOUTH, z], [SOUTH, back], at(back)], UPPER);
  // two square windows; the nearer one stands out from the wall as a box, as the survey has it
  const u = (z: number, a: number) => { const f = a === 0 ? low : high, m = a === 0 ? (STEP + NEAR[1]) / 2 : (back + STEP) / 2; return { f: f.f, u: (z - m) * f.half / ((a === 0 ? NEAR[1] - STEP : STEP - back) / 2) }; };
  const near = u(-24, 0), far = u(-42, 0);
  kit.material = METAL; near.f.block(near.u - 1.5, near.u + 1.5, 4.9, 8.5, 0, 1.65);
  kit.quad(near.f.at(near.u - 1.5, 4.9, 0), near.f.at(near.u + 1.5, 4.9, 0), near.f.at(near.u + 1.5, 4.9, 1.65), near.f.at(near.u - 1.5, 4.9, 1.65), v3(0, -1, 0));
  if (detail < 2) far.f.panel(far.u - 1.5, far.u + 1.5, 4.85, 8, 0.03);
  kit.material = 'glass'; near.f.panel(near.u - 1.32, near.u + 1.32, 5.1, 8.3, 1.68); far.f.panel(far.u - 1.38, far.u + 1.38, 4.97, 7.88, 0.05);
  // the old arched doorway set into the new wall
  const door = u(-56, 1), p = door.f.at(door.u, 0, 0.5), y = ground(p.x, p.z);
  portal(door.f, { u: door.u, half: 1, top: y + 3.7, rise: 1, beam: y + 5.75, y0: y - 0.3, gable: 'none', columns: 1, out: 0.5, door: 'door' }, 'stone', detail);
  if (detail === 0) { kit.material = 'stone'; shaped(door.f, door.u, [[0.95, y + 5.75], [0.85, y + 6.35], [0.5, y + 6.55], [0.42, y + 7], [0, y + 7.5]], 0, 0.3); for (const s of [-1, 1]) shaped(door.f, door.u + s * 1.42, [[0.18, y + 5.75], [0.14, y + 6.3], [0, y + 6.95]], 0, 0.3); }
}

/** The Renaissance doorway beside the church, moved here: columns and a beam, over it a niche with its saint between lesser columns, a gable, spires. */
const DOOR = 6.2;
function streetDoor(kit: MeshKit, f: Facade, u: number, ground: Ground, detail: Detail) {
  const sill = 3.9, T = detail === 2, p = f.at(u, 0, 2.2), low = ground(p.x, p.z), n = detail ? 2 : 6, h = (sill - low) / n;
  kit.material = 'stoneOld';
  if (T) { f.block(u - 2, u + 2, low - 0.4, 9, 0, 0.5); f.block(u - 1.1, u + 1.1, 9, 13.6, 0, 0.4); kit.material = 'door'; f.panel(u - 1.05, u + 1.05, sill, 7.75, 0.53); return; }
  for (let i = 0; i < n; i++) f.block(u - 2.2 - i * h * 2, u + 2.2 + i * h * 2, low - 0.6, sill - i * h, 0, 0.95 + i * h * 2);
  kit.material = 'door'; f.panel(u - 1.05, u + 1.05, sill, 7.75, 0.04);
  const round = (at: number, d: number, line: [number, number][]) => { const q = f.at(at, 0, d); turned(kit, q.x, q.z, line, detail ? 4 : 8); };
  const spire = (at: number, y: number, high: number, d: number) => { const q = f.at(at, 0, d); kit.box(q.x, q.z, y, y + high * 0.25, 0.17, 0.17); turned(kit, q.x, q.z, [[0.2, y + high * 0.25], [0, y + high]], 4, Math.PI / 4); };
  kit.material = 'stone';
  // the door's order
  f.block(u - 1.32, u - 1.05, sill, 7.75, 0, 0.2); f.block(u + 1.05, u + 1.32, sill, 7.75, 0, 0.2); f.block(u - 1.32, u + 1.32, 7.75, 8.02, 0, 0.2);
  for (const s of [-1, 1]) { f.block(u + s * 1.72 - 0.34, u + s * 1.72 + 0.34, sill, 5, 0, 0.72); round(u + s * 1.72, 0.4, [[0.27, 5], [0.27, 5.12], [0.21, 5.2], [0.18, 7.7], [0.28, 7.88], [0.28, 8.02]]); }
  f.block(u - 2.02, u + 2.02, 8.02, 8.75, 0, 0.68); f.block(u - 2.25, u + 2.25, 8.75, 9, 0, 0.9);
  // the storey over it
  f.block(u - 1.95, u + 1.95, 9, 10.6, 0, 0.42); f.block(u - 2.03, u + 2.03, 9.85, 9.98, 0, 0.54); f.block(u - 2.03, u + 2.03, 10.6, 10.74, 0, 0.56);
  const niche = { u, half: 0.42, y0: 11, spring: 12.15, rise: 0.42 };
  f.panel(u - 0.68, u + 0.68, 10.74, 12.8, 0.3); for (const s of [-1, 1]) kit.quad(f.at(u + s * 0.68, 10.74, 0), f.at(u + s * 0.68, 10.74, 0.3), f.at(u + s * 0.68, 12.8, 0.3), f.at(u + s * 0.68, 12.8, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  kit.material = 'stoneDark'; f.fill(niche, 0.32, detail ? 4 : 8); kit.material = 'stone';
  for (const s of [-1, 1]) {
    round(u + s * 0.86, 0.36, [[0.19, 10.74], [0.19, 10.86], [0.14, 10.95], [0.12, 12.55], [0.19, 12.7], [0.19, 12.8]]);
    shaped(f, u + s * 1.36, [[0.34, 10.74], [0.3, 11.5], [0.16, 12]], 0, 0.22);
    spire(u + s * 1.75, 10.74, 1.65, 0.3); if (!detail) spire(u + s * 0.95, 13.55, 1.45, 0.32);
  }
  f.block(u - 1.06, u + 1.06, 12.8, 13.35, 0, 0.52); f.block(u - 1.18, u + 1.18, 13.35, 13.55, 0, 0.64);
  shaped(f, u, [[1, 13.55], [0, 14.2]], -0.3, 0.55); f.block(u - 1.18, u + 1.18, 13.3, 13.55, -0.3, 0);
  if (detail) return;
  round(u, 0.3, [[0.16, 14], [0.16, 14.4], [0.1, 14.5], [0.13, 15.2], [0.06, 15.4], [0, 15.8]]);
  // the saint, a plain draped figure
  round(u, 0.42, [[0.24, 11], [0.24, 11.12], [0.2, 11.14], [0.17, 11.6], [0.21, 11.95], [0.07, 12.1], [0.1, 12.2], [0.08, 12.36], [0, 12.4]]);
}

/** The three storeys over the halls, clad in level strips of dark sheet, with long bands of glass under the eaves of two. */
function sheets(kit: MeshKit, detail: Detail) {
  for (const [name, o] of Object.entries(BOXES)) {
    const [x0, z0, x1, z1, top, ridge] = o, s = sides(kit, o), foot = name === 'end' ? UPPER : HALL;
    for (const { f, half } of Object.values(s)) {
      kit.material = METAL; f.panel(-half, half, foot, top, 0);
      if (detail === 0) { kit.material = 'slate'; for (let y = foot + 0.75; y < top - 0.3; y += 0.75) f.panel(-half, half, y, y + 0.05, 0.015); }
    }
    if (name !== 'tank') for (const { f, half } of [s.left, s.right]) {
      const n = name === 'long' ? 5 : 1, w = half * 2 / n, y0 = top - 2.75, y1 = top - 0.75, bars = name === 'long' ? 2 : 5;
      for (let i = 0; i < n; i++) {
        const a = -half + i * w + 0.35, b = a + w - 0.7; kit.material = 'glass'; f.panel(a, b, y0, y1, 0.03);
        if (detail === 0) { kit.material = 'slate'; for (let k = 1; k < bars; k++) { const c = a + (b - a) * k / bars; f.panel(c - 0.04, c + 0.04, y0, y1, 0.05); } }
      }
    }
    kit.material = METAL;
    if (name === 'tank' && detail < 2) {
      // plant stands inside, under an open grille
      const i = [x0 + 0.4, z0 + 0.4, x1 - 0.4, z1 - 0.4], y = 13.65;
      flat(kit, [[i[0], i[1]], [i[2], i[1]], [i[2], i[3]], [i[0], i[3]]], y);
      const c = (a: Spot, b: Spot) => { const { f, half } = between(kit, b, a); f.panel(-half, half, y, top, 0); };
      c([i[0], i[3]], [i[2], i[3]]); c([i[2], i[3]], [i[2], i[1]]); c([i[2], i[1]], [i[0], i[1]]); c([i[0], i[1]], [i[0], i[3]]);
      for (const r of [[x0, z0, x1, i[1]], [x0, i[3], x1, z1], [x0, i[1], i[0], i[3]], [i[2], i[1], x1, i[3]]]) flat(kit, [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]], top);
      const n = detail ? 5 : 14, h = (i[2] - i[0]) / n; for (let k = 1; k < n; k++) kit.box(i[0] + k * h, (z0 + z1) / 2, top - 0.25, top - 0.02, detail ? 0.3 : 0.12, (i[3] - i[1]) / 2, [false, true]);
      continue;
    }
    const m = (x0 + x1) / 2;
    if (ridge === top) { flat(kit, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], top); continue; }
    kit.quad(v3(x0, top, z0), v3(m, ridge, z0), v3(m, ridge, z1), v3(x0, top, z1), UP); kit.quad(v3(m, ridge, z0), v3(x1, top, z0), v3(x1, top, z1), v3(m, ridge, z1), UP);
    for (const [z, d] of [[z0, -1], [z1, 1]]) kit.tri(v3(x0, top, z), v3(x1, top, z), v3(m, ridge, z), v3(0, 0, d));
  }
}

/** The room of frosted glass on the terrace, clear at the foot; a link and a low lobby cross the gap behind it. */
function cube(kit: MeshKit, detail: Detail) {
  const [x0, z0, x1, z1] = GLASS, s = sides(kit, GLASS), clear = 3, head = 9;
  for (const [name, { f, half }] of Object.entries(s)) {
    kit.material = 'glass'; f.panel(-half, half, EDGE - 0.1, clear, 0);
    kit.material = FROST; f.panel(-half, half, clear, head, 0);
    kit.material = METAL; f.panel(-half, half, head, HALL, 0);
    if (name === 'front') { kit.material = 'glass'; f.panel(4.7, 7.84, 5, 7, 0.03); }
    if (detail === 2) continue;
    kit.material = METAL; f.panel(-half, half, EDGE - 0.1, DECK, 0.03);
    if (detail) { f.panel(-half, half, clear - 0.05, clear + 0.05, 0.03); continue; }
    for (let y = clear; y < head; y++) f.block(-half, half, y - 0.035, y + 0.035, 0, 0.07);
    for (let c = -half + 2.16; c < half - 0.3; c += 3.14) f.panel(c - 0.025, c + 0.025, DECK, head, 0.04);
  }
  kit.material = 'gravel'; flat(kit, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], HALL);
  for (const [a, b, top] of [[-7, 3.4, 8.3], [8.1, SOUTH, 4.25]]) {
    kit.material = METAL; flat(kit, [[a, NEAR[1]], [b, NEAR[1]], [b, z0], [a, z0]], top);
    for (const [p, q] of [[[b, z0], [b, NEAR[1]]], [[a, NEAR[1]], [a, z0]]] as [Spot, Spot][]) { const { f, half } = between(kit, p, q); kit.material = METAL; f.panel(-half, half, LANDING - 6, EDGE, 0); kit.material = 'glass'; f.panel(-half, half, EDGE, top - 0.3, 0); kit.material = METAL; f.panel(-half, half, top - 0.3, top, 0); }
  }
}

/** The new terrace on the lane: walls of pale ashlar, a margin of stone, a deck of boards behind a rail, the stair down to the street on the north. */
function terrace(kit: MeshKit, ground: Ground, detail: Detail) {
  const [gx0, gz0, gx1, gz1] = GLASS, [a, b, c, d, e] = TERRACE, top: Spot = [-13.7, -5.5], out: Spot = [-12.9, -13.2], inner = -10;
  const wall = (p: Spot, q: Spot, high = EDGE) => { const { f, half } = between(kit, p, q), foot = lowest(ground, p, q); kit.material = ASHLAR; f.panel(-half, half, foot, Math.max(high, foot + 0.1), 0); };
  wall(top, a); wall(a, b); wall(b, c); wall(c, d); wall(d, e); wall(e, [inner, gz0]);
  kit.material = 'paving';
  flat(kit, [[gx0, gz0], [gx0, b[1] - (b[0] - gx0) * (b[1] - a[1]) / (b[0] - a[0])], b, c, d, e], EDGE);
  flat(kit, [[inner, top[1]], top, a, [gx0, b[1] - (b[0] - gx0) * (b[1] - a[1]) / (b[0] - a[0])], [gx0, top[1]]], EDGE); flat(kit, [[inner, gz0], [inner, top[1]], [gx0, top[1]], [gx0, gz0]], EDGE);
  // the boards, off the edge by a margin that widens to the south
  const deck: Spot[] = [[-6.5, gz1 - 0.1], [-4.7, gz1 + 0.35], [18.2, 6.9], [23.6, -8], [gx1, -8], [gx1, gz1]];
  kit.material = 'timber'; flat(kit, [deck[5], deck[0], deck[1], deck[2], deck[3], deck[4]], DECK);
  if (detail < 2) for (const [p, q] of [[deck[0], deck[1]], [deck[1], deck[2]], [deck[2], deck[3]], [deck[3], deck[4]]]) {
    const { f, half } = between(kit, p, q); kit.material = METAL; f.panel(-half, half, EDGE, DECK, 0);
    if (p === deck[0]) continue;
    // a rail of glass: drawn as its frame, so that one sees through it
    const both = (u0: number, u1: number, y0: number, y1: number) => { f.panel(u0, u1, y0, y1, 0); kit.quad(f.at(u0, y0, -0.03), f.at(u1, y0, -0.03), f.at(u1, y1, -0.03), f.at(u0, y1, -0.03), f.out.clone().negate()); };
    both(-half, half, DECK + 0.97, DECK + 1.02); if (detail) continue;
    const n = Math.round(half * 2 / 1.6); for (let i = 0; i <= n; i++) { const u = -half + 0.02 + (half * 2 - 0.04) * i / n; both(u - 0.02, u + 0.02, DECK, DECK + 0.97); }
  }
  // the stair between its two walls
  const n = detail === 0 ? 18 : detail === 1 ? 6 : 1, end = -9.5, left = (z: number) => top[0] + (out[0] - top[0]) * (z - top[1]) / (out[1] - top[1]), rise = (EDGE - LANDING) / n, go = (top[1] - end) / n;
  for (let i = 0; i < n; i++) {
    const z = top[1] - i * go, y = EDGE - (i + 1) * rise;
    kit.material = 'paving'; flat(kit, [[left(z), z], [inner, z], [inner, z - go], [left(z - go), z - go]], y);
    kit.material = ASHLAR; kit.quad(v3(left(z), y, z), v3(inner, y, z), v3(inner, y + rise, z), v3(left(z), y + rise, z), v3(0, 0, -1));
    wall([left(z - go), z - go], [left(z), z], y + rise);
  }
  kit.material = 'paving'; flat(kit, [[left(end), end], [inner, end], [inner, NEAR[1]], [northAt(NEAR[1]), NEAR[1]], [northAt(out[1]), out[1]], out], LANDING);
  flat(kit, [[inner, gz0], [-7, gz0], [-7, NEAR[1]], [inner, NEAR[1]]], LANDING);
  wall(out, [left(end), end], LANDING); wall([northAt(out[1]), out[1]], out, LANDING);
  const side = between(kit, [inner, gz0], [inner, top[1]]); kit.material = ASHLAR; side.f.panel(-side.half, side.half, LANDING - 0.3, EDGE, 0);
}
