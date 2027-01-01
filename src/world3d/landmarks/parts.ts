import { MeshKit, v3, type V3 } from './meshKit.ts';

// The parts the landmark buildings share: walls with arched openings, columns, mouldings swept
// round a plan, turned shapes (domes, minarets, spires), roofs. All drawn into a MeshKit, every
// face wound by its own profile, so flat ledges and onion domes face the right way too.

export type Detail = 0 | 1 | 2;
export type Plan = [number, number][];
/** Bottom to top: how far out of the plan (or from the axis), and how high. */
export type Profile = [number, number][];
/** An arched opening: its middle, half width, sill, springing line and the arch's rise over it (0: flat). */
export type Opening = { u: number; half: number; y0: number; spring: number; rise: number };

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

export const rect = (x0: number, z0: number, x1: number, z1: number): Plan => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const ngon = (x: number, z: number, r: number, n: number, turn = 0): Plan =>
  Array.from({ length: n }, (_, k) => {
    const a = turn + k / n * Math.PI * 2;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });
/** A square of half side `h` with its corners cut `c` along each side. */
export const cutSquare = (h: number, c: number): Plan =>
  [[-h + c, -h], [h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c]];

/** An arch over (−half, 0)…(half, 0), left to right: round, pointed when it rises over its half width, else flattened. */
export function archCurve(half: number, rise: number, n: number): [number, number][] {
  if (rise <= 0) return [[-half, 0], [half, 0]];
  if (rise <= half + 1e-6) {
    return Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI * (1 - i / n);
      return [Math.cos(a) * half, Math.sin(a) * rise];
    });
  }
  const e = (rise * rise - half * half) / (2 * half), r = half + e, top = Math.asin(rise / r), m = Math.max(1, Math.ceil(n / 2));
  const right = Array.from({ length: m + 1 }, (_, i): [number, number] => [r * Math.cos(top * i / m) - e, r * Math.sin(top * i / m)]);
  right[m] = [0, rise];
  return [...right.map(([u, y]): [number, number] => [-u, y]), ...right.slice(0, m).reverse()];
}

/** One face of a building: `u` left to right as seen from outside, `y` up, `d` out of it. (nx, nz) is its unit normal. */
export function facade(kit: MeshKit, x: number, z: number, nx: number, nz: number) {
  const out = v3(nx, 0, nz);
  const at = (u: number, y: number, d: number) => v3(x + nz * u + nx * d, y, z - nx * u + nz * d);
  const side = (sign: number) => v3(nz * sign, 0, -nx * sign);
  const panel = (u0: number, u1: number, y0: number, y1: number, d: number) =>
    kit.quad(at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d), out);
  /** A box set on the face; its back is left open. */
  const block = (u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, top = true, bottom = true) => {
    // The five faces use the same eight points. Keep the order and the
    // diagonal of each quad, including boxes with a reversed depth.
    const a = at(u0, y0, d1), b = at(u1, y0, d1), c = at(u1, y1, d1), d = at(u0, y1, d1);
    const e = at(u0, y0, d0), f = at(u1, y0, d0), g = at(u1, y1, d0), h = at(u0, y1, d0);
    kit.quad(a, b, c, d, out);
    kit.quad(e, a, d, h, side(-1));
    kit.quad(f, b, c, g, side(1));
    if (top) kit.quad(h, g, c, d, UP);
    if (bottom && y0 > 0) kit.quad(e, f, b, a, DOWN);
  };
  const curve = (o: Opening, n: number, grow = 0) =>
    archCurve(o.half + grow, o.rise > 0 ? o.rise + grow : 0, n).map(([u, y]): [number, number] => [o.u + u, o.spring + y + (o.rise > 0 ? 0 : grow)]);
  /** The closed shape of an opening at depth `d`: a pane, or the back of a niche. */
  const fill = (o: Opening, d: number, n: number) => {
    const top = curve(o, n);
    if (o.spring > o.y0) panel(o.u - o.half, o.u + o.half, o.y0, o.spring, d);
    if (o.rise > 0) for (let i = 1; i < top.length - 1; i++) kit.tri(at(...top[0], d), at(...top[i], d), at(...top[i + 1], d), out);
  };
  /**
   * A flat wall at depth 0 with its openings cut out (left to right, apart from one another), each
   * with a reveal `depth` metres deep in the `reveal` material and closed behind in `back`, if given.
   */
  const wall = (u0: number, u1: number, y0: number, y1: number, openings: Opening[], n: number,
    options: { depth?: number; reveal?: string; back?: string; jambs?: boolean } = {}) => {
    const { depth = 0, reveal, back, jambs = true } = options, stone = kit.material;
    let from = u0;
    for (const o of openings) {
      const l = o.u - o.half, r = o.u + o.half, top = curve(o, n);
      kit.material = stone;
      if (l > from) panel(from, l, y0, y1, 0);
      if (o.y0 > y0) panel(l, r, y0, o.y0, 0);
      // Triangulate each shoulder from its upper corner. The two fans
      // meet at the crown, with no subdivisions along the straight lintel.
      const left = at(l, y1, 0), right = at(r, y1, 0);
      const crown = Math.floor(top.length / 2);
      for (let i = 0; i < top.length - 1; i++) {
        kit.tri(at(...top[i], 0), at(...top[i + 1], 0), i < crown ? left : right, out);
      }
      kit.tri(left, at(...top[crown], 0), right, out);
      if (depth > 0) {
        if (reveal) kit.material = reveal;
        if (jambs) for (const s of [-1, 1]) kit.quad(at(o.u + s * o.half, o.y0, 0), at(o.u + s * o.half, o.spring, 0), at(o.u + s * o.half, o.spring, -depth), at(o.u + s * o.half, o.y0, -depth), side(-s));
        if (o.y0 > y0) kit.quad(at(l, o.y0, 0), at(r, o.y0, 0), at(r, o.y0, -depth), at(l, o.y0, -depth), UP);
        for (let i = 0; i < top.length - 1; i++) {
          const [a, b] = [top[i], top[i + 1]];
          // down and towards the middle: the underside of the arch
          const inward = at(o.u, o.spring - 1, 0).sub(at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0));
          kit.quad(at(...a, 0), at(...b, 0), at(...b, -depth), at(...a, -depth), inward);
        }
        if (back) { kit.material = back; fill(o, -depth, n); }
      }
      from = r;
    }
    kit.material = stone;
    if (u1 > from) panel(from, u1, y0, y1, 0);
  };
  /** A flat band round an opening's head (and down its sides), `w` wide, standing `d` out. */
  const surround = (o: Opening, w: number, d: number, n: number, legs = true) => {
    const l = o.u - o.half, r = o.u + o.half, flat = o.rise <= 0, head = o.spring + (flat ? w : 0);
    if (legs) {
      // Under a flat head the jambs run up to its top edge. A curved head covers the full top face of each jamb.
      block(l - w, l, o.y0, head, 0, d, flat);
      block(r, r + w, o.y0, head, 0, d, flat);
    }
    if (flat) {
      if (!legs) { block(l - w, r + w, o.spring, head, 0, d); return; }
      // The lintel is a plain rectangle between the jambs.
      panel(l, r, o.spring, head, d);
      if (d > 0) kit.quad(at(l, o.spring, 0), at(r, o.spring, 0), at(r, o.spring, d), at(l, o.spring, d), DOWN);
      kit.quad(at(l, head, d), at(r, head, d), at(r, head, 0), at(l, head, 0), UP);
      return;
    }
    const inner = curve(o, n), outer = curve(o, n, w);
    for (let i = 0; i < inner.length - 1; i++) {
      kit.quad(at(...inner[i], d), at(...inner[i + 1], d), at(...outer[i + 1], d), at(...outer[i], d), out);
      // Continue the reveal from the wall plane to the face of the frame.
      const [a,b] = [inner[i], inner[i+1]];
      const inward = at(b[1]-a[1],a[0]-b[0],0).sub(at(0,0,0));
      if (d>0) kit.quad(at(...a,0),at(...b,0),at(...b,d),at(...a,d),inward);
      const up = at((outer[i][0] + outer[i + 1][0]) / 2, (outer[i][1] + outer[i + 1][1]) / 2, 0).sub(at(o.u, o.spring - 0.01, 0));
      kit.quad(at(...outer[i], d), at(...outer[i + 1], d), at(...outer[i + 1], 0), at(...outer[i], 0), up);
    }
  };
  return { kit, out, at, panel, block, wall, fill, surround };
}
export type Facade = ReturnType<typeof facade>;

/** The faces of a box, each from its own middle: front (+z), right, back, left, with half its length. */
export function boxFaces(kit: MeshKit, x0: number, z0: number, x1: number, z1: number) {
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  return [
    { f: facade(kit, mx, z1, 0, 1), half: hx }, { f: facade(kit, x1, mz, 1, 0), half: hz },
    { f: facade(kit, mx, z0, 0, -1), half: hx }, { f: facade(kit, x0, mz, -1, 0), half: hz },
  ];
}

/** A shape turned about the upright through (x, z): [radius, y] bottom to top. */
export function turned(kit: MeshKit, x: number, z: number, profile: Profile, n: number, turn = 0, cap: 'closed' | 'open' = 'closed') {
  const dir = Array.from({ length: n }, (_, k) => { const a = turn + k / n * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });
  const p = (k: number, [r, y]: [number, number]) => v3(x + dir[k % n][0] * r, y, z + dir[k % n][1] * r);
  for (let i = 0; i < profile.length - 1; i++) {
    const a = profile[i], b = profile[i + 1];
    for (let k = 0; k < n; k++) {
      const out = v3(dir[k][0] + dir[(k + 1) % n][0], 0, dir[k][1] + dir[(k + 1) % n][1]).normalize().multiplyScalar(b[1] - a[1]);
      out.y = a[0] - b[0];
      kit.quad(p(k, a), p(k + 1, a), p(k + 1, b), p(k, b), out);
    }
  }
  const last = profile[profile.length - 1];
  if (cap === 'closed' && last[0] > 1e-3) kit.fan(dir.map((_, k) => p(k, last)), UP);
}

/** Walls and mouldings round a convex plan: [out of the plan, y] bottom to top, closed on top. */
export function swept(kit: MeshKit, plan: Plan, profile: Profile, cap = true) {
  const n = plan.length;
  let turn = 0;
  for (let i = 0; i < n; i++) { const a = plan[i], b = plan[(i + 1) % n]; turn += a[0] * b[1] - b[0] * a[1]; }
  const s = Math.sign(turn);
  const normal = plan.map((a, i) => {
    const b = plan[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [s * (b[1] - a[1]) / l, -s * (b[0] - a[0]) / l];
  });
  const p = (i: number, [o, y]: [number, number]) => {
    const [px, pz] = plan[i % n], a = normal[(i + n - 1) % n], b = normal[i % n], k = o / (1 + a[0] * b[0] + a[1] * b[1]);
    return v3(px + (a[0] + b[0]) * k, y, pz + (a[1] + b[1]) * k);
  };
  for (let j = 0; j < profile.length - 1; j++) {
    const a = profile[j], b = profile[j + 1];
    for (let i = 0; i < n; i++) {
      const [nx, nz] = normal[i], rise = b[1] - a[1];
      kit.quad(p(i, a), p(i + 1, a), p(i + 1, b), p(i, b), v3(nx * rise, a[0] - b[0], nz * rise));
    }
  }
  if (cap) kit.fan(plan.map((_, i) => p(i, profile[profile.length - 1])), UP);
}

/** A moulding: springs from the wall, stands `o` out, flat on top. */
export const cornice = (o: number, y0: number, y1: number, detail: Detail): Profile =>
  detail === 2 ? [[o, y0], [o, y1]] : [[0, y0], [o * 0.45, y0 + (y1 - y0) * 0.35], [o, y0 + (y1 - y0) * 0.6], [o, y1]];

/** A column on a square plinth, its shaft drawn in, with a spreading capital; the base and capital in `caps`, if given. */
export function column(kit: MeshKit, x: number, z: number, y0: number, y1: number, r: number, detail: Detail, caps?: string) {
  const shaft = kit.material;
  if (detail === 2) { turned(kit, x, z, [[r, y0], [r * 0.9, y1]], 4, Math.PI / 4); return; }
  const h = r * 0.55, sides = detail === 0 ? 12 : 7, neck = y1 - h * (caps ? 3.6 : 2.1);
  if (caps) kit.material = caps;
  swept(kit, rect(x - r * 1.25, z - r * 1.25, x + r * 1.25, z + r * 1.25), [[0, y0], [0, y0 + h]]);
  swept(kit, rect(x - r * 1.25, z - r * 1.25, x + r * 1.25, z + r * 1.25), [[-r * 0.2, y1 - h], [0, y1 - h], [0, y1]], false);
  if (caps) turned(kit, x, z, [[r * 0.88, neck], [r * 1.18, y1 - h]], sides);
  if (detail === 0) turned(kit, x, z, [[r * 1.18, y0 + h], [r * 1.18, y0 + h * 1.5], [r, y0 + h * 2]], sides);
  kit.material = shaft;
  turned(kit, x, z, [[r, y0 + h * (detail === 0 ? 2 : 1)], [r * 0.84, neck], ...(caps ? [] : [[r * 1.12, y1 - h] as [number, number]])], sides);
}

/** The materials a portico is drawn in. */
export type Order = { shaft: string; caps?: string; stone: string; trim: string; field: string; roof: string };

/**
 * A temple front on a face: `count` columns across 2 × `half`, `out` metres before the wall, on a
 * base `y0` high, up to `y1`; the entablature to `y2`, a gable `rise` over it running back into
 * the building. `rows`: where the columns stand out of the wall, the front row last; those behind
 * leave out the middle. Without a rise the entablature is flat on top. `relief`: a carved group in the gable.
 */
export function portico(f: Facade, o: { half: number; out: number; count: number; y0: number; y1: number; y2: number; rise: number; r: number; back?: number; rows?: number[]; steps?: number; relief?: string }, m: Order, detail: Detail) {
  const { kit, at, block, out } = f, { half, y0, y1, y2, rise, r, back = 0, rows = [], steps = 3 } = o;
  const front = o.out - r * 1.4;
  kit.material = m.stone;
  const n = detail === 2 ? Math.min(1, steps) : steps;
  for (let i = 0; i < n; i++) block(-half - (n - i) * 0.55, half + (n - i) * 0.55, y0 * i / n, y0 * (i + 1) / n, 0, o.out + (n - i) * 0.55);
  kit.material = m.shaft;
  for (const d of [...rows, front]) for (let i = 0; i < o.count; i++) {
    // the inner rows stand only towards the ends, leaving the way to the door
    if (d !== front && Math.abs(i - (o.count - 1) / 2) < o.count / 4) continue;
    const p = at(-half + r * 1.4 + i * (half - r * 1.4) * 2 / (o.count - 1), 0, d);
    column(kit, p.x, p.z, y0, y1, r, detail, m.caps);
  }
  kit.material = m.stone;
  block(-half, half, y1, y2, 0, o.out);
  kit.material = m.trim;
  const e = r * 0.75, top = y2 + e * 0.9;
  if (detail < 2) block(-half - 0.08, half + 0.08, y1 + (y2 - y1) * 0.36, y1 + (y2 - y1) * 0.46, 0, o.out + 0.12);
  block(-half - e, half + e, y2, top, 0, o.out + e);
  if (rise <= 0) return top;
  const apex = top + rise, w = half + e;
  kit.material = m.field;
  kit.tri(at(-w, top, o.out - 0.15), at(w, top, o.out - 0.15), at(0, apex, o.out - 0.15), out);
  if (o.relief && detail === 0) {
    // the carved group: figures filling the gable, tallest in the middle
    kit.material = o.relief;
    const count = Math.round(half * 0.9);
    for (let i = -count; i <= count; i++) {
      const u = i / count * half * 0.82, h = rise * (1 - Math.abs(u) / w) * 0.86, p = at(u, 0, o.out + e * 0.35);
      if (h > 0.8) figure(kit, p.x, p.z, top, h * (i % 2 ? 0.82 : 1), 1);
    }
  }
  for (const s of [-1, 1]) {
    kit.material = m.trim;
    const a = at(s * w, top, o.out + e), b = at(0, apex, o.out + e), c = at(0, apex + e, o.out + e), d = at(s * w, top + e * 0.55, o.out + e);
    kit.quad(a, b, c, d, out);
    // the underside of the raking cornice
    if (detail === 0) kit.quad(a, b, at(0, apex, o.out - 0.15), at(s * w, top, o.out - 0.15), v3(0, -1, 0));
    kit.quad(a, d, at(s * w, top + e * 0.55, -back), at(s * w, top, -back), at(s, 0, 0).sub(at(0, 0, 0)));
    kit.material = m.roof;
    kit.quad(d, c, at(0, apex + e, -back), at(s * w, top + e * 0.55, -back), at(s, 1, 0).sub(at(0, 0, 0)));
  }
  return apex + e;
}

/** A straight-sided block between two polylines of the same count (an arc of wall, a curved entablature): all its faces. */
export function strip(kit: MeshKit, inner: Plan, outer: Plan, y0: number, y1: number, ends: [boolean, boolean] = [true, true], under = true) {
  const p = ([x, z]: [number, number], y: number) => v3(x, y, z);
  for (let i = 0; i < inner.length - 1; i++) {
    const [a, b, c, d] = [inner[i], inner[i + 1], outer[i + 1], outer[i]];
    const away = v3(c[0] + d[0] - a[0] - b[0], 0, c[1] + d[1] - a[1] - b[1]);
    kit.quad(p(d, y0), p(c, y0), p(c, y1), p(d, y1), away);
    kit.quad(p(a, y0), p(b, y0), p(b, y1), p(a, y1), away.clone().negate());
    kit.quad(p(a, y1), p(b, y1), p(c, y1), p(d, y1), UP);
    if (under) kit.quad(p(a, y0), p(b, y0), p(c, y0), p(d, y0), DOWN);
  }
  for (const [k, l] of [[0, 1], [inner.length - 1, inner.length - 2]]) {
    if (!ends[k === 0 ? 0 : 1]) continue;
    kit.quad(p(inner[k], y0), p(outer[k], y0), p(outer[k], y1), p(inner[k], y1), v3(inner[k][0] - inner[l][0], 0, inner[k][1] - inner[l][1]));
  }
}

/** A round dome's profile from radius `r` at `y0` to `top` at `y1`, in `n` steps. */
export const domeProfile = (r: number, y0: number, y1: number, top: number, n: number): Profile =>
  Array.from({ length: n + 1 }, (_, i) => {
    const end = Math.acos(top / r), a = end * i / n;
    return [r * Math.cos(a), y0 + (y1 - y0) * Math.sin(a) / Math.sin(end)];
  });

/** Points of a circle (or an ellipse) round (x, z): `a0` to `a1` radians in `n` steps, both ends in. */
export const arcPoints = (x: number, z: number, rx: number, rz: number, a0: number, a1: number, n: number): Plan =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * rx, z + Math.sin(a) * rz]; });

/** An Orthodox cross, its face to z (turned `a` about the upright), `h` tall. */
export function cross(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail, a = 0) {
  const c = Math.cos(a), s = Math.sin(a), w = h * 0.045;
  const bar = (u: number, y0: number, y1: number) => kit.beam(v3(x - c * u, (y0 + y1) / 2, z - s * u), v3(x + c * u, (y0 + y1) / 2, z + s * u), w * 1.4, y1 - y0, v3(0, 1, 0), [true, true]);
  kit.beam(v3(x, y, z), v3(x, y + h, z), w * 2, w * 1.4, v3(-s, 0, c), [false, true]);
  bar(h * 0.27, y + h * 0.62, y + h * 0.71);
  if (detail === 0) bar(h * 0.14, y + h * 0.82, y + h * 0.89);
}

/** A saddle roof over a box, its ridge along the longer side; the gable ends go to `gable`. */
export function saddle(kit: MeshKit, x0: number, z0: number, x1: number, z1: number, eaves: number, ridge: number, gable: string) {
  const roof = kit.material, long = x1 - x0 >= z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const [a, b] = long ? [v3(x0, ridge, mz), v3(x1, ridge, mz)] : [v3(mx, ridge, z0), v3(mx, ridge, z1)];
  for (const s of [-1, 1]) {
    const [c, d]: V3[] = long ? [v3(x0, eaves, s > 0 ? z1 : z0), v3(x1, eaves, s > 0 ? z1 : z0)] : [v3(s > 0 ? x1 : x0, eaves, z0), v3(s > 0 ? x1 : x0, eaves, z1)];
    kit.quad(c, d, b, a, long ? v3(0, 1, s) : v3(s, 1, 0));
  }
  kit.material = gable;
  if (long) for (const [x, s] of [[x0, -1], [x1, 1]]) kit.tri(v3(x, eaves, z0), v3(x, eaves, z1), v3(x, ridge, mz), v3(s, 0, 0));
  else for (const [z, s] of [[z0, -1], [z1, 1]]) kit.tri(v3(x0, eaves, z), v3(x1, eaves, z), v3(mx, ridge, z), v3(0, 0, s));
  kit.material = roof;
}

/** A standing robed figure `h` tall, for reliefs and parapets: a mass, not a portrait. */
export function figure(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail) {
  if (detail === 2) return;
  turned(kit, x, z, detail === 0
    ? [[h * 0.15, y], [h * 0.105, y + h * 0.4], [h * 0.1, y + h * 0.56], [h * 0.135, y + h * 0.72], [h * 0.115, y + h * 0.79], [h * 0.04, y + h * 0.83], [h * 0.062, y + h * 0.88], [h * 0.062, y + h * 0.94], [0, y + h]]
    : [[h * 0.14, y], [h * 0.1, y + h * 0.5], [h * 0.13, y + h * 0.74], [h * 0.045, y + h * 0.83], [h * 0.06, y + h * 0.92], [0, y + h]], detail === 0 ? 8 : 5);
}

/** A block that stands free, such as a parapet, a coping or a garden wall: `block` leaves out the back, and one would see through it from there. */
export function thick(f: Facade, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) {
  f.block(u0, u1, y0, y1, d0, d1);
  f.kit.quad(f.at(u1, y0, d0), f.at(u0, y0, d0), f.at(u0, y1, d0), f.at(u1, y1, d0), f.out.clone().negate());
}
