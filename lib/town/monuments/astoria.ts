import { arcPoints, strip, turned, type Opening } from '../../../src/world3d/landmarks/parts.ts';
import type { MeshKit, V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder } from '../build.ts';
import { rim, upright } from '../glazing.ts';
import { facade, ledge, shaped, round, v3, type Detail, type Facade } from './modernParts.ts';

// The hotel Astoria on the Portagem: Francisco de Oliveira Ferreira, 1925-26. A wedge between the avenue by the river and Rua da Sota, a round
// tower with a dome on its point.
//
// MEASURED. Plan: the outline on today's map (OpenStreetMap), split from the house of the 1940s to its left by the municipal air photograph of
// 2024. Heights: the laser survey of 2024 (cornice of the drum 21.0 m over the avenue, ridge 23.4, foot of the lantern 27) and, for what lies
// between, Street View of 9.2026 (the river side, the tower) and 5.2014 (Rua da Sota), reckoned back through the camera's place: good to 0.2 m.
// SEEN. The forms: the same pictures, and sites/coimbra-timeline/images: portugal-269 (1925-27), coimbra-105, commons-102, portugal-1076 and
// 1008 (1937, mirrored), portugal-905 (1958), makers-51 (1954-70).
// GUESSED. The two upper storeys on Rua da Sota away from the middle; the face of the winged figure and what it holds; the wall to the left,
// blank over the lower house that stood there; the terrace of 1934 behind its first pillars; the colours of 1934 (all its pictures are grey).

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), DEG = Math.PI / 180;
/** Along the river front from the party wall, m -> the model's x. */
const X = (s: number) => s - 14.4;
/** The tower's middle, the radius of its wall. */
const TX = X(24.9), TZ = -3.5, TR = 3.85;
/** Its windows, degrees from the way the front runs on (+x) towards the river (+z); they stand `STEP` apart. */
const EYES = [51, 3.5, -44] as const, STEP = 47.5;
/** The storeys over the avenue: floor of the first, second, third; the great cornice; the drum's; the slates' top. */
const F1 = 5.25, F2 = 9.2, F3 = 12.7, EAVES = 16.3, DRUM = 20.95, SLATES = 19.7;
/** The river front's five axes, its two bays. */
const AXES = [7.75, 10.32, 12.88, 15.45, 18.02].map(X), BAYS = [X(3.15), X(22.55)] as const, BAY = 1.85, OUT = 0.8;
/** The wall on Rua da Sota runs from the back of the party wall to the tower. */
const BACK = -13.3, SLOPE = 0.236, SOTA = 26.5;

type Win = Opening & { fan?: boolean; door?: boolean };
const win = (u: number, half: number, y0: number, spring: number, rise = 0, more: Partial<Win> = {}): Win => ({ u, half, y0, spring, rise, ...more });

/** A flat strip from point to point on a face, seen from both sides: ironwork. */
function ribbon({ kit, at, out }: Facade, a: number, y0: number, b: number, y1: number, w: number, d: number) {
  const l = Math.hypot(b - a, y1 - y0) || 1, p = -(y1 - y0) / l * w / 2, q = (b - a) / l * w / 2, c = [at(a - p, y0 - q, d), at(b - p, y1 - q, d), at(b + p, y1 + q, d), at(a + p, y0 + q, d)] as const;
  kit.quad(...c, out); kit.quad(...c, out.clone().negate());
}
/** A ring of it. */
function hoop(f: Facade, u: number, y: number, r: number, w: number, d: number, n = 8) {
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; ribbon(f, u + Math.cos(a) * r, y + Math.sin(a) * r, u + Math.cos(b) * r, y + Math.sin(b) * r, w, d); }
}
/** A low boss on a face, its middle raised: a medallion, a flower, a knot of leaves. */
function boss({ kit, at }: Facade, u: number, y: number, rx: number, ry: number, d: number, n = 8, d0 = 0) {
  const p = (k: number, t: number, o: number) => at(u + Math.cos(k / n * Math.PI * 2) * rx * t, y + Math.sin(k / n * Math.PI * 2) * ry * t, d0 + o), m = at(u, y, d0 - 1);
  for (let k = 0; k < n; k++) {
    const [a, b, c, e] = [p(k, 1, 0), p(k + 1, 1, 0), p(k + 1, 0.72, d), p(k, 0.72, d)];
    kit.quad(a, b, c, e, a.clone().add(c).multiplyScalar(0.5).sub(m)); kit.tri(e, c, at(u, y, d0 + d * 1.25), c.clone().sub(m));
  }
}
/** A carved bracket under a slab: a scroll, `w` half wide, its top at `y`, `h` high, `o` out. */
function bracket(f: Facade, u: number, w: number, y: number, h: number, o: number, detail: Detail) {
  if (detail === 2) return;
  const { kit, at } = f, side = at(1, 0, 0).sub(at(0, 0, 0));
  const line: [number, number][] = detail ? [[0.1, y - h], [o, y - h * 0.25], [o, y]] : [[0.06, y - h], [o * 0.34, y - h * 0.94], [o * 0.42, y - h * 0.7], [o * 0.55, y - h * 0.5], [o * 0.9, y - h * 0.42], [o, y - h * 0.24], [o, y]];
  for (let i = 0; i + 1 < line.length; i++) {
    const [[d0, y0], [d1, y1]] = [line[i], line[i + 1]];
    kit.quad(at(u - w, y0, d0), at(u + w, y0, d0), at(u + w, y1, d1), at(u - w, y1, d1), f.out.clone().multiplyScalar(y1 - y0 + 0.01).add(v3(0, d0 - d1, 0)));
    for (const s of [-1, 1]) kit.quad(at(u + s * w, y0, 0), at(u + s * w, y0, d0), at(u + s * w, y1, d1), at(u + s * w, y1, 0), side.clone().multiplyScalar(s));
  }
}
/** What fills an opening behind its reveal: two leaves, a light over them, a fan under a round head. */
function sashes(f: Facade, o: Win, d: number, dark = 'white') {
  const { kit, panel } = f, { u, half, y0, spring, rise } = o, l = u - half, r = u + half, round = rise > half * 0.7, cross = round ? spring - 0.05 : y0 + (spring - y0) * 0.6;
  kit.material = dark;
  panel(l, l + 0.07, y0, spring, d); panel(r - 0.07, r, y0, spring, d); panel(l, r, y0, y0 + 0.09, d);
  if (rise) rim(f, o, 8, 0.07, d); else panel(l, r, spring - 0.07, spring, d);
  panel(l, r, cross - 0.05, cross + 0.06, d + 0.02);
  if (round) panel(u - 0.045, u + 0.045, y0, cross, d + 0.01); else upright(f, o, 8, u - 0.045, u + 0.045, y0, d + 0.01);
  if (o.fan) {
    const at = (a: number, t: number) => [u + Math.cos(a) * half * t, spring + Math.sin(a) * rise * t] as const, bar = (a: number, t0: number, t1: number) => { const [p, q] = [at(a, t0), at(a, t1)], nx = -Math.sin(a) * 0.022, ny = Math.cos(a) * 0.022; kit.quad(f.at(p[0] - nx, p[1] - ny, d + 0.01), f.at(q[0] - nx, q[1] - ny, d + 0.01), f.at(q[0] + nx, q[1] + ny, d + 0.01), f.at(p[0] + nx, p[1] + ny, d + 0.01), f.out); };
    for (const a of [30, 60, 90, 120, 150]) bar(a * DEG, a === 90 ? 0 : 0.5, 0.95);
    for (let i = 0; i < 8; i++) { const [a, b] = [i, i + 1].map((k) => k / 8 * Math.PI), [p, q, s, t] = [at(a, 0.47), at(b, 0.47), at(b, 0.53), at(a, 0.53)]; kit.quad(f.at(...p, d + 0.01), f.at(...q, d + 0.01), f.at(...s, d + 0.01), f.at(...t, d + 0.01), f.out); }
    for (const x of [-0.5, 0.5]) panel(u + x * half - 0.03, u + x * half + 0.03, y0, cross, d + 0.005);
  }
  if (o.door) for (const s of [-1, 1]) panel(u + (s < 0 ? -half : 0) + 0.06, u + (s < 0 ? 0 : half) - 0.06, y0, y0 + 0.85, d + 0.015);
}
/** A stretch of wall with its openings (from left to right). */
function wall(f: Facade, u0: number, u1: number, y0: number, y1: number, wins: readonly Win[], matter: string, detail: Detail, depth = 0.26) {
  const { kit } = f;
  kit.material = matter;
  if (detail === 0) { f.wall(u0, u1, y0, y1, [...wins], 8, { depth, reveal: 'stone', back: 'glass' }); for (const o of wins) sashes(f, o, -depth + 0.03); return; }
  f.panel(u0, u1, y0, y1, 0);
  for (const o of wins) {
    kit.material = 'glass';
    if (detail === 2) { f.panel(o.u - o.half * 1.15, o.u + o.half * 1.15, o.y0, o.spring + o.rise * 0.6, 0.12); continue; }
    if (o.rise > 0.3) f.fill(o, 0.07, 4); else f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring + o.rise, 0.07);
    kit.material = 'white'; f.panel(o.u - 0.05, o.u + 0.05, o.y0, o.spring, 0.1);
  }
}
type Trim = { frame?: number; key?: boolean; hood?: boolean; sill?: boolean; ears?: boolean };
/** The dressed stone round an opening. */
function trim(f: Facade, o: Win, { frame = 0.16, key, hood, sill, ears }: Trim, detail: Detail) {
  if (detail === 2) return;
  const { kit, block } = f, { u, half, spring, rise } = o, top = spring + rise, w = half + frame;
  kit.material = 'stone';
  if (detail === 1) { if (rise > 0.3) f.fill({ ...o, half: w, rise: rise + frame }, 0.035, 4); else f.panel(u - w, u + w, o.y0 - (sill ? 0.14 : 0), top + frame, 0.035); if (hood) ledge(f, u - w - 0.1, u + w + 0.1, top + frame + 0.1, top + frame + 0.26, 0.2, detail); return; }
  f.surround(o, frame, 0.06, 8);
  if (ears) for (const s of [-1, 1]) block(Math.min(u + s * w, u + s * (w + 0.12)), Math.max(u + s * w, u + s * (w + 0.12)), o.y0 + (spring - o.y0) * 0.36, o.y0 + (spring - o.y0) * 0.44, 0, 0.08);
  if (sill) { block(u - w - 0.08, u + w + 0.08, o.y0 - 0.16, o.y0, 0, 0.17); block(u - w, u + w, o.y0 - 0.26, o.y0 - 0.16, 0, 0.08); }
  if (key) { block(u - 0.12, u + 0.12, top - 0.02, top + frame + 0.14, 0, 0.17); block(u - 0.17, u + 0.17, top + frame + 0.14, top + frame + 0.22, 0, 0.21); }
  if (hood) {
    f.surround({ u, half: w + 0.04, y0: spring, spring: spring + frame * 0.5, rise: rise + 0.1 }, 0.13, 0.2, 8, false);
    for (const s of [-1, 1]) { const a = u + s * (w + 0.04), b = u + s * (w + 0.3); block(Math.min(a, b), Math.max(a, b), spring + frame * 0.5, spring + frame * 0.5 + 0.13, 0, 0.2); }
  }
}
/** Courses of big stones with open joints, round the arches of the ground floor, whose own stones stand like rays. */
function rustic(f: Facade, u0: number, u1: number, y0: number, y1: number, wins: readonly Win[], shift = 0) {
  const { kit, at } = f, n = Math.round((y1 - y0) / 0.5), h = (y1 - y0) / n, ray = 0.42, moulding = 0.17, D = 0.06;
  kit.material = 'stone';
  for (let i = 0; i < n; i++) {
    const a = y0 + i * h + 0.018, b = y0 + (i + 1) * h - 0.018, gaps: [number, number][] = [];
    for (const o of wins) {
      if (a > o.spring + o.rise + ray || b < o.y0) continue;
      const t = a > o.spring ? Math.sqrt(Math.max(0, 1 - ((a - o.spring) / (o.rise + ray)) ** 2)) * (o.half + ray) : o.half + moulding; if (t > 0.05) gaps.push([o.u - t, o.u + t]);
    }
    let from = u0;
    for (const [l, r] of [...gaps, [u1, u1]]) {
      const w = l - from, k = Math.max(1, Math.round(w / 1.15)), odd = (i + shift) % 2 && k > 1;
      if (w > 0.06) { const cuts = Array.from({ length: k + 1 }, (_, j) => from + w * Math.min(1, Math.max(0, (j - (odd && j && j < k ? 0.45 : 0)) / k))); for (let j = 0; j < k; j++) { const p = cuts[j] + (j ? 0.018 : 0), q = cuts[j + 1] - (j + 1 < k ? 0.018 : 0); if (q - p > 0.03) f.block(p, q, a, b, 0, D); } }
      from = r;
    }
  }
  for (const o of wins) {
    const m = 11, p = (k: number, g: number) => { const a = Math.PI * k / m; return [o.u - Math.cos(a) * (o.half + g), o.spring + Math.sin(a) * (o.rise + g)] as const; };
    for (let k = 0; k < m; k++) { const e = 0.045, c = [p(k + e, moulding), p(k + 1 - e, moulding), p(k + 1 - e, ray), p(k + e, ray)] as const, out = k === (m - 1) / 2 ? D + 0.05 : D; kit.quad(at(...c[0], out), at(...c[1], out), at(...c[2], out), at(...c[3], out), f.out); }
  }
}
/** A stone rail with turned balusters between its posts. */
function balusters(f: Facade, u0: number, u1: number, y: number, h: number, d: number, detail: Detail, step = 0.21) {
  const { kit, at, out } = f, both = (a: number, b: number, y0: number, y1: number, t: number) => { f.panel(a, b, y0, y1, d + t); kit.quad(at(a, y0, d - t), at(b, y0, d - t), at(b, y1, d - t), at(a, y1, d - t), out.clone().negate()); };
  if (detail === 2) return;
  kit.material = 'stone';
  if (detail === 1) { both(u0, u1, y, y + h, 0.08); return; }
  both(u0, u1, y, y + 0.12, 0.1); both(u0, u1, y + h - 0.14, y + h, 0.12);
  for (const [t, top] of [[0.1, y + 0.12], [0.12, y + h]] as const) kit.quad(at(u0, top, d - t), at(u1, top, d - t), at(u1, top, d + t), at(u0, top, d + t), UP);
  for (let i = 0, n = Math.max(1, Math.round((u1 - u0) / step)); i < n; i++) { const p = at(u0 + (i + 0.5) * (u1 - u0) / n, 0, d); turned(kit, p.x, p.z, [[0.035, y + 0.12], [0.072, y + 0.12 + (h - 0.26) * 0.35], [0.03, y + 0.12 + (h - 0.26) * 0.8], [0.05, y + h - 0.14]], 4, Math.PI / 4); }
}
/** Panels of wrought iron between stone posts under a stone coping, as on the long balcony over the ground floor. */
function ironPanel(f: Facade, a: number, b: number, y: number, h: number, d: number) {
  const { kit } = f, y0 = y + 0.16, y1 = y + h - 0.18, m = (a + b) / 2, c = (y0 + y1) / 2, q = Math.min((b - a) / 2, (y1 - y0) / 2);
  kit.material = 'iron';
  ribbon(f, a, y0, b, y0, 0.035, d); ribbon(f, a, y1, b, y1, 0.035, d);
  hoop(f, m, c, q * 0.42, 0.028, d); hoop(f, m, c, q * 0.86, 0.024, d, 10);
  for (const [s, t] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) ribbon(f, m + s * q * 0.3, c + t * q * 0.3, m + s * (b - a) * 0.48, c + t * (y1 - y0) * 0.5, 0.028, d);
}
/** A balcony of iron before one window: its slab on two brackets, a straight rail. */
function balconet(f: Facade, u: number, half: number, y: number, detail: Detail, out = 0.62, high = 0.88) {
  if (detail === 2) return;
  const { kit, at } = f;
  kit.material = 'stone'; f.block(u - half, u + half, y - 0.17, y, 0, out);
  if (detail === 0) for (const s of [-1, 1]) bracket(f, u + s * (half - 0.2), 0.11, y - 0.17, 0.5, out * 0.8, detail);
  kit.material = 'iron';
  if (detail === 1) { f.panel(u - half, u + half, y + high - 0.1, y + high, out - 0.04); return; }
  for (const t of [0.08, high - 0.2, high]) ribbon(f, u - half, y + t, u + half, y + t, t === high ? 0.05 : 0.03, out - 0.05);
  const n = Math.round(half * 2 / 0.13);
  for (let i = 0; i <= n; i++) { const x = u - half + i * 2 * half / n; ribbon(f, x, y, x, y + high, 0.018, out - 0.05); }
  for (let i = 0; i < 4; i++) hoop(f, u + (i - 1.5) * half * 0.48, y + 0.36, half * 0.2, 0.022, out - 0.045);
  for (const s of [-1, 1]) for (const t of [0.08, high]) { const p = [at(u + s * half, y + t - 0.03, 0), at(u + s * half, y + t - 0.03, out - 0.05), at(u + s * half, y + t + 0.02, out - 0.05), at(u + s * half, y + t + 0.02, 0)] as const, side = at(s, 0, 0).sub(at(0, 0, 0)); kit.quad(...p, side); kit.quad(...p, side.negate()); }
}
/** A stone basket with a bellied iron rail before a window of the tower. */
function basket(f: Facade, y: number, detail: Detail) {
  if (detail === 2) return;
  const { kit, at } = f, n = detail ? 4 : 10, half = 0.78, deep = 0.66, p = (k: number, t: number, h: number) => { const a = Math.PI * (1 - k / n); return at(Math.cos(a) * half * t, h, Math.sin(a) * deep * t); }, away = (k: number) => { const a = Math.PI * (1 - (k + 0.5) / n); return at(Math.cos(a), 0, Math.sin(a)).sub(at(0, 0, 0)); };
  const shell: [number, number][] = detail ? [[0.25, y - 0.62], [1, y - 0.12], [1, y]] : [[0.14, y - 0.72], [0.45, y - 0.6], [0.72, y - 0.42], [0.88, y - 0.2], [0.94, y - 0.16], [1, y - 0.1], [1, y]];
  kit.material = 'stone';
  for (let i = 0; i + 1 < shell.length; i++) for (let k = 0; k < n; k++) { const [[a, y0], [b, y1]] = [shell[i], shell[i + 1]]; kit.quad(p(k, a, y0), p(k + 1, a, y0), p(k + 1, b, y1), p(k, b, y1), away(k).multiplyScalar(y1 - y0 + 0.001).add(v3(0, a - b, 0))); }
  kit.fan(Array.from({ length: n + 1 }, (_, k) => p(k, 1, y)), UP);
  if (detail === 0) { bracket(f, 0, 0.12, y - 0.55, 0.42, 0.26, 0); for (let k = 0.5; k < n; k++) { const [a, b, c, d] = [p(k - 0.16, 0.76, y - 0.4), p(k + 0.16, 0.76, y - 0.4), p(k + 0.2, 0.95, y - 0.2), p(k - 0.2, 0.95, y - 0.2)]; kit.quad(a, b, c, d, away(k - 0.5)); } }
  kit.material = 'iron';
  const m = detail ? 4 : 20, q = (k: number, t: number, h: number) => { const a = Math.PI * (1 - k / m); return at(Math.cos(a) * half * t, h, Math.sin(a) * deep * t); }, both = (...c: [V3, V3, V3, V3]) => { const o = c[0].clone().add(c[2]).multiplyScalar(0.5).sub(at(0, y + 0.4, 0)); kit.quad(...c, o); kit.quad(...c, o.clone().negate()); };
  for (let k = 0; k < m; k++) for (const [t, h, w] of detail ? [[0.97, y + 0.88, 0.09]] : [[0.96, y + 0.05, 0.03], [1.05, y + 0.42, 0.025], [0.97, y + 0.86, 0.05]]) both(q(k, t, h), q(k + 1, t, h), q(k + 1, t, h + w), q(k, t, h + w));
  if (detail) return;
  for (let k = 0; k <= m; k++) { const w = 0.05; both(q(k - w, 0.96, y), q(k + w, 0.96, y), q(k + w, 1.05, y + 0.44), q(k - w, 1.05, y + 0.44)); both(q(k - w, 1.05, y + 0.44), q(k + w, 1.05, y + 0.44), q(k + w, 0.97, y + 0.88), q(k - w, 0.97, y + 0.88)); }
}
/** A swag of fruit and leaves hung on a wall, its middle at `y`. */
function cartouche(f: Facade, u: number, y: number) {
  f.kit.material = 'stone';
  boss(f, u, y, 0.27, 0.3, 0.15, 10); boss(f, u, y, 0.13, 0.14, 0.1, 8, 0.15);
  for (const [dy, r] of [[0.42, 0.17], [0.66, 0.13], [0.86, 0.15], [-0.42, 0.15], [-0.64, 0.11], [-0.82, 0.08], [-0.98, 0.05]]) boss(f, u, y + dy, r, 0.13, 0.1, 6);
  for (const s of [-1, 1]) for (const [dx, dy] of [[0.24, 0.32], [0.2, -0.3], [0.22, 0.78]]) boss(f, u + s * dx, y + dy, 0.09, 0.1, 0.07, 5);
}

/** Letters of straight strokes in a box one wide and one high. */
const STROKES: Record<string, readonly (readonly [number, number, number, number])[]> = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]], S: [[0.98, 0.84, 0.72, 1], [0.72, 1, 0.26, 1], [0.26, 1, 0, 0.8], [0, 0.8, 0.12, 0.6], [0.12, 0.6, 0.86, 0.42], [0.86, 0.42, 1, 0.22], [1, 0.22, 0.74, 0], [0.74, 0, 0.24, 0], [0.24, 0, 0, 0.17]],
  T: [[0, 1, 1, 1], [0.5, 0, 0.5, 1]], O: [[0.26, 0, 0, 0.26], [0, 0.26, 0, 0.74], [0, 0.74, 0.26, 1], [0.26, 1, 0.74, 1], [0.74, 1, 1, 0.74], [1, 0.74, 1, 0.26], [1, 0.26, 0.74, 0], [0.74, 0, 0.26, 0]],
  R: [[0, 0, 0, 1], [0, 1, 0.74, 1], [0.74, 1, 1, 0.8], [1, 0.8, 0.74, 0.5], [0.74, 0.5, 0, 0.5], [0.5, 0.5, 1, 0]], I: [[0.5, 0, 0.5, 1]], H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]], E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5], [0, 0, 1, 0]], L: [[0, 0, 0, 1], [0, 0, 1, 0]],
};
function letter(f: Facade, c: string, u: number, y: number, wide: number, high: number, w: number, d0: number, d1: number, back: boolean) {
  const { kit, at, out } = f;
  for (const [a, b, p, q] of STROKES[c] ?? []) {
    let [x0, y0, x1, y1] = [u + (a - 0.5) * wide, y + b * high, u + (p - 0.5) * wide, y + q * high]; const l = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / l, dy = (y1 - y0) / l; x0 -= dx * w * 0.4; y0 -= dy * w * 0.4; x1 += dx * w * 0.4; y1 += dy * w * 0.4;
    const nx = -dy * w / 2, ny = dx * w / 2, c4 = (d: number) => [at(x0 - nx, y0 - ny, d), at(x1 - nx, y1 - ny, d), at(x1 + nx, y1 + ny, d), at(x0 + nx, y0 + ny, d)] as const, F = c4(d1), B = c4(d0), m = at((x0 + x1) / 2, (y0 + y1) / 2, (d0 + d1) / 2);
    kit.quad(...F, out); if (back) kit.quad(...B, out.clone().negate());
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; kit.quad(F[i], F[j], B[j], B[i], F[i].clone().add(B[j]).multiplyScalar(0.5).sub(m)); }
  }
}

/** A tapering limb from one point to another. */
function limb(kit: MeshKit, a: V3, b: V3, ra: number, rb: number, n = 6) {
  const t = b.clone().sub(a).normalize(), p = (Math.abs(t.y) < 0.9 ? v3(0, 1, 0) : v3(1, 0, 0)).cross(t).normalize(), q = t.clone().cross(p), at = (o: V3, r: number, k: number) => o.clone().addScaledVector(p, Math.cos(k / n * Math.PI * 2) * r).addScaledVector(q, Math.sin(k / n * Math.PI * 2) * r);
  for (let k = 0; k < n; k++) { const m = p.clone().multiplyScalar(Math.cos((k + 0.5) / n * Math.PI * 2)).addScaledVector(q, Math.sin((k + 0.5) / n * Math.PI * 2)); kit.quad(at(a, ra, k), at(a, ra, k + 1), at(b, rb, k + 1), at(b, rb, k), m); kit.tri(at(b, rb, k), at(b, rb, k + 1), b, t); }
}
/** The winged figure before the dome, the badge of the insurers A Nacional: a bronze after Alberto Nunes's Genius of Independence on the Restauradores in Lisbon,
 * a youth who breaks his chains and carries the flag (R. Anacleto, quoted in data/cards/hotel-astoria.json); its bearing off portugal-905 (1958). */
function winged(f: Facade, y: number, detail: Detail) {
  if (detail === 2) return;
  const { kit, at } = f, near = detail === 0, n = near ? 9 : 5, o = at(0, 0, 0);
  kit.material = 'bronze';
  turned(kit, o.x, o.z, [[0.4, y], [0.4, y + 0.1]], n);
  turned(kit, o.x, o.z, near ? [[0.36, y + 0.1], [0.3, y + 0.35], [0.26, y + 0.9], [0.29, y + 1.25], [0.2, y + 1.5], [0.26, y + 1.85], [0.24, y + 2.02], [0.09, y + 2.12], [0.08, y + 2.2]] : [[0.34, y + 0.1], [0.27, y + 1.2], [0.22, y + 2], [0.08, y + 2.15]], n);
  turned(kit, o.x, o.z, near ? [[0.05, y + 2.18], [0.13, y + 2.26], [0.15, y + 2.38], [0.12, y + 2.5], [0, y + 2.56]] : [[0.08, y + 2.15], [0.14, y + 2.36], [0, y + 2.55]], n);
  limb(kit, at(-0.22, y + 1.98, 0), at(-0.4, y + 2.42, 0.12), 0.09, 0.07, n - 3); limb(kit, at(-0.4, y + 2.42, 0.12), at(-0.42, y + 2.88, 0.16), 0.07, 0.05, n - 3);
  if (near) for (const [a, b] of [[[-0.42, 2.86], [-0.2, 2.62]], [[-0.2, 2.62], [-0.12, 2.36]]]) limb(kit, at(a[0], y + a[1], 0.2), at(b[0], y + b[1], 0.24), 0.03, 0.03, 4); // (the broken chain)
  limb(kit, at(0.22, y + 1.96, 0), at(0.42, y + 1.55, 0.14), 0.09, 0.07, n - 3); limb(kit, at(0.42, y + 1.55, 0.14), at(0.38, y + 1.3, 0.34), 0.07, 0.05, n - 3);
  limb(kit, at(0.2, y + 2.1, 0.3), at(1.19, y + 0.79, 0.34), 0.035, 0.035, 4);
  if (near) for (const [a, b, c] of [[[-0.2, 1.2], [-0.48, 1.25], [-0.42, 0.55]], [[-0.2, 1.2], [-0.42, 0.55], [-0.22, 0.35]]]) for (const d of [-0.1, -0.14]) kit.tri(at(a[0], y + a[1], d), at(b[0], y + b[1], d), at(c[0], y + c[1], d), f.out.clone().multiplyScalar(d > -0.12 ? 1 : -1)); // (the cloth behind it)
  // the wings: feathers long at the tip, short at the back
  for (const s of [-1, 1]) {
    const root = [0.08, 1.92] as const, tips = near ? [[0.3, 2.12], [0.7, 2.3], [1.12, 2.46], [1.06, 2.24], [0.94, 2.12], [0.88, 1.94], [0.74, 1.84], [0.66, 1.68], [0.5, 1.58], [0.4, 1.46], [0.18, 1.4]] : [[0.5, 2.2], [1.12, 2.46], [0.7, 1.75], [0.18, 1.4]], p = ([a, b]: readonly number[], d: number) => at(s * a, y + b, -0.16 - Math.abs(a) * 0.22 + d);
    for (let i = 0; i + 1 < tips.length; i++) { for (const d of [0.04, -0.04]) kit.tri(p(root, d), p(tips[i], d), p(tips[i + 1], d), f.out.clone().multiplyScalar(d)); if (near) kit.quad(p(tips[i], -0.04), p(tips[i + 1], -0.04), p(tips[i + 1], 0.04), p(tips[i], 0.04), p(tips[i], 0).add(p(tips[i + 1], 0)).multiplyScalar(0.5).sub(p([0.6, 2], 0))); }
  }
}

/** The dome's radius at a height: it stands steep on the drum and closes round. */
const domeAt = (y: number) => { const t = Math.min(1, Math.max(0, (y - 21.4) / 4.9)); return 1.02 + (3.62 - 1.02) * Math.pow(Math.max(0, 1 - t ** 2.15), 0.62); };

function tower(kit: MeshKit, foot: number, detail: Detail, year: number) {
  const near = detail === 0, on = (deg: number, r: number) => facade(kit, TX + Math.cos(deg * DEG) * r, TZ + Math.sin(deg * DEG) * r, Math.cos(deg * DEG), Math.sin(deg * DEG));
  /** the arc that is seen up to the great cornice: from the river front round to Rua da Sota */
  const A0 = 112, A1 = -77, OPEN = 86, // (the balconies begin clear of the bay beside it)
    between = [EYES[0] + STEP / 2, EYES[0] - STEP / 2, EYES[1] - STEP / 2];
  /** a ring of stone round the wall, `o` out of it */
  const ring = (y0: number, y1: number, o: number, i = 0, r = TR, a0 = A0, a1 = A1) => { const n = Math.max(3, Math.round((a0 - a1) / [7.5, 20, 40][detail])); strip(kit, arcPoints(TX, TZ, r + i, r + i, a0 * DEG, a1 * DEG, n), arcPoints(TX, TZ, r + o, r + o, a0 * DEG, a1 * DEG, n), y0, y1, [near, near], detail < 2); }, deck = (y0: number, y1: number, o: number, i = 0) => ring(y0, y1, o, i, TR, OPEN, A1);
  /** a storey: a flat face at each window, narrow ones between */
  const storey = (y0: number, y1: number, half: number, make: (() => Win) | null, matter: string, a0 = A0, a1 = A1, dress?: (f: Facade, w: number, shift: number, o: Win[]) => void) => {
    const stops: [number, number, boolean][] = []; let from = a0;
    const plain = (a: number, b: number) => { const n = Math.max(1, Math.round((a - b) / [9, 24, 48][detail])); for (let i = 0; i < n; i++) stops.push([a + (b - a) * i / n, a + (b - a) * (i + 1) / n, false]); };
    for (const e of EYES) { if (from > e + half + 0.1) plain(from, e + half); stops.push([e + half, e - half, true]); from = e - half; }
    plain(from, a1);
    stops.forEach(([a, b, eye], i) => { const f = on((a + b) / 2, TR * Math.cos((a - b) / 2 * DEG)), w = TR * Math.sin((a - b) / 2 * DEG), o = eye && make ? [make()] : []; wall(f, -w, w, y0, y1, o, matter, detail); dress?.(f, w, i, o); });
  };
  const door = () => win(0, 0.92, 0.3, 3, 0.95, { fan: true });
  storey(foot, F1 - 0.3, 17, door, 'base', A0, A1, near ? (f, w, i, o) => rustic(f, -w, w, 0.1, F1 - 0.32, o, i) : undefined);
  storey(F1 - 0.3, F2, 11, () => win(0, 0.53, F1 + 0.04, 7.85, 0.28), 'plaster');
  storey(F2, F3 - 0.1, 11, () => win(0, 0.53, F2 + 0.06, 11.62, 0.53), 'plaster');
  storey(F3 - 0.1, EAVES, 11, () => win(0, 0.53, F3 + 0.06, 15.2, 0.22), 'plaster');
  // the drum goes all the way round over the roofs
  storey(EAVES, DRUM, 11, () => win(0, 0.5, EAVES + 0.28, 18.75), 'plaster', 51 + STEP * 1.5, 51 + STEP * 1.5 - 360);
  for (const e of EYES) {
    const f = on(e, TR * Math.cos(11 * DEG)), g = on(e, TR * Math.cos(17 * DEG));
    trim(g, door(), { frame: 0.17, key: true }, detail);
    trim(f, win(0, 0.53, F1 + 0.04, 7.85, 0.28), { hood: true, key: true }, detail);
    trim(f, win(0, 0.53, F2 + 0.06, 11.62, 0.53), { frame: 0.13, key: true }, detail);
    if (near) { kit.material = 'stone'; f.surround(win(0, 0.7, 11.5, 11.62, 0.72), 0.13, 0.13, 8, false); }
    trim(f, win(0, 0.53, F3 + 0.06, 15.2, 0.22), { frame: 0.14, key: true, ears: true }, detail);
    // over the great cornice: a square window with a heavy hood on scrolls
    trim(f, win(0, 0.5, EAVES + 0.28, 18.75), { frame: 0.15 }, detail);
    if (detail < 2) { kit.material = 'stone'; ledge(f, -0.86, 0.86, 19.25, 19.45, 0.38, detail); }
    if (near) { for (const s of [-1, 1]) bracket(f, s * 0.68, 0.1, 19.25, 0.72, 0.28, 0); f.block(-0.62, 0.62, 18.98, 19.25, 0, 0.12); boss(f, 0, 19.62, 0.22, 0.2, 0.16, 7, 0.06); for (const s of [-1, 1]) boss(f, s * 0.26, 19.55, 0.14, 0.11, 0.1, 5, 0.04); }
    basket(on(e, TR), F2, detail);
  }
  kit.material = 'stone';
  // the bands between them, the carving
  if (detail < 2) {
    for (const [y, h, o, half] of [[11.42, 0.18, 0.12, 11], [14.92, 0.12, 0.07, 11]] as const) for (const [a, b] of [[A0, 51 + half], [51 - half, 3.5 + half], [3.5 - half, -44 + half], [-44 - half, A1]] as const) ring(y, y + h, o, 0, TR, a, b);
    ring(15.45, 15.6, 0.12); ring(8.98, 9.1, 0.05);
  }
  if (near) for (const a of between) { const f = on(a, TR * 0.998); cartouche(f, 0, 10.75); kit.material = 'stone'; bracket(f, 0, 0.13, F3 - 0.28, 0.62, 0.58, 0); bracket(f, 0, 0.1, 15.45, 0.5, 0.2, 0); boss(f, 0, 14.72, 0.13, 0.17, 0.09, 6); }
  // the balcony over the ground floor: slab on scrolls, posts and iron under one coping
  deck(F1 - 0.3, F1, 1.02); if (near) deck(F1 - 0.42, F1 - 0.3, 0.86);
  const P = 13.57, posts = (n: number, step: number) => Array.from({ length: n }, (_, k) => EYES[1] + (k - (n - 1) / 2) * step);
  if (near) {
    for (const a of posts(13, P)) if (a > A1 + 3 && a < OPEN - 1) { bracket(on(a, TR), 0, 0.17, F1 - 0.42, 0.62, 0.8, 0); }
    for (const a of posts(14, P)) if (a > A1 && a < OPEN) { const f = on(a, TR + 0.88); kit.material = 'stone'; f.block(-0.13, 0.13, F1, F1 + 0.92, -0.13, 0.13); if (a - P > A1 && a - P / 2 > A1) { const g = on(a - P / 2, (TR + 0.88) * Math.cos(P / 2 * DEG)), w = (TR + 0.88) * Math.sin(P / 2 * DEG) - 0.14; ironPanel(g, -w, w, F1, 0.92, 0); } }
    kit.material = 'stone'; on(OPEN - 1.6, TR + 0.88).block(-0.14, 0.14, F1, F1 + 0.92, -0.13, 0.13); deck(F1, F1 + 0.13, 0.99, 0.77); deck(F1 + 0.78, F1 + 0.92, 1.03, 0.73);
  } else if (detail === 1) deck(F1, F1 + 0.9, 0.95, 0.8);
  // the ring of the third floor: iron between posts
  kit.material = 'stone'; deck(F3 - 0.28, F3, 0.8); if (near) deck(F3 - 0.4, F3 - 0.28, 0.5);
  if (near) {
    for (const a of posts(9, STEP / 2)) if (a > A1 && a < OPEN) { const f = on(a, TR + 0.68); kit.material = 'stone'; f.block(-0.13, 0.13, F3, F3 + 0.98, -0.12, 0.12); boss(f, 0, F3 + 1.04, 0.13, 0.1, 0.12, 6); }
    kit.material = 'iron'; for (const t of [0.07, 0.5, 0.92]) deck(F3 + t, F3 + t + 0.035, 0.69, 0.665);
    for (let a = OPEN - 1; a > A1; a -= 2) { const f = on(a, TR + 0.68); ribbon(f, 0, F3, 0, F3 + 0.94, 0.02, 0); }
    for (let a = OPEN - 4; a > A1 + 3; a -= 6) hoop(on(a, TR + 0.685), 0, F3 + 0.72, 0.15, 0.022, 0);
  } else if (detail === 1) { kit.material = 'iron'; deck(F3 + 0.8, F3 + 0.94, 0.7, 0.66); }
  // the great cornice and its stone rail
  kit.material = 'stone'; deck(EAVES - 0.32, EAVES, 0.8); if (near) deck(EAVES - 0.42, EAVES - 0.32, 0.6);
  if (near) for (let a = OPEN - 2; a > A1; a -= 6.5) on(a, TR).block(-0.1, 0.1, EAVES - 0.62, EAVES - 0.42, 0, 0.5);
  if (near) {
    deck(EAVES, EAVES + 0.12, 0.76, 0.56); deck(EAVES + 0.86, EAVES + 1, 0.78, 0.54);
    for (const a of posts(9, STEP / 2)) if (a > A1 && a < OPEN) on(a, TR + 0.66).block(-0.17, 0.17, EAVES, EAVES + 1.05, -0.15, 0.15);
    for (let a = OPEN - 2; a > A1; a -= 2.75) { const x = TX + Math.cos(a * DEG) * (TR + 0.66), z = TZ + Math.sin(a * DEG) * (TR + 0.66); turned(kit, x, z, [[0.035, EAVES + 0.12], [0.075, EAVES + 0.38], [0.03, EAVES + 0.7], [0.05, EAVES + 0.86]], 4, Math.PI / 4); }
  } else if (detail === 1) deck(EAVES, EAVES + 1, 0.74, 0.6);
  // the drum's own cornice, a low rim with little teeth over it
  const whole = [180, -180] as const;
  ring(19.95, 20.1, 0.1, 0, TR, ...whole); ring(DRUM - 0.38, DRUM, 0.52, 0, TR, ...whole); if (near) ring(DRUM - 0.5, DRUM - 0.38, 0.38, 0, TR, ...whole);
  if (near) for (let k = 0; k < 44; k++) on(k * 360 / 44, TR).block(-0.1, 0.1, DRUM - 0.78, DRUM - 0.5, 0, 0.32);
  kit.fan(arcPoints(TX, TZ, TR, TR, 0, Math.PI * 2, [40, 16, 8][detail]).slice(1).map(([x, z]) => v3(x, DRUM, z)), UP);
  if (detail < 2) ring(DRUM, 21.4, 0.02, -0.3, TR - 0.12, ...whole);
  if (near) for (let k = 0; k < 40; k++) on(k * 9, TR - 0.24).block(-0.14, 0.14, 21.4, 21.54, -0.14, 0.13);

  // ---- the dome: ten ribs, an eye in each field but the one where the figure stands ----
  const n = [40, 20, 10][detail], m = [12, 5, 3][detail], line = Array.from({ length: m + 1 }, (_, i): [number, number] => { const y = 21.4 + 4.9 * Math.sin(i / m * Math.PI / 2); return [domeAt(y), y]; });
  kit.material = year < 1935 ? 'stoneOld' : 'stoneDark'; // (light on the pictures of the twenties, dark between its ribs since the war)
  turned(kit, TX, TZ, [[3.62, DRUM], ...line], n, (EYES[1] + 18) * DEG);
  kit.material = 'stone';
  if (detail < 2) for (let k = 0; k < 10; k++) {
    const a = (EYES[1] + 18 + k * 36) * DEG, c = Math.cos(a), s = Math.sin(a), p = ([r, y]: [number, number], w: number, o: number) => v3(TX + c * (r + o) - s * w, y + o * 0.35, TZ + s * (r + o) + c * w);
    for (let i = 0; i < m; i++) { const [q, t] = [line[i], line[i + 1]], w0 = 0.17 - 0.07 * i / m, w1 = 0.17 - 0.07 * (i + 1) / m, o = 0.09; kit.quad(p(q, -w0, o), p(q, w0, o), p(t, w1, o), p(t, -w1, o), v3(c, 0.4, s)); if (near) for (const g of [-1, 1]) kit.quad(p(q, g * w0, -0.05), p(q, g * w0, o), p(t, g * w1, o), p(t, g * w1, -0.05), v3(-s * g, 0, c * g)); }
  }
  if (detail < 2) for (let k = 1; k < 10; k++) {
    const y = 23.95, f = on(EYES[1] + k * 36, domeAt(y) + 0.2), R = 0.32;
    kit.material = 'stone';
    if (!near) { f.block(-0.4, 0.4, y - 0.5, y + 0.6, -0.8, 0.02); kit.material = 'dark'; f.panel(-0.24, 0.24, y - 0.24, y + 0.24, 0.05); continue; }
    shaped(f, 0, [[0.3, y - 0.62], [0.5, y - 0.5], [0.46, y - 0.2], [0.52, y + 0.28], [0.36, y + 0.5], [0.16, y + 0.6], [0.2, y + 0.78], [0.08, y + 0.98]], -0.9, 0);
    for (let i = 0; i < 12; i++) { const [a, b] = [i, i + 1].map((q) => q / 12 * Math.PI * 2), c = (t: number, r: number, d: number) => f.at(Math.cos(t) * r, y + Math.sin(t) * r, d); kit.quad(c(a, R, 0.1), c(b, R, 0.1), c(b, R + 0.11, 0.1), c(a, R + 0.11, 0.1), f.out); kit.quad(c(a, R + 0.11, 0), c(b, R + 0.11, 0), c(b, R + 0.11, 0.1), c(a, R + 0.11, 0.1), c((a + b) / 2, 1, 0).sub(c(0, 0, 0))); }
    for (const s of [-1, 1]) { boss(f, s * 0.46, y + 0.34, 0.14, 0.14, 0.12, 6); boss(f, s * 0.42, y - 0.5, 0.13, 0.12, 0.1, 6); }
    boss(f, 0, y + 0.62, 0.16, 0.15, 0.16, 7); boss(f, 0, y - 0.56, 0.2, 0.1, 0.1, 6);
    kit.material = 'dark'; f.kit.fan(Array.from({ length: 12 }, (_, i) => f.at(Math.cos(i / 6 * Math.PI) * R, y + Math.sin(i / 6 * Math.PI) * R, 0.03)), f.out);
  }
  // the pedestal between two scrolls, and the figure on it: on the pictures from 1925 to 1958, gone from Street View of 2014; lost in the works of 2002, R. Anacleto supposes (portugal-373 of 1967 does not tell: from there the dome hides it)
  {
    const f = on(EYES[1], 3.35);
    kit.material = 'stone';
    if (near) {
      shaped(f, 0, [[0.62, DRUM], [0.62, 21.3], [0.5, 21.45], [0.46, 22.3], [0.6, 22.45], [0.68, 22.8], [0.68, 23]], -1.1, 0.28); boss(f, 0, 22.62, 0.24, 0.16, 0.1, 6, 0.28);
      // a broken gable at its foot: each half rises in a quarter round and rolls up beside it
      for (const s of [-1, 1]) {
        const p = (k: number, t: number, d: number) => { const a = k / 7 * Math.PI / 2; return f.at(s * (0.72 + Math.cos(a) * (0.68 - t)), DRUM + Math.sin(a) * (0.92 - t), d); }, o = f.at(s * 0.72, DRUM, 0);
        for (let k = 0; k < 7; k++) { const m = p(k + 0.5, 0, 0).sub(o); kit.quad(p(k, 0, 0.3), p(k + 1, 0, 0.3), p(k + 1, 0.2, 0.3), p(k, 0.2, 0.3), f.out); kit.quad(p(k, 0, -1), p(k + 1, 0, -1), p(k + 1, 0, 0.3), p(k, 0, 0.3), m); kit.quad(p(k, 0.2, -1), p(k + 1, 0.2, -1), p(k + 1, 0.2, 0.3), p(k, 0.2, 0.3), m.clone().negate()); }
        boss(f, s * 0.68, DRUM + 0.8, 0.17, 0.17, 0.12, 8, 0.3);
      }
    }
    else if (detail === 1) f.block(-0.7, 0.7, DRUM, 23, -1.1, 0.28);
    if (year < 2002) winged(on(EYES[1], 3.28), 23, detail);
  }
  // the lantern: a ring of scrolls round a dark core, a crown, a bulb
  const L = 26.3, sides = [16, 8, 5][detail];
  kit.material = 'stone';
  turned(kit, TX, TZ, near ? [[1.02, L - 0.2], [1.24, L], [1.24, L + 0.16], [1.05, L + 0.24]] : [[1.15, L - 0.2], [1.15, L + 0.2]], sides);
  if (near) {
    kit.material = 'dark'; turned(kit, TX, TZ, [[0.46, L + 0.2], [0.46, L + 1.15]], 10);
    kit.material = 'stone'; for (let k = 0; k < 10; k++) { const f = on(k * 36, 0.44); shaped(f, 0, [[0.09, L + 0.22], [0.09, L + 1.1]], 0, 0.24); boss(f, 0, L + 0.38, 0.1, 0.14, 0.12, 5, 0.24); boss(f, 0, L + 0.98, 0.1, 0.12, 0.16, 5, 0.24); }
    turned(kit, TX, TZ, [[0.6, L + 1.02], [0.8, L + 1.1], [1.04, L + 1.2], [1.08, L + 1.3], [0.92, L + 1.38], [0.86, L + 1.5], [0.9, L + 1.6]], 16);
    for (let k = 0; k < 10; k++) boss(on(k * 36 + 18, 0.86), 0, L + 1.6, 0.17, 0.2, 0.14, 6);
    turned(kit, TX, TZ, [[0.88, L + 1.6], [0.74, L + 1.72], [0.66, L + 1.95], [0.42, L + 2.2], [0.2, L + 2.36], [0.13, L + 2.46], [0.24, L + 2.56], [0.2, L + 2.68], [0.06, L + 2.76], [0, L + 3]], 12);
  } else turned(kit, TX, TZ, [[0.6, L + 0.2], [0.6, L + 1.1], [1, L + 1.25], [0.85, L + 1.6], [0.3, L + 2.3], [0, L + 2.9]], sides);

  // the name along the rail: on the pictures from the opening to 1958; today's stands on the roof
  if (year < 1962 && detail < 2) { kit.material = 'white'; [...'ASTORIA'].forEach((c, i) => letter(on(58 - i * 16, TR + 0.84), c, 0, EAVES + 0.02, c === 'I' ? 0.5 : 0.8, 1.14, 0.17, 0, 0.1, false)); }
}

/** One of the two bays of the river front: a gate, a pair of windows, one wide window, one between pairs of columns, a gabled window in the slates. */
function bay(kit: MeshKit, x: number, foot: number, detail: Detail) {
  const f = facade(kit, x, OUT, 0, 1), near = detail === 0, { block } = f, B = BAY, stone = () => { kit.material = 'stone'; };
  const pair = [-0.68, 0.68].map((u) => win(u, 0.45, F1 + 0.25, 8.2, 0.22)), wide = win(0, 0.9, 9.68, 11.5, 0.76), high = win(0, 0.78, 13.2, 15, 0.26);
  // the gate: a deep arch of big stones, the glazed door within
  const gate = win(0, 1.22, 0, 3.32, 1.36), inner = win(0, 0.86, 0.05, 3.3, 0.92, { fan: true, door: true });
  if (near) {
    kit.material = 'base'; f.wall(-B, B, foot, F1 - 0.1, [gate], 10, { depth: 0.5, reveal: 'stone', back: 'stone' });
    const g = facade(kit, x, OUT - 0.5, 0, 1); kit.material = 'glass'; g.fill(inner, 0.02, 8); sashes(g, inner, 0.05); kit.material = 'stone'; g.surround(inner, 0.12, 0.09, 8);
    rustic(f, -B, B, 0.1, F1 - 0.14, [{ ...gate, half: gate.half - 0.1, rise: gate.rise - 0.1 }]);
    stone(); for (const s of [-1, 1]) { boss(f, s * 1.5, 3.18, 0.24, 0.24, 0.14, 7, 0.06); block(s * 1.5 - 0.28, s * 1.5 + 0.28, 3.4, 3.55, 0.06, 0.26); boss(f, s * 1.5, 2.86, 0.12, 0.18, 0.1, 6, 0.06); }
  } else wall(f, -B, B, foot, F1 - 0.1, [{ ...gate, rise: gate.rise }], 'base', detail);
  wall(f, -B, B, F1 - 0.1, 9.3, pair, 'plaster', detail); wall(f, -B, B, 9.3, 12.75, [wide], 'plaster', detail); wall(f, -B, B, 12.75, EAVES, [high], 'plaster', detail);
  // its two sides
  kit.material = 'plaster';
  for (const s of [-1, 1]) kit.quad(v3(x + s * B, foot, 0), v3(x + s * B, foot, OUT), v3(x + s * B, EAVES, OUT), v3(x + s * B, EAVES, 0), v3(s, 0, 0));
  stone();
  if (detail === 2) { f.block(-B - 0.3, B + 0.3, EAVES - 0.3, EAVES, 0, 0.6); }
  else {
    // over the gate: a sill of stone, solid at its ends, turned balusters between
    ledge(f, -B - 0.24, B + 0.24, F1 - 0.12, F1 + 0.18, 0.42, detail); if (near) { block(-B - 0.1, B + 0.1, F1 - 0.26, F1 - 0.12, 0, 0.24); }
    for (const s of [-1, 1]) block(s > 0 ? 1.2 : -B, s > 0 ? B : -1.2, F1 + 0.18, F1 + 1.12, 0, 0.3);
    balusters(f, -1.2, 1.2, F1 + 0.18, 0.94, 0.18, detail); if (near) { block(-0.12, 0.12, F1 + 0.18, F1 + 1.2, 0, 0.36); block(-B - 0.06, B + 0.06, F1 + 1.12, F1 + 1.24, 0, 0.36); }
    // the pair under one low gable
    for (const o of pair) trim(f, o, { frame: 0.12 }, detail);
    if (near) {
      block(-0.12, 0.12, F1 + 1.2, 8.35, 0, 0.14); bracket(f, 0, 0.13, 8.72, 0.5, 0.26, 0); for (const s of [-1, 1]) { bracket(f, s * 1.36, 0.13, 8.72, 0.62, 0.28, 0); boss(f, s * 1.36, 8.02, 0.11, 0.18, 0.1, 6); }
    }
    ledge(f, -1.62, 1.62, 8.72, 8.88, 0.36, detail); shaped(f, 0, near ? [[1.62, 8.88], [1.3, 8.96], [0.9, 9.12], [0.5, 9.3], [0, 9.36]] : [[1.62, 8.88], [0, 9.36]], 0, 0.28);
    if (near) { for (const [u, y, r] of [[0, 9.05, 0.2], [-0.38, 9.02, 0.15], [0.38, 9.02, 0.15], [-0.72, 8.98, 0.1], [0.72, 8.98, 0.1]]) boss(f, u, y, r, r * 0.8, 0.12, 6, 0.28); }
    // the wide window, its parapet of open rings
    block(-1.32, 1.32, 9.46, 9.64, 0, 0.58); if (near) { block(-1.2, 1.2, 9.36, 9.46, 0, 0.42); }
    if (near) { for (const s of [-1, 1]) block(s * 1.2 - 0.12, s * 1.2 + 0.12, 9.64, 10.42, 0.36, 0.58); block(-1.1, 1.1, 9.64, 9.74, 0.4, 0.54); block(-1.36, 1.36, 10.3, 10.44, 0.34, 0.6); for (let i = 0; i < 5; i++) { const u = (i - 2) * 0.44; for (const t of [0.42, 0.52]) hoop(f, u, 10.02, 0.2, 0.09, t, 10); boss(f, u + 0.22, 10.02, 0.07, 0.2, 0.05, 4, 0.47); } } else f.block(-1.32, 1.32, 9.64, 10.42, 0.36, 0.56);
    trim(f, wide, { frame: 0.15, key: true }, detail); if (near) { f.surround({ ...wide, half: 1.08, rise: 0.96 }, 0.14, 0.14, 8, false); for (const s of [-1, 1]) { block(s * 1.15 - 0.17, s * 1.15 + 0.17, 11.34, 11.5, 0, 0.18); bracket(f, s * 1.15, 0.1, 11.34, 0.42, 0.14, 0); block(s > 0 ? 1.32 : -B, s > 0 ? B : -1.32, 11.36, 11.5, 0, 0.1); } }
    // the third floor between pairs of columns under the great cornice
    ledge(f, -B - 0.2, B + 0.2, 12.86, 13.12, 0.62, detail); if (near) block(-B - 0.06, B + 0.06, 12.7, 12.86, 0, 0.42);
    for (const s of [-1, 1]) {
      block(s > 0 ? 1.02 : -B - 0.02, s > 0 ? B + 0.02 : -1.02, 13.12, 13.95, 0, 0.5);
      for (const u of [1.22, 1.64]) { const p = f.at(s * u, 0, 0.27); turned(kit, p.x, p.z, near ? [[0.17, 13.95], [0.17, 14.02], [0.13, 14.08], [0.125, 14.5], [0.105, 15.14], [0.1, 15.18], [0.13, 15.3], [0.19, 15.42], [0.19, 15.46]] : [[0.14, 13.95], [0.12, 15.46]], near ? 10 : 5); if (near) for (const q of [45, 135, 225, 315]) boss(facade(kit, p.x + Math.cos(q * DEG) * 0.12, p.z + Math.sin(q * DEG) * 0.12, Math.cos(q * DEG), Math.sin(q * DEG)), 0, 15.32, 0.07, 0.1, 0.07, 4); }
      block(s > 0 ? 0.98 : -B - 0.04, s > 0 ? B + 0.04 : -0.98, 15.46, 15.86, 0, 0.5);
    }
    balusters(f, -1.02, 1.02, 13.12, 0.84, 0.34, detail); trim(f, high, { frame: 0.13, key: true }, detail);
    ledge(f, -B - 0.42, B + 0.42, EAVES - 0.3, EAVES, 1.05, detail); if (near) { block(-B - 0.2, B + 0.2, EAVES - 0.42, EAVES - 0.3, 0, 0.8); for (let i = 0; i < 9; i++) { const u = (i - 4) * 0.48; block(u - 0.09, u + 0.09, EAVES - 0.62, EAVES - 0.42, 0, 0.72); } }
  }
  // over the cornice: a window between leaning piers, a broken gable with its crown
  const top = -0.55, T = facade(kit, x, OUT + top, 0, 1), eye = win(0, 0.72, 17.15, 18.4, 0.5);
  kit.material = 'plaster';
  if (detail < 2) {
    shaped(f, 0, [[1.78, EAVES], [1.72, 17.3], [1.5, 20.05]], -2.9, top, true);
    kit.material = 'glass'; T.fill(eye, 0.02, near ? 8 : 4); if (near) sashes(T, eye, 0.05); trim(T, eye, { frame: 0.16, key: true, ears: near }, near ? 0 : 2);
    stone();
    if (near) {
      for (const s of [-1, 1]) { T.block(s > 0 ? 1.12 : -1.62, s > 0 ? 1.62 : -1.12, EAVES, 17.5, 0, 0.18); T.block(s * 1.3 - 0.2, s * 1.3 + 0.2, 17.5, 19.9, 0, 0.1); bracket(T, s * 1.3, 0.17, 20.05, 0.7, 0.3, 0); boss(T, s * 1.3, 18.9, 0.13, 0.26, 0.08, 6, 0.1); }
      boss(T, 0, 19.55, 0.3, 0.24, 0.16, 8); for (const s of [-1, 1]) boss(T, s * 0.4, 19.42, 0.18, 0.13, 0.1, 6);
    }
    shaped(f, 0, near ? [[0, 20.05], [1.7, 20.05], [1.86, 20.18], [1.86, 20.34], [1.62, 20.5], [1.2, 20.86], [0.86, 21.02], [0.86, 21.16]] : [[0, 20.05], [1.86, 20.05], [1.86, 20.34], [0.86, 21.1]], -2.9, top + 0.42, true);
    if (near) { shaped(f, 0, [[0.72, 21.16], [0.66, 21.6], [0.84, 21.6], [0.84, 21.84]], -1.6, top + 0.3, true); const c = facade(kit, x, OUT + top + 0.3, 0, 1); boss(c, 0, 21.36, 0.24, 0.18, 0.12, 7); for (const s of [-1, 1]) { boss(c, s * 0.5, 21.38, 0.13, 0.16, 0.1, 6); boss(c, s * 1.2, 20.62, 0.24, 0.2, 0.14, 7, 0.1); } } else f.block(-0.8, 0.8, 21.1, 21.84, -1.6, top + 0.3);
    // the rail before it
    for (const s of [-1, 1]) f.block(s * 1.9 - 0.2, s * 1.9 + 0.2, EAVES, 17.2, 0.36, 0.76);
    balusters(f, -1.7, 1.7, EAVES, 0.82, 0.56, detail); if (near) for (const s of [-1, 1]) { const p = f.at(s * 1.9, 0, 0.56); turned(kit, p.x, p.z, [[0.14, 17.2], [0.2, 17.36], [0.1, 17.56], [0, 17.7]], 7); }
  } else { shaped(f, 0, [[1.8, EAVES], [1.7, 20.4], [0.8, 21.5]], -2.9, top); kit.material = 'glass'; f.panel(-0.8, 0.8, 17, 18.8, top + 0.1); }
}

/** The long front to the river. */
function river(kit: MeshKit, foot: number, detail: Detail) {
  const f = facade(kit, 0, 0, 0, 1), near = detail === 0, { block } = f, L = -14.4, R = X(23.4), a = BAYS[0] + BAY, b = BAYS[1] - BAY, stone = () => { kit.material = 'stone'; };
  const arches = [9, 12.88, 16.76].map((s) => win(X(s), 1.12, 0.45, 2.98, 1.16, { fan: true }));
  const first = AXES.map((u) => win(u, 0.52, F1 + 0.04, 7.95, 0.22)), second = AXES.map((u, i) => win(u, 0.52, i % 2 ? F2 + 0.04 : 10.12, 11.5, 0.52)), third = AXES.map((u, i) => win(u, 0.52, i % 4 ? F3 + 0.04 : 13.3, 14.95, 0.14));
  // the strip beside the left bay, the wall between the bays, the bit up to the tower
  const plain = (y0: number, y1: number, matter: string, wins: readonly Win[]) => { for (const [u0, u1, w] of [[L, BAYS[0] - BAY, []], [a, b, wins], [BAYS[1] + BAY, R, []]] as const) if (u1 > u0) wall(f, u0, u1, y0, y1, w, matter, detail); };
  plain(foot, F1 - 0.3, 'base', arches); plain(F1 - 0.3, F2, 'plaster', first); plain(F2, F3 - 0.1, 'plaster', second); plain(F3 - 0.1, EAVES, 'plaster', third);
  stone();
  if (near) { rustic(f, L, BAYS[0] - BAY, 0.1, F1 - 0.32, []); rustic(f, a, b, 0.1, F1 - 0.32, arches); }
  for (const o of arches) { trim(f, o, { frame: 0.17 }, detail); if (near) { stone(); bracket(f, o.u, 0.2, F1 - 0.42, 0.7, 0.78, 0); boss(f, o.u, 4.32, 0.3, 0.18, 0.16, 8, 0.06); for (const s of [-1, 1]) boss(f, o.u + s * 0.4, 4.22, 0.2, 0.11, 0.12, 6, 0.06); block(o.u - 1.35, o.u + 1.35, 0.3, 0.45, 0, 0.18); } }
  if (detail === 2) { ledge(f, a, b, F1 - 0.3, F1 + 0.8, 0.9, 2); ledge(f, L, R, EAVES - 0.4, EAVES, 0.7, 2); }
  else {
    const edges = [a + 0.12, ...[0, 1, 2, 3].map((i) => (AXES[i] + AXES[i + 1]) / 2), b - 0.12], slab0 = a + 0.1, slab1 = b - 0.1;
    // the long balcony
    ledge(f, slab0, slab1, F1 - 0.3, F1, 1, detail); if (near) block(slab0 + 0.1, slab1 - 0.1, F1 - 0.42, F1 - 0.3, 0, 0.84);
    if (near) {
      const n = 10, w = slab1 - slab0 - 0.6; for (let i = 0; i < n; i++) { const u = slab0 + 0.3 + w * i / (n - 1); if (!arches.some((o) => Math.abs(o.u - u) < 0.42)) bracket(f, u, 0.17, F1 - 0.42, 0.62, 0.78, 0); }
      const m = 16, q = slab1 - slab0 - 0.3; for (let i = 0; i <= m; i++) { const u = slab0 + 0.15 + q * i / m; stone(); block(u - 0.13, u + 0.13, F1, F1 + 0.92, 0.72, 0.98); if (i < m) ironPanel(f, u + 0.14, u + q / m - 0.14, F1, 0.92, 0.85); }
      stone(); for (const [y0, y1, p, r] of [[F1, F1 + 0.13, 0.74, 0.96], [F1 + 0.78, F1 + 0.92, 0.7, 1]] as const) { block(slab0, slab1, y0, y1, p, r); kit.quad(f.at(slab0, y0, p), f.at(slab1, y0, p), f.at(slab1, y1, p), f.at(slab0, y1, p), v3(0, 0, -1)); }
    } else { f.block(slab0, slab1, F1, F1 + 0.9, 0.78, 0.92); kit.quad(f.at(slab0, F1, 0.78), f.at(slab1, F1, 0.78), f.at(slab1, F1 + 0.9, 0.78), f.at(slab0, F1 + 0.9, 0.78), v3(0, 0, -1)); }
    // flat piers up two storeys to a band where the arches spring
    for (const u of edges) { const w = u === edges[0] || u === edges[5] ? 0.2 : 0.42; block(u - w, u + w, F1, 11.32, 0, 0.07); if (near) { block(u - w - 0.05, u + w + 0.05, 11.32, 11.5, 0, 0.17); block(u - w - 0.02, u + w + 0.02, 11.12, 11.2, 0, 0.11); } }
    AXES.forEach((u, i) => {
      trim(f, first[i], { frame: 0.15, hood: true, key: true }, detail); trim(f, second[i], { frame: 0.12, key: true, sill: i % 2 === 0 }, detail); trim(f, third[i], { frame: 0.14, sill: i % 4 === 0 }, detail);
      stone();
      if (near) f.surround(win(u, 0.74, 11.4, 11.5, 0.76), 0.13, 0.13, 8, false);
      if (i % 2) balconet(f, u, 0.84, F2, detail); else if (near) { block(u - 0.7, u + 0.7, 9.2, 9.34, 0, 0.2); block(u - 0.62, u + 0.62, 9.1, 9.2, 0, 0.12); for (const q of [-0.4, 0, 0.4]) block(u + q - 0.14, u + q + 0.14, 9.46, 9.74, 0, 0.05); }
    });
    // the balcony of the third floor, before the three windows in the middle
    ledge(f, edges[1] - 0.24, edges[4] + 0.24, F3 - 0.25, F3, 0.82, detail);
    if (near) {
      for (const u of edges) { bracket(f, u, 0.13, F3 - 0.27, 0.64, u > edges[0] && u < edges[5] ? 0.62 : 0.3, 0); boss(f, u, 11.86, 0.13, 0.2, 0.1, 6); if (u === edges[0] || u === edges[5]) block(u - 0.24, u + 0.24, F3 - 0.27, F3 - 0.12, 0, 0.36); }
      for (const i of [1, 2, 3, 4]) { stone(); block(edges[i] - 0.12, edges[i] + 0.12, F3, F3 + 0.98, 0.58, 0.8); boss(f, edges[i], F3 + 1.04, 0.13, 0.1, 0.1, 6, 0.69); if (i < 4) { kit.material = 'iron'; const [p, q] = [edges[i] + 0.12, edges[i + 1] - 0.12]; for (const t of [0.07, 0.5, 0.94]) ribbon(f, p, F3 + t, q, F3 + t, 0.035, 0.69); for (let k = 1; k < 15; k++) { const u = p + (q - p) * k / 15; ribbon(f, u, F3, u, F3 + 0.94, 0.02, 0.69); } for (let k = 0; k < 5; k++) hoop(f, p + (q - p) * (k + 0.5) / 5, F3 + 0.72, 0.17, 0.022, 0.7); } }
    } else { kit.material = 'iron'; f.panel(edges[1] - 0.2, edges[4] + 0.2, F3 + 0.8, F3 + 0.94, 0.7); }
    // the great cornice
    stone(); for (const [u0, u1] of [[L, BAYS[0] - BAY], [a, b], [BAYS[1] + BAY, X(25.3)]] as const) { ledge(f, u0, u1, 15.42, 15.58, 0.12, detail); ledge(f, u0, u1, EAVES - 0.32, EAVES, 0.78, detail); if (near) { block(u0, u1, EAVES - 0.42, EAVES - 0.32, 0, 0.6); const n = Math.max(1, Math.round((u1 - u0) / 0.42)); for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * (u1 - u0) / n; block(u - 0.1, u + 0.1, EAVES - 0.62, EAVES - 0.42, 0, 0.5); } } }
    // the pipes from the gutters, in the corners of the bays
    if (near) { kit.material = 'doorGreen'; for (const u of [a + 0.08, b - 0.08]) block(u - 0.06, u + 0.06, 0, EAVES - 0.4, 0, 0.13); }
  }
}

/** The wall on Rua da Sota: a storey lower down at its foot, tall round-headed windows, three plain storeys; its end parts have the windows in pairs. */
function sota(kit: MeshKit, ground: (x: number, z: number) => number, foot: number, detail: Detail) {
  const n = Math.hypot(1, SLOPE), nx = SLOPE / n, nz = -1 / n, mid = SOTA / 2, cx = -14.4 + mid / n, cz = BACK + mid * SLOPE / n, f = facade(kit, cx, cz, nx, nz), u = (t: number) => mid - t, near = detail === 0, H = mid, land = (t: number) => { const p = f.at(u(t), 0, 0.5); return ground(p.x, p.z); };
  const lone = [17.5, 13.2, 8.9], pairs = [22.1, 3], halls = [...lone.map((t) => win(u(t), 0.5, 0.7, 3.2, 0.5)), ...pairs.flatMap((t) => [-0.5, 0.5].map((q) => win(u(t) + q, 0.34, 0.7, 3.4, 0.34)))].sort((p, q) => p.u - q.u);
  const rows = ([[6.35, 8.5, 0.12], [10.2, 12.15, 0.12], [13.6, 15.05, 0]] as const).map(([y0, y1, rise], k) => [...lone.flatMap((t) => t === 13.2 && k < 2 ? [win(u(t), 0.5, y0, y1, rise), win(u(t) - 0.98, 0.26, y0, y1), win(u(t) + 0.98, 0.26, y0, y1)] : [win(u(t), 0.5, t === 13.2 ? F3 + 0.1 : y0, y1, rise)]), ...pairs.flatMap((t) => [-0.48, 0.48].map((q) => win(u(t) + q, 0.34, y0, y1, 0)))].sort((p, q) => p.u - q.u));
  // doors of the low storey, where the street lies low enough for them
  const doors = [21.9, 13.2, 8.9, 3.4].filter((t) => land(t) < -1.7).map((t) => win(u(t), 0.58, Math.min(land(t) + 0.05, -1.9), -0.52, 0.22)).sort((p, q) => p.u - q.u);
  if (near) { kit.material = 'base'; f.wall(-H, H, foot, -0.1, doors, 5, { depth: 0.3, reveal: 'stone', back: 'door' }); } else { kit.material = 'base'; f.panel(-H, H, foot, -0.1, 0); if (detail === 1) { kit.material = 'door'; for (const o of doors) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring + o.rise, 0.05); } }
  wall(f, -H, H, -0.1, 5.2, halls, 'plaster', detail); wall(f, -H, H, 5.2, 9.5, rows[0], 'plaster', detail); wall(f, -H, H, 9.5, 12.7, rows[1], 'plaster', detail); wall(f, -H, H, 12.7, EAVES, rows[2], 'plaster', detail);
  if (detail === 2) return;
  kit.material = 'stone';
  for (const [y, h, d] of [[-0.28, 0.24, 0.13], [5.14, 0.22, 0.13], [9.42, 0.18, 0.1], [12.6, 0.18, 0.1], [15.42, 0.16, 0.12], [EAVES - 0.32, 0.32, 0.72]] as const) ledge(f, -H, H, y, y + h, d, detail);
  for (const o of doors) trim(f, o, { frame: 0.2, key: true }, detail);
  for (const o of halls) trim(f, o, { frame: o.half > 0.4 ? 0.17 : 0.12, key: o.half > 0.4, sill: true, ears: o.half > 0.4 }, detail);
  rows.forEach((row, k) => { for (const o of row) trim(f, o, { frame: 0.13, sill: !(k === 2 && o.y0 < 13), hood: k === 0 && o.half > 0.4, key: k < 2 && o.half > 0.4 }, detail); });
  balconet(f, u(13.2), 0.95, F3 + 0.06, detail);
  if (near) {
    kit.material = 'stone'; f.block(-H, H, EAVES - 0.42, EAVES - 0.32, 0, 0.56); for (let i = 0, m = Math.round(2 * H / 0.45); i < m; i++) { const x = -H + (i + 0.5) * 2 * H / m; f.block(x - 0.1, x + 0.1, EAVES - 0.62, EAVES - 0.42, 0, 0.46); }
    for (const t of pairs) { f.block(u(t) - 1.02, u(t) + 1.02, 4.02, 4.14, 0, 0.15); f.block(u(t) - 0.98, u(t) + 0.98, 8.78, 8.94, 0, 0.24); }
    kit.material = 'doorGreen'; for (const t of [6.1, 20.1]) f.block(u(t) - 0.06, u(t) + 0.06, -0.3, EAVES - 0.4, 0, 0.13);
  }
}

/** Slates over both cornices with their windows, tiles above, the party wall with its chimney. */
function roofs(kit: MeshKit, foot: number, detail: Detail, year: number) {
  const near = detail === 0, back = (s: number) => BACK + SLOPE * s, L = -14.4, S1 = 22.6, q = (s: number, z: number, y: number) => v3(X(s), y, z), lean = 1.25, B = EAVES + 0.5;
  const f = facade(kit, 0, 0, 0, 1), n = Math.hypot(1, SLOPE), g = facade(kit, L + SOTA / 2 / n, BACK + SOTA / 2 * SLOPE / n, SLOPE / n, -1 / n);
  kit.material = 'stone';
  kit.quad(q(0, -0.1, EAVES), q(S1, -0.1, EAVES), q(S1, -0.1, B), q(0, -0.1, B), v3(0, 0, 1)); kit.quad(q(0, back(0) + 0.1, EAVES), q(S1, back(S1) + 0.1, EAVES), q(S1, back(S1) + 0.1, B), q(0, back(0) + 0.1, B), v3(0, 0, -1));
  kit.material = 'slate';
  kit.quad(q(0, -0.1, B), q(S1, -0.1, B), q(S1, -lean, SLATES), q(0, -lean, SLATES), v3(0, 0.4, 1)); kit.quad(q(0, back(0) + 0.1, B), q(S1, back(S1) + 0.1, B), q(S1, back(S1) + lean, SLATES), q(0, back(0) + lean, SLATES), v3(0, 0.4, -1));
  const E = SLATES + 0.14, R0 = q(0, -6.6, 23.4), R1 = q(19.4, -4.4, 22.4), over = 0.18;
  if (detail < 2) { kit.material = 'stone'; f.block(L, X(S1), SLATES - 0.04, SLATES + 0.12, -lean - 0.1, -lean + 0.12); g.block(-SOTA / 2 + 2.7, SOTA / 2, SLATES - 0.04, SLATES + 0.12, -lean - 0.1, -lean + 0.12); }
  kit.material = 'tile';
  const a = q(0, -lean + over, E), b = q(S1, -lean + over, E), c = q(S1, back(S1) + lean - over, E), d = q(0, back(0) + lean - over, E);
  kit.quad(a, b, R1, R0, v3(0, 1, 0.6)); kit.quad(d, c, R1, R0, v3(0, 1, -0.6)); kit.tri(b, c, R1, v3(1, 1, 0));
  // round-headed windows in the slates: one to an axis
  const dormer = (h: Facade, u: number) => {
    const o = win(u, 0.42, 17.2, 18.5, 0.4), w = 0.72;
    kit.material = 'stone';
    if (!near) { h.block(u - 0.62, u + 0.62, B, 19, -1.2, -0.08); kit.material = 'glass'; h.panel(u - 0.42, u + 0.42, 17.2, 18.8, -0.03); return; }
    shaped(h, u, [[w + 0.1, EAVES + 0.1], [w + 0.06, 16.98], [w, 17.1], [w, 18.42], [w + 0.12, 18.5], [w + 0.12, 18.62], ...round(w - 0.02, 18.62, 0.5, 6).slice(1, 6), [0.12, 19.18], [0.12, 19.3]], -1.35, -0.06);
    const k = facade(kit, h.at(0, 0, -0.06).x, h.at(0, 0, -0.06).z, h.out.x, h.out.z); kit.material = 'glass'; k.fill(o, 0.02, 8); sashes(k, o, 0.05); trim(k, o, { frame: 0.13, key: true, sill: true }, 0);
    kit.material = 'stone'; for (const s of [-1, 1]) boss(k, u + s * 0.62, 17.5, 0.1, 0.22, 0.09, 6); const p = h.at(u, 0, -0.35); turned(kit, p.x, p.z, [[0.1, 19.2], [0.16, 19.42], [0.07, 19.6], [0.09, 19.7], [0, 19.95]], 6);
  };
  if (detail < 2) { for (const u of AXES) dormer(f, u); for (const t of [3, 8.9, 13.2, 17.5]) dormer(g, SOTA / 2 - t); }
  // the wall towards the neighbour stands over the roof
  const line: [number, number][] = [[0, foot], [0, EAVES], [-0.05, B + 0.3], [-lean, 20.2], [-6.6, 23.9], [BACK + lean, 20.2], [BACK + 0.05, B + 0.3], [BACK, EAVES], [BACK, foot]], T = 0.34;
  kit.material = 'plaster'; kit.fan(line.map(([z, y]) => v3(L, y, z)), v3(-1, 0, 0));
  if (detail < 2) { kit.fan(line.slice(1, 8).map(([z, y]) => v3(L + T, y, z)), v3(1, 0, 0)); kit.material = 'stone'; for (let i = 1; i < 7; i++) { const [[z0, y0], [z1, y1]] = [line[i], line[i + 1]]; kit.quad(v3(L, y0, z0), v3(L + T, y0, z0), v3(L + T, y1, z1), v3(L, y1, z1), v3(0, Math.abs(z1 - z0), z1 < z0 ? y1 - y0 : y0 - y1)); } }
  if (detail < 2) { kit.material = 'plaster'; kit.box(L + 0.7, -6.6, 22.6, 25.3, 0.7, 0.45); kit.material = 'stone'; kit.box(L + 0.7, -6.6, 25.3, 25.5, 0.82, 0.57); }
  // today's name, on posts over the tiles (air photograph of 2024, Street View of 9.2026)
  if (year >= 1962 && detail < 2) {
    const [ax, az, bx, bz] = [X(7.3), -1.95, X(17), -4.08], l = Math.hypot(bx - ax, bz - az), r = [(bx - ax) / l, (bz - az) / l], h = facade(kit, ax, az, -r[1], r[0]), word = [...'HOTEL ASTORIA'];
    kit.material = 'white'; let u = -0.35; for (const c of word) { const w = c === ' ' ? 0.62 : c === 'I' ? 0.34 : 0.62; if (c !== ' ') letter(h, c, u + w / 2, 23.45, c === 'I' ? 0.2 : w, 1.3, near ? 0.17 : 0.2, -0.06, 0.06, true); u += w + 0.2; }
    if (near) { kit.material = 'iron'; for (let x = 0; x < u; x += 2.1) { const p = h.at(x, 0, -0.1), e = h.at(x, 0, -1.3); kit.box(p.x, p.z, 20.2, 24.8, 0.04, 0.04); kit.beam(v3(p.x, 23.6, p.z), v3(e.x, 22, e.z), 0.05, 0.05, UP); } for (const y of [23.4, 24.1]) kit.beam(h.at(-0.4, y, -0.1), h.at(u, y, -0.1), 0.05, 0.05, UP); }
  }
}

/** The terrace under an awning before the tower, on the cards of the first years: low pillars with iron between them, level with the avenue. */
function terrace(kit: MeshKit, ground: (x: number, z: number) => number, detail: Detail) {
  if (detail === 2) return;
  const near = detail === 0, plan: [number, number][] = [[TX + 1.5, 0.75], [TX + 9.4, 0.75], [TX + 9.4, -4.6], [TX + 3, -6.6]], low = Math.min(...plan.map(([x, z]) => ground(x, z)), ground(TX + 9.4, -2)) - 0.6, F = 0.06;
  kit.material = 'setts'; kit.fan(plan.map(([x, z]) => v3(x, F, z)), UP);
  for (let i = 0; i < 3; i++) {
    const [p, q] = [plan[i], plan[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l, m = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, nx, nz), n = Math.max(1, Math.round(l / 2));
    kit.material = 'stone'; m.panel(-l / 2, l / 2, low, F + 0.3, 0); kit.quad(m.at(-l / 2, F + 0.3, -0.24), m.at(l / 2, F + 0.3, -0.24), m.at(l / 2, F + 0.3, 0), m.at(-l / 2, F + 0.3, 0), UP); kit.quad(m.at(-l / 2, F, -0.24), m.at(l / 2, F, -0.24), m.at(l / 2, F + 0.3, -0.24), m.at(-l / 2, F + 0.3, -0.24), m.out.clone().negate());
    for (let k = i ? 1 : 0; k <= n; k++) {
      const u = -l / 2 + l * k / n, c = m.at(Math.min(l / 2 - 0.16, Math.max(-l / 2 + 0.16, u)), 0, -0.12); kit.material = 'stone'; kit.box(c.x, c.z, F, 1.15, 0.17, 0.17); if (near) turned(kit, c.x, c.z, [[0.26, 1.15], [0.26, 1.22], [0, 1.4]], 4, Math.PI / 4);
      if (k < n) { kit.material = 'iron'; const w = l / n; for (const y of [0.45, 0.98]) ribbon(m, u + 0.17, y, u + w - 0.17, y, 0.04, -0.12); if (near) for (let j = 1; j < 12; j++) { const x = u + 0.17 + (w - 0.34) * j / 12; ribbon(m, x, F + 0.3, x, 0.98, 0.022, -0.12); } }
    }
  }
  // the awning: from under the balcony out to thin posts
  const hang = (a: number) => [TX + Math.cos(a * DEG) * (TR + 0.1), TZ + Math.sin(a * DEG) * (TR + 0.1)] as const, inner = [40, 20, 0, -20].map(hang), outer: [number, number][] = [[TX + 7.6, 0.3], [TX + 7.9, -1.3], [TX + 7.9, -2.8], [TX + 7.6, -4.2]];
  kit.material = 'limeCream';
  for (let i = 0; i < 3; i++) { const c = [v3(inner[i][0], 3.9, inner[i][1]), v3(inner[i + 1][0], 3.9, inner[i + 1][1]), v3(outer[i + 1][0], 2.75, outer[i + 1][1]), v3(outer[i][0], 2.75, outer[i][1])] as const; kit.quad(...c, UP); kit.quad(...c, DOWN); const e = [v3(outer[i][0], 2.42, outer[i][1]), v3(outer[i + 1][0], 2.42, outer[i + 1][1]), v3(outer[i + 1][0], 2.75, outer[i + 1][1]), v3(outer[i][0], 2.75, outer[i][1])] as const; kit.quad(...e, v3(1, 0, 0)); kit.quad(...e, v3(-1, 0, 0)); }
  kit.material = 'iron'; for (const [x, z] of [outer[0], outer[3]]) kit.box(x, z, F, 2.75, 0.035, 0.035);
}

/** astoria: the whole hotel in its place. Its frame: x along the river from the party wall (-14.4) to the tower's edge (14.35), the avenue at 0. */
export const astoria: Builder = (kit, _it, ground, detail, year) => {
  let low = 0; for (let t = 0; t <= SOTA; t += 3) { const x = -14.4 + t, z = BACK + t * SLOPE; low = Math.min(low, ground(x, z), ground(x, -0.5 * (x < TX ? 1 : 0))); }
  for (let a = -80; a < 100; a += 20) low = Math.min(low, ground(TX + Math.cos(a * DEG) * TR, TZ + Math.sin(a * DEG) * TR));
  const foot = low - 1;
  river(kit, foot, detail); for (const x of BAYS) bay(kit, x, foot, detail);
  sota(kit, ground, foot, detail); roofs(kit, foot, detail, year); tower(kit, foot, detail, year);
  if (year < 1950) terrace(kit, ground, detail);
};

export const ASTORIA_KINDS: Record<string, Builder> = { astoria };
