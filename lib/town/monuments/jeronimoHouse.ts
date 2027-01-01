// The entrance side of the college of São Jerónimo with its cloister. The street front: a photograph of 1967 (alta-301, SIPA 00098877), views of 2025 on
// Wikimedia Commons and Costa Simões's drawing (coimbra-464); plan and heights in jeronimoPlan.ts; the hospital's works after Lobo 1999, pp. 148-151: a
// concrete terrace took the place of the cloister's roof in 1924, and a storey was put over the entrance. Dossier: dossiers/sao-jeronimo.md.
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { upright } from '../glazing.ts';
import { APRON_COURSES } from './altaWalk.ts';
import { ANNEX, arches, COURT, DECK, DOOR_TOP, EAVES, FACE, gate, HALL, HALL_EAVES, LINK, OLD_EAVES, OPERATING, RAISED, RANGE, RIDGE, STAIR_FACE, TERRACE, WALK } from './jeronimoPlan.ts';
import { hole, leanTo, pierced, type Hole } from './medievalParts.ts';
import { courtFaces, facade, finial, footOf, front, ledge, portal, rail, ringRoof, scroll, shaped, steps, v3, window, wing, type Box, type Detail, type Facade, type MeshKit, type Skin } from './modernParts.ts';

const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, GLASS = { back: 'glass', reveal: 'stone', depth: 0.3 };
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** Glazing bars in the back of a hole. */
function panes(f: Facade, o: Hole, across: number, up: number, d = -0.28) {
  f.kit.material = 'white';
  for (let i = 1; i < across; i++) { const u = o.u - o.half + 2 * o.half * i / across; upright(f, o, 7, u - 0.03, u + 0.03, o.y0, d); }
  for (let i = 1; i <= up; i++) { const y = o.y0 + (o.spring - o.y0) * i / up; f.panel(o.u - o.half, o.u + o.half, y - 0.03, y + 0.03, d); }
}
/** The stone round a window of the 18th century: `head` is how the wall over it draws in to its own little cornice. */
function frame(f: Facade, o: Hole, head: 'peak' | 'neck', detail: Detail) {
  const { kit } = f, w = 0.27, top = o.spring + o.rise;
  kit.material = 'stone';
  if (detail) { f.fill({ ...o, half: o.half + w, y0: o.y0 - 0.12, rise: o.rise + w }, 0.025, 3); f.panel(o.u - o.half * 0.8, o.u + o.half * 0.8, top + 0.2, top + 0.62, 0.03); return; }
  f.surround(o, w, 0.1, 7);
  for (const s of [-1, 1]) f.block(o.u + s * (o.half + w + 0.05) - 0.07, o.u + s * (o.half + w + 0.05) + 0.07, o.spring - 0.75, o.spring - 0.1, 0, 0.07);
  f.block(o.u - o.half - w - 0.08, o.u + o.half + w + 0.08, o.y0 - 0.16, o.y0, 0, 0.2);
  if (head === 'neck') {
    shaped(f, o.u, scroll(o.half + w - 0.06, 0.26, top + 0.1, top + 0.72, 4), 0, 0.09);
    f.block(o.u - 0.4, o.u + 0.4, top + 0.72, top + 0.82, 0, 0.18); f.block(o.u - 0.5, o.u + 0.5, top + 0.82, top + 0.95, 0, 0.27);
  } else {
    shaped(f, o.u, scroll(o.half + w - 0.04, 0.56, top + 0.08, top + 0.5, 4), 0, 0.09);
    shaped(f, o.u, [[0.72, top + 0.44], [0.86, top + 0.58], [0.4, top + 0.7], [0, top + 0.8]], 0, 0.27);
  }
}
/** Two flat curls under a sill, back to back. */
function curls(f: Facade, u: number, y: number) {
  f.kit.material = 'stone';
  for (const s of [-1, 1]) {
    const line = Array.from({ length: 13 }, (_, i) => { const t = i / 12, a = -0.4 + t * 5.2, r = 0.3 - t * 0.17; return [u + s * (0.36 + Math.cos(a) * r * 1.15), y - 0.36 + Math.sin(a) * r] as const; });
    for (let i = 0; i < 12; i++) { const [a, b] = [line[i], line[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], q = 0.05 / Math.hypot(dx, dy); f.kit.quad(f.at(a[0] - dy * q, a[1] + dx * q, 0.07), f.at(b[0] - dy * q, b[1] + dx * q, 0.07), f.at(b[0] + dy * q, b[1] - dx * q, 0.07), f.at(a[0] + dy * q, a[1] - dx * q, 0.07), f.out); }
    const p = Array.from({ length: 8 }, (_, i) => f.at(u + s * 0.36 + Math.cos(i * Math.PI / 4) * 0.08, y - 0.36 + Math.sin(i * Math.PI / 4) * 0.08, 0.09)); f.kit.fan(p, f.out);
  }
}
/** An oval light in a wide frame with a moulding over it. */
function oval(f: Facade, u: number, y: number, a: number, b: number, detail: Detail, plain = false) {
  if (detail === 2) return;
  const { kit } = f, n = detail ? 8 : 20, ring = (grow: number, d: number) => Array.from({ length: n }, (_, i) => f.at(u + Math.cos(i / n * Math.PI * 2) * (a + grow), y + Math.sin(i / n * Math.PI * 2) * (b + grow), d));
  kit.material = 'stone';
  if (!plain && !detail) {
    // the brow over it: level at the ends, lifted over the light like a wave
    const top = y + b + 0.3, half = a + 0.42, h = (t: number) => { const k = Math.min(1, Math.max(0, (Math.abs(t) - 0.42) / 0.36)); return top - 0.3 * k * k * (3 - 2 * k); }, m = 16;
    for (let i = 0; i < m; i++) {
      const [p, q] = [-1 + 2 * i / m, -1 + 2 * (i + 1) / m], [v, w] = [u + p * half, u + q * half], [c, e] = [h(p), h(q)], d = 0.24;
      kit.quad(f.at(v, c, d), f.at(w, e, d), f.at(w, e + 0.12, d), f.at(v, c + 0.12, d), f.out); kit.quad(f.at(v, c + 0.12, 0), f.at(w, e + 0.12, 0), f.at(w, e + 0.12, d), f.at(v, c + 0.12, d), UP); kit.quad(f.at(v, c, 0), f.at(w, e, 0), f.at(w, e, d), f.at(v, c, d), DOWN);
    }
    for (const s of [-1, 1]) kit.quad(f.at(u + s * half, h(1), 0), f.at(u + s * half, h(1), 0.24), f.at(u + s * half, h(1) + 0.12, 0.24), f.at(u + s * half, h(1) + 0.12, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
    shaped(f, u, [[a * 0.5, y - b - 0.32], [a * 0.95, y - b - 0.16], [a * 0.8, y - b]], 0, 0.08);
  }
  kit.fan(ring(plain ? 0.14 : 0.22, 0.11), f.out); kit.material = 'glass'; kit.fan(ring(0, 0.13), f.out);
  if (detail) return;
  kit.material = 'white';
  for (const k of [-0.5, 0, 0.5]) { const h = b * Math.sqrt(1 - k * k), w = a * Math.sqrt(1 - k * k); f.panel(u + k * a - 0.018, u + k * a + 0.018, y - h, y + h, 0.145); f.panel(u - w, u + w, y + k * b - 0.018, y + k * b + 0.018, 0.145); }
}
/** The moulded crown of a front, breaking forward over the piers. */
function crown(f: Facade, u0: number, u1: number, top: number, piers: readonly (readonly [number, number])[], foot: number, detail: Detail) {
  f.kit.material = 'stone'; ledge(f, u0, u1, top - 0.5, top, 0.34, detail);
  if (detail === 2) return;
  if (!detail) f.block(u0, u1, top - 1, top - 0.84, 0, 0.1);
  for (const [a, b] of piers) { f.block(a, b, foot, top - 0.5, 0, 0.12); if (!detail) { f.block(a - 0.06, b + 0.06, top - 1, top - 0.8, 0, 0.2); f.block(a - 0.1, b + 0.1, top - 0.5, top - 0.02, 0, 0.46); } }
}

function stairHall(kit: MeshKit, detail: Detail, grand: boolean, year: number, ground: (x: number, z: number) => number) {
  const [x0, z0, x1, z1] = HALL, foot = footOf(ground, HALL), f = facade(kit, 0, z1, 0, 1), us = [-18.05, -14.65, -11.25, -7.9];
  kit.material = 'white';
  if (grand) {
    const rows = us.map((u) => hole(u, 1.16, 7.6, 9.85, 0.26)), slit = hole(-8.75, 0.5, 5.15, 6.45, 0.12);
    pierced(f, x0, x1, foot, HALL_EAVES, detail ? [rows] : [[slit], rows], detail, GLASS);
    if (detail < 2) for (const o of rows) { frame(f, o, 'peak', detail); if (!detail) panes(f, o, 4, 5); }
    if (!detail) { kit.material = 'stone'; f.surround(slit, 0.16, 0.07, 4); }
    oval(f, -11.6, 2.9, 0.38, 0.55, detail, true);
  } else front(f, x0 + 0.9, x1, foot, HALL_EAVES, [window(1.4, 1.8, 0.5), window(7.4, 2.4, 0.58, { bars: [2, 3] })], SKIN, detail, { n: 4, cellar: false }), kit.material = 'white', f.panel(x0, x0 + 0.9, foot, HALL_EAVES, 0);
  crown(f, x0, x1, HALL_EAVES, [[x0, x0 + 0.95], [x1 - 1, x1]], foot, detail);
  // its flank and its back towards the common yard; the pier shows its side where the entrance front stands back
  const l = facade(kit, x0, (z0 + z1) / 2, -1, 0), h = (z1 - z0) / 2, b = facade(kit, (x0 + x1) / 2, z0, 0, -1), w = (x1 - x0) / 2, r = facade(kit, x1, 0, 1, 0);
  front(l, -h, h, foot, HALL_EAVES, [window(7.6, 2.1, 0.55)], SKIN, detail, { n: 1, cellar: false }); kit.material = 'stone'; ledge(l, -h, h, HALL_EAVES - 0.5, HALL_EAVES, 0.34, detail);
  front(b, -w, w, foot, HALL_EAVES, year >= OPERATING ? [] : [window(7.4, 2.1, 0.55)], SKIN, detail, { n: 4, cellar: false });
  kit.material = 'stone'; r.panel(-STAIR_FACE, -FACE, foot, HALL_EAVES, 0);
  wing(kit, { box: HALL, eaves: HALL_EAVES, rise: 2.5, skin: SKIN, hide: 'frbl' }, () => 0, detail);
}

function entrance(kit: MeshKit, detail: Detail, grand: boolean, year: number, ground: (x: number, z: number) => number) {
  const [x0, z0, x1, z1] = RANGE, foot = footOf(ground, [x0, z1 - 2, x1, z1 + 2]), f = facade(kit, 0, z1, 0, 1), tall = year >= RAISED, E = tall ? EAVES : OLD_EAVES, T = detail === 2, us = [-3.6, 0, 3.6];
  kit.material = 'white';
  if (grand) {
    const first = us.map((u) => hole(u, 1.4, 6.98, 10.05, 0.3)), second = us.map((u) => hole(u, 1.16, 13, 14.95, 0.22)), rows = tall ? [first, second] : [first];
    pierced(f, x0, x1, foot, E, T ? [] : rows, detail, GLASS);
    if (T) { kit.material = 'glass'; for (const o of rows.flat()) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, 0.08); }
    else {
      for (const o of first) { frame(f, o, 'peak', detail); if (!detail) panes(f, o, 4, 6); balustrade(f, o.u, detail); }
      if (tall) for (const o of second) { frame(f, o, 'neck', detail); if (!detail) { panes(f, o, 2, 3); curls(f, o.u, 12.86); } }
    }
    kit.material = 'stone'; if (tall && !T) f.block(x0, x1, 11.72, 11.92, 0, 0.07);
    portal(f, { half: 1, top: 3.1, rise: 0.35, beam: 4.35, y0: 0.2, gable: 'none', columns: 1, r: 0.25, out: 0.55 }, 'stone', detail);
    if (!T) crest(f, detail);
    for (const s of [-1, 1]) oval(f, s * 4.02, 3.6, 0.72, 0.5, detail);
  } else {
    front(f, x0, x1, foot, E, [window(7, 2.7, 0.62, { bars: [2, 3] })], SKIN, detail, { n: 3, cellar: false });
    portal(f, { half: 1.05, top: 2.9, beam: 3.9, y0: 0.2, gable: 'peak', columns: 0 }, 'stone', detail);
  }
  if (tall) { kit.material = 'stone'; ledge(f, x0, x1, E - 0.42, E, 0.36, detail); } else crown(f, x0, x1, E, [], foot, detail);
  // the sides over the lower neighbours
  const depth = (z1 - z0) / 2, mid = (z0 + z1) / 2, r = facade(kit, x1, mid, 1, 0), l = facade(kit, x0, mid, -1, 0);
  if (tall) {
    front(r, -depth, depth, DECK - 0.1, E, [window(DECK + 0.25, 2.45, 0.55, { bars: [2, 4] })], SKIN, detail, { n: 4, cellar: false });
    kit.material = 'white'; l.panel(-depth, depth, foot, E, 0); kit.material = 'stone'; for (const g of [r, l]) ledge(g, -depth, depth, E - 0.42, E, 0.36, detail);
  } else { kit.material = 'white'; l.panel(-depth, depth, foot, E, 0); r.panel(-depth, depth, DECK - 1, E, 0); }
  // the ridge runs back into the roof of the dormitory
  const o = 0.45, end = -19, top = tall ? RIDGE : E + 3.3, hip = (x1 - x0) / 2 + o;
  kit.material = 'tile'; steepRoof(kit, x0 - o, end, x1 + o, z1 + o, E, top, 'z', [0, hip]);
  kit.material = 'stone'; kit.quad(v3(x0 - o, E - 0.02, end), v3(x1 + o, E - 0.02, end), v3(x1 + o, E - 0.02, z1 + o), v3(x0 - o, E - 0.02, z1 + o), DOWN);
  kit.material = 'white'; const b = facade(kit, (x0 + x1) / 2, end, 0, -1); kit.tri(b.at(-hip, E, 0), b.at(hip, E, 0), b.at(0, top, 0), b.out);
  b.panel(-hip + o, hip - o, foot, E, 0); facade(kit, x0, 0, -1, 0).panel(end, z0, foot, E, 0); facade(kit, x1, 0, 1, 0).panel(-z0, -end, foot, E, 0);
}
/** Over the great door: two quarters of a broken gable, a higher arch between them, and the arms under a crown, only in outline. */
function crest(f: Facade, detail: Detail) {
  const { kit } = f, n = detail ? 3 : 7, y = 4.35; kit.material = 'stone';
  f.block(-0.95, 0.95, y, 5, 0, 0.26);
  const band = (u0: number, u1: number, h: (t: number) => number, low: number, d: number) => { for (let i = 0; i < n; i++) { const [p, q] = [i / n, (i + 1) / n], [a, b] = [u0 + (u1 - u0) * p, u0 + (u1 - u0) * q], [c, e] = [h(p), h(q)], under = (v: number) => Math.max(low, v - 0.22); kit.quad(f.at(a, under(c), d), f.at(b, under(e), d), f.at(b, e, d), f.at(a, c, d), f.out); kit.quad(f.at(a, c, 0), f.at(b, e, 0), f.at(b, e, d), f.at(a, c, d), UP); kit.quad(f.at(a, under(c), 0), f.at(b, under(e), 0), f.at(b, under(e), d), f.at(a, under(c), d), DOWN); } };
  for (const s of [-1, 1]) {
    band(s * 1.98, s * 0.72, (t) => y + 0.2 + 0.62 * Math.sin(t * Math.PI / 2), y, 0.74);
    kit.tri(f.at(s * 1.9, y, 0.3), f.at(s * 0.8, y, 0.3), f.at(s * 0.8, y + 0.7, 0.3), f.out); for (const d of [[0.72, y + 0.6, y + 0.82]] as const) kit.quad(f.at(s * d[0], d[1], 0), f.at(s * d[0], d[1], 0.74), f.at(s * d[0], d[2], 0.74), f.at(s * d[0], d[2], 0), f.at(-s, 0, 0).sub(f.at(0, 0, 0)));
  }
  band(-0.92, 0.92, (t) => 5.05 + 0.42 * Math.sin(t * Math.PI), 4.8, 0.62);
  if (detail) return;
  kit.fan(Array.from({ length: 13 }, (_, i) => f.at(-0.9 + i * 0.15, 4.95 + 0.4 * Math.sin(i / 12 * Math.PI), 0.27)).concat([f.at(0.9, 4.9, 0.27), f.at(-0.9, 4.9, 0.27)]), f.out);
  shaped(f, 0, [[0.05, 3.42], [0.34, 3.62], [0.46, 3.95], [0.44, 4.35], [0.36, 4.42]], 0, 0.72); shaped(f, 0, [[0.03, 3.55], [0.24, 3.72], [0.32, 3.98], [0.3, 4.28]], 0.72, 0.78);
  shaped(f, 0, [[0.3, 4.46], [0.3, 4.56], [0.4, 4.8], [0.22, 4.92], [0, 4.98]], 0, 0.68);
}
/** Stone balusters on two brackets. */
function balustrade(f: Facade, u: number, detail: Detail) {
  const { kit } = f, y = 6.98, h = 1.3; kit.material = 'stone';
  f.block(u - h, u + h, y - 0.24, y, 0, 0.72);
  if (detail) { f.block(u - h, u + h, y + 0.76, y + 0.9, 0.5, 0.7); return; }
  for (const s of [-1, 1]) { f.block(u + s * 0.93 - 0.15, u + s * 0.93 + 0.15, y - 0.5, y - 0.24, 0, 0.56); f.block(u + s * 0.93 - 0.11, u + s * 0.93 + 0.11, y - 0.78, y - 0.5, 0, 0.32); }
  f.block(u - h, u + h, y + 0.78, y + 0.92, 0.46, 0.74);
  for (let i = 0; i < 6; i++) { const p = f.at(u - h + 0.13 + i * (2 * h - 0.26) / 5, 0, 0.6); turned(kit, p.x, p.z, [[0.09, y], [0.07, y + 0.12], [0.13, y + 0.52], [0.09, y + 0.78]], 6); }
  for (const s of [-1, 1]) for (const d of [0.26]) { const p = f.at(u + s * (h - 0.13), 0, d); turned(kit, p.x, p.z, [[0.09, y], [0.06, y + 0.12], [0.12, y + 0.52], [0.1, y + 0.78]], 5); }
  for (const s of [-1, 1]) f.block(u + s * (h - 0.13) - 0.13, u + s * (h - 0.13) + 0.13, y + 0.78, y + 0.92, 0, 0.5);
}

/** The wall along the street before the cloister: blind under the terrace; with a cornice and a roof before that. */
function streetWall(kit: MeshKit, detail: Detail, grand: boolean, year: number, ground: (x: number, z: number) => number) {
  const f = facade(kit, 0, FACE, 0, 1), u0 = RANGE[2], u1 = year >= TERRACE ? 24 : 23.2, foot = footOf(ground, [u0, FACE - 2, u1, FACE + 2]);
  if (year >= TERRACE) {
    const o = hole(16.4, 0.5, 7.2, 8.1, 0);
    kit.material = 'white'; pierced(f, u0, u1, foot, DECK + 0.1, detail ? [] : [[o]], detail, GLASS);
    kit.material = 'stone'; f.block(u0, u1, DECK + 0.1, DECK + 0.28, -0.4, 0.05); if (!detail) f.surround(o, 0.12, 0.05, 1);
    kit.quad(f.at(u1, DECK, -0.4), f.at(u0, DECK, -0.4), f.at(u0, DECK + 0.28, -0.4), f.at(u1, DECK + 0.28, -0.4), v3(0, 0, -1)); // its back, down to the terrace
    rail(f, u0, 21, DECK + 0.28, 1, -0.18, 'iron', detail, false);
    return;
  }
  // Costa Simões draws four windows here like those of the stair, though his plan shows the wall whole: blind ones, it seems
  kit.material = 'white';
  if (grand) { const row = [7.2, 10.6, 14, 17.4].map((u) => hole(u, 1.16, 7.6, 9.85, 0.26)); pierced(f, u0, u1, foot, OLD_EAVES, [row], detail, { ...GLASS, depth: 0.2 }); if (detail < 2) for (const o of row) { frame(f, o, 'peak', detail); if (!detail) panes(f, o, 4, 5, -0.18); } }
  else front(f, u0, u1, foot, OLD_EAVES, [window(7.4, 2.4, 0.58, { bars: [2, 3] })], SKIN, detail, { n: 4, cellar: false });
  crown(f, u0 + 0.2, u1, OLD_EAVES, [[u0 - 0.1, u0 + 0.7], [19.3, 20.2]], foot, detail);
}

function cloister(kit: MeshKit, detail: Detail, year: number) {
  const late = year >= TERRACE, SPRING = 2.95, FLOOR = 6.3, TOP = late ? DECK - 0.1 : OLD_EAVES, D = 0.5, T = detail === 2, [l, t, r, b] = COURT, [L, B, R, F] = WALK;
  courtFaces(kit, COURT).forEach(({ f, half }, side) => {
    const { us, a, shafts, mid, corner } = arches(half), low = us.map((u): Hole => ({ u, half: a, y0: SPRING, spring: SPRING, rise: a })), tops = us.map((u) => hole(u, 1.04, 6.75, 9.35, 0));
    kit.material = 'stone';
    if (detail) {
      f.panel(-half, half, -1, TOP, 0); kit.material = 'dark';
      for (const o of low) if (!T || o.u > 0) f.fill({ ...o, y0: 0.75 }, 0.06, T ? 2 : 4);
      kit.material = 'glass'; for (const o of tops) if (!T || o.u > 0) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, 0.06);
      if (!T) { kit.material = 'stone'; f.block(-half, half, 6.05, FLOOR, 0, 0.32); f.block(-half, half, 10.55, 10.85, 0, 0.32); f.block(-mid, mid, 0, late ? 11.2 : 10.6, 0, 0.2); }
    } else {
      f.wall(-half, half, SPRING, FLOOR, low, 8, { depth: D, reveal: 'stone', jambs: false });
      for (const o of low) f.surround(o, 0.12, 0.05, 8, false);
      // breast walls between the piers, open where one steps down into the court
      for (const [i, u] of us.entries()) if (!gate(side, i)) { f.block(u - a - 0.17, u + a + 0.17, -1, 0.66, -D, 0); f.block(u - a - 0.17, u + a + 0.17, 0.66, 0.78, -D - 0.05, 0.06); } else f.block(u - a, u + a, -1, 0.06, -D, 0);
      for (const u of shafts) {
        const p = f.at(u, 0, -D / 2); kit.material = 'stone';
        turned(kit, p.x, p.z, [[0.21, 0.78], [0.15, 0.94], [0.13, 2.62], [0.17, 2.66]], 8);
        f.block(u - 0.23, u + 0.23, 2.83, SPRING, -D + 0.02, 0.02);
        for (const s of [-1, 1]) for (const d of [-D + 0.05, -0.05]) { const n = 5, ring = (e: number) => Array.from({ length: n }, (_, i) => f.at(u + s * 0.17 + Math.cos(i / n * Math.PI * 2) * 0.09, 2.76 + Math.sin(i / n * Math.PI * 2) * 0.09, e)); const [p0, p1] = [ring(d - 0.05), ring(d + 0.05)]; kit.fan(d < -0.2 ? p0 : p1, d < -0.2 ? f.out.clone().negate() : f.out); for (let i = 0; i < n; i++) { const c = (i + 0.5) / n * Math.PI * 2; kit.quad(p0[i], p0[(i + 1) % n], p1[(i + 1) % n], p1[i], f.at(Math.cos(c), Math.sin(c), 0).sub(f.at(0, 0, 0))); } }
        if (!us.some((q, i) => !gate(side, i) && Math.abs(q - u) < a + 0.4)) f.block(u - 0.2, u + 0.2, -1, 0.78, -D, 0);
      }
      // piers of the whole height: one in the middle, half ones in the corners
      for (const [p, q] of [[-mid, mid], [-half, -half + corner], [half - corner, half]]) { f.block(p, q, -1, SPRING, -D, 0.16); f.block(p, q, SPRING, TOP - 0.1, 0, 0.16); f.block(p - 0.05, q + 0.05, SPRING - 0.18, SPRING, -D, 0.22); f.block(p - 0.05, q + 0.05, -1, 0.5, 0, 0.24); }
      pierced(f, -half, half, FLOOR, TOP, [tops], detail, { ...GLASS, depth: 0.24 });
      for (const o of tops) { panes(f, o, 2, 4, -0.22); kit.material = 'stone'; f.surround(o, 0.16, 0.05, 1); f.block(o.u - 0.86, o.u + 0.86, 9.8, 9.98, 0, 0.24); f.block(o.u - 0.78, o.u + 0.78, 9.72, 9.8, 0, 0.14); f.block(o.u - 0.12, o.u + 0.12, 9.5, 9.72, 0, 0.12); railing(f, o.u, Math.min(a, 0.95), FLOOR + 0.02); }
      kit.material = 'stone'; for (const [y, h, d] of [[6.02, 0.12, 0.2], [6.14, 0.16, 0.36], [10.5, 0.12, 0.14], [10.62, 0.2, 0.34]]) { f.block(-half, half, y, y + h, 0, d); f.block(-mid - 0.08, mid + 0.08, y, y + h, 0, d + 0.16); }
    }
    if (late && !T) {
      rail(f, -half - 0.1, half + 0.1, DECK, 1, -0.12, 'iron', detail, false);
      kit.material = 'stone'; f.block(-half - 0.3, half + 0.3, DECK - 0.35, DECK + 0.04, -0.3, 0.1);
      const p = f.at(0, 0, 0); kit.box(p.x, p.z, DECK - 0.4, DECK + 0.35, 0.4, 0.4); finial(kit, p.x, p.z, DECK + 0.35, 1.25, detail);
    }
  });
  if (late && !T) for (const [x, z] of [[l, t], [r, t], [l, b], [r, b]]) { kit.material = 'stone'; kit.box(x, z, DECK - 0.4, DECK + 0.35, 0.36, 0.36); finial(kit, x, z, DECK + 0.35, 1.25, detail); }
  const flat = ([x0, z0, x1, z1]: Box, y: number, up = UP) => kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), up);
  const round = (outer: Box, y: number, up = UP) => { const [x0, z0, x1, z1] = outer; for (const s of [[x0, z0, x1, t], [x0, b, x1, z1], [x0, t, l, b], [r, t, x1, b]] as Box[]) flat(s, y, up); };
  if (late) { kit.material = 'paving'; round([RANGE[2], -18.6, 24, FACE - 0.3], DECK); } else { const e: Box = [RANGE[2], -15.6, 23.2, FACE]; ringRoof(kit, e, COURT, OLD_EAVES, 1.7, SKIN, detail); }
  kit.material = year >= TERRACE ? 'lawn' : 'paving'; flat(COURT, 0.04);
  // outside it touches the church and the dormitory; the walls between are closed all the same
  kit.material = 'white'; const E = late ? DECK : OLD_EAVES, X = late ? 24 : 23.2, Z = late ? -18.6 : -15.6;
  facade(kit, X, 0, 1, 0).panel(-FACE, -Z, -1, E, 0); facade(kit, 0, Z, 0, -1).panel(-X, -RANGE[2], -1, E, 0);
  if (T) return;
  // the walk: its floor, its back walls, and a ribbed vault with flat bays at the corners
  kit.material = 'paving'; round(WALK, 0.04);
  const H = 4.75, S = 3.7;
  for (const [f, u0, u1] of [[facade(kit, 0, B, 0, 1), L, R], [facade(kit, 0, F, 0, -1), -R, -L], [facade(kit, R, 0, -1, 0), B, F], [facade(kit, L, 0, 1, 0), -F, -B]] as [Facade, number, number][]) {
    kit.material = 'plaster';
    if (f.out.x > 0.5) { const [a0, a1] = [-LINK[3], -LINK[1]]; f.panel(u0, a0, 0, H, 0); f.panel(a1, u1, 0, H, 0); f.panel(a0, a1, DOOR_TOP, H, 0); if (!detail) { kit.material = 'stone'; f.surround({ u: (a0 + a1) / 2, half: (a1 - a0) / 2, y0: 0.04, spring: DOOR_TOP, rise: 0 }, 0.2, 0.08, 1); } }
    else f.panel(u0, u1, 0, H, 0);
    if (detail) continue;
    for (const u of f.out.z > 0.5 ? [11, 17.5] : f.out.x < -0.5 ? [-9] : []) { const o = { u, half: 0.6, y0: 0.05, spring: 2.5, rise: 0 }; kit.material = 'door'; f.fill(o, 0.04, 1); kit.material = 'stone'; f.surround(o, 0.2, 0.09, 1); f.block(u - 0.95, u + 0.95, 2.78, 2.94, 0, 0.2); }
  }
  const n = detail ? 3 : 8;
  for (const [f, half, deep] of courtFaces(kit, COURT).map(({ f, half }, i) => [f, half, [t - B, R - r, F - b, l - L][i]] as const)) {
    const at = (u: number, k: number, drop = 0) => { const a = Math.PI * k / n, m = (D + deep) / 2, w = (deep - D) / 2; return f.at(u, S + Math.sin(a) * (H - S) - drop, -m + Math.cos(a) * w); };
    kit.material = 'plaster';
    for (let k = 0; k < n; k++) { const c = Math.PI * (k + 0.5) / n; kit.quad(at(-half - D, k), at(half + D, k), at(half + D, k + 1), at(-half - D, k + 1), f.at(0, -Math.sin(c), -Math.cos(c)).sub(f.at(0, 0, 0))); }
    f.kit.quad(f.at(-half, S, -D), f.at(half, S, -D), f.at(half, 4.3, -D), f.at(-half, 4.3, -D), f.out.clone().negate());
    if (detail) continue;
    kit.material = 'stone'; const m = Math.round(half * 2 / 1.5);
    for (let i = 0; i <= m; i++) for (let k = 0; k < n; k++) { const u = -half + 2 * half * i / m, c = Math.PI * (k + 0.5) / n; kit.quad(at(u - 0.09, k, 0.07), at(u + 0.09, k, 0.07), at(u + 0.09, k + 1, 0.07), at(u - 0.09, k + 1, 0.07), f.at(0, -Math.sin(c), -Math.cos(c)).sub(f.at(0, 0, 0))); }
    for (const k of [2, 4, 6]) kit.quad(at(-half, k - 0.12, 0.07), at(half, k - 0.12, 0.07), at(half, k + 0.12, 0.07), at(-half, k + 0.12, 0.07), DOWN);
  }
  kit.material = 'plaster'; for (const c of [[L, B, l - D, t - D], [r + D, B, R, t - D], [L, b + D, l - D, F], [r + D, b + D, R, F]] as Box[]) flat(c, H, DOWN);
}
/** A low iron rail with a row of tall rings before a window of the upper walk. */
function railing(f: Facade, u: number, h: number, y: number) {
  f.kit.material = 'iron'; const d = 0.3;
  for (const q of [0.06, 0.92]) f.block(u - h, u + h, y + q - 0.02, y + q + 0.02, d - 0.02, d + 0.02);
  for (const s of [-1, 1]) f.block(u + s * h - 0.02, u + s * h + 0.02, y + 0.06, y + 0.92, d - 0.02, d + 0.02);
  const m = 6, R = h / m;
  for (let i = 0; i < m; i++) { const c = u - h + R * (2 * i + 1), n = 8; for (let k = 0; k < n; k++) { const p = (j: number, g: number) => f.at(c + Math.cos(j / n * Math.PI * 2) * (R - g), y + 0.49 + Math.sin(j / n * Math.PI * 2) * (0.4 - g), d); f.kit.quad(p(k, 0), p(k + 1, 0), p(k + 1, 0.025), p(k, 0.025), f.out); } }
}

/** What filled the yard between the great stair and the dormitory in 1922, the operating room over the old arcade. */
function annex(kit: MeshKit, detail: Detail, ground: (x: number, z: number) => number) {
  const [x0, z0, x1, z1] = ANNEX, foot = footOf(ground, ANNEX), m = -13.4, l = facade(kit, x0, (z0 + z1) / 2, -1, 0), h = (z1 - z0) / 2;
  front(l, -h, h, foot, 12.9, [window(6.9, 3.2, 1.3, { bars: [4, 4], frame: 0.2 })], SKIN, detail, { n: 1, cellar: false });
  kit.material = 'white'; facade(kit, 0, z1, 0, 1).panel(m, x1, 13, 14.3, 0); facade(kit, m, 0, -1, 0).panel(z0, z1, 12.9, 14.3, 0);
  for (const [a, c, z, y] of [[-m, -x0, z0, 15.3], [-x1, -m, z0 - 1.5, 14.3]]) facade(kit, 0, z, 0, -1).panel(a, c, foot, y, 0);
  leanTo(kit, [x0, z0, m, z1], 'f', 12.9, 15.3, detail); leanTo(kit, [m, z0 - 1.5, x1, z1], 'l', 14.3, 17.35, detail);
}

export const jeronimoHouse: Builder = (kit, it, ground, detail, year) => {
  const grand = it.look?.state === 'baroque';
  stairHall(kit, detail, grand, year, ground); entrance(kit, detail, grand, year, ground); streetWall(kit, detail, grand, year, ground); cloister(kit, detail, year);
  if (year >= OPERATING) annex(kit, detail, ground);
  if (detail < 2) { kit.material = 'paving'; steps(facade(kit, 0, FACE, 0, 1), 0, 1.9, 0.2, ground, detail, { landing: 1, apron: APRON_COURSES }); }
  // from the door to the walk: only what can be seen in passing, the hall itself is not drawn
  const [x0, z0, x1, z1] = LINK, q = (y: number, up: typeof UP) => kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), up);
  kit.material = 'paving'; q(0.05, UP); kit.material = 'plaster'; q(DOOR_TOP, DOWN);
  for (const [z, s] of [[z0, 1], [z1, -1]]) kit.quad(v3(x0, 0, z), v3(x1, 0, z), v3(x1, DOOR_TOP, z), v3(x0, DOOR_TOP, z), v3(0, 0, s));
};
