import { BARK_CELLS, FROM_SIDE, LEAF_CELLS, LEAF_SHEET, type Species } from './species.ts';

// The shapes of the plants, grown from their kind's few numbers: a trunk that forks, limbs to the masses of the crown, each
// mass broken up into tufts, and on the tufts sprays of leaves (scripts/leaves.mjs), some seen from outside, some from
// their side, lit as the round tuft and the round crown they make up. None of them is flat: from no side is one a line.
// Nothing here knows of the graphics library: plain arrays, for the tests too.

export type Shape = { position: number[]; normal: number[]; uv: number[]; /** 1 drawn from the sheet, 0 a bare mass; light 0..1; how far it sways; leaf 1, bark 0 */ kind: number[]; index: number[] };
export type V = [number, number, number];
/** nearest first: every spray; fewer and bigger ones; bare masses with some sprays; one lump; a crystal */
export const LEVELS = 5;

const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V, b: V): V => add(a, b, -1);
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V) => Math.hypot(...a);
const unit = (a: V): V => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const over = (a: V, b: V): V => [a[0] / b[0], a[1] / b[1], a[2] / b[2]];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** the i-th of n points spread evenly over a ball */
const onBall = (i: number, n: number, turn = 0): V => { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996 + turn; return [Math.cos(a) * r, y, Math.sin(a) * r]; };

export function random(seed: number) {
  let s = Math.imul(seed + 1, 0x9e3779b9) | 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const PHI = (1 + Math.sqrt(5)) / 2;
const ICO: V[] = ([[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]] as V[]).map(unit);
const FACES = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
/** A ball of triangles, each side of an icosahedron split in two `detail` times. */
function ball(detail: number) {
  let points = ICO, faces = FACES;
  for (; detail > 0; detail--) {
    const next: number[] = [], made = new Map<string, number>(), all = points.slice();
    const half = (a: number, b: number) => { const key = a < b ? `${a}/${b}` : `${b}/${a}`; let i = made.get(key); if (i == null) { i = all.push(unit(add(all[a], all[b]))) - 1; made.set(key, i); } return i; };
    for (let i = 0; i < faces.length; i += 3) { const [a, b, c] = faces.slice(i, i + 3), ab = half(a, b), bc = half(b, c), ca = half(c, a); next.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca); }
    points = all; faces = next;
  }
  return { points, faces };
}
const BALLS = [ball(0), ball(1)];

/** how much of a cell is used: its rim is left out, for the small copies of the sheet blur one cell into the next */
const INSIDE = 0.985;
class Builder {
  readonly shape: Shape = { position: [], normal: [], uv: [], kind: [], index: [] };
  tall = 1;
  point(p: V, n: V, uv: [number, number], card: number, light: number, sway: number, leaf: number) {
    const { position, normal, uv: uvs, kind } = this.shape;
    position.push(...p); normal.push(...n); uvs.push(...uv); kind.push(card, clamp(light), clamp(sway), leaf);
    return position.length / 3 - 1;
  }
  /** `u` across a cell of the sheet, `v` up it, both 0..1 */
  private on(cell: number, u: number, v: number): [number, number] { return [(cell % LEAF_SHEET.across + 0.5 + (u - 0.5) * INSIDE) / LEAF_SHEET.across, (Math.floor(cell / LEAF_SHEET.across) + 0.5 - (v - 0.5) * INSIDE) / LEAF_SHEET.down]; }
  private readonly corner = (cell: number): [number, number] => [cell % LEAF_SHEET.across / LEAF_SHEET.across, Math.floor(cell / LEAF_SHEET.across) / LEAF_SHEET.down];

  /** Bark along a line of points: `wide` gives its radius at each, and all round it. The sheet's bark goes round it and back, and up it and back. */
  limb(line: V[], wide: (i: number, turn: number) => number, sides: number, bark: number, light: (i: number) => number) {
    let ring: number[] = [], up: V = [0, 0, 1];
    line.forEach((p, i) => {
      const along = unit(sub(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)])), side = unit(cross(along, cross(up, along).some((v) => Math.abs(v) > 0.05) ? up : [1, 0, 0])), other = cross(along, side), next: number[] = [], back = (sides + 1) >> 1;
      up = cross(side, along);
      for (let s = 0; s <= sides; s++) {
        const a = s / sides * Math.PI * 2, n = add([side[0] * Math.cos(a), side[1] * Math.cos(a), side[2] * Math.cos(a)], other, Math.sin(a)), u = s <= back ? s / back : (sides - s) / (sides - back), v = i % 4 < 3 ? i % 4 * 0.5 : 0.5;
        next.push(this.point(add(p, n, wide(i, a)), n, this.on(bark, 0.02 + u * 0.96, 0.02 + v * 0.96), 1, light(i), p[1] / this.tall * 0.4, 0));
      }
      if (i) for (let s = 0; s < sides; s++) this.shape.index.push(ring[s], next[s], ring[s + 1], ring[s + 1], next[s], next[s + 1]);
      ring = next;
    });
  }

  lump(at: V, radii: V, detail: 0 | 1, rough: number, rnd: () => number, light: (n: V, p: V) => number, normal: (n: V, p: V) => V, cell: number) {
    const { points, faces } = BALLS[detail], first = this.shape.position.length / 3;
    for (const d of points) {
      const k = 1 + (rnd() - 0.5) * rough, p: V = [at[0] + d[0] * radii[0] * k, at[1] + d[1] * radii[1] * k, at[2] + d[2] * radii[2] * k], n = unit(over(d, radii));
      // (the corner of its leaves on the sheet)
      this.point(p, normal(n, p), this.corner(cell), 0, light(n, p), p[1] / this.tall, 1);
    }
    for (const f of faces) this.shape.index.push(first + f);
  }
  /** The hull of a whole crown, far off. */
  hull(points: V[], normals: V[], faces: readonly number[], light: number[], cell: number) {
    const first = this.shape.position.length / 3;
    points.forEach((p, i) => this.point(p, normals[i], this.corner(cell), 0, light[i], p[1] / this.tall, 1));
    for (const f of faces) this.shape.index.push(first + f);
  }

  /** The end of a branch from outside, `size` across, looking along `face`: a cap as deep as `cap` of its size, or a flat one if that is nought. */
  spray(at: V, face: V, down: V, size: number, cell: number, normal: (p: V) => V, light: number, cap: number) {
    const f = unit(face), right = unit(cross(down, f)), up = unit(cross(right, f)), { index } = this.shape, first = this.shape.position.length / 3;
    for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const) { const p = add(add(add(at, right, a * size), up, b * size), f, -cap * size * 0.5); this.point(p, normal(p), this.on(cell, 0.5 + a, 0.5 - b), 1, light, p[1] / this.tall, 1); }
    if (!cap) { index.push(first, first + 1, first + 2, first, first + 2, first + 3); return; }
    const top = add(at, f, cap * size * 0.5);
    this.point(top, normal(top), this.on(cell, 0.5, 0.5), 1, light, top[1] / this.tall, 1);
    for (let i = 0; i < 4; i++) index.push(first + i, first + (i + 1) % 4, first + 4);
  }
  /** A branch from its side, or a sheet of wands: up a line of points, `half` its width each way along `across`, folded by `fold` along the middle. */
  bough(line: V[], across: V, half: number, cell: number, normal: (p: V) => V, light: (t: number) => number, fold: number) {
    const { index } = this.shape, first = this.shape.position.length / 3, a = unit(across), wide = fold ? [-1, 0, 1] : [-1, 1];
    line.forEach((q, i) => {
      const t = i / (line.length - 1), f = unit(cross(a, sub(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)])));
      for (const s of wide) { const p = add(add(q, a, s * half * Math.sqrt(1 - fold * fold)), f, s ? -half * fold : 0); this.point(p, normal(p), this.on(cell, 0.5 + s / 2, t), 1, light(t), p[1] / this.tall, 1); }
      if (i) for (let s = 0; s + 1 < wide.length; s++) { const b = first + (i - 1) * wide.length + s, c = b + wide.length; index.push(b, b + 1, c, c, b + 1, c + 1); }
    });
  }
}

type Mass = { at: V; r: V };
/** The masses a crown is made of, by the kind's form: tiers of them, uneven, with gaps between, as an old tree's boughs carry them. */
function crownOf(s: Species, rnd: () => number) {
  const h = s.height, w = h * s.spread / 2, low = h * s.from, full = h - low, masses: Mass[] = [], between = (a: number, b: number) => a + (b - a) * rnd(), turn = rnd() * 6.283;
  /** `n` round the trunk: how far out and how big, in the crown's half widths, how high in its height, how flat */
  const tier = (n: number, out: readonly [number, number], up: readonly [number, number], big: readonly [number, number], flat: number, from = turn) => {
    for (let i = 0; i < n; i++) {
      const a = from + (i + between(-0.24, 0.24)) / n * 6.283, d = w * between(...out), r = w * between(...big), ry = r * flat * between(0.88, 1.12);
      masses.push({ at: [Math.cos(a) * d, Math.min(low + full * between(...up), h * 1.03 - ry), Math.sin(a) * d], r: [r, ry, r] });
    }
  };
  if (s.form === 'dome') {
    // an oak: broad, its lowest boughs reaching out level
    tier(5, [0.56, 0.7], [0.2, 0.42], [0.34, 0.45], 0.68);
    tier(4, [0.34, 0.5], [0.5, 0.68], [0.36, 0.46], 0.72, turn + 0.7);
    tier(2, [0.08, 0.28], [0.74, 0.88], [0.32, 0.42], 0.74, turn + 0.3);
    masses.push({ at: [0, low + full * 0.42, 0], r: [w * 0.46, full * 0.3, w * 0.46] });
  } else if (s.form === 'oval') {
    tier(4, [0.4, 0.56], [0.14, 0.28], [0.4, 0.52], 0.86);
    tier(4, [0.42, 0.58], [0.38, 0.54], [0.42, 0.54], 0.92, turn + 0.8);
    tier(3, [0.26, 0.42], [0.62, 0.74], [0.4, 0.5], 1, turn + 0.2);
    tier(1, [0.02, 0.14], [0.86, 0.9], [0.36, 0.44], 1.15);
    masses.push({ at: [0, low + full * 0.46, 0], r: [w * 0.5, full * 0.34, w * 0.5] });
  } else if (s.form === 'candle') {
    // a cypress, a Lombardy poplar: all its boughs go up along the trunk
    tier(2, [0.16, 0.3], [0.16, 0.2], [0.62, 0.74], 2.7);
    tier(2, [0.16, 0.3], [0.38, 0.44], [0.66, 0.8], 2.9, turn + 1.2);
    tier(2, [0.1, 0.22], [0.6, 0.66], [0.56, 0.7], 2.9, turn + 0.4);
    tier(1, [0, 0.05], [0.84, 0.86], [0.44, 0.52], 3.6);
  } else if (s.form === 'umbrella') {
    tier(5, [0.58, 0.74], [0.5, 0.62], [0.34, 0.42], 0.44);
    tier(3, [0.22, 0.4], [0.7, 0.82], [0.38, 0.46], 0.46, turn + 0.6);
    tier(1, [0, 0.1], [0.86, 0.9], [0.36, 0.42], 0.44);
  } else if (s.form === 'willow') {
    // (not the weeping one, which came from China: a native, bushy and upright, its thin twigs hanging a little)
    tier(4, [0.5, 0.68], [0.24, 0.44], [0.36, 0.46], 0.86);
    tier(4, [0.3, 0.48], [0.52, 0.72], [0.34, 0.44], 0.95, turn + 0.8);
    tier(1, [0.02, 0.2], [0.82, 0.9], [0.32, 0.4], 1);
  } else if (s.form === 'stems' || s.form === 'olive') {
    const old = s.form === 'olive';
    tier(old ? 4 : 5, [0.42, 0.64], old ? [0.2, 0.5] : [0.2, 0.5], old ? [0.34, 0.46] : [0.36, 0.5], old ? 0.8 : 0.72);
    tier(3, [0.18, 0.4], [0.58, 0.78], [0.36, 0.48], old ? 0.82 : 0.76, turn + 0.9);
    tier(1, [0, 0.16], [0.84, 0.92], [0.3, 0.4], 0.8);
    if (!old) masses.push({ at: [0, low + full * 0.46, 0], r: [w * 0.5, full * 0.3, w * 0.5] });
  } else if (s.form === 'shrub') {
    tier(4, [0.42, 0.56], [0.14, 0.36], [0.42, 0.56], 0.78);
    tier(2, [0.08, 0.26], [0.5, 0.68], [0.42, 0.54], 0.78, turn + 0.6);
    for (const m of masses) m.r[1] = Math.min(m.r[1], h * 0.42);
  }
  return { masses, middle: [0, low + full * 0.42, 0] as V, low, full, w };
}

/**
 * Sprays on a tuft, a tuft being a third of a mass, and how much bigger than life they are, by level. The first two levels have the very
 * same tufts: with fewer of them the crown had another outline, and a tree changed its shape as one came up to it.
 */
const SPRAYS = [{ tufts: 5, n: 9, k: 1.25 }, { tufts: 5, n: 8, k: 1.45 }, { tufts: 1, n: 7, k: 2.7 }];

/** `lean`: how big its sprays are to what they would be (what throws a shadow has no leaves drawn on it) */
export function growPlant(s: Species, seed: number, level: number, lean = 1): Shape {
  const rnd = random(seed * 7919 + s.id.length * 131 + s.id.charCodeAt(0)), b = new Builder(), cell = LEAF_CELLS[s.leaf], h = s.height;
  b.tall = h;
  if (s.form === 'wands' || s.form === 'reeds') return wands(s, rnd, b, cell, level, lean);
  if (s.form === 'palm') return palm(s, rnd, b, cell + FROM_SIDE, level, lean);
  if (s.form === 'block') return block(s, rnd, b, cell, level, lean);
  if (s.form === 'tiers') return tiers(s, rnd, b, cell, level);
  const { masses, middle, low, full, w } = crownOf(s, rnd), detail = random(seed + 77 + level), between = (a: number, c: number) => a + (c - a) * detail(), half: V = [w, full * 0.55, w];
  const bushy = s.form === 'shrub', nearCrown = (p: V): V => unit(over(sub(p, middle), half));
  /** the sky a point sees: more of it the further out and up in the crown, and the more its own side looks up */
  const lightAt = (p: V, n: V) => 0.16 + 0.3 * Math.min(1, len(over(sub(p, middle), half))) ** 1.5 + 0.22 * clamp((p[1] - low) / full) + 0.34 * (0.5 + 0.5 * n[1]) ** 1.2;

  if (bushy && !level) for (const m of masses) b.limb([[m.at[0] * 0.15, -0.1, m.at[2] * 0.15], [m.at[0] * 0.5, m.at[1] * 0.45, m.at[2] * 0.5], m.at], (i) => h * 0.013 * (1 - i * 0.3), 3, BARK_CELLS.furrows, () => 0.45);
  if (!bushy && level < 4) timber(s, b, masses, { low, full, w }, rnd, level);

  // ---- far off: the hull of all the masses, as one lump ----
  if (level >= 3) {
    const { points, faces } = BALLS[level === 3 ? 1 : 0], hull = points.map((way): V => {
      const d = s.form === 'candle' ? unit([way[0] * w, way[1] * full / 2, way[2] * w]) : way; // (to the ends of a slender one)
      let far = 0.2 * Math.min(w, full / 2);
      for (const m of masses) { // where the ray from the middle leaves this mass
        const e = over(d, m.r), g = over(sub(m.at, middle), m.r), A = dot(e, e), B = dot(e, g), D = B * B - A * (dot(g, g) - 1);
        if (D > 0) far = Math.max(far, (B + Math.sqrt(D)) / A);
      }
      const p = add(middle, d, far * 1.05);
      if (bushy) p[1] = Math.max(-0.1, p[1]);
      return p;
    });
    const normals = hull.map((p, i) => unit(add(nearCrown(p), points[i])));
    b.hull(hull, normals, faces, hull.map((p, i) => lightAt(p, normals[i]) * 0.96), cell);
    return b.shape;
  }

  // ---- the masses, dark inside, broken up into tufts, and the sprays on those ----
  const { tufts, n, k } = SPRAYS[level], hanging = s.form === 'willow', inside = (p: V, m: Mass) => len(over(sub(p, m.at), m.r));
  const all: (Mass & { of: Mass })[] = [], place = level ? random(seed + 77) : detail;
  for (const m of masses) {
    if (tufts === 1) { all.push({ ...m, of: m }); continue; }
    for (let i = 0; i < tufts; i++) {
      const d = onBall(i, tufts, place() * 6), r = 0.46 + 0.2 * place(), q: V = [m.at[0] + d[0] * m.r[0] * 0.56, m.at[1] + (d[1] * 0.62 + 0.1) * m.r[1], m.at[2] + d[2] * m.r[2] * 0.56];
      // (none that others hide)
      if (masses.some((o) => o !== m && inside(q, o) < 0.5)) continue;
      all.push({ at: q, r: [m.r[0] * r, m.r[1] * r * 1.05, m.r[2] * r], of: m });
    }
  }
  for (const m of masses) {
    if (level === 2) { b.lump(m.at, [m.r[0] * 0.94, m.r[1] * 0.94, m.r[2] * 0.94], 0, 0.25, detail, (q, p) => lightAt(p, q) * 0.9, (q, p) => unit(add(q, nearCrown(p), 0.8)), cell); continue; }
    // the dark inside: more leaves, seen between those in front, and here and there the sky
    for (let i = 0, n = level ? 4 : 10; i < n; i++) {
      const d = onBall(i, n, detail() * 6), at: V = [m.at[0] + d[0] * m.r[0] * 0.42, m.at[1] + d[1] * m.r[1] * 0.42, m.at[2] + d[2] * m.r[2] * 0.42];
      b.spray(at, add(d, [detail() - 0.5, detail() - 0.5, detail() - 0.5], 0.8), [detail() - 0.5, 0.4, detail() - 0.5], (m.r[0] + m.r[1]) * (level ? 0.86 : 0.66) * lean, cell, (p) => unit(add(unit(over(sub(p, m.at), m.r)), nearCrown(p), 0.8)), lightAt(at, d) * 0.5, 0);
    }
  }
  for (const t of all) {
    const outward = nearCrown(t.at), count = Math.round(n * (s.form === 'umbrella' && level ? 1.25 : s.form === 'stems' && level === 2 ? 0.6 : 1)), turn = detail() * 6;
    const round = (p: V): V => unit(add(add(unit(over(sub(p, t.at), t.r)), nearCrown(p), 0.75), [0, 1, 0], 0.18));
    // (leaves in its midst too: a tuft at the rim of the crown is not to be hollow)
    if (!level) for (let i = 0; i < 2; i++) b.spray(t.at, [detail() - 0.5, (detail() - 0.5) * 0.7, detail() - 0.5], [detail() - 0.5, 0.4, detail() - 0.5], (t.r[0] + t.r[1]) * 0.95 * lean, cell, round, lightAt(t.at, outward) * 0.85, 0);
    for (let i = 0; i < count; i++) {
      const d = onBall(i, count, turn);
      // (nothing on the side that leans on its neighbours)
      if (dot(d, outward) < (level ? -0.45 : -0.55) && len(sub(t.at, middle)) > w * 0.2) continue;
      const out = between(0.72, 1.06), at: V = [t.at[0] + d[0] * t.r[0] * out, t.at[1] + d[1] * t.r[1] * out, t.at[2] + d[2] * t.r[2] * out];
      if (at[1] < 0.05 || level < 2 && all.some((o) => o.of !== t.of && inside(at, o) < (level ? 0.72 : 0.88))) continue;
      const size = s.spray * (bushy ? 1 + (k - 1) * 0.5 : k) * between(0.78, 1.28) * lean, loose: V = [detail() - 0.5, detail() - 0.5, detail() - 0.5];
      const light = lightAt(at, d) * between(0.86, 1.12);
      if (level < 2 && (hanging ? i % 4 !== 0 : i % 5 < 2)) {
        // from its side: it goes outwards and up, and a willow's or an olive's out and down again
        const sag = hanging ? 0.6 : s.leaf === 'olive' ? 0.35 : 0.12, go = unit(add(add(d, outward, 0.4), [loose[0], 0.35 + loose[1] * 0.6, loose[2]], 0.8)), foot = add(at, go, -size * 0.7);
        const flat = unit(cross(go, Math.abs(go[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), lie = unit(add(flat, cross(flat, go), (detail() - 0.5) * 2.6)), across: V = dot(cross(lie, go), add(outward, [0, 1, 0], 0.4)) < 0 ? [-lie[0], -lie[1], -lie[2]] : lie, back = cross(across, go);
        // (close by it is bent both ways, as a hand held hollow: from no side is all of it seen edge on)
        const way = (q: number): V => add(add(add(foot, go, size * q), [0, -1, 0], size * sag * q * q * 0.62), back, level ? 0 : size * (q - q * q));
        b.bough(level ? [way(0), way(1)] : [way(0), way(0.5), way(1)], across, size * 0.5, cell + FROM_SIDE, round, (q) => light * (0.8 + 0.28 * q), level ? 0 : 0.46);
      } else b.spray(at, add(d, loose, 1.9), add(loose, [0.01, 0.3, 0]), size, cell, round, light, level ? 0 : 0.38);
    }
  }
  return b.shape;
}

/**
 * The trunk or trunks, then the limbs to the masses, then thin branches on into them. In this order at every level: one level gives way to
 * the next piece by piece, the first piece for the first and so on, and a tree is never seen without its trunk.
 */
function timber(s: Species, b: Builder, masses: Mass[], { low, full, w }: { low: number; full: number; w: number }, rnd: () => number, level: number) {
  const h = s.height, bark = s.plates ? BARK_CELLS.plates : BARK_CELLS.furrows, between = (a: number, c: number) => a + (c - a) * rnd(), sides = [11, 6, 4, 3][level], from = [rnd() * 6, rnd() * 6, rnd() * 6];
  const thick = h * { dome: 0.03, oval: 0.021, candle: 0.016, umbrella: 0.022, willow: 0.032, stems: 0.019, olive: 0.058 }[s.form as string]!, old = s.form === 'olive' ? 2.4 : 1;
  const later: (() => void)[] = [], last: (() => void)[] = [];
  const many = s.form === 'stems' ? 4 : 1, byHeight = masses.slice().sort((p, q) => len(p.at) - len(q.at));
  for (let k = 0; k < many; k++) {
    const mine = byHeight.filter((_, i) => i % many === k), a = from[0] + k * 6.283 / many, foot: V = many > 1 ? [Math.cos(a) * thick * 1.7, 0, Math.sin(a) * thick * 1.7] : [0, 0, 0];
    // it forks a little under the crown, or in it
    const rise = { dome: 0.16, oval: 0.62, candle: 0.6, umbrella: 0.34, willow: 0.1, stems: 0.05, olive: 0.02 }[s.form as string]!, fork: V = many > 1 ? [foot[0] + Math.cos(a) * w * 0.22, low * between(0.9, 1.3) + full * rise, foot[2] + Math.sin(a) * w * 0.22] : [between(-0.09, 0.09) * w, low + full * rise, between(-0.09, 0.09) * w];
    const steps = level > 1 ? 1 : level ? 3 : 7, bent = [between(-1, 1), between(-1, 1)];
    const trunk = (t: number): V => { const wave = Math.sin(t * 3.14) * thick * (many > 1 ? 1.6 : 0.8) * old; return [foot[0] + (fork[0] - foot[0]) * t + bent[0] * wave, (fork[1] + 0.35) * t ** 1.25 - 0.35, foot[2] + (fork[2] - foot[2]) * t + bent[1] * wave]; };
    const line = Array.from({ length: steps + 1 }, (_, i) => trunk(i / steps));
    const wide = (i: number, turn: number) => {
      const y = Math.max(0, line[i][1]), root = Math.exp(-y / (h * 0.035)) * (many > 1 ? 0.35 : 0.75), t = i / steps;
      // (its foot spreads into roots, and an olive's trunk is all ropes and hollows)
      return thick * (level > 1 ? 1.1 - 0.35 * t : (1.05 - 0.43 * t + root) * (1 + (0.05 * old + 0.2 * root) * Math.sin(turn * 3 + from[1] + y * 1.3 * old / h * 4.8) + 0.04 * old * Math.sin(turn * 5 + from[2] - y * 2)));
    };
    if (level < 2) line.push(add(fork, unit(sub(fork, line[steps - 1])), thick * 1.6));
    b.limb(line, (i, turn) => i > steps ? thick * 0.12 : wide(i, turn), sides, bark, (i) => 0.62 + 0.3 * (1 - Math.min(1, i / steps)));
    if (level > 1) { if (level === 2 && (s.form === 'umbrella' || many > 1)) for (const m of mine.slice(0, many > 1 ? 1 : 2)) later.push(() => b.limb([fork, m.at], (i) => thick * (i ? 0.3 : 0.55), 3, bark, () => 0.5)); continue; }
    // each mass is reached from the nearest wood there is already
    const up = unit(sub(fork, trunk(0.85))), wood: { p: V; r: number; way: V }[] = [{ p: fork, r: thick * 0.8, way: up }, { p: trunk(0.86), r: thick * 0.72, way: up }, { p: trunk(0.7), r: thick * 0.7, way: up }], first = wood.length;
    for (const m of mine) {
      let best = wood[0], least = wood.length === first ? 0 : Infinity; // (the first one goes on from the trunk's end)
      for (const it of wood) { const d = sub(m.at, it.p), cost = len(d) + (it.p[1] > m.at[1] - 0.34 * len(d) ? len(d) * 0.8 : 0); if (cost < least) { least = cost; best = it; } }
      const to = add(m.at, [0, -1, 0], m.r[1] * 0.25), d = sub(to, best.p), r = wood.length === first ? thick * 0.58 : Math.min(best.r * 0.82, thick * (0.28 + 0.3 * Math.min(1, len(d) / (w * 0.9)))), at = level ? [0, 0.4, 0.8, 1] : [0, 0.25, 0.5, 0.75, 1], off: V = [between(-0.1, 0.1) * len(d), 0, between(-0.1, 0.1) * len(d)];
      // it leaves the way the wood grows that it comes from, and bends over to where it goes
      const reach = len(d), bend = add(best.p, unit(add(best.way, unit(d), 0.55)), reach * 0.42), way = (t: number): V => add(mix(mix(best.p, bend, t), mix(bend, to, t), t), off, Math.sin(t * 5.2) * t * 0.7);
      later.push(() => b.limb(at.map(way), (i) => r * (1 - 0.88 * at[i] ** 1.25), Math.max(3, sides - 5), bark, (i) => 0.5 - 0.16 * at[i]));
      // (others go off from it where it has a joint)
      wood.push({ p: way(0.4), r: r * 0.75, way: unit(sub(way(0.5), way(0.3))) }, { p: way(0.8), r: r * 0.5, way: unit(sub(way(0.9), way(0.7))) });
      if (!level) for (let j = 0; j < 2; j++) {
        const q = onBall(j, 2, from[2] + j), tip: V = [m.at[0] + q[0] * m.r[0] * 0.8, m.at[1] + (q[1] * 0.6 + 0.2) * m.r[1], m.at[2] + q[2] * m.r[2] * 0.8], root = mix(way(0.6), way(0.8), j);
        last.push(() => b.limb([root, add(mix(root, tip, 0.5), [0, 1, 0], -0.04 * len(sub(tip, root))), tip], (i) => r * (0.3 - 0.11 * i), 3, bark, () => 0.36));
      }
    }
  }
  for (const it of [...later, ...last]) it();
}

/** Broom, heath and reeds: wands from one foot, sheets of them standing round it, leaning out and bent over at the top. */
function wands(s: Species, rnd: () => number, b: Builder, cell: number, level: number, lean0: number) {
  const h = s.height, w = h * s.spread / 2, reeds = s.form === 'reeds', count = [reeds ? 10 : 13, reeds ? 5 : 6, 3, 2, 2][level], near = level < 2;
  for (let i = 0; i < count; i++) {
    const a = i / count * Math.PI * (near ? 2 : 1) * (near ? 1.62 : 1) + rnd() * 0.5, ring = near ? (i % 3) / 2 : 0, c = Math.cos(a), q = Math.sin(a), high = h * (0.84 + rnd() * 0.28) * (1 - 0.12 * ring), out = ring * w * (reeds ? 0.36 : 0.34), over0 = near ? (reeds ? 0.12 : 0.24 + 0.5 * ring) * high : 0;
    // (from afar a tuft of reeds is a piece of a bed: broad, its narrow foot in the ground; else a bank of them is a row of eggs)
    const bed = reeds && !near, foot = bed ? -0.2 * high : -0.05;
    const way = (t: number): V => [c * (out + over0 * t * t), foot + high * (t - 0.14 * ring * t * t), q * (out + over0 * t * t)], half = (reeds ? high * (bed ? 0.64 : 0.44) : h * s.spread * 0.47) * (near ? 1 - 0.16 * ring : 1.1) * lean0, light = (bed ? 0.54 : 0.62) + 0.3 * rnd();
    b.bough(level ? [way(0), way(1)] : [way(0), way(0.4), way(0.75), way(1)], [-q, 0, c], half, cell + (i % 2 ? FROM_SIDE : 0), (p) => unit([p[0] * 0.7, h * 0.7, p[2] * 0.7]), (t) => light * (near ? 0.55 + 0.5 * t : 0.92), level ? 0 : 0.3);
  }
  return b.shape;
}

/** A palm: a pillar, and out of its head fronds, the young ones upright, the old ones hanging. */
function palm(s: Species, rnd: () => number, b: Builder, cell: number, level: number, lean: number) {
  const h = s.height, w = h * s.spread / 2, low = h * s.from, head: V = [0, low + 0.2, 0], steps = [6, 3, 1, 1][level];
  const round = (p: V): V => unit([p[0], p[1] - low + w * 0.55, p[2]]), bend = rnd() - 0.5;
  if (level < 4) b.limb(Array.from({ length: steps + 1 }, (_, i): V => [bend * 0.5 * Math.sin(i / steps * 3.14), -0.35 + (low + 0.65) * i / steps, 0]), (i) => h * ((s.stem ?? 0.034) + 0.012 * Math.exp(-i * 1.6) + (i === steps ? 0.006 : 0)), [9, 6, 4, 3][level], BARK_CELLS.plates, (i) => 0.62 - 0.2 * i / steps);
  if (level > 2) { b.lump([0, low + w * 0.12, 0], [w * 0.9, w * 0.56, w * 0.9], 0, 0.3, rnd, (n) => 0.42 + 0.34 * n[1], (n) => unit([n[0], n[1] + 0.4, n[2]]), cell); return b.shape; }
  for (let i = 0, n = [40, 22, 12][level]; i < n; i++) {
    const t = (i + 0.5) / n, a = i * 2.39996 + rnd() * 0.4, up = 1.35 - 1.75 * t ** 0.8, c = Math.cos(a), q = Math.sin(a), long = w * (0.86 + 0.34 * Math.sin(t * 3.14)) * (0.92 + 0.16 * rnd());
    const way = (k: number): V => [head[0] + c * Math.cos(up) * long * k * (1 - 0.12 * k), head[1] + Math.sin(up) * long * k - long * (0.2 + 0.36 * t) * k * k, head[2] + q * Math.cos(up) * long * k * (1 - 0.12 * k)], roll = (rnd() - 0.5) * 0.9;
    b.bough(level ? [way(0), way(0.55), way(1)] : [way(0), way(0.35), way(0.7), way(1)], [-q, roll, c], long * [0.17, 0.24, 0.34][level] * lean, cell, round, (k) => 0.5 + 0.34 * (1 - t) + 0.14 * k, level ? 0 : 0.4);
  }
  return b.shape;
}

/** The whorls of the Pátio's araucaria, seen from the observatory (alta-380).
 * Each bough has a narrow base, a flat fan and a rising tip. Keep the gaps
 * between levels open, especially against a light façade. */
function tiers(s: Species, rnd: () => number, b: Builder, cell: number, level: number) {
  const h = s.height, r = h * s.spread / 2, count = [13, 13, 10, 6, 2][level];
  if (level < 4) b.limb([[0, -0.5, 0], [0, h * 0.96, 0]], (i) => i ? 0.07 : 0.36, level ? 6 : 10, BARK_CELLS.furrows, () => 0.6);
  const faces = [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, 5, 2, 1, 5, 3, 2, 5, 4, 3, 5, 1, 4];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1), y = h * (s.from + t * (0.97 - s.from)), radius = r * (1 - 0.82 * t ** 1.65);
    if (level >= 3) {
      // A low double pyramid per whorl. The farthest view has just two crowns.
      const rise = level === 3 ? 1.47 : h * 0.46, span = level === 3 ? radius : i ? r * 0.53 : r;
      const mid = level === 3 ? y : h * (i ? 0.62 : 0.36);
      const points: V[] = [[0, mid - rise * 0.42, 0], [span, mid, 0], [0, mid, span], [-span, mid, 0], [0, mid, -span], [0, mid + rise * 0.8, 0]];
      b.hull(points, points.map((p) => unit(sub(p, [0, mid, 0]))), faces, [0.26, 0.57, 0.63, 0.57, 0.63, 0.82], cell);
      continue;
    }
    const arms = level === 2 ? 5 : 6;
    for (let j = 0; j < arms; j++) {
      const angle = j * Math.PI * 2 / arms + i * 0.53 + 0.13 * rnd(), c = Math.cos(angle), d = Math.sin(angle);
      const length = radius * (0.91 + 0.15 * rnd()), w = length * (level ? 0.37 : 0.28);
      const at = (u: number, v: number, dy: number): V => [c * length * u - d * w * v, y + dy, d * length * u + c * w * v];
      const mid = at(0.61, 0, 0.1);
      const points = [at(0.61, 0, -0.36), at(1, 0, 0.41), at(0.58, 1, 0.19), at(0, 0, 0), at(0.58, -1, 0.19), at(0.58, 0, 0.53)];
      b.hull(points, points.map((p) => unit(sub(p, mid))), faces, [0.26, 0.75, 0.62, 0.3, 0.6, 0.86], cell);
      if (level) continue;
      b.limb([at(0, 0, -0.18), at(0.62, 0, -0.11), at(1, 0, 0.39)], (k) => 0.11 - k * 0.044, 3, BARK_CELLS.furrows, () => 0.48);
      for (const side of [-1, 1]) for (let k = 1; k <= 5; k++) {
        const u = k / 5.3, p = at(u, side * (0.4 + 0.52 * Math.sin(u * Math.PI)), u * 0.42);
        const dir: V = [c * 0.4 - d * side, 0.43, d * 0.4 + c * side];
        b.spray(p, dir, [0, -1, 0], s.spray * (1.24 - 0.62 * t), cell + FROM_SIDE, () => unit(dir), 0.57 + 0.25 * rnd(), 0.26);
      }
    }
  }
  return b.shape;
}

/** A length of a clipped hedge: a dark block with small leaves all over it. */
function block(s: Species, rnd: () => number, b: Builder, cell: number, level: number, lean: number) {
  const h = s.height, x = h * s.spread / 2, z = h * 0.42, faces: [V, V, V][] = [[[0, 0, z], [x, 0, 0], [0, h / 2, 0]], [[0, 0, -z], [-x, 0, 0], [0, h / 2, 0]], [[0, h / 2, 0], [x, 0, 0], [0, 0, -z]], [[x, 0, 0], [0, 0, -z], [0, h / 2, 0]], [[-x, 0, 0], [0, 0, z], [0, h / 2, 0]]];
  const k = level > 1 ? 1 : 0.9, light = (y: number, up: number) => 0.34 + 0.24 * y / h + 0.32 * up;
  for (const [n, a, c] of faces) {
    const at = b.shape.position.length / 3;
    for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const v = add(add(add([0, h / 2, 0], n, k), a, p * k), c, q * k); if (v[1] < h * 0.2) v[1] = -0.1; b.point(v, unit(add(unit(n), [0, 1, 0], 0.3)), [cell % LEAF_SHEET.across / LEAF_SHEET.across, Math.floor(cell / LEAF_SHEET.across) / LEAF_SHEET.down], 0, light(v[1], n[1] > 0 ? 1 : 0.2) * (level > 1 ? 1 : 0.7), 0, 1); }
    b.shape.index.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  if (level < 2) for (const [n, a, c] of faces) {
    const size = s.spray * (level ? 1.7 : 1), wide = Math.max(1, Math.round(2 * len(a) / (size * 0.72))), tall = Math.max(1, Math.round(2 * len(c) / (size * 0.72))), out = unit(n);
    for (let j = 0; j < tall; j++) for (let i = 0; i < wide; i++) {
      const p = add(add(add([0, h / 2, 0], n), a, (i + 0.5 + (rnd() - 0.5) * 0.4) / wide * 2 - 1), c, (j + 0.5 + (rnd() - 0.5) * 0.4) / tall * 2 - 1);
      b.spray(p, add(out, [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], 0.7), [rnd() - 0.5, 0.3, rnd() - 0.5], size * lean, cell, () => unit(add(out, [0, 1, 0], 0.35)), light(p[1], Math.max(0.2, out[1])) * (0.9 + 0.2 * rnd()), level ? 0 : 0.3);
    }
  }
  return b.shape;
}

// ---- the meadow round the eye (lib/looks/meadow.ts) ----------------------------
// Everything that grows there is made of ribbons: a line of points, each with a side it is widened to. The card widens
// what would be thinner than a pixel, and bends it with the wind. A bed is a square of ground with its plants spread over it, laid
// again and again round the eye; the first of its plants make an even bed by themselves, so that from afar only they are drawn.

export type Sward = {
  /** where in the square its plant stands, 0..1 twice, its rank 0..1, and a number of its own 0..1 */ root: number[];
  /** the point over the plant's foot, m, and how far it goes with the wind 0..1 */ spine: number[];
  /** the way it is widened, and by how much, m */ side: number[];
  /** colour (sRGB), and how much light comes through */ tint: number[];
  index: number[];
};
export type Herb = 'turf' | 'mid' | 'far' | 'stems' | 'stalks' | 'thatch' | 'litter' | 'fern' | 'carrot' | 'fennel' | 'thistle' | 'chicory' | 'mullein' | 'yellow' | 'mallow' | 'loosestrife';
type Tint = readonly [number, number, number, number?];
const rgb = (hex: string, through = 0): Tint => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).concat(through) as unknown as Tint;

class Weave {
  readonly sward: Sward = { root: [], spine: [], side: [], tint: [], index: [] };
  /** the plant's place, rank and number; how tall it is (for the wind) and how stiff */
  foot: [number, number, number, number] = [0, 0, 0, 0];
  tall = 1;
  give = 1;
  readonly rnd: () => number;
  constructor(rnd: () => number) { this.rnd = rnd; }
  between(a: number, b: number) { return a + (b - a) * this.rnd(); }
  private vertex(p: V, side: V, half: number, t: Tint, bend: number) {
    const { root, spine, side: sides, tint } = this.sward;
    root.push(...this.foot); spine.push(...p, bend); sides.push(...side, half); tint.push(t[0], t[1], t[2], t[3] ?? 0);
  }
  /** `wide`: half its width at each point, m; one that is 0 at an end closes to a tip. `bend` if all of it goes as one point of the plant does */
  ribbon(line: V[], wide: number[], side: V, tint: Tint | ((i: number) => Tint), bend?: number) {
    const { root, index } = this.sward, s = unit(side), first = root.length / 4, at: number[] = [];
    line.forEach((p, i) => {
      const t = typeof tint === 'function' ? tint(i) : tint, b = bend ?? this.bendAt(p[1]);
      at.push(root.length / 4);
      if (wide[i]) this.vertex(p, [-s[0], -s[1], -s[2]], wide[i], t, b);
      this.vertex(p, s, wide[i], t, b);
    });
    at.push(root.length / 4);
    for (let i = 0; i + 1 < line.length; i++) {
      const a = at[i], b = at[i + 1], two = at[i + 1] - a === 2, twoOn = at[i + 2] - b === 2;
      if (two && twoOn) index.push(a, a + 1, b, b, a + 1, b + 1); else if (two) index.push(a, a + 1, b); else if (twoOn) index.push(a, b, b + 1);
    }
    return first;
  }
  bendAt(y: number) { return Math.min(1, Math.max(0, y / this.tall) ** 2 * this.give); }
  /** a stalk between two points */
  stalk(line: V[], half: number, tint: Tint, end = 0.6) { this.ribbon(line, line.map((_, i) => half * (1 - (1 - end) * i / (line.length - 1))), [this.between(-1, 1), 0, this.between(-1, 1)], tint); }
  /** a leaf from a point: `out` where it goes, `side` across it; it sags by `sag` of its length */
  leaf(from: V, out: V, length: number, half: number, tint: Tint, sag = 0.3, side?: V, bend?: number) {
    const o = unit(out), s = side ?? cross(o, [0, 1, 0]), mid = add(add(from, o, length * 0.45), [0, -1, 0], length * sag * 0.2), tip = add(add(from, o, length), [0, -1, 0], length * sag), dim: Tint = [tint[0] * 0.8, tint[1] * 0.8, tint[2] * 0.8, tint[3]];
    this.ribbon([from, mid, tip], [0, half, 0], len(s) ? s : [1, 0, 0], (i) => i ? tint : dim, bend);
  }
  /** `n` petals round a point, the flower looking along `face` */
  flower(at: V, face: V, radius: number, n: number, tint: Tint, heart?: Tint) {
    const f = unit(face), a = unit(cross(f, Math.abs(f[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), b = cross(f, a), bend = this.bendAt(at[1]), turn = this.rnd() * 6;
    for (let i = 0; i < n; i++) {
      const c = Math.cos(turn + i / n * 6.283), s = Math.sin(turn + i / n * 6.283), out: V = [a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s];
      this.ribbon([at, add(add(at, out, radius * 0.7), f, radius * 0.12), add(at, out, radius)], [0, radius * Math.sin(Math.PI / n) * 0.95, 0], cross(f, out), (k) => k ? tint : heart ?? tint, bend);
    }
  }
}

/** The i-th of points that lie evenly however many of them there are. */
const even = (i: number): [number, number] => [(0.5 + i * 0.7548776662) % 1, (0.5 + i * 0.5698402910) % 1];
const STEM = rgb('#8d9858', 0.4), GREY = rgb('#8b9a72', 0.35), STRAW = rgb('#c4a968', 0.5), CHAFF = rgb('#dcc58a', 0.7);

/** A bed of `count` plants on a square of `size` m. */
export function growSward(herb: Herb, size: number, count: number, seed = 1): Sward {
  const rnd = random(seed * 977 + herb.length * 31 + herb.charCodeAt(1)), w = new Weave(rnd), between = w.between.bind(w);
  for (let i = 0; i < count; i++) {
    const [x, z] = even(i), loose = 0.5 / Math.sqrt(count);
    w.foot = [(x + between(-loose, loose) + 1) % 1, (z + between(-loose, loose) + 1) % 1, (i + 0.5) / count, rnd()];
    w.tall = 1; w.give = 1;
    PLANT[herb](w, i, size);
  }
  return w.sward;
}

/** Blades of a tuft one unit tall. Their colours are settled where they stand: here only how far up it is, and a number each. */
function blades(w: Weave, n: number, steps: readonly number[], half: number, splay: number) {
  for (let k = 0; k < n; k++) {
    const a = w.between(0, 6.283), c = Math.cos(a), s = Math.sin(a), out = splay * Math.sqrt(w.rnd()), high = w.between(0.55, 1), lean = w.between(0.1, 0.62) * high, droop = w.between(0, 0.34), own = w.rnd(), other = w.rnd();
    const line = steps.map((t): V => [c * (out + lean * t * t), high * t * (1 - droop * t * t), s * (out + lean * t * t)]), turn = w.between(-0.7, 0.7);
    w.ribbon(line, steps.map((t) => t === 1 ? 0 : half * (0.75 + 0.6 * t - 0.95 * t * t) * w.between(0.85, 1.15)), [-Math.sin(a + turn), 0, Math.cos(a + turn)], (i) => [steps[i], own, other, 0.8]);
  }
}

const PLANT: Record<Herb, (w: Weave, i: number, size: number) => void> = {
  turf: (w, i) => blades(w, i % 3 ? 9 : 12, [0, 0.5, 1], 0.0036, 0.55),
  mid: (w) => blades(w, 5, [0, 1], 0.0085, 0.6),
  far: (w) => blades(w, 4, [0, 1], 0.024, 1),
  /** the tall dry stalks of the grasses with what is left of their ears: wild oat, cocksfoot, fescue */
  stems: (w, i) => {
    const kind = i % 3, n = kind === 2 ? 3 : 2;
    w.tall = 0.62; w.give = 0.9;
    for (let k = 0; k < n; k++) {
      const a = w.between(0, 6.283), c = Math.cos(a), s = Math.sin(a), h = w.between(0.42, 0.66), lean = w.between(0.04, 0.2), at = (t: number): V => [c * (0.02 + lean * t * t), h * t, s * (0.02 + lean * t * t)], own = w.between(0.86, 1.12);
      const straw: Tint = [STRAW[0] * own, STRAW[1] * own, STRAW[2] * own, 0.5], chaff: Tint = [CHAFF[0] * own, CHAFF[1] * own, CHAFF[2] * own, 0.8];
      w.ribbon([at(0), at(0.5), at(1)], [0.0013, 0.0011, 0.0008], [-s, 0, c], straw);
      w.leaf(at(0.12), [Math.cos(a + 2), 0.9, Math.sin(a + 2)], 0.2, 0.0028, straw, 0.7);
      if (kind === 0) for (let j = 0; j < 7; j++) {
        // an oat's ear: spikelets that hang from thin stalks
        const t = 0.72 + 0.28 * j / 6, b = j * 2.4 + a, from = at(t), out = 0.045 * (1.25 - (t - 0.72) * 2.6), to = add(from, [Math.cos(b) * out, 0.012, Math.sin(b) * out]);
        w.ribbon([from, to], [0.0005, 0.0005], [-Math.sin(b), 0, Math.cos(b)], straw);
        w.ribbon([to, add(to, [Math.cos(b) * 0.004, -0.013, Math.sin(b) * 0.004]), add(to, [Math.cos(b) * 0.006, -0.034, Math.sin(b) * 0.006])], [0.0008, 0.0042, 0], [-Math.sin(b), 0, Math.cos(b)], chaff);
      } else if (kind === 1) for (let j = 0; j < 8; j++) {
        // cocksfoot: tight tufts up one side, the lowest standing off
        const from = at(0.76 + 0.034 * j), b = a + (j % 3 - 1) * 1.1, r = (j ? 0.0125 : 0.019) - j * 0.0007, tone = 0.86 + 0.05 * (j % 4);
        w.ribbon([from, add(from, [Math.cos(b) * r * 0.75, r * 1.1, Math.sin(b) * r * 0.75]), add(from, [Math.cos(b) * r * 0.95, r * 2.3, Math.sin(b) * r * 0.95])], [0.0012, 0.0046, 0], [-Math.sin(b), 0, Math.cos(b)], [chaff[0] * tone, chaff[1] * tone, chaff[2] * tone, 0.8]);
      } else for (let j = 0; j < 6; j++) {
        // fescue: a loose plume
        const from = at(0.7 + 0.05 * j), b = a + j * 2.4;
        w.ribbon([from, add(from, [Math.cos(b) * 0.018, 0.03, Math.sin(b) * 0.018]), add(from, [Math.cos(b) * 0.032, 0.062, Math.sin(b) * 0.032])], [0.0006, 0.003, 0], [-Math.sin(b), 0, Math.cos(b)], chaff);
      }
    }
  },
  /** the same from further off */
  stalks: (w) => {
    w.tall = 0.62; w.give = 0.9;
    for (let k = 0; k < 2; k++) {
      const a = w.between(0, 6.283), c = Math.cos(a), s = Math.sin(a), h = w.between(0.42, 0.64), lean = w.between(0.05, 0.22), at = (t: number): V => [c * (0.02 + lean * t * t), h * t, s * (0.02 + lean * t * t)], own = w.between(0.86, 1.12);
      w.ribbon([at(0), at(0.72)], [0.0016, 0.0012], [-s, 0, c], [STRAW[0] * own, STRAW[1] * own, STRAW[2] * own, 0.5]);
      w.ribbon([at(0.68), at(0.84), at(1.04)], [0.0012, w.between(0.006, 0.011), 0], [-s, 0, c], [CHAFF[0] * own, CHAFF[1] * own, CHAFF[2] * own, 0.8]);
    }
  },
  /** fallen straw between the tufts */
  thatch: (w) => {
    w.give = 0;
    for (let k = 0; k < 4; k++) {
      const a = w.between(0, 6.283), l = w.between(0.05, 0.13), bend = w.between(-0.03, 0.03), c = Math.cos(a), s = Math.sin(a), x = w.between(-0.15, 0.15), z = w.between(-0.15, 0.15), own = w.between(0.72, 1.1), up = w.between(0.012, 0.03);
      w.ribbon([[x - c * l, 0.014, z - s * l], [x - s * bend, up, z + c * bend], [x + c * l, 0.014, z + s * l]], [0, 0.0017, 0], [-s, 0, c], [CHAFF[0] * own, CHAFF[1] * own, CHAFF[2] * own, 0]);
    }
  },
  /** last year's leaves under the trees */
  litter: (w) => {
    w.give = 0;
    for (let k = 0; k < 4; k++) {
      const a = w.between(0, 6.283), at: V = [w.between(-0.16, 0.16), 0.012, w.between(-0.16, 0.16)], tone = [rgb('#8a6a45'), rgb('#a5834f'), rgb('#6f553c'), rgb('#b59a63')][Math.floor(w.rnd() * 4)], l = w.between(0.03, 0.05), up = w.between(0, 0.02), dir: V = [Math.cos(a), 0, Math.sin(a)];
      w.ribbon([add(at, dir, -l), add(at, [0, 1, 0], up), add(at, dir, l)], [0, l * w.between(0.4, 0.62), 0], [-dir[2], w.between(-0.4, 0.4), dir[0]], tone, 0);
    }
  },
  /** bracken: a few arching fronds, their leaflets shorter towards the tip */
  fern: (w) => {
    w.tall = 0.7; w.give = 0.35;
    const n = 5, a0 = w.rnd() * 6;
    for (let k = 0; k < n; k++) {
      const a = a0 + k / n * 6.283 + w.between(-0.35, 0.35), c = Math.cos(a), s = Math.sin(a), l = w.between(0.55, 0.8), rise = w.between(0.75, 1.1), at = (t: number): V => [c * l * (0.12 + 0.88 * t) * t ** 0.4, l * rise * (1.55 * t - 0.95 * t * t), s * l * (0.12 + 0.88 * t) * t ** 0.4];
      const green = rgb(k % 3 ? '#66754d' : '#7b8354', 0.4), brown = rgb('#7d6b3d', 0.2);
      w.ribbon([at(0), at(0.4), at(1)], [0.004, 0.003, 0], [-s, 0, c], brown);
      for (let j = 0; j < 8; j++) for (const side of [-1, 1]) {
        const t = 0.26 + 0.72 * j / 8, from = at(t), long = 0.2 * Math.sin((1 - (t - 0.26) / 0.78) * 1.7) ** 1.2, out: V = [-s * side + c * 0.5, -0.12, c * side + s * 0.5];
        w.leaf(from, out, long, long * 0.2 + 0.004, [green[0] * w.between(0.86, 1.1), green[1] * w.between(0.9, 1.08), green[2], 0.6], 0.16, [c, 0.25, s]);
      }
    }
  },
  /** wild carrot, the white lace of July */
  carrot: (w) => {
    const h = w.tall = w.between(0.5, 0.75), a0 = w.rnd() * 6;
    w.give = 0.5;
    for (let k = 0; k < 5; k++) { const a = a0 + k * 2.4; feather(w, [0, 0.01, 0], [Math.cos(a), 1.1, Math.sin(a)], 0.2, GREY); }
    const fork: V = [w.between(-0.03, 0.03), h * 0.52, w.between(-0.03, 0.03)], n = 1 + Math.floor(w.rnd() * 3);
    w.stalk([[0, 0, 0], fork], 0.0022, STEM, 0.8);
    for (let k = 0; k < n; k++) {
      const a = a0 + k * 2.1, out = k ? 0.1 : 0.02, top: V = [fork[0] + Math.cos(a) * out, h * (k ? w.between(0.78, 0.95) : 1), fork[2] + Math.sin(a) * out];
      w.stalk([fork, add(mix(fork, top, 0.6), [Math.cos(a) * out * 0.3, 0, Math.sin(a) * out * 0.3]), top], 0.0016, STEM);
      umbel(w, top, k ? 0.028 : 0.043, k ? 9 : 15, rgb('#f1eee0', 0.5), STEM, 0.0095);
    }
  },
  /** wild fennel, taller than all the rest */
  fennel: (w) => {
    const h = w.tall = w.between(1.05, 1.5), stem = rgb('#93a266', 0.4), leaf = rgb('#8ea55c', 0.7);
    w.give = 0.55;
    const lean: V = [w.between(-0.08, 0.08), 0, w.between(-0.08, 0.08)], at = (t: number): V => [lean[0] * t, h * t, lean[2] * t];
    w.stalk([at(0), at(0.45), at(0.95)], 0.0042, stem, 0.4);
    for (let k = 0; k < 7; k++) { const a = k * 2.4, t = 0.05 + 0.095 * k; feather(w, at(t), [Math.cos(a), 0.9, Math.sin(a)], 0.27 - 0.016 * k, leaf); }
    for (let k = 0; k < 6; k++) {
      const a = k * 2.4 + 1, from = at(0.52 + 0.075 * k), out = 0.17 - 0.024 * k, top: V = [from[0] + Math.cos(a) * out, Math.min(h * 1.02, from[1] + 0.24 - 0.02 * k), from[2] + Math.sin(a) * out];
      w.stalk([from, top], 0.0016, stem);
      umbel(w, top, 0.04, 8, rgb('#d5c04a', 0.5), stem, 0.0085);
    }
  },
  thistle: (w) => {
    const h = w.tall = w.between(0.5, 0.85), green = rgb('#8f9c78', 0.15), pale = rgb('#a9b08c', 0.15);
    w.give = 0.25;
    const at = (t: number): V => [0.02 * Math.sin(t * 5), h * t, 0.02 * Math.cos(t * 4)];
    w.stalk([at(0), at(0.5), at(0.94)], 0.0042, green, 0.6);
    for (let k = 0; k < 11; k++) {
      // each leaf in three teeth, stiff and spiny
      const a = k * 2.4, t = 0.03 + 0.07 * k, from = at(t), l = 0.19 * (1.05 - t), dir: V = [Math.cos(a), 0.62, Math.sin(a)];
      w.leaf(from, dir, l, 0.011, green, 0.1);
      for (const s of [-0.75, 0.75]) w.leaf(add(from, dir, l * 0.3), [Math.cos(a + s), 0.5, Math.sin(a + s)], l * 0.48, 0.006, pale, 0);
    }
    for (let k = 0; k < 3; k++) {
      const a = k * 2.2 + 1, base = at(k ? 0.72 : 0.92), top: V = k ? [base[0] + Math.cos(a) * 0.09, base[1] + 0.13, base[2] + Math.sin(a) * 0.09] : [base[0], h * 0.97, base[2]];
      if (k) w.stalk([base, top], 0.0024, green);
      for (let j = 0; j < 3; j++) w.ribbon([top, add(top, [0, 1, 0], 0.014), add(top, [0, 1, 0], 0.03)], [0.004, 0.0125, 0.007], [Math.cos(j * 1.05), 0, Math.sin(j * 1.05)], rgb('#8b9270'));
      for (let j = 0; j < 9; j++) { const b = j * 2.4, r = 0.006 + 0.011 * (j % 3) / 2; w.ribbon([add(top, [Math.cos(b) * 0.004, 0.028, Math.sin(b) * 0.004]), add(top, [Math.cos(b) * r * 1.3, 0.054, Math.sin(b) * r * 1.3])], [0.0022, 0.0032], [-Math.sin(b), 0, Math.cos(b)], rgb(j % 2 ? '#a2619f' : '#b57fb0', 0.6)); }
    }
  },
  chicory: (w) => {
    const h = w.tall = w.between(0.5, 0.8), a0 = w.rnd() * 6;
    w.give = 0.5;
    for (let k = 0; k < 5; k++) { const a = a0 + k * 1.3; w.leaf([0, 0.01, 0], [Math.cos(a), 0.45, Math.sin(a)], 0.15, 0.013, STEM, 0.4); }
    const spots: V[] = [], branch = (from: V, dir: V, long: number, more: number) => {
      const to = add(from, unit(dir), long);
      w.stalk([from, to], 0.0014 + more * 0.0004, STEM, 0.8);
      spots.push(mix(from, to, 0.62), to);
      if (more) for (let k = 0; k < 2; k++) { const a = w.between(0, 6.283); branch(mix(from, to, w.between(0.45, 0.95)), [Math.cos(a) * 0.55, 1, Math.sin(a) * 0.55], long * 0.62, more - 1); }
    };
    branch([0, 0, 0], [w.between(-0.12, 0.12), 1, w.between(-0.12, 0.12)], h * 0.55, 2);
    for (const p of spots) if (p[1] > h * 0.3 && w.rnd() < 0.62) w.flower(p, [w.between(-1, 1), 0.8, w.between(-1, 1)], 0.021, 6, rgb('#8fa5df', 0.5), rgb('#6d84c9', 0.3));
  },
  mullein: (w) => {
    const h = w.tall = w.between(0.9, 1.35), wool = rgb('#a7ae84', 0.25), dark = rgb('#8d966d', 0.2);
    w.give = 0.16;
    for (let k = 0; k < 11; k++) { const a = k * 2.4, t = k / 11; w.leaf([0, 0.02 + 0.32 * h * t * t, 0], [Math.cos(a), 0.4 + 0.5 * t, Math.sin(a)], 0.27 * (1 - 0.55 * t), 0.044 * (1 - 0.5 * t), k % 2 ? wool : dark, 0.35); }
    w.stalk([[0, 0, 0], [0, h * 0.6, 0]], 0.0065, wool, 0.8);
    for (let j = 0; j < 3; j++) w.ribbon([[0, h * 0.56, 0], [0, h * 0.7, 0], [0, h * 0.9, 0], [0, h, 0]], [0.008, 0.0155, 0.012, 0.002], [Math.cos(j * 1.05), 0, Math.sin(j * 1.05)], dark);
    for (let j = 0; j < 20; j++) { const a = j * 2.4, y = h * (0.6 + 0.33 * j / 20), s: V = [-Math.sin(a), 0, Math.cos(a)], p: V = [Math.cos(a) * 0.017, y, Math.sin(a) * 0.017]; w.ribbon([add(p, [0, -0.013, 0]), p, add(p, [Math.cos(a) * 0.006, 0.013, Math.sin(a) * 0.006])], [0, 0.0135, 0], s, rgb('#e4c94f', 0.5)); }
  },
  /** St John's wort, hawkbits and the other small yellow ones */
  yellow: (w) => {
    const h = w.tall = w.between(0.28, 0.46);
    w.give = 0.6;
    for (let k = 0; k < 5; k++) {
      const a = k * 1.3 + w.rnd(), out = w.between(0.04, 0.13), top: V = [Math.cos(a) * out, h * w.between(0.7, 1), Math.sin(a) * out];
      w.stalk([[0, 0, 0], [top[0] * 0.4, top[1] * 0.5, top[2] * 0.4], top], 0.0011, STEM);
      for (let j = 0; j < 3; j++) { const b = a + j * 2.2; w.leaf([top[0] * 0.3 * j, top[1] * (0.12 + 0.25 * j), top[2] * 0.3 * j], [Math.cos(b), 0.7, Math.sin(b)], 0.05, 0.006, STEM, 0.2); }
      w.flower(top, [Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4], w.between(0.013, 0.018), 5, rgb(k % 2 ? '#e8cf5a' : '#dfbd45', 0.5), rgb('#c79a35'));
    }
  },
  mallow: (w) => {
    const h = w.tall = w.between(0.35, 0.6), leaf = rgb('#7f9552', 0.5);
    w.give = 0.4;
    for (let k = 0; k < 4; k++) {
      const a = k * 1.6 + w.rnd(), out = w.between(0.1, 0.24), at = (t: number): V => [Math.cos(a) * out * t, h * t * (1.25 - 0.3 * t), Math.sin(a) * out * t];
      w.stalk([at(0), at(0.5), at(1)], 0.0021, STEM);
      for (let j = 0; j < 4; j++) {
        const p = at(0.15 + 0.24 * j), b = a + j * 2.4, r = 0.03 * (1.15 - 0.14 * j), c = add(p, [Math.cos(b) * 0.05, 0.02, Math.sin(b) * 0.05]);
        w.ribbon([p, c], [0.0008, 0.0008], [-Math.sin(b), 0, Math.cos(b)], STEM);
        w.flower(c, [Math.cos(b) * 0.3, 1, Math.sin(b) * 0.3], r, 5, leaf);
      }
      for (let j = 0; j < 3; j++) { const p = at(0.55 + 0.21 * j), b = a + 1 + j * 2; w.flower(add(p, [Math.cos(b) * 0.02, 0.03, Math.sin(b) * 0.02]), [Math.cos(b) * 0.7, 0.8, Math.sin(b) * 0.7], 0.019, 5, rgb('#c58bbd', 0.6), rgb('#9a5a96')); }
    }
  },
  /** purple loosestrife, by the water */
  loosestrife: (w) => {
    const h = w.tall = w.between(0.8, 1.2), leaf = rgb('#7f974f', 0.5);
    w.give = 0.45;
    for (let k = 0; k < 4; k++) {
      const a = k * 1.7 + w.rnd(), out = w.between(0.04, 0.16), top = h * (k ? w.between(0.7, 0.92) : 1), at = (t: number): V => [Math.cos(a) * out * t, top * t, Math.sin(a) * out * t];
      w.stalk([at(0), at(0.5), at(1)], 0.0021, STEM, 0.5);
      for (let j = 0; j < 7; j++) { const b = j * 1.57 + a, t = 0.12 + 0.07 * j; w.leaf(at(t), [Math.cos(b), 0.55, Math.sin(b)], 0.075, 0.0075, leaf, 0.2); }
      for (let j = 0; j < 14; j++) { const b = j * 2.4, t = 0.6 + 0.39 * j / 14; const p = at(t), l = 0.017 * (1.25 - 0.5 * j / 13), d: V = [Math.cos(b) * l, l * 0.35, Math.sin(b) * l]; w.ribbon([p, add(p, d, 0.7), add(p, d, 1.35)], [0, l * 0.62, 0], [-Math.sin(b), 0.3, Math.cos(b)], rgb(j % 3 ? '#b1609f' : '#c582b4', 0.6)); }
    }
  },
};

/** A leaf as fine as a feather: strands off a rib. */
function feather(w: Weave, from: V, out: V, long: number, tint: Tint) {
  const o = unit(out), side = unit(cross(o, [0, 1, 0])), at = (t: number): V => add(add(from, o, long * t), [0, -1, 0], long * 0.45 * t * t);
  w.ribbon([at(0), at(0.5), at(1)], [0.0012, 0.001, 0], side, tint);
  for (let j = 0; j < 4; j++) for (const s of [-1, 1]) { const t = 0.3 + 0.17 * j, p = at(t); w.ribbon([p, add(add(p, side, s * long * 0.26 * (1.2 - t)), o, long * 0.17)], [0.0026, 0], o, tint); }
}
/** An umbel: florets on rays, in a shallow dome. */
function umbel(w: Weave, at: V, radius: number, n: number, tint: Tint, stem: Tint, floret: number) {
  const bend = w.bendAt(at[1]);
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, r = radius * Math.sqrt((i + 0.4) / n), p: V = [at[0] + Math.cos(a) * r, at[1] + 0.02 + 0.012 * (1 - (r / radius) ** 2), at[2] + Math.sin(a) * r], shade = 0.9 + 0.14 * w.rnd(), t: Tint = [tint[0] * shade, tint[1] * shade, tint[2] * shade, tint[3]];
    if (i % 3 === 0) w.ribbon([at, p], [0.0006, 0.0005], [-Math.sin(a), 0, Math.cos(a)], stem, bend);
    // (a floret is a small square leaning outwards)
    const u: V = unit([Math.cos(a), -0.35, Math.sin(a)]), s: V = [-Math.sin(a), 0, Math.cos(a)];
    w.ribbon([add(p, u, -floret), p, add(p, u, floret)], [0, floret * 0.95, 0], s, t, bend);
  }
}

/** Stones for a square of ground: balls cut by planes, so they have faces and edges. Position over the stone's middle on the ground, m. */
export type Stones = { root: number[]; position: number[]; normal: number[]; index: number[] };
export function layStones(count: number, sizes: readonly [number, number], detail: number, seed = 1): Stones {
  const rnd = random(seed * 331 + 5), out: Stones = { root: [], position: [], normal: [], index: [] }, { points, faces } = ball(detail);
  for (let i = 0; i < count; i++) {
    const [x, z] = even(i), rank = (i + 0.5) / count, own = rnd(), r = sizes[0] + (sizes[1] - sizes[0]) * (1 - rank) ** 1.6, flat = 0.5 + 0.4 * rnd(), long = 0.8 + 0.6 * rnd(), a = rnd() * 6.283, c = Math.cos(a), s = Math.sin(a);
    const cuts = Array.from({ length: 9 }, (_, k): [V, number] => [unit(add(onBall(k, 9, own * 6), [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], 0.9)), 0.62 + 0.3 * rnd()]), first = out.position.length / 3;
    const at = points.map((d): V => {
      let far = 1.04;
      for (const [n, h] of cuts) { const k = dot(d, n); if (k > 0.05) far = Math.min(far, h / k); }
      far *= 0.97 + 0.06 * rnd();
      const p: V = [d[0] * far * r * long, d[1] * far * r * flat + r * flat * 0.32, d[2] * far * r];
      return [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c];
    });
    const normals = at.map((): V => [0, 0, 0]);
    for (let f = 0; f < faces.length; f += 3) { const [p, q, t] = [at[faces[f]], at[faces[f + 1]], at[faces[f + 2]]], n = cross(sub(q, p), sub(t, p)); for (let k = 0; k < 3; k++) normals[faces[f + k]] = add(normals[faces[f + k]], n); }
    at.forEach((p, k) => { out.root.push(x, z, rank, own); out.position.push(...p); out.normal.push(...unit(normals[k])); });
    for (const f of faces) out.index.push(first + f);
  }
  return out;
}
