import { MeshKit, v3, type V3 } from './meshKit.ts';
import { archCurve, boxFaces, facade, figure, swept, turned, type Detail, type Facade, type Opening, type Plan } from './parts.ts';

// The parts the Gothic cathedrals share, drawn into a MeshKit over a `facade` (u along the wall, y
// up, d out of it). Every palette that uses them names its materials alike: stone, trim (the
// dressed edges), shade (sunk and carved stone), glass, roof, door.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type P2 = [number, number];
/** The steps an arch is drawn in, by detail: a wall with a `portal` in it must be cut with the same. */
export const ARCH = [10, 6, 2] as const;
/** A window: an arched opening and its number of lights (upright strips of glass between the mullions). */
export type Light = Opening & { lights?: number };

/** The face of a wall that runs from `a` to `b` ([x, z] each), `a` on the left as seen from outside; u goes from −len/2 to len/2. */
export function wallFace(kit: MeshKit, a: P2, b: P2) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len;
  return { f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -dz, dx), half: len / 2 };
}

/** The upright facade direction `u` as a vector: to the right as seen from outside. */
const along = (f: Facade, sign = 1) => f.at(sign, 0, 0).sub(f.at(0, 0, 0));

/** A square of half side `h` round (x, z), turned `a` about the upright. */
export const squareAt = (x: number, z: number, h: number, a = 0): Plan => [[-h, -h], [h, -h], [h, h], [-h, h]]
  .map(([p, q]): P2 => [x + p * Math.cos(a) - q * Math.sin(a), z + p * Math.sin(a) + q * Math.cos(a)]);
/** A regular polygon by its apothem (the middle of a side lies `r` out), a side facing +z. */
export const sided = (x: number, z: number, r: number, n: number): Plan => Array.from({ length: n }, (_, k) => {
  const a = Math.PI / 2 + (k - 0.5) / n * Math.PI * 2, q = r / Math.cos(Math.PI / n);
  return [x + Math.cos(a) * q, z + Math.sin(a) * q];
});

/** A leaf bud (crocket) of size `s` on a rib at `p`, leaning `out` and curling up: three faces. */
export function crocket(kit: MeshKit, p: V3, out: V3, s: number) {
  const o = out.clone().setY(0).normalize(), w = v3(-o.z, 0, o.x).multiplyScalar(s * 0.42);
  const l = p.clone().sub(w), r = p.clone().add(w), top = p.clone().addScaledVector(UP, s * 1.05), tip = p.clone().addScaledVector(o, s).addScaledVector(UP, s * 0.75);
  kit.tri(l, r, tip, v3(o.x, -1.5, o.z)); kit.tri(r, top, tip, w.clone().addScaledVector(UP, 0.3 * s)); kit.tri(l, top, tip, w.clone().negate().addScaledVector(UP, 0.3 * s));
}

/** A finial: a knop with a bud over it, `h` tall. */
export function finial(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail, turn = 0) {
  if (detail === 2) return;
  turned(kit, x, z, [[h * 0.06, y], [h * 0.27, y + h * 0.52], [0, y + h]], 4, turn + Math.PI / 4);
}

/** A pyramid of `n` sides (circumradius `r`) from y0 to y1, with `buds` crockets up each rib. */
export function spirelet(kit: MeshKit, x: number, z: number, r: number, n: number, y0: number, y1: number, detail: Detail, buds = 0, turn = 0, size = r * 0.4) {
  const p = (a: number, t: number) => v3(x + Math.cos(a) * r * (1 - t), y0 + (y1 - y0) * t, z + Math.sin(a) * r * (1 - t));
  for (let k = 0; k < n; k++) {
    const a = turn + k / n * Math.PI * 2, b = turn + (k + 1) / n * Math.PI * 2;
    kit.tri(p(a, 0), p(b, 0), p(a, 1), v3(Math.cos((a + b) / 2), 0.1, Math.sin((a + b) / 2)));
    if (detail > 0) continue;
    for (let i = 1; i <= buds; i++) crocket(kit, p(a, i / (buds + 1)), v3(Math.cos(a), 0, Math.sin(a)), size * (1 - 0.45 * i / (buds + 1)));
  }
}

/** A pinnacle: a square stem of half side `r`, a gablet on each face, a crocketed tip and a finial; `h` tall in all. `plain`: a bare stem and tip, for the lesser ones. */
export function pinnacle(kit: MeshKit, x: number, z: number, y: number, r: number, h: number, detail: Detail, { turn = 0, buds = 3, stem = 0.4, plain = false } = {}) {
  const top = y + h * stem;
  if (detail === 2) { spirelet(kit, x, z, r * 1.6, 4, y, y + h, 2, 0, turn + Math.PI / 4); return; }
  swept(kit, squareAt(x, z, r, turn), [[0, y], [0, top]], detail > 0);
  if (plain) { spirelet(kit, x, z, r * 1.75, 4, top, y + h, detail, 0, turn + Math.PI / 4); return; }
  if (detail === 0) for (let k = 0; k < 4; k++) {
    const a = turn + k * Math.PI / 2, f = facade(kit, x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a), Math.sin(a)), g = r * 2.1;
    kit.tri(f.at(-r * 1.15, top - r * 0.3, r * 0.18), f.at(r * 1.15, top - r * 0.3, r * 0.18), f.at(0, top + g, r * 0.18), f.out);
    for (const s of [-1, 1]) kit.tri(f.at(s * r * 1.15, top - r * 0.3, r * 0.18), f.at(0, top + g, r * 0.18), f.at(0, top + g * 0.7, -r), along(f, s).add(UP));
  }
  const fin = detail === 0 ? h * 0.1 : 0;
  spirelet(kit, x, z, r * 1.3, 4, top, y + h - fin * 0.55, detail, buds, turn + Math.PI / 4, r * 0.62);
  if (fin) finial(kit, x, z, y + h - fin, fin, detail, turn);
}

/** A saint far up or in a crowd: a robed mass of a dozen faces. */
export const saint = (kit: MeshKit, x: number, z: number, y: number, h: number) => turned(kit, x, z, [[h * 0.16, y], [h * 0.13, y + h * 0.7], [0, y + h]], 4);

/**
 * A spire with a statue on its point (Milan's guglia), `h` tall in all: a niched square stem of half side `r`, four lesser
 * points round its shoulder, a slimmer stage, a crocketed tip.
 */
export function guglia(kit: MeshKit, x: number, z: number, y: number, r: number, h: number, detail: Detail, { turn = 0 } = {}) {
  const a = y + h * 0.3, b = y + h * 0.52, t = y + h * 0.9, s = r * 0.6;
  if (detail === 2) { spirelet(kit, x, z, r * 1.5, 4, y, y + h, 2, 0, turn + Math.PI / 4); return; }
  swept(kit, squareAt(x, z, r, turn), detail === 0 ? [[0, y], [0, a - r * 0.5], [r * 0.25, a - r * 0.2], [r * 0.25, a]] : [[0, y], [0, a]]);
  swept(kit, squareAt(x, z, s, turn), detail === 0 ? [[0, a], [0, b], [s * 0.35, b + s * 0.3], [0, b + s * 0.6]] : [[0, a], [0, b]], false);
  spirelet(kit, x, z, s * 1.42, 4, detail === 0 ? b + s * 0.6 : b, t, detail, 2, turn + Math.PI / 4, r * 0.55);
  if (detail === 0) for (const [p, q] of squareAt(x, z, r * 0.95, turn)) spirelet(kit, p, q, r * 0.36, 4, a, a + (b - a) * 0.8, 0, 0, turn);
  saint(kit, x, z, t - h * 0.015, h * 0.115);
}

/** A lace crest along an edge from a to b (it may climb), `h` high: open pointed gables with a spike between each two, seen from both sides. */
export function lace(kit: MeshKit, a: V3, b: V3, h: number, detail: Detail, step = 1.7) {
  const len = a.distanceTo(b), n = Math.max(1, Math.round(len / (step * [1, 1.5, 3.5][detail]))), across = v3(-(b.z - a.z), 0, b.x - a.x).normalize(), back = across.clone().negate();
  const at = (t: number, y: number) => a.clone().lerp(b, t).addScaledVector(UP, y);
  for (let i = 0; i < n; i++) {
    const p = i / n, q = (i + 1) / n, m = (p + q) / 2, w = (q - p) * 0.17;
    for (const o of [across, back]) {
      if (detail > 0) { kit.tri(at(p, 0), at(q, 0), at(m, h), o); continue; }
      kit.quad(at(p, 0), at(p + w, 0), at(m, h * 0.62), at(m, h), o); kit.quad(at(q, 0), at(q - w, 0), at(m, h * 0.62), at(m, h), o);
      kit.tri(at(p - w * 0.7, 0), at(p + w * 0.7, 0), at(p, h * 0.92), o);
    }
  }
}

/**
 * A buttress on a wall, `w` its half width: `steps` bottom to top, each [how far out, up to what height], with a
 * sloped weathering from one to the next. `flat`: its last step ends flat (a pinnacle stands there), else it slopes back into the wall. `blind`: a sunk panel on each tall face.
 */
export function buttress(f: Facade, u: number, w: number, steps: P2[], detail: Detail, { y0 = 0, flat = false, slope = 1.5, blind = true } = {}) {
  const { kit, at } = f, stone = kit.material;
  let from = y0;
  steps.forEach(([d, y], i) => {
    const next = i + 1 < steps.length ? steps[i + 1][0] : flat ? d : 0, top = y + (d - next) * slope;
    kit.material = stone;
    kit.quad(at(u - w, from, d), at(u + w, from, d), at(u + w, y, d), at(u - w, y, d), f.out);
    if (blind && detail === 0 && y - Math.max(from, 0) > w * 5) {
      // a tall sunk panel with a pointed head on the face of the stage
      const lo = Math.max(from, 0) + w * 1.3, hi = y - w * 2.4;
      kit.material = 'shade';
      kit.quad(at(u - w * 0.5, lo, d + 0.04), at(u + w * 0.5, lo, d + 0.04), at(u + w * 0.5, hi, d + 0.04), at(u - w * 0.5, hi, d + 0.04), f.out);
      kit.tri(at(u - w * 0.5, hi, d + 0.04), at(u + w * 0.5, hi, d + 0.04), at(u, hi + w * 1.1, d + 0.04), f.out);
      kit.material = stone;
    }
    for (const s of [-1, 1]) {
      kit.quad(at(u + s * w, from, 0), at(u + s * w, from, d), at(u + s * w, y, d), at(u + s * w, y, 0), along(f, s));
      if (top > y) kit.quad(at(u + s * w, y, 0), at(u + s * w, y, d), at(u + s * w, top, next), at(u + s * w, top, 0), along(f, s));
    }
    // the weathering, its edge a little proud: the line of light on every buttress
    if (detail < 2) kit.material = 'trim';
    if (top > y) kit.quad(at(u - w, y, d), at(u + w, y, d), at(u + w, top, next), at(u - w, top, next), f.out.clone().add(UP));
    else kit.quad(at(u - w, y, 0), at(u + w, y, 0), at(u + w, y, d), at(u - w, y, d), UP);
    if (detail === 0 && d > 0.7) {
      const e = 0.14;
      kit.quad(at(u - w - e, y - 0.3, d + e), at(u + w + e, y - 0.3, d + e), at(u + w + e, y + 0.05, d + e), at(u - w - e, y + 0.05, d + e), f.out);
      kit.quad(at(u - w - e, y + 0.05, d + e), at(u + w + e, y + 0.05, d + e), at(u + w, y + 0.3, d - 0.02), at(u - w, y + 0.3, d - 0.02), UP);
      kit.quad(at(u - w - e, y - 0.3, d + e), at(u + w + e, y - 0.3, d + e), at(u + w, y - 0.45, d), at(u - w, y - 0.45, d), DOWN);
    }
    from = top;
  });
  kit.material = stone;
}

/** A flying buttress in the plane square to the wall at `u`: its straight back from `a` (at the wall, higher) to `b` ([d, y] each), arched beneath down to `foot`, `t` thick at the thinnest, `w` its half width. */
export function flyer(f: Facade, u: number, w: number, a: P2, b: P2, foot: number, t: number, detail: Detail) {
  const { kit, at } = f, n = [4, 3, 2][detail], stone = kit.material;
  const line = (d: number) => a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]);
  const under = (d: number) => { const k = (d - a[0]) / (b[0] - a[0]); return Math.min(line(d) - t, foot + (a[1] - t - foot) * Math.sqrt(Math.max(0, 1 - k * k))); };
  const ds = Array.from({ length: n + 1 }, (_, i) => a[0] + (b[0] - a[0]) * Math.sin(i / n * Math.PI / 2));
  for (let i = 0; i < n; i++) {
    const [p, q] = [ds[i], ds[i + 1]];
    for (const s of [-1, 1]) kit.quad(at(u + s * w, under(p), p), at(u + s * w, under(q), q), at(u + s * w, line(q), q), at(u + s * w, line(p), p), along(f, s));
    if (detail < 2) kit.quad(at(u - w, under(p), p), at(u + w, under(p), p), at(u + w, under(q), q), at(u - w, under(q), q), f.out.clone().multiplyScalar(-0.5).add(DOWN));
  }
  if (detail < 2) kit.material = 'trim';
  const e = detail === 0 ? 0.12 : 0;
  kit.quad(at(u - w - e, line(a[0]) + e, a[0]), at(u + w + e, line(a[0]) + e, a[0]), at(u + w + e, line(b[0]) + e, b[0]), at(u - w - e, line(b[0]) + e, b[0]), UP);
  if (detail === 0) for (const s of [-1, 1]) kit.quad(at(u + s * (w + e), line(a[0]) + e, a[0]), at(u + s * (w + e), line(b[0]) + e, b[0]), at(u + s * (w + e), line(b[0]) - 0.3, b[0]), at(u + s * (w + e), line(a[0]) - 0.3, a[0]), along(f, s));
  kit.material = stone;
}

/** A flat band between two polylines of the face ([u, y] each), at depth `d`; `back`: seen from behind too. */
export function ribbon(f: Facade, inner: P2[], outer: P2[], d: number, back = false) {
  for (let i = 0; i < inner.length - 1; i++) {
    const [a, b, c, e] = [f.at(...inner[i], d), f.at(...inner[i + 1], d), f.at(...outer[i + 1], d), f.at(...outer[i], d)];
    f.kit.quad(a, b, c, e, f.out);
    if (back) f.kit.quad(a, b, c, e, f.out.clone().negate());
  }
}
const circle = (u: number, y: number, r: number, n: number, turn = 0): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = turn + i / n * Math.PI * 2; return [u + Math.cos(a) * r, y + Math.sin(a) * r]; });
/** A flat ring of stone on the face, `w` wide inside radius `r`. */
export const ring = (f: Facade, u: number, y: number, r: number, w: number, d: number, n: number, back = false) => ribbon(f, circle(u, y, r - w, n), circle(u, y, r, n), d, back);

/** The stone bars in a window's opening at depth `d`: mullions, a pointed head to each light, a ring over them (for four lights each pair has its own). */
export function tracery(f: Facade, o: Light, d: number, detail: Detail) {
  const { panel } = f, n = o.lights ?? 2, b = Math.max(0.08, o.half * 0.075);
  if (detail > 0 || n < 2) { if (detail === 1 && n > 1) panel(o.u - b * 1.2, o.u + b * 1.2, o.y0, o.spring + o.rise * 0.8, d); return; }
  const bars = (u: number, half: number, spring: number, rise: number, m: number) => {
    // the ring sits where it touches the arch on both sides
    const e = Math.max(0, (rise * rise - half * half) / (2 * half)), yc = rise * (rise > half ? 0.56 : 0.45), q = half + e - Math.hypot(e, yc);
    ring(f, u, spring + yc, q, b * 0.9, d + 0.02, m === 4 || half > 2 ? 10 : 8);
    const w = half * 2 / m;
    if (m === 4) { for (const s of [-1, 1]) { if (o.half > 3) bars(u + s * half / 2, half / 2, spring - half * 0.35, half * 0.8, 2); else { for (const k of [-1, 1]) lancet(u + s * half / 2 + k * half / 4, half / 4, spring - half * 0.6, half * 0.42); panel(u + s * half / 2 - b * 0.5, u + s * half / 2 + b * 0.5, o.y0, spring - half * 0.6, d); } lancet(u + s * half / 2, half / 2, spring - half * 0.35, half * 0.8); } panel(u - b * 0.7, u + b * 0.7, o.y0, spring - half * 0.35, d); return; }
    for (let i = 0; i < m; i++) lancet(u - half + (i + 0.5) * w, w / 2, spring - w * 0.35, w * 0.8);
    for (let i = 1; i < m; i++) panel(u - half + i * w - b * 0.55, u - half + i * w + b * 0.55, o.y0, spring - w * 0.3, d);
  };
  const lancet = (u: number, half: number, spring: number, rise: number) => {
    const c = (g: number) => archCurve(half - g, rise - g * 1.4, 4).map(([p, y]): P2 => [u + p, spring + y]);
    ribbon(f, c(b), c(0), d + 0.01);
  };
  bars(o.u, o.half, o.spring, o.rise, n);
}

/** A stretch of wall with its traceried windows cut in and glazed `depth` in, a hood over each; far off the glass lies on a plain wall. */
export function windowWall(f: Facade, u0: number, u1: number, y0: number, y1: number, windows: Light[], detail: Detail, { depth = 0.7, hood = true, back = 'glass' } = {}) {
  const { kit } = f, stone = kit.material;
  if (detail === 2) {
    f.panel(u0, u1, y0, y1, 0);
    kit.material = back;
    for (const o of windows) f.fill(o, 0.05, 2);
    kit.material = stone;
    return;
  }
  f.wall(u0, u1, y0, y1, windows, [6, 4][detail], { depth, reveal: 'shade', back });
  kit.material = 'trim';
  for (const o of windows) {
    tracery(f, o, 0.14 - depth, detail);
    if (hood && detail === 0) f.surround(o, Math.max(0.14, o.half * 0.11), 0.14, 6, false);
  }
  kit.material = stone;
}

/**
 * A gable over a window or a door, from depth d0 (0: on the wall) to d1: two crocketed raking bars from feet `half` each side
 * of `u` at y0 to a point `h` higher, a ring of tracery under it, a finial on top. `closed`: a filled gable (a transept's
 * or a nave's end) with a sunk roundel. `tip`: the finial's height. `legs`: slim posts under
 * the feet down to this height, where the gable stands well out of the wall. `edge`: the bars' material.
 */
export function gable(f: Facade, u: number, half: number, y0: number, h: number, d0: number, d1: number, detail: Detail, { closed = false, buds = 4, size = 0.45, tip = h * 0.2, rosette = true, legs = NaN, edge = 'trim' } = {}) {
  const { kit, at } = f, body = kit.material, slant = Math.hypot(half, h), b = Math.min(half * 0.16, 0.5), back = f.out.clone().negate();
  const apex = y0 + h, drop = b * slant / half, foot = b * slant / h;
  if (closed) {
    kit.tri(at(u - half, y0, d1), at(u + half, y0, d1), at(u, apex, d1), f.out);
    kit.tri(at(u - half, y0, d0), at(u + half, y0, d0), at(u, apex, d0), back);
    const r = half * h / (half + slant);
    if (rosette && detail < 2) {
      kit.material = 'shade'; kit.fan(circle(u, y0 + r, r * 0.6, 8).slice(0, 8).map((p) => at(...p, d1 + 0.05)), f.out);
      kit.material = 'trim'; ring(f, u, y0 + r, r * 0.7, r * 0.14, d1 + 0.1, detail === 0 ? 12 : 8);
    }
  }
  kit.material = detail < 2 ? edge : body;
  for (const s of [-1, 1]) {
    const e = d1 + (closed ? 0.2 : 0), p = [at(u + s * half, y0, e), at(u, apex, e), at(u, apex - drop, e), at(u + s * (half - foot), y0, e)] as const;
    kit.quad(...p, f.out);
    kit.quad(at(u + s * half, y0, d0), at(u + s * half, y0, e), at(u, apex, e), at(u, apex, d0), along(f, s).add(UP));
    if (detail === 2) continue;
    if (!closed) kit.quad(at(u + s * half, y0, d0), at(u, apex, d0), at(u, apex - drop, d0), at(u + s * (half - foot), y0, d0), back);
    if (!closed || detail === 0) kit.quad(at(u + s * (half - foot), y0, closed ? d1 : d0), at(u + s * (half - foot), y0, e), at(u, apex - drop, e), at(u, apex - drop, closed ? d1 : d0), along(f, -s).add(DOWN));
    kit.quad(at(u + s * half, y0, d0), at(u + s * half, y0, e), at(u + s * (half - foot), y0, e), at(u + s * (half - foot), y0, d0), DOWN);
    if (detail === 0) for (let i = 0; i < buds; i++) {
      const t = (i + 0.6) / (buds + 0.4);
      crocket(kit, at(u + s * half * (1 - t), y0 + h * t - size * 0.15, (d0 + e) / 2), along(f, s), size);
    }
  }
  if (detail < 2 && Number.isFinite(legs)) for (const s of [-1, 1]) {
    const w = Math.max(0.24, foot / 2), m = at(u + s * (half - foot / 2), 0, d1 - w), a = Math.atan2(f.out.z, f.out.x);
    swept(kit, squareAt(m.x, m.z, w, a), detail === 0 ? [[0.12, legs], [0.12, legs + 0.9], [0, legs + 1.1], [0, y0 - 0.5], [0.16, y0 - 0.25], [0.16, y0 + 0.02]] : [[0, legs], [0, y0]], false);
  }
  if (!closed && rosette && detail === 0) {
    // the ring sits high under the point, clear of the arch below
    const r = half * 0.3, y = apex - drop - r * slant / half;
    ring(f, u, y, r * 1.02, b * 0.62, (d0 + d1) / 2 + 0.1, 8, d0 > 0);
  }
  if (tip > 0) { const p = at(u, 0, (d0 + d1) / 2); finial(kit, p.x, p.z, apex - tip * 0.3, tip, detail, Math.atan2(f.out.z, f.out.x)); }
  kit.material = body;
}

/** A pierced parapet along a face at depth `d`: a thin wall `h` high seen from both sides, with a row of dark quatrefoils. */
export function balustrade(f: Facade, u0: number, u1: number, y: number, h: number, d: number, detail: Detail, step = 1.3) {
  const { kit, at } = f, stone = kit.material, t = 0.28;
  f.panel(u0, u1, y, y + h, d);
  if (detail === 2) { if (d > 0.1) kit.quad(at(u0, y - 0.6, 0), at(u1, y - 0.6, 0), at(u1, y, d), at(u0, y, d), f.out.clone().add(DOWN)); return; }
  kit.quad(at(u0, y, d - t), at(u1, y, d - t), at(u1, y + h, d - t), at(u0, y + h, d - t), f.out.clone().negate());
  kit.material = 'trim';
  kit.quad(at(u0, y + h, d - t), at(u1, y + h, d - t), at(u1, y + h, d), at(u0, y + h, d), UP);
  if (detail === 0) {
    const n = Math.max(1, Math.round((u1 - u0) / step)), w = (u1 - u0) / n, r = Math.min(w * 0.38, h * 0.36), m = y + h * 0.48;
    f.panel(u0, u1, y + h - 0.2, y + h, d + 0.06);
    kit.material = 'shade';
    for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * w; kit.quad(at(u - r, m, d + 0.04), at(u, m - r, d + 0.04), at(u + r, m, d + 0.04), at(u, m + r, d + 0.04), f.out); }
  }
  kit.material = stone;
}

/** The crest along a ridge from a to b: a row of iron or lead points, `h` high. */
export function cresting(kit: MeshKit, a: V3, b: V3, h: number, detail: Detail) {
  if (detail > 0) return;
  const len = a.distanceTo(b), n = Math.max(1, Math.round(len / 1.1)), across = v3(-(b.z - a.z), 0, b.x - a.x).normalize();
  for (let i = 0; i < n; i++) {
    const p = a.clone().lerp(b, i / n), q = a.clone().lerp(b, (i + 1) / n), m = p.clone().lerp(q, 0.5).addScaledVector(UP, h);
    kit.tri(p, q, m, across); kit.tri(p, q, m, across.clone().negate());
  }
}

/**
 * A portal inside an arched opening already cut in the wall: `orders` stepped arches `step` deep and `inset` narrower
 * each, shafts (and statues, from `statue` metres up) in the splay, a carved field over the doors, which are `door` high; `post`: a middle post parts them.
 */
export function portal(f: Facade, o: Opening, detail: Detail, { orders = 3, step = 0.7, inset = 0.5, door = 0.52 * (o.spring + o.rise), post = true, statue = 0, relief = 2 } = {}) {
  const { kit, at } = f, stone = kit.material, n = ARCH[detail];
  if (detail === 2) {
    kit.material = 'shade'; f.fill(o, 0.05, 2);
    kit.material = 'door'; f.panel(o.u - o.half * 0.6, o.u + o.half * 0.6, o.y0, door, 0.1);
    kit.material = stone; return;
  }
  const shape = (k: number): Opening => ({ ...o, half: o.half - k * inset, rise: o.rise - k * inset * 1.15 });
  const line = (q: Opening): P2[] => [[q.u - q.half, q.y0], ...archCurve(q.half, q.rise, n).map(([u, y]): P2 => [q.u + u, q.spring + y]), [q.u + q.half, q.y0]];
  for (let k = 0; k < orders; k++) {
    const a = line(shape(k)), b = line(shape(k + 1));
    kit.material = k % 2 ? 'trim' : 'shade';
    for (let i = 0; i < a.length - 1; i++) {
      const [p, q] = [a[i], a[i + 1]];
      kit.quad(at(...p, -k * step), at(...q, -k * step), at(...q, -(k + 1) * step), at(...p, -(k + 1) * step), at(o.u, (o.y0 + o.spring) / 2, 0).sub(at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0)));
    }
    kit.material = k % 2 ? 'stone' : 'trim';
    ribbon(f, b, a, -(k + 1) * step);
    if (detail === 0) for (const s of [-1, 1]) {
      const p = at(o.u + s * (o.half - (k + 0.55) * inset), 0, -(k + 0.62) * step);
      kit.material = 'trim';
      if (statue > 0) {
        turned(kit, p.x, p.z, [[inset * 0.34, o.y0], [inset * 0.34, statue - 0.3], [inset * 0.55, statue], [0, statue]], 5);
        figure(kit, p.x, p.z, statue, Math.min(2.4, o.spring - statue - 0.4), 1);
      } else turned(kit, p.x, p.z, [[inset * 0.3, o.y0], [inset * 0.3, o.spring]], 5);
    }
  }
  const q = shape(orders), d = -orders * step, top = Math.min(door, q.spring + q.rise * 0.4);
  kit.material = 'trim';
  f.fill(q, d + 0.02, n);
  if (detail === 0) for (let r = 0; r < relief; r++) {
    // the carved field: rows of figures, fewer as the arch closes in
    const y = Math.max(top + 0.45, q.spring) + r * 1.25, t = y + 0.9 - q.spring, e = (q.rise * q.rise - q.half * q.half) / (2 * q.half), w = Math.sqrt(Math.max(0, (q.half + e) ** 2 - t * t)) - e - 0.25, m = Math.floor(w / 0.42);
    if (w < 0.5) break;
    kit.material = 'shade'; f.panel(o.u - w, o.u + w, y - 0.16, y, d + 0.06);
    kit.material = 'stone';
    for (let i = -m; i <= m; i++) { const p = at(o.u + i * w / (m + 0.5), 0, d + 0.12); saint(kit, p.x, p.z, y, 1.05); }
  }
  // the doors a step behind the field
  kit.material = 'trim'; f.block(o.u - q.half, o.u + q.half, top, top + 0.4, d, d + 0.18);
  const leaves: P2[] = post ? [[-q.half + 0.12, -0.24], [0.24, q.half - 0.12]] : [[-q.half + 0.12, q.half - 0.12]];
  if (post) { kit.material = 'trim'; f.block(o.u - 0.24, o.u + 0.24, o.y0, top, d, d + 0.3); }
  for (const [l, r] of leaves) {
    kit.material = 'door'; f.panel(o.u + l, o.u + r, o.y0, top, d + 0.06);
    if (detail === 0) { kit.material = 'shade'; f.panel(o.u + (l + r) / 2 - 0.05, o.u + (l + r) / 2 + 0.05, o.y0, top, d + 0.09); for (const y of [0.3, 0.62]) f.panel(o.u + l, o.u + r, o.y0 + (top - o.y0) * y, o.y0 + (top - o.y0) * y + 0.1, d + 0.09); }
  }
  kit.material = stone;
}

/** A rose window of radius `r` in a square of wall of half side `side`: the wall round it, its reveal, glass, and tracery of `petals` spokes and rings. */
export function rose(f: Facade, u: number, y: number, r: number, side: number, detail: Detail, { petals = 12, depth = 0.8 } = {}) {
  const { kit, at } = f, stone = kit.material, n = [32, 16, 12][detail], c = circle(u, y, r, n);
  if (detail === 2) {
    f.panel(u - side, u + side, y - side, y + side, 0);
    kit.material = 'glass'; kit.fan(c.slice(0, n).map((p) => at(...p, 0.05)), f.out); kit.material = stone; return;
  }
  const edge = ([p, q]: P2): P2 => { const du = p - u, dy = q - y, k = side / Math.max(Math.abs(du), Math.abs(dy)); return [u + du * k, y + dy * k]; };
  ribbon(f, c, c.map(edge), 0);
  kit.material = 'shade';
  for (let i = 0; i < n; i++) kit.quad(at(...c[i], 0), at(...c[i + 1], 0), at(...c[i + 1], -depth), at(...c[i], -depth), at(u, y, 0).sub(at((c[i][0] + c[i + 1][0]) / 2, (c[i][1] + c[i + 1][1]) / 2, 0)));
  kit.material = 'glass'; kit.fan(c.slice(0, n).map((p) => at(...p, -depth)), f.out);
  kit.material = 'trim';
  const d = 0.16 - depth;
  ring(f, u, y, r * 0.99, r * 0.07, d, n); ring(f, u, y, r * 0.24, r * 0.06, d, detail === 0 ? 14 : 8);
  if (detail === 0) { ribbon(f, c, circle(u, y, r * 1.07, n), 0.12); ring(f, u, y, r * 0.64, r * 0.045, d + 0.02, 24); }
  for (let i = 0; i < petals; i++) {
    const a = i / petals * Math.PI * 2, s = Math.sin(a), k = Math.cos(a), w = r * 0.018, p = (q: number, t: number) => at(u + k * q - s * t, y + s * q + k * t, d);
    kit.quad(p(r * 0.23, -w), p(r * 0.93, -w), p(r * 0.93, w), p(r * 0.23, w), f.out);
    if (detail > 0) continue;
    const m = a + Math.PI / petals, q = r * 0.78 * Math.sin(Math.PI / petals) * 0.92;
    ring(f, u + Math.cos(m) * r * 0.79, y + Math.sin(m) * r * 0.79, q, r * 0.03, d + 0.01, 8);
  }
  kit.material = stone;
}

/** An eight-sided open storey (a tower's lantern): a tall pointed opening through every side, seen through from within; `r` its apothem, `inside` the inner faces' material. */
export function lantern(kit: MeshKit, x: number, z: number, r: number, y0: number, y1: number, o: Omit<Light, 'u'>, thick: number, detail: Detail, inside = 'shade', sides = 8) {
  const half = r * Math.tan(Math.PI / sides), n = [6, 3, 2][detail], stone = kit.material;
  for (let k = 0; k < sides; k++) {
    const a = k / sides * Math.PI * 2 + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), f = facade(kit, x + c * r, z + s * r, c, s), w = { ...o, u: 0 };
    kit.material = stone;
    if (detail === 2) { f.panel(-half, half, y0, y1, 0); kit.material = 'glass'; f.fill(w, 0.05, 2); continue; }
    f.wall(-half, half, y0, y1, [w], n, { depth: thick, reveal: inside });
    const g = facade(kit, x + c * (r - thick), z + s * (r - thick), -c, -s), h = (r - thick) * Math.tan(Math.PI / sides);
    kit.material = inside;
    g.wall(-h, h, y0, y1, [w], n);
    if ((o.lights ?? 0) > 1) {
      kit.material = 'trim';
      kit.beam(f.at(0, o.y0, -thick / 2), f.at(0, o.spring + o.rise * 0.3, -thick / 2), 0.3, 0.3, f.out);
      if (detail === 0) tracery(f, { ...w, lights: 2 }, -thick / 2 + 0.16, 0);
    }
  }
  kit.material = stone;
}

/**
 * An openwork spire: eight crocketed ribs from apothem `r` at y0 to a point at y1, `floors` level bands, rings of tracery
 * in the panels between them; the sky shows through. Far off it is a closed pyramid.
 */
export function openSpire(kit: MeshKit, x: number, z: number, r: number, y0: number, y1: number, floors: number, detail: Detail, { rib = 0.8, buds = 12, sides = 8 } = {}) {
  const q = r / Math.cos(Math.PI / sides), stone = kit.material, H = y1 - y0;
  const ang = (k: number) => Math.PI / 2 + (k - 0.5) / sides * Math.PI * 2, p = (k: number, t: number, g = 0) => v3(x + Math.cos(ang(k)) * (q * (1 - t) - g), y0 + H * t, z + Math.sin(ang(k)) * (q * (1 - t) - g));
  if (detail === 2) { kit.material = 'shade'; spirelet(kit, x, z, q, sides, y0, y1, 2, 0, ang(0)); kit.material = stone; return; }
  // the bands stand closer as the spire narrows
  const levels = Array.from({ length: floors + 1 }, (_, i) => 1 - (1 - i / floors * 0.9) ** 1.4);
  for (let k = 0; k < sides; k++) {
    const o = v3(Math.cos(ang(k)), 0, Math.sin(ang(k))), w = v3(-o.z, 0, o.x), end = 0.985;
    const sec = (t: number) => { const s = rib * (1 - 0.6 * t) / 2, c = p(k, t); return [c.clone().addScaledVector(w, s), c.clone().addScaledVector(o, s * 0.9), c.clone().addScaledVector(w, -s), c.clone().addScaledVector(o, -s * 1.3)]; };
    kit.material = 'trim';
    kit.loft(sec(0), sec(end));
    if (detail === 0) for (let i = 1; i <= buds; i++) { const t = i / (buds + 1) * 0.97; crocket(kit, p(k, t, -rib * 0.3 * (1 - 0.6 * t)), o, rib * 1.15 * (1 - 0.45 * t)); }
    for (let i = 0; i < floors; i++) {
      const t = levels[i], u = levels[i + 1], h = Math.min(0.9, (u - t) * H * 0.16) / H;
      const a = p(k, t), b = p(k + 1, t), c = p(k + 1, t + h), d = p(k, t + h), mid = a.clone().add(b).sub(v3(2 * x, 2 * y0, 2 * z)).setY(0);
      kit.material = stone;
      kit.quad(a, b, c, d, mid);
      kit.quad(a, b, c, d, mid.clone().negate());
      if (detail > 0) continue;
      // the panel: a mullion and a ring of tracery on the slope, seen from both sides
      const e = p(k, u), g = p(k + 1, u), m = a.clone().add(b).multiplyScalar(0.5), top = e.clone().add(g).multiplyScalar(0.5);
      const half = (a.distanceTo(b) + e.distanceTo(g)) / 4, rise = top.distanceTo(m), R = Math.min(half * 0.86, rise * 0.36);
      if (R < 0.35) continue;
      const up = top.clone().sub(m).normalize(), right = b.clone().sub(a).normalize(), C = m.clone().addScaledVector(up, rise * 0.6);
      const at = (r2: number, j: number) => C.clone().addScaledVector(right, Math.cos(j / 4 * Math.PI) * r2).addScaledVector(up, Math.sin(j / 4 * Math.PI) * r2);
      const bar = (s: V3, l: V3) => { const v = right.clone().multiplyScalar(Math.max(0.09, half * 0.05)); for (const sign of [1, -1]) kit.quad(s.clone().sub(v), s.clone().add(v), l.clone().add(v), l.clone().sub(v), mid.clone().multiplyScalar(sign)); };
      for (let j = 0; j < 8; j++) for (const sign of [1, -1]) kit.quad(at(R, j), at(R, j + 1), at(R * 0.72, j + 1), at(R * 0.72, j), mid.clone().multiplyScalar(sign));
      bar(m.clone().addScaledVector(up, h * H), C.clone().addScaledVector(up, -R * 0.75));
    }
  }
  kit.material = stone;
}

/** A steep roof over a box from `eaves` to `ridge` along z (`long` 'z') or x; `hip`: how far its ends lean in ([start, end], 0: open for a gable). */
export function steepRoof(kit: MeshKit, x0: number, z0: number, x1: number, z1: number, eaves: number, ridge: number, long: 'x' | 'z', hip: [number, number] = [0, 0]) {
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, z = long === 'z';
  const a = z ? v3(mx, ridge, z0 + hip[0]) : v3(x0 + hip[0], ridge, mz), b = z ? v3(mx, ridge, z1 - hip[1]) : v3(x1 - hip[1], ridge, mz);
  const c = [v3(x0, eaves, z0), v3(x1, eaves, z0), v3(x1, eaves, z1), v3(x0, eaves, z1)];
  if (z) { kit.quad(c[0], c[3], b, a, v3(-1, 1, 0)); kit.quad(c[1], c[2], b, a, v3(1, 1, 0)); if (hip[0]) kit.tri(c[0], c[1], a, v3(0, 1, -1)); if (hip[1]) kit.tri(c[3], c[2], b, v3(0, 1, 1)); }
  else { kit.quad(c[0], c[1], b, a, v3(0, 1, -1)); kit.quad(c[3], c[2], b, a, v3(0, 1, 1)); if (hip[0]) kit.tri(c[0], c[3], a, v3(-1, 1, 0)); if (hip[1]) kit.tri(c[1], c[2], b, v3(1, 1, 0)); }
  return [a, b] as const;
}

/** A low building beside the church (a sacristy, a cloister's side): plain lancets between shallow buttresses, a hipped roof. */
export function annex(kit: MeshKit, x0: number, z0: number, x1: number, z1: number, eaves: number, ridge: number, detail: Detail, bay = 5.4) {
  const tall = eaves > 8;
  for (const { f, half } of boxFaces(kit, x0, z0, x1, z1)) {
    const n = Math.max(1, Math.round(half * 2 / bay)), w = half * 2 / n, sill = tall ? 3.4 : 1.4;
    kit.material = 'stone';
    windowWall(f, -half, half, -3, eaves, Array.from({ length: n }, (_, i) => ({ u: -half + (i + 0.5) * w, half: 0.9, y0: sill, spring: Math.max(sill + 0.6, eaves - (tall ? 4.6 : 2.4)), rise: tall ? 1.7 : 1.3, lights: 1 })), detail);
    if (detail === 2) continue;
    kit.material = 'trim'; f.block(-half, half, eaves - 0.5, eaves, 0, 0.35);
    kit.material = 'stone';
    if (tall) for (let i = 0; i <= n; i++) buttress(f, Math.max(-half + 0.5, Math.min(half - 0.5, -half + i * w)), 0.5, [[0.9, eaves - 2.4]], detail, { y0: -3, blind: false });
  }
  kit.material = 'roof';
  const hip = Math.min(x1 - x0, z1 - z0) / 2, e = 0.35;
  steepRoof(kit, x0 - e, z0 - e, x1 + e, z1 + e, eaves, ridge, x1 - x0 > z1 - z0 ? 'x' : 'z', [hip, hip]);
  if (detail === 0) kit.quad(v3(x0 - e, eaves, z0 - e), v3(x1 + e, eaves, z0 - e), v3(x1 + e, eaves, z1 + e), v3(x0 - e, eaves, z1 + e), DOWN);
}
