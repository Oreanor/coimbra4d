import { boxFaces, facade, v3, type Detail, type Facade } from './modernParts.ts';
import type { East } from './pequenitosEast.ts';
import { ALGARVE, HOUSE, PORCH } from './pequenitosEastPlan.ts';
import { DOWN, face, thick, tube, turned, UP } from './pequenitosParts.ts';
import { ASHLAR, knotted, strand } from './pequenitosPatioParts.ts';

/*
 * Alentejo in the east row of the park (pequenitosEast.ts): a white house between three tall round towers with conical caps, a low porch set askew on its corner, a doorway of knotted stone trunks, and the keep of Beja
 * behind; the low terraces of Algarve to the south of it. Seen from the west on a photograph of 2020, from the north on the postcard delcampe-556636982; the plan is that of the laser survey of 2024. Guessed: the
 * sides of the keep to the east and the south. Algarve stands under trees on every view: only its first arch is drawn after a photograph.
 */
const TAU = Math.PI * 2, WHITE = 'white', WARM = 'stone', KEEP = 'stoneBuff';
type P2 = readonly [number, number];

/** A tall tower: a stone ring, a crown of small blocks that lean outwards, a cone, a stone bud. */
function tower(s: East, [u, v]: P2) {
  const { kit, detail, foot, X, Z, n } = s, x = X(u), z = Z(v), m = n(24, 12, 7); kit.material = WHITE;
  if (detail === 2) { turned(kit, x, z, [[0.5, foot], [0.48, 5.9], [0.54, 6.1], [0.5, 6.6], [0.36, 6.65], [0.06, 8.2], [0, 8.56]], m); return; }
  turned(kit, x, z, [[0.5, 0.26], [0.475, 5.92]], m, 0, 'open'); kit.material = 'limeBlush'; turned(kit, x, z, [[0.55, foot], [0.545, 0.24], [0.5, 0.28]], m, 0, 'open');
  kit.material = ASHLAR; turned(kit, x, z, [[0.475, 5.9], [0.55, 5.94], [0.56, 6.01], [0.5, 6.05], [0.45, 6.07], [0.45, 6.5], [0.34, 6.52]], m, 0, 'open');
  const k = detail ? 6 : 10; for (let i = 0; i < k; i++) { const a = (i + 0.5) / k * TAU, f = facade(kit, x, z, Math.cos(a), Math.sin(a)), w = 0.105, R = (q: number, y: number, d0: number, d1: number) => [f.at(-q, y, d1), f.at(q, y, d1), f.at(q, y, d0), f.at(-q, y, d0)], A = R(w * 0.9, 6.3, 0.4, 0.49), B = R(w, 6.5, 0.38, 0.56), C = R(w, 6.64, 0.38, 0.56);
    kit.loft(A, B, [true, false]); kit.loft(B, C, [false, true]); if (!detail) { const g = R(w * 0.55, 6.07, 0.4, 0.475), h = R(w * 0.55, 6.3, 0.4, 0.475); kit.loft(g, h); } }
  kit.material = WHITE; turned(kit, x, z, [[0.36, 6.5], [0.055, 8.16]], m, 0, 'open');
  kit.material = 'stoneDark'; turned(kit, x, z, [[0.05, 8.12], [0.1, 8.16], [0.1, 8.2], [0.045, 8.23], [0.075, 8.3], [0.085, 8.39], [0.05, 8.5], [0, 8.56]], detail ? 5 : 8);
}
/** A low tower of the porch: a string course, a frieze of points, a double ring, the cone. */
function small(s: East, [u, v]: P2) {
  const { kit, detail, foot, X, Z, n } = s, x = X(u), z = Z(v), m = n(20, 10, 6); kit.material = WHITE;
  if (detail === 2) { turned(kit, x, z, [[0.44, foot], [0.39, 3.45], [0.45, 3.5], [0.34, 3.58], [0.05, 5.2], [0, 5.46]], m); return; }
  turned(kit, x, z, [[0.425, 0.24], [0.4, 2.72]], m, 0, 'open'); turned(kit, x, z, [[0.39, 2.84], [0.385, 3.46]], m, 0, 'open'); turned(kit, x, z, [[0.335, 3.56], [0.05, 5.19]], m, 0, 'open');
  kit.material = 'limeBlush'; turned(kit, x, z, [[0.47, foot], [0.465, 0.22], [0.425, 0.26]], m, 0, 'open');
  kit.material = ASHLAR; turned(kit, x, z, [[0.4, 2.71], [0.45, 2.74], [0.465, 2.79], [0.45, 2.84], [0.39, 2.86]], m, 0, 'open'); turned(kit, x, z, [[0.385, 3.44], [0.43, 3.46], [0.43, 3.49], [0.46, 3.51], [0.46, 3.55], [0.335, 3.58]], m, 0, 'open');
  kit.material = 'stoneDark'; turned(kit, x, z, [[0.05, 5.14], [0.09, 5.18], [0.045, 5.21], [0.07, 5.28], [0.075, 5.34], [0.045, 5.42], [0, 5.46]], detail ? 5 : 8); if (detail) return;
  kit.material = ASHLAR; const k = 20, P = (i: number, y: number, r: number) => { const a = i / k * TAU; return v3(x + Math.cos(a) * r, y, z + Math.sin(a) * r); }; for (let i = 0; i < k; i++) { const o = P(i + 0.5, 0, 1).sub(v3(x, 0, z)); for (const k of [1, -1]) kit.tri(P(i, 3.45, 0.405), P(i + 1, 3.45, 0.405), P(i + 0.5, 3.29, 0.4), o.clone().multiplyScalar(k)); } // a point hangs over each stone
}
/** A red lattice of triangles set in an opening. */
function lattice(f: Facade, u0: number, u1: number, y0: number, y1: number, detail: Detail) {
  const { kit } = f; kit.material = 'doorCrimson'; if (detail) return; const rows = 6, h = (y1 - y0) / rows, k = Math.round((u1 - u0) / 0.235), p = (u1 - u0) / k, d = -0.07, w = 0.045;
  for (let r = 1; r < rows; r++) thick(f, u0, u1, y0 + r * h - w / 2, y0 + r * h + w / 2, d - 0.04, d + 0.012);
  for (let r = 0; r < rows; r++) for (let i = 0; i < k; i++) { const a = u0 + i * p, y = y0 + r * h; kit.beam(f.at(a, y, d), f.at(a + p / 2, y + h, d), w, 0.05, f.out); kit.beam(f.at(a + p / 2, y + h, d), f.at(a + p, y, d), w, 0.05, f.out); }
}
/** A cross of wrought iron with scrolls over a small square hole. */
function grille(f: Facade, u: number, y: number, detail: Detail) {
  const { kit } = f; if (detail === 2) return; kit.material = 'dark'; f.panel(u - 0.11, u + 0.11, y - 0.12, y + 0.12, 0.006); kit.material = 'iron'; const d = 0.04, w = 0.018, L = (a: number, b: number, c: number, e: number) => kit.beam(f.at(u + a, y + b, d), f.at(u + c, y + e, d), w, w, f.out);
  L(0, -0.56, 0, 0.56); L(-0.37, 0, 0.37, 0); if (detail) return; for (const a of [-1, 1]) { L(a * 0.12, -0.13, a * 0.12, 0.13); L(-0.12, a * 0.13, 0.12, a * 0.13); }
  const curl = (a: number, b: number, r: number, t0: number, t1: number) => { const P = Array.from({ length: 7 }, (_, i) => { const t = t0 + (t1 - t0) * i / 6, q = r * (1 - 0.45 * i / 6); return [a + Math.cos(t) * q, b + Math.sin(t) * q] as const; }); for (let i = 0; i < 6; i++) L(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]); };
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const A = a > 0 ? Math.PI : 0, q = a * b; curl(a * 0.23, b * 0.14, 0.12, -b * Math.PI / 2, -b * Math.PI / 2 + q * 4.6); curl(a * 0.085, b * 0.37, 0.085, A, A - q * 4.6); }
}
/** Battlements of the porch: small piers with broader heads, over a stone course. */
function heads(f: Facade, u0: number, u1: number, y: number, pitch: number, detail: Detail) {
  const k = Math.max(1, Math.round((u1 - u0) / pitch)), p = (u1 - u0) / k; f.kit.material = ASHLAR; for (let i = 0; i < k; i++) { const u = u0 + (i + 0.5) * p; if (detail === 2) { if (i % 2) continue; thick(f, u - 0.14, u + 0.14, y, y + 0.48, -0.2, 0); continue; } thick(f, u - 0.07, u + 0.07, y - 0.02, y + 0.25, -0.18, -0.03); thick(f, u - 0.1, u + 0.1, y + 0.24, y + 0.49, -0.21, 0); }
}
/** A white wall with one pointed arch and its course, as in the porch and in the wall of Algarve. */
function arched(s: East, a: P2, b: P2, c: number | null, end: P2, y: number) {
  const { kit, detail, foot, X, Z, n } = s, { f, half } = face(kit, [X(a[0]), Z(a[1])], [X(b[0]), Z(b[1])]); kit.material = WHITE;
  const o = (h: number, r: number) => ({ u: c! - half, half: h, y0: 0.12, spring: 1, rise: y - 1.5 + r }), glass = { depth: s.year < 2000 ? 0.3 : 0.16, reveal: WHITE, back: s.year < 2000 ? 'dark' : 'glass' };
  f.wall(-half, half, foot, y, c === null ? [] : [o(0.67, 0.09)], n(12, 6, 4), { depth: 0.07, reveal: WHITE, ...(detail === 2 ? { back: glass.back } : {}) }); if (c !== null && detail < 2) { kit.material = WHITE; facade(kit, f.at(0, 0, -0.07).x, f.at(0, 0, -0.07).z, f.out.x, f.out.z).wall(c - half - 0.68, c - half + 0.68, 0.12, y - 0.38, [o(0.6, 0)], n(12, 6, 4), glass); }
  if (c !== null && detail < 2) { kit.material = ASHLAR; f.block(c - half - 0.69, c - half + 0.69, 0, 0.13, -0.24, 0.12); }
  kit.material = ASHLAR; f.block(-half, half, y, y + 0.05, -0.1, 0.03); f.block(-half, half, y + 0.05, y + 0.12, -0.22, 0.06); heads(f, -half + end[0], half - end[1], y + 0.12, 0.43, detail); return f;
}

/** The doorway: two plain columns, a trunk tied to them with rope, three knots of crossed logs. */
function doorway(f: Facade, c: number, s: East) {
  const { kit, detail, n } = s, at = (q: number, y: number, d: number) => f.at(c + q, y, d); kit.material = WARM;
  for (const e of [-1, 1]) { const p = at(e * 1.14, 0, 0.1); turned(kit, p.x, p.z, [[0.24, 0], [0.24, 0.08], [0.21, 0.14], [0.225, 0.2], [0.175, 0.27], [0.17, 3.5]], n(14, 8, 5)); const k = n(15, 8, 4); if (detail < 2) strand(kit, Array.from({ length: k }, (_, i) => { const a = i / (k - 1) * TAU * 1.9; return p.clone().add(v3(Math.cos(a) * 0.195, 2.1 + 0.15 * i / (k - 1), Math.sin(a) * 0.195)); }), 0.045, 0.045, 9, detail); }
  if (detail < 2) f.block(c - 1.4, c + 1.4, 0, 0.09, -0.05, 0.42);
  const line = (e: number) => [at(e * 1.2, 2.2, 0.3), at(e * 0.94, 2.17, 0.27), at(e * 0.7, 2.3, 0.16), at(e * 0.47, 2.53, 0.14), at(e * 0.24, 2.6, 0.15), at(0, 2.76, 0.15)];
  for (const e of [-1, 1]) { if (detail) tube(kit, line(e), line(e).map(() => [0.12, 0.12] as const), UP, n(7, 5, 4)); else strand(kit, line(e), 0.11, 0.125, 1.5, detail); } if (detail === 2) return;
  for (const [q, y, l, t] of [[-0.49, 2.53, 0.25, 0.5], [0.49, 2.53, 0.25, -0.5], [0, 2.98, 0.3, 0]] as const) {
    for (const a of t ? [t, t + Math.PI * 0.44] : [0.72, -0.72]) { const x = Math.sin(a) * l, h = Math.cos(a) * l; tube(kit, [at(q - x, y - h, 0.17), at(q, y, 0.21), at(q + x, y + h, 0.17)], [[0.1, 0.1], [0.085, 0.085], [0.1, 0.1]], f.out, n(7, 5, 4)); }
    if (!detail) { const p = at(q, 0, 0.2); knotted(kit, p.x, y - 0.1, p.z, 0.2, 0.12, 0.028, 2.6, detail); }
  }
}

/** The white house: seven walls and three towers; its west front with the lattices, the doorway and two iron crosses. */
function house(s: East) {
  const { kit, detail, foot, X, Z, n } = s, top = 5.92, R = HOUSE.map(([u, v]) => [X(u), Z(v)] as const);
  for (const [i, a] of R.entries()) {
    const { f, half } = face(kit, a, R[(i + 1) % R.length]); kit.material = WHITE;
    if (i > 1) { const o = i === 3 || i === 2 ? [-2.4, 0, 2.4].map(u => ({ u, half: 0.45, y0: 4.15, spring: 5.43, rise: 0 })) : []; f.wall(-half, half, foot, top, o, 2, { depth: 0.12, reveal: WHITE, back: 'dark' }); for (const q of o) lattice(f, q.u - 0.45, q.u + 0.45, 4.15, 5.43, detail); }
    else {
      const v = (q: number) => (i ? q - 15.94 - half : q - half), P = (i ? [[17.03, 17.99], [18.56, 19.97], [20.53, 21.46]] : [[1.5, 2.45]]).map(([q, r]) => ({ u: v((q + r) / 2), half: (r - q) / 2, y0: 4.15, spring: 5.43, rise: 0 }));
      if (i) { f.wall(-half, half, 3.9, top, P, 2, { depth: 0.12, reveal: WHITE, back: 'dark' }); f.wall(-half, half, foot, 3.9, [{ u: v(19.31), half: 0.94, y0: 0.09, spring: 1.95, rise: 0.66 }], n(12, 6, 4), { depth: 0.3, reveal: WARM, back: 'dark' });
        doorway(f, v(19.31), s); for (const q of [17.28, 21.32]) grille(f, v(q), 1.3, detail); if (!detail) { kit.material = 'iron'; f.block(v(19.31) - 0.015, v(19.31) + 0.015, 0.1, 2.55, -0.3, -0.27); } }
      else f.wall(-half, half, foot, top, P, 2, { depth: 0.12, reveal: WHITE, back: 'dark' });
      for (const q of P) lattice(f, q.u - q.half, q.u + q.half, q.y0, q.spring, detail);
    }
    if (detail < 2) { kit.material = ASHLAR; thick(f, -half, half, top - 0.06, top + 0.03, -0.12, 0.03); }
  }
  kit.material = 'gravel'; kit.fan([R[6], ...R.slice(0, 6)].map(([x, z]) => v3(x, top - 0.04, z)), UP); // from the inner corner, so that it stays within the walls
  for (const k of [0, 1, 2]) tower(s, HOUSE[k]);
}

/** The keep: a square shaft, a walk on stepped corbels that stands out at the corners, an upper storey with a stair turret. */
function keep(s: East) {
  const { kit, detail, X, Z, n } = s, c = [X(22.43), Z(23.65)], H = 1.24, skin = KEEP, F = (h: number) => boxFaces(kit, c[0] - h, c[1] - h, c[0] + h, c[1] + h).map(q => q.f), base = 2.8;
  /** Small merlons with pointed tops. */
  const points = (f: Facade, u0: number, u1: number, y: number, h: number) => { const k = Math.max(2, Math.round((u1 - u0) / (detail ? 0.5 : 0.27))), w = detail ? 0.1 : 0.062; if (detail === 2) return; kit.material = skin; for (let i = 0; i < k; i++) { const u = u0 + w + (u1 - u0 - 2 * w) * i / (k - 1); thick(f, u - w, u + w, y - 0.02, y + h * 0.78, -0.12, 0); const t = f.at(u, y + h, -0.06), A = [f.at(u - w, y + h * 0.78, 0), f.at(u + w, y + h * 0.78, 0), f.at(u + w, y + h * 0.78, -0.12), f.at(u - w, y + h * 0.78, -0.12)]; for (let j = 0; j < 4; j++) { const a = A[j], b = A[(j + 1) % 4]; kit.tri(a, b, t, a.clone().add(b).multiplyScalar(0.5).sub(f.at(u, y + h * 0.5, -0.06))); } } };
  const horseshoe = (f: Facade, u: number, y0: number, h: number, r: number) => { kit.material = 'dark'; f.fill({ u, half: r, y0: y0 + h - r * 2, spring: y0 + h - r, rise: r }, 0.008, n(8, 5, 3)); f.panel(u - r * 0.8, u + r * 0.8, y0, y0 + h - r * 1.6, 0.007); };
  for (const [i, f] of F(H).entries()) { // south, east, north, west
    kit.material = skin; f.panel(-H, H, base, 8.4, 0); if (detail < 2) horseshoe(f, 0.15, 7.48, 0.75, 0.15);
    if (i === 3) { // the small balcony over the gallery
      const u = 0.11, o = { u, half: 0.13, y0: 4.92, spring: 5.22, rise: 0.2 }; if (detail < 2) { kit.material = skin; f.surround({ ...o, rise: 0, spring: 5.42 }, 0.06, 0.03, 2); kit.material = 'dark'; f.fill(o, 0.01, n(8, 4, 3)); }
      kit.material = skin; f.block(u - 0.42, u + 0.42, 4.4, 4.5, 0, 0.36); f.block(u - 0.4, u + 0.4, 4.5, 4.86, 0, 0.34); if (detail === 0) for (const q of [-0.36, -0.12, 0.12, 0.36]) { f.block(u + q - 0.04, u + q + 0.04, 4.27, 4.4, 0, 0.3); f.block(u + q - 0.04, u + q + 0.04, 4.14, 4.27, 0, 0.2); f.block(u + q - 0.04, u + q + 0.04, 4.02, 4.14, 0, 0.1); } }
    // the walk: two corners that stand out, a flat piece of wall between them
    const E = 0.58, L = H + E, m = 0.46, lo = 8.34, hi = 8.84; kit.material = skin; f.block(-m, m, lo - 0.02, hi, 0, 0.14); points(f, -m, m, hi, 0.45);
    for (const e of [-1, 1]) { const a = e > 0 ? m : -L, b = e > 0 ? L : -m; kit.material = skin; f.panel(a, b, lo, hi, E); kit.quad(f.at(e * m, lo, 0), f.at(e * m, lo, E), f.at(e * m, hi, E), f.at(e * m, hi, 0), f.at(-e, 0, 0).sub(f.at(0, 0, 0))); const inner = e * (L - 0.13), near = e * (m + 0.13), along = f.at(e, 0, 0).sub(f.at(0, 0, 0)); kit.quad(f.at(near, lo, E - 0.13), f.at(inner, lo, E - 0.13), f.at(inner, hi, E - 0.13), f.at(near, hi, E - 0.13), f.out.clone().negate()); kit.quad(f.at(near, lo, 0), f.at(near, lo, E - 0.13), f.at(near, hi, E - 0.13), f.at(near, hi, 0), along); kit.quad(f.at(e * m, hi, 0), f.at(e * m, hi, E - 0.13), f.at(near, hi, E - 0.13), f.at(near, hi, 0), UP); kit.quad(f.at(e * m, hi, E - 0.13), f.at(e * L, hi, E - 0.13), f.at(e * L, hi, E), f.at(e * m, hi, E), UP);
      points(facade(kit, f.at(0, 0, E).x, f.at(0, 0, E).z, f.out.x, f.out.z), a, b, hi, 0.45); if (detail === 2) continue; kit.material = skin;
      for (const q of detail ? [0.52, 1.2] : [0.52, 0.75, 0.98, 1.2]) for (const [y0, y1, d] of detail ? [[7.9, lo, 0.4]] : [[8.14, lo, E], [7.94, 8.14, 0.42], [7.74, 7.94, 0.28], [7.54, 7.74, 0.14]]) f.block(e * q - 0.045, e * q + 0.045, y0, y1, 0, d, false); }
  }
  kit.material = skin; { const L = H + 0.58, M = 0.46, q = (a: number, b: number, e: number, d: number) => { for (const [y, o] of [[8.36, UP], [8.34, DOWN]] as const) kit.quad(v3(c[0] + a, y, c[1] + b), v3(c[0] + e, y, c[1] + b), v3(c[0] + e, y, c[1] + d), v3(c[0] + a, y, c[1] + d), o); }; for (const a of [-1, 1]) for (const b of [-1, 1]) q(a > 0 ? M : -L, b > 0 ? M : -L, a > 0 ? L : -M, b > 0 ? L : -M); q(-M, -H - 0.13, M, H + 0.13); q(-H - 0.13, -M, -M, M); q(M, -M, H + 0.13, M); }
  // the upper storey, its corners cut off; the stair turret on the north-west one
  const h = 1.08, k = 0.3, up = 10.86, ring = (r: number, y: number): ReturnType<typeof v3>[] => [[-r + k, r], [r - k, r], [r, r - k], [r, -r + k], [r - k, -r], [-r + k, -r], [-r, -r + k], [-r, r - k]].map(([a, b]) => v3(c[0] + a, y, c[1] + b));
  kit.loft(ring(h, 8.34), ring(h, up)); kit.loft(ring(h + 0.05, up), ring(h + 0.05, up + 0.1)); kit.loft(ring(h, up + 0.1), ring(h, 11.34)); kit.fan(ring(h, 11.1), UP); kit.fan(ring(h + 0.05, up), DOWN); kit.fan(ring(h + 0.05, up + 0.1), UP); if (detail < 2) { const A = ring(h - 0.13, 11.34), B = ring(h - 0.13, 11.1), O = ring(h, 11.34); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; kit.quad(A[i], A[j], B[j], B[i], v3(c[0], 11, c[1]).sub(A[i].clone().add(A[j]).multiplyScalar(0.5))); kit.quad(O[i], O[j], A[j], A[i], UP); } }
  for (const [i, f] of F(h).entries()) { points(f, -h + k, h - k, 11.34, 0.46); if (detail < 2) { horseshoe(f, 0.2, 8.42, 0.98, 0.14); kit.material = 'dark'; f.panel(i === 3 ? -0.4 : -0.5, i === 3 ? -0.29 : -0.39, 10.08, 10.54, 0.008); } }
  const t = [X(21.5), Z(22.95)], o = Math.PI / 8; kit.material = skin; turned(kit, t[0], t[1], [[0.42, 8.34], [0.42, 11.42], [0.46, 11.44], [0.46, 11.53], [0.42, 11.55], [0.42, detail === 2 ? 12.2 : 11.95]], 8, o); if (detail < 2) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = 0.42 * Math.cos(o), f = facade(kit, t[0] + Math.cos(a) * q, t[1] + Math.sin(a) * q, Math.cos(a), Math.sin(a)); kit.material = skin; thick(f, -0.075, 0.075, 11.94, 12.2, -0.1, 0); const r = (y: number, w: number) => [f.at(-w, y, 0), f.at(w, y, 0), f.at(w, y, -0.1), f.at(-w, y, -0.1)]; kit.loft(r(12.2, 0.075), r(12.3, 0.01)); }
}

export function alentejo(s: East) {
  const { kit, X, Z } = s, [A, p1, p2, B] = PORCH; house(s); keep(s);
  // the porch: two arches to the court, a plain wall to the north
  arched(s, A, p1, null, [0.5, 0.42], 2.72); arched(s, p1, p2, 1.56, [0.42, 0.42], 2.72); arched(s, p2, B, 1.28, [0.42, 0.52], 2.72); kit.material = 'gravel'; kit.fan(PORCH.map(([u, v]) => v3(X(u), 2.8, Z(v))), UP); small(s, p1); small(s, p2);
  algarve(s);
}
/** Algarve under its trees: the arch beside the tower is seen on the photograph, all the rest is the bare shape that the laser found, without openings. */
function algarve(s: East) {
  const { kit, detail, foot, g } = s, skin = { wall: WHITE, trim: ASHLAR, roof: 'gravel' }, low = 3.08; arched(s, [18.75, 22.2], [18.75, 25.95], 1.66, [0.75, 0.1], 2.87);
  { const q = g.to([18.75, 22.2, 19.4, 25.95]); kit.material = 'gravel'; kit.quad(v3(q[0] + 0.2, 2.95, q[1]), v3(q[2], 2.95, q[1]), v3(q[2], 2.95, q[3]), v3(q[0] + 0.2, 2.95, q[3]), UP); }
  for (const [box, top] of ALGARVE) g.block([...box], top, skin, {}, 'gravel', 1.8, foot);
  const wall = (a: number, b: number, c: number, d: number, y: number) => { const q = g.to([a, b, c, d]); kit.material = WHITE; kit.box((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, low - 0.05, y, (q[2] - q[0]) / 2, (q[3] - q[1]) / 2, [false, true]); };
  wall(16, 28.15, 22.1, 28.5, 4.7); if (detail < 2) { wall(16, 29.5, 24.2, 29.75, 3.45); wall(16, 26.1, 18.75, 26.3, 3.45); }
}
