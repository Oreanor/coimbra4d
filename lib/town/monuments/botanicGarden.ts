import { projectFlows, ringJets } from '../flow.ts';
import { figure, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import type { Monument } from '../city.ts';
import { CORNERS, DECKS, HOUSE, NICHES, POOL, RAILING_NORTH, RAILING_SOUTH, SQUARE, WALK, WALL_A, WALL_B, WALL_C, WALL_U, Y_A, Y_B, Y_C, Y_U, across, deck, gardenLevel, on, place, ringBeds, standing, strips, type Deck, type Line, type P2 } from './gardenPlan.ts';
import { facade, fan, MeshKit, v3, walling, wing, type Detail, type Facade } from './modernParts.ts';

// The Botanical Garden of the University, from 1774. The hill is too steep and the drawn land too coarse for its terraces, so the garden brings its own ground:
// every level (gardenPlan.ts) is drawn at its measured height, with its retaining walls down to the next, and the land is kept under it (scripts/land.mjs).
// Each part has its own entry and its own years in data/monuments.json. What is measured, what is read off photographs and what is a guess is said there and in
// sites/coimbra-timeline/dossiers/jardim-botanico.md.

type Scene = { kit: MeshKit; ground: (x: number, z: number) => number; detail: Detail; year: number; it: Monument };
const UP = v3(0, 1, 0), WALL = 'rough', STONE = 'stone', SAND = 'pathSand', EARTH = 'bedEarth', GREEN = 'leaf', GRASS = 'lawn', IRON = 'iron';

/** Draws in metres of the town and heights over the sea; the entry says only where its own frame is. */
const town = (draw: (s: Scene) => void): Builder => (kit, it, ground, detail, year) => {
  const own = new MeshKit(), a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), floor = it.floor ?? 0;
  const to = (x: number, y: number, z: number) => { const dx = x - it.at[0], dz = z - it.at[1]; return v3(dx * oz - dz * ox, y - floor, dx * ox + dz * oz); };
  projectFlows(own, kit, p => to(p.x, p.y, p.z));
  draw({ kit: own, detail, year, it, ground: (x, z) => { const p = to(x, 0, z); return ground(p.x, p.z) + floor; } });
  for (const [matter, geometry] of own.finish()) {
    const p = geometry.getAttribute('position'), v = (i: number) => to(p.getX(i), p.getY(i), p.getZ(i));
    kit.material = matter;
    for (let i = 0; i < p.count; i += 3) kit.tri(v(i), v(i + 1), v(i + 2));
  }
};

/** The face from `a` to `b`, left to right as seen from outside; `u` runs from `a`. */
const face = (kit: MeshKit, a: P2, b: P2) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { f: facade(kit, a[0], a[1], -(b[1] - a[1]) / l, (b[0] - a[0]) / l), l }; };
const along = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** A box on a face without its underside; `back`: seen from behind as well. */
function block(f: Facade, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, back = false) {
  const { kit, at, panel, out } = f, side = at(1, 0, 0).sub(at(0, 0, 0));
  panel(u0, u1, y0, y1, d1);
  kit.quad(at(u0, y0, d0), at(u0, y0, d1), at(u0, y1, d1), at(u0, y1, d0), side.clone().negate());
  kit.quad(at(u1, y0, d0), at(u1, y0, d1), at(u1, y1, d1), at(u1, y1, d0), side);
  kit.quad(at(u0, y1, d0), at(u1, y1, d0), at(u1, y1, d1), at(u0, y1, d1), UP);
  if (back) kit.quad(at(u0, y0, d0), at(u1, y0, d0), at(u1, y1, d0), at(u0, y1, d0), out.clone().negate());
}
/** The same where it stands out over what is below it, so that its underside is seen: a cornice, a seat. */
function ledge(f: Facade, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, back = false) { block(f, u0, u1, y0, y1, d0, d1, back); f.kit.quad(f.at(u0, y0, d0), f.at(u1, y0, d0), f.at(u1, y0, d1), f.at(u0, y0, d1), v3(0, -1, 0)); }
/** A flat strip between two points of a face, `w` broad, seen from the front and, `both`, from behind. */
function bar(f: Facade, [u0, y0]: P2, [u1, y1]: P2, w: number, d: number, both = false) {
  const l = Math.hypot(u1 - u0, y1 - y0) || 1, a = -(y1 - y0) / l * w / 2, b = (u1 - u0) / l * w / 2, p = (o: number) => [f.at(u0 + a, y0 + b, o), f.at(u1 + a, y1 + b, o), f.at(u1 - a, y1 - b, o), f.at(u0 - a, y0 - b, o)] as const;
  f.kit.quad(...p(d), f.out); if (both) f.kit.quad(...p(d), f.out.clone().negate()); // (in one plane: two leaves of iron with a gap would let the eye through)
}
/** A hoop of such strips, or a part of one. */
function hoop(f: Facade, u: number, y: number, r: number, w: number, d: number, n: number, a0 = 0, a1 = 2 * Math.PI, both = true, tall = 1) {
  const p = (i: number): P2 => { const a = a0 + (a1 - a0) * i / n; return [u + Math.cos(a) * r, y + Math.sin(a) * r * tall]; };
  for (let i = 0; i < n; i++) bar(f, p(i), p(i + 1), w, d, both);
}
/** A square post: half its breadth, `way` = atan2(dx, dz) of the line it stands in. */
const post = (kit: MeshKit, x: number, z: number, y0: number, y1: number, half: number, way = 0) => turned(kit, x, z, [[half * Math.SQRT2, y0], [half * Math.SQRT2, y1]], 4, Math.PI / 4 - way);
/** The underside of such a post, where it stands out over the one below it. */
const under = (kit: MeshKit, x: number, z: number, y: number, half: number, way = 0) => { const c = Math.cos(way) * half, s = Math.sin(way) * half; kit.quad(v3(x - c - s, y, z + s - c), v3(x + c - s, y, z - s - c), v3(x + c + s, y, z - s + c), v3(x - c + s, y, z + s + c), v3(0, -1, 0)); };
/** An urn of the shape of a bell with its cone, as every pier of the street front has one. */
const urn = (kit: MeshKit, x: number, z: number, y: number, h: number, n = 5) => turned(kit, x, z, n < 5 ? [[h * 0.13, y], [h * 0.34, y + h * 0.58], [0, y + h]] : [[h * 0.2, y], [h * 0.12, y + h * 0.16], [h * 0.34, y + h * 0.56], [h * 0.2, y + h * 0.68], [0, y + h]], n);

/** A broad garden vase on a foot. */
const vase = (kit: MeshKit, x: number, z: number, y: number, h: number, n = 6) => turned(kit, x, z, [[h * 0.17, y], [h * 0.1, y + h * 0.2], [h * 0.38, y + h * 0.5], [h * 0.42, y + h * 0.78], [h * 0.34, y + h * 0.86], [0, y + h]], n);

/** The top of a level piece, or of that part of it between two z. */
function top({ kit }: Scene, d: Deck, matter: string, over = 0, from = -Infinity, to = Infinity) {
  const zs = [...new Set([...d.w, ...d.e, ...(d.y.length > 1 ? d.y : [])].map((p) => p[0]).concat(from, to))].filter((z) => z >= Math.max(from, d.w[0][0]) && z <= Math.min(to, d.w[d.w.length - 1][0])).sort((a, b) => a - b), p = (l: Line, z: number) => v3(on(l, z), on(d.y, z) + over, z);
  kit.material = matter;
  for (let i = 1; i < zs.length; i++) kit.quad(p(d.w, zs[i - 1]), p(d.e, zs[i - 1]), p(d.e, zs[i]), p(d.w, zs[i]), UP);
}
/** A grass bank from the edge of a piece down to the drawn land, which may lie up to two and a half metres lower there; `edge`: [x, z] …, the land on the left of the way along it. */
function sloped({ kit, ground }: Scene, d: Deck, edge: readonly P2[]) {
  const RUN = 1.2, FAR = 2.1, legs = edge.slice(1).map(([x, z], i): P2 => { const [a, b] = edge[i], l = Math.hypot(x - a, z - b); return [(z - b) / l, (a - x) / l]; }), rows: [P2, P2][] = [];
  edge.slice(1).forEach((q, i) => {
    const p = edge[i], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4));
    for (let k = i ? 1 : 0; k <= n; k++) { const [m, o] = [legs[i], k === n ? legs[i + 1] ?? legs[i] : legs[i]], x = m[0] + o[0], z = m[1] + o[1], s = 2 / (x * x + z * z); rows.push([along(p, q, k / n), [x * s, z * s]]); }
  });
  const foot = ([[x, z], [nx, nz]]: [P2, P2]) => { const top = on(d.y, z); let o = 0.3; while (o < FAR && ground(x + nx * o, z + nz * o) < top - o / RUN) o += 0.3; o = Math.min(o, FAR); return v3(x + nx * o, Math.min(top - 0.05, ground(x + nx * o, z + nz * o) - 0.25), z + nz * o); };
  kit.material = GRASS;
  for (let i = 1; i < rows.length; i++) { const [p, q] = [rows[i - 1], rows[i]]; kit.quad(foot(p), foot(q), v3(q[0][0], on(d.y, q[0][1]), q[0][1]), v3(p[0][0], on(d.y, p[0][1]), p[0][1]), v3(p[1][0] * 0.5, 0.8, p[1][1] * 0.5)); }
}
/** The walls that hold a level piece up, wherever what lies beside it lies lower: another piece, or the hill. */
function held({ kit, ground, detail, year }: Scene, d: Deck, matter = WALL) {
  kit.material = matter;
  for (const [edge, s] of [[d.w, -1], [d.e, 1]] as const) for (let k = 1; k < edge.length; k++) {
    const [z0, x0] = edge[k - 1], [z1, x1] = edge[k], l = Math.hypot(x1 - x0, z1 - z0); if (l < 0.3) continue;
    const nx = s * (z1 - z0) / l, nz = -s * (x1 - x0) / l, n = Math.ceil(l / [11, 20, 40][detail]);
    for (let i = 0; i < n; i++) {
      const p = along([x0, z0], [x1, z1], i / n), q = along([x0, z0], [x1, z1], (i + 1) / n), yp = on(d.y, p[1]), yq = on(d.y, q[1]); let low = Infinity;
      for (const t of [0.04, 0.35, 0.65, 0.96]) for (const o of [0.35, 1.2]) { const [x, z] = along(p, q, t), next = gardenLevel(x + nx * o, z + nz * o, year); low = Math.min(low, next !== null ? next - 0.3 : ground(x + nx * o, z + nz * o) - 0.8); }
      if (low > Math.min(yp, yq) - 0.36) continue;
      kit.quad(v3(p[0], low, p[1]), v3(q[0], low, q[1]), v3(q[0], yq, q[1]), v3(p[0], yp, p[1]), v3(nx, 0, nz));
    }
  }
}
/** Steps going up from `foot` the way `up` looks, `run` long, between two low cheeks. */
function flight({ kit, detail }: Scene, foot: P2, up: P2, half: number, y0: number, y1: number, run: number, count: number, cheeks = true) {
  const n = [count, 4, 1][detail], f = facade(kit, foot[0], foot[1], -up[0], -up[1]), { at, panel } = f;
  kit.material = STONE;
  for (let i = 0; i < n; i++) {
    const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n, d = -run * i / n, e = -run * (i + 1) / n;
    if (detail === 2) { kit.quad(at(-half, a, d), at(half, a, d), at(half, b, e), at(-half, b, e), v3(-up[0], 1, -up[1])); continue; }
    panel(-half, half, i ? a : a - 0.4, b, d); kit.quad(at(-half, b, d), at(half, b, d), at(half, b, e), at(-half, b, e), UP);
  }
  if (detail < 2) kit.quad(at(-half, y1 - 0.03, -run), at(half, y1 - 0.03, -run), at(half, y1 - 0.03, -run - 0.9), at(-half, y1 - 0.03, -run - 0.9), UP); // (as far as a terrace whose edge runs askew)
  if (!cheeks || detail === 2) return;
  for (const s of [-1, 1]) {
    const [i, o] = [s * half, s * (half + 0.3)], h = 0.42, side = at(1, 0, 0).sub(at(0, 0, 0));
    for (const [u, m] of [[i, -s], [o, s]]) kit.quad(at(u, y0 - 0.5, 0.12), at(u, y0 + h, 0.12), at(u, y1 + h, -run), at(u, y0 - 0.5, -run), side.clone().multiplyScalar(m));
    kit.quad(at(i, y0 + h, 0.12), at(o, y0 + h, 0.12), at(o, y1 + h, -run), at(i, y1 + h, -run), UP);
    panel(Math.min(i, o), Math.max(i, o), y0 - 0.5, y0 + h, 0.12); kit.quad(at(i, y1 - 0.1, -run), at(o, y1 - 0.1, -run), at(o, y1 + h, -run), at(i, y1 + h, -run), v3(up[0], 0, up[1]));
  }
}
/** Between two bars of the terraces' rails, m: in truth 0.4 to 0.5; every few centimetres less cost the whole garden a thousand triangles. */
const SPARE = 0.62;
/** The edge of a terrace: stone pillars with a cap on a low kerb, between them upright iron bars under one rail, about 1.1 m high (photographs of 1877, 1902, 2019 and 2025: eight to eleven bars a bay), from `a` to `b` (heights ya, yb), the drop on its left as one goes from b to a; `first`: 1 if the pillar at `a` is there already; `sort`: with bars that end in points over the rail and lower pillars, or all of iron. */
function edging({ kit, detail }: Scene, a: P2, b: P2, ya: number, yb: number, high = 0.16, apart = 3.8, first = 0, sort: '' | 'points' | 'iron' = '') {
  if (detail === 2) return;
  const { f, l } = face(kit, b, a), { at, out } = f, back = out.clone().negate(), n = Math.max(1, Math.round(l / apart)), Y = (u: number) => yb + (ya - yb) * u / l, way = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const rail = sort === 'points' ? 0.92 : 1.06;
  kit.material = STONE;
  if (sort !== 'iron') {
    // (the face of the low wall on the side of the drop, its top, its back)
    kit.quad(at(0, yb, 0.2), at(l, ya, 0.2), at(l, ya + high, 0.2), at(0, yb + high, 0.2), out); kit.quad(at(0, yb, -0.2), at(l, ya, -0.2), at(l, ya + high, -0.2), at(0, yb + high, -0.2), back);
    kit.quad(at(0, yb + high, 0.2), at(l, ya + high, 0.2), at(l, ya + high, -0.2), at(0, yb + high, -0.2), UP);
  }
  kit.material = IRON; bar(f, [0, yb + (detail ? 0.9 : rail)], [l, ya + (detail ? 0.9 : rail)], detail ? 0.09 : 0.05, 0, true);
  if (!detail) { const m = Math.max(2, Math.round(l / n / SPARE)); for (let i = 0; i < n * m; i++) if (i % m) { const u = l * i / n / m; bar(f, [u, Y(u) + high], [u, Y(u) + (sort === 'points' ? 1.16 : 1.05)], 0.032, 0, true); } }
  kit.material = STONE; if (!detail && sort !== 'iron') for (let i = 0; i <= n - first; i++) { const u = l * i / n, q = at(u, 0, 0); turned(kit, q.x, q.z, [[0.27, Y(u) + high], [0.27, Y(u) + rail - 0.04], [0.36, Y(u) + rail + 0.08]], 4, Math.PI / 4 - way); }
}
/** A fence of pointed iron bars whose top swings up to the two posts of a gate in it, `g0` and `g1` metres from `b`; the leaves stand shut (photographs of 1902 by the glasshouse and of 2019 on a terrace); `ball`: on the posts of the gate. */
function swung({ kit }: Scene, a: P2, b: P2, y: number, g0: number, g1: number, ball = false) {
  const { f, l } = face(kit, a, b), g = [g0, g1], topOf = (u: number) => { const e = u < g[0] ? Math.max(0, 1 - (g[0] - u) / Math.min(g[0], 3.2)) : u > g[1] ? Math.max(0, 1 - (u - g[1]) / Math.min(l - g[1], 3.2)) : 1 - 0.55 * Math.sin((u - g[0]) / (g[1] - g[0]) * Math.PI); return 0.95 + 0.85 * e * e; };
  kit.material = STONE; block(f, 0, l, y - 0.1, y + 0.12, -0.16, 0.16, true);
  for (const [u, r, h] of [[0, 0.19, 1.2], [g[0], 0.19, 2.1], [g[1], 0.19, 2.1], [l, 0.19, 1.2]]) { const q = f.at(u, 0, 0), k = r * Math.SQRT2; turned(kit, q.x, q.z, [[k, y], [k, y + h - 0.18], [k + 0.1, y + h - 0.12], [k + 0.1, y + h - 0.03], ...(ball && h > 2 ? [[0.1, y + h + 0.06], [0.17, y + h + 0.17], [0.08, y + h + 0.3], [0, y + h + 0.4]] : [[0, y + h + 0.05]]) as [number, number][]], 4, Math.PI / 4 + 14 * Math.PI / 180); }
  kit.material = IRON; const m = Math.round(l / 0.3), w = l / m;
  for (let i = 1; i < m; i++) { const u = w * i; if (Math.min(Math.abs(u - g[0]), Math.abs(u - g[1])) < 0.2) continue; bar(f, [u, y + 0.12], [u, y + topOf(u) + 0.22], 0.03, 0, true); }
  for (const [a, b] of [[0, g[0]], g, [g[1], l]]) for (let i = 0; i < 4; i++) { const [p, q] = [a + (b - a) * i / 4, a + (b - a) * (i + 1) / 4]; bar(f, [p, y + topOf(p + (i ? 0 : 0.01))], [q, y + topOf(q - (i < 3 ? 0 : 0.01))], 0.04, 0, true); bar(f, [p, y + 0.24], [q, y + 0.24], 0.03, 0, true); }
}
/** The edge of a terrace along its wall, with gaps for the stairs (by z). The pillars over the walk stand 3.6 to 3.9 m apart (survey of 2011-16), those of the second terrace about 4.2 (photograph of 1877, through its camera); the others as these, a guess. */
function crest(s: Scene, wall: Line, y: Line, z0: number, z1: number, gaps: readonly P2[], apart = 3.8) {
  const x = (z: number) => on([wall[0], wall[wall.length - 1]], z) + 0.24, ends = [z0, ...gaps.flat(), z1];
  for (let k = 0; k < ends.length; k += 2) {
    const [a, b] = [ends[k], ends[k + 1]]; if (b - a < 0.6) continue;
    const n = Math.max(1, Math.round((b - a) / (s.detail ? 27 : 15.2)));
    for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; edging(s, [x(p), p], [x(q), q], on(y, p), on(y, q), 0.16, apart, i ? 1 : 0); }
  }
}
/** A terrace's ground in one colour, from `a` to `b` m off its western edge. */
function sward({ kit }: Scene, wall: Line, y: Line, a: number, b: number, z0: number, z1: number, matter = GRASS) {
  const x = (z: number) => on([wall[0], wall[wall.length - 1]], z), n = Math.ceil((z1 - z0) / 30), v = (z: number, u: number) => v3(x(z) + u * 0.976, on(y, z) + 0.08, z - u * 0.216); kit.material = matter;
  for (let i = 0; i < n; i++) { const p = z0 + (z1 - z0) * i / n, q = z0 + (z1 - z0) * (i + 1) / n; kit.quad(v(p, a), v(p, b), v(q, b), v(q, a), UP); }
}
/** Straight beds across a terrace: from `a` to `b` m off its western edge, one every two metres. */
function plots({ kit, detail }: Scene, wall: Line, y: Line, a: number, b: number, z0: number, z1: number, skip: (z: number) => boolean) {
  const x = (z: number) => on([wall[0], wall[wall.length - 1]], z), c = Math.cos(12.5 * Math.PI / 180), s = Math.sin(12.5 * Math.PI / 180), step = 2.1;
  if (detail) { // from far off only their colour
    kit.material = GRASS; const n = Math.ceil((z1 - z0) / 30);
    for (let i = 0; i < n; i++) { const p = z0 + (z1 - z0) * i / n, q = z0 + (z1 - z0) * (i + 1) / n, v = (z: number, u: number) => v3(x(z) + u * c, on(y, z) + 0.07, z - u * s); if (!skip((p + q) / 2)) kit.quad(v(p, a), v(p, b), v(q, b), v(q, a), UP); }
    return;
  }
  for (let z = z0, k = 0; z < z1; z += step, k++) {
    if (skip(z)) continue;
    const v = (u: number, o: number) => { const Z = z + o * c - u * s; return v3(x(z) + o * s + u * c, on(y, Z) + 0.09, Z); };
    kit.material = k % 3 === 1 ? EARTH : GRASS;
    kit.quad(v(a, -0.62), v(b, -0.62), v(b, 0.62), v(a, 0.62), UP);
  }
}

// ---- the terraces ---------------------------------------------------------------
const alongWall = (wall: Line): P2 => { const [[z0, x0], [z1, x1]] = [wall[0], wall[wall.length - 1]], l = Math.hypot(x1 - x0, z1 - z0); return [(x1 - x0) / l, (z1 - z0) / l]; };
/** Steps through a terrace wall, straight up from the terrace below it. */
const through = (s: Scene, wall: Line, z: number, y0: Line, y1: Line, half = 1.5) => { const [dx, dz] = alongWall(wall), up: P2 = [dz, -dx], h0 = on(y0, z), h1 = on(y1, z), run = (h1 - h0) / 0.17 * 0.31, x = on(wall, z); flight(s, [x - up[0] * run, z - up[1] * run], up, half, h0, h1, run, Math.round((h1 - h0) / 0.17)); };
const TERRACES = ['north-strip', 'c', 'recess', 'b', 'a-north', 'forecourt', 'a-south', 'upper-walk'];
const near = (z: number, ...at: number[]) => at.some((a) => Math.abs(z - a) < 2.4);

const gardenTerraces = town((s) => {
  const { kit, detail, year } = s, ivy = year >= 1889 && year < 1945;
  for (const id of TERRACES) { const d = deck(id); top(s, d, id === 'c' || id === 'b' || id.startsWith('a-') ? 'pathEarth' : SAND); held(s, d, id === 'c' && ivy ? GREEN : WALL); }
  { const d = deck('verge'); top(s, d, GRASS); held(s, d, GRASS); sloped(s, d, [[386, 255.7], [389.3, 246.4], [418.2, 256.6], [431.8, 266.1], [430, 271.3]]); }
  // the northern tips lie under trees and grass; behind the cross walk begin the straight beds, one every two metres
  kit.material = GREEN;
  for (const [wall, y, z0, z1, wide] of [[WALL_C, Y_C, 268, 288, 11], [WALL_B, Y_B, 274, 285.5, 11.5], [WALL_A, Y_A, 279, 288, 11.5]] as const) {
    const x = (z: number) => on([wall[0], wall[wall.length - 1]], z), p = (z: number, u: number) => v3(x(z) + u, on(y, z) + 0.08, z - u * 0.22); kit.quad(p(z0, 2), p(z0 + 1.2, wide), p(z1, wide), p(z1, 2), UP);
  }
  // Where they lay: the survey of 1873-74 (with the plan of 1878), the plan of 1909-32, for today the air photographs of 2018 and 2023 (on the third terrace the strips are seen from z 326 to 346 and in traces about 380; under the trees between they are likely). The rest is grass, and by now undergrowth under tall trees
  const c = [WALL_C, Y_C, 1.2, 10.6], b = [WALL_B, Y_B, 1.2, 11], a = [WALL_A, Y_A, 1.4, 10.6], low = [WALL_B, Y_C, -12, -3.4], whole = () => false; type Strip = [Line, Line, number, number];
  const lie = (list: [unknown[], number, number][], draw: (strip: Strip, z0: number, z1: number) => void) => { for (const [strip, z0, z1] of list) draw(strip as Strip, z0, z1); };
  lie(year < 1900 ? [[c, 302, 344], [c, 371, 410], [b, 293.5, 412], [b, 421, 457], [a, 294, 334], [a, 370, 411], [a, 420, 457], [low, 425, 459]]
    : year < 1945 ? [[c, 302, 345], [c, 372, 410], [b, 293.5, 410], [b, 422, 511], [a, 300, 335], [a, 369, 409], [a, 420, 460], [low, 425, 459]] : [[c, 302, 346], [c, 372, 410], [b, 302, 399], [b, 421, 447]], (q, z0, z1) => plots(s, ...q, z0, z1, whole));
  lie(year < 1900 ? [[b, 459, 509], [a, 459, 530]] : year < 1945 ? [[a, 462, 530]] : [[b, 400, 411], [b, 448, 510], [a, 294, 335], [a, 370, 410], [a, 419, 531]], (q, z0, z1) => sward(s, ...q, z0, z1));
  // the edges of the terraces, open where the steps come up
  crest(s, WALL_C, Y_C, 300.5, 347, []); crest(s, WALL_C, Y_C, 369, 411.5, []);
  crest(s, WALL_B, Y_B, 268, 511, [[290.3, 293.7], [415.8, 419.2]], 4.2); crest(s, WALL_A, Y_A, 276, 341, [[286.8, 290.2]], 4.2); crest(s, WALL_A, Y_A, 361.5, 534, [[412.8, 416.2]], 4.2);
  crest(s, WALL_U, Y_U, 281, 336.6, [], 4.2); crest(s, WALL_U, Y_U, 366, 544, [], 4.2);
  // the beds of the third terrace shut off from the landings of the middle walk at either end, by a fence with a gate: 1888-91 (catalogue, p. 39); in the north on a photograph of 1902, in the south like one of 2019
  if (year >= 1891 && !detail) for (const [z, g0, g1] of [[300.5, 10.7, 12.3], [410.8, 2.8, 4.4]]) { const x = on(WALL_C, z) + 0.24, run = (on(WALL_B, z) - 0.3 - x) / (1 + 0.2425 * 0.2342); swung(s, [x + run, z - 0.2425 * run], [x, z], on(Y_C, z), g0, g1, z > 400); }
  // round the forecourt of the gate the same rail, and at its corner by the upper walk a thicker pillar with a bowl (photograph of 1902)
  const F = (z: number) => on(Y_U, z), rail = (a: P2, b: P2) => edging(s, a, b, F(a[1]), F(b[1])); rail([451, 337.45], [437.7, 341.6]); rail([441.8, 360.7], [452.4, 359.65]); rail([437.75, 341.8], [441.85, 360.7]);
  if (detail < 2) { kit.material = STONE; const q: P2 = [451.7, 337.35], y = F(q[1]); if (!detail) post(kit, q[0], q[1], y - 0.1, y + 0.32, 0.4, 0.23); post(kit, q[0], q[1], y, y + 1.38, 0.32, 0.23); if (!detail) post(kit, q[0], q[1], y + 1.38, y + 1.5, 0.39, 0.23); vase(kit, q[0], q[1], y + 1.5, 0.95, detail ? 5 : 8); }
  through(s, WALL_B, 292, Y_C, Y_B); through(s, WALL_B, 417.5, Y_C, Y_B); through(s, WALL_A, 288.5, Y_B, Y_A); through(s, WALL_A, 414.5, Y_B, Y_A);
  flight(s, [454.6, 364.1], [-0.235, -0.972], 1.9, on(Y_A, 364), on(Y_U, 360), 4, 12);
  // the round bay: its little half-round pool against the wall
  if (detail < 2) { const f = facade(kit, 417.4, 358.4, -0.97, 0.24); kit.material = STONE; fan(f, 0, 2.6, 2.7, 76.2, 76.75, 1, 6); kit.material = 'water'; fan(f, 0, 2.2, 2.3, 76.6, 76.8, 2, 6); }
});

const gardenParterres = town((s) => {
  const { kit, detail, year } = s, C = alongWall(WALL_C), up: P2 = [-C[0], -C[1]];
  for (const d of DECKS) if (standing(d, year) && ['north-parterre', 'walk', 'south-parterre', 'south-west', 'glasshouse-terrace', 'behind-glasshouse', 'landing', 'walk-top', 'grove'].includes(d.id)) { top(s, d, d.id === 'grove' ? 'lawn' : SAND); held(s, d); }
  // the walk goes down from the grove by three flights
  flight(s, [386.6, 280.2], up, 3.2, 80.8, 84.2, 6.4, 20); flight(s, [389.9, 292.2], up, 2.9, 78.3, 80.8, 3.9, 11, false); flight(s, [392.4, 305.8], up, 3, WALK, 78.3, 3.6, 11);
  flight(s, [417.8, 408.3], [C[0], C[1]], 3, WALK, 78.45, 4.6, 11);
  // half-round steps on the middle line, up to the glasshouse and up to the south
  kit.material = STONE;
  fan(facade(kit, 348.4, 312.9, 0.242, 0.97), 0, 1.4, 4.2, WALK, 78.3, detail, [10, 6, 3][detail]);
  fan(facade(kit, 376.3, 425.8, -0.242, -0.97), 0, 1.4, 4.2, WALK, 78.45, detail, [10, 6, 3][detail]);
  stairGate(s, facade(kit, 348.4, 312.9, 0.242, 0.97), 0, HOUSE, false, -0.5); stairGate(s, facade(kit, 376.3, 425.8, -0.242, -0.97), 0, 78.5, false, -0.5);
  // beds as the plans have them: on the northern parterre in 1878, no longer in 1909-32; on the southern one in both, and a second row on the piece above it
  const flat = (u: number, v: number, half: number, wide: number, y: number, matter: string) => { const q = (a: number, b: number) => { const [x, z] = place(u + a, v + b); return v3(x, y, z); }; kit.material = matter; kit.quad(q(-half, -wide), q(half, -wide), q(half, wide), q(-half, wide), UP); };
  if (year < 1891) for (const [a, b] of [[-34, -7], [7, 31]]) flat((a + b) / 2, -51.6, (b - a) / 2, 3, WALK + 0.08, EARTH);
  const round29 = year >= 1900 && year < 1945; for (const [a, b] of round29 ? [[7, 32]] : [[-34, -7], [7, 32]]) flat((a + b) / 2, 52.6, (b - a) / 2, 3.2, WALK + 0.08, EARTH);
  flat(-23.5, 63.4, 10.5, 2, 79.48, EARTH);
  /** a round or oval thing lying flat: a bed, a basin with its rim */
  const oval = (u: number, v: number, rx: number, rz: number, y: number, n: number) => Array.from({ length: n }, (_, k) => { const [x, z] = place(u + Math.cos(k / n * 2 * Math.PI) * rx, v + Math.sin(k / n * 2 * Math.PI) * rz); return v3(x, y, z); });
  if (round29) { kit.material = EARTH; for (const [x, z] of [[362.7, 421.6], [351, 425.2]]) { const [u, v] = across(x, z); kit.fan(oval(u, v, 2.1, 2.1, WALK + 0.08, detail ? 6 : 14), UP); } } // (with cycads in them: photograph of 1929)
  const basin = (u: number, v: number, rx: number, rz: number, y: number) => {
    const n = [16, 8, 5][detail], a = oval(u, v, rx, rz, y - 0.1, n), b = oval(u, v, rx, rz, y + 0.45, n), c = oval(u, v, rx - 0.3, rz - 0.3, y + 0.45, n), d = oval(u, v, rx - 0.3, rz - 0.3, y + 0.25, n), [mx, mz] = place(u, v);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, out = v3(a[i].x + a[j].x - 2 * mx, 0, a[i].z + a[j].z - 2 * mz); kit.material = STONE; kit.quad(a[i], a[j], b[j], b[i], out); kit.quad(b[i], b[j], c[j], c[i], UP); if (!detail) kit.quad(d[i], d[j], c[j], c[i], out.clone().negate()); }
    kit.material = 'water'; kit.fan(d, UP);
  };
  basin(0, -81.5, 2.75, 1.95, 80.4); // behind the glasshouse: plan of 1878, survey of 2011-16
  if (year < 1945) basin(18.8, 64, 1.95, 1.95, 78.46); // plans of 1878 and 1909-32
  if (year < 1945) for (const [u, half] of [[-29.5, 6], [-14.5, 6.5], [13, 6.5], [27.5, 6]]) flat(u, -81.5, half, 2.6, 80.48, EARTH);
  else { basin(-36.2, -50.2, 1.2, 2.05, WALK); kit.material = EARTH; for (const u of [-21.1, -8.5, 8.5, 21, 33.6]) kit.fan(oval(u, -81.5, 1.75, 1.75, 80.47, detail ? 6 : 12), UP); }
  // the fence with its gate between the walk and the terrace of the glasshouse (photograph of 1902); since the repair of 2013-16 rails along that terrace and over the wall behind it
  const fence = (u0: number, v0: number, u1: number, v1: number, y: number, sort: '' | 'iron' = '') => edging(s, place(u0, v0), place(u1, v1), y, y, sort ? -0.02 : 0.12, sort ? 6 : 3.8, 0, sort);
  // … that fence is of pointed bars
  if (detail) { fence(39.2, -65, 39.2, -62.5, HOUSE); fence(39.2, -61, 39.2, -58.5, HOUSE); } else swung(s, place(39.2, -58.5), place(39.2, -65), HOUSE, 2.5, 4.1);
  // (a hand's breadth or two behind the edge of either terrace, which runs a little askew to the square)
  if (year >= 2016) { const rail = (u0: number, u1: number, v: number, askew: number, y: number) => fence(u1, v + (u1 + 38) * askew, u0, v + (u0 + 38) * askew, y, 'iron'); for (const [a, b] of [[-36.5, -5.6], [5.4, 38.8]]) for (let k = 0; k < 2; k++) rail(a + (b - a) * k / 2, a + (b - a) * (k + 1) / 2, -58.8, 0.0033, HOUSE); for (let k = 0; k < 4; k++) rail(-32 + 17.5 * k, -32 + 17.5 * (k + 1), -89.65, 0.0158, 84.2); }
});

const gardenSouth = town((s) => {
  const { kit, detail, year } = s, ids = ['c-south', 'south-1', 'south-2', 'south-3'];
  for (const id of ids) { const d = deck(id); top(s, d, SAND); held(s, d); }
  flight(s, [441.5, 509.6], [0.235, 0.972], 3.2, 80.65, 84.1, 5.4, 16); flight(s, [446.6, 533.6], [0.235, 0.972], 3.2, 84.1, 87.6, 5.4, 16); flight(s, [449.5, 548], [0.235, 0.972], 3.2, 87.6, 90.2, 4.4, 13);
  // the levels by the south gate: grass under trees either side of the middle walk, on the last one trees in rows on bare ground (plans of 1878 and 1909-32)
  const wallN = (x: number) => on([[402.5, 523.5], [460.9, 511.4], [474, 511.4]], x), wallM = (x: number) => on([[409.5, 546], [446, 539.5], [479.8, 534.5], [493, 534.5]], x), wallS = (x: number) => on([[412, 558], [449, 552.5], [495.1, 545.5], [500, 545.5]], x), end = (x: number) => on([[415, 580], [456.8, 575.3], [506.2, 568.7]], x);
  const lawn = (y: number, n: (x: number) => number, m: (x: number) => number, x0: number, x1: number, x2: number, x3: number, matter = GRASS) => { kit.material = matter; const p = (x: number, z: number) => v3(x, y + 0.08, z); kit.quad(p(x0, n(x0) + 2), p(x1, n(x1) + 2), p(x2, m(x2) - 1.6), p(x3, m(x3) - 1.6), UP); };
  lawn(84.1, wallN, wallM, 406, 438.6, 443.4, 412.2); lawn(84.1, wallN, wallM, 447, 471.6, 476.4, 450.6);
  lawn(87.6, wallM, wallS, 412.4, 443.8, 446.2, 414.6); lawn(87.6, wallM, wallS, 451, 489, 491, 453);
  lawn(90.2, wallS, end, 415, 446.5, 450.5, 418, EARTH); lawn(90.2, wallS, end, 453.6, 494.5, 499.5, 458.6, EARTH);
  // the levels as the plan of 1909-32 draws them: grass with a round path about a single tree, twice on the first level and once on the third terrace
  if (year >= 1900 && year < 1945) for (const [x, z, rx, rz, h] of [[423.9, 534.7, 10, 6, 84.1], [461.9, 528.4, 7.6, 7.6, 84.1], [474.7, 487.9, 4.2, 5, on(Y_A, 487.9)]]) {
    const n = [20, 10, 6][detail], c = Math.cos(TILT_SCHOOL), i = Math.sin(TILT_SCHOOL), p = (k: number, wide: number) => { const a = k / n * 2 * Math.PI, u = Math.cos(a) * (rx + wide), o = Math.sin(a) * (rz + wide); return v3(x + u * c + o * i, h + 0.12, z + o * c - u * i); };
    kit.material = SAND; for (let k = 0; k < n; k++) kit.quad(p(k, -0.6), p(k + 1, -0.6), p(k + 1, 0.6), p(k, 0.6), UP);
  }
  // the medicinal school: straight beds either side of a middle path, a round pool where the paths cross; the broad bed east of the limes. Today pale gravel under trees, three beds in the north, grass by the glasshouse (photographs of 2019, air photograph of 2023); the strips with box still lay there in 2011
  const west = deck('c-south').w, c = Math.cos(TILT_SCHOOL), n = Math.sin(TILT_SCHOOL), y = (z: number) => on(Y_C, z) + 0.09, at = (x: number, z: number, u: number, o: number) => { const Z = z + o * c - u * n; return v3(x + u * c + o * n, y(Z), Z); }, late = year >= 1945, last = year < 1876 ? 503 : 519;
  for (let z = 434, k = 0; z < last; z += 2.1, k++) {
    const x = on(west, z) + 3.2, broad = Math.min(31, 412 + (z - 424) * 0.2151 - x), mid = broad / 2;
    if (late) { for (const [z0, z1, u0, u1, matter] of [[444.5, 448.9, 4, 12, EARTH], [450, 454.4, 4, 12, EARTH], [455.4, 459.8, 4, 12, EARTH], [482, 496, 0, 24, GRASS]] as const) { kit.material = matter; const X = (z: number) => on(west, z) + 3.2; kit.quad(at(X(z0), z0, u0, 0), at(X(z0), z0, u1, 0), at(X(z1), z1, u1, 0), at(X(z1), z1, u0, 0), UP); } break; }
    if (detail) { kit.material = GRASS; for (const [z0, z1] of [[434, 473], [482, last]]) kit.quad(at(on(west, z0) + 3.2, z0, 0, 0), at(on(west, z0) + 3.2, z0, 24, 0), at(on(west, z1) + 3.2, z1, 24, 0), at(on(west, z1) + 3.2, z1, 0, 0), UP); break; }
    if (Math.abs(z - 478.6) < 1.9) continue; // (the path across, by the pool)
    kit.material = k % 3 === 1 ? EARTH : GRASS;
    for (const [a, b] of [[0, mid - 1.2], [mid + 1.2, broad]]) { const p = at(x, z, (a + b) / 2, 0); if (b - a < 2 || Math.hypot(p.x - 409.7, p.z - 475.7) < (b - a) / 2 + 3.4) continue; kit.quad(at(x, z, a, -0.62), at(x, z, b, -0.62), at(x, z, b, 0.62), at(x, z, a, 0.62), UP); }
  }
  // two square rings of low plants one in the other, new between the air photographs of 2018 and 2023; what grows there is not known
  if (year >= 2023 && detail < 2) { kit.material = GREEN; for (const [a, b] of [[3.7, 2.9], [2, 1.2]]) for (const [i, k] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const p = (r: number, e: number) => at(423.6, 497.8, (i - k * e) * r, (k + i * e) * r); kit.quad(p(a, -1), p(a, 1), p(b, 1), p(b, -1), UP); } }
  // two open beds with a border at its southern end, on the survey of 1873-74 alone: four years later the strips go on over them
  if (year < 1876) for (const ring of [[[405.6, 509], [418, 511], [419.5, 519], [408.6, 521.6]], [[422.6, 510], [431.6, 502.5], [435, 516.5], [424, 518.8]]]) {
    const [mx, mz] = [0, 1].map((i) => ring.reduce((n, p) => n + p[i], 0) / 4); for (const [k, matter] of [[1, GREEN], [0.88, EARTH]] as const) { kit.material = matter; kit.fan(ring.map(([x, z]) => v3(mx + (x - mx) * k, on(Y_C, z) + (k < 1 ? 0.13 : 0.08), mz + (z - mz) * k)), UP); }
  }
  const h = on(Y_C, 475.7); kit.material = STONE; turned(kit, 409.7, 475.7, [[2.65, h - 0.2], [2.65, h + 0.45], [2.35, h + 0.45]], [16, 8, 5][detail]);
  kit.material = 'water'; kit.fan(Array.from({ length: 12 }, (_, k) => v3(409.7 + Math.cos(k * Math.PI / 6) * 2.4, h + 0.34, 475.7 + Math.sin(k * Math.PI / 6) * 2.4)), UP);
  kit.material = GRASS; for (const [z0, z1] of late ? [[431, 452], [452, 473], [473, 494], [494, 508]] : [[461, 484], [484, 508]]) { const q = (z: number, u: number) => v3(on(WALL_B, z) - u, on(Y_C, z) + 0.09, z); kit.quad(q(z0, 12), q(z0, 3.4), q(z1, 3.4), q(z1, 12), UP); }
  if (year >= 1888 && detail === 0) edging(s, [338.3, 437.2], [370.7, 429.4], 79.4, 79.4);
  // along the lime walk, about the medicinal school, pointed bars between low pillars: 1891 (catalogue of the drawings, p. 39), still there (photographs of 2011 and 2019); open at the path to the pool
  if (year >= 1891) { const p = (z: number): P2 => [412.9 + (z - 424) * 0.2151, z]; for (const [z0, z1] of [[430, 471], [474.6, 518.5]]) edging(s, p(z0), p(z1), on(Y_C, z0), on(Y_C, z1), 0.1, 6, 0, 'points'); }
});
const TILT_SCHOOL = 12.5 * Math.PI / 180;

const LANDING = 75.7;

// ---- the square -------------------------------------------------------------------
/** A stone parapet along the square, seen from both sides: stretches with eight narrow slots each (photograph of 1929) between solid blocks, and the seats, each between two blocks. */
function parapet(s: Scene, a: P2, b: P2, y: number, seats: readonly P2[], gap: P2, plain: number, vases: boolean) {
  const { kit, detail } = s, { f, l } = face(kit, a, b), at = seats.map(([x, z]) => ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l).sort((p, q) => p - q), d0 = -0.42, d1 = 0;
  kit.material = STONE;
  if (detail) { for (const [p, q] of [[0, gap[0]], [gap[1], l]]) block(f, p, q, y - 0.1, y + 0.85, d0, d1, true); return; }
  const solid = (u0: number, u1: number, h: number) => block(f, u0, u1, y - 0.1, y + h, d0 - 0.2, d1 + 0.04, true); // (the blocks stand out towards the walk)
  // from one block to the next: a foot, slots, a coping
  const slots = (u0: number, u1: number) => {
    if (u1 - u0 < 0.5) return;
    block(f, u0, u1, y - 0.1, y + 0.16, d0, d1, true); block(f, u0, u1, y + 0.66, y + 0.84, d0 - 0.04, d1 + 0.04, true);
    const n = Math.max(1, Math.round((u1 - u0) / 0.56));
    for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, w = 0.175; const m = (d0 + d1) / 2; f.panel(u - w, u + w, y + 0.16, y + 0.66, m); kit.quad(f.at(u - w, y + 0.16, m), f.at(u + w, y + 0.16, m), f.at(u + w, y + 0.66, m), f.at(u - w, y + 0.66, m), f.out.clone().negate()); } // (one leaf in the middle, seen from both sides)
  };
  // beside a gateway it is a plain wall as far as two posts: with vases by the portico (photographs of 1877 and 1929), bare and lower ones by the gates of the other stairs, whose walls are higher (today)
  for (const k of [0, 1]) { const u = gap[k] + (k ? plain : -plain), p = f.at(u, 0, -0.21), h = vases ? 0.9 : 1.22; block(f, Math.min(u, gap[k]), Math.max(u, gap[k]), y - 0.1, y + h, d0, d1, true); block(f, u - 0.3, u + 0.3, y - 0.1, y + h + (vases ? 0.3 : 0.16), d0 - 0.09, d1 + 0.09, true); if (vases) vase(kit, p.x, p.z, y + 1.2, 0.85); }
  for (const [from, to] of [[0.45, gap[0] - plain], [gap[1] + plain, l - 0.45]]) {
    let u = from;
    for (const m of at.filter((t) => t > from && t < to)) {
      slots(u, m - 1.55); for (const k of [-1, 1]) solid(Math.min(m + k * 0.85, m + k * 1.55), Math.max(m + k * 0.85, m + k * 1.55), 0.98);
      // (the seat looks to the walk, its back is the parapet itself: photograph of 1929)
      block(f, m - 0.85, m + 0.85, y - 0.1, y + 0.84, d1 - 0.18, d1 - 0.02, true); block(f, m - 0.85, m + 0.85, y - 0.05, y + 0.42, d1 - 0.6, d1 - 0.18, true);
      u = m + 1.55;
    }
    slots(u, to);
  }
}
/** A double stair against the wall of the square: two arms of sixteen steps up to a landing, a parapet with slots along both and before the landing, an arched niche under
 *  it, and two last steps into the opening of the wall. Heights: read off the photograph of 1877 by its camera. `f`: the wall, `u` its middle. */
function doubleStair(s: Scene, f: Facade, u: number, half: number, landing: number, deep: number) {
  const { kit, detail } = s, { at, panel } = f, y0 = SQUARE, y1 = LANDING, n = [16, 5, 1][detail], side = at(1, 0, 0).sub(at(0, 0, 0)), rail = 0.95, e = deep + 0.24, back = f.out.clone().negate();
  /** a stretch of parapet over a floor that runs from p to q: its foot from `foot`, slots at close quarters */
  const breast = (a: number, b: number, p: number, q: number, foot: number) => {
    if (b < a) { [a, b, p, q] = [b, a, q, p]; }
    const Y = (t: number) => p + (q - p) * t, X = (t: number) => a + (b - a) * t, strip = (t0: number, t1: number, l0: number, l1: number, h0: number, h1: number, one = false) => { for (const [d, o] of one ? [[(e + deep) / 2, f.out], [(e + deep) / 2, back]] as const : [[e, f.out], [deep, back]] as const) kit.quad(at(X(t0), l0, d), at(X(t1), l1, d), at(X(t1), h1, d), at(X(t0), h0, d), o); };
    kit.material = STONE; kit.quad(at(a, p + rail, deep), at(b, q + rail, deep), at(b, q + rail, e), at(a, p + rail, e), UP);
    if (detail) { strip(0, 1, foot, foot, p + rail, q + rail); return; }
    kit.quad(at(a, foot, e), at(b, foot, e), at(b, q + 0.16, e), at(a, p + 0.16, e), f.out); strip(0, 1, p + rail - 0.2, q + rail - 0.2, p + rail, q + rail);
    const m = Math.max(2, Math.round((b - a) / 0.5)); for (let i = 0; i <= m; i++) { const t0 = Math.max(0, i / m - 0.13 / (b - a)), t1 = Math.min(1, i / m + 0.13 / (b - a)); strip(t0, t1, Y(t0), Y(t1), Y(t0) + rail - 0.2, Y(t1) + rail - 0.2, true); }
  };
  kit.material = STONE;
  for (const k of [-1, 1]) {
    const x = (t: number) => u + k * (half + (landing - half) * t); kit.material = STONE;
    for (let i = 0; i < n; i++) {
      const [a, b] = [x(i / n), x((i + 1) / n)], [p, q] = [y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n];
      kit.quad(at(a, p, 0), at(a, p, deep), at(a, q, deep), at(a, q, 0), side.clone().multiplyScalar(k)); kit.quad(at(a, q, 0), at(b, q, 0), at(b, q, deep), at(a, q, deep), UP);
    }
    breast(x(0), x(1), y0, y1, y0 - 0.3);
    if (detail < 2) block(f, Math.min(x(0), x(0) + k * 0.5), Math.max(x(0), x(0) + k * 0.5), y0 - 0.3, y0 + 1.2, deep - 0.1, deep + 0.36, true);
  }
  // the landing, its front with the niche between two flat pillars, a moulding at its floor; the last steps up
  const hole = { u, half: 0.72, y0: y0 + 0.02, spring: y0 + 1.53, rise: 0.72 }; kit.material = STONE;
  kit.quad(at(u - landing, y1, 0), at(u + landing, y1, 0), at(u + landing, y1, deep), at(u - landing, y1, deep), UP); if (detail < 2) block(f, u - landing + 0.3, u + landing - 0.3, y1 - 0.02, (y1 + WALK) / 2, 0, 0.34);
  breast(u - landing, u + landing, y1, y1, detail === 0 ? y1 : y0 - 0.3);
  if (detail === 1) { kit.material = 'stoneDark'; f.fill(hole, e + 0.05, 3); }
  if (detail) return;
  const g = facade(kit, at(0, 0, e).x, at(0, 0, e).z, f.out.x, f.out.z); kit.material = STONE; g.wall(u - landing, u + landing, y0, y1 + 0.16, [hole], 6, { depth: 0.8, reveal: STONE, back: 'stoneDark' }); kit.material = STONE; g.panel(u - landing, u + landing, y0 - 0.3, y0, 0);
  for (const k of [-1, 1]) block(g, Math.min(u + k * landing, u + k * (landing - 0.36)), Math.max(u + k * landing, u + k * (landing - 0.36)), y0 - 0.3, y1 - 0.12, 0, 0.07); block(g, u - landing - 0.06, u + landing + 0.06, y1 - 0.12, y1 + 0.04, 0, 0.13);
}
/** A plate of stone standing on edge, with a round hole in it, seen from both sides: `half` is its right-hand outline from the foot up, [u, height over y]. */
function pierced(f: Facade, mid: number, y: number, half: readonly P2[], eye: readonly [number, number, number], thick: number, detail: Detail) {
  const { kit, at, out } = f, line: P2[] = [...half, ...[...half].reverse().map(([u, v]): P2 => [-u, v])], m = line.length, [cv, ru, rv] = eye, back = out.clone().negate(), p = ([u, v]: P2, d: number) => at(mid + u, y + v, d);
  const hole = (i: number): P2 => { const [u, v] = [line[i % m][0], line[i % m][1] - cv], l = Math.hypot(u / ru, v / rv) || 1; return [u / l, cv + v / l]; };
  for (let i = 0; i < m; i++) {
    const [a, b, c, e] = [line[i], line[(i + 1) % m], hole(i + 1), hole(i)];
    for (const [d, o] of [[thick / 2, out], [-thick / 2, back]] as const) kit.quad(p(a, d), p(b, d), p(c, d), p(e, d), o);
    if (!detail) kit.quad(p(e, thick / 2), p(c, thick / 2), p(c, -thick / 2), p(e, -thick / 2), at(0, cv, 0).sub(at((e[0] + c[0]) / 2, (e[1] + c[1]) / 2, 0)));
    if (i + 1 < m) kit.quad(p(a, thick / 2), p(b, thick / 2), p(b, -thick / 2), p(a, -thick / 2), at(b[1] - a[1], 0, 0).sub(at(0, b[0] - a[0], 0)));
  }
}
/** The gable with a round opening that stands over the west gate and over the niche in the north-west corner, 4.2 m from its foot to the rim of its vase. Sizes: photograph of 1869 by its
 *  camera, proportions off photographs of 2019. */
function gable(f: Facade, u: number, y: number, thick: number, detail: Detail, small = true) {
  const { kit, at } = f, vaseAt = (x: number, h: number, size: number) => { const p = at(x, 0, 0); turned(kit, p.x, p.z, [[0.24 * size, y + h], [0.17 * size, y + h + 0.24 * size], [0.4 * size, y + h + 0.55 * size], [0.4 * size, y + h + 0.95 * size], [0, y + h + 0.95 * size]], detail ? 4 : 6); };
  kit.material = STONE;
  if (detail === 2) { f.panel(u - 1.1, u + 1.1, y, y + 2.4, thick / 2); kit.quad(at(u - 1.1, y, -thick / 2), at(u + 1.1, y, -thick / 2), at(u + 1.1, y + 2.4, -thick / 2), at(u - 1.1, y + 2.4, -thick / 2), f.out.clone().negate()); return; }
  pierced(f, u, y, [[1.5, 0], [1.5, 0.34], [1.27, 0.46], [1.1, 0.95], [1.06, 1.35], [1.06, 2.12], [0.66, 2.16], [0.46, 2.52], [0.37, 2.95]], [1.55, 0.38, 0.4], thick, detail);
  for (const k of [-1, 1]) { // the mouldings at the sides of the ring, the cornice with its small vases
    if (!detail) block(f, u + (k > 0 ? 0.62 : -1.13), u + (k > 0 ? 1.13 : -0.62), y + 1.42, y + 1.6, -thick / 2 - 0.05, thick / 2 + 0.05, true);
    ledge(f, u + (k > 0 ? 0.62 : -1.22), u + (k > 0 ? 1.22 : -0.62), y + 1.98, y + 2.16, -thick / 2 - 0.09, thick / 2 + 0.09, true); if (small && !detail) vaseAt(u + k * 0.94, 2.16, 0.85);
  }
  ledge(f, u - 0.45, u + 0.45, y + 2.95, y + 3.22, -Math.min(0.45, thick / 2 + 0.04), Math.min(0.45, thick / 2 + 0.04), true); vaseAt(u, 3.22, 1.02);
}
/** The gateway of D. Maria I on the east: an arch between pairs of free square pillars on common feet, front and back, the cornice broken forward over each pair, on it a block with hollow
 *  sides and an oval opening between two vases. Broad 4.1 m, 5.1 m high (photograph of 1877 by its camera, to 0.3 m); proportions and shape off photographs of 2019. */
function portico({ kit, detail, year }: Scene, [x, z]: P2, turn: number, y: number) {
  const a = turn * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a), core = 0.3, up = y + 3.98, hole = { u: 0, half: 0.74, y0: y - 0.2, spring: y + 2.26, rise: 0.74 };
  for (const k of [1, -1]) {
    const g = facade(kit, x + nx * k * core, z + nz * k * core, nx * k, nz * k), both = (p: number, q: number, y0: number, y1: number, d0: number, d1: number, piece = block) => { for (const c of [-1, 1]) piece(g, Math.min(c * p, c * q), Math.max(c * p, c * q), y0, y1, d0, d1); }; kit.material = STONE;
    if (detail === 2) { g.panel(-1.8, -0.74, y - 0.2, up, 0.2); g.panel(0.74, 1.8, y - 0.2, up, 0.2); g.panel(-0.74, 0.74, y + 2.7, up, 0.2); g.panel(-0.5, 0.5, up, up + 1.14, -0.05); continue; }
    if (detail) { g.panel(-1.5, -0.74, y - 0.2, up, 0); g.panel(0.74, 1.5, y - 0.2, up, 0); g.panel(-0.74, 0.74, y + 2.75, up, 0); } else g.wall(-1.5, 1.5, y - 0.2, up - 0.1, [hole], 8, { depth: core * 2 - 0.02, reveal: STONE });
    both(0.86, 1.98, y - 0.2, y + 1.02, -core, 0.34); both(0.82, 2.04, y + 1.02, y + 1.12, -core, 0.38);
    for (const [p, q] of [[0.94, 1.27], [1.37, 1.7]]) { both(p, q, y + 1.12, y + 3.04, q > 1.5 ? -0.08 : 0, 0.26); if (!detail) both(p - 0.04, q + 0.04, y + 3.04, y + 3.17, q > 1.5 ? -0.1 : 0, 0.3); }
    both(0.9, 1.74, y + (detail ? 3.04 : 3.17), y + 3.7, -core, 0.29, ledge); both(0.78, 1.9, y + 3.7, up, -core, 0.46, ledge); ledge(g, -0.8, 0.8, y + 3.7, up, -core, 0.2);
    if (detail) continue;
    // the arch's own stone, its keystone, the tablet of 1791
    for (const c of [-1, 1]) block(g, Math.min(c * 0.74, c * 0.93), Math.max(c * 0.74, c * 0.93), y - 0.1, y + 2.26, 0, 0.05); hoop(g, 0, y + 2.26, 0.83, 0.18, 0.05, 8, 0, Math.PI, false); block(g, -0.11, 0.11, y + 2.92, y + 3.24, 0, 0.12);
    kit.material = 'stoneOld'; g.panel(-0.62, 0.62, y + 3.28, y + 3.64, 0.02);
  }
  if (detail === 2) return;
  const f = facade(kit, x, z, nx, nz); kit.material = STONE;
  pierced(f, 0, up, [[0.72, 0], [0.5, 0.1], [0.42, 0.32], [0.4, 0.62], [0.4, 1]], [0.44, 0.17, 0.22], 0.5, detail); ledge(f, -0.47, 0.47, up + 1, up + 1.14, -0.31, 0.31, true);
  for (const k of [-1, 1]) { const p = f.at(k * 1.34, 0, 0); if (!detail) post(kit, p.x, p.z, up, up + 0.12, 0.36, -a); vase(kit, p.x, p.z, up + 0.12, 1.08, detail ? 5 : 8); }
  if (detail || year < 1815) return;
  // a fan of iron in the arch, the two leaves standing open below it
  kit.material = IRON; const Y = y + 2.2; bar(f, [-0.74, Y], [0.74, Y], 0.06, 0, true); hoop(f, 0, Y, 0.3, 0.035, 0, 6, 0, Math.PI); for (const t of [0.18, 0.34, 0.5, 0.66, 0.82]) bar(f, [Math.cos(t * Math.PI) * 0.3, Y + Math.sin(t * Math.PI) * 0.3], [Math.cos(t * Math.PI) * 0.74, Y + Math.sin(t * Math.PI) * 0.74], 0.03, 0, true);
  for (const k of [-1, 1]) leaf(facade(kit, f.at(k * 0.71, 0, 0).x, f.at(k * 0.71, 0, 0).z, f.at(-k, 0, 0).x - f.at(0, 0, 0).x, f.at(-k, 0, 0).z - f.at(0, 0, 0).z), 0.04, 0.72, y, y + 2.15);
}
/** One leaf of an iron gate, seen from both sides. */
function leaf(f: Facade, a: number, b: number, y0: number, y1: number, n = 3) { const mid = y0 + (y1 - y0) * 0.42; for (const y of [y0 + 0.08, mid, y1 - 0.05]) bar(f, [a, y], [b, y], 0.05, 0, true); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; bar(f, [u, y0 + 0.05], [u, y1], i % n ? 0.03 : 0.055, 0, true); } }
/** The west gate towards the wood: a plain arch in limewashed wall between flat pillars, benches on the side of the square, over it the gable. 6.4 m broad, some 8.2 m high (photograph of 1869 by
 *  its camera; proportions off photographs of 2019). */
function westGate({ kit, detail }: Scene, [x, z]: P2, turn: number, y: number) {
  const a = turn * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a), T = 0.47, W = 3.05, up = y + 3.96, hole = { u: 0, half: 0.84, y0: y - 0.2, spring: y + 2.55, rise: 0.84 }, f = facade(kit, x, z, nx, nz);
  for (const k of [1, -1]) {
    const g = facade(kit, x + nx * k * T, z + nz * k * T, nx * k, nz * k); kit.material = 'plaster';
    if (detail) { g.panel(-W, -0.84, y - 0.2, up, 0); g.panel(0.84, W, y - 0.2, up, 0); g.panel(-0.84, 0.84, y + 3.3, up, 0); } else g.wall(-W, W, y - 0.2, up - 0.1, [hole], 8, { depth: 2 * T - 0.02, reveal: STONE });
    kit.material = STONE; ledge(g, -W - 0.2, W + 0.2, y + 3.74, up, -T, 0.2);
    if (detail) continue;
    for (const c of [-1, 1]) for (const [p, q] of [[1.86, 2.27], [2.66, 3.07]]) block(g, Math.min(c * p, c * q), Math.max(c * p, c * q), y - 0.2, y + 3.74, 0, 0.07);
    for (const c of [-1, 1]) block(g, Math.min(c * 0.84, c * 1.1), Math.max(c * 0.84, c * 1.1), y - 0.1, y + 2.55, 0, 0.06); hoop(g, 0, y + 2.55, 0.97, 0.26, 0.06, 8, 0, Math.PI, false);
    if (k > 0) for (const c of [-1, 1]) { block(g, Math.min(c * 1.24, c * 2.58), Math.max(c * 1.24, c * 2.58), y + 0.36, y + 0.47, 0.02, 0.46); for (const u of [1.45, 2.35]) block(g, c * u - 0.08, c * u + 0.08, y - 0.05, y + 0.36, 0.05, 0.38); }
  }
  for (const c of [-1, 1]) { kit.material = 'plaster'; kit.quad(f.at(c * W, y - 0.2, -T), f.at(c * W, y - 0.2, T), f.at(c * W, up, T), f.at(c * W, up, -T), f.at(c, 0, 0).sub(f.at(0, 0, 0))); kit.material = STONE; if (!detail) for (const u of [1.95, 2.8]) { const p = f.at(c * u, 0, 0); turned(kit, p.x, p.z, [[0.26, up], [0.2, up + 0.42], [0.36, up + 0.66], [0.36, up + 0.95], [0, up + 0.95]], 4, Math.PI / 4 + a); } }
  gable(f, 0, up, T * 2 - 0.1, detail);
}
/** The gate of a stair: two stone posts with vases, a leaf or two of iron standing open. `tall`: those over the north and the south stair of the square, with a bracket at each outer foot and
 *  a crest of iron between them; the others stand over the two round stairs, their shoulders falling in a curve to a solid wall that ends in low posts. Off photographs of 2019; posts stand at
 *  both places on the photograph of 1869. Heights by the breadth of the opening, good to some 0.3 m. */
function stairGate({ kit, detail }: Scene, f: Facade, mid: number, y: number, tall: boolean, d = -0.21) {
  if (detail === 2) return;
  const { at } = f, half = tall ? 0.85 : 0.95, r = 0.32, h = tall ? 3.08 : 2.05, way = Math.atan2(at(1, 0, 0).x - at(0, 0, 0).x, at(1, 0, 0).z - at(0, 0, 0).z); kit.material = STONE;
  for (const k of [-1, 1]) {
    const u = mid + k * (half + r), p = at(u, 0, d), foot = tall ? 1.2 : 0.95, out = at(k, 0, 0).sub(at(0, 0, 0)), back = f.out.clone().negate();
    post(kit, p.x, p.z, y - 0.2, y + foot, r + 0.05, way); post(kit, p.x, p.z, y + foot, y + h, r - 0.03, way); turned(kit, p.x, p.z, [[(r - 0.03) * Math.SQRT2, y + h], [(r + 0.08) * Math.SQRT2, y + h], [(r + 0.08) * Math.SQRT2, y + h + 0.17], [0, y + h + 0.24]], 4, Math.PI / 4 - way);
    turned(kit, p.x, p.z, [[0.24, y + h + 0.2], [0.15, y + h + 0.36], [0.3, y + h + 0.58], [0.37, y + h + 0.98], [0, y + h + 0.96]], detail ? 4 : 6);
    if (detail) continue;
    // the bracket, or the shoulder: heights along the wall away from the post
    const curve: P2[] = tall ? [[0, 2.55], [0.09, 1.95], [0.2, 1.62], [0.36, 1.5], [0.36, 1.2]] : [[0, 1.72], [0.3, 1.66], [0.55, 1.28], [0.95, 1.08], [1.5, 1]], t = tall ? 0.16 : 0.2, base = tall ? 1.18 : 0.5, U = (v: number) => u + k * (r - 0.03 + v);
    for (let i = 1; i < curve.length; i++) { const [[u0, a], [u1, b]] = [curve[i - 1], curve[i]]; for (const [e, o] of [[d + t, f.out], [d - t, back]] as const) if (u1 > u0) kit.quad(at(U(u0), y + base, e), at(U(u1), y + base, e), at(U(u1), y + b, e), at(U(u0), y + a, e), o); kit.quad(at(U(u0), y + a, d + t), at(U(u1), y + b, d + t), at(U(u1), y + b, d - t), at(U(u0), y + a, d - t), out.clone().setY(u1 > u0 ? 0.6 : 0)); }
    if (!tall) { const e = mid + k * 5.4, q = at(e, 0, d); block(f, Math.min(u, e), Math.max(u, e), y - 0.4, y + 1, d - 0.18, d + 0.18, true); post(kit, q.x, q.z, y - 0.4, y + 1.12, 0.27, way); turned(kit, q.x, q.z, [[0.2, y + 1.12], [0.24, y + 1.24], [0, y + 1.72]], 4, Math.PI / 4 - way); }
  }
  if (detail) return;
  kit.material = IRON; const top = y + (tall ? 2.2 : 1.85), g = facade(kit, at(0, 0, d).x, at(0, 0, d).z, f.out.x, f.out.z);
  for (const k of tall ? [1] : [-1, 1]) { const p = at(mid + k * (half - 0.03), 0, d); leaf(facade(kit, p.x, p.z, at(-k, 0, 0).x - at(0, 0, 0).x, at(-k, 0, 0).z - at(0, 0, 0).z), k > 0 ? 0.04 : tall ? -1.5 : -0.95, k > 0 ? (tall ? 1.5 : 0.95) : -0.04, y, top, tall ? 5 : 4); }
  if (tall) { hoop(g, mid, y + 2.05, half, 0.05, 0, 6, 0, Math.PI, true, 0.42); hoop(g, mid, y + 2.35, half, 0.04, 0, 6, 0, Math.PI, true, 0.42); hoop(g, mid, y + 3.12, 0.36, 0.05, 0, 8); for (let i = 0; i < 3; i++) bar(g, [mid - Math.cos(i * Math.PI / 3) * 0.34, y + 3.12 - Math.sin(i * Math.PI / 3) * 0.34], [mid + Math.cos(i * Math.PI / 3) * 0.34, y + 3.12 + Math.sin(i * Math.PI / 3) * 0.34], 0.035, 0, true); hoop(g, mid, y + 3.66, 0.17, 0.04, 0, 5); bar(g, [mid, y + 3.83], [mid, y + 4.1], 0.04, 0, true); }
}

const gardenSquare = town((s) => {
  const { kit, detail, year } = s, [nw, ne, se, sw] = CORNERS, sq = deck('square');
  top(s, sq, SAND); held(s, sq); top(s, deck('bastion'), SAND, 0.01); held(s, deck('bastion'));
  // parapets on three sides over the square, each open where its stair comes up; the walls below them belong to the ground they hold
  const sides = [[nw, ne, 39.4, 2], [ne, se, 45.3, 1.65], [se, sw, 39.4, 2]] as const;
  sides.forEach(([a, b, mid, landing], i) => {
    const { f } = face(kit, a, b), big = i === 1;
    parapet(s, a, b, WALK, NICHES[i], big ? [mid - landing, mid + landing] : [mid - 0.85, mid + 0.85], big ? 4.4 : 4.8, big);
    doubleStair(s, f, mid, big ? 6.45 : 8, landing, big ? 2.05 : 1.65);
    if (!big) stairGate(s, f, mid, WALK, true); // (no arch to the north and the south)
  });
  portico(s, [402.1, 359.8], 256, WALK);
  kit.material = STONE;
  for (const [x, z] of [nw, ne, se, sw]) if (detail < 2) { post(kit, x, z, WALK - 0.2, WALK + 1.15, 0.42, 0.245); if (!detail) urn(kit, x, z, WALK + 1.15, 0.9); }
  // the west side stands over the wood behind a high plain wall with a broad coping (photographs of 1869 and about 1880); in its middle the gate, in its northern corner a niche with a grille under a like gable
  const { f, l } = face(kit, nw, sw), gate = 44.2, inner = facade(kit, f.at(0, 0, -0.05).x, f.at(0, 0, -0.05).z, -f.out.x, -f.out.z), high = SQUARE + 2.72;
  for (const [a, b] of [[3.2, gate - 3], [gate + 3, l - 22]]) { kit.material = 'plaster'; f.panel(a, b, SQUARE - 0.1, high - 0.16, 0.4); if (year >= 1945) kit.material = GREEN; inner.panel(-b, -a, SQUARE - 0.1, high - 0.16, 0); kit.material = STONE; ledge(f, a, b, high - 0.16, high, -0.13, 0.48, true); }
  westGate(s, [f.at(gate, 0, 0.18).x, f.at(gate, 0, 0.18).z], 76, SQUARE);
  kit.material = 'plaster'; block(f, 0, 3.2, SQUARE - 0.1, WALK + 0.3, -0.25, 0.5, true); kit.material = STONE; ledge(f, -0.1, 3.3, WALK + 0.3, WALK + 0.52, -0.38, 0.6, true); gable(f, 1.6, WALK + 0.52, 0.72, detail, false);
  if (!detail) {
    const g = facade(kit, f.at(1.6, 0, -0.25).x, f.at(1.6, 0, -0.25).z, -f.out.x, -f.out.z); for (const [p, q, lo, hi] of [[-0.86, -0.64, 0, 1.94], [0.64, 0.86, 0, 1.94], [-0.86, 0.86, 1.94, 2.16]]) block(g, p, q, SQUARE + lo, SQUARE + hi, 0, 0.07);
    kit.material = 'dark'; g.panel(-0.64, 0.64, SQUARE, SQUARE + 1.94, 0.02); kit.material = IRON; for (let i = 0; i < 5; i++) g.panel(-0.5 + i * 0.25 - 0.018, -0.5 + i * 0.25 + 0.018, SQUARE, SQUARE + 1.94, 0.05); g.panel(-0.64, 0.64, SQUARE + 0.95, SQUARE + 1, 0.06);
    // the low arch in the north wall beside that corner (photograph of 1869)
    kit.material = 'dark'; face(kit, nw, ne).f.fill({ u: 2.4, half: 0.55, y0: SQUARE, spring: SQUARE + 1.7, rise: 0.55 }, 0.03, 4);
  }
  // the bastion's breast wall and its little eight-sided turret
  const b: P2[] = [[334.2, 423.1], [328.6, 424.5], [323, 401.7], [328.9, 401.7]];
  kit.material = STONE; for (let i = 0; i < 3; i++) { const g = face(kit, b[i + 1], b[i]); block(g.f, 0, g.l, SQUARE - 0.1, SQUARE + 0.85, -0.4, 0, true); }
  kit.material = 'plaster'; turned(kit, 331.2, 421.1, [[2.4, SQUARE - 0.4], [2.4, SQUARE + 3]], detail === 2 ? 5 : 8, Math.PI / 8);
  kit.material = STONE; turned(kit, 331.2, 421.1, [[2.62, SQUARE + 3], [2.62, SQUARE + 3.25], [1.9, SQUARE + 4], [0.25, SQUARE + 4.6], [0, SQUARE + 5.1]], detail === 2 ? 5 : 8, Math.PI / 8);
  if (detail < 2) { kit.material = 'dark'; const g = facade(kit, 331.2 + 2.22 * 0.24, 421.1 - 2.22 * 0.97, 0.24, -0.97); g.fill({ u: 0, half: 0.5, y0: SQUARE, spring: SQUARE + 1.7, rise: 0.5 }, 0.04, 4); }
});

const flatRing = (kit: MeshKit, inner: readonly P2[], outer: readonly P2[], y: number) => { const v = (p: P2) => { const [x, z] = place(p[0], p[1]); return v3(x, y, z); }; for (let i = 1; i < inner.length; i++) kit.quad(v(inner[i - 1]), v(outer[i - 1]), v(outer[i]), v(inner[i]), UP); };
/** Straight beds of bare earth, each with its kerb of stone (till 1891): the photographs of 1869 and 1877 show few and thin plants in them. */
const gardenStrips = town(({ kit, detail }) => {
  const box = (v: number, a: number, b: number, w: number, y: number) => { const p = (u: number, o: number) => { const [x, z] = place(u, v + o); return v3(x, y, z); }; kit.quad(p(a, -w), p(b, -w), p(b, w), p(a, w), UP); };
  if (detail === 2) { kit.material = EARTH; for (const v of [-24, 24]) box(v, -36, 36, 18, SQUARE + 0.1); return; }
  strips().forEach(([v, a, b], i) => {
    if (detail) { if (i % 4 < 2) { kit.material = EARTH; box(v + 1, a, b, 1.2, SQUARE + 0.1); } return; }
    const w = 0.66, h = SQUARE + 0.14; kit.material = 'kerb'; box(v, a, b, w, h);
    for (const s of [-1, 1]) { const p = (u: number, y: number) => { const [x, z] = place(u, v + s * w); return v3(x, y, z); }, [ox, oz] = [place(0, s)[0] - POOL[0], place(0, s)[1] - POOL[1]]; kit.quad(p(a, SQUARE - 0.02), p(b, SQUARE - 0.02), p(b, h), p(a, h), v3(ox, 0, oz)); }
    kit.material = EARTH; box(v, a + 0.16, b - 0.16, w - 0.16, h + 0.03);
  });
});
/** Beds in rings, each group of plants from one part of the world (from 1891); since the 1940s of lawn inside clipped box, with stone benches. */
const gardenRings = town(({ kit, detail, year }) => {
  const late = year >= 1945, n = detail ? 2 : 4, h = SQUARE + (late ? 0.1 : 0.2);
  for (const { inner, outer } of ringBeds(0, n)) {
    if (!detail) {
      kit.material = 'kerb'; flatRing(kit, inner, outer, h);
      const mid = [inner[0], inner[n], outer[0], outer[n]].reduce((m, p) => [m[0] + p[0] / 4, m[1] + p[1] / 4], [0, 0]), wall = (edge: readonly P2[], s: number) => { for (let i = 1; i < edge.length; i++) { const [a, b] = [edge[i - 1], edge[i]], [p, q] = [place(...a), place(...b)], o = s ? place((a[0] + b[0]) * s, (a[1] + b[1]) * s) : place((a[0] + b[0]) / 2 - mid[0], (a[1] + b[1]) / 2 - mid[1]); kit.quad(v3(p[0], SQUARE - 0.02, p[1]), v3(q[0], SQUARE - 0.02, q[1]), v3(q[0], h, q[1]), v3(p[0], h, p[1]), v3(o[0] - POOL[0], 0, o[1] - POOL[1])); } };
      wall(outer, 1); wall(inner, -1); wall([inner[0], outer[0]], 0); wall([outer[n], inner[n]], 0); // (its two ends look away from its middle)
    }
  }
  kit.material = late ? 'lawn' : GREEN; for (const { inner, outer } of ringBeds(detail ? 0 : 0.2, n)) flatRing(kit, inner, outer, h + 0.03);
  if (!late || detail) return;
  const bench = (x: number, z: number, way: P2) => { const f = facade(kit, x, z, ...way); kit.material = STONE; block(f, -0.85, 0.85, SQUARE + 0.36, SQUARE + 0.48, -0.24, 0.24, true); block(f, -0.7, 0.7, SQUARE - 0.05, SQUARE + 0.36, -0.12, 0.12, true); };
  for (const [x, z] of [[352.4, 363.2], [368.7, 359.2], [356.5, 379.6], [372.8, 375.6], [350.5, 335.5], [356.7, 334], [353.5, 347.5], [359.7, 345.9], [365.3, 393], [371.3, 391.4], [368.2, 405], [374.3, 403.4], [339, 371.9], [340.6, 378.5], [384.5, 360.5], [386.1, 367]] as P2[]) {
    const [u, v] = across(x, z), o: P2 = Math.hypot(u, v) < 14 ? [-u, -v] : Math.abs(u) < Math.abs(v) ? [-u, 0] : [0, -v], l = Math.hypot(...o), [px, pz] = place(o[0] / l, o[1] / l); bench(x, z, [px - POOL[0], pz - POOL[1]]);
  }
});
/** The pool of 1790: four large lobes and four small ones within a low kerb; the fountain with two bowls only from 1949. */
const gardenPool = town(({ kit, detail, year }) => {
  const n = [48, 24, 8][detail], lobes: [number, number, number, number][] = [0, 1, 2, 3].flatMap((k) => { const a = k * Math.PI / 2, b = a + Math.PI / 4; return [[Math.cos(a) * 3.95, Math.sin(a) * 3.95, 3, 0], [Math.cos(b) * 4.05, Math.sin(b) * 4.05, 1.45, 0]] as [number, number, number, number][]; });
  const reach = (t: number) => { let r = 3; for (const [cx, cy, q] of lobes) { const along = Math.cos(t) * cx + Math.sin(t) * cy, off = Math.abs(Math.cos(t) * cy - Math.sin(t) * cx); if (along > 0 && off < q) r = Math.max(r, along + Math.sqrt(q * q - off * off)); } return r; };
  const ring = (o: number): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = (i % n) / n * 2 * Math.PI, r = detail === 2 ? 6.3 + o : reach(t) + o; return place(Math.cos(t) * r, Math.sin(t) * r); }), [a, b] = [ring(0), ring(-0.42)], y = SQUARE + 0.46, wet = SQUARE + 0.22, v = (p: P2, h: number) => v3(p[0], h, p[1]);
  for (let i = 0; i < n; i++) {
    const out = v3(a[i][0] + a[i + 1][0] - 2 * POOL[0], 0, a[i][1] + a[i + 1][1] - 2 * POOL[1]);
    kit.material = 'kerb'; kit.quad(v(a[i], SQUARE - 0.1), v(a[i + 1], SQUARE - 0.1), v(a[i + 1], y), v(a[i], y), out); kit.quad(v(a[i], y), v(a[i + 1], y), v(b[i + 1], y), v(b[i], y), UP); if (detail < 2) kit.quad(v(b[i], wet - 0.1), v(b[i + 1], wet - 0.1), v(b[i + 1], y), v(b[i], y), out.clone().negate());
    kit.material = 'water'; kit.tri(v(b[i], wet), v(b[i + 1], wet), v(POOL, wet), UP);
  }
  kit.material = STONE; const [x, z] = POOL, q = SQUARE;
  // (a stepped eight-sided foot, a stout stem, a broad bowl, a second stem and bowl, a knob: about six metres, read off a photograph of about 1950 by the height of the eye; the broad bowl measures four metres on the air photograph)
  if (year >= 1949) {
    if (detail === 2) turned(kit, x, z, [[1, q], [0.4, q + 1.3], [0.4, q + 3], [1.9, q + 3.4], [0.35, q + 3.45], [0.95, q + 5.4], [0, q + 6.2]], 5);
    else { const k = detail ? 6 : 8; turned(kit, x, z, [[1.25, q], [1.25, q + 0.5], [1.05, q + 0.6], [1, q + 1.05], [0.62, q + 1.35]], k, Math.PI / 8); turned(kit, x, z, [[0.5, q + 1.35], [0.4, q + 1.8], [0.42, q + 2.85], [0.7, q + 3.05], [1.85, q + 3.32], [1.97, q + 3.45], [1.85, q + 3.45], [0.6, q + 3.3]], detail ? 7 : 10); turned(kit, x, z, [[0.6, q + 3.3], [0.62, q + 3.75], [0.34, q + 4.1], [0.28, q + 4.8], [0.45, q + 5.02], [0.98, q + 5.28], [1.04, q + 5.42], [0.95, q + 5.42], [0.22, q + 5.3], [0.2, q + 5.7], [0.3, q + 5.9], [0, q + 6.2]], detail ? 5 : 8); }
    if (!detail) {
      kit.material = 'water';
      turned(kit, x, z, [[1.51, q + 3.414], [0, q + 3.414]], 20);
      turned(kit, x, z, [[0.77, q + 5.396], [0, q + 5.396]], 16);
      ringJets(kit, x, z, 8, [1.04, q + 5.42], [1.25, q + 3.414], 0.16);
      ringJets(kit, x, z, 10, [1.97, q + 3.45], [2.48, wet], 0.94, 0, 0.041);
    }
  }
  else if (!detail) {
    kit.material = 'stoneDark'; turned(kit, x, z, [[0.3, q], [0.24, q + 0.8]], 6);
    ringJets(kit, x, z, 4, [0.23, q + 0.8], [0.95, wet], 0.59, 0.85);
  }
});

/** 1774-90: the ground behind its new wall while it was still being filled with rubble; the lower square was levelled and its pool and pipes laid only by 1790 (Henriques 1876). No beds: in 1791 Brotero
 *  found it "hardly begun, badly walled, without ornament, without beds", its fifty kinds of plants heaped in one corner. Where the heaps lay is a guess. */
const gardenPlatform = town((s) => {
  const { kit, detail } = s, d = deck('square'); top(s, d, 'pathEarth'); held(s, d);
  // the wall goes on to the south beyond the levelled ground, on the hill
  walling(kit, [335.6, 429], [347.8, 479.8], 0.6, s.ground, WALL, detail, { high: 1.6 });
  walling(kit, [313.5, 335], [335.6, 423.1], 0.5, () => SQUARE + 0.6, WALL, detail, { top: SQUARE + 0.9 });
  if (detail === 2) return;
  const roll = (k: number, n: number) => { const v = Math.sin(k * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
  /** a heap tipped from a cart: uneven, higher than it is steep */
  const heap = (u: number, v: number, r: number, h: number, k: number, matter: string) => {
    const n = detail ? 5 : 9, ring = (t: number, y: number) => Array.from({ length: n }, (_, i) => { const a = (i + roll(k, 3) * 0.6) / n * 2 * Math.PI, q = r * t * (0.78 + roll(k * 7 + i, t * 5) * 0.42), [x, z] = place(u + Math.cos(a) * q * 1.35, v + Math.sin(a) * q); return v3(x, SQUARE + y * (0.8 + roll(k + i, 9) * 0.4), z); }), a = ring(1, -0.04), b = ring(0.52, h * 0.72), [x, z] = place(u + (roll(k, 1) - 0.5) * r * 0.4, v + (roll(k, 2) - 0.5) * r * 0.3), tip = v3(x, SQUARE + h, z);
    kit.material = matter; for (let i = 0; i < n; i++) { const l = (i + 1) % n, o = a[i].clone().add(a[l]).multiplyScalar(0.5).sub(tip).setY(r); kit.quad(a[i], a[l], b[l], b[i], o); kit.tri(b[i], b[l], tip, o); }
  };
  // tipped from the side of the hill and pushed on towards the wall: the last loads lie along the west and the south
  for (let k = 0; k < 26; k++) { const far = k < 16, u = far ? -33 + roll(k, 4) * 15 : -20 + roll(k, 4) * 44, v = far ? -39 + k * 4.9 : 22 + roll(k, 5) * 18; heap(u, v, 1.5 + roll(k, 6) * 2.1, 0.5 + roll(k, 7) * 0.95, k, k % 4 === 1 ? EARTH : k % 3 === 0 ? 'stoneOld' : WALL); }
  if (!detail) for (let k = 0; k < 90; k++) { const u = -35 + roll(k, 11) * 66, v = -40 + roll(k, 12) * 80, [x, z] = place(u, v), w = 0.14 + roll(k, 13) * 0.26; if (u > 8 && v < -18) continue; kit.material = k % 3 ? WALL : STONE; turned(kit, x, z, [[w, SQUARE - 0.05], [w * 0.8, SQUARE + w * 0.9], [0, SQUARE + w * 1.1]], 4, roll(k, 14) * 3); }
});

// ---- to the street ----------------------------------------------------------------
/** The street front between its piers: a foot wall, iron spears with two bands of ornament, an urn on every pier. look.run, look.first, look.last: its bays. */
const gardenRailing = town(({ kit, detail, it, year }) => {
  const [a, b] = it.look?.run === 'north' ? RAILING_NORTH : RAILING_SOUTH, all = it.look?.run === 'north' ? 17 : 57, first = Number(it.look?.first ?? 0), last = Number(it.look?.last ?? all), y = (z: number) => on(Y_U, z), way = Math.atan2(b[0] - a[0], b[1] - a[1]);
  if (detail === 2) { const p = along(a, b, first / all), q = along(a, b, last / all), { f, l } = face(kit, q, p); kit.material = STONE; for (const s of [1, -1]) kit.quad(f.at(0, y(q[1]) - 0.6, s * 0.2), f.at(l, y(p[1]) - 0.6, s * 0.2), f.at(l, y(p[1]) + 1.3, s * 0.2), f.at(0, y(q[1]) + 1.3, s * 0.2), f.out.clone().multiplyScalar(s)); return; }
  const iron = year >= 1816, piers = 0.32;
  for (let i = first; i <= last; i++) {
    const p = along(a, b, i / all), h = y(p[1]);
    if (i < last || last === all) {
      kit.material = STONE; post(kit, p[0], p[1], h - 0.7, h + 3.66, piers, way);
      if (detail) { post(kit, p[0], p[1], h + 3.66, h + 4.5, 0.2, way); } else { post(kit, p[0], p[1], h + 3.66, h + 3.98, 0.4, way); under(kit, p[0], p[1], h + 3.66, 0.4, way); urn(kit, p[0], p[1], h + 3.98, 0.86, 4); }
      if (!detail) { kit.material = 'stoneDark'; const { f } = face(kit, along(a, b, (i + 0.1) / all), p), e = f.at(0, 0, 0).distanceTo(v3(p[0], 0, p[1])); for (const k of [1.6, 2.7]) f.panel(e - piers, e + piers, h + k, h + k + 0.05, piers + 0.012); }
    }
    if (i === last) break;
    const q = along(a, b, (i + 1) / all), { f, l } = face(kit, q, p), g = y(q[1]), Y = (u: number) => g + (h - g) * u / l, slab = (u0: number, u1: number, lo: number, hi: number, d: number, both = true) => { kit.quad(f.at(u0, Y(u0) + lo, d), f.at(u1, Y(u1) + lo, d), f.at(u1, Y(u1) + hi, d), f.at(u0, Y(u0) + hi, d), f.out); if (both) kit.quad(f.at(u0, Y(u0) + lo, -d), f.at(u1, Y(u1) + lo, -d), f.at(u1, Y(u1) + hi, -d), f.at(u0, Y(u0) + hi, -d), f.out.clone().negate()); };
    kit.material = STONE; slab(piers, l - piers, -0.7, 0.98, 0.2); kit.quad(f.at(piers, Y(0) + 0.98, 0.2), f.at(l - piers, Y(l) + 0.98, 0.2), f.at(l - piers, Y(l) + 0.98, -0.2), f.at(piers, Y(0) + 0.98, -0.2), UP);
    if (!iron) continue;
    kit.material = IRON;
    if (detail) { slab(piers, l - piers, 3.1, 3.2, 0.02); continue; }
    // (eight bars a bay where the real one has fourteen to sixteen: drawn thicker, to spare triangles)
    slab(piers, l - piers, 2.05, 2.2, 0); slab(piers, l - piers, 3.12, 3.17, 0);
    for (let k = 0; k < 8; k++) { const u = piers + (k + 0.5) * (l - 2 * piers) / 8; slab(u - 0.018, u + 0.018, 0.98, 3.4, 0); }
  }
});

/** What the letters over the gate are made of: strokes in a field one broad and one and a half high. */
const LETTERS: Record<string, readonly (readonly [number, number, number, number])[]> = {
  J: [[0.7, 1.5, 0.7, 0.2], [0.7, 0.2, 0.2, 0.05]], A: [[0, 0, 0.45, 1.5], [0.45, 1.5, 0.9, 0], [0.2, 0.5, 0.7, 0.5]], R: [[0.1, 0, 0.1, 1.5], [0.1, 1.45, 0.75, 1.1], [0.75, 1.1, 0.1, 0.75], [0.3, 0.75, 0.8, 0]], D: [[0.1, 0, 0.1, 1.5], [0.1, 1.45, 0.8, 0.75], [0.8, 0.75, 0.1, 0.05]], I: [[0.45, 0, 0.45, 1.5]],
  M: [[0.05, 0, 0.1, 1.5], [0.1, 1.5, 0.45, 0.5], [0.45, 0.5, 0.8, 1.5], [0.8, 1.5, 0.85, 0]], B: [[0.1, 0, 0.1, 1.5], [0.1, 1.45, 0.7, 1.12], [0.7, 1.12, 0.1, 0.78], [0.1, 0.78, 0.8, 0.4], [0.8, 0.4, 0.1, 0.05]], O: [[0.45, 1.5, 0.05, 0.75], [0.05, 0.75, 0.45, 0], [0.45, 0, 0.85, 0.75], [0.85, 0.75, 0.45, 1.5]], T: [[0.45, 0, 0.45, 1.5], [0, 1.45, 0.9, 1.45]], N: [[0.1, 0, 0.1, 1.5], [0.1, 1.5, 0.8, 0], [0.8, 0, 0.8, 1.5]], C: [[0.8, 1.35, 0.1, 1], [0.1, 1, 0.1, 0.5], [0.1, 0.5, 0.8, 0.15]],
  ' ': [],
};
/** The main gate, in its own frame: `z` to the street. Stone by 1838, its iron leaves of 1844. */
const gardenGate: Builder = (kit, it, ground, detail, year) => {
  const H = 1.74, plan = (s: number, p: readonly P2[]): P2[] => p.map(([x, z]) => [s * x, z]), rows = (o: number): P2[] => [[H - o, -0.75 - o], [H - o, 0.5 + o], [2.4 - o, 0.5 + o], [2.4 - o, 1.12 + o], [4.35 + o, 0.42 + o], [4.35 + o, -0.75 - o]];
  /** An upright of that plan, its corners in order, with its top; `over`: it stands out over what is below, and has an underside. */
  const solid = (p: readonly P2[], y0: number, y1: number, over = false) => { const m = p.reduce((c, q) => [c[0] + q[0] / p.length, c[1] + q[1] / p.length], [0, 0]); let turn = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; turn += a[0] * b[1] - b[0] * a[1]; }); p.forEach((a, i) => { const b = p[(i + 1) % p.length], k = Math.sign(turn); kit.quad(v3(a[0], y0, a[1]), v3(b[0], y0, b[1]), v3(b[0], y1, b[1]), v3(a[0], y1, a[1]), v3(k * (b[1] - a[1]), 0, -k * (b[0] - a[0]))); kit.tri(v3(a[0], y1, a[1]), v3(b[0], y1, b[1]), v3(m[0], y1, m[1]), UP); if (over && !detail) kit.tri(v3(a[0], y0, a[1]), v3(b[0], y0, b[1]), v3(m[0], y0, m[1]), v3(0, -1, 0)); }); };
  for (const s of [-1, 1]) {
    kit.material = STONE;
    if (detail === 2) { solid(plan(s, rows(0)), -1, 7.2); turned(kit, s * 2.75, 0, [[0.6, 7.2], [0.6, 9], [0, 11.3]], 4, Math.PI / 4); continue; }
    // foot, the wall behind the columns, the beam with its mouldings
    solid(plan(s, rows(0.06)), -0.8, 1.15); solid(plan(s, rows(0.12)), 1.15, 1.25);
    solid(plan(s, [[H, -0.7], [H, 0.45], [2.4, 0.45], [2.55, 0.55], [4.1, 0], [4.1, -0.7]]), 1.25, 5.05);
    solid(plan(s, rows(0)), 5.05, 5.4, true); solid(plan(s, rows(-0.05)), 5.4, 5.78); solid(plan(s, rows(0.14)), 5.78, 5.92, true); solid(plan(s, rows(0.3)), 5.92, 6.05, true);
    // two Doric columns before the slanting face, a flat pier by the opening
    const dir: P2 = [1.95 / 2.072, -0.7 / 2.072], out: P2 = [0.7 / 2.072, 1.95 / 2.072], at = (u: number, d: number): P2 => [s * (2.4 + dir[0] * u + out[0] * d), 1.12 + dir[1] * u + out[1] * d];
    for (const u of [0.42, 1.55]) { const [x, z] = at(u, -0.36); turned(kit, x, z, detail ? [[0.31, 1.25], [0.27, 5.05]] : [[0.4, 1.25], [0.4, 1.37], [0.31, 1.45], [0.265, 4.7], [0.3, 4.76], [0.38, 4.95], [0.38, 5.05]], detail ? 6 : 8); }
    const g = facade(kit, s * (H + 0.33), 0.45, 0, 1); block(g, -0.2, 0.2, 1.25, 5.05, 0, 0.07);
    // half of a broken gable, rising in a curve from the outer end to a scroll beside the opening
    const f = facade(kit, at(1.036, 0)[0], at(1.036, 0)[1], s * out[0], out[1]), n = detail ? 3 : 7, curve = (t: number): P2 => [1.25 - 2.05 * t, 6.05 + 1.55 * (t * t * (3 - 2 * t))], cap = 0.3;
    const U = (u: number) => s * u;
    for (let i = 0; i < n; i++) {
      const [p, q] = [curve(i / n), curve((i + 1) / n)], quad = (a: P2, b: P2, c: P2, e: P2, d: number, o = f.out) => kit.quad(f.at(U(a[0]), a[1], d), f.at(U(b[0]), b[1], d), f.at(U(c[0]), c[1], d), f.at(U(e[0]), e[1], d), o);
      quad([p[0], 6.05], [q[0], 6.05], q, p, -0.25); quad([p[0], 6.05], [q[0], 6.05], q, p, -1.3, f.out.clone().negate());
      const [P, Q] = [[p[0], p[1] + cap], [q[0], q[1] + cap]] as [P2, P2]; quad(p, q, Q, P, 0.12); quad(p, q, Q, P, -1.42, f.out.clone().negate());
      kit.quad(f.at(U(P[0]), P[1], 0.12), f.at(U(Q[0]), Q[1], 0.12), f.at(U(Q[0]), Q[1], -1.42), f.at(U(P[0]), P[1], -1.42), UP); if (!detail) kit.quad(f.at(U(p[0]), p[1], 0.12), f.at(U(q[0]), q[1], 0.12), f.at(U(q[0]), q[1], -0.25), f.at(U(p[0]), p[1], -0.25), v3(0, -1, 0));
    }
    const o = curve(0); kit.quad(f.at(U(o[0]), 6.05, 0.12), f.at(U(o[0]), o[1] + cap, 0.12), f.at(U(o[0]), o[1] + cap, -1.42), f.at(U(o[0]), 6.05, -1.42), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
    if (!detail) { hoop(f, U(-0.62), 7.62, 0.3, 0.15, 0.17, 8, 0, 2 * Math.PI, false); kit.fan(Array.from({ length: 6 }, (_, k) => { const t = k * Math.PI / 3; return f.at(U(-0.62) + Math.cos(t) * 0.12, 7.62 + Math.sin(t) * 0.12, 0.2); }), f.out); }
    // over it the block with its cornice, the obelisk, small urns
    const x = s * 2.62, z = -0.12; post(kit, x, z, 6.05, 8.72, 0.62); post(kit, x, z, 8.72, 8.86, 0.74); post(kit, x, z, 8.86, 9, 0.82); if (!detail) { under(kit, x, z, 8.72, 0.74); under(kit, x, z, 8.86, 0.82); }
    turned(kit, x, z, detail ? [[0.5, 9], [0.3, 9.6], [0, 11.3]] : [[0.62, 9], [0.62, 9.3], [0.36, 9.42], [0.26, 9.6], [0.42, 9.78], [0.36, 9.84], [0.1, 11.02]], 4, Math.PI / 4); if (!detail) turned(kit, x, z, [[0.06, 11], [0.14, 11.14], [0, 11.3]], 6);
    if (!detail) for (const [u, d, y] of [[1.02, -0.55, 6.5], [0.1, 0.02, 7.35]] as const) { const p = f.at(U(u), 0, d); post(kit, p.x, p.z, y - 0.45, y, 0.2); urn(kit, p.x, p.z, y, 0.95); }
    // the low side wall, hollowed in a curve, to a pier of the railing's kind
    const w0: P2 = [s * 4, -0.05], w1: P2 = [s * 5.75, 0.05], g2 = s > 0 ? face(kit, w0, w1) : face(kit, w1, w0), m = detail ? 2 : 6, hy = (t: number) => 2.65 + 1.6 * (1 - Math.sin(t * Math.PI / 2)), T = (i: number) => s > 0 ? i / m : 1 - i / m;
    for (let i = 0; i < m; i++) { const [a, b] = [g2.l * i / m, g2.l * (i + 1) / m], [p, q] = [hy(T(i)), hy(T(i + 1))]; for (const k of [1, -1]) kit.quad(g2.f.at(a, -0.8, k * 0.22), g2.f.at(b, -0.8, k * 0.22), g2.f.at(b, q, k * 0.22), g2.f.at(a, p, k * 0.22), g2.f.out.clone().multiplyScalar(k)); kit.quad(g2.f.at(a, p, 0.3), g2.f.at(b, q, 0.3), g2.f.at(b, q, -0.3), g2.f.at(a, p, -0.3), UP); }
    post(kit, s * 6.05, 0.05, -0.8, 3.9, 0.34); post(kit, s * 6.05, 0.05, 3.9, 4.15, 0.44); if (!detail) under(kit, s * 6.05, 0.05, 3.9, 0.44); urn(kit, s * 6.05, 0.05, 4.15, 1, detail ? 4 : 6);
  }
  // the way through it falls evenly to the street (photograph of 1902: no step)
  if (detail < 2) { const y = (z: number) => Math.max(0.02 + (Math.min(-0.05, ground(0, 4)) - 0.02) * (z + 0.7) / 4.7, ground(-1.7, z) + 0.03, ground(1.7, z) + 0.03), zs = [-0.7, 0.9, 2.4, 4]; kit.material = SAND; for (let i = 0; i < 3; i++) { const [p, q] = [zs[i], zs[i + 1]], w = (z: number) => z < 0.8 ? 1.74 : 2.3; kit.quad(v3(-w(p), y(p), p), v3(w(p), y(p), p), v3(w(q), y(q), q), v3(-w(q), y(q), q), UP); } }
  if (year < 1844) return;
  // the iron: two leaves, one of them open as on the photographs, over them the name, a band of rings, the crest with the arms and its year
  const f = facade(kit, 0, 0, 0, 1); kit.material = IRON;
  if (detail === 2) return;
  const strip = (g: Facade, a: number, b: number, y0: number, y1: number) => { g.panel(a, b, y0, y1, 0); kit.quad(g.at(a, y0, 0), g.at(b, y0, 0), g.at(b, y1, 0), g.at(a, y1, 0), g.out.clone().negate()); };
  const leaf = (g: Facade, a: number, b: number) => {
    for (const y of [0.08, 1.05, 4.5]) strip(g, a, b, y, y + 0.07); for (const u of [a, b - 0.07]) strip(g, u, u + 0.07, 0.08, 4.57);
    if (detail) { strip(g, (a + b) / 2 - 0.05, (a + b) / 2 + 0.05, 0.1, 4.5); return; }
    for (let i = 1; i < 8; i++) { const u = a + (b - a) * i / 8; strip(g, u - 0.014, u + 0.014, 1.1, 4.5); }
    for (let i = 0; i < 4; i++) { const u = a + (b - a) * i / 4, v = a + (b - a) * (i + 1) / 4; bar(g, [u, 0.15], [v, 1.05], 0.03, 0, true); bar(g, [u, 1.05], [v, 0.15], 0.03, 0, true); }
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) { const u = a + (b - a) * (i + 0.5) / 4, y = 1.95 + k * 0.95; bar(g, [u, y - 0.12], [u + 0.1, y], 0.03, 0.01, true); bar(g, [u + 0.1, y], [u, y + 0.12], 0.03, 0.01, true); bar(g, [u, y + 0.12], [u - 0.1, y], 0.03, 0.01, true); bar(g, [u - 0.1, y], [u, y - 0.12], 0.03, 0.01, true); }
  };
  leaf(f, 0.02, H); leaf(facade(kit, -H + 0.03, 0, -0.985, -0.17), 0, H);
  for (const y of [4.62, 5.06, 5.72]) strip(f, -H, H, y, y + 0.06);
  if (detail) { strip(f, -1.1, 1.1, 5.85, 6.3); hoop(f, 0, 6.6, 0.95, 0.12, 0, 6, 0, Math.PI); return; }
  const word = 'JARDIM BOTANICO', size = 0.21; [...word].forEach((c, i) => { for (const [a, b, u, y] of LETTERS[c]) { const x = (i - (word.length - 1) / 2) * 0.225 - 0.09; bar(f, [x + a * size, 4.71 + b * size], [x + u * size, 4.71 + y * size], 0.035, 0.01); } });
  for (let i = 0; i < 8; i++) hoop(f, (i - 3.5) * 0.42, 5.42, 0.28, 0.035, 0, 4, 0, 2 * Math.PI, true, 1.05);
  strip(f, -H, H, 6.42, 6.45);
  for (const s of [-1, 1]) { hoop(f, s * 1.05, 6.02, 0.24, 0.04, 0, 7); hoop(f, s * 0.62, 5.98, 0.18, 0.035, 0, 6); hoop(f, s * 1.02, 6.6, 0.3, 0.05, 0, 6, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI * 1.1 : 2.1 * Math.PI); bar(f, [s * 0.95, 6.4], [s * 0.62, 6.95], 0.05, 0, true); }
  hoop(f, 0, 6.02, 0.26, 0.05, 0, 8, 0, 2 * Math.PI, true, 0.7); // (the oval that bears 1844)
  bar(f, [-0.11, 5.93], [-0.11, 6.11], 0.03, 0.01, true); bar(f, [0, 5.93], [0, 6.11], 0.03, 0.01, true); bar(f, [0.11, 5.93], [0.11, 6.11], 0.03, 0.01, true);
  hoop(f, 0, 6.85, 0.62, 0.05, 0, 9, -0.1, Math.PI + 0.1); hoop(f, 0, 6.85, 0.76, 0.05, 0, 9, -0.1, Math.PI + 0.1);
  strip(f, -0.21, 0.21, 6.62, 6.98); hoop(f, 0, 6.64, 0.21, 0.07, 0, 5, Math.PI, 2 * Math.PI); strip(f, -0.22, 0.22, 7.06, 7.12); hoop(f, 0, 7.12, 0.2, 0.05, 0, 5, 0, Math.PI);
  for (const a of [-0.8, -0.4, 0, 0.4, 0.8]) bar(f, [0, 7.6], [Math.sin(a) * 0.36, 7.6 + Math.cos(a) * 0.42], 0.06, 0, true);
};

// ---- the great glasshouse -----------------------------------------------------------
/** The great glasshouse of 1855-65, as it was measured in 2011-16: iron and clear glass on a stone foot. Own frame, floor its paved terrace. */
const gardenGlasshouse: Builder = (kit, it, ground, detail, year) => {
  const F = -0.65, B = -9.65, M = (F + B) / 2, foot = 0.78, FRAME = 'ironWhite', PANE = 'glassClear', ROOF = 'glassRoof', near0 = detail === 0;
  kit.material = STONE; kit.box(0, -5.15, Math.min(-0.5, ground(-35, -10) - 0.5, ground(35, -10) - 0.5), foot, 35.9, 5.15, [false, true]);
  const front = facade(kit, 0, F, 0, 1), back = facade(kit, 0, B, 0, -1);
  // pointed arches that cross each other, over a run of bays
  const arches = (f: Facade, a: number, n: number, bay: number, y: number, h: number, d: number) => { for (let i = 0; i < n; i++) { const u = a + i * bay; bar(f, [u, y], [u + bay / 2, y + h], 0.05, d); bar(f, [u + bay / 2, y + h], [u + bay, y], 0.05, d); bar(f, [u + bay / 2, y], [u + bay * 0.75, y + h / 2], 0.05, d); bar(f, [u + bay / 4, y + h / 2], [u + bay / 2, y], 0.05, d); } };
  const wall = (f: Facade, a: number, b: number, y1: number, n: number, high: boolean, rich: boolean) => {
    const bay = (b - a) / n, { panel } = f; kit.material = PANE; panel(a, b, foot, y1, 0);
    if (detail === 2) return;
    kit.material = FRAME; panel(a, b, y1 - 0.16, y1, 0.09); panel(a, b, foot, foot + 0.09, 0.04);
    for (let i = 0; i <= n; i += near0 ? 1 : 3) panel(a + i * bay - 0.055, a + i * bay + 0.055, foot, y1, 0.06);
    if (!near0) { panel(a, b, 2.86, 2.95, 0.05); return; }
    if (!rich) { panel(a, b, 2.88, 2.94, 0.04); return; }
    for (let i = 0; i < n; i++) for (const t of [0.25, 0.5, 0.75]) panel(a + (i + t) * bay - 0.016, a + (i + t) * bay + 0.016, high ? 4.6 : foot, high ? 6.7 : 2.9, 0.03);
    panel(a, b, 2.87, 2.95, 0.05); arches(f, a, n, bay, 2.95, 0.72, 0.04);
    if (!high) return;
    for (const y of [1.62, 3.78, 4.56, 6.68, 7.62]) panel(a, b, y, y + 0.07, 0.05);
    for (let i = 0; i < n; i++) {
      const u = a + (i + 0.5) * bay, w = bay / 2 - 0.1;
      if (i !== (n - 1) / 2) for (const [p, q] of [[[u - w, 1.24], [u, 1.58]], [[u, 1.58], [u + w, 1.24]], [[u + w, 1.24], [u, 0.9]], [[u, 0.9], [u - w, 1.24]]] as [P2, P2][]) bar(f, p, q, 0.05, 0.04);
      for (const t of [0.35, 0.65]) panel(a + (i + t) * bay - 0.02, a + (i + t) * bay + 0.02, foot, 2.9, 0.03);
      for (const [y0, y1] of [[3.85, 4.56], [7.69, 8.44]]) { bar(f, [u - w, y0], [u + w, y1], 0.04, 0.04); bar(f, [u - w, y1], [u + w, y0], 0.04, 0.04); }
      hoop(f, u, 6.75, w, 0.05, 0.04, 5, 0, Math.PI, false); hoop(f, u, 6.75, w * 0.5, 0.04, 0.04, 4, 0, Math.PI, false);
    }
  };
  for (const s of [-1, 1]) wall(front, s < 0 ? -35.8 : 8.8, s < 0 ? -8.8 : 35.8, 3.8, 15, false, true);
  wall(front, -8.06, 8.06, 8.6, 9, true, true);
  // the back is a plastered wall up to the eaves (photograph of 2019; the drawing of 1857 leans the house on a stone wall)
  kit.material = 'plaster'; for (const s of [-1, 1]) back.panel(s < 0 ? -35.8 : 8.7, s < 0 ? -8.7 : 35.8, foot, 3.8, 0); back.panel(-8.06, 8.06, foot, 8.6, 0); if (near0) { kit.material = STONE; for (const s of [-1, 1]) block(back, s < 0 ? -35.9 : 8.7, s < 0 ? -8.7 : 35.9, 3.66, 3.8, 0, 0.1); block(back, -8.06, 8.06, 8.42, 8.6, 0, 0.1); }
  /** A glazed roof from its eaves up to the lantern along x0..x1; at an end, `hip` m back, or against a wall. */
  const roof = (x0: number, x1: number, e: number, top: number, half: number, hip0: number, hip1: number, bay: number) => {
    const eF = F + 0.12, eB = B - 0.12, A = [v3(x0, e, eF), v3(x1, e, eF), v3(x1, e, eB), v3(x0, e, eB)], T = [v3(x0 + hip0, top, M + half), v3(x1 - hip1, top, M + half), v3(x1 - hip1, top, M - half), v3(x0 + hip0, top, M - half)];
    kit.material = ROOF; for (const [i, o] of [[0, v3(0, 1, 1)], [2, v3(0, 1, -1)], ...(hip1 ? [[1, v3(1, 1, 0)]] : []), ...(hip0 ? [[3, v3(-1, 1, 0)]] : [])] as [number, ReturnType<typeof v3>][]) kit.quad(A[i], A[(i + 1) % 4], T[(i + 1) % 4], T[i], o);
    if (detail === 2) return;
    kit.material = FRAME; const step = near0 ? bay : bay * 3, rib = (a: ReturnType<typeof v3>, b: ReturnType<typeof v3>, o: ReturnType<typeof v3>) => { const w = b.clone().sub(a).cross(o).normalize().multiplyScalar(0.035), l = o.clone().normalize().multiplyScalar(0.05); kit.quad(a.clone().add(w).add(l), b.clone().add(w).add(l), b.clone().sub(w).add(l), a.clone().sub(w).add(l), o); };
    for (const [z, m, o] of [[eF, M + half, v3(0, 1, 0.8)], [eB, M - half, v3(0, 1, -0.8)]] as const) for (let x = x0; x <= x1 + 0.01; x += step) { const t = Math.min(1, (x - x0) / Math.max(0.01, hip0), (x1 - x) / Math.max(0.01, hip1)); const k = hip0 && x - x0 < hip0 ? (x - x0) / hip0 : hip1 && x1 - x < hip1 ? (x1 - x) / hip1 : 1; if (t >= 0 && k > 0.02) rib(v3(x, e, z), v3(x, e + (top - e) * k, z + (m - z) * k), o); }
    for (const i of [...(hip0 ? [0, 3] : []), ...(hip1 ? [1, 2] : [])]) rib(A[i], T[i], v3(i === 0 || i === 3 ? -0.6 : 0.6, 1, i < 2 ? 0.6 : -0.6));
  };
  const lantern = (x0: number, x1: number, y0: number, y1: number, ridge: number, n: number, ends: readonly number[]) => {
    for (const [f, near1] of [[facade(kit, (x0 + x1) / 2, M + 0.915, 0, 1), true], [facade(kit, (x0 + x1) / 2, M - 0.915, 0, -1), false]] as const) {
      const h = (x1 - x0) / 2; kit.material = PANE; f.panel(-h, h, y0, y1, 0); if (detail === 2) continue;
      kit.material = FRAME; f.panel(-h, h, y1 - 0.09, y1, 0.05); f.panel(-h, h, y0, y0 + 0.07, 0.05);
      for (let i = 0; i <= n; i += near0 ? 1 : 3) f.panel(-h + i * 2 * h / n - 0.05, -h + i * 2 * h / n + 0.05, y0, y1, 0.04);
      if (near0 && near1) for (let i = 0; i < n; i++) { const u = -h + (i + 0.5) * 2 * h / n, w = h / n - 0.1, m = (y0 + y1) / 2, r = (y1 - y0) / 2 - 0.08; for (const [p, q] of [[[u - w, m], [u, m + r]], [[u, m + r], [u + w, m]], [[u + w, m], [u, m - r]], [[u, m - r], [u - w, m]]] as [P2, P2][]) bar(f, p, q, 0.04, 0.03); hoop(f, u, m, w * 0.42, 0.035, 0.03, 4, 0, 2 * Math.PI, false, 0.7); }
    }
    kit.material = ROOF; for (const s of [-1, 1]) kit.quad(v3(x0, y1, M + s), v3(x1, y1, M + s), v3(x1, ridge, M), v3(x0, ridge, M), v3(0, 1, s));
    if (detail < 2) { kit.material = FRAME; kit.box((x0 + x1) / 2, M, ridge - 0.05, ridge + 0.1, (x1 - x0) / 2, 0.05, [false, true]); }
    kit.material = PANE; for (const s of ends) { const x = s < 0 ? x0 : x1, o = v3(s, 0, 0); kit.quad(v3(x, y0, M - 0.915), v3(x, y0, M + 0.915), v3(x, y1, M + 0.915), v3(x, y1, M - 0.915), o); kit.tri(v3(x, y1, M - 1), v3(x, y1, M + 1), v3(x, ridge, M), o); }
  };
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-35.8, -8.4] : [8.4, 35.8];
    roof(a, b, 3.8, 6.7, 0.915, s < 0 ? 3.6 : 0, s < 0 ? 0 : 3.6, 1.8); lantern(s < 0 ? -32.2 : 8.4, s < 0 ? -8.4 : 32.2, 6.7, 7.5, 8.4, 13, [s]);
    // the outer end, and the end of the high middle over the wing's roof
    const end = facade(kit, s * 35.8, M, s, 0); wall(end, -4.5, 4.5, 3.8, 5, false, true);
    const g = facade(kit, s * 8.4, M, s, 0); kit.material = PANE; g.panel(-4.5, 4.5, 3.8, 8.6, 0); if (detail < 2) { kit.material = FRAME; g.panel(-4.5, 4.5, 8.44, 8.6, 0.09); for (let i = 0; i <= 5; i++) g.panel(-4.5 + i * 1.8 - 0.05, -4.5 + i * 1.8 + 0.05, 3.8, 8.6, 0.05); g.panel(-4.5, 4.5, 6.68, 6.75, 0.05); }
  }
  roof(-8.4, 8.4, 8.6, 11, 0.9, 3.8, 3.8, 1.79); lantern(-4.6, 4.6, 11, 11.95, 12.7, 5, [-1, 1]);
  // four stone piers with their urns; small urns on the wings' outer corners
  kit.material = STONE;
  for (const s of [-1, 1]) for (const f of [front, back]) {
    if (detail === 2) { block(f, s * 8.4 - 0.3, s * 8.4 + 0.3, 0, 9.4, 0, 0.5); continue; }
    const u = s * 8.4; block(f, u - 0.32, u + 0.32, 0, 9, -0.1, 0.5, true); for (const [y0, y1, o] of [[4.4, 4.9, 0.08], [8.72, 9.02, 0.12]]) block(f, u - 0.32 - o, u + 0.32 + o, y0, y1, -0.1, 0.5 + o);
    const p = f.at(u, 0, 0.2); urn(kit, p.x, p.z, 9.02, 1.28, near0 ? 7 : 4);
    if (near0) { const q = f.at(s * 35.55, 0, 0.25); post(kit, q.x, q.z, 0, 4.05, 0.24); post(kit, q.x, q.z, 4.05, 4.25, 0.32); under(kit, q.x, q.z, 4.05, 0.32); urn(kit, q.x, q.z, 4.25, 1.35); }
  }
  // strips of slats on the wings' roofs against the sun, as in 1869
  // (in summer pale shades hung under the panes of the wings, one to a bay, with bare glass between: photograph of 1869)
  if (year < 1890 && near0) { kit.material = FRAME; for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const x = s * (8.8 + (i + 0.5) * 1.8), p = (k: number, o: number) => v3(x + o * 0.46, 3.8 + 2.9 * k + 0.09, F + 0.12 + (M + 0.915 - F - 0.12) * k + 0.07); if (Math.abs(x) < 32) kit.quad(p(0.04, -1), p(0.04, 1), p(0.96, 1), p(0.96, -1), v3(0, 1, 0.8)); } }
};

// ---- statues, small houses, walls ------------------------------------------------------
/** look.of: brotero (1887): seated on a high pedestal, a branch in his left hand; else a standing figure on a low one. */
const gardenStatue: Builder = (kit, it, _, detail) => {
  const c = -it.size[1] / 2; kit.material = STONE;
  if (it.look?.of !== 'brotero') { post(kit, 0, c, -0.6, 0.35, 0.9); post(kit, 0, c, 0.35, 1.1, 0.55); kit.material = 'stoneOld'; figure(kit, 0, c, 1.1, it.size[2] - 1.1, detail); return; }
  if (detail === 2) { post(kit, 0, c, -0.5, 3.5, 0.9); post(kit, 0, c, 3.5, 5.2, 0.5); return; }
  // the round bed it stands in: plan of 1909-32, and still so
  kit.material = GREEN; kit.fan(Array.from({ length: detail ? 8 : 16 }, (_, k) => { const a = k / (detail ? 4 : 8) * Math.PI; return v3(Math.cos(a) * 4.3, 0.09, c + Math.sin(a) * 4.3); }), UP); kit.material = STONE;
  for (const [h, y0, y1] of [[1.75, -0.6, 0.2], [1.5, 0.2, 0.42], [1.22, 0.42, 0.95], [1.1, 0.95, 1.1]]) post(kit, 0, c, y0, y1, h);
  turned(kit, 0, c, [[0.98 * Math.SQRT2, 1.1], [0.86 * Math.SQRT2, 3.1]], 4, Math.PI / 4); post(kit, 0, c, 3.1, 3.22, 0.98); post(kit, 0, c, 3.22, 3.42, 1.12); if (!detail) { under(kit, 0, c, 3.1, 0.98); under(kit, 0, c, 3.22, 1.12); } post(kit, 0, c, 3.42, 3.6, 0.92);
  // the man: his chair, his legs under the gown, the body with its short cape, arms, head
  kit.material = 'marble'; const y = 3.6, n = detail ? 5 : 8, z = c - 0.1;
  kit.box(0, z - 0.28, y, y + 0.8, 0.4, 0.34, [false, true]); kit.box(0, z - 0.58, y + 0.8, y + 1.2, 0.38, 0.07, [false, true]);
  const ring = (cy: number, cz: number, w: number, d: number) => Array.from({ length: n }, (_, k) => { const t = k / n * 2 * Math.PI; return v3(Math.cos(t) * w, cy, cz + Math.sin(t) * d); });
  kit.loft(ring(y, z + 0.5, 0.36, 0.3), ring(y + 0.72, z + 0.38, 0.33, 0.3)); kit.loft(ring(y + 0.62, z + 0.22, 0.36, 0.46), ring(y + 0.92, z + 0.02, 0.33, 0.38), [false, true]);
  kit.loft(ring(y + 0.8, z - 0.14, 0.31, 0.25), ring(y + 1.35, z - 0.18, 0.36, 0.25)); kit.loft(ring(y + 1.35, z - 0.18, 0.36, 0.25), ring(y + 1.6, z - 0.16, 0.12, 0.11), [false, true]);
  turned(kit, 0, z - 0.12, [[0.07, y + 1.55], [0.135, y + 1.68], [0.14, y + 1.82], [0.08, y + 1.93], [0, y + 1.95]], n);
  if (detail) return;
  for (const s of [-1, 1]) { kit.beam(v3(s * 0.36, y + 1.42, z - 0.16), v3(s * 0.42, y + 1.02, z + 0.02), 0.15, 0.15, v3(0, 0, 1)); kit.beam(v3(s * 0.42, y + 1.04, z - 0.02), v3(s * 0.24, y + 0.98, z + 0.36), 0.13, 0.13, UP, [false, true]); }
  kit.beam(v3(0.24, y + 0.98, z + 0.38), v3(0.3, y + 1.45, z + 0.46), 0.05, 0.05, v3(0, 0, 1)); for (const h of [1.2, 1.32, 1.44]) for (const s of [-1, 1]) kit.tri(v3(0.27, y + h, z + 0.42), v3(0.27 + s * 0.16, y + h + 0.1, z + 0.46), v3(0.28, y + h + 0.12, z + 0.44), v3(0, 0, 1));
  kit.material = 'stoneDark'; const g = facade(kit, 0, c + 0.93, 0, 1); 'BROTERO'.split('').forEach((l, i) => { for (const [a, b, u, v] of LETTERS[l] ?? E) { const x = (i - 3) * 0.2 - 0.08; bar(g, [x + a * 0.16, 2.2 + b * 0.16], [x + u * 0.16, 2.2 + v * 0.16], 0.03, 0.02); } });
};
const E: readonly (readonly [number, number, number, number])[] = [[0.1, 0, 0.1, 1.5], [0.1, 1.45, 0.75, 1.45], [0.1, 0.75, 0.6, 0.75], [0.1, 0.05, 0.75, 0.05]];

/** The small houses of the garden, by look.form: glass (a gabled house of panes; look.spans side by side), frames, tank, drum, shed, slats, hip, house, vault, chapel. */
const gardenHouse: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, look = it.look ?? {}, form = look.form, x = w / 2, low = Math.min(ground(-x, 0), ground(x, 0), ground(-x, -d), ground(x, -d), 0) - 0.6, wallOf = (matter: string, y0: number, y1: number, grow = 0, lid = false) => { kit.material = matter; kit.box(0, -d / 2, y0, y1, x + grow, d / 2 + grow, [false, lid]); };
  if (form === 'tank') { // look.rim: how broad its stone edge is
    const r = Number(look.rim ?? 0.4), o = [[-x, 0], [x, 0], [x, -d], [-x, -d]], i = [[r - x, -r], [x - r, -r], [x - r, r - d], [r - x, r - d]]; wallOf(STONE, low, h); kit.material = 'water'; kit.quad(v3(i[0][0], h - 0.12, i[0][1]), v3(i[1][0], h - 0.12, i[1][1]), v3(i[2][0], h - 0.12, i[2][1]), v3(i[3][0], h - 0.12, i[3][1]), UP);
    kit.material = STONE; for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; kit.quad(v3(o[k][0], h, o[k][1]), v3(o[l][0], h, o[l][1]), v3(i[l][0], h, i[l][1]), v3(i[k][0], h, i[k][1]), UP); } return;
  }
  if (form === 'disc') { // a thin white disc on one post, beside it a small gabled house of panes for plants
    const n = detail ? 7 : 16; kit.material = 'white'; turned(kit, 0, -d / 2, [[0.05, h - 0.09], [x, h - 0.09], [x, h], [0, h]], n); if (detail === 2) return; turned(kit, 0, -d / 2, [[0.06, low], [0.06, h - 0.09]], 5);
    const [a, b] = [0.75, 0.62], [cx, cz] = [x * 0.9, -d / 2 - x * 0.75], y1 = 1.75, y2 = 2.4, p = (u: number, y: number, v: number) => v3(cx + u, y, cz + v), pane = (q: ReturnType<typeof v3>[], o: ReturnType<typeof v3>) => { kit.material = 'glassClear'; kit.quad(q[0], q[1], q[2], q[3], o); if (detail) return; kit.material = 'white'; for (let i = 0; i < 4; i++) { const [m, l] = [q[i], q[(i + 1) % 4]], w = l.clone().sub(m).cross(o).normalize().multiplyScalar(0.035), up = o.clone().normalize().multiplyScalar(0.015); kit.quad(m.clone().add(w).add(up), l.clone().add(w).add(up), l.clone().sub(w).add(up), m.clone().sub(w).add(up), o); } };
    for (const s of [-1, 1]) { pane([p(-a, 0.05, s * b), p(a, 0.05, s * b), p(a, y1, s * b), p(-a, y1, s * b)], v3(0, 0, s)); pane([p(s * a, 0.05, -b), p(s * a, 0.05, b), p(s * a, y1, b), p(s * a, y1, -b)], v3(s, 0, 0)); kit.material = 'glassClear'; kit.tri(p(s * a, y1, -b), p(s * a, y1, b), p(s * a, y2, 0), v3(s, 0, 0)); pane([p(-a, y1, s * b), p(a, y1, s * b), p(a, y2, 0), p(-a, y2, 0)], v3(0, 1, s)); }
    return;
  }
  if (form === 'gallery') { // brick on a stone foot under a tiled lean-to, a row of tall sashes: drawing 32 of the catalogue, 1912
    const foot = 0.95, eaves = h * 0.86, hip = d * 0.8, f = facade(kit, 0, 0, 0, 1), n = 14, bay = (w - 1.6) / n; wallOf(STONE, low, foot, 0.05, true); wallOf('brick', foot, eaves);
    kit.material = 'tileOld'; const o = 0.3; kit.quad(v3(-x - o, eaves, o), v3(x + o, eaves, o), v3(x - hip, h, -d), v3(-x, h, -d), v3(0, 1, 1)); kit.tri(v3(x + o, eaves, o), v3(x + o, eaves, -d), v3(x - hip, h, -d), v3(1, 1, 0)); kit.tri(v3(-x, eaves, 0), v3(-x, h, -d), v3(-x, eaves, -d), v3(-1, 0, 0));
    if (detail === 2) return;
    for (let i = 0; i < n; i++) { const u = -x + 0.8 + (i + 0.5) * bay, m = bay / 2 - 0.14; kit.material = 'white'; f.panel(u - m, u + m, foot + 0.12, eaves - 0.5, 0.03); if (detail) continue; kit.material = 'glass'; for (const [p, q] of [[-m + 0.07, -0.025], [0.025, m - 0.07]]) for (let k = 0; k < 3; k++) { const [y0, y1] = [foot + 0.2, eaves - 0.58]; f.panel(u + p, u + q, y0 + (y1 - y0) * k / 3 + 0.02, y0 + (y1 - y0) * (k + 1) / 3 - 0.02, 0.05); } if (i % 2) { kit.material = 'dark'; f.panel(u - 0.22, u + 0.22, 0.45, 0.7, 0.07); } }
    return;
  }
  if (form === 'shed') { wallOf('timber', low, h - 0.25); wallOf('concrete', h - 0.25, h, 0.35, true); if (!detail) { const f = facade(kit, 0, 0, 0, 1); kit.material = 'glassClear'; for (let u = -x + 2; u < x - 2; u += 3.4) f.panel(u, u + 2.2, 0.3, h - 0.6, 0.04); } return; }
  if (form === 'slats') { // half sunk: rough walls, a roof of brown laths
    wallOf(WALL, low, h - 0.3); kit.material = 'slats'; const n = [Math.round(d / 0.9), 4, 1][detail]; for (let i = 0; i < n; i++) { const a = -d * i / n, b = a - d / n * (detail ? 1 : 0.8); kit.quad(v3(-x, h, a), v3(x, h, a), v3(x, h, b), v3(-x, h, b), UP); } kit.material = 'timber'; kit.box(0, -d / 2, h - 0.3, h - 0.04, x + 0.1, d / 2 + 0.1, [false, true]); return;
  }
  if (form === 'vault') { // the monks' cool house over its spring
    wallOf(WALL, low, h * 0.6); kit.material = WALL; const n = detail ? 3 : 6, p = (i: number, z: number) => v3(-Math.cos(i / n * Math.PI) * x, h * 0.6 + Math.sin(i / n * Math.PI) * h * 0.4, z); for (let i = 0; i < n; i++) { kit.quad(p(i, 0), p(i + 1, 0), p(i + 1, -d), p(i, -d), p(i, 0).add(p(i + 1, 0)).multiplyScalar(0.5).setY(1 + i % n)); for (const [z, s] of [[0, 1], [-d, -1]]) kit.tri(p(i, z), p(i + 1, z), v3(0, h * 0.6, z), v3(0, 0, s)); }
    kit.material = 'dark'; facade(kit, 0, 0, 0, 1).fill({ u: 0, half: 0.45, y0: 0, spring: 1.4, rise: 0.45 }, 0.05, 4); return;
  }
  if (form === 'house' || form === 'hip') { const one = { y: 0.05, t: 2, w: 0.5, back: 'door' }; wing(kit, { box: [-x, -d, x, 0], eaves: h - d * 0.24, rise: d * 0.24, roof: form === 'hip' ? 'hip' : 'gable', skin: { wall: 'plaster', trim: 'plaster', roof: 'tileOld' }, faces: { f: [{ ...one, only: (i, n) => i % 3 === 0 && i < n }, { y: 0.95, t: 1.75, w: 0.36, only: (i) => i % 3 === 1 }], b: [], l: [], r: [] }, step: 3.6, cellar: false, lite: true }, ground, detail); return; }
  if (form === 'chapel') { // a cross of two low naves
    const skin = { wall: 'plaster', trim: 'stone', roof: 'tileOld' }, arm = d * 0.24, eaves = h * 0.72, rise = h * 0.28;
    wing(kit, { box: [-arm, -d, arm, 0], eaves, rise, roof: 'gable', along: 'z', skin, faces: { f: [{ y: 0.05, t: 2.1, w: 0.62, back: 'door' }], b: [], l: [], r: [] }, step: 9, cellar: false }, ground, detail);
    wing(kit, { box: [-x, -d / 2 - arm, x, -d / 2 + arm], eaves, rise: rise * 0.98, roof: 'gable', along: 'x', skin, rows: [], cellar: false }, ground, detail); return;
  }
  // glass: a low foot, panes, one or more gables along its length
  const spans = Number(look.spans ?? 1), frames = form === 'frames', foot = frames ? 0.35 : 0.7, eaves = frames ? 0.4 : h * 0.62, D = d / spans;
  wallOf(STONE, low, foot, 0, true); kit.material = 'glassClear'; if (!frames) kit.box(0, -d / 2, foot, eaves, x - 0.1, d / 2 - 0.1, [false, false]);
  for (let k = 0; k < spans; k++) { const z0 = -k * D, m = z0 - D / 2, z1 = z0 - D; kit.material = 'glassRoof'; kit.quad(v3(-x, eaves, z0), v3(x, eaves, z0), v3(x, h, m), v3(-x, h, m), v3(0, 1, 1)); kit.quad(v3(-x, eaves, z1), v3(x, eaves, z1), v3(x, h, m), v3(-x, h, m), v3(0, 1, -1)); kit.material = 'glassClear'; for (const s of [-1, 1]) kit.tri(v3(s * (x - 0.05), eaves, z0), v3(s * (x - 0.05), eaves, z1), v3(s * (x - 0.05), h, m), v3(s, 0, 0)); if (detail) continue; kit.material = 'ironWhite'; const n = Math.max(2, Math.round(w / 1.5)); for (let i = 0; i <= n; i++) { const u = -x + 0.05 + (w - 0.1) * i / n; kit.quad(v3(u - 0.03, eaves + 0.05, z0), v3(u + 0.03, eaves + 0.05, z0), v3(u + 0.03, h + 0.05, m), v3(u - 0.03, h + 0.05, m), v3(0, 1, 1)); if (!frames && !k) facade(kit, 0, -0.1, 0, 1).panel(u - 0.04, u + 0.04, foot, eaves, 0.03); } }
};
/** Walls of the garden along `it.outline`, over the ground as it lies, open at look.gaps (metres from the first point, "3,40"), look.wide each; look.posts: a gate of two stone posts stands there, so
 *  many metres high to its cap. look.blind: blind gateways under small gables, "first,step,last" along it; look.dark: it is limewashed but for these years, "from,to", when its roughcast is bare. */
const gardenWall = town((s) => {
  const { kit, ground, detail, it } = s, line = it.outline!, high = it.size[2], gaps = String(it.look?.gaps ?? '').split(',').filter(Boolean).map(Number), wide = Number(it.look?.wide ?? 3) / 2, [d0, d1] = String(it.look?.dark ?? '').split(',').map(Number), skin = it.look?.dark && !(s.year >= d0 && s.year < d1) ? 'limeOld' : WALL, [ix, iz] = [line[0][1] - line[1][1], line[1][0] - line[0][0]].map((v) => v / Math.hypot(line[1][0] - line[0][0], line[1][1] - line[0][1])), floor = (x: number, z: number) => gardenLevel(x, z, s.year) ?? gardenLevel(x + ix, z + iz, s.year) ?? ground(x, z); /* (the wall runs on the very edge of a terrace: the level a metre inside, or it jumps) */ let run = 0;
  const [b0, b1, b2] = String(it.look?.blind ?? '').split(',').map(Number), blind = b1 > 0 ? Array.from({ length: Math.floor((b2 - b0) / b1) + 1 }, (_, i) => b0 + i * b1).filter((v) => gaps.every((g) => Math.abs(g - v) > wide + 1.4)) : [];
  const foot = s.year >= Number(it.look?.panes ?? Infinity), panes = foot ? blind.splice(0) : []; // (look.panes: from this year the gateways are windows with bars, under the same low gables)
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), way = Math.atan2(b[0] - a[0], b[1] - a[1]); let from = 0;
    const put = (t: number) => { if (t - from > 0.4) walling(kit, along(a, b, from / l), along(a, b, t / l), 0.5, floor, skin, detail, { high, cope: STONE }); };
    for (const g of gaps.map((v) => v - run).filter((v) => v > 0 && v < l)) {
      put(g - wide); from = g + wide;
      // (posts with a moulded cap and a slim finial, as the one by the aqueduct on a photograph of 1889; a shoulder of the wall runs up to each)
      if (it.look?.posts && detail < 2) for (const k of [-1, 1]) {
        const [x, z] = along(a, b, (g + k * wide) / l), y = floor(x, z), h = Number(it.look.posts), r = 0.36, { f } = face(kit, a, b); kit.material = STONE;
        post(kit, x, z, y - 0.5, y + 0.9, r + 0.06, way); post(kit, x, z, y + 0.9, y + h, r, way); turned(kit, x, z, [[r * Math.SQRT2, y + h], [(r + 0.12) * Math.SQRT2, y + h + 0.06], [(r + 0.12) * Math.SQRT2, y + h + 0.24], [0.2, y + h + 0.36], [0.27, y + h + 0.5], [0.1, y + h + 1.05], [0, y + h + 1.4]], 4, Math.PI / 4 - way);
        if (detail) continue; const u = g + k * wide, U = (o: number) => u + k * (r + o), Y = (o: number) => high + (h - 0.5 - high) * (1 - Math.sin(o / 1.5 * Math.PI / 2));
        for (let n = 0; n < 4; n++) { const [p, q] = [n * 0.375, (n + 1) * 0.375]; for (const [d, o] of [[0.24, f.out], [-0.24, f.out.clone().negate()]] as const) kit.quad(f.at(U(p), y + high - 0.3, d), f.at(U(q), y + high - 0.3, d), f.at(U(q), y + Y(q), d), f.at(U(p), y + Y(p), d), o); kit.quad(f.at(U(p), y + Y(p), 0.3), f.at(U(q), y + Y(q), 0.3), f.at(U(q), y + Y(q), -0.3), f.at(U(p), y + Y(p), -0.3), UP); }
      }
    }
    for (const m of panes.map((v) => v - run).filter((v) => v > 1.2 && v < l - 1.2)) {
      put(m - 1.1); from = m + 1.1; const [x, z] = along(a, b, m / l), y = floor(x, z), up = y + high, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, o = { u: 0, half: 0.55, y0: y + 0.72, spring: up - 0.45, rise: 0 }, sides = [1, -1].map((k) => facade(kit, x + nx * 0.25 * k, z + nz * 0.25 * k, nx * k, nz * k));
      if (detail === 2) { kit.material = skin; for (const f of sides) f.panel(-1.1, 1.1, y - 1, up, 0); continue; }
      for (const f of sides) {
        if (detail) { kit.material = skin; f.panel(-1.1, 1.1, y - 1, up, 0); kit.tri(f.at(-1.1, up, 0), f.at(1.1, up, 0), f.at(0, up + 0.42, 0), f.out); kit.material = STONE; f.panel(-0.71, 0.71, o.y0 - 0.14, o.spring + 0.16, 0.05); kit.material = 'stoneDark'; f.panel(-0.55, 0.55, o.y0, o.spring, 0.08); continue; }
        kit.material = skin; f.wall(-1.1, 1.1, y - 1, up, [o], 2, { depth: 0.25, reveal: STONE }); kit.material = STONE; f.surround(o, 0.16, 0.05, 2, true); f.block(-0.75, 0.75, o.y0 - 0.14, o.y0, 0, 0.09);
        kit.material = skin; kit.tri(f.at(-1.1, up, 0), f.at(1.1, up, 0), f.at(0, up + 0.42, 0), f.out);
        kit.material = STONE; for (const c of [-1, 1]) { kit.quad(f.at(c * 1.14, up + 0.02, 0.07), f.at(0, up + 0.46, 0.07), f.at(0, up + 0.36, 0.07), f.at(c * 1.14, up - 0.08, 0.07), f.out); kit.quad(f.at(c * 1.14, up + 0.02, 0.07), f.at(0, up + 0.46, 0.07), f.at(0, up + 0.46, -0.25), f.at(c * 1.14, up + 0.02, -0.25), UP); }
        kit.material = IRON; for (let j = 1, n = 7; j < n; j++) f.block(-0.55 + 1.1 * j / n - 0.012, -0.55 + 1.1 * j / n + 0.012, o.y0, o.spring, -0.25, -0.235); for (const h of [0.2, 0.8]) f.block(-0.55, 0.55, o.y0 + (o.spring - o.y0) * h, o.y0 + (o.spring - o.y0) * h + 0.03, -0.25, -0.225);
      }
    }
    put(l);
    if (foot && detail < 2) for (const k of [1, -1]) { const n = detail ? 2 : Math.max(2, Math.round(l / 6)), f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l * k, (b[0] - a[0]) / l * k); kit.material = 'stoneOld'; for (let j = 0; j < n; j++) { const [s0, s1] = [l * j / n, l * (j + 1) / n]; if (gaps.some((g) => g - run + wide > s0 && g - run - wide < s1)) continue; const at = (s: number, h: number) => { const [x, z] = along(a, b, s / l); return f.at((s - l / 2) * k, floor(x, z) + h, 0.29); }; kit.quad(at(s0, -0.8), at(s1, -0.8), at(s1, 0.55), at(s0, 0.55), f.out); } }
    // (on the side of the garden, that is on the right of the line as it runs: stone jambs and lintel round a closed field, over them a small gable; photograph of 1877)
    if (detail < 2) for (const m of blind.map((v) => v - run).filter((v) => v > 1.2 && v < l - 1.2)) {
      const [x, z] = along(a, b, m / l), y = floor(x, z), f = facade(kit, x, z, -(b[1] - a[1]) / l, (b[0] - a[0]) / l), up = y + high; kit.material = STONE;
      if (detail) { f.panel(-0.95, 0.95, y, up, 0.3); continue; }
      for (const c of [-1, 1]) block(f, Math.min(c * 0.68, c * 0.95), Math.max(c * 0.68, c * 0.95), y - 0.2, up - 0.34, 0.2, 0.36); block(f, -0.95, 0.95, up - 0.34, up - 0.06, 0.2, 0.36); ledge(f, -1.06, 1.06, up - 0.06, up + 0.08, -0.32, 0.44, true);
      for (const [d, o] of [[0.36, f.out], [-0.26, f.out.clone().negate()]] as const) kit.tri(f.at(-0.9, up + 0.08, d), f.at(0.9, up + 0.08, d), f.at(0, up + 0.5, d), o); for (const c of [-1, 1]) kit.quad(f.at(c * 1.02, up + 0.06, 0.42), f.at(0, up + 0.54, 0.42), f.at(0, up + 0.54, -0.3), f.at(c * 1.02, up + 0.06, -0.3), v3(0, 1, 0));
      kit.material = 'stoneDark'; f.panel(-0.68, 0.68, y, y + 0.62, 0.27);
    }
    run += l;
  }
});
/** The footbridge from the west gate of the square to the wood (1946). */
const gardenBridge = town(({ kit, detail, it }) => {
  const [a, b] = it.outline!, { f, l } = face(kit, a, b), y = SQUARE; kit.material = 'concrete'; block(f, 0, l, y - 0.45, y, -1.2, 1.2, true); f.kit.quad(f.at(0, y - 0.45, -1.2), f.at(l, y - 0.45, -1.2), f.at(l, y - 0.45, 1.2), f.at(0, y - 0.45, 1.2), v3(0, -1, 0));
  if (detail === 2) return; for (const d of [-1.1, 1.1]) { kit.material = IRON; for (const h of [0.5, 0.95]) bar(f, [0, y + h], [l, y + h], 0.05, d, true); for (let i = 0; i <= 8; i++) bar(f, [l * i / 8, y], [l * i / 8, y + 0.95], 0.05, d, true); }
});

export const GARDEN: Record<string, Builder> = { gardenPlatform, gardenSquare, gardenPool, gardenStrips, gardenRings, gardenParterres, gardenTerraces, gardenSouth, gardenRailing, gardenGate, gardenGlasshouse, gardenStatue, gardenHouse, gardenWall, gardenBridge };

// (seminaryGrounds.ts builds with the same parts)
export { along, bar, block, face, hoop, leaf, ledge, post, town, under, vase };
export type { Scene };
