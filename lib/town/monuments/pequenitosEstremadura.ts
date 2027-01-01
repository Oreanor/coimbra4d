import type { Builder } from '../build.ts';
import { roll, shield } from './cruzCarving.ts';
import { sheet, type P2 } from './eastParts.ts';
import { facade, footOf, v3, window, type Box, type Detail, type Facade, type MeshKit, type Row } from './modernParts.ts';
import { pointed, pondFront } from './pequenitosFront.ts';
import { armillary, bud, cable, crest, dome, DOWN, face, group, knob, leafed, person, pinnacle, plaque, ropes, sentry, skew, slit, square, STONE, thick, turned, UP, WHITE } from './pequenitosParts.ts';

/*
 * Estremadura, built with the other pavilions of the mainland in 1951-62 (ticket 359): a crenellated front to the ponds (pequenitosFront.ts), two ranges behind it, and to the court the sights of the
 * province in small. The court side is measured on three photographs of 1955-75 (gaps2-71, gaps2-70, commons-209): their cameras and forty points were solved together, held to the roofs of the laser
 * survey of 2024, to upright edges and to level mouldings; what two photographs show agrees within a hand. The sharper postcard delcampe-2522897312, solved afterwards on its own, falls on the same places
 * within two pixels and gave the clock, the pointed window, the arms and the white wall seen through the arch; delcampe-2330013693 the brackets of the balcony
 * (dossiers/today/portugal-dos-pequenitos). The court lies 0.25-0.35 m under the paths by the ponds. The wall and the tower at its east end belong to Ribatejo.
 */
const U0 = 1.5, V1 = 12.4;
/** The axis of the court side: the low wall with its sentry boxes, both moats and the two corner buildings lie alike on its two sides. */
const AXIS = -0.1;
/** The balcony of the tower of Belém and, its mirror in the west, the pavilion with a window of the Jerónimos: both stand askew, their corners look along the axes of the park. */
const BELEM = { at: [7.2, 7.1], n: [Math.SQRT1_2, Math.SQRT1_2], body: 1, gallery: 1.68, room: 1.13 } as const;
const WEST = { at: [-7.4, 7.1], n: [-Math.SQRT1_2, Math.SQRT1_2], half: 1.04 } as const;
const near = (detail: Detail, a: number, b: number, c: number) => [a, b, c][detail];
const DIAGONALS = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

/** The arch of Rua Augusta in small: its foot with a cornice, on the shoulders the rivers at rest, before the attic four statues on pedestals, Glory between Genius and Valour on the top. */
function arch(kit: MeshKit, detail: Detail, foot: number) {
  const x = AXIS + 0.05 - U0, z = (v: number) => v - V1, n = near(detail, 16, 8, 5), way = { u: 0, half: 0.88, y0: foot, spring: 4.18, rise: 0.87 }, face = 6.85, attic = 6.42, back = 3.6;
  const s = facade(kit, x, z(face), 0, 1), b = facade(kit, x, z(back), 0, -1), bay = 2, wide = 1.8, broad = 3.5, hood = 1.12;
  /** A block over the arch from v0 to v1, its top closed. */
  const mass = (half: number, v0: number, v1: number, y0: number, y1: number, under = true) => { const f = facade(kit, x, z(v1), 0, 1), d = v1 - v0; f.panel(-half, half, y0, y1, 0); facade(kit, x, z(v0), 0, -1).panel(-half, half, y0, y1, 0); for (const q of [-1, 1]) facade(kit, x + q * half, z((v0 + v1) / 2), q, 0).panel(-d / 2, d / 2, y0, y1, 0); kit.quad(f.at(-half, y1, 0), f.at(half, y1, 0), f.at(half, y1, -d), f.at(-half, y1, -d), UP); if (under) kit.quad(f.at(-half, y0, 0), f.at(half, y0, 0), f.at(half, y0, -d), f.at(-half, y0, -d), DOWN); };
  // the way through, its front wall up to the ring of the arch, the attic behind that
  kit.material = 'marble'; s.wall(-hood, hood, foot, 5.36, [way], n, { depth: face - back, reveal: 'marble' }); kit.material = 'marble'; b.wall(-wide, wide, foot, 6.44, [way], n);
  kit.quad(s.at(-hood, 5.36, 0), s.at(hood, 5.36, 0), s.at(hood, 5.36, attic - face), s.at(-hood, 5.36, attic - face), UP); for (const q of [-1, 1]) facade(kit, x + q * hood, z((face + attic) / 2), q, 0).panel((attic - face) / 2, (face - attic) / 2, 4.4, 5.36, 0);
  { const f = facade(kit, x, z(attic), 0, 1); f.panel(-bay, -hood, 4.4, 6.44, 0); f.panel(hood, bay, 4.4, 6.44, 0); f.panel(-hood, hood, 5.36, 6.44, 0); }
  for (const q of [-1, 1]) { facade(kit, x + q * bay, z((4.75 + attic) / 2), q, 0).panel((4.75 - attic) / 2, (attic - 4.75) / 2, 4.4, 6.44, 0); facade(kit, x + q * wide, z((back + 4.75) / 2), q, 0).panel((back - 4.75) / 2, (4.75 - back) / 2, 4.4, 6.44, 0); facade(kit, x, z(4.75), 0, -1).panel(q > 0 ? wide : -bay, q > 0 ? bay : -wide, 4.4, 6.44, 0); }
  if (detail < 2) { s.surround(way, 0.18, 0.06, n, false); for (const q of [-1, 1]) s.block(q > 0 ? 0.86 : -1.1, q > 0 ? 1.1 : -0.86, 4.04, 4.2, 0, 0.1); }
  for (const [half, v0, v1] of [[wide, back, 4.75], [bay, 4.7, attic]] as const) { // the cornice of the attic and its blocking course
    kit.material = 'stone'; mass(half + 0.08, v0 - 0.08, v1 + 0.08, 6.42, 6.5); mass(half + 0.2, v0 - 0.2, v1 + 0.2, 6.5, 6.64); kit.material = 'marble'; mass(half + 0.02, v0, v1 + 0.02, 6.64, 7.02, false); kit.material = 'stoneDark'; mass(half + 0.07, v0 - 0.05, v1 + 0.07, 7.02, 7.1);
  }
  { const f = facade(kit, x, z(attic), 0, 1); if (detail < 2) for (const q of [-1, 1]) for (const [y0, y1, o, m] of [[4.4, 6.42, 0.05, 'marble'], [6.5, 6.64, 0.26, 'stone'], [6.64, 7.02, 0.07, 'marble'], [7.02, 7.1, 0.12, 'stoneDark']] as const) { kit.material = m; f.block(q > 0 ? 1.18 : -bay - 0.005, q > 0 ? bay + 0.005 : -1.18, y0, y1, 0, o); } }
  for (const q of [-1, 1]) {
    // the shoulder: a wall in courses, open to neither side; its front stands a little behind the arch
    const f = facade(kit, x + q * (hood + broad) / 2, z(6.25), 0, 1), l = (broad - hood) / 2, side = facade(kit, x + q * broad, z(5.3), q, 0), rear = facade(kit, x + q * (wide + broad) / 2, z(4.35), 0, -1), L = [[foot, 3.42, 0, 'marble'], [3.42, 3.54, 0.07, 'stone'], [3.54, 3.68, 0.02, 'marble'], [3.68, 3.86, 0.2, 'stone'], [3.86, 4.34, 0, 'marble'], [4.34, 4.44, 0.07, 'stoneDark']] as const;
    for (const [y0, y1, o, m] of L) { kit.material = m; const a = q > 0 ? -l : -l - o, c = q > 0 ? l + o : l; f.panel(a, c, y0, y1, o); side.panel(-0.95 - o, 0.95 + o, y0, y1, o); rear.panel(-(broad - wide) / 2 - (q > 0 ? o : 0), (broad - wide) / 2 + (q > 0 ? 0 : o), y0, y1, o); const P = [f.at(a, 0, o), f.at(c, 0, o), f.at(c, 0, -1.9 - o), f.at(a, 0, -1.9 - o)]; kit.fan(P.map(p => v3(p.x, y1, p.z)), UP); if (y0 > foot) kit.fan(P.map(p => v3(p.x, y0, p.z)), DOWN); }
    // the pier beside the way, a pair of columns before it, their own piece of the cornice
    const [a, c] = q > 0 ? [1.16, 2.06] : [-2.06, -1.16];
    for (const [y0, y1, o, m] of L) { kit.material = m; s.block(a - (y0 === foot ? 0.04 : o * 0.7), c + (y0 === foot ? 0 : o * 0.7), y0, y1, -0.6, y0 === foot ? 0 : 0.34 + o); }
    kit.material = 'marble'; s.block(a - 0.03, c + 0.03, foot, 0.7, -0.02, 0.36);
    if (detail < 2) for (const u of [1.37, 1.86]) { const p = s.at(q * u, 0, 0.18); turned(kit, p.x, p.z, [[0.17, 0.7], [0.17, 0.78], [0.12, 0.84], [0.105, 3.2], [0.16, 3.34], [0.16, 3.42]], near(detail, 10, 6, 4)); }
    const p = s.at(q * 1.58, 0, 0.17), r = s.at(q * 2.28, 0, -0.42);
    kit.material = 'stone'; kit.box(p.x, p.z, 4.42, 4.84, 0.25, 0.2, [false, true]); if (detail < 2) kit.box(p.x, p.z, 4.8, 4.9, 0.3, 0.24, [true, true]); kit.box(r.x, r.z, 4.42, 4.92, 0.15, 0.15, [false, true]);
    kit.material = 'marble'; person(kit, p.x, p.z, 4.9, 1.02, q * 0.15, q > 0 ? 'still' : 'raised', detail, q); person(kit, r.x, r.z, 4.92, 0.98, q * 0.5, 'still', detail, -q);
    // on the shoulder a river at rest, an arm on a fluted urn; the attic ends plumb (delcampe-2522897312)
    if (detail < 2) { const a = facade(kit, x, z(6.05), 0, 1).at(q * 2.28, 4.6, 0); kit.material = 'stone'; knob(kit, a.x, a.y, a.z, 0.16, 0.19); }
    const lie = facade(kit, x, z(6), 0, 1).at(q * 2.78, 0, 0); kit.material = 'marble'; person(kit, lie.x, lie.z, 4.44, 1.18, 0, 'lying', detail, q);
  }
  // over the arch the arms in a round frame under a crown, a fan of palm leaves and a hanging garland on each side, leaves along the foot; a keystone (delcampe-2522897312)
  if (detail < 2) {
    const f = facade(kit, x, z(attic), 0, 1), k = near(detail, 20, 10, 6), y0 = 5.92, ring = (r: number, d: number) => Array.from({ length: k }, (_, i) => f.at(Math.cos(i / k * 2 * Math.PI) * r, y0 + Math.sin(i / k * 2 * Math.PI) * r, d)), C = f.at(0, y0, 0); kit.material = 'stone'; s.block(-0.09, 0.09, 5.0, 5.42, 0, 0.16);
    for (const [r0, d0, r1, d1] of [[0.37, 0, 0.36, 0.1], [0.36, 0.1, 0.3, 0.1], [0.3, 0.1, 0.28, 0.05]]) { const A = ring(r0, d0), B = ring(r1, d1); A.forEach((a, i) => { const j = (i + 1) % k; kit.quad(a, A[j], B[j], B[i], f.out.clone().multiplyScalar(r0 - r1 + 0.01).add(a.clone().add(A[j]).multiplyScalar(0.5).sub(C).multiplyScalar(d1 > d0 ? 0.3 : d1 < d0 ? -0.05 : 0))); }); }
    kit.material = 'marble'; kit.fan(ring(0.28, 0.05), f.out); kit.material = 'stone'; shield(f, 0, 6.1, 0.3, 0.36, 0.04, 0.12); f.block(-0.15, 0.15, 6.24, 6.3, 0, 0.13); for (const [u, h] of [[-0.14, 0.09], [-0.07, 0.11], [0, 0.13], [0.07, 0.11], [0.14, 0.09]]) { const p = f.at(u, 6.3 + h / 2, 0.08); knob(kit, p.x, p.y, p.z, 0.035, h / 2 + 0.01); }
    /** A leaf lying on the wall, with a rib: from its foot `long` away at the angle `a`. */
    const leaf = (u: number, y: number, a: number, long: number, wide: number, d = 0.07) => { const c = Math.cos(a), t = Math.sin(a), P = (l: number, w: number, e: number) => f.at(u + c * l - t * w, y + t * l + c * w, e), m = P(long * 0.55, 0, d), b = P(0, 0, 0.02), e = P(long, 0, 0.035); for (const w of [-1, 1]) { const g = P(long * 0.55, w * wide, 0); kit.tri(b, g, m, f.out); kit.tri(g, e, m, f.out); } };
    for (const q of [-1, 1]) {
      const turn = (a: number) => q > 0 ? a : Math.PI - a; kit.material = 'stone'; for (let i = 0; i < 8; i++) leaf(q * 0.52, 5.84, turn(-0.35 + i * 0.3), 0.36 + Math.sin(i / 7 * Math.PI) * 0.1, 0.05);
      for (let i = 0; i < 7; i++) { const p = f.at(q * (1 - Math.sin(i / 6 * Math.PI) * 0.03), 6.12 - i * 0.1, 0.03); knob(kit, p.x, p.y, p.z, i % 2 ? 0.05 : 0.062, 0.06); } if (!detail) leaf(q, 5.46, -Math.PI / 2, 0.09, 0.03);
      if (!detail) for (let i = 0; i < 6; i++) leaf(q * (0.14 + i * 0.13), 5.44 + Math.cos(i / 5 * 1.5) * 0.03, turn(i % 2 ? 0.25 : 0.95), 0.2, 0.045, 0.06);
    }
  }
  // the group on the top: laser returns to 9.4 m, the hands at 8.5-8.8, 1.65 m apart
  const c = z(6.05), X = x + 0.05; kit.material = 'stone'; kit.loft([[-1.02, 5.75], [1.02, 5.75], [1.02, 6.4], [-1.02, 6.4]].map(([u, v]) => v3(X + u, 7.1, z(v))), [[-0.9, 5.78], [0.9, 5.78], [0.9, 6.36], [-0.9, 6.36]].map(([u, v]) => v3(X + u, 7.24, z(v))), [false, true]); kit.loft([[-0.62, 5.8], [0.62, 5.8], [0.62, 6.34], [-0.62, 6.34]].map(([u, v]) => v3(X + u, 7.22, z(v))), [[-0.42, 5.84], [0.42, 5.84], [0.42, 6.3], [-0.42, 6.3]].map(([u, v]) => v3(X + u, 7.52, z(v))), [false, true]);
  kit.material = 'marble'; person(kit, X, c, 7.5, 1.85, 0, 'crowning', detail); for (const q of [-1, 1]) person(kit, X + q * 0.56, c + 0.06, 7.24, 1.3, q * 0.35, 'seated', detail, q);
}

/** The wall of diamond stones, after the Casa dos Bicos, from `a` to `b`: studs like a chessboard between two piers with twisted pinnacles; `inner`: the end by the arch. */
function diamonds(kit: MeshKit, detail: Detail, foot: number, a: P2, b: P2, inner: number) {
  const L = (p: P2): P2 => [p[0] - U0, p[1] - V1], { f, half: l } = face(kit, L(a), L(b)), top = 2.98, D = 0.95; // left to right, seen from the court
  kit.material = 'marble'; f.panel(-l, l, foot, top, 0); kit.quad(f.at(-l, foot, -D), f.at(l, foot, -D), f.at(l, top, -D), f.at(-l, top, -D), f.out.clone().negate()); for (const s of [-1, 1]) kit.quad(f.at(s * l, foot, 0), f.at(s * l, foot, -D), f.at(s * l, top, -D), f.at(s * l, top, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  const q = (u: number, d: number, y = top + 0.02) => f.at(u, y, d); kit.material = 'stoneDark'; kit.quad(q(-l, 0, top), q(l, 0, top), q(l, -D, top), q(-l, -D, top), UP); ropes(kit, [q(-l, 0.03), q(l, 0.03)], 0.065, detail); ropes(kit, [q(inner * l, 0.03), q(inner * l, -D)], 0.055, detail); if (detail < 2) { kit.material = 'stone'; f.block(-l, l, top - 0.14, top - 0.09, 0, 0.04); }
  if (detail < 2) { const w0 = l - 0.3, m = Math.round(2 * w0 / 0.48), w = 2 * w0 / m; kit.material = 'marble'; for (let i = 0; i < m; i++) for (let k = 0; k < 5; k++) { if ((i + k) % 2) continue; const u = -w0 + w * (i + 0.5), y = 0.72 + 0.48 * k, r = 0.235, tip = f.at(u, y, 0.2), c = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([p, t]) => f.at(u + p, y + t, 0)); c.forEach((p, e) => kit.tri(p, c[(e + 1) % 4], tip, p.clone().add(c[(e + 1) % 4]).multiplyScalar(0.5).sub(f.at(u, y, -0.05)))); } }
  for (const s of [-1, 1]) { const u = s * (l - 0.13), p = f.at(u, 0, 0.03); pilaster(kit, p.x, p.z, foot, top, 1.38, detail); }
}
/** A slender pier with knots of rope, breaking through the moulding of its wall, on it a twisted pinnacle. */
function pilaster(kit: MeshKit, x: number, z: number, foot: number, top: number, up: number, detail: Detail) {
  kit.material = 'marble'; turned(kit, x, z, [[0.13, foot], [0.13, top + 0.1]], near(detail, 8, 5, 4), Math.PI / 8); kit.material = 'stone';
  if (detail < 2) for (const y of [0.85, 1.7, 2.35]) turned(kit, x, z, [[0.13, y - 0.05], [0.17, y - 0.02], [0.17, y + 0.02], [0.13, y + 0.05]], near(detail, 8, 5, 4), Math.PI / 8, 'open');
  if (detail < 2) turned(kit, x, z, [[0.15, top - 0.06], [0.2, top], [0.2, top + 0.05], [0.15, top + 0.11]], near(detail, 10, 5, 4)); pinnacle(kit, x, z, top + 0.08, up - 0.08, detail);
}

/** The balcony of the tower of Belém: a plain body with the arms of the king, a gallery behind shields on stepped corbels, a battlemented room, a domed turret on each of its corners. */
function belem(kit: MeshKit, detail: Detail, foot: number) {
  const x = BELEM.at[0] - U0, z = BELEM.at[1] - V1, [nx, nz] = BELEM.n, { body, gallery, room } = BELEM, F = square(kit, x, z, nx, nz, body), G = square(kit, x, z, nx, nz, gallery), R = square(kit, x, z, nx, nz, room), corner = (S: Facade[], h: number, y: number) => S.map(f => f.at(-h, y, 0));
  kit.material = 'marble'; skew(kit, x, z, nx, nz, body, foot, 3.62); if (detail < 2) skew(kit, x, z, nx, nz, body + 0.06, foot, 0.36); skew(kit, x, z, nx, nz, gallery, 3.56, 3.8, true, true); skew(kit, x, z, nx, nz, room, 3.78, 4.66);
  kit.material = 'stoneDark'; ropes(kit, corner(G, gallery, 3.68), 0.085, detail, true); ropes(kit, corner(R, room, 4.66), 0.08, detail, true);
  // the parapet of the gallery, thin and seen from both sides; two shields on each side, one across each corner
  for (const f of G) { kit.material = 'stoneDark'; thick(f, -gallery, gallery, 3.78, 4.08, -0.12, 0); kit.material = 'marble'; if (detail < 2) for (const u of [-0.55, 0.55]) plaque(f, u, 3.78, 4.52, 0.58, 0.02, 0.13, detail); }
  // between the turrets of the room a low parapet and three merlons with little pyramids
  for (const f of R) { const w = room - 0.16; kit.material = 'marble'; thick(f, -w, w, 4.62, 4.8, -0.16, 0); if (detail < 2) for (const u of [-0.4, 0, 0.4]) { const p = f.at(u, 0, -0.08); kit.material = 'marble'; kit.box(p.x, p.z, 4.78, 5, 0.075, 0.075, [false, false]); kit.material = 'stoneDark'; turned(kit, p.x, p.z, [[0.145, 5], [0, 5.16]], 4, Math.PI / 2); } }
  for (const [cx, cz] of DIAGONALS) {
    const e = gallery * Math.SQRT2 - 0.12, g = facade(kit, x + cx * e, z + cz * e, cx, cz); kit.material = 'marble'; if (detail < 2) plaque(g, 0, 3.78, 4.52, 0.58, 0, 0.11, detail);
    const r = room * Math.SQRT2 - 0.17, tx = x + cx * r, tz = z + cz * r; kit.material = 'marble'; turned(kit, tx, tz, [[0.25, 4.6], [0.24, 5.44]], near(detail, 14, 7, 4)); kit.material = 'stoneDark'; dome(kit, tx, tz, 5.42, 0.26, 0.42, detail);
    if (detail === 0) { kit.material = 'dark'; const h = facade(kit, tx, tz, cx, cz); h.fill({ u: 0, half: 0.045, y0: 5.14, spring: 5.26, rise: 0.045 }, 0.247, 4); }
  }
  // long brackets, four on a side and one out to each corner: under a flat cap a roll, a hollow and a second roll by the wall (delcampe-2330013693)
  if (detail < 2) { const line: P2[] = detail ? [[0, 2.9], [0.3, 3.1], [0.64, 3.4], [0.64, 3.58]] : [[0, 2.88], [0.09, 2.9], [0.2, 2.96], [0.27, 3.05], [0.28, 3.13], [0.24, 3.17], [0.36, 3.2], [0.48, 3.25], [0.57, 3.32], [0.6, 3.41], [0.57, 3.47], [0.66, 3.48], [0.66, 3.58]];
    const step = (f: Facade, u: number, k: number) => { const w = 0.085, p = (q: P2, e: number) => f.at(u + e * w, q[1], q[0] * k); line.slice(1).forEach((b, i) => { const a = line[i]; kit.quad(p(a, -1), p(a, 1), p(b, 1), p(b, -1), f.out.clone().multiplyScalar(b[1] - a[1] + 0.001).add(v3(0, -(b[0] - a[0]), 0))); for (const e of [-1, 1]) kit.quad(f.at(u + e * w, a[1], 0), p(a, e), p(b, e), f.at(u + e * w, b[1], 0), f.at(e, 0, 0).sub(f.at(0, 0, 0))); }); };
    kit.material = 'marble'; for (const f of F) for (const u of [-0.84, -0.29, 0.29, 0.84]) step(f, u, 1); for (const [cx, cz] of DIAGONALS) step(facade(kit, x + cx * body * Math.SQRT2, z + cz * body * Math.SQRT2, cx, cz), 0, 1.4); }
  if (detail < 2) { // the arms under a crown and the two spheres, to the court (gaps2-70)
    const f = F[0], along = f.at(1, 0, 0).sub(f.at(0, 0, 0)); kit.material = 'stone'; const P = [[-0.39, 2.18], [-0.39, 1.44], [-0.34, 1.3], [0, 1.17], [0.34, 1.3], [0.39, 1.44], [0.39, 2.18]]; kit.fan(P.map(([u, y]) => f.at(u, y, 0.09)), f.out); P.forEach(([u, y], i) => { const [a, b] = P[(i + 1) % 7]; kit.quad(f.at(u, y, 0), f.at(a, b, 0), f.at(a, b, 0.09), f.at(u, y, 0.09), v3(0, (y + b) / 2 - 1.75, 0).addScaledVector(along, (u + a) / 2 * 1.6)); });
    f.block(-0.47, 0.47, 2.24, 2.33, 0, 0.13); f.block(-0.43, 0.43, 2.33, 2.5, 0, 0.1); for (let i = 0; i < 5; i++) { const p = f.at(-0.44 + i * 0.22, 2.6, 0.06); knob(kit, p.x, p.y, p.z, 0.085, 0.12); }
    if (!detail) { kit.material = 'marble'; for (const [u, y] of [[0, 1.98], [-0.2, 1.8], [0, 1.8], [0.2, 1.8], [0, 1.6]]) f.block(u - 0.06, u + 0.06, y - 0.07, y + 0.07, 0.09, 0.115); kit.material = 'stone'; }
    for (const q of [-1, 1]) { const p = f.at(q * 0.7, 1.76, 0.04); armillary(kit, p.x, p.y, p.z, 0.2, detail); turned(kit, p.x, p.z, [[0.03, 1.3], [0.08, 1.36], [0.07, 1.44], [0.1, 1.5]], near(detail, 8, 5, 4)); }
  }
}

/** The western pavilion, white stone on a spreading foot: a deep window between twisted columns to the south-west; over the rope moulding posts with spheres, leafy crosses, a tall pinnacle on each corner. */
function jeronimos(kit: MeshKit, detail: Detail, foot: number) {
  const x = WEST.at[0] - U0, z = WEST.at[1] - V1, [nx, nz] = WEST.n, h = WEST.half, F = square(kit, x, z, nx, nz, h), [f] = F, at = (S: Facade[], half: number, y: number, d = 0) => S.map(g => g.at(-half - d, y, d));
  const mouth = { u: 0, half: 0.4, y0: 0.88, spring: 2.78, rise: 0.4 }, n = near(detail, 14, 6, 4), up = v3(0, 1, 0);
  kit.material = 'marble'; f.wall(-h, h, 0.45, 4.12, [mouth], n); for (const g of F.slice(1)) g.panel(-h, h, 0.45, 4.12, 0);
  { // the window is set 0.3 m deep: splayed sides with a row of balls, a steep hood of stone for a sill
    const ring = (o: typeof mouth, d: number) => [f.at(o.u + o.half, o.y0, d), ...Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return f.at(o.u + Math.cos(a) * o.half, o.spring + Math.sin(a) * o.rise, d); }), f.at(o.u - o.half, o.y0, d)], A = ring(mouth, 0), B = ring({ u: 0, half: 0.19, y0: 1.13, spring: 2.8, rise: 0.19 }, -0.3), mid = f.at(0, 2.2, -0.15);
    kit.material = 'marble'; for (let i = 0; i + 1 < A.length; i++) kit.quad(A[i], A[i + 1], B[i + 1], B[i], mid.clone().sub(A[i].clone().add(B[i + 1]).multiplyScalar(0.5)).setY(i > 1 && i < A.length - 2 ? -1 : 0)); kit.material = 'stoneDark'; const e = A.length - 1; kit.quad(A[0], A[e], B[e], B[0], up); kit.material = 'glass'; kit.fan(B, f.out);
    if (!detail) { kit.material = 'marble'; for (const q of [-1, 1]) for (let i = 0; i < 9; i++) { const b = f.at(q * 0.3, 1.2 + i * 0.2, -0.14); knob(kit, b.x, b.y, b.z, 0.032); } kit.material = 'iron'; for (let i = 1; i < 9; i++) kit.beam(f.at(-0.19, 1.13 + i * 0.2, -0.29), f.at(0.19, 1.13 + i * 0.2, -0.29), 0.012, 0.012, UP); kit.beam(f.at(0, 1.13, -0.29), f.at(0, 2.98, -0.29), 0.012, 0.012, f.out); }
  }
  kit.material = 'stoneDark'; { const a = at(F, h, 0.47), b = at(F, h, foot, 0.6); a.forEach((p, i) => { const j = (i + 1) % 4; kit.quad(b[i], b[j], a[j], p, F[i].out.clone().add(v3(0, 0.5, 0))); }); } ropes(kit, at(F, h, 0.5, 0.03), 0.075, detail, true); ropes(kit, at(F, h, 4.13, 0.05), 0.085, detail, true);
  kit.material = 'marble'; skew(kit, x, z, nx, nz, h + 0.03, 4.08, 4.22);
  if (detail === 0) for (const g of F) { kit.material = 'stone'; g.block(-h, h, 3.9, 3.95, 0, 0.05); for (let i = 0; i < 9; i++) { const p = g.at(-0.74 + i * 0.185, 4.0, 0.03); knob(kit, p.x, p.y, p.z, 0.036); } }
  if (detail < 2) for (const g of F) { // in the middle a round post with a sphere under a crown of leaves, a flowering cross on each side of it
    const p = g.at(0, 0, -0.06); kit.material = 'marble'; turned(kit, p.x, p.z, [[0.09, 4.2], [0.08, 4.9]], near(detail, 10, 5, 4)); kit.material = 'stoneDark'; turned(kit, p.x, p.z, [[0.08, 4.88], [0.15, 4.95], [0.15, 5], [0.08, 5.03]], near(detail, 10, 5, 4)); armillary(kit, p.x, 5.18, p.z, 0.145, detail); turned(kit, p.x, p.z, [[0.05, 5.3], [0.06, 5.36], [0.15, 5.44], [0.1, 5.47], [0.05, 5.56], [0, 5.6]], near(detail, 6, 5, 4));
    for (const q of [-1, 1]) { const c = (u: number, y: number) => g.at(q * 0.44 + u, y, -0.06); kit.material = 'stone'; kit.beam(c(-0.17, 4.18), c(0, 4.42), 0.045, 0.05, g.out); kit.beam(c(0.17, 4.18), c(0, 4.42), 0.045, 0.05, g.out); kit.beam(c(0, 4.2), c(0, 4.7), 0.07, 0.06, g.out); kit.beam(c(-0.13, 4.46), c(0.13, 4.46), 0.06, 0.05, g.out); kit.material = 'stoneDark'; if (!detail) for (const [u, y, r] of [[0, 4.72, 0.07], [-0.08, 4.66, 0.05], [0.08, 4.66, 0.05], [-0.16, 4.47, 0.065], [0.16, 4.47, 0.065], [-0.15, 4.33, 0.045], [0.15, 4.33, 0.045]]) { const b = c(u, y); bud(kit, b.x, b.y, b.z, r * 0.85); } }
  }
  F.forEach((g, i) => { // the corners: a basket of stone leaves, on it a round pier with a saint in a niche, tiers of leaves over him
    const w = F[(i + 3) % 4].out.clone().add(g.out).normalize(), p = v3(x, 0, z).addScaledVector(w, h * Math.SQRT2 + 0.03), k = near(detail, 12, 6, 4); kit.material = 'stone'; turned(kit, p.x, p.z, [[0.05, 3.44], [0.12, 3.52], [0.12, 3.6], [0.15, 3.64], [0.14, 3.68], [0.24, 3.78], [0.25, 3.88], [0.2, 3.98], [0.22, 4.06]], k);
    if (!detail) for (let j = 0; j < 9; j++) for (const [r, y, b] of [[0.235, 3.84, 0.06], [0.2, 3.98, 0.045], [0.13, 3.58, 0.035]] as const) { const a = (j + (y > 3.9 ? 0.5 : 0)) / 9 * Math.PI * 2; bud(kit, p.x + Math.cos(a) * r, y, p.z + Math.sin(a) * r, b, b * 1.2); }
    kit.material = 'stoneDark'; if (detail < 2) turned(kit, p.x, p.z, [[0.22, 4.04], [0.29, 4.1], [0.29, 4.16], [0.24, 4.2]], k); leafed(kit, p.x, p.z, 4.18, 2.05, w.x, w.z, true, detail); });
  if (detail < 2) { // the frame: a rope of stone round the arch, columns twisted like ropes with four knots, tufts of leaves, a beaded ledge
    kit.material = 'marble'; f.surround(mouth, 0.05, 0.05, n, false);
    for (const q of [-1, 1]) { const p = f.at(q * 0.53, 0, 0.09); cable(kit, p.x, p.z, 0.86, 3.42, 0.098, 0.09, q * 2.6, detail); kit.material = 'stone'; for (const y of [1.48, 2.11, 2.76, 3.1]) turned(kit, p.x, p.z, [[0.085, y - 0.045], [0.125, y - 0.015], [0.125, y + 0.015], [0.085, y + 0.045]], near(detail, 9, 5, 4), 0, 'open'); bud(kit, p.x, 3.48, p.z, 0.1); turned(kit, p.x, p.z, [[0.03, 0.56], [0.1, 0.62], [0.12, 0.7], [0.14, 0.76], [0.14, 0.86]], near(detail, 9, 5, 4)); kit.material = 'marble'; }
    kit.material = 'stoneDark'; ropes(kit, [f.at(-0.44, 0.83, 0.05), f.at(0.44, 0.83, 0.05)], 0.05, detail); if (!detail) { kit.material = 'stone'; for (let i = 0; i < 11; i++) { const p = f.at(-0.4 + i * 0.08, 0.73, 0.03); knob(kit, p.x, p.y, p.z, 0.032); } }
    kit.material = 'stoneDark'; const p = f.at(0, 0, 0.06); turned(kit, p.x, p.z, [[0.03, 3.2], [0.035, 3.52], [0.07, 3.6], [0.15, 3.74], [0.11, 3.8], [0.14, 3.88], [0, 3.98]], near(detail, 8, 5, 4)); if (!detail) { for (const [u, y] of [[0, 3.96], [-0.13, 3.78], [0.13, 3.78], [-0.07, 3.88], [0.07, 3.88]]) { const b = f.at(u, y, 0.1); bud(kit, b.x, b.y, b.z, 0.055); } for (const q of [-1, 1]) for (const [u, y] of [[0.14, 3.37], [0.35, 3.13]]) for (const [a, b, r] of [[0, 0.05, 0.085], [-0.06, -0.02, 0.06], [0.06, -0.02, 0.06]]) { const t = f.at(q * u + a, y + b, 0.08); bud(kit, t.x, t.y, t.z, r * 0.85); } }
  }
}

/** The low wall before all this: a rope moulding, shields over it, a sentry box at every turn; between it and the two corner buildings a moat behind a kerb. */
function rampart(kit: MeshKit, detail: Detail, foot: number) {
  const p = (q: number, u: number, v: number): P2 => [AXIS + q * u - U0, v - V1], y = 0.47;
  for (const q of [-1, 1]) {
    const S1 = p(q, 6.22, 11.2), S2 = p(q, 2.1, 10.63), gate = p(q, 1.75, 7.8), S3 = p(q, 11.05, 5.7), C = q < 0 ? WEST.at : BELEM.at, O: P2 = [C[0] - U0, C[1] - V1], inner: P2 = [O[0], O[1] + 1.35], outer: P2 = [O[0] + q * 1.35, O[1]], end = p(q, q < 0 ? 10.8 : 8.3, q < 0 ? 4.6 : 3.9);
    for (const [a, b, m] of [[gate, S2, 2], [S2, S1, 4], [S1, inner, 2], [outer, S3, 2], [S3, end, 2]] as const) {
      const [s, t] = q < 0 ? [b, a] : [a, b], { f, half: l } = face(kit, s, t); // the shields look away from the buildings, by the moat over the water
      kit.material = 'marble'; thick(f, -l, l, foot, y, -0.28, 0); kit.material = 'stone'; if (detail < 2) f.block(-l, l, y - 0.16, y - 0.12, 0, 0.03); kit.material = 'stoneDark'; ropes(kit, [f.at(-l, y + 0.02, 0.01), f.at(l, y + 0.02, 0.01)], 0.075, detail); kit.quad(f.at(-l, y, 0), f.at(l, y, 0), f.at(l, y, -0.28), f.at(-l, y, -0.28), UP); thick(f, -l, l, y, 0.92, -0.22, -0.06);
      if (detail < 2) { kit.material = 'marble'; const free = 2 * l - 0.8; for (let i = 0; i < m; i++) plaque(f, -free / 2 + free * (i + 0.5) / m, 0.62, 1.34, 0.58, -0.05, 0.08, detail); }
    }
    for (const [P, nx, nz] of [[S1, q * 0.7, 0.71], [S2, -q * 0.7, 0.71], [S3, q * 0.94, -0.34]] as const) sentry(kit, P[0], P[1], nx, nz, detail, foot, y);
    // the moat, blue on the air photograph of 2025; its kerb and posts before the pavilion on commons-209
    const m = near(detail, 12, 8, 5), a0 = Math.atan2(S1[1] - O[1], S1[0] - O[0]), a1 = Math.atan2(S3[1] - O[1], S3[0] - O[0]), turn = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), r0 = Math.hypot(S1[0] - O[0], S1[1] - O[1]), r1 = Math.hypot(S3[0] - O[0], S3[1] - O[1]);
    const ring = Array.from({ length: m + 1 }, (_, i): P2 => { const t = i / m, a = a0 + turn * t, r = r0 + (r1 - r0) * t; return [O[0] + Math.cos(a) * r, O[1] + Math.sin(a) * r]; });
    kit.material = 'water'; sheet(kit, [...ring, outer, [O[0] + q * 0.7, O[1] + 0.7], inner], -0.2);
    ring.slice(1).forEach((b, i) => { const a = ring[i], [s, t] = turn > 0 ? [b, a] : [a, b], { f, half: l } = face(kit, s, t); kit.material = 'stoneOld'; thick(f, -l - 0.03, l + 0.03, foot, 0, -0.26, 0); if (detail < 2 && i % 3 === 1) { // a post with a sloping back
      kit.material = 'stoneDark'; const e = (u: number) => [[0.1, foot], [0.1, 0.02], [-0.06, 0.22], [-0.24, 0.22], [-0.4, 0.02], [-0.4, foot]].map(([d, h]) => f.at(u, h, d)); kit.loft(e(-0.24), e(0.24), [true, true]); } });
  }
}

/** The end of the western range to the ponds: a broad opening under the eaves, a skirt of tiles below it, a roof hipped to the north. */
function loggia(kit: MeshKit, detail: Detail, [x0, z0, x1, z1]: Box) {
  const e = 0.16, y = 6.6, top = 7.45, mx = (x0 + x1) / 2, run = 1.5, A = v3(x0 - e, y, z0 - e), B = v3(x1 + e, y, z0 - e), C = v3(x1 + e, y, z1), D = v3(x0 - e, y, z1), P = v3(mx, top, z0 + run), Q = v3(mx, top, z1), f = facade(kit, mx, z0, 0, -1), l = (x1 - x0) / 2;
  kit.material = 'tileOld'; kit.tri(A, B, P, v3(0, 0.6, -1)); kit.quad(B, C, Q, P, v3(1, 1.5, 0)); kit.quad(D, A, P, Q, v3(-1, 1.5, 0)); kit.material = 'white'; kit.tri(C, D, Q, v3(0, 0, 1)); kit.quad(A, B, C, D, DOWN); if (detail === 2) return;
  kit.material = 'dark'; f.panel(-l + 0.14, l - 0.14, 5.96, 6.48, 0.012); kit.material = 'timber'; for (const u of [-l + 0.14, -l / 3, l / 3, l - 0.14]) f.block(u - 0.03, u + 0.03, 5.96, 6.48, 0, 0.05);
  kit.material = 'tileOld'; kit.quad(f.at(-l, 5.7, 0.34), f.at(l, 5.7, 0.34), f.at(l, 5.95, 0), f.at(-l, 5.95, 0), v3(0, 1, -0.7)); kit.material = 'white'; kit.quad(f.at(-l, 5.69, 0), f.at(l, 5.69, 0), f.at(l, 5.69, 0.34), f.at(-l, 5.69, 0.34), DOWN); for (const s of [-1, 1]) kit.tri(f.at(s * l, 5.7, 0), f.at(s * l, 5.7, 0.34), f.at(s * l, 5.95, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
}

/** A steep roof of eight sides in light and dark zigzag tiles over an open belfry (gaps2-70). */
function zigzag(kit: MeshKit, detail: Detail, x: number, z: number, y0: number, y1: number, r: number) {
  const n = detail === 2 ? 4 : 8, p = (k: number) => v3(x + Math.cos((k + 0.5) / n * Math.PI * 2) * r, y0, z + Math.sin((k + 0.5) / n * Math.PI * 2) * r), top = v3(x, y1, z), bands = 13, amp = 0.09;
  if (detail === 2) { kit.material = 'stone'; for (let k = 0; k < n; k++) kit.tri(p(k), p(k + 1), top, p(k).add(p(k + 1)).multiplyScalar(0.5).sub(v3(x, y0, z))); return; }
  for (let k = 0; k < n; k++) {
    const a = p(k), b = p(k + 1), mid = a.clone().add(b).multiplyScalar(0.5), out = mid.clone().sub(v3(x, y0, z)).add(v3(0, 0.3, 0)), P = (e: number, t: number) => { const q = Math.min(1, Math.max(0, t)); return (e < 0 ? a : e > 0 ? b : mid).clone().lerp(top, q); };
    for (let i = -1; i < bands; i++) { const t = i / bands, w = 1 / bands; kit.material = i % 2 ? 'marble' : 'slate'; for (const e of [-1, 1]) if (t + w + amp > 0 && t < 1) kit.quad(P(e, t), P(0, t + amp), P(0, t + amp + w), P(e, t + w), out); }
  }
}

/** The low walls with the same rope moulding that tie both corner buildings to what stands behind them. */
function returns(kit: MeshKit, detail: Detail, foot: number) {
  for (const [a, b, post] of [[[-8.5, 4.7], [-8.5, 6.3], 0.3], [[8.12, 6.3], [8.12, 4.1], 0.1], [[-6.45, 7.8], [-6.05, 8.6], null], [[5.85, 8.6], [6.25, 7.8], null]] as [P2, P2, number | null][]) {
    const { f, half: l } = face(kit, [a[0] - U0, a[1] - V1], [b[0] - U0, b[1] - V1]); kit.material = 'marble'; thick(f, -l, l, foot, 3.04, -0.26, 0); kit.material = 'stoneDark'; ropes(kit, [f.at(-l, 3.04, 0.02), f.at(l, 3.04, 0.02)], 0.07, detail); if (post !== null) { const p = f.at(post, 0, 0.03); pilaster(kit, p.x, p.z, foot, 3.04, 1.4, detail); }
  }
}

export const pequenitosEstremadura: Builder = (kit, it, ground, detail) => {
  const foot = footOf(ground, [-it.size[0] / 2, -it.size[1], it.size[0] / 2, 0]), g = group(kit, detail, foot, U0, V1), low = slit(0.5, 1.15, 0.32), high = slit(3, 0.95), mid = (i: number, n: number) => i === (n - 1) / 2;
  const side = (row: Row) => Object.fromEntries(['s', 'e', 'n', 'w'].map(q => [q, [{ ...row, only: mid }]])), LOOP = side(window(5.37, 0.93, 0.05, { frame: 0, back: 'dark' })), BELLS = side(window(5.85, 1.05, 0.3, { rise: 0.3, frame: 0.07, back: 'dark' }));
  /** The crest of a tower: small stones close together, as many on its sides. */
  const crown = (box: Box, y: number, h: number, n: number, m: number) => { kit.material = 'stoneOld'; for (const { f, half, side } of sides(box)) crest(f, side ? -half + 0.45 : -half, side ? half - 0.45 : half, y, h, side ? m - 2 : n, 0.24, detail); };
  const sides = (box: Box) => { const [x0, z0, x1, z1] = g.to(box); return ([[(x0 + x1) / 2, z1, 0, 1, x1 - x0, false], [x1, (z0 + z1) / 2, 1, 0, z1 - z0, true], [(x0 + x1) / 2, z0, 0, -1, x1 - x0, false], [x0, (z0 + z1) / 2, -1, 0, z1 - z0, true]] as const).map(([x, z, nx, nz, l, side]) => ({ f: facade(kit, x, z, nx, nz), half: l / 2, side })); };
  // a pier with a pyramid on a plinth at the west end
  g.block([-14.5, -5.6, -10.6, -0.9], 2, STONE); g.block([-13.7, -5.9, -11.9, -4.1], 5.9, STONE, { n: [slit(2.6, 1.5, 0.36)], w: [slit(2.6, 1.5, 0.36)] }); g.merlons([-13.7, -5.9, -11.9, -4.1], 5.9, 0.4); g.spire(-12.8, -5, 0.6, 5.9, 2.1, 'stone');
  g.block([-12.7, -3.5, -11, -1.8], 5.6, STONE); g.merlons([-12.7, -3.5, -11, -1.8], 5.6, 0.4); g.spire(-11.85, -2.65, 0.5, 5.6, 2.4, 'stone');
  pondFront(kit, detail, foot, g, U0, V1);
  // two round towers, level at the top, and the wall between them (gaps2-70; laser 7.0 to 7.2 m)
  g.block([7.5, -4.3, 8.9, -3.6], 6.1, STONE); g.merlons([7.5, -4.3, 8.9, -3.6], 6.1, 0.35, 'ns');
  for (const [u, v] of [[9.25, -4.3], [7.25, -3.4]]) { g.round(u, v, [[0.66, foot], [0.66, 7.15]], 'stoneOld', near(detail, 18, 10, 6)); if (detail < 2) { kit.material = 'dark'; const f = facade(kit, u - U0, v - V1, 0.25, 0.968); f.panel(-0.045, 0.045, 4.9, 5.8, 0.662); } }
  // the western range: a small tiled roof along the yard, a flat one, the high roof
  g.block([-10.9, -2.7, -6, 4.7], 5.75, WHITE, { w: [low, high] }, 'gravel'); g.tiled([-10.9, -2.7, -8.3, 4.7], 5.75, 6.5, 'z', WHITE, 0); { const f = facade(kit, -8.45 - U0, -2.7 - V1, 0, -1); kit.material = 'tileOld'; f.block(-2.43, 2.45, 5.66, 5.74, 0, 0.1); }
  { const [x0, , x1, z1] = g.to([-10.9, -2.7, -6, 4.7]), f = facade(kit, (x0 + x1) / 2, z1, 0, 1), l = (x1 - x0) / 2; kit.material = 'marble'; f.block(-l, l, 5.3, 5.42, 0, 0.12); f.block(-l, l, 5.42, 5.76, 0, 0.05); kit.material = 'stoneDark'; f.block(-l, l, foot, 2.4, 0, 0.04); }
  g.block([-6, -2.7, -3.1, 5], 6.3, STONE, { e: [low, high], w: [slit(5.9, 0.2, 0.1, { minor: true })] }, null); g.block([-6.02, -2.72, -3.08, 2.78], 6.62, WHITE, {}, null, 2, 4.2); loggia(kit, detail, g.to([-6.02, -2.72, -3.08, 2.78]));
  g.block([-3.6, 2.9, -3.1, 5], 6.31, STONE, {}, 'stoneOld', 2, 5.7); g.block([-6, 2.8, -3.55, 5.02], 7.98, STONE, LOOP, 'stoneOld', 2, 5.4); crown([-6, 2.8, -3.55, 5.02], 7.98, 0.36, 4, 5);
  // the eastern range; its tower has clasping buttresses and arched bell windows
  g.block([2.4, -3.3, 5.8, 4.6], 5.75, WHITE, { w: [2.34, 3.18, 3.98].map(y => window(y, 0.47, 0.15, { frame: 0.05, bars: [2, 3] })) }, null, 1.25); g.tiled([2.4, -3.3, 5.8, 3], 5.75, 7.45, 'z', WHITE, 0.2); { const [x0, z0, , z1] = g.to([2.4, -3.3, 5.8, 2.9]), f = facade(kit, x0, (z0 + z1) / 2, -1, 0), l = (z1 - z0) / 2; kit.material = 'stone'; f.block(-l, l, 4.9, 4.97, 0, 0.1); f.block(-l, l, 4.97, 5.06, 0, 0.16); } g.block([2.38, 2.9, 3.4, 4.63], 6.21, STONE, {}, 'stoneOld', 2);
  g.block([3.3, 2.8, 5.75, 4.65], 7.7, STONE, { ...BELLS, s: [] }, 'stoneOld', 2); crown([3.3, 2.8, 5.75, 4.65], 7.7, 0.36, 6, 5);
  { // the bell window to the court with shafts on both sides, under it a round clock without figures; the nave beside the tower has a pointed window and two loopholes (delcampe-2522897312)
    const n = near(detail, 14, 7, 4), f = facade(kit, 4.84 - U0, 4.65 - V1, 0, 1), o = { u: 0, half: 0.32, y0: 5.62, spring: 6.52, rise: 0.32 }; kit.material = 'stone'; f.surround(o, 0.11, 0.06, n); f.block(-0.46, 0.46, 5.5, 5.61, 0, 0.11); kit.material = 'dark'; f.fill(o, 0.012, n);
    if (!detail) { kit.material = 'stone'; for (const q of [-1, 1]) { for (const u of [0.28, 0.2]) { const p = f.at(q * u, 0, 0.02); turned(kit, p.x, p.z, [[0.036, 5.61], [0.03, 5.7], [0.03, 6.42], [0.045, 6.5]], 6); } f.block(q * 0.3 - 0.14, q * 0.3 + 0.14, 6.49, 6.55, 0, 0.09); } }
    const r = (k: number, d: number) => Array.from({ length: 2 * n }, (_, i) => f.at(-0.05 + Math.cos(i / n * Math.PI) * k, 4.81 + Math.sin(i / n * Math.PI) * k, d)), A = r(0.34, 0), B = r(0.33, 0.035), C = f.at(-0.05, 4.81, 0); kit.material = 'marble'; kit.fan(B, f.out); A.forEach((p, i) => { const j = (i + 1) % A.length; kit.quad(p, A[j], B[j], B[i], p.clone().add(A[j]).multiplyScalar(0.5).sub(C)); });
    if (detail < 2) { kit.material = 'iron'; for (const [u, y, w] of [[0.16, -0.1, 0.03], [-0.13, 0.08, 0.045]]) kit.beam(f.at(-0.05, 4.81, 0.045), f.at(-0.05 + u, 4.81 + y, 0.045), w, 0.015, f.out); }
    const w = facade(kit, 6.47 - U0, 4.4 - V1, 0, 1); pointed(w, 0, 0.3, 2.3, 3.85, 0.72, 0.08, detail); kit.material = 'dark'; for (const u of [0, 0.64]) w.panel(u - 0.06, u + 0.06, 5.55, 5.93, 0.012); }
  if (detail < 2) for (const [a, b, c, d] of [[3.2, 4.4, 3.6, 4.8], [5.2, 4.4, 5.55, 4.8], [5.5, 4.05, 5.9, 4.4], [5.5, 2.9, 5.9, 3.25]] as Box[]) g.block([a, b, c, d], 7.7, STONE, {}, 'stoneOld', 2, foot);
  g.block([5.8, -3.3, 8.2, 4.4], 5.95, WHITE, { e: [], s: [] }, 'gravel'); { const [, z0, x1, z1] = g.to([5.8, -3.3, 8.2, 4.4]); kit.material = 'stoneOld'; crest(facade(kit, x1, (z0 + z1) / 2, 1, 0), (z0 - z1) / 2, (z1 - z0) / 2, 5.95, 0.3, 17, 0.25, detail); }
  { // its east wall: a round window in three rings over a pointed doorway of drawn-in arches (gaps2-70)
    const f = facade(kit, 8.2 - U0, 1.5 - V1, 1, 0), n = near(detail, 24, 12, 8), y = 3.8, ring = (r: number, d: number) => Array.from({ length: n }, (_, i) => f.at(Math.cos(i / n * 2 * Math.PI) * r, y + Math.sin(i / n * 2 * Math.PI) * r, d));
    const cone = (r0: number, d0: number, r1: number, d1: number, m: string) => { kit.material = m; const a = ring(r0, d0), b = ring(r1, d1); a.forEach((p, i) => { const j = (i + 1) % n; kit.quad(p, a[j], b[j], b[i], f.out.clone().multiplyScalar(0.4 + Math.abs(r0 - r1)).addScaledVector(p.clone().sub(f.at(0, y, d0)), r0 < r1 ? 1 : d1 > d0 ? 0.5 : -0.5)); }); };
    cone(1.12, 0, 1.1, 0.12, 'stone'); cone(1.1, 0.12, 0.98, 0.12, 'marble'); cone(0.98, 0.12, 0.92, 0.04, 'stone'); cone(0.92, 0.04, 0.8, 0.07, 'marble'); kit.material = 'glass'; kit.fan(ring(0.8, 0.02), f.out);
    if (detail < 2) { kit.material = 'marble'; const m = detail ? 6 : 12; for (let i = 0; i < m; i++) { const a = i / m * 2 * Math.PI, q = (r: number, t: number) => f.at(Math.cos(t) * r, y + Math.sin(t) * r, 0.06); kit.beam(q(0.2, a), q(0.82, a), 0.045, 0.045, f.out); if (!detail) { const b = a + Math.PI / m; kit.beam(q(0.62, a), q(0.76, b), 0.035, 0.035, f.out); kit.beam(q(0.62, a + 2 * Math.PI / m), q(0.76, b), 0.035, 0.035, f.out); } } cone(0.24, 0.05, 0.14, 0.1, 'marble'); }
    const door = facade(kit, 8.2 - U0, 1.4 - V1, 1, 0); for (const [h, d, m] of [[0.88, 0.05, 'stone'], [0.74, 0.08, 'marble'], [0.6, 0.11, 'stone'], [0.46, 0.13, 'glass']] as const) { kit.material = m; door.fill({ u: 0, half: h, y0: 0.2, spring: 1.1, rise: h * 1.36 }, d, near(detail, 10, 6, 4)); if (m !== 'glass' && detail === 0) door.surround({ u: 0, half: h - 0.07, y0: 0.2, spring: 1.1, rise: (h - 0.07) * 1.36 }, 0.05, d + 0.03, 10); }
  }
  jeronimos(kit, detail, foot); arch(kit, detail, foot); belem(kit, detail, foot); diamonds(kit, detail, foot, [-6.1, 8.6], [-1.85, 7.8], 1); diamonds(kit, detail, foot, [1.65, 7.8], [5.9, 8.6], -1); returns(kit, detail, foot); rampart(kit, detail, foot);
  // the wall with three pointed openings and the belfry with a zigzag roof behind it (gaps2-70)
  { const [x0, z0, x1, z1] = g.to([8.2, -5.5, 13.5, -2]), f = facade(kit, (x0 + x1) / 2, z1, 0, 1), l = (x1 - x0) / 2, arches = [9.3, 10.04, 10.86].map(u => ({ u: u - U0 - (x0 + x1) / 2, half: 0.3, y0: 0.15, spring: 1.15, rise: 0.46 }));
    kit.material = 'stoneOld'; f.wall(-l, l, foot, 2.9, arches, near(detail, 12, 6, 4), { depth: 0.4, reveal: 'stone', back: 'dark' }); kit.material = 'stoneOld'; facade(kit, x1, (z0 + z1) / 2, 1, 0).panel((z0 - z1) / 2, (z1 - z0) / 2, foot, 2.9, 0); facade(kit, (x0 + x1) / 2, z0, 0, -1).panel(-l, l, foot, 2.9, 0); g.deck([x0, z0, x1, z1], 2.9);
    kit.material = 'stoneDark'; ropes(kit, [f.at(-l, 2.86, 0.02), f.at(l, 2.86, 0.02)], 0.06, detail); if (detail < 2) { kit.material = 'marble'; for (const a of arches) f.surround(a, 0.07, 0.04, 10, false); for (const u of [8.9, 9.67, 10.45, 11.26]) { const p = f.at(u - U0 - (x0 + x1) / 2, 0, 0.02); turned(kit, p.x, p.z, [[0.1, 0.15], [0.055, 0.24], [0.055, 1.02], [0.11, 1.12], [0.11, 1.18]], near(detail, 8, 5, 4)); } kit.material = 'stoneOld'; for (let i = 0; i < 5; i++) thick(f, -l + 0.35 + i * 1.05, -l + 0.95 + i * 1.05, 2.88, 3.28, -0.3, 0); }
    g.block([10.75, -2.75, 11.5, -2.3], 4.05, STONE, { s: [window(3.1, 0.62, 0.2, { rise: 0.2, frame: 0.05, back: 'dark', only: mid })] }, 'stoneOld', 2, 2.9); g.merlons([10.75, -2.75, 11.5, -2.3], 4.05, 0.4, 'ns');
    const [cx, cz] = [12.25 - U0, -2.6 - V1], h = 0.46; kit.material = 'stoneOld'; for (const a of [-1, 1]) for (const b of [-1, 1]) kit.box(cx + a * (h - 0.09), cz + b * (h - 0.09), 2.9, 3.85, 0.09, 0.09, [false, false]); for (const q of square(kit, cx, cz, 0, 1, h)) { q.wall(-h + 0.18, h - 0.18, 3.35, 3.85, [{ u: 0, half: h - 0.19, y0: 3.35, spring: 3.4, rise: h - 0.19 }], near(detail, 8, 4, 3), { depth: 0.14, reveal: 'stoneOld' }); kit.material = 'stoneOld'; }
    skew(kit, cx, cz, 0, 1, h + 0.06, 3.85, 4, true, true); zigzag(kit, detail, cx, cz, 4, 7.02, 0.62); if (detail < 2) { kit.material = 'stoneDark'; kit.beam(v3(cx, 6.95, cz), v3(cx, 7.45, cz), 0.05, 0.05, v3(0, 0, 1), [false, true]); kit.beam(v3(cx - 0.13, 7.26, cz), v3(cx + 0.13, 7.26, cz), 0.05, 0.05, v3(0, 0, 1), [true, true]); } }
  // the tower with four small turrets at the end of the wall to the east
  g.block([15.2, -7.3, 17.2, -4.4], 5.7, STONE, { n: [slit(2.4, 1)] });
  for (const u of [15.45, 16.95]) for (const v of [-7.05, -4.65]) g.round(u, v, [[0.3, 4.6], [0.38, 4.9], [0.38, 5.6], [0, 6.3]], 'stone', [10, 6, 4][detail]);
};
