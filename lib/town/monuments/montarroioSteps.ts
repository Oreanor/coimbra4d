import type { Builder } from '../build.ts';
import { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { rect, swept, turned, UP, v3, type Detail } from './medievalKit.ts';
import { azulejos } from './fonteNova.ts';
import { BACK, BED, BROAD, COURT, FLIGHTS, FLOOR, FRONT, KERB, KERB_AT, pavement, PLATES, localOf, RANGE, rowAt, SLOPES, treadsOf, WALLS, YARD, type Coped, type Rect } from './montarroioStepsPlan.ts';

/*
 * montarroioSteps: the two stairs of 1986 on either side of the Fonte Nova, with their landings, the court, the walls and the planted beds (ticket 1315). The fountain in its
 * niche is an object of its own (fonteNova.ts). Plan, sources and what is a guess: montarroioStepsPlan.ts.
 */
type V3 = ReturnType<typeof v3>;
const SIDES: Record<string, V3> = { n: v3(0, 0, -1), s: v3(0, 0, 1), w: v3(-1, 0, 0), e: v3(1, 0, 0) };
// the plaster is pale yellow: against the white houses over it, in the same light, the panorama of June 2026 has it as light and far yellower
const WALL = 'limePrimrose', STONE = 'stoneSe', TILES = [0.67, 1.96] as const, PIER = 0.6, NICHE = 3.53;
const edgeOf = ([x0, z0, x1, z1]: Rect, side: string): [number, number, number, number] => side === 's' ? [x0, z1, x1, z1] : side === 'n' ? [x0, z0, x1, z0] : side === 'w' ? [x0, z0, x0, z1] : [x1, z0, x1, z1];

/** Hands on what it is given for a wall that faces the street, set against a side wall. */
class Aside extends MeshKit {
  readonly to: MeshKit; readonly x: number; readonly s: number;
  constructor(to: MeshKit, x: number, s: number) { super(); this.to = to; this.x = x; this.s = s; }
  private at(p: V3) { return v3(this.x + this.s * p.z, p.y, -this.s * p.x); }
  override quad(a: V3, b: V3, c: V3, d: V3, out?: V3) { this.to.material = this.material; this.to.quad(this.at(a), this.at(b), this.at(c), this.at(d), out && v3(this.s * out.z, out.y, -this.s * out.x)); }
}

function level(kit: MeshKit, [x0, z0, x1, z1]: Rect, y: number) { kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), UP); }
function upright(kit: MeshKit, box: Rect, side: string, y0: number, y1: number, proud = 0) {
  if (y1 <= y0) return; const [a, b, c, d] = edgeOf(box, side), o = SIDES[side], p = (x: number, z: number, y: number) => v3(x + o.x * proud, y, z + o.z * proud);
  kit.quad(p(a, b, y0), p(c, d, y0), p(c, d, y1), p(a, b, y1), o);
}

/** A wall along its line, the top as high as given at each point, with a coping of stone. */
function coped(kit: MeshKit, { line, foot, thick, stone }: Coped, detail: Detail) {
  const face = stone ? 'stoneOld' : WALL;
  const t = thick / 2, over = detail === 2 ? 0 : 0.05, cap = detail === 2 ? 0 : 0.1, last = line.length - 1;
  for (let i = 0; i < last; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = v3((b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l), p = (q: Coped['line'][number], w: number, y: number) => v3(q[0] + n.x * w, y - FLOOR, q[1] + n.z * w);
    for (const s of [-1, 1]) {
      const out = n.clone().multiplyScalar(s);
      kit.material = face; kit.quad(p(a, s * t, foot), p(b, s * t, foot), p(b, s * t, b[2] - cap), p(a, s * t, a[2] - cap), out);
      if (cap) { kit.material = STONE; const w = s * (t + over); kit.quad(p(a, w, a[2] - cap), p(b, w, b[2] - cap), p(b, w, b[2]), p(a, w, a[2]), out); kit.quad(p(a, s * t, a[2] - cap), p(b, s * t, b[2] - cap), p(b, w, b[2] - cap), p(a, w, a[2] - cap), v3(0, -1, 0)); }
    }
    kit.material = STONE; kit.quad(p(a, -t - over, a[2]), p(b, -t - over, b[2]), p(b, t + over, b[2]), p(a, t + over, a[2]), UP);
    for (const [q, s] of [[a, -1], [b, 1]] as const) if (i === (s < 0 ? 0 : last - 1)) {
      const out = v3((b[0] - a[0]) / l * s, 0, (b[1] - a[1]) / l * s); kit.material = face; kit.quad(p(q, -t, foot), p(q, t, foot), p(q, t, q[2] - cap), p(q, -t, q[2] - cap), out);
      if (cap) { kit.material = STONE; kit.quad(p(q, -t - over, q[2] - cap), p(q, t + over, q[2] - cap), p(q, t + over, q[2]), p(q, -t - over, q[2]), out); }
    }
  }
}

/** Iron bars on the edge of a stair: two rails and an upright to every other step. */
function rail(kit: MeshKit, a: V3, b: V3, detail: Detail) {
  if (detail === 2) return; kit.material = 'iron';
  const up = (p: V3, y: number) => v3(p.x, p.y + y, p.z), long = a.distanceTo(b), n = Math.max(1, Math.round(long / 0.52)), across = v3(b.z - a.z, 0, a.x - b.x).normalize();
  kit.beam(up(a, 0.92), up(b, 0.92), 0.05, 0.03, UP); if (detail) return;
  kit.beam(up(a, 0.14), up(b, 0.14), 0.03, 0.02, UP);
  for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n); kit.beam(up(p, -0.1), up(p, 0.92), i % 4 ? 0.022 : 0.036, i % 4 ? 0.022 : 0.036, across); if (i % 4 === 0) kit.box(p.x, p.z, p.y + 0.92, p.y + 0.99, 0.03, 0.03); }
}

/** A street lamp of cast iron with a six-sided lantern. */
function lamp(kit: MeshKit, x: number, y: number, z: number, detail: Detail) {
  if (detail === 2) return; const n = detail ? 4 : 8;
  kit.material = 'iron'; turned(kit, x, z, detail ? [[0.09, y - 0.1], [0.035, y + 2.75]] : [[0.13, y - 0.1], [0.13, y + 0.12], [0.09, y + 0.2], [0.075, y + 0.75], [0.095, y + 0.8], [0.05, y + 0.9], [0.036, y + 2.3], [0.06, y + 2.35], [0.03, y + 2.42], [0.03, y + 2.62], [0.09, y + 2.75]], n);
  kit.material = 'limeSmoke'; turned(kit, x, z, [[0.1, y + 2.75], [0.19, y + 3.2]], detail ? 4 : 6);
  kit.material = 'iron'; turned(kit, x, z, detail ? [[0.24, y + 3.2], [0, y + 3.5]] : [[0.19, y + 3.19], [0.25, y + 3.2], [0.24, y + 3.25], [0.1, y + 3.4], [0.07, y + 3.5], [0, y + 3.56]], detail ? 4 : 6);
  if (!detail) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, [c, s] = [Math.cos(a), Math.sin(a)]; kit.beam(v3(x + c * 0.1, y + 2.75, z + s * 0.1), v3(x + c * 0.19, y + 3.2, z + s * 0.19), 0.016, 0.016, v3(c, 0, s)); }
}

/** One number of its own for each plant, always the same. */
const chance = (i: number, k: number) => { const t = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return t - Math.floor(t); };
/** A plant of long pointed leaves from one root; seen from both sides. */
function rosette(kit: MeshKit, x: number, y: number, z: number, r: number, high: number, leaves: number, wide: number, seed: number) {
  for (let i = 0; i < leaves; i++) {
    const a = (i + chance(seed, i) * 0.6) / leaves * Math.PI * 2, [c, s] = [Math.cos(a), Math.sin(a)], far = r * (0.75 + 0.4 * chance(seed, i + 9)), up = high * (0.7 + 0.5 * chance(seed, i + 19));
    const mid = (w: number) => v3(x + c * far * 0.45 - s * w, y + up * 0.8, z + s * far * 0.45 + c * w), root = v3(x, y - 0.08, z), tip = v3(x + c * far, y + up, z + s * far);
    for (const o of [1, -1]) { const n = v3(-c * o, 0.8 * o, -s * o); kit.tri(root, mid(-wide), mid(wide), n); kit.tri(mid(-wide), tip, mid(wide), n); }
  }
}

export const montarroioSteps: Builder = (kit, _it, ground, detail) => {
  const near = detail === 0, rel = (y: number) => y - FLOOR, low = rel(23.6);
  // landings, the terrace, the court
  for (const { box, y, open, rail: rails } of PLATES) {
    const h = rel(y), court = y === FLOOR; kit.material = court ? 'setts' : 'paving'; level(kit, box, h);
    for (const s of open) {
      kit.material = WALL; upright(kit, box, s, low, h - 0.1); kit.material = STONE; upright(kit, box, s, h - 0.1, h, detail === 2 ? 0 : 0.03);
      if (rails.includes(s)) { const [a, b, c, d] = edgeOf(box, s), o = SIDES[s]; rail(kit, v3(a - o.x * 0.08, h, b - o.z * 0.08), v3(c - o.x * 0.08, h, d - o.z * 0.08), detail); }
    }
  }
  // the flights: from a little farther off two steps are drawn as one, from afar a slope
  for (const f of FLIGHTS) {
    const all = treadsOf(f), x = f.along === 'x', [s0, s1] = f.side, p = (t: number, s: number, y: number) => (x ? v3(t, rel(y), s) : v3(s, rel(y), t)), step = detail ? 2 : 1;
    if (detail === 2) {
      kit.material = STONE; kit.quad(p(f.a, s0, f.from), p(f.b, s0, f.to), p(f.b, s1, f.to), p(f.a, s1, f.from), UP);
      kit.material = WALL; for (const s of f.open) { const e = s === 's' || s === 'e' ? s1 : s0; kit.quad(p(f.a, e, 23.6), p(f.b, e, 23.6), p(f.b, e, f.to), p(f.a, e, f.from), SIDES[s]); }
      continue;
    }
    for (let i = 0; i < all.length; i += step) {
      const t = all[i], u = all[Math.min(all.length - 1, i + step - 1)], box: Rect = [Math.min(t.box[0], u.box[0]), Math.min(t.box[1], u.box[1]), Math.max(t.box[2], u.box[2]), Math.max(t.box[3], u.box[3])];
      const y = rel((t.y + u.y) / 2), rise = Math.abs(f.to - f.from) / f.n * step;
      kit.material = STONE; level(kit, box, y); upright(kit, box, t.down, y - rise * 1.3, y);
      for (const s of f.open) { kit.material = WALL; upright(kit, box, s, low, y - 0.1); kit.material = STONE; upright(kit, box, s, y - 0.1, y, 0.03); if (near) { const [a, b, c, d] = edgeOf(box, s), o = SIDES[s]; kit.quad(v3(a, y, b), v3(c, y, d), v3(c + o.x * 0.03, y, d + o.z * 0.03), v3(a + o.x * 0.03, y, b + o.z * 0.03), UP); } }
    }
    // the last riser, from the landing it leads to or from
    { const down = f.to < f.from, end = down ? f.b : f.a, y = Math.min(f.from, f.to), rise = Math.abs(f.to - f.from) / f.n, o = SIDES[all[0].down]; kit.material = STONE; kit.quad(p(end, s0, y - 0.05), p(end, s1, y - 0.05), p(end, s1, y + rise), p(end, s0, y + rise), o); }
    for (const s of f.rail) { const e = s === 's' || s === 'e' ? s1 - 0.08 : s0 + 0.08; rail(kit, p(f.a, e, f.from), p(f.b, e, f.to), detail); }
  }
  for (const [i, t] of BROAD.entries()) {
    if (detail === 2 && i % 5 !== 4 || detail === 1 && i < 10 && i % 2 === 0) continue;
    const y = rel(t.y), rise = t.rise * (detail === 2 ? 5 : detail && i < 10 ? 2 : 1); kit.material = STONE; level(kit, t.box, y); for (const s of t.open) upright(kit, t.box, s, y - rise * 1.3, y);
  }
  // the pavement before the walls, as the laser has it: the drawn land stood over the lower steps. It runs on under the edge of the land, so that no gap shows from above
  { const xs = detail === 2 ? KERB_AT.filter((_, i) => i % 3 === 0) : KERB_AT, p = (x: number, z: number) => v3(x, rel(pavement(x, z)), z);
    for (let i = 1; i < xs.length; i++) { const [a, b] = [xs[i - 1], xs[i]]; kit.material = 'setts'; kit.quad(p(a, FRONT), p(b, FRONT), p(b, KERB), p(a, KERB), UP); } }
  // from there to the street and along the long range: by the laser at the wall, at the street as high as the street lies on the drawn land
  for (const [rows, at] of [[YARD, (x: number, z: number) => [x, z] as const], [RANGE, localOf]] as const) {
    const pace = [2, 4, 12][detail], from = rows[0][0], n = Math.max(1, Math.round((rows.at(-1)![0] - from) / pace)); kit.material = 'setts';
    const line = Array.from({ length: n + 1 }, (_, i) => { const r = rowAt(rows, from + (rows.at(-1)![0] - from) * i / n), open = rows === RANGE && !i;
      return [0, 0.5, 1].map((t) => { const [x, z] = at(r[0], r[1] + (r[2] - r[1]) * t); return v3(x, open || t === 1 ? ground(x, z) + 0.14 * t : rel(r[3 + t * 2]), z); }); });
    for (let i = 1; i <= n; i++) for (const k of [0, 1]) kit.quad(line[i - 1][k], line[i][k], line[i][k + 1], line[i - 1][k + 1], UP);
  }
  for (const w of WALLS) coped(kit, w, detail);
  // the court: a plinth of stone and a band of tiles round it, piers of ashlar where its sides end, benches by the tiles
  for (const s of [-1, 1]) {
    const x = s < 0 ? COURT[0] : COURT[1], end = FRONT - PIER, [x0, x1] = s < 0 ? [x, -NICHE] : [NICHE, x], out = -s; if (detail === 2) continue;
    kit.material = STONE; kit.quad(v3(x0, 0, BACK + 0.05), v3(x1, 0, BACK + 0.05), v3(x1, TILES[0], BACK + 0.05), v3(x0, TILES[0], BACK + 0.05), SIDES.s); kit.quad(v3(x0, TILES[0], BACK), v3(x1, TILES[0], BACK), v3(x1, TILES[0], BACK + 0.05), v3(x0, TILES[0], BACK + 0.05), UP);
    const X = x + out * 0.05; kit.quad(v3(X, 0, BACK), v3(X, 0, end), v3(X, TILES[0], end), v3(X, TILES[0], BACK), v3(out, 0, 0)); kit.quad(v3(x, TILES[0], BACK), v3(X, TILES[0], BACK), v3(X, TILES[0], end), v3(x, TILES[0], end), UP);
    kit.material = near ? 'blue' : 'azulejo'; const Z = BACK + 0.012, Y = x + out * 0.012;
    kit.quad(v3(x0, TILES[0], Z), v3(x1, TILES[0], Z), v3(x1, TILES[1], Z), v3(x0, TILES[1], Z), SIDES.s); kit.quad(v3(Y, TILES[0], BACK), v3(Y, TILES[0], end), v3(Y, TILES[1], end), v3(Y, TILES[1], BACK), v3(out, 0, 0));
    if (near) { azulejos(kit, [x0, TILES[0], x1, TILES[1]], BACK + 0.016, () => false); const aside = new Aside(kit, x, out), [a, b] = [-out * BACK, -out * end]; azulejos(aside, [Math.min(a, b), TILES[0], Math.max(a, b), TILES[1]], 0.016, () => false); }
    const top = rel(28.1) - 0.1, joints: [number, number][] = []; if (near) for (let y = 0.46; y < top - 0.2; y += 0.46) joints.push([0, y - 0.01], [-0.012, y], [0, y + 0.01]);
    kit.material = 'limeTan'; swept(kit, rect(Math.min(x - s * 0.06, x + s * 0.5), end, Math.max(x - s * 0.06, x + s * 0.5), FRONT + 0.06), [[0, low], ...joints, [0, top]], true);
    kit.material = STONE; const m = s * 6.3, z = BACK + 0.38; kit.box(m, z, 0.37, 0.47, 0.95, 0.22); for (const t of [-0.6, 0.6]) kit.box(m + t, z, 0, 0.37, 0.11, 0.17);
  }
  // the bed of the court behind its low wall
  { const [x0, z0, x1, z1] = BED.box, soil = rel(BED.soil), rim = rel(BED.rim), t = 0.18; kit.material = detail === 2 ? 'hedge' : 'bedEarth'; level(kit, [x0, z0, x1, z1], detail === 2 ? soil + 0.3 : soil);
    for (const s of 'nswe') { kit.material = WALL; upright(kit, BED.box, s, s === 'n' ? 0 : low + 0.6, rim - 0.08); if (detail === 2) continue; kit.material = STONE; upright(kit, BED.box, s, rim - 0.08, rim, 0.03); }
    if (detail < 2) { kit.material = STONE; for (const r of [[x0, z0, x1, z0 + t], [x0, z1 - t, x1, z1], [x0, z0 + t, x0 + t, z1 - t], [x1 - t, z0 + t, x1, z1 - t]] as Rect[]) level(kit, r, rim); }
    // agapanthus: thick tufts of narrow leaves, blue heads on thin stalks over them
    const [nx, nz] = near ? [13, 4] : [6, 2]; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const k = i * 7 + j, x = x0 + 0.45 + (x1 - x0 - 0.9) * (i + 0.3 + 0.4 * chance(k, 1)) / nx, z = z0 + 0.4 + (z1 - z0 - 0.8) * (j + 0.3 + 0.4 * chance(k, 2)) / nz; if (detail === 2) continue;
      kit.material = 'leaf'; if (!near) { turned(kit, x, z, [[0.45, soil], [0.6, soil + 0.3], [0, soil + 0.62]], 5, k); continue; }
      rosette(kit, x, soil, z, 0.5, 0.5, 14, 0.028, k);
      for (let q = 0; q < 2; q++) if (chance(k, 30 + q) < 0.6) { const u = x + (chance(k, 40 + q) - 0.5) * 0.5, w = z + (chance(k, 50 + q) - 0.5) * 0.5, h = soil + 0.72 + 0.25 * chance(k, 60 + q); kit.material = 'leaf'; kit.beam(v3(x, soil, z), v3(u, h, w), 0.012, 0.012, SIDES.s); kit.material = 'limeLilac'; turned(kit, u, w, [[0, h - 0.05], [0.1, h], [0.095, h + 0.06], [0, h + 0.12]], 6, k); }
    } }
  // the planted slopes behind the walls
  SLOPES.forEach((s, n) => {
    for (let i = 1; i < s.rows.length; i++) { const [a, b] = [s.rows[i - 1], s.rows[i]], cols = detail === 2 ? 1 : 3, p = (t: number, z: number) => { const x = s.from(z) + (s.to(z) - s.from(z)) * t; return v3(x, rel(s.y(x, z)) + (detail === 2 ? 0.3 : 0), z); };
      kit.material = 'hedge'; for (let c = 0; c < cols; c++) kit.quad(p(c / cols, a), p((c + 1) / cols, a), p((c + 1) / cols, b), p(c / cols, b), UP); }
    if (detail === 2) return;
    const a = s.rows[0] + 0.5, b = s.rows.at(-1)! - 0.55, pace = near ? 0.85 : 1.9; let k = n * 1000;
    for (let z = b; z > a; z -= pace) for (let x = s.from(z) + 0.9; x < s.to(z) - 0.5; x += pace) { k++; const u = x + (chance(k, 1) - 0.5) * 0.4, w = z + (chance(k, 2) - 0.5) * 0.35, y = rel(s.y(u, w)); kit.material = chance(k, 3) < 0.7 ? 'hedge' : 'leaf'; if (near) rosette(kit, u, y, w, 0.72, 0.95, 10, 0.085, k); else turned(kit, u, w, [[0.95, y - 0.1], [0.9, y + 0.5], [0, y + 1]], 5, k); }
  });
  for (const s of [-1, 1]) { const x = s < 0 ? COURT[0] - 0.3 : COURT[1] + 0.3; lamp(kit, x, rel(28.1), FRONT - 0.3, detail); lamp(kit, s < 0 ? -9.75 : 10.75, rel(29.35), BACK - 0.95, detail); }
};
export const MONTARROIO_STEPS_KINDS: Record<string, Builder> = { montarroioSteps };
