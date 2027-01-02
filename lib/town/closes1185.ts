import type { Ground } from './city.ts';
import type { Builder, Detail, MeshKit } from './build.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { ridge, type P } from './closes1570.ts';
import { block } from './closes1660.ts';
import { banhosRow } from './banhosRow1185.ts';

// The walled gardens behind Santa Cruz and the small things of the ways about 1185. KNOWN: the two gardens of the king (almuinhas), given to the canons in 1137, had houses to the
// east, north and south and were parted by the "wall of the well" (murus putei); the garden of Salvador Soleimas lay south of the upper one; a steep stony lane went down from Sobre
// Ribas; olives and vines grew outside the Porta do Sol (Alarcao 2008, pp. 87, 154, 160, 204). RESTORED by him: a wheel lifting the water into a channel on a long wall from north to
// south, and where the gardens lay (fig. 58). An ASSUMPTION: every measure, the beds, the cottages, the steps cut in the rock, the troughs and rails at three gates. Dossier:
// era-details.md, no. 439.
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** The wall of the well, north to south, and the level of its channel at the well. */
export const CHANNEL = { line: [[-197.2, -257], [-195.1, -216.5]] as readonly P[], top: 22.7, well: 0.288, fall: 0.006, wide: 0.72 } as const;
/** The wheel, its well and the gear that an animal turned, east of the wall. */
export const WELL: P = [-194.7, -245.3], GEAR: P = [-190.2, -245.4];
/** Beds: [x0, x1, z0, z1], strips running east and west. */
export const BEDS: readonly (readonly [number, number, number, number])[] = [
  [-209, -200, -255, -246], [-209, -200, -243.5, -234.5], [-209, -200, -232, -223], [-208.5, -200, -220.5, -212.5],
  [-186.2, -179.5, -254.5, -240.5], [-177.5, -169.5, -254.5, -247], [-177.5, -169.5, -245, -237.5],
];
/** Cottages of the people of the gardens: the middle, the way the door looks, width, depth. */
export const COTTAGES: readonly { at: P; turn: number; w: number; d: number }[] = [
  { at: [-186.5, -258.2], turn: 0, w: 7.2, d: 4.4 }, { at: [-173.5, -258], turn: 0, w: 6, d: 4.4 }, { at: [-163.8, -246], turn: 90, w: 6.6, d: 4.4 }, { at: [-163.9, -235.5], turn: 90, w: 5.6, d: 4.2 },
  // to the south, before the wall of Soleimas
  { at: [-183.2, -235.4], turn: 194, w: 6.4, d: 4.4 }, { at: [-170.4, -232.2], turn: 194, w: 5.4, d: 4.2 },
];
/** Steps in the rock from Sobre Ribas down towards the gate. */
export const STEPS = { from: [-219.6, -8.4] as P, to: [-240, 3] as P, wide: 1.9 } as const;
/** From their foot a trodden path to the way inside the gate. */
export const TROD: readonly P[] = [[-239.8, 2.9], [-242.2, 11], [-246.6, 20.5], [-252, 28.3]];
/** A trough with a rail to tie beasts to, by a gate: the trough's middle, its turn, and the rail's. */
export const TROUGHS: readonly { id: string; at: P; turn: number; rail: P }[] = [
  { id: 'trough-almedina', at: [-264.4, 13.2], turn: 90, rail: [-262.1, 13] }, { id: 'trough-belcouce', at: [-247.3, 230.3], turn: 90, rail: [-249.1, 230.4] }, { id: 'trough-sol', at: [263.5, 87.5], turn: 20, rail: [265.6, 84.8] },
];
/** Vines on the slope outside the Porta do Sol: rows along the slope. */
export const VINES = { x0: 262, x1: 288, z0: 28, z1: 74, row: 2.2 } as const;

const spot = ([x, z]: P, turn: number, u: number, v: number): P => { const a = turn * Math.PI / 180; return [x + Math.cos(a) * u - Math.sin(a) * v, z + Math.sin(a) * u + Math.cos(a) * v]; };
type Draw = (kit: MeshKit, ground: Ground, move: (p: P) => P, detail: Detail, base: number) => void;

/** A low house of one room, a door to the garden, tiles in two slopes. */
function cottage(kit: MeshKit, ground: Ground, at: P, turn: number, w: number, d: number, detail: Detail) {
  const W = w / 2, D = d / 2, q = (u: number, v: number) => spot(at, turn, u, v), hs = [[-W, -D], [W, -D], [W, D], [-W, D]].map(([u, v]) => ground(...q(u, v))), floor = Math.max(...hs) + 0.06, foot = Math.min(...hs) - 0.4, eaves = floor + 2.35, top = eaves + D * 0.5;
  const p = (u: number, v: number, y: number) => { const [x, z] = q(u, v); return v3(x, y, z); }, way = (u: number, v: number, y = 0) => { const [x, z] = spot([0, 0], turn, u, v); return v3(x, y, z).normalize(); };
  kit.material = 'limeOld'; block(kit, at, -turn * Math.PI / 180, W, D, foot, eaves);
  for (const s of [-1, 1]) kit.tri(p(s * W, D, eaves), p(s * W, -D, eaves), p(s * W, 0, top), way(s, 0));
  const o = 0.32, over = 0.26, rise = (top - eaves) / D, low = eaves - o * rise; kit.material = 'tileOld';
  for (const s of [-1, 1]) {
    kit.quad(p(-W - over, s * (D + o), low + 0.1), p(W + over, s * (D + o), low + 0.1), p(W + over, 0, top + 0.1), p(-W - over, 0, top + 0.1), way(0, s, 1 / rise));
    kit.quad(p(-W - over, s * (D + o), low), p(W + over, s * (D + o), low), p(W + over, s * (D + o), low + 0.1), p(-W - over, s * (D + o), low + 0.1), way(0, s));
  }
  kit.material = 'timberWorn'; for (const s of [-1, 1]) {
    kit.quad(p(-W - over, s * (D + o), low), p(W + over, s * (D + o), low), p(W + over, 0, top), p(-W - over, 0, top), DOWN);
    for (const e of [-1, 1]) kit.quad(p(e * (W + over), s * (D + o), low), p(e * (W + over), s * (D + o), low + 0.1), p(e * (W + over), 0, top + 0.1), p(e * (W + over), 0, top), way(e, 0));
  }
  if (detail > 1) return;
  const f = D + 0.03, out = way(0, 1), sill = ground(...q(0.6, D + 0.3)); kit.material = 'timber'; kit.quad(p(0.15, f, floor), p(1.1, f, floor), p(1.1, f, floor + 1.85), p(0.15, f, floor + 1.85), out);
  kit.material = 'timberWorn'; kit.beam(p(-0.1, D, floor + 1.94), p(1.35, D, floor + 1.94), 0.18, 0.14, out, [true, true]);
  if (floor - sill > 0.14) { kit.material = 'stoneOld'; block(kit, q(0.62, D + 0.28), -turn * Math.PI / 180, 0.62, 0.28, sill - 0.3, floor - 0.03); }
  if (!detail) { kit.material = 'timberWorn'; kit.quad(p(-1.5, f, floor + 1.15), p(-1.05, f, floor + 1.15), p(-1.05, f, floor + 1.7), p(-1.5, f, floor + 1.7), out); }
}

const PARTS: Record<string, Draw> = {
  'almuinha-water'(kit, ground, move, detail, base) {
    const [n, s] = CHANNEL.line, l = Math.hypot(s[0] - n[0], s[1] - n[1]), dir: P = [(s[0] - n[0]) / l, (s[1] - n[1]) / l], off: P = [-dir[1], dir[0]], half = CHANNEL.wide / 2;
    const at = (t: number, u: number): P => move([n[0] + dir[0] * l * t + off[0] * u, n[1] + dir[1] * l * t + off[1] * u]), level = (t: number) => CHANNEL.top - base - Math.abs(t - CHANNEL.well) * l * CHANNEL.fall;
    const point = (t: number, u: number, y: number) => { const [x, z] = at(t, u); return v3(x, y, z); }, out = v3(off[0], 0, off[1]), back = out.clone().negate(), cuts = [...new Set([...Array.from({ length: detail ? 6 : 16 }, (_, i, c = detail ? 5 : 15) => i / c), CHANNEL.well])].sort((a, b) => a - b), lip = 0.17, deep = 0.2;
    for (let i = 1; i < cuts.length; i++) {
      const [a, b] = [cuts[i - 1], cuts[i]], foot = (t: number, u: number) => ground(...at(t, u)) - 0.35, q = (ua: number, ya: number, ub: number, yb: number, way: typeof UP) => kit.quad(point(a, ua, level(a) + ya), point(b, ua, level(b) + ya), point(b, ub, level(b) + yb), point(a, ub, level(a) + yb), way);
      kit.material = 'stoneOld'; for (const [u, way] of [[half, out], [-half, back]] as const) kit.quad(point(a, u, foot(a, u)), point(b, u, foot(b, u)), point(b, u, level(b)), point(a, u, level(a)), way);
      for (const k of [-1, 1]) { q(k * half, 0, k * (half - lip), 0, UP); q(k * (half - lip), 0, k * (half - lip), -deep, k > 0 ? back : out); }
      kit.material = 'water'; q(-half + lip, -0.07, half - lip, -0.07, UP);
    }
    kit.material = 'stoneOld'; for (const [t, k] of [[0, -1], [1, 1]] as const) kit.quad(point(t, -half, ground(...at(t, -half)) - 0.35), point(t, half, ground(...at(t, half)) - 0.35), point(t, half, level(t)), point(t, -half, level(t)), v3(dir[0] * k, 0, dir[1] * k));
    // stone spouts to either side
    if (detail < 2) for (let t = 0.06; t < 0.98; t += 0.11) if (Math.abs(t - CHANNEL.well) > 0.05) for (const k of [-1, 1]) kit.beam(point(t, k * (half - 0.05), level(t) - 0.14), point(t, k * (half + 0.36), level(t) - 0.2), 0.2, 0.12, UP, [true, true]);
    // the well: a ring of stone, long across the wheel
    const w = move(WELL), g = move(GEAR), y = Math.max(...[-1.2, 0, 1.2].map((d) => ground(w[0], w[1] + d))), N = detail ? 8 : 18, ring = (r: number, h: number) => Array.from({ length: N }, (_, i) => { const f = 2 * Math.PI * i / N; return v3(w[0] + Math.cos(f) * (0.55 + r), h, w[1] + Math.sin(f) * (1.55 + r)); });
    const rows = [ring(0.34, y - 0.6), ring(0.3, y + 0.55), ring(0, y + 0.55), ring(0, y + 0.06)]; kit.material = 'stoneOld'; // (the land has no hole under a well: the water stands just over it)
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, f = 2 * Math.PI * (i + 0.5) / N, e = v3(Math.cos(f), 0, Math.sin(f)); kit.quad(rows[0][i], rows[0][j], rows[1][j], rows[1][i], e); kit.quad(rows[1][i], rows[1][j], rows[2][j], rows[2][i], UP); kit.quad(rows[2][i], rows[2][j], rows[3][j], rows[3][i], e.clone().negate()); }
    kit.material = 'water'; for (let i = 1; i + 1 < N; i++) kit.tri(rows[3][0], rows[3][i], rows[3][i + 1], UP);
    // the wheel in the plane of the wall, hung over the well; pots on its rim
    const R = 1.5, hub = v3(w[0], y + 1.62, w[1]), n2 = detail ? 8 : 12, rim = (i: number, x: number, r = R) => { const f = 2 * Math.PI * i / n2; return v3(hub.x + x, hub.y + Math.sin(f) * r, hub.z + Math.cos(f) * r); }, side = v3(1, 0, 0);
    kit.material = 'timberWorn'; kit.beam(hub.clone().add(v3(-0.55, 0, 0)), v3(g[0] - 1.35, hub.y, hub.z), 0.2, 0.2, UP, [true, true]);
    for (const x of [-0.52, 0.72]) for (const z of detail > 1 ? [] : [-2.05, 2.05]) kit.beam(v3(w[0] + x, ground(w[0] + x, w[1] + z) - 0.3, w[1] + z), v3(w[0] + x, hub.y + 0.1, w[1] + z), 0.18, 0.18, side, [true, true]);
    for (const x of [-0.52, 0.72]) kit.beam(v3(w[0] + x, hub.y - 0.2, w[1] - 2.15), v3(w[0] + x, hub.y - 0.2, w[1] + 2.15), 0.18, 0.18, UP, [true, true]);
    for (const x of detail > 1 ? [0] : [-0.24, 0.24]) for (let i = 0; i < n2; i++) { kit.beam(rim(i, x), rim(i + 1, x), 0.1, 0.09, side); if (i % 2 === 0) kit.beam(hub.clone().add(v3(x, 0, 0)), rim(i, x), 0.08, 0.08, side); }
    if (!detail) { kit.material = 'brick'; for (let i = 0; i < n2; i++) { const a = rim(i + 0.5, 0, R + 0.02), b = rim(i + 0.62, 0, R + 0.02); kit.beam(a, b, 0.2, 0.2, side, [true, true]); } }
    // from the wheel a wooden gutter to the channel
    kit.material = 'timberWorn'; const c = at(CHANNEL.well, 0); kit.beam(v3(w[0] - 0.3, CHANNEL.top - base + 0.22, w[1] - 0.5), v3(c[0], CHANNEL.top - base + 0.02, c[1] - 0.5), 0.26, 0.12, UP, [true, true]);
    // the gear: a lying wheel on a post, the beam an animal walked at, and its track
    const gy = ground(...g), lie = (i: number, r: number, h: number) => { const f = 2 * Math.PI * i / n2; return v3(g[0] + Math.cos(f) * r, h, g[1] + Math.sin(f) * r); };
    kit.beam(v3(g[0], gy - 0.3, g[1]), v3(g[0], hub.y + 0.55, g[1]), 0.2, 0.2, side, [true, true]);
    for (let i = 0; i < n2; i++) { kit.beam(lie(i, 1.15, hub.y - 0.2), lie(i + 1, 1.15, hub.y - 0.2), 0.12, 0.1, UP); if (i % 3 === 0) kit.beam(v3(g[0], hub.y - 0.2, g[1]), lie(i, 1.15, hub.y - 0.2), 0.09, 0.09, UP); if (!detail) kit.beam(lie(i, 1.15, hub.y - 0.2), lie(i, 1.15, hub.y + 0.04), 0.06, 0.06, side, [true, true]); }
    kit.beam(v3(g[0] + 0.5, hub.y + 0.4, g[1] + 0.35), v3(g[0] - 2.2 * 0.5, hub.y - 0.15, g[1] + 2.5), 0.13, 0.13, UP, [true, true]);
  },
  'almuinha-beds'(kit, ground, move, detail) {
    for (const [x0, x1, z0, z1] of BEDS) {
      let row = 0; for (let z = z0 + 0.6; z < z1; z += detail ? 2.4 : 1.2) { kit.material = 'bedEarth'; ridge(kit, ground, move([x0, z]), move([x1, z]), detail ? 1.5 : 0.85, 0.14, 0.5, detail ? 3 : 1.5); if (row++ % 3 && detail < 2) { kit.material = row % 2 ? 'leaf' : 'hedge'; ridge(kit, ground, move([x0 + 0.3, z]), move([x1 - 0.3, z]), 0.4, row % 2 ? 0.3 : 0.42, 0.22, detail ? 3 : 1.5); } }
    }
  },
  'almuinha-houses'(kit, ground, move, detail) { for (const c of COTTAGES) cottage(kit, ground, move(c.at), c.turn, c.w, c.d, detail); },
  'banhos-row': banhosRow,
  'ribas-steps'(kit, ground, move, detail) {
    const [a, b] = [move(STEPS.from), move(STEPS.to)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: P = [-u[1], u[0]], down = v3(u[0], 0, u[1]);
    const H = (t: number) => ground(a[0] + u[0] * t, a[1] + u[1] * t), count = Math.round((H(0) - H(l)) / (detail ? 0.5 : 0.25)), edge: number[] = [0];
    // a tread ends where the rock has fallen by one rise
    for (let k = 1; k < count; k++) { const want = H(0) - (H(0) - H(l)) * k / count; let t = edge[k - 1]; while (t < l && H(t) > want) t += 0.05; edge.push(Math.min(t, l)); } edge.push(l);
    kit.material = 'stoneOld'; for (let k = 0; k < count; k++) {
      const [s, e] = [edge[k], edge[k + 1]]; if (e - s < 0.04) continue; const w = STEPS.wide / 2 + 0.12 * Math.sin(k * 2.3), at = (t: number, v: number, y: number) => v3(a[0] + u[0] * t + n[0] * v, y, a[1] + u[1] * t + n[1] * v);
      const y = Math.max(...[-w, 0, w].map((v) => ground(a[0] + u[0] * s + n[0] * v, a[1] + u[1] * s + n[1] * v))) + 0.05, foot = Math.min(...[-w, 0, w].map((v) => ground(a[0] + u[0] * e + n[0] * v, a[1] + u[1] * e + n[1] * v))) - 0.35;
      kit.quad(at(s, -w, y), at(e, -w, y), at(e, w, y), at(s, w, y), UP); kit.quad(at(e, -w, foot), at(e, w, foot), at(e, w, y), at(e, -w, y), down);
      for (const v of [-1, 1]) kit.quad(at(s, v * w, foot), at(e, v * w, foot), at(e, v * w, y), at(s, v * w, y), v3(n[0] * v, 0, n[1] * v));
    }
    kit.material = 'pathEarth'; const p = TROD.map(move), step = detail ? 3 : 0.8, rows: P[][] = [];
    for (let i = 1; i < p.length; i++) { const [c, d] = [p[i - 1], p[i]], m = Math.hypot(d[0] - c[0], d[1] - c[1]), q: P = [-(d[1] - c[1]) / m, (d[0] - c[0]) / m], k = Math.ceil(m / step); for (let j = i > 1 ? 1 : 0; j <= k; j++) { const t = j / k, h = 0.75 + 0.12 * Math.sin(i * 2 + j); rows.push([-h, 0, h].map((v): P => [c[0] + (d[0] - c[0]) * t + q[0] * v, c[1] + (d[1] - c[1]) * t + q[1] * v])); } }
    const lay = (x: P) => v3(x[0], ground(...x) + (detail ? 0.1 : 0.05), x[1]);
    for (let i = 1; i < rows.length; i++) for (const j of [0, 1]) kit.quad(lay(rows[i - 1][j]), lay(rows[i - 1][j + 1]), lay(rows[i][j + 1]), lay(rows[i][j]), UP);
  },
  vines(kit, ground, move, detail) {
    const { x0, x1, z0, z1, row } = VINES; for (let x = x0; x <= x1; x += detail ? row * 2 : row) {
      kit.material = 'bedEarth'; ridge(kit, ground, move([x, z0]), move([x, z1]), detail ? 1.6 : 1, 0.12, 0.5, detail ? 3 : 2);
      if (detail) { kit.material = 'leaf'; ridge(kit, ground, move([x, z0 + 0.5]), move([x, z1 - 0.5]), 0.7, 0.7, 0.4, 6); continue; }
      // low vines without wires: a short stem and a round head
      for (let z = z0 + 0.8; z < z1; z += 1.7) { const p = move([x, z + 0.25 * Math.sin(x * 3 + z)]), y = ground(...p), h = 0.62 + 0.12 * Math.sin(x + z * 1.7); kit.material = 'timberWorn'; kit.beam(v3(p[0], y - 0.1, p[1]), v3(p[0], y + 0.35, p[1]), 0.08, 0.08, v3(1, 0, 0)); kit.material = 'leaf'; block(kit, p, x + z, 0.4, 0.34, y + 0.28, y + h + 0.2, 0.55); }
    }
  },
};
for (const t of TROUGHS) PARTS[t.id] = (kit, ground, move, detail) => {
  const p = move(t.at), a = -t.turn * Math.PI / 180, L = 1.25, W = 0.42, q = (u: number, v: number) => spot(p, t.turn, u, v), hs = [[-L, -W], [L, -W], [L, W], [-L, W]].map(([u, v]) => ground(...q(u, v))), top = Math.max(...hs) + 0.62, foot = Math.min(...hs) - 0.35, at = (u: number, v: number, y: number) => { const [x, z] = q(u, v); return v3(x, y, z); };
  // one hollowed block of stone
  const b = 0.13, deep = 0.3, rim = [[-L, -W], [L, -W], [L, W], [-L, W]], lip = [[-L + b, -W + b], [L - b, -W + b], [L - b, W - b], [-L + b, W - b]]; kit.material = 'stoneOld';
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4, [x, z] = spot([0, 0], t.turn, (rim[k][0] + rim[j][0]) / 2 / L, (rim[k][1] + rim[j][1]) / 2 / W), e = v3(x, 0, z).normalize(), c = (r: number[][], i: number, y: number) => at(r[i][0], r[i][1], y);
    kit.quad(c(rim, k, foot), c(rim, j, foot), c(rim, j, top), c(rim, k, top), e); kit.quad(c(rim, k, top), c(rim, j, top), c(lip, j, top), c(lip, k, top), UP); kit.quad(c(lip, k, top), c(lip, j, top), c(lip, j, top - deep), c(lip, k, top - deep), e.clone().negate());
  }
  kit.material = 'water'; kit.quad(...(lip.map(([u, v]) => at(u, v, top - 0.09)) as [ReturnType<typeof at>, ReturnType<typeof at>, ReturnType<typeof at>, ReturnType<typeof at>]), UP);
  if (detail > 1) return;
  // a rail on three posts to tie beasts to
  const r = move(t.rail), post = (u: number) => spot(r, t.turn, u, 0), high = Math.max(...[-1.5, 0, 1.5].map((u) => ground(...post(u)))) + 1.05; kit.material = 'timberWorn';
  for (const u of [-1.5, 0, 1.5]) block(kit, post(u), a, 0.08, 0.08, ground(...post(u)) - 0.3, high); const [m, n] = [post(-1.75), post(1.75)]; kit.beam(v3(m[0], high + 0.05, m[1]), v3(n[0], high + 0.05, n[1]), 0.12, 0.12, UP, [true, true]);
};
export const PARTS_1185 = Object.keys(PARTS);
/** garden1185: one of them, `look.part`. Its turn is 180, so that its frame is that of the town moved to `at`. */
const garden1185: Builder = (kit, it, ground, detail) => { const [x0, z0] = it.at; PARTS[String(it.look?.part)](kit, ground, ([x, z]) => [x - x0, z - z0], detail, it.floor ?? 0); };
export const CLOSES_1185_KINDS: Record<string, Builder> = { garden1185 };
