import type { LandmarkSolid } from './registry.ts';

// What the fortresses share on the plan side: the ground under them, curtain walls that follow
// it and towers, as plain arithmetic, no three.js (the tile worker reads the solids through it).
// The faces are drawn by fortParts.ts from the same stations, so the two cannot part.

export type P2 = [number, number];

/** The ground over the anchor's (m) on a square grid: rows along x, from the north (small z) down. */
export type GroundGrid = { x0: number; z0: number; step: number; nx: number; heights: readonly number[] };
export type Ground = (x: number, z: number) => number;

/** The grid read between its points, held at its edge. */
export const groundOn = (g: GroundGrid): Ground => (x, z) => {
  const nz = g.heights.length / g.nx;
  const fx = Math.min(g.nx - 1.0001, Math.max(0, (x - g.x0) / g.step)), fz = Math.min(nz - 1.0001, Math.max(0, (z - g.z0) / g.step));
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, h = (a: number, b: number) => g.heights[b * g.nx + a];
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
};

/**
 * A curtain wall: `line` is its outer face, the outside on the left hand as one walks along it
 * (clockwise round a fort as seen from above), a point's third number the walk's height there if
 * it is not `h`. `t` thick inwards; over the walk a parapet `mh` high with its merlons (0: none).
 */
export type Curtain = { line: (P2 | [number, number, number])[]; t: number; h: number; mh: number; foot?: number };

/** A place along a wall: its outer edge, the way out (longer at a bend, so that the thickness stays), the walk's height, the ground. */
export type Station = { x: number; z: number; nx: number; nz: number; h: number; g: number };

export function stations(c: Curtain, step: number, ground: Ground | null): Station[] {
  const n = c.line.length, normal = (i: number) => {
    const [ax, az] = c.line[i], [bx, bz] = c.line[i + 1], l = Math.hypot(bx - ax, bz - az);
    return [(bz - az) / l, -(bx - ax) / l];
  };
  const out: Station[] = [];
  const put = (x: number, z: number, nx: number, nz: number, h: number) => out.push({ x, z, nx, nz, h, g: ground ? ground(x - nx * c.t / 2, z - nz * c.t / 2) : 0 });
  for (let i = 0; i < n; i++) {
    const p = c.line[i], a = normal(Math.max(0, i - 1)), b = normal(Math.min(n - 2, i)), k = 1 / Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]), h = p[2] ?? c.h;
    put(p[0], p[1], (a[0] + b[0]) * k, (a[1] + b[1]) * k, h);
    if (i === n - 1) break;
    const q = c.line[i + 1], m = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step - 0.01), h1 = q[2] ?? c.h;
    for (let k2 = 1; k2 < m; k2++) { const f = k2 / m; put(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, b[0], b[1], h + (h1 - h) * f); }
  }
  return out;
}

const r2 = (v: number) => Math.round(v * 100) / 100;

/** The wall as solids, a piece for every `step` metres and every bend, each lifted by the ground at its middle. */
export function curtainSolids(c: Curtain, ground: Ground | null, step = 16): LandmarkSolid[] {
  const s = stations(c, step, ground), out: LandmarkSolid[] = [];
  for (let i = 0; i + 1 < s.length; i++) {
    const a = s[i], b = s[i + 1], inner = (p: Station): P2 => [r2(p.x - p.nx * c.t), r2(p.z - p.nz * c.t)];
    out.push({ rings: [[[r2(a.x), r2(a.z)], [r2(b.x), r2(b.z)], inner(b), inner(a)]], base: c.foot ?? -4, top: r2((a.h + b.h) / 2 + c.mh), ...(ground ? { lift: r2((a.g + b.g) / 2) } : {}) });
  }
  return out;
}

/**
 * A tower: a regular one of `n` sides and radius `r` about (x, z), or its own convex `ring`. The
 * fighting platform at `h`, a parapet with merlons `mh` over it; a narrower `drum` standing on the
 * platform; a pointed roof `cone` high over the topmost part. One lift for all of it.
 */
export type Tower = { x: number; z: number; r: number; n: number; turn?: number; ring?: P2[]; h: number; mh: number; foot?: number; batter?: number; drum?: { r: number; h: number }; cone?: { up: number; over: number }; lift?: number };

export const roundRing = (x: number, z: number, r: number, n: number, turn = 0): P2[] =>
  Array.from({ length: n }, (_, k) => { const a = turn + k / n * Math.PI * 2; return [r2(x + Math.cos(a) * r), r2(z + Math.sin(a) * r)]; });
export const towerRing = (t: Tower): P2[] => t.ring ?? roundRing(t.x, t.z, t.r, t.n, t.turn);
export const towerLift = (t: Tower, ground: Ground | null) => t.lift ?? (ground ? r2(ground(t.x, t.z)) : 0);

export function towerSolids(t: Tower, ground: Ground | null): LandmarkSolid[] {
  const lift = towerLift(t, ground), top = t.h + t.mh;
  const out: LandmarkSolid[] = [{ rings: [towerRing(t)], base: t.foot ?? -6, top, lift }];
  if (t.drum) out.push({ rings: [roundRing(t.x, t.z, t.drum.r, t.n, t.turn)], base: t.h, top: t.drum.h + t.mh, lift });
  return out;
}

/** A gate through a wall: its middle on the outer face, the way out, half its width in the wall, how thick and high; the way through. */
export type Gateway = { x: number; z: number; nx: number; nz: number; w: number; t: number; h: number; mh: number; half: number; spring: number; rise: number; foot?: number; shut?: boolean; lift?: number };

export function gatewaySolids(g: Gateway, ground: Ground | null): LandmarkSolid[] {
  const lift = g.lift ?? (ground ? r2(ground(g.x - g.nx * g.t / 2, g.z - g.nz * g.t / 2)) : 0), top = g.h + g.mh;
  const at = (u: number, d: number): P2 => [r2(g.x + g.nz * u + g.nx * d), r2(g.z - g.nx * u + g.nz * d)];
  const box = (u0: number, u1: number): P2[] => [at(u0, 0), at(u1, 0), at(u1, -g.t), at(u0, -g.t)];
  if (g.shut) return [{ rings: [box(-g.w, g.w)], base: g.foot ?? -5, top, lift }];
  return [
    { rings: [box(-g.w, -g.half)], base: g.foot ?? -5, top, lift }, { rings: [box(g.half, g.w)], base: g.foot ?? -5, top, lift },
    { rings: [box(-g.half, g.half)], base: r2(g.spring + g.rise * 0.7), top, lift },
  ];
}

/** The box round everything, unlifted: [x0, y0, z0, x1, y1, z1] with a margin. */
export function boxRound(rings: readonly (readonly P2[])[], margin: number): P2[] {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const ring of rings) for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  return [[x0 - margin, z0 - margin], [x1 + margin, z0 - margin], [x1 + margin, z1 + margin], [x0 - margin, z1 + margin]];
}

/** The ground along a polyline from samples every `step` metres of it; a point beside the line reads the place it stands by. */
export function groundAlong(line: readonly P2[], step: number, heights: readonly number[]): Ground {
  return (x, z) => {
    let best = Infinity, at = 0, s0 = 0;
    for (let i = 0; i + 1 < line.length; i++) {
      const [ax, az] = line[i], dx = line[i + 1][0] - ax, dz = line[i + 1][1] - az, l = Math.hypot(dx, dz), t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l / l));
      const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      if (d < best) { best = d; at = s0 + l * t; }
      s0 += l;
    }
    const f = Math.min(heights.length - 1.0001, Math.max(0, at / step)), i = Math.floor(f);
    return heights[i] + (heights[i + 1] - heights[i]) * (f - i);
  };
}

/** A place on a polyline `s` metres from its start, and the way along it there (halfway at a bend). */
export function placeOn(line: readonly P2[], s: number): { x: number; z: number; dx: number; dz: number } {
  let s0 = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], l = Math.hypot(bx - ax, bz - az), last = i + 2 === line.length;
    if (s <= s0 + l + 1e-6 || last) {
      let dx = (bx - ax) / l, dz = (bz - az) / l; const t = (s - s0) / l;
      if (!last && Math.abs(s - s0 - l) < 1e-3) { const [cx, cz] = line[i + 2], m = Math.hypot(cx - bx, cz - bz); dx += (cx - bx) / m; dz += (cz - bz) / m; const q = Math.hypot(dx, dz); dx /= q; dz /= q; }
      return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, dx, dz };
    }
    s0 += l;
  }
  throw new Error('an empty line');
}

/**
 * A long wall along the middle line `line`, from s0 to s1 metres of it, `side` 1: the outside on the left hand as one
 * walks, -1: on the right. Openings: with a `spring` an arched gate in a block of its own, without one a breach open
 * to the sky, the wall crumbling down to it. Towers stand `out` metres before the face.
 */
export type RunOpening = { s: number; half: number; spring?: number; rise?: number; wide?: number; over?: number };
export type RunTower = { s: number; kind: 'round' | 'square'; r: number; out: number; up: number };
export type RunSpec = { line: readonly P2[]; side: 1 | -1; s0: number; s1: number; t: number; h: number; mh: number; foot?: number; openings: readonly RunOpening[]; towers: readonly RunTower[]; stub?: number };
export type WallRun = { curtains: Curtain[]; stubs: Curtain[]; towers: Tower[]; gates: Gateway[] };

export function wallRun(w: RunSpec): WallRun {
  const run: WallRun = { curtains: [], stubs: [], towers: [], gates: [] }, foot = w.foot ?? -4, stub = w.stub ?? 7;
  const bends: number[] = []; { let s = 0; for (let i = 0; i + 1 < w.line.length; i++) bends.push(s += Math.hypot(w.line[i + 1][0] - w.line[i][0], w.line[i + 1][1] - w.line[i][1])); }
  const face = (s: number, d: number): P2 => { const p = placeOn(w.line, s); return [r2(p.x + p.dz * w.side * d), r2(p.z - p.dx * w.side * d)]; };
  const stretch = (a: number, b: number): P2[] => { const at = [a, ...bends.filter((s) => s > a + 0.6 && s < b - 0.6), b].map((s) => face(s, w.t / 2)); return w.side === 1 ? at : at.reverse(); };
  let from = w.s0, broken = false;
  const pieces = (a: number, b: number, crumbleA: boolean, crumbleB: boolean) => {
    const a1 = crumbleA ? a + stub : a, b1 = crumbleB ? b - stub : b;
    if (b1 - a1 > 1.5) run.curtains.push({ line: stretch(a1, b1), t: w.t, h: w.h, mh: w.mh, foot });
    // the wall going down to a breach
    const low = (p: P2[], down: boolean): Curtain['line'] => p.map((q, i) => { const f = i / (p.length - 1); return [q[0], q[1], r2(w.h * (down ? 1 - 0.55 * f : 0.45 + 0.55 * f))]; });
    if (crumbleA) run.stubs.push({ line: low(stretch(a, Math.min(a1, b)), w.side === -1), t: w.t, h: w.h, mh: 0, foot });
    if (crumbleB) run.stubs.push({ line: low(stretch(Math.max(b1, a), b), w.side === 1), t: w.t, h: w.h, mh: 0, foot });
  };
  for (const o of [...w.openings].sort((a, b) => a.s - b.s)) {
    if (o.s <= w.s0 || o.s >= w.s1) continue;
    const arch = o.spring !== undefined, wide = o.wide ?? o.half + 1.9;
    pieces(from, arch ? o.s - wide + 0.3 : o.s - o.half, broken, !arch);
    if (arch) {
      const p = placeOn(w.line, o.s), nx = p.dz * w.side, nz = -p.dx * w.side, d = w.t / 2 + 0.35;
      run.gates.push({ x: r2(p.x + nx * d), z: r2(p.z + nz * d), nx, nz, w: wide, t: w.t + 0.7, h: w.h + (o.over ?? 1.2), mh: w.mh, half: o.half, spring: o.spring!, rise: o.rise ?? o.half * 0.9, foot: foot - 1 });
    }
    from = arch ? o.s + wide - 0.3 : o.s + o.half; broken = !arch;
  }
  pieces(from, w.s1, broken, false);
  for (const t of w.towers) {
    if (t.s < w.s0 || t.s > w.s1) continue;
    const p = placeOn(w.line, t.s), nx = p.dz * w.side, nz = -p.dx * w.side, at = (u: number, d: number): P2 => [r2(p.x + p.dx * u + nx * d), r2(p.z + p.dz * u + nz * d)];
    const h = w.h + t.up, common = { r: t.r, h, mh: w.mh, foot: foot - 2, batter: 0.25 };
    if (t.kind === 'round') { const [x, z] = at(0, w.t / 2 + t.out - t.r); run.towers.push({ x, z, n: 14, turn: Math.atan2(nz, nx), ...common }); }
    else { const d0 = -w.t / 2 + 0.4, d1 = w.t / 2 + t.out, [x, z] = at(0, (d0 + d1) / 2); run.towers.push({ x, z, n: 4, ring: [at(-t.r, d0), at(t.r, d0), at(t.r, d1), at(-t.r, d1)], ...common }); }
  }
  return run;
}

export const runSolids = (run: WallRun, ground: Ground | null, step = 20): LandmarkSolid[] => [
  ...run.towers.flatMap((t) => towerSolids(t, ground)), ...run.gates.flatMap((g) => gatewaySolids(g, ground)),
  ...run.curtains.flatMap((c) => curtainSolids(c, ground, step)), ...run.stubs.flatMap((c) => curtainSolids(c, ground, 8)),
];

/** A strip beside the run's middle line, `out` metres to the outside and `back` to the inside: a ring for `clear`. */
export function runStrip(w: RunSpec, out: number, back: number, step = 40): P2[] {
  const n = Math.max(2, Math.ceil((w.s1 - w.s0) / step)), at = (s: number, d: number): P2 => { const p = placeOn(w.line, s); return [r2(p.x + p.dz * w.side * d), r2(p.z - p.dx * w.side * d)]; };
  const s = Array.from({ length: n + 1 }, (_, i) => w.s0 + (w.s1 - w.s0) * i / n);
  return [...s.map((v) => at(v, out)), ...s.reverse().map((v) => at(v, -back))];
}

/** The box of solids, a margin wider each way: an entry's bounds. */
export function boundsOf(solids: readonly LandmarkSolid[], margin: number, top: number): [number, number, number, number, number, number] {
  const b: [number, number, number, number, number, number] = [Infinity, Infinity, Infinity, -Infinity, top, -Infinity];
  for (const s of solids) { b[1] = Math.min(b[1], s.base); for (const [x, z] of s.rings[0]) { b[0] = Math.min(b[0], x); b[3] = Math.max(b[3], x); b[2] = Math.min(b[2], z); b[5] = Math.max(b[5], z); } }
  return [r2(b[0] - margin), b[1], r2(b[2] - margin), r2(b[3] + margin), r2(b[4]), r2(b[5] + margin)];
}
