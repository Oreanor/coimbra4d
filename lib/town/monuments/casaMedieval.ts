import type { Builder, Detail, MeshKit } from '../build.ts';
import type { Ground } from '../city.ts';
import { v3, type V3 } from './medievalKit.ts';

// The "Casa Medieval", Rua do Sargento-Mor 4-6, and the later house that fills up the tip of its block. How it is built: A. Ginja, The Medieval House of
// Coimbra, 2019: a triangular plot, a ground floor of stone, door jambs of single blocks, a strong wooden lintel on corbels over two doors, three storeys of
// timber filled with brick, each jettied over the street before its front only, all of it limed but for the beams.
//   MEASURED: the front, off six photographs of 2017 and 2025 (sites/coimbra-timeline/dossiers/casa-medieval.md): to about 5 cm within itself, its size as
//   a whole to 7 %. The front is no plane: it follows the bend of the lane, and every storey bends in its own way; that, more than sagging, is why it looks awry.
//   LIKELY: the plan behind the front (the outline on today's map), the roofs (after Ginja's model and what of them the photographs show).
//   GUESS: its colours and windows before the photographs; the house at the tip before the plan of about 1880.
// Everything below is in the numbers of that survey: x from the joint with no. 8 along the street, y over the street of today, z out towards the street from the
// neighbour's front. The entry of the old house has its `at` at x = 1.8, z = -0.4 of it, that of the tip at x = 5.6, z = -1; `floor` is y = 0 for both.

/** A wall seen from above, from its left end to its right one as one looks at it: [x, z] each. */
type Line = readonly (readonly [number, number])[];
type Hole = readonly [u0: number, u1: number, y0: number, y1: number];
/** m along the lane for the front, m along the wall for all others */
type Path = { u: number[]; at: (u: number, d?: number) => [number, number]; out: (u: number) => [number, number] };
type State = { /** 0 new, 1 as in 2025 */ age: number; year: number; lime: string; wood: string; frame: string; door: string };

const HOUSE_AT = [1.8, -0.4] as const, TIP_AT = [5.6, -1] as const;
/** Where in the survey the house now being built has its own middle: each builder says it first (they work one after another). */
let BACK: readonly [number, number] = HOUSE_AT;
const P = (x: number, y: number, z: number) => v3(x - BACK[0], y, z - BACK[1]), UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** 0 .. 1, the same for the same numbers */
const dice = (a: number, b: number) => { const s = Math.sin(a * 91.7 + b * 47.3) * 24634.6345; return s - Math.floor(s); };

function pathOf(line: Line, along = false): Path {
  const u = [along ? 0 : line[0][0]];
  for (let i = 1; i < line.length; i++) u.push(along ? u[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]) : line[i][0]);
  const part = (s: number) => { let i = 0; while (i < u.length - 2 && s > u[i + 1]) i++; return i; };
  const face = (i: number): [number, number] => { const dx = line[i + 1][0] - line[i][0], dz = line[i + 1][1] - line[i][1], l = Math.hypot(dx, dz); return [-dz / l, dx / l]; };
  // (round a bend the way out turns evenly, so that what stands off the wall does not tear there)
  const out = (s: number): [number, number] => {
    const i = part(s), a = face(i), t = (s - u[i]) / (u[i + 1] - u[i]), b = t < 0.5 && i > 0 ? face(i - 1) : t >= 0.5 && i < u.length - 2 ? face(i + 1) : a, k = Math.abs(t - 0.5), x = a[0] * (1 - k) + b[0] * k, z = a[1] * (1 - k) + b[1] * k, l = Math.hypot(x, z);
    return [x / l, z / l];
  };
  const at = (s: number, d = 0): [number, number] => { const i = part(s), t = (s - u[i]) / (u[i + 1] - u[i]), o = d ? out(s) : [0, 0]; return [line[i][0] + (line[i + 1][0] - line[i][0]) * t + o[0] * d, line[i][1] + (line[i + 1][1] - line[i][1]) * t + o[1] * d]; };
  return { u, at, out };
}
const on = (w: Path, u: number, y: number, d = 0): V3 => { const [x, z] = w.at(u, d); return P(x, y, z); };
const away = (w: Path, u: number): V3 => { const [x, z] = w.out(u); return v3(x, 0, z); };

/** Where a stretch is cut: at its ends, at the bends between them and wherever else it is told, no piece longer than `step`. */
function cuts(a: number, b: number, step: number, ...more: readonly number[][]) {
  const at = [a, b, ...more.flat().filter((s) => s > a + 0.01 && s < b - 0.01)].sort((p, q) => p - q).filter((s, i, all) => i === 0 || s - all[i - 1] > 0.008), out = [at[0]];
  for (let i = 1; i < at.length; i++) { const n = Math.max(1, Math.ceil((at[i] - at[i - 1]) / step)); for (let k = 1; k <= n; k++) out.push(at[i - 1] + (at[i] - at[i - 1]) * k / n); }
  return out;
}
/** Old lime is never flat: so far it stands out at a place, m; at the ends of a wall not at all, so that its corners close. */
const wave = (w: Path, u: number, y: number) => (0.005 * Math.sin(u * 5.1 + y * 1.7) + 0.004 * Math.sin(y * 4.3 - u * 2.2)) * Math.max(0, Math.min(1, (u - w.u[0]) * 4, (w.u[w.u.length - 1] - u) * 4));

/** A wall on its line with openings left free in it. `rows`: the heights it is cut at, the same for pieces that meet side by side, or the lime's waves leave a gap of a hair between them. */
function skin(kit: MeshKit, w: Path, [u0, u1]: readonly [number, number], y0: number, y1: number, holes: readonly Hole[], step: number, rows?: readonly number[]) {
  const us = cuts(u0, u1, step, w.u, holes.flatMap((h) => [h[0], h[1]])), ys = rows?.filter((y) => y > y0 - 0.001 && y < y1 + 0.001) ?? cuts(y0, y1, step, holes.flatMap((h) => [h[2], h[3]])), rough = step < 2;
  const p = (u: number, y: number) => on(w, u, y, rough ? wave(w, u, y) : 0);
  for (let i = 0; i + 1 < us.length; i++) for (let j = 0; j + 1 < ys.length; j++) {
    const u = (us[i] + us[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2;
    if (holes.some((h) => u > h[0] && u < h[1] && y > h[2] && y < h[3])) continue;
    kit.quad(p(us[i], ys[j]), p(us[i + 1], ys[j]), p(us[i + 1], ys[j + 1]), p(us[i], ys[j + 1]), away(w, u));
  }
}
type Height = number | ((u: number) => number);
const high = (h: Height, u: number) => typeof h === 'number' ? h : h(u);
/** A bar on a wall from u0 to u1, between two heights, standing out from d0 to d1: a beam, a frame, a step. Ends and back are left away where nobody sees them. */
function bar(kit: MeshKit, w: Path, u0: number, u1: number, y0: Height, y1: Height, d0: number, d1: number, { ends = true, top = true, under = true, back = false } = {}) {
  const us = cuts(u0, u1, 9, w.u), p = (u: number, y: Height, d: number) => on(w, u, high(y, u), d);
  for (let i = 0; i + 1 < us.length; i++) {
    const a = us[i], b = us[i + 1];
    kit.quad(p(a, y0, d1), p(b, y0, d1), p(b, y1, d1), p(a, y1, d1), away(w, (a + b) / 2));
    if (top) kit.quad(p(a, y1, d1), p(b, y1, d1), p(b, y1, d0), p(a, y1, d0), UP);
    if (under) kit.quad(p(a, y0, d0), p(b, y0, d0), p(b, y0, d1), p(a, y0, d1), DOWN);
    if (back) kit.quad(p(a, y0, d0), p(b, y0, d0), p(b, y1, d0), p(a, y1, d0), away(w, (a + b) / 2).negate());
  }
  if (ends) for (const [u, v] of [[u0, u1], [u1, u0]]) kit.quad(p(u, y0, d0), p(u, y0, d1), p(u, y1, d1), p(u, y1, d0), on(w, u, 0).sub(on(w, v, 0)));
}
/** A beam as the axe left it: no edge of it quite straight, long cracks in its face. */
function hewn(kit: MeshKit, w: Path, u0: number, u1: number, y0: Height, y1: Height, d0: number, d1: number, seed: number, cracks: number, detail: Detail) {
  if (detail) { bar(kit, w, u0, u1, y0, y1, d0, d1); return; }
  const us = cuts(u0, u1, 0.34, w.u), r = (i: number, k: number, s: number) => (dice(seed + i, k) - 0.5) * s, n = us.length - 1, half = 0.022;
  const rows = us.map((u, i) => { const a = high(y0, u) + r(i, 1, 0.02), b = high(y1, u) + r(i, 2, 0.022), D = d1 + r(i, 3, 0.012); return [on(w, u, a, d0), on(w, u, a, D - half * 0.7), on(w, u, a + half, D), on(w, u, b - half, D), on(w, u, b, D - half), on(w, u, b, d0)]; });
  const lead = [DOWN, DOWN, null, null, UP].map((v) => v), tilt = [DOWN, DOWN, null, UP, UP];
  for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const face = away(w, (us[i] + us[i + 1]) / 2), out = tilt[k] ? face.multiplyScalar(k === 1 || k === 3 ? 1 : 0).add(lead[k] ?? UP) : face; kit.quad(rows[i][k], rows[i + 1][k], rows[i + 1][k + 1], rows[i][k + 1], out); }
  const along = rows[n][0].clone().sub(rows[0][0]); kit.fan(rows[0], along.clone().negate()); kit.fan(rows[n], along);
  const tone = kit.material; kit.material = 'dark';
  for (let k = 0; k < cracks; k++) {
    const l = (u1 - u0) * (0.12 + 0.25 * dice(seed + k, 21)), a = u0 + 0.05 + (u1 - u0 - l - 0.1) * dice(seed + k, 22), v = 0.2 + 0.6 * dice(seed + k, 23), t = 0.004 + 0.005 * dice(seed + k, 24), y = (u: number, up: number) => { const lo = high(y0, u), hi = high(y1, u); return lo + (hi - lo) * (v + 0.1 * (u - a) / l) + up; }, m = a + l * 0.4;
    for (const ends of [cuts(a, a + l, 9, w.u, [m])]) for (let i = 0; i + 1 < ends.length; i++) { const wide = (u: number) => t * Math.max(0.1, 1 - Math.abs(u - m) / (l * 0.65)), [p, q] = [ends[i], ends[i + 1]]; kit.quad(on(w, p, y(p, -wide(p)), d1 + 0.008), on(w, q, y(q, -wide(q)), d1 + 0.008), on(w, q, y(q, wide(q)), d1 + 0.008), on(w, p, y(p, wide(p)), d1 + 0.008), away(w, (p + q) / 2)); }
  }
  kit.material = tone;
}
/** Flat on a wall, `d` before it (behind it: less than 0). */
const plate = (kit: MeshKit, w: Path, [u0, u1, y0, y1]: Hole, d: number) => { for (let us = cuts(u0, u1, 9, w.u), i = 0; i + 1 < us.length; i++) kit.quad(on(w, us[i], y0, d), on(w, us[i + 1], y0, d), on(w, us[i + 1], y1, d), on(w, us[i], y1, d), away(w, (us[i] + us[i + 1]) / 2)); };
/** The sides of an opening, from the wall's face in to `d`. */
function reveal(kit: MeshKit, w: Path, [u0, u1, y0, y1]: Hole, d: number) {
  const inward = on(w, u1, 0).sub(on(w, u0, 0));
  for (const [u, k] of [[u0, 1], [u1, -1]]) kit.quad(on(w, u, y0, 0.01), on(w, u, y0, d), on(w, u, y1, d), on(w, u, y1, 0.01), inward.clone().multiplyScalar(k));
  for (const [y, up] of [[y0, UP], [y1, DOWN]] as const) kit.quad(on(w, u0, y, 0.01), on(w, u1, y, 0.01), on(w, u1, y, d), on(w, u0, y, d), up);
}
/** A round pipe along points: six sides. */
function pipe(kit: MeshKit, points: readonly V3[], r: number, sides = 6, ends = true) {
  const rings = points.map((p, i) => {
    const dir = points[Math.min(i + 1, points.length - 1)].clone().sub(points[Math.max(i - 1, 0)]).normalize(), a = Math.abs(dir.y) > 0.9 ? v3(1, 0, 0) : v3(0, 1, 0), side = a.clone().cross(dir).normalize(), other = dir.clone().cross(side);
    return Array.from({ length: sides }, (_, k) => { const t = (k + 0.5) / sides * Math.PI * 2; return p.clone().addScaledVector(side, Math.cos(t) * r).addScaledVector(other, Math.sin(t) * r); });
  });
  for (let i = 0; i + 1 < rings.length; i++) kit.loft(rings[i], rings[i + 1], [ends && i === 0, ends && i === rings.length - 2]);
}

// ── what the years have left on the lime ────────────────────────────────────────────

/** Smooth chance, 0 .. 1, over a plane. */
function cloud(x: number, y: number, seed: number) {
  const i = Math.floor(x), j = Math.floor(y), e = (t: number) => t * t * (3 - 2 * t), u = e(x - i), v = e(y - j), r = (a: number, b: number) => dice(a + seed * 13.7, b - seed * 5.3);
  return (r(i, j) * (1 - u) + r(i + 1, j) * u) * (1 - v) + (r(i, j + 1) * (1 - u) + r(i + 1, j + 1) * u) * v;
}
type Stain = { /** how long and how high its patches are, m */ long?: number; high?: number; /** how far they fall towards the right, m a metre */ fall?: number; cell?: number; /** how much of the place they take: 0 none, 1 all but the rim */ much?: number; holes?: readonly Hole[]; d?: number; /** where the place has no soft rim: left, right, foot, head */ firm?: string };
/** What rain, damp and mending have left on a stretch of wall: patches with a soft rim, each tone inside the one before it. Cut out along the lines of one smooth field, never a picture. */
function stain(kit: MeshKit, w: Path, [u0, u1, y0, y1]: Hole, seed: number, tones: readonly string[], { long = 0.5, high = 0.25, fall = 0, cell = 0.13, much = 0.5, holes = [], d = 0.011, firm = '' }: Stain = {}) {
  const us = cuts(u0, u1, cell, w.u), ys = cuts(y0, y1, cell), soft = Math.min(0.3, (u1 - u0) / 3, (y1 - y0) / 3);
  const f = us.map((u) => ys.map((y) => {
    if (holes.some((h) => u > h[0] - 0.14 && u < h[1] + 0.14 && y > h[2] - 0.15 && y < h[3] + 0.14)) return -1;
    const Y = y + u * fall, n = 0.5 * cloud(u / long, Y / high, seed) + 0.3 * cloud(u / long * 2.3 + 7, Y / high * 2.3, seed + 1) + 0.2 * cloud(u / long * 5.1 + 3, Y / high * 5.1, seed + 2);
    const rim = Math.min(firm.includes('l') ? 1 : (u - u0) / soft, firm.includes('r') ? 1 : (u1 - u) / soft, firm.includes('f') ? 1 : (y - y0) / soft, firm.includes('h') ? 1 : (y1 - y) / soft, 1);
    return n - (1 - rim) * 0.7 - (0.75 - 0.5 * much);
  }));
  type At = readonly [u: number, y: number, f: number];
  /** the part of a piece where the field lies above (or below) a height */
  const cut = (ring: readonly At[], t: number, k: 1 | -1) => ring.flatMap((a, i): At[] => { const b = ring[(i + 1) % ring.length], ia = (a[2] - t) * k > 0, ib = (b[2] - t) * k > 0, m = (t - a[2]) / (b[2] - a[2]); return [...(ia ? [a] : []), ...(ia !== ib ? [[a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, t] as At] : [])]; });
  const p = (u: number, y: number) => on(w, u, y, d + wave(w, u, y)), band = (v: number) => v <= 0 ? -1 : Math.min(tones.length - 1, Math.floor(v / STEP)), even = (i: number, j: number) => { if (i + 1 >= us.length) return -2; const c = [f[i][j], f[i + 1][j], f[i + 1][j + 1], f[i][j + 1]].map(band); return c.every((v) => v === c[0]) ? c[0] : -2; };
  for (let j = 0; j + 1 < ys.length; j++) for (let i = 0; i + 1 < us.length; i++) {
    const face = away(w, (us[i] + us[i + 1]) / 2), one = even(i, j);
    if (one === -1) continue;
    if (one >= 0) { let e = i + 1; while (even(e, j) === one && us[e + 1] - us[i] < 0.45 && !w.u.some((b) => b > us[i] + 0.001 && b < us[e + 1] - 0.001)) e++; kit.material = tones[one]; kit.quad(p(us[i], ys[j]), p(us[e], ys[j]), p(us[e], ys[j + 1]), p(us[i], ys[j + 1]), face); i = e - 1; continue; }
    const cell: At[] = [[us[i], ys[j], f[i][j]], [us[i + 1], ys[j], f[i + 1][j]], [us[i + 1], ys[j + 1], f[i + 1][j + 1]], [us[i], ys[j + 1], f[i][j + 1]]];
    tones.forEach((tone, k) => { let ring = cut(cell, k * STEP + 1e-6, 1); if (k + 1 < tones.length && ring.length) ring = cut(ring, (k + 1) * STEP + 1e-6, -1); if (ring.length > 2) { kit.material = tone; kit.fan(ring.map(([u, y]) => p(u, y)), face); } });
  }
}
/** How much stronger a stain is where its next tone begins. */
const STEP = 0.1, FAINT = ['limeFaint', 'limeCream', 'limeSand'], SAND = ['limeCream', 'limeSand', 'limeTan', 'limeWarm'], ASH = ['limeAsh', 'limeGrey', 'limeSmoke', 'limeDark'];
/** Washes of a tone, long and thin, one beside and over the other, as rain leaves them: `lie` how much longer than high. */
function washes(kit: MeshKit, w: Path, [u0, u1, y0, y1]: Hole, n: number, seed: number, tone: string, { long = 0.5, lie = 7, slope = 0, d = 0.011 } = {}) {
  kit.material = tone;
  for (let i = 0; i < n; i++) {
    const r = (k: number) => dice(seed + i * 3.1, k), l = long * (0.5 + 0.9 * r(1)), t = l / lie * (0.6 + 0.8 * r(2)), u = u0 + l / 2 + (u1 - u0 - l) * r(3), y = y0 + t / 2 + (y1 - y0 - t) * (r(4) + r(5)) / 2, off = d + 0.0035 * r(6);
    const p = (a: number, b: number) => { const s = Math.min(u1, Math.max(u0, u + a * l / 2)), h = y + b * t / 2 - a * slope * l / 2; return on(w, s, h, off + wave(w, s, h)); };
    const ring = [p(-1, -0.2), p(-0.45, -0.9 + 0.5 * r(7)), p(0.35, -1), p(1, 0.1 - 0.5 * r(8)), p(0.5, 0.8), p(-0.3, 1 - 0.4 * r(9))];
    kit.fan(ring, away(w, u));
  }
}
/** A place where the lime has gone or was mended: an uneven round. */
function blot(kit: MeshKit, w: Path, u: number, y: number, ru: number, ry: number, seed: number, tone: string, d = 0.013, sides = 9) {
  kit.material = tone;
  const mid = on(w, u, y, d + wave(w, u, y)), ring = Array.from({ length: sides }, (_, k) => { const a = k / sides * Math.PI * 2, r = 0.66 + 0.5 * dice(seed, k), s = u + Math.cos(a) * ru * r, h = y + Math.sin(a) * ry * r; return on(w, s, h, d + wave(w, s, h)); });
  for (let k = 0; k < sides; k++) kit.tri(mid, ring[k], ring[(k + 1) % sides], away(w, u));
}

// ── windows and doors ────────────────────────────────────────────────

type Pane = { frame: string; w: number; low?: number; head?: number; leaf: string; glass: string | null; rows: number; deep: number; proud?: number };
/** A window with a wooden frame set into the timber and two leaves, or, where there is no glass, two shutters of boards, one of them ajar in the dark. */
function casement(kit: MeshKit, w: Path, o: Hole, detail: Detail, { frame, w: b, low = b, head = b, leaf, glass, rows, deep, proud = 0.035 }: Pane) {
  const [u0, u1, y0, y1] = o, inner: Hole = [u0 + b, u1 - b, y0 + low, y1 - head], mid = (inner[0] + inner[1]) / 2;
  kit.material = frame;
  if (detail) { plate(kit, w, o, 0.03); kit.material = glass ? 'glass' : leaf; plate(kit, w, inner, 0.045); return; }
  bar(kit, w, u0, inner[0], y0, y1, -0.02, proud); bar(kit, w, inner[1], u1, y0, y1, -0.02, proud);
  bar(kit, w, inner[0], inner[1], y0, inner[2], -0.02, proud, { ends: false }); bar(kit, w, inner[0], inner[1], inner[3], y1, -0.02, proud, { ends: false });
  reveal(kit, w, inner, -deep);
  if (!glass) {
    kit.material = 'dark'; plate(kit, w, inner, -deep);
    kit.material = leaf; for (const [a, c] of [[inner[0], (inner[0] + mid) / 2], [(inner[0] + mid) / 2, mid]]) bar(kit, w, a + 0.004, c - 0.004, inner[2] + 0.01, inner[3] - 0.01, -deep, -deep + 0.035, { top: false, under: false });
    // the other leaf stands ajar
    const [x, z] = w.at(inner[1], -deep + 0.03), [ox, oz] = w.out(mid), l = (inner[1] - mid) * 0.95, q = (t: number, y: number) => P(x - oz * l * 0.45 * t + ox * l * -0.85 * t, y, z + ox * l * 0.45 * t + oz * l * -0.85 * t), side = v3(-oz, 0, ox).multiplyScalar(1);
    kit.quad(q(0, inner[2] + 0.01), q(1, inner[2] + 0.01), q(1, inner[3] - 0.01), q(0, inner[3] - 0.01), side);
    return;
  }
  kit.material = glass; plate(kit, w, inner, -deep + 0.008);
  kit.material = leaf;
  const f = 0.045, d0 = -deep, d1 = -deep + 0.04;
  for (const [a, c] of [[inner[0], mid], [mid, inner[1]]]) {
    bar(kit, w, a, a + f, inner[2], inner[3], d0, d1, { top: false, under: false }); bar(kit, w, c - f, c, inner[2], inner[3], d0, d1, { top: false, under: false });
    bar(kit, w, a + f, c - f, inner[2], inner[2] + f * 1.3, d0, d1, { ends: false, under: false }); bar(kit, w, a + f, c - f, inner[3] - f, inner[3], d0, d1, { ends: false, top: false });
    for (let r = 1; r < rows; r++) { const y = inner[2] + f * 1.3 + (inner[3] - inner[2] - f * 2.3) * r / rows; bar(kit, w, a + f, c - f, y - 0.012, y + 0.012, d0, d1 - 0.01, { ends: false }); }
  }
}
/** A sash window in a frame of stone: the upper half before the lower one, each `cols` × `rows` panes; boards in place of glass before there was any. */
function sash(kit: MeshKit, w: Path, o: Hole, detail: Detail, s: State, { stone = 'stone', edge = 0.13, sill = 0.13, cols = 4, rows = 2, deep = 0.13 } = {}) {
  const [u0, u1, y0, y1] = o, f = 0.05, mid = (y0 + y1) / 2, glazed = s.year >= 1800;
  kit.material = stone;
  if (detail) { if (detail === 1) plate(kit, w, [u0 - edge, u1 + edge, y0 - sill, y1 + edge], 0.02); kit.material = glazed ? 'glass' : s.wood; plate(kit, w, o, 0.035); return; }
  bar(kit, w, u0 - edge, u0, y0 - sill, y1 + edge, 0, 0.02); bar(kit, w, u1, u1 + edge, y0 - sill, y1 + edge, 0, 0.02); bar(kit, w, u0, u1, y1, y1 + edge, 0, 0.02, { ends: false }); bar(kit, w, u0 - 0.02, u1 + 0.02, y0 - sill, y0, 0, 0.045);
  reveal(kit, w, o, -deep);
  if (!glazed) {
    kit.material = 'dark'; plate(kit, w, o, -deep); kit.material = s.wood;
    for (let k = 0; k < 6; k++) { const a = u0 + (u1 - u0) * k / 6, b = u0 + (u1 - u0) * (k + 1) / 6; plate(kit, w, [a + 0.005, b - 0.005, y0 + 0.01, y1 - 0.01], -deep + 0.02 + 0.006 * (k % 2)); }
    return;
  }
  kit.material = 'glass'; plate(kit, w, [u0, u1, mid, y1], -deep + 0.03); plate(kit, w, [u0, u1, y0, mid], -deep);
  const leaf = s.age > 0.8 ? 'limeSmoke' : 'white';
  // the box of dark wood it runs in, seen as a thin line round it
  kit.material = s.frame; bar(kit, w, u0, u0 + 0.03, y0, y1, -deep, -deep + 0.07, { top: false, under: false }); bar(kit, w, u1 - 0.03, u1, y0, y1, -deep, -deep + 0.07, { top: false, under: false });
  kit.material = leaf;
  for (const [a, b, d] of [[y0, mid, 0.012], [mid, y1, 0.042]]) {
    const D = -deep + d, u2 = u0 + 0.03, u3 = u1 - 0.03;
    for (const h of [[u2, u2 + f, a, b], [u3 - f, u3, a, b], [u2 + f, u3 - f, b - f, b]] as Hole[]) plate(kit, w, h, D + 0.012);
    bar(kit, w, u2, u3, a - (a === mid ? 0.02 : 0), a + f, D - 0.01, D + 0.02, { ends: false });
    for (let k = 1; k < cols; k++) { const u = u2 + f + (u3 - u2 - 2 * f) * k / cols; plate(kit, w, [u - 0.011, u + 0.011, a + f, b - f], D + 0.008); }
    for (let k = 1; k < rows; k++) { const y = a + f + (b - a - 2 * f) * k / rows; plate(kit, w, [u2 + f, u3 - f, y - 0.011, y + 0.011], D + 0.01); }
  }
}
/** Two leaves of upright boards, `deep` in the wall, down to the street wherever it lies. */
function boards(kit: MeshKit, w: Path, [u0, u1, , y1]: Hole, foot: number, deep: number, tone: string, detail: Detail, seed: number, sill = 0.05) {
  if (detail) { kit.material = tone; plate(kit, w, [u0, u1, foot, y1], 0.02); return; }
  const low = foot + sill;
  kit.material = 'dark'; plate(kit, w, [u0, u1, foot, y1], -deep);
  kit.material = 'stoneDark'; bar(kit, w, u0, u1, foot - 0.3, low, -deep, -0.015, { ends: false });
  kit.material = tone;
  const post = 0.045, n = 6, l = u1 - u0 - 2 * post, at = Array.from({ length: n + 1 }, (_, k) => u0 + post + l * (k + (k > 0 && k < n && k !== n / 2 ? 0.3 * (dice(seed, k) - 0.5) : 0)) / n);
  bar(kit, w, u0, u0 + post, low, y1, -deep, -deep + 0.075, { top: false, under: false }); bar(kit, w, u1 - post, u1, low, y1, -deep, -deep + 0.075, { top: false, under: false });
  for (let k = 0; k < n; k++) bar(kit, w, at[k] + 0.005, at[k + 1] - 0.005, low + 0.012 + 0.012 * dice(seed, k + 20), y1, -deep, -deep + 0.03 + 0.007 * dice(seed, k + 10), { top: false, under: false });
  // the strip that covers the gap between the leaves
  bar(kit, w, at[n / 2] - 0.028, at[n / 2] + 0.022, low + 0.02, y1, -deep, -deep + 0.058, { top: false, under: false });
  kit.material = 'iron';
  const m = at[n / 2]; for (const y of [low + (y1 - low) * 0.5]) bar(kit, w, m - 0.075, m - 0.035, y - 0.05, y + 0.05, -deep, -deep + 0.055);
  // two small hinges a leaf, on its frame
  for (const [a, b] of [[u0 + post - 0.018, u0 + post + 0.018], [u1 - post - 0.018, u1 - post + 0.018]]) for (const y of [low + 0.22, y1 - 0.3]) bar(kit, w, a, b, y - 0.045, y + 0.045, -deep, -deep + 0.084);
}

// ── roofs ─────────────────────────────────────────────────────────────

/** A roof over a ring of eaves and ridge points: its tiles above, its boards below, and the sides of the ring where its thickness shows. */
function slab(kit: MeshKit, ring: readonly V3[], tile: string, under: string | null, edges: readonly number[] = [], thick = 0.07) {
  kit.material = tile; for (let i = 1; i + 1 < ring.length; i++) kit.tri(ring[0], ring[i], ring[i + 1], UP);
  if (!under) return;
  const low = ring.map((p) => p.clone().addScaledVector(UP, -thick)), mid = ring.reduce((m, p) => m.addScaledVector(p, 1 / ring.length), v3(0, 0, 0));
  for (let i = 0; i < ring.length; i++) { const j = (i + 1) % ring.length; if (edges.includes(i)) kit.quad(ring[i], ring[j], low[j], low[i], ring[i].clone().add(ring[j]).multiplyScalar(0.5).sub(mid).setY(0)); }
  kit.material = under; for (let i = 1; i + 1 < ring.length; i++) kit.tri(low[0], low[i], low[i + 1], DOWN);
}
/** The lowest row of round tiles along an eave from a to b, each `way` up its slope and with its upper end down in the roof, as under the next row: laid by hand, none quite like the next. Dark behind their ends in every year: no photograph shows mortar there. */
function eaveTiles(kit: MeshKit, a: V3, b: V3, way: V3 | ((at: V3) => V3), tone: string, old: string, seed: number, step = 0.205) {
  const n = Math.round(a.distanceTo(b) / step), along = b.clone().sub(a).normalize();
  for (let i = 0; i < n; i++) {
    const from = a.clone().lerp(b, (i + 0.5) / n), rise = (typeof way === 'function' ? way(from) : way).clone().normalize(), over = along.clone().cross(rise); if (over.y < 0) over.negate();
    const r = (k: number) => dice(seed + i, k), p = from.addScaledVector(rise, -0.05 - 0.05 * r(1)).addScaledVector(over, 0.012 * r(2)), half = 0.082 + 0.008 * r(3), h = 0.078, long = 0.52;
    const arc = (at: number, k: number) => [-1, -0.62, 0, 0.62, 1].map((t) => p.clone().addScaledVector(rise, at).addScaledVector(along, t * half * k + 0.02 * (r(4) - 0.5) * at).addScaledVector(over, h * Math.sqrt(1 - t * t * 0.98) * k)), low = arc(0, 1), top = arc(long, 0.84).map((q) => q.addScaledVector(over, -0.055));
    kit.material = r(5) < 0.45 ? old : tone;
    for (let k = 0; k < 4; k++) kit.quad(low[k], low[k + 1], top[k + 1], top[k], low[k].clone().add(low[k + 1]).multiplyScalar(0.5).sub(p).addScaledVector(over, 0.01));
    // its rim, and the dark under it
    const face = rise.clone().negate(), inner = arc(0, 0.76); for (let k = 0; k < 4; k++) kit.quad(low[k], low[k + 1], inner[k + 1], inner[k], face);
    kit.material = 'dark'; kit.fan(inner, face); kit.quad(low[0], low[4], top[4], top[0], over.clone().negate());
  }
}

// ── the house ───────────────────────────────────────────────────────

/** The storeys' lines over the street: the wall of stone, each timber wall, the beams that carry the second and the third; the lintel. */
const GROUND: Line = [[0, 0.11], [0.31, 0.03], [0.45, -0.04], [1.43, -0.26], [1.69, -0.35], [2.75, -0.53], [3.6, -0.56]], FIRST: Line = [[0, 0.39], [0.52, 0.31], [1.36, 0.06], [2.4, -0.2], [3.58, -0.41]], SECOND: Line = [[0.02, 0.38], [0.52, 0.29], [1.36, 0.07], [2.4, -0.1], [3.6, -0.24]], THIRD: Line = [[0.06, 0.35], [1.2, 0.2], [2.39, 0.1], [3.62, 0.05]];
const LINTEL: Line = [[0.27, 0.37], [1.2, 0.14], [2.2, -0.09], [3.25, -0.31]], RIM_2: Line = [[-0.03, 0.462], [1.39, 0.11], [2.5, -0.1], [3.66, -0.24]], RIM_3: Line = [[-0.02, 0.427], [1.2, 0.26], [1.92, 0.175], [3.66, 0.09]];
/** The house's plot: the street, the wall of no. 8, the wall to the tip. */
const HINGE = [-0.47, -6.87] as const, EAST = [3.62, 0] as const;
const slant = (a: number, b: number, u0: number, u1: number) => (u: number) => a + (b - a) * (u - u0) / (u1 - u0);
/** Undersides of the lintel and of the two rim beams, as they hang today, and their tops. */
const SOFFIT = slant(1.27, 1.19, 0.27, 3.25), CROWN = slant(1.43, 1.37, 0.27, 3.25), LOW_2 = slant(3.08, 3.06, 0, 3.6), TOP_2 = slant(3.28, 3.26, 0, 3.6), LOW_3 = slant(5.05, 4.99, 0, 3.6), TOP_3 = slant(5.22, 5.18, 0, 3.6), EAVES = 7.12, PITCH = 0.445;
const DOORS: readonly Hole[] = [[0.45, 1.43, 0, 1.25], [1.69, 2.75, 0, 1.22]], WINDOWS = { first: [0.52, 1.36, 2.2, 3.07], second: [0.52, 1.36, 4.05, 5.04], third: [2.39, 3.12, 6.08, 7.06] } as const;

const stateOf = (year: number): State => {
  const age = year < 1700 ? 0 : year < 1850 ? 0.3 : year < 1950 ? 0.5 : 1;
  return { age, year, lime: age === 1 ? 'limeOld' : 'white', wood: 'timber', frame: age === 1 ? 'oxblood' : 'timber', door: age === 1 ? 'doorRed' : 'timber' };
};
/** How deep the ground lies under a wall, at its lowest; not above the street of today. */
const footUnder = (ground: Ground, w: Path, u0: number, u1: number) => Math.min(0, ...[0, 0.25, 0.5, 0.75, 1].map((t) => { const [x, z] = w.at(u0 + (u1 - u0) * t, 0.3); return ground(x - BACK[0], z - BACK[1]); }));

export const casaMedieval: Builder = (kit, it, ground, detail, year) => {
  BACK = HOUSE_AT;
  const s = stateOf(year), alone = it.look?.alone === true, step = [0.5, 9, 9][detail], g = pathOf(GROUND), first = pathOf(FIRST), second = pathOf(SECOND), third = pathOf(THIRD), rim2 = pathOf(RIM_2), rim3 = pathOf(RIM_3), foot = footUnder(ground, g, 0, 3.6), old = s.age === 1;
  // (free, the side goes back from the corner of the stone wall; with the tip beside it only its top shows)
  const gable = pathOf([alone ? GROUND[GROUND.length - 1] : EAST, HINGE], true), long = gable.u[1], party = pathOf([[HINGE[0], HINGE[1]], [0.02, -0.1]], true);
  const roofAt = (z: number) => z > -2.9 ? EAVES + (0.55 - z) * PITCH : EAVES + 3.45 * PITCH + (z + 2.9) * PITCH;

  if (detail === 2) {
    // far off: its body, stepping out, and its roof
    kit.material = s.lime;
    skin(kit, g, [0, 3.6], foot - 0.6, 1.4, [], 9); skin(kit, first, [0, 3.58], 1.4, 3.1, [], 9); skin(kit, second, [0.02, 3.6], 3.1, 5.05, [], 9); skin(kit, third, [0.06, 3.62], 5.05, EAVES, [], 9);
    kit.material = s.door; for (const d of DOORS) plate(kit, g, [d[0], d[1], foot, d[3]], 0.04);
    kit.material = 'timberDark'; plate(kit, second, [0.02, 3.6, 3.07, 3.27], 0.05); plate(kit, third, [0.06, 3.62, 5, 5.2], 0.05);
    kit.material = 'glass'; plate(kit, first, WINDOWS.first, 0.05); plate(kit, second, WINDOWS.second, 0.05); plate(kit, third, WINDOWS.third, 0.05);
  } else {
    // ── the ground floor of stone, limed over but for the jambs
    kit.material = s.lime;
    skin(kit, g, [0, 3.6], Math.min(0, foot) - 0.6, 1.45, [[0.45, 1.43, foot - 0.6, 1.45], [1.69, 2.75, foot - 0.6, 1.45]], step);
    for (const [i, d] of DOORS.entries()) { if (!detail) { kit.material = 'stoneOld'; for (const [u, k] of [[d[0], 1], [d[1], -1]]) kit.quad(on(g, u, foot - 0.3, 0.02), on(g, u, foot - 0.3, -0.2), on(g, u, d[3] + 0.05, -0.2), on(g, u, d[3] + 0.05, 0.02), on(g, u + k, 0).sub(on(g, u, 0))); } boards(kit, g, [d[0], d[1], 0, d[3] + 0.04], foot, 0.15, s.door, detail, 11 + i * 7); }
    kit.material = 'jamb'; bar(kit, g, 0.31, 0.45, foot - 0.3, 1.27, 0, 0.022, { top: false, under: false });
    kit.material = 'stoneOld'; bar(kit, g, 1.43, 1.69, foot - 0.3, 1.25, 0, 0.024, { top: false, under: false });
    // the lintel, in two pieces, and the stones it lies on: a quarter of a round each, the left one limed over
    const beam = pathOf(LINTEL);
    kit.material = 'timberDark'; hewn(kit, beam, 0.27, 0.86, (u) => SOFFIT(u) + 0.02, CROWN, -0.32, 0.005, 3, 1, detail);
    kit.material = old ? 'doorRed' : 'timberDark'; hewn(kit, beam, 0.866, 3.25, SOFFIT, CROWN, -0.32, 0.012, 5, 5, detail);
    if (!detail) for (const [u0, u1, tone, top] of [[0.03, 0.29, s.lime, 1.42], [3.03, 3.27, 'stoneOld', 1.2]] as const) {
      kit.material = tone; const n = 5, r = top - 1.42 + 0.27 + (top < 1.3 ? 0.19 : 0), deep = 0.32, arc = Array.from({ length: n + 1 }, (_, k) => { const a = k / n * Math.PI / 2; return [deep * Math.cos(a), top - r * Math.sin(a)] as const; });
      for (let k = 0; k < n; k++) kit.quad(on(g, u0, arc[k][1], arc[k][0]), on(g, u1, arc[k][1], arc[k][0]), on(g, u1, arc[k + 1][1], arc[k + 1][0]), on(g, u0, arc[k + 1][1], arc[k + 1][0]), away(g, u0).multiplyScalar(arc[k][0] + arc[k + 1][0]).addScaledVector(UP, arc[k][1] + arc[k + 1][1] - 2 * top));
      for (const [u, k] of [[u0, -1], [u1, 1]]) kit.fan([on(g, u, top, 0), ...arc.map(([d, y]) => on(g, u, y, d))], on(g, u + k, 0).sub(on(g, u, 0)));
    }

    // ── the storeys of timber, each on the beam that carries it out over the street
    const under = (up: Path, low: Path, u0: number, u1: number, y: (u: number) => number, tone: string) => { kit.material = tone; const us = cuts(u0, u1, 9, up.u, low.u); for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [us[i], us[i + 1]]; kit.quad(on(low, a, y(a), -0.03), on(low, b, y(b), -0.03), on(up, b, y(b), 0), on(up, a, y(a), 0), DOWN); } };
    kit.material = s.lime;
    const rows = cuts(1.09, 3.1, step, [1.36, 1.4], detail ? [] : [WINDOWS.first[2], WINDOWS.first[3]]);
    skin(kit, first, [0, 0.27], 1.4, 3.1, [], step, rows); skin(kit, first, [0.27, 3.25], 1.36, 3.1, detail ? [] : [WINDOWS.first], step, rows); skin(kit, first, [3.25, 3.58], 1.09, 3.1, [], step, rows);
    under(first, g, 0, 0.27, () => 1.4, s.lime); under(first, g, 3.25, 3.58, () => 1.09, s.lime); under(first, g, 0.27, 3.25, (u) => CROWN(u) - 0.002, 'timberDark');
    kit.material = s.lime; kit.quad(on(g, 3.25, 1.09, -0.02), on(first, 3.25, 1.09), on(first, 3.25, 1.42), on(g, 3.25, 1.42, -0.02), v3(-1, 0, -0.2));
    skin(kit, second, [0.02, 3.6], 3.2, 5.12, detail ? [] : [WINDOWS.second], step); skin(kit, third, [0.06, 3.62], 5.12, EAVES + 0.1, detail ? [] : [WINDOWS.third], step);
    under(rim2, first, 0.02, 3.58, (u) => LOW_2(u) + 0.02, 'timberDark'); under(rim3, second, 0.03, 3.6, (u) => LOW_3(u) + 0.02, 'timberDark');
    kit.material = 'timberDark'; hewn(kit, rim2, -0.03, 3.66, LOW_2, TOP_2, -0.19, 0.004, 13, 8, detail); hewn(kit, rim3, -0.02, 3.66, LOW_3, TOP_3, -0.17, 0, 17, 5, detail);
    // ── its few windows: glass and the red-brown of the frames are of the photographs, boards before them a guess
    const glass = year >= 1800 ? 'glass' : null, leaf = glass ? 'white' : 'timber', one = { frame: s.frame, leaf, glass, rows: 2 };
    casement(kit, first, WINDOWS.first, detail, { ...one, w: 0.115, low: 0.13, head: 0.09, deep: 0.05 });
    casement(kit, second, WINDOWS.second, detail, { ...one, w: 0.115, low: 0.09, head: 0.11, deep: 0.05 });
    casement(kit, third, WINDOWS.third, detail, { ...one, w: 0.125, low: 0.12, head: 0.17, deep: 0.09 });
    if (!detail && glass) { kit.material = s.frame; bar(kit, first, 0.6, 1.28, 2.315, 2.34, 0.02, 0.065); }

    // ── the eaves: a board along the wall, the ends of the rafters, boards, tiles
    kit.material = s.frame; bar(kit, third, 0.06, 3.62, EAVES - 0.03, EAVES + 0.06, 0, 0.035, { top: false });
    if (!detail) for (const u of [0.12, 0.66, 1.24, 1.82, 2.38, 2.94, 3.5]) { const [x, z] = third.at(u, -0.05), far = 0.55 - z - 0.05; kit.beam(P(x, EAVES + 0.03 + far * PITCH, z), P(x + 0.03, EAVES + 0.02, z + far), 0.075, 0.1, UP, [false, true]); }
  }

  // ── the sides of what stands out: on the left before no. 8's wall, on the right back to the corner of the stone wall; the topmost up to the slope of the roof
  const heel = GROUND[GROUND.length - 1];
  for (const [w, y0, y1, foot0] of [[first, 1.4, 3.2, 1.09], [second, 3.2, 5.12, 3.2], [third, 5.12, 0, 5.12]] as const) {
    const [xa, za] = w.at(w.u[0]), [xb, zb] = w.at(w.u[w.u.length - 1]), to = (z: number) => y1 || roofAt(z);
    kit.material = old ? 'limeSmoke' : s.lime; kit.quad(P(xa, y0, za), P(xa, to(za), za), P(xa, to(-0.3), -0.3), P(xa, y0, -0.3), v3(-1, 0, 0));
    kit.material = s.lime; kit.quad(P(xb, foot0, zb), P(xb, to(zb), zb), P(heel[0], to(heel[1]), heel[1]), P(heel[0], foot0, heel[1]), v3(1, 0, 0));
  }

  // (over the front, too, up to the boards)
  if (detail < 2) for (let i = 0; i + 1 < third.u.length; i++) { const [a, b] = [third.u[i], third.u[i + 1]], y = EAVES + 0.09; kit.quad(on(third, a, y), on(third, b, y), on(third, b, roofAt(third.at(b)[1])), on(third, a, roofAt(third.at(a)[1])), away(third, (a + b) / 2)); }

  // ── what stands behind: the wall to no. 8, and the gable, which is seen only as long as the tip is not built over
  kit.material = s.lime;
  const tri = (w: Path, from: number, to: number, low: number) => { const z0 = w.at(0)[1], us = cuts(from, to, 9, [w.u[1] * (-2.9 - z0) / (w.at(w.u[1])[1] - z0)]); for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [us[i], us[i + 1]]; kit.quad(on(w, a, low), on(w, b, low), on(w, b, roofAt(w.at(b)[1])), on(w, a, roofAt(w.at(a)[1])), away(w, (a + b) / 2)); } };
  tri(party, 0, party.u[1], foot - 0.6);
  tri(gable, 0, long, alone ? foot - 0.6 : 7.4);
  // the roof stands a little over the free side; beside the tip it runs up to its wall
  const ridge = EAVES + 3.45 * PITCH + 0.04, boards0 = detail === 2 ? null : 'timber', slope = (z: number) => EAVES + 0.09 + (ridge - EAVES - 0.09) * (0.47 - z) / 3.37, [kx, kz, rx] = alone ? [3.74, -0.64, 2.24] : [3.7, 0, 1.98];
  slab(kit, [P(3.74, EAVES + 0.09, 0.47), P(kx, slope(kz), kz), P(rx, ridge, -2.9), P(-0.24, ridge, -2.9), P(-0.06, EAVES + 0.09, 0.61)], 'tileOld', boards0, [0, 1, 3, 4]);
  slab(kit, [P(-0.24, ridge, -2.9), P(rx, ridge, -2.9), P(HINGE[0], roofAt(HINGE[1]) + 0.04, HINGE[1] - (alone ? 0.08 : 0))], 'tileOld', boards0, [1, 2]);
  if (!detail) eaveTiles(kit, P(-0.04, EAVES + 0.09, 0.61), P(3.78, EAVES + 0.08, 0.47), v3(-0.02, PITCH, -1), 'tilePale', 'tileOld', 5);
  if (detail === 2) return;

  if (year >= 1900) gutter(kit, P(-0.05, EAVES + 0.09, 0.66), P(3.9, EAVES + 0.03, 0.51), detail, old);
  if (detail || s.age < 0.3) return;
  // ── the years on it: what the photographs of 2017 and 2025 show; before them only a little, and that is a guess
  const W1 = [WINDOWS.first], W2 = [WINDOWS.second], W3 = [WINDOWS.third], gaps = DOORS.map((h) => [h[0], h[1], -1, 1.5] as Hole);
  if (!old) {
    stain(kit, second, [1.4, 3.58, 3.4, 5], 3, FAINT.slice(0, s.age < 0.4 ? 1 : 3), { much: 0.45 + 0.4 * s.age, fall: 0.2, holes: W2, cell: 0.16 }); stain(kit, third, [0.1, 2.3, 5.4, 7], 9, FAINT.slice(0, s.age < 0.4 ? 1 : 3), { much: 0.45 + 0.4 * s.age, holes: W3, cell: 0.16 });
    stain(kit, g, [2.78, 3.58, foot, 0.7], 21, ['limeFaint', 'limeCream', 'limeGrey'], { much: 0.6, firm: 'rf', holes: gaps, cell: 0.14 }); return;
  }
  stain(kit, second, [1.38, 3.58, 3.35, 4.98], 3, SAND, { long: 0.8, high: 0.3, fall: 0.22, much: 1.06, holes: W2 });
  stain(kit, third, [0.1, 2.35, 5.45, 7.08], 9, SAND, { long: 0.6, high: 0.3, fall: 0.2, much: 0.98, holes: W3 });
  stain(kit, first, [1.4, 3.58, 1.5, 3.05], 15, ASH.slice(0, 1), { long: 0.9, high: 0.25, much: 0.7, holes: W1, cell: 0.18 });
  // (the mortar was thrown on by hand: its ripples hold the dirt)
  washes(kit, second, [1.5, 3.5, 3.65, 4.8], 22, 33, 'limeSand', { long: 0.26, lie: 9, slope: 0.3, d: 0.0165 }); washes(kit, second, [1.5, 3.5, 3.75, 4.8], 10, 37, 'limeCream', { long: 0.24, lie: 9, slope: 0.3, d: 0.0165 }); washes(kit, third, [0.25, 1.9, 5.7, 6.85], 20, 41, 'limeSand', { long: 0.28, lie: 9, slope: 0.25, d: 0.0175 });
  washes(kit, second, [1.55, 3.45, 3.6, 4.75], 22, 43, 'limeCream', { long: 0.3, lie: 11, slope: 0.3, d: 0.017 }); washes(kit, third, [0.25, 1.9, 5.7, 6.85], 18, 47, 'limeCream', { long: 0.3, lie: 11, slope: 0.25, d: 0.018 });
  // black where the rain runs down the joint with no. 8
  stain(kit, second, [0.02, 0.5, 3.35, 5], 51, ASH, { long: 0.3, high: 0.6, much: 0.95, firm: 'l', holes: W2, cell: 0.1 }); stain(kit, third, [0.06, 0.4, 5.5, 7], 53, ASH.slice(0, 2), { long: 0.25, high: 0.6, much: 0.9, firm: 'lh', cell: 0.1 }); stain(kit, third, [2.2, 3.6, 5.25, 6], 55, ASH.slice(0, 3), { high: 0.3, much: 0.7, firm: 'fr', holes: W3 });
  // damp from the street
  stain(kit, g, [2.76, 3.6, 0, 1.05], 21, ASH, { long: 0.3, high: 0.35, much: 0.74, firm: 'rf', cell: 0.11 }); stain(kit, g, [0.01, 0.31, 0, 0.5], 27, ASH.slice(0, 3), { long: 0.2, high: 0.25, much: 0.95, firm: 'lrf', cell: 0.09 });
  // cracks
  kit.material = 'limeDark';
  for (const [n, line] of ([[[2.02, 4.62], [2.0, 4.2], [1.98, 4], [1.72, 3.75], [1.62, 3.46]], [[0.16, 4.1], [0.24, 4], [0.5, 3.86]], [[3.4, 4.85], [3.36, 4.2], [3.37, 3.5]], [[0.85, 5.42], [1.6, 5.3], [2.2, 5.31], [2.45, 5.36]], [[1.5, 1.52], [2.3, 1.53], [3.2, 1.47]]] as const).entries()) {
    const w = line[0][1] < 3 ? first : line[0][1] < 5 ? second : third, way: [number, number][] = [];
    // (no crack runs straight: a jog every hand's breadth, thin at both ends)
    for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 0.13)); for (let k = i ? 1 : 0; k <= m; k++) { const off = k % m ? (dice(n * 31 + i * 7 + k, 91) - 0.5) * 0.045 : 0; way.push([a[0] + (b[0] - a[0]) * k / m - (b[1] - a[1]) / l * off, a[1] + (b[1] - a[1]) * k / m + (b[0] - a[0]) / l * off]); } }
    for (let i = 0; i + 1 < way.length; i++) { const [a, b] = [way[i], way[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), wide = (k: number) => 0.0012 + 0.0032 * Math.sin(k / (way.length - 1) * Math.PI) * (0.6 + 0.8 * dice(n * 17 + k, 93)), p = (q: readonly [number, number], t: number) => on(w, q[0] - (b[1] - a[1]) / l * t, q[1] + (b[0] - a[0]) / l * t, 0.0215 + wave(w, q[0], q[1])); kit.quad(p(a, wide(i)), p(b, wide(i + 1)), p(b, -wide(i + 1)), p(a, -wide(i)), away(w, a[0])); }
  }
  // the row of iron pins over the second floor's beam
  kit.material = 'timberWorn';
  for (let k = 0; k < 11; k++) { const u = 0.42 + k * 0.302, y = 3.58 - 0.02 * Math.sin(k), n = 6; kit.fan(Array.from({ length: n }, (_, i) => on(second, u + 0.017 * Math.cos(i / n * 6.283), y + 0.02 * Math.sin(i / n * 6.283), 0.022)), away(second, u)); }
  // where the beams have lost their black: brown below, on the right
  stain(kit, rim2, [1.75, 3.64, 3.08, 3.19], 61, ['timberWorn'], { long: 0.9, high: 0.1, much: 1.15, firm: 'rf', cell: 0.055, d: 0.014 }); stain(kit, rim3, [0.3, 3.5, 5.06, 5.19], 63, ['timberWorn'], { long: 1.1, high: 0.05, much: 0.75, firm: 'fh', cell: 0.065, d: 0.012 });
  blot(kit, g, 2.82, 0.78, 0.035, 0.17, 81, 'stoneDark', 0.018); blot(kit, g, 3.42, 0.09, 0.05, 0.06, 83, 'dark', 0.022);
  // things of our own time: an iron air hole, the meter's box, the cables along the beam
  const ring = (r: number, d: number) => Array.from({ length: 12 }, (_, i) => on(g, 0.155 + r * Math.cos(i / 12 * 6.283), 0.55 + r * Math.sin(i / 12 * 6.283), d));
  kit.material = 'iron'; kit.fan(ring(0.098, 0.022), away(g, 0.15)); kit.material = 'dark'; kit.fan(ring(0.062, 0.027), away(g, 0.15)); kit.material = 'iron'; kit.fan(ring(0.036, 0.031), away(g, 0.15));
  kit.material = 'limeGrey'; bar(kit, g, 2.98, 3.21, 0.79, 1.08, 0, 0.1);
  kit.material = 'dark';
  for (const [lift, sag, r] of [[0.06, 0.02, 0.013], [0.02, 0.05, 0.012], [-0.03, 0.04, 0.012], [-0.24, 0.1, 0.01]] as const) pipe(kit, [0, 0.8, 1.6, 2.4, 3.1, 3.68].map((u, i) => { const [x, z] = rim2.at(Math.min(3.66, Math.max(0.02, u)), 0.022 + (lift < -0.1 ? 0.02 : 0)); return P(x, TOP_2(u) + lift - 0.012 * (i % 2) - sag * Math.sin(u / 3.68 * Math.PI), z); }), r, 4, false);
  for (let k = 0; k < 4; k++) pipe(kit, [1.7 + 0.1 * k, 2.5, 3.2, 3.68].map((u, i) => { const [x, z] = rim2.at(Math.min(3.66, u), 0.03 + 0.004 * (k % 2)); return P(x, TOP_2(u) - 0.005 - 0.028 * k - (i ? 0 : 0.03 * dice(k, 3)), z); }), 0.01, 3, false);
};

/** A gutter of half a round, open above, from end to end with its straps. */
function gutter(kit: MeshKit, a: V3, b: V3, detail: Detail, old: boolean) {
  const side = b.clone().sub(a).cross(UP).normalize(), r = 0.085, n = detail ? 3 : 6, at = (p: V3, k: number, R: number) => p.clone().addScaledVector(side, Math.cos(k / n * Math.PI) * R).addScaledVector(UP, -Math.sin(k / n * Math.PI) * R);
  const half = (p: V3, q: V3, R: number) => { for (let k = 0; k < n; k++) { const out = side.clone().multiplyScalar(Math.cos((k + 0.5) / n * Math.PI)).addScaledVector(UP, -Math.sin((k + 0.5) / n * Math.PI)); kit.quad(at(p, k, R), at(q, k, R), at(q, k + 1, R), at(p, k + 1, R), out); if (R === r && !detail) kit.quad(at(p, k, R - 0.006), at(q, k, R - 0.006), at(q, k + 1, R - 0.006), at(p, k + 1, R - 0.006), out.negate()); } };
  kit.material = old ? 'rust' : 'lead'; half(a, b, r);
  const along = b.clone().sub(a); for (const [p, k] of [[a, -1], [b, 1]] as const) kit.fan(Array.from({ length: n + 1 }, (_, i) => at(p, i, r)), along.clone().multiplyScalar(k));
  if (!detail) for (let N = Math.round(a.distanceTo(b) / 0.95), i = 0; i <= N; i++) { const m = a.clone().lerp(b, (i + 0.3) / (N + 0.6)), d = along.clone().normalize().multiplyScalar(0.02); half(m.clone().sub(d), m.clone().add(d), r + 0.008); }
}

// ── the later house at the tip of the block ─────────────────────────────────────────

/** Its wall along the lane, round to the churchyard: below, under the short beam, and above it, where it stands out with the old house. */
const BASE: Line = [[3.45, -0.62], [3.7, -0.57], [5.06, -1.1], [5.85, -1.66], [6.87, -2.47], [7.56, -3.13]], BODY: Line = [[3.45, -0.47], [3.7, -0.42], [5.06, -1.1], [5.85, -1.7], [6.87, -2.46], [7.58, -3.14]], TOP: Line = [[3.5, 0], [3.68, -0.01], [5.06, -1.1], [5.85, -1.69], [6.87, -2.45], [7.58, -3.14]];
/** Over the churchyard: as wide as on today's map, 3.7 m; the photograph has it at about 3.2, so its openings keep their own size and their share of the way along it. */
const NOSE: Line = [[7.58, -3.14], [4.56, -5.32]], TIP_EAVES = 8.05, TIP_RIDGE = 8.87;

export const casaMedievalTip: Builder = (kit, it, ground, detail, year) => {
  BACK = TIP_AT;
  const s = stateOf(year), step = [0.95, 9, 9][detail], base = pathOf(BASE), body = pathOf(BODY), top = pathOf(TOP), nose = pathOf(NOSE, true), foot = footUnder(ground, base, 3.6, 7.5), old = s.age === 1, end = nose.u[1], glazed = year >= 1800;
  const door: Hole = [5.06, 5.92, 0.1, 1.53], low: Hole[] = [[5.13, 5.82, 2.74, 3.77], [6.25, 6.85, 2.75, 3.76]], mid: Hole[] = [[5.17, 5.84, 5.06, 6.03], [6.23, 6.85, 5.06, 6.05]], attic: Hole = [5.3, 5.86, 7.07, 7.92];
  const gate: Hole = [1.13, 2.04, 0.06, 1.56], face: Hole = [0.92, 1.7, 2.72, 3.75], bay: Hole = glazed ? [0.82, 1.74, 4.24, 6.07] : [0.85, 1.71, 5.05, 6.07], loft: Hole = [1.35, 1.99, 7.18, 7.93];
  // the edge of the roof over the churchyard climbs to the ridge, as the photographs show it
  const verge = (u: number) => TIP_EAVES + (TIP_RIDGE - 0.03 - TIP_EAVES) * u / end;

  // ── walls
  kit.material = s.lime;
  if (detail === 2) { skin(kit, body, [3.6, 7.58], foot - 0.6, TIP_EAVES, [], 9); skin(kit, nose, [0, end], foot - 0.6, TIP_EAVES, [], 9); }
  else {
    skin(kit, base, [3.6, 5.06], foot - 0.6, 1.15, [], step); skin(kit, base, [4.98, 7.56], foot - 0.6, 1.7, [door], step);
    // beside the old house its foot stands 15 cm behind its storeys: taken up over the whole bare stretch of wall, for no photograph shows a step
    // (the two parts lap over each other by a hand, so that no seam opens)
    skin(kit, body, [3.6, 5.06], 4, 6.35, [], step); skin(kit, body, [4.98, 7.58], 2.5, 6.35, detail ? [] : [...low, ...mid], step); skin(kit, top, [3.64, 7.58], 6.35, TIP_EAVES, detail ? [] : [attic], step);
    skin(kit, nose, [0, end], foot - 0.6, TIP_EAVES, detail ? [] : [gate, face, bay, loft], step);
    // where one line goes over into the next: smooth, under the lime
    for (const [p, q, y0, y1, from, to] of [[base, body, 1.15, 4, 3.5, 5.06], [base, body, 1.7, 2.55, 4.98, 7.56], [body, top, 6.25, 6.4, 5.06, 7.56]] as const) {
      const us = cuts(from, to, detail ? 9 : 0.36, p.u, q.u), A = (u: number) => on(p, u, y0 - 0.01, 0.002 + wave(p, u, y0)), C = (u: number) => on(q, u, y1 + 0.01, 0.002 + wave(q, u, y1));
      for (let i = 0; i + 1 < us.length; i++) kit.quad(A(us[i]), A(us[i + 1]), C(us[i + 1]), C(us[i]), away(q, (us[i] + us[i + 1]) / 2));
    }
  }
  for (let us = cuts(0, end, 9), i = 0; i + 1 < us.length; i++) kit.tri(on(nose, us[i], TIP_EAVES), on(nose, us[i + 1], TIP_EAVES), on(nose, us[i + 1], verge(us[i + 1])), away(nose, 1));
  // its end over the old house's roof
  const back = pathOf([HINGE, [3.64, 0.01]], true), high0 = TIP_RIDGE - 0.03; kit.material = s.lime; kit.quad(on(back, 0, 5.2), on(back, back.u[1], 6.9), on(back, back.u[1], TIP_EAVES), on(back, 0, high0), away(back, 1));

  // ... and its back, against the next house (there long before that one is drawn)
  { const a = NOSE[1], y = foot - 0.6; kit.quad(P(HINGE[0], y, HINGE[1]), P(a[0], y, a[1]), P(a[0], high0, a[1]), P(HINGE[0], high0, HINGE[1]), v3(0.29, 0, -0.95)); }

  // ── roof: its eaves run straight, the wall bends away under them; it climbs to one level ridge against the next house (the rise towards the back is measured
  // over the old house's roof, about 1 in 9, and over the churchyard, about 1 in 5)
  const e0 = P(3.62, TIP_EAVES + 0.03, 0.126), e1 = P(7.99, TIP_EAVES + 0.03, -2.93), peak = P(4.56, TIP_RIDGE, -5.32), rear = P(HINGE[0] - 0.05, TIP_RIDGE, HINGE[1] + 0.03), tone = 'tileOld', wood = detail === 2 ? null : 'timber';
  // (at the chimney its edge draws back into the wall's face)
  const stack = on(nose, end - 1.55, verge(end - 1.55) + 0.064);
  slab(kit, [e0, e1, P(7.74, TIP_EAVES + 0.03, -3.22), stack, peak], tone, wood, [0, 1, 2]); slab(kit, [e0, peak, rear], tone, wood, [1, 2]);
  if (detail < 2) { kit.material = s.age > 0.8 ? 'stoneDark' : 'timber'; bar(kit, nose, 0, end - 1.55, (u) => verge(u) - 0.1, (u) => verge(u) + 0.03, 0, 0.12); }
  if (!detail) {
    // how high the roof lies: the lower of its two slopes
    const rises = [[e0, e1, peak], [e0, peak, rear]].map(([a, b, c]) => { const n = b.clone().sub(a).cross(c.clone().sub(a)); return (p: V3) => a.y - ((p.x - a.x) * n.x + (p.z - a.z) * n.z) / n.y; }), roof = (p: V3) => Math.min(rises[0](p), rises[1](p));
    eaveTiles(kit, e0.clone().add(v3(0.05, 0, 0.04)), e1.clone().lerp(e0, 0.035), (p) => { const q = p.clone().add(v3(-0.29, 0, -0.41)); return v3(-0.29, roof(q) - roof(p), -0.41); }, 'tilePale', 'tileOld', 61);
  }
  // the broad chimney against the next house: one face with the wall under it
  const crown = (u: number) => 9.4 - 0.03 * (u - end + 1.55);
  kit.material = s.lime; bar(kit, nose, end - 1.55, end - 0.02, verge, crown, -0.45, 0, { top: false, under: false, back: true }); kit.material = 'tileOld'; bar(kit, nose, end - 1.62, end + 0.02, crown, (u) => crown(u) + 0.1, -0.52, 0.08, { back: true });

  // ── openings
  if (detail === 2) { kit.material = 'glass'; for (const h of [...low, ...mid]) plate(kit, body, h, 0.04); plate(kit, nose, face, 0.04); plate(kit, nose, bay, 0.04); kit.material = s.door; plate(kit, nose, gate, 0.04); return; }
  for (const h of low) sash(kit, body, h, detail, s, { stone: old ? 'stoneOld' : 'stone' });
  for (const h of mid) sash(kit, body, h, detail, s);
  sash(kit, nose, face, detail, s, { edge: 0.18, sill: 0.2 });
  const small = { frame: s.frame, leaf: glazed ? 'white' : 'timber', glass: glazed ? 'glass' : null, rows: 1, deep: 0.08 };
  casement(kit, top, attic, detail, { ...small, w: 0.09 }); casement(kit, nose, loft, detail, { ...small, w: 0.09, rows: 2 });
  if (glazed) window2(kit, nose, bay, detail, s); else sash(kit, nose, bay, detail, s);
  // the doors: stone all round, a step, two leaves
  for (const [w, h, edge] of [[base, door, 0.16], [nose, gate, 0.2]] as const) {
    const [u0, u1, y0, y1] = h; kit.material = 'stoneOld';
    if (detail) { kit.material = s.door; plate(kit, w, [u0, u1, foot, y1], 0.03); continue; }
    bar(kit, w, u0 - edge, u0, foot - 0.3, y1, 0, 0.022, { top: false, under: false }); bar(kit, w, u1, u1 + edge, foot - 0.3, y1, 0, 0.022, { top: false, under: false }); bar(kit, w, u0 - edge, u1 + edge, y1, y1 + 0.17, 0, 0.026);
    reveal(kit, w, [u0, u1, foot, y1], -0.24); kit.material = 'stoneOld'; bar(kit, w, u0 - edge, u1 + edge, foot - 0.3, y0, 0, 0.13, { under: false }); bar(kit, w, u0, u1, foot - 0.3, y0, -0.24, 0.01, { ends: false });
    if (w === base && old) glassDoor(kit, w, h); else boards(kit, w, [u0, u1, 0, y1], y0, 0.2, s.door, detail, w === base ? 43 : 47, 0.02);
  }
  // the short beam under what stands out beside the old house, and its underside
  kit.material = 'timberDark'; const rim = pathOf([[3.7, 0.0], [5.06, -1.07]]); bar(kit, rim, 3.7, 5.06, (u) => 6.2 - 0.02 * (u - 3.7), (u) => 6.46 - 0.02 * (u - 3.7), -0.1, 0.03);
  kit.material = 'timberPale'; { const [a, b] = [[3.64, 5.06], [3.64, 5.06]].map((q) => q); kit.quad(on(body, a[0], 6.205, -0.02), on(body, a[1], 6.19, -0.02), on(rim, b[1], 6.19, 0), on(rim, 3.7, 6.205, 0), DOWN); }

  if (year >= 1900) {
    // the rain's way down: from its own gutter, and slantwise from the old house's, into one box and down the corner
    gutter(kit, P(3.66, TIP_EAVES + 0.02, 0.16), P(7.98, TIP_EAVES + 0.02, -2.88), detail, old);
    kit.material = old ? 'rust' : 'lead';
    pipe(kit, [P(3.7, TIP_EAVES - 0.05, 0.12), P(3.72, 6.4, 0.08)], 0.045); pipe(kit, [P(3.88, EAVES - 0.07, 0.5), P(3.76, 6.4, 0.1)], 0.045);
    kit.box(3.73 - BACK[0], 0.08 - BACK[1], 6.3, 6.42, 0.12, 0.1); kit.box(3.73 - BACK[0], 0.08 - BACK[1], 6.18, 6.3, 0.09, 0.075);
    pipe(kit, [P(3.72, 6.2, 0.06), P(3.71, 5.1, 0.05), P(3.7, 3.55, -0.2)], 0.045); kit.material = old ? 'limeOld' : 'lead'; pipe(kit, [P(3.7, 3.55, -0.2), P(3.69, 0.75, -0.42)], 0.047); kit.material = old ? 'rust' : 'iron'; pipe(kit, [P(3.69, 0.75, -0.42), P(3.68, foot - 0.1, -0.45)], 0.05);
  }
  if (detail || s.age < 0.3) return;
  const B = [door], F = [...low, ...mid], N = [gate, face, [bay[0] - 0.05, bay[1] + 0.05, bay[2] - 0.05, bay[3]] as Hole, loft];
  if (!old) { stain(kit, nose, [0, end, 2.4, 7.6], 131, ['limeFaint', 'limeCream', 'limeGrey'], { long: 0.5, high: 0.9, much: 0.3 + 0.5 * s.age, holes: N, cell: 0.2 }); stain(kit, body, [3.72, 5.05, 3.4, 6.1], 135, FAINT.slice(0, s.age < 0.4 ? 1 : 3), { much: 0.4 + 0.4 * s.age, firm: 'l', holes: F, cell: 0.17 }); return; }
  stain(kit, body, [3.72, 5.1, 4.02, 6.2], 101, SAND, { long: 0.45, high: 0.5, fall: 0.2, much: 0.98, firm: 'lhf', holes: F, cell: 0.17 }); stain(kit, body, [5, 7.58, 2, 5], 105, ASH.slice(0, 1), { long: 0.5, high: 0.5, much: 0.6, firm: 'r', holes: F, cell: 0.25 }); stain(kit, top, [3.75, 7.58, 6.5, 8], 107, ASH.slice(0, 2), { long: 0.6, high: 0.35, much: 0.62, firm: 'rh', holes: [attic], cell: 0.2 });
  stain(kit, base, [3.72, 7.56, 0, 1.1], 109, ASH.slice(0, 3), { long: 0.4, high: 0.35, much: 0.6, firm: 'rf', holes: B, cell: 0.22 }); stain(kit, base, [6.2, 7.56, 0, 0.7], 111, ASH, { long: 0.3, high: 0.25, much: 0.7, firm: 'rf', holes: B, cell: 0.12, d: 0.019 });
  // over the churchyard the lime has come off to the old render, and the weather side is black
  stain(kit, nose, [0, end, 3.9, 7.95], 151, ASH, { long: 0.4, high: 1, much: 0.72, firm: 'lrh', holes: N, cell: 0.26 }); stain(kit, nose, [0, end, 0, 2.7], 153, ASH, { long: 0.4, high: 0.5, much: 0.5, firm: 'lrf', holes: N, cell: 0.26 });
  const BARE = ['limeTan', 'limeWarm'], raw = { cell: 0.15, d: 0.02, holes: [gate, face] };
  stain(kit, nose, [0, 0.62, 1.95, 4.3], 141, BARE, { ...raw, long: 0.3, high: 0.6, much: 0.98, firm: 'l' }); stain(kit, nose, [0.7, 2.15, 1.85, 2.62], 143, BARE, { ...raw, long: 0.5, high: 0.25, much: 1.2, holes: [] }); stain(kit, nose, [2.62, 3.72, 1.05, 2.25], 145, BARE, { ...raw, long: 0.8, high: 0.7, much: 1.3 });
  // an air hole in a mended place
  kit.material = 'limeOld'; plate(kit, nose, [2.5, 3.6, foot, 0.88], 0.023); kit.material = 'dark'; kit.fan(Array.from({ length: 10 }, (_, i) => on(nose, 3 + 0.075 * Math.cos(i / 10 * 6.283), 0.62 + 0.085 * Math.sin(i / 10 * 6.283), 0.029)), away(nose, 3));
  // the council's board before the joint, an oar of dark iron (its words are not drawn)
  kit.material = 'iron'; { const c = v3(3.83 - BACK[0], 0, -0.3 - BACK[1]), r = v3(0.86, 0, -0.51), f = v3(0.51, 0, 0.86), q = (a: number, y: number, k: number) => c.clone().addScaledVector(r, a).addScaledVector(UP, y).addScaledVector(f, k * 0.015), shape = [[-0.045, 0.02], [0.045, 0.02], [0.05, 0.9], [0.15, 1.35], [0.19, 1.87], [-0.19, 1.87], [-0.15, 1.35], [-0.05, 0.9]] as const; for (const k of [1, -1]) kit.fan(shape.map(([a, y]) => q(a, y, k)), f.clone().multiplyScalar(k)); for (let i = 0; i < shape.length; i++) { const [a, b] = [shape[i], shape[(i + 1) % shape.length]]; kit.quad(q(a[0], a[1], -1), q(b[0], b[1], -1), q(b[0], b[1], 1), q(a[0], a[1], 1), r.clone().multiplyScalar(b[1] - a[1]).addScaledVector(UP, a[0] - b[0])); } }
  // the name of the street on a plate of lime
  kit.material = 'limeGrey'; bar(kit, body, 6.98, 7.42, 2.95, 3.42, 0, 0.02);
};

/** The door-window over the churchyard, two leaves in a frame of stone, with its step and its iron rail: like those of the 19th century, not dated. */
function window2(kit: MeshKit, w: Path, o: Hole, detail: Detail, s: State) {
  const [u0, u1, y0, y1] = o;
  kit.material = 'stoneOld';
  if (detail) plate(kit, w, [u0 - 0.16, u1 + 0.16, y0, y1 + 0.16], 0.02);
  else { bar(kit, w, u0 - 0.16, u0, y0, y1 + 0.16, 0, 0.02); bar(kit, w, u1, u1 + 0.16, y0, y1 + 0.16, 0, 0.02); bar(kit, w, u0, u1, y1, y1 + 0.16, 0, 0.02, { ends: false }); }
  casement(kit, w, o, detail, { frame: s.frame, w: 0.05, low: 0.03, head: 0.09, leaf: 'white', glass: 'glass', rows: 3, deep: 0.16, proud: 0.005 });
  kit.material = 'stoneOld'; bar(kit, w, u0 - 0.17, u1 + 0.17, y0 - 0.16, y0, 0, 0.36); if (detail) return;
  kit.material = 'iron'; const d = 0.31, a = u0 - 0.13, b = u1 + 0.13, y = y0 + 0.84, top = [on(w, a, y, 0.02), on(w, a, y, d), on(w, b, y, d), on(w, b, y, 0.02)];
  for (const h of [0, -0.74]) for (let i = 0; i < 3; i++) kit.beam(top[i].clone().addScaledVector(UP, h), top[i + 1].clone().addScaledVector(UP, h), 0.03, 0.02, UP);
  for (let k = 0; k <= 10; k++) { const p = on(w, a + (b - a) * k / 10, y, d); kit.beam(p.clone().addScaledVector(UP, -0.74), p, 0.014, 0.014, away(w, a)); }
}
/** Two narrow leaves of wood, glass above and boards below, their paint gone. */
function glassDoor(kit: MeshKit, w: Path, [u0, u1, y0, y1]: Hole) {
  const d = -0.22, mid = (u0 + u1) / 2;
  kit.material = 'glass'; plate(kit, w, [u0, u1, y0, y1], d);
  for (const [a, b] of [[u0, mid - 0.004], [mid + 0.004, u1]]) {
    kit.material = 'doorRed'; for (const [p, q] of [[a, a + 0.07], [b - 0.07, b]]) bar(kit, w, p, q, y0, y1, d, d + 0.045, { top: false, under: false });
    for (const y of [y0 + 0.42, y0 + 0.62]) bar(kit, w, a + 0.07, b - 0.07, y, y + 0.045, d, d + 0.045, { ends: false }); bar(kit, w, a + 0.07, b - 0.07, y1 - 0.07, y1, d, d + 0.045, { ends: false });
    kit.material = 'limeGrey'; plate(kit, w, [a + 0.07, b - 0.07, y0, y0 + 0.42], d + 0.02);
  }
}

/** The two houses on their one place, Rua do Sargento-Mor 4-6 and Adro de Cima 13. */
export const CASA: Record<string, Builder> = { casaMedieval, casaMedievalTip };
/** For the tests: where the front's storeys stand, in the entries' own frame, so that nothing of it can come to hang in the lane unseen. */
export const casaFronts = () => [GROUND, FIRST, SECOND, THIRD].map((line) => line.map(([x, z]) => [x - HOUSE_AT[0], z - HOUSE_AT[1]] as const));
