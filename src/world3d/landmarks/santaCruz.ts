import { basin, courtRoof, courtSides, latin, mould, paving, range, robed, tabernacle } from './coimbraParts.ts';
import { ARCH, balustrade, buttress, crocket, finial, lace, pinnacle, portal, ribbon, sided, spirelet, steepRoof, tracery, windowWall, type Light } from './gothic.ts';
import { MeshKit, v3 } from './meshKit.ts';
import { archCurve, boxFaces, facade, rect, swept, turned, type Detail, type Facade, type Opening, type Profile } from './parts.ts';
import { CLOISTER_RANGES, CRUZ, groundAt } from './santaCruzPlan.ts';
import { ledge } from './wingParts.ts';

// Santa Cruz in Coimbra (sizes: santaCruzPlan): ochre Ançã limestone in front, plastered ranges under red tiles behind.

export const SANTA_CRUZ_PALETTE: Record<string, string> = {
  stone: '#b5a589',
  trim: '#c6b799',
  shade: '#968769',
  plaster: '#d6cebc',
  tile: '#a96a4d',
  glass: '#46525a',
  dark: '#4a4238',
  door: '#6b4c35',
  paving: '#b9b09c',
  water: '#7fa3a6',
};

const UP = v3(0, 1, 0);
type P2 = [number, number];
/** `n` shares from 0 to 1. */
const steps = (n: number) => Array.from({ length: n }, (_, i) => i / (n - 1));
const mirror = (line: P2[], s: number): P2[] => line.map(([u, y]) => [u * s, y]);

/** An opening's arch drawn in, step by step, down to its glass and tracery. */
function splay(f: Facade, o: Light, orders: number, step: number, inset: number, detail: Detail) {
  const { kit, at } = f, n = ARCH[detail], keep = kit.material;
  if (detail === 2) { kit.material = 'glass'; f.fill(o, 0.05, 2); kit.material = keep; return; }
  const line = (k: number): P2[] => { const h = o.half - k * inset, r = o.rise - k * inset; return [[o.u - h, o.y0], ...archCurve(h, r, n).map(([u, y]): P2 => [o.u + u, o.spring + y]), [o.u + h, o.y0]]; };
  for (let k = 0; k < orders; k++) {
    const a = line(k), b = line(k + 1);
    kit.material = k % 2 ? 'trim' : 'shade';
    for (let i = 0; i < a.length - 1; i++) {
      const [p, q] = [a[i], a[i + 1]];
      kit.quad(at(...p, -k * step), at(...q, -k * step), at(...q, -(k + 1) * step), at(...p, -(k + 1) * step), at(o.u, (o.y0 + o.spring) / 2, 0).sub(at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0)));
    }
    kit.material = 'trim';
    ribbon(f, b, a, -(k + 1) * step);
  }
  kit.quad(at(o.u - o.half, o.y0, 0), at(o.u + o.half, o.y0, 0), at(o.u + o.half, o.y0 + 0.25, -orders * step), at(o.u - o.half, o.y0 + 0.25, -orders * step), UP);
  const q: Light = { ...o, half: o.half - orders * inset, rise: o.rise - orders * inset }, d = -orders * step - 0.02;
  kit.material = 'glass'; f.fill(q, d, n);
  kit.material = 'trim'; tracery(f, q, d + 0.1, detail);
  kit.material = keep;
}

/** The west front; `old`: the double door of the 1520s, with a post between its leaves. */
export function churchFront(kit: MeshKit, detail: Detail, old: boolean) {
  const { front: F, floor } = CRUZ, T = F.tower, M = F.middle, near = detail === 0, at = (z: number) => facade(kit, F.x, z, 0, 1);
  kit.lift = floor;
  // the two towers: square below, eight-sided above, a crocketed cone with a cross
  const mz = (F.z + F.back) / 2, w = (F.half - T.inner) / 2, h = (F.z - F.back) / 2;
  for (const s of [-1, 1]) {
    const cx = F.x + s * (T.inner + w), S = T.shoulder;
    const band = (y: number): Profile => [[0, y - 0.15], [0.17, y], [0.17, y + 0.22], [0, y + 0.4]];
    kit.material = 'stone';
    swept(kit, rect(cx - w, mz - h, cx + w, mz + h), detail === 2 ? [[0, -3], [0, S]]
      : [[0.24, -3], [0.24, 0.7], [0, 1], ...(near ? T.bands.flatMap(band) : []), [0, S - 0.3], [0.2, S - 0.12], [0.2, S]]);
    const oct = sided(cx, mz, w - 0.12, 8);
    swept(kit, oct, detail === 2 ? [[0, S], [0, T.top]] : [[0, S], [0, T.top - 0.7], [0.32, T.top - 0.3], [0.32, T.top]]);
    if (detail < 2) {
      kit.material = 'trim';
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        // the square's corners sloped back to the eight sides
        const c = v3(cx + a * w, S, mz + b * h), p = v3(cx + a * w * 0.42, S, mz + b * h), q = v3(cx + a * w, S, mz + b * h * 0.42), t = v3(cx + a * (w - 0.12) * 0.72, S + 1.7, mz + b * (w - 0.12) * 0.72);
        kit.tri(c, p, t, v3(0, 0.4, b)); kit.tri(c, q, t, v3(a, 0.4, 0));
      }
      if (near) {
        swept(kit, sided(cx, mz, w - 0.12, 8), [[0, S + 2.3], [0.1, S + 2.38], [0.1, S + 2.55], [0, S + 2.65]], false);
        for (const [x, z] of sided(cx, mz, w - 0.02, 8)) finial(kit, x, z, T.top, 1.15, detail);
      }
      kit.material = 'stone';
    }
    spirelet(kit, cx, mz, w * 0.98, 8, T.top, T.tip - 0.9, detail, 5, Math.PI / 8, 0.42);
    if (detail < 2) { kit.material = 'trim'; if (near) turned(kit, cx, mz, [[0.12, T.tip - 1.7], [0.3, T.tip - 1.35], [0.12, T.tip - 1.05]], 6); latin(kit, cx, mz, T.tip - 1.1, 1.1, detail); }
  }
  // the wall between them, drawn in, with an openwork crest
  kit.material = 'stone';
  const back = at(F.recess.z), top = F.recess.top;
  for (const s of [-1, 1]) back.panel(Math.min(s * M.half, s * T.inner), Math.max(s * M.half, s * T.inner), -3, top, 0);
  facade(kit, F.x, F.back, 0, -1).panel(-T.inner, T.inner, 10, top, 0);
  kit.quad(v3(F.x - T.inner, top, F.back), v3(F.x + T.inner, top, F.back), v3(F.x + T.inner, top, F.recess.z), v3(F.x - T.inner, top, F.recess.z), UP);
  if (detail < 2) for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-T.inner, -M.half] : [M.half, T.inner];
    kit.material = 'trim'; ledge(back, a, b, top - 0.35, top, 0.2, detail, false);
    lace(kit, back.at(a, top, -0.15), back.at(b, top, -0.15), 1.05, detail, 0.75);
  }
  // the middle: the door below, the choir window above, a parapet with the great cross
  const f = at(M.z), n = ARCH[detail], split = 8.6;
  const D: Opening = { u: 0, half: F.door.half, y0: 0, spring: F.door.spring, rise: F.door.rise }, W: Light = { u: 0, half: F.window.half, y0: F.window.y0, spring: F.window.spring, rise: F.window.rise, lights: 2 };
  kit.material = 'stone';
  f.wall(-M.half, M.half, -3, split, [D], n);
  f.wall(-M.half, M.half, split, M.top, [W], n);
  const cap = boxFaces(kit, F.x - M.half, F.back + 0.3, F.x + M.half, M.z);
  cap.slice(1).forEach(({ f: g, half }, i) => g.panel(-half, half, i === 1 ? top - 1 : -3, M.top, 0));
  kit.quad(v3(F.x - M.half, M.top, F.back + 0.3), v3(F.x + M.half, M.top, F.back + 0.3), v3(F.x + M.half, M.top, M.z), v3(F.x - M.half, M.top, M.z), UP);
  portal(f, D, detail, { orders: 3, step: 0.45, inset: 0.38, door: F.door.head, post: old, relief: 1 });
  splay(f, W, 3, 0.3, 0.27, detail);
  for (const { f: g, half } of cap) {
    kit.material = 'trim';
    ledge(g, -half - 0.2, half + 0.2, M.top - 0.5, M.top, 0.22, detail, false);
    kit.material = 'stone';
    balustrade(g, -half, half, M.top, F.middle.rail - M.top, 0.1, detail, 0.8);
  }
  kit.material = 'trim';
  if (detail < 2) for (const s of [-1, 1]) for (const [u, d] of [[M.half - 0.2, -0.2], [M.half - 1, -0.25]]) {
    const p = f.at(s * u, 0, d);
    pinnacle(kit, p.x, p.z, M.rail - 0.1, 0.17, 2.3, detail, { plain: true, stem: 0.62 });
  }
  const c = f.at(0, 0, -0.9);
  swept(kit, rect(c.x - 0.5, c.z - 0.5, c.x + 0.5, c.z + 0.5), [[0.12, M.top], [0.12, M.rail + 0.4], [-0.1, M.rail + 0.9]]);
  latin(kit, c.x, c.z, M.rail + 0.7, M.cross - M.rail - 0.7, detail);

  // the carved field round the door and the window
  const slab = 0.12, foot = 13.1, inner = 2.5, outer = 4.7;
  const swoop: P2[] = steps([9, 5, 3][detail]).map((t) => { const a = t * Math.PI / 2; return [outer - (outer - inner) * Math.sin(a), 16.9 - (16.9 - foot) * Math.cos(a)]; });
  for (const s of [-1, 1]) {
    const U = (a: number, b: number): [number, number] => s > 0 ? [a, b] : [-b, -a], line = mirror(swoop, s);
    kit.material = 'stone';
    f.block(...U(2.9, outer), -2, foot, -0.6, slab);
    mould(f, line.map(([u]): P2 => [u, foot]), line, slab, detail, -0.6);
    kit.material = 'trim';
    if (detail < 2) {
      mould(f, line.map(([u, y]): P2 => [u, y - 0.3]), line.map(([u, y]): P2 => [u + s * 0.1, y + 0.08]), 0.34, detail);
      if (near) for (let i = 1; i < line.length - 1; i += 2) crocket(kit, f.at(...line[i], 0.25), f.at(s, 0, 0).sub(f.at(0, 0, 0)), 0.42);
      // colonnettes beside the window, on brackets
      const p = f.at(s * 2.5, 0, 0.28);
      turned(kit, p.x, p.z, near ? [[0.05, 8.5], [0.34, 9.1], [0.34, 9.3], [0.2, 9.5], [0.2, 15.2]] : [[0.2, 8.8], [0.2, 15.2]], near ? 6 : 4);
      pinnacle(kit, p.x, p.z, 15.2, 0.24, 2.6, detail, { buds: 2 });
    }
    // two storeys of saints in sunk niches
    for (const y of [3.6, 8.1]) {
      if (detail === 2) { kit.material = 'shade'; f.panel(...U(3.2, 4.2), y - 0.6, y + 2.6, slab + 0.05); continue; }
      kit.material = 'shade';
      f.fill({ u: s * 3.72, half: 0.6, y0: y - 0.2, spring: y + 2.1, rise: 0.9 }, slab + 0.05, near ? 6 : 2);
      tabernacle(f, s * 3.72, y, 1.75, slab + 0.42, detail);
    }
    if (near) { kit.material = 'trim'; ledge(f, ...U(3, outer), 6.9, 7.15, slab + 0.2, detail); ledge(f, ...U(3, outer), 1.6, 1.85, slab + 0.2, detail); tabernacle(f, s * 3.72, 12, 1.15, slab + 0.4, detail, 0.8); }
    // the free piers with a saint on each storey, ending in a pinnacle
    const px = F.x + s * F.pier.u, r = F.pier.r, front = facade(kit, px, F.pier.z + r, 0, 1);
    kit.material = 'stone';
    swept(kit, rect(px - r, F.pier.z - r, px + r, F.pier.z + r), detail === 2 ? [[0, -2], [0, 11.6]] : near
      ? [[0.18, -2], [0.18, 0.9], [0, 1.15], [0, 5.9], [0.16, 6.05], [0.16, 6.25], [-0.04, 6.4], [-0.04, 10.9], [0.12, 11.05], [0.12, 11.3], [-0.08, 11.6]]
      : [[0.18, -2], [0.18, 0.9], [0, 1.1], [0, 11.6]]);
    kit.material = 'trim';
    pinnacle(kit, px, F.pier.z, 11.6, r * 0.72, F.pier.top - 11.6, detail, { buds: 3, stem: 0.45 });
    for (const y of [2.9, 7.7]) {
      if (near) { kit.material = 'shade'; front.fill({ u: 0, half: 0.4, y0: y - 0.1, spring: y + 1.9, rise: 0.5 }, 0.05, 4); }
      tabernacle(front, 0, y, 1.6, 0.34, detail, 0.7);
      if (near) for (const [q, a, b] of [[facade(kit, px + s * r, F.pier.z, s, 0), 0, y]] as const) tabernacle(q, a, b + 0.3, 1.4, 0.28, detail, 0.6);
    }
    kit.material = 'trim';
    if (near) for (const [a, b] of [[-0.72, 0], [0.72, 0]]) { const p = v3(px + a, 0, F.pier.z + b); spirelet(kit, p.x, p.z, 0.2, 4, 11.5, 13.4, 0, 0); }
  }
  if (detail < 2) {
    // an ogee over the window, crocketed, with a finial
    const out: P2[] = [[2.32, 14.7], [2.2, 15.55], [1.8, 16.25], [1.2, 16.85], [0.62, 17.4], [0.26, 18.05], [0, 18.9]], within: P2[] = [[1.98, 14.7], [1.87, 15.35], [1.52, 15.95], [0.98, 16.42], [0.44, 16.72], [0.14, 17.05], [0, 17.4]];
    kit.material = 'trim';
    for (const s of [-1, 1]) {
      mould(f, mirror(within, s), mirror(out, s), 0.36, detail);
      if (near) for (const i of [2, 3, 4]) crocket(kit, f.at(s * out[i][0], out[i][1], 0.2), f.at(s, 0, 0).sub(f.at(0, 0, 0)), 0.45);
    }
    const p = f.at(0, 0, 0.18);
    finial(kit, p.x, p.z, 18.7, 1.1, detail);
    // three saints in a row between the door and the window
    kit.material = 'shade'; f.panel(-2.25, 2.25, 9.05, 11.5, 0.05);
    kit.material = 'trim';
    f.block(-2.4, 2.4, 8.7, 9.1, 0, 0.7); f.block(-2.4, 2.4, 11.45, 11.85, 0, 0.6);
    for (const u of [-1.45, 0, 1.45]) { const q = f.at(u, 0, 0.36); robed(kit, q.x, q.z, 9.1, u ? 1.95 : 2.1, detail); }
    if (near) for (const u of [-2.15, -0.73, 0.73, 2.15]) { const q = f.at(u, 0, 0.4); turned(kit, q.x, q.z, [[0.1, 9.1], [0.1, 11.45]], 5); }
    f.surround(D, 0.34, 0.3, n, false);
    if (near) {
      // the carving over the door's arch: a shield between two kneeling figures
      const q = f.at(0, 0, 0.3);
      turned(kit, q.x, q.z, [[0, 7.5], [0.42, 7.85], [0.5, 8.35], [0.3, 8.7]], 6);
      for (const u of [-1.5, 1.5]) { const g = f.at(u, 0, 0.36); robed(kit, g.x, g.z, 7.15, 1.35, detail); }
    }
  }
  kit.material = 'stone';
}

/** The arch of about 1800 set free before the door. */
function laterArch(kit: MeshKit, detail: Detail) {
  const { arch: A, front: F, floor } = CRUZ, near = detail === 0, n = [10, 6, 3][detail], f = facade(kit, F.x, A.z1, 0, 1), b = facade(kit, F.x, A.z0, 0, -1), deep = A.z1 - A.z0;
  const o: Opening = { u: 0, half: A.open, y0: -2, spring: A.spring, rise: A.open };
  kit.lift = floor;
  kit.material = 'stone';
  f.wall(-A.half, A.half, -2, A.top, [o], n, { depth: deep, reveal: 'shade' });
  b.wall(-A.half, A.half, -2, A.top, [o], n);
  for (const s of [-1, 1]) facade(kit, F.x + s * A.half, (A.z0 + A.z1) / 2, s, 0).panel(-deep / 2, deep / 2, -2, A.top, 0);
  kit.material = 'trim';
  swept(kit, rect(F.x - A.half, A.z0, F.x + A.half, A.z1), detail === 2 ? [[0.2, A.top - 0.4], [0.2, A.top]] : [[0, A.top - 0.75], [0.12, A.top - 0.65], [0.12, A.top - 0.35], [0.38, A.top - 0.1], [0.38, A.top + 0.12]]);
  if (detail === 2) return;
  f.surround({ ...o, y0: 0 }, 0.34, 0.1, n);
  for (const s of [-1, 1]) {
    f.block(s * 2.7 - 0.36, s * 2.7 + 0.36, -2, A.top - 0.7, 0, 0.24);
    if (near) { f.block(s * 2.7 - 0.5, s * 2.7 + 0.5, -2, 1, 0, 0.4); f.block(s * 2.7 - 0.46, s * 2.7 + 0.46, A.top - 1.15, A.top - 0.75, 0, 0.34); }
    // a broken pediment: two rolls curling up towards the shield
    const roll: P2[] = steps(near ? 7 : 4).map((t): P2 => [3.5 - 2.35 * t, A.top + 0.1 + 1.55 * Math.sin(t * Math.PI * 0.55)]);
    mould(f, mirror(roll, s), mirror(roll.map(([u, y]): P2 => [u + 0.12, y + 0.42]), s), 0.3, detail, -0.7);
    mould(facade(kit, F.x, A.z1 - 0.7, 0, -1), mirror(roll, -s), mirror(roll.map(([u, y]): P2 => [u + 0.12, y + 0.42]), -s), 0, 2);
    const p = f.at(s * 1.75, 0, -0.1);
    robed(kit, p.x, p.z, A.top + 0.9, 1.5, detail);
  }
  const p = f.at(0, 0, -0.25);
  kit.material = 'trim';
  turned(kit, p.x, p.z, [[0.5, A.top + 0.1], [0.55, A.top + 0.6], [0.72, A.top + 0.8], [0.8, A.top + 1.5], [0.55, A.top + 1.75], [0.3, A.top + 1.9], [0.42, A.top + 2.15], [0, A.peak]], near ? 8 : 5, Math.PI / 8);
}

/** A round window of lobes high in a wall. */
function foil(f: Facade, u: number, y: number, r: number, detail: Detail) {
  const { kit, at } = f, n = [12, 8, 6][detail], ring = (q: number, d: number, k = n) => Array.from({ length: k }, (_, i) => { const a = i / k * Math.PI * 2 + Math.PI / 2; return at(u + Math.cos(a) * q, y + Math.sin(a) * q, d); });
  if (detail < 2) { kit.material = 'trim'; kit.fan(ring(r * 1.32, 0.05), f.out); }
  kit.material = 'glass'; kit.fan(ring(r, 0.1), f.out);
  if (detail > 0) return;
  kit.material = 'trim';
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), p = (q: number, w: number) => at(u + c * q - s * w, y + s * q + c * w, 0.15); kit.tri(p(r * 1.02, -r * 0.2), p(r * 1.02, r * 0.2), p(r * 0.5, 0), f.out); }
  kit.fan(ring(r * 0.2, 0.15, 6), f.out);
}

/** The nave with its parapet of little crosses, the chancel and the sacristy with its bell gable; `shut`: windows of the north side (from the east) another house stands before. */
export function churchBody(kit: MeshKit, detail: Detail, shut: readonly number[] = []) {
  const { nave: N, chancel: H, sacristy: S, front: F, floor } = CRUZ, near = detail === 0;
  kit.lift = floor;
  for (const [i, { f, half }] of boxFaces(kit, N.x0, N.z0, N.x1, N.z1).entries()) {
    if (i === 0) continue;
    kit.material = 'stone';
    f.panel(-half, half, -3, N.wall, 0);
    if (i === 2) continue;
    if (detail < 2) { kit.material = 'trim'; ledge(f, -half, half, N.wall - 0.45, N.wall, 0.28, detail, false); if (near) ledge(f, -half, half, 10.4, 10.65, 0.14, detail, false); }
    kit.material = 'stone';
    balustrade(f, -half, half, N.wall, N.rail - N.wall, 0.12, detail, 1.15);
    for (let k = 0; k < 4; k++) if (i !== 3 || !shut.includes(k)) foil(f, -half + (k + 0.5) * half / 2, 13.9, 1.05, detail);
    kit.material = 'trim';
    if (detail < 2) for (let k = 0; k <= 8; k++) {
      const p = f.at(-half + 0.5 + k * (half - 0.5) / 4, 0, 0);
      if (near) swept(kit, rect(p.x - 0.2, p.z - 0.2, p.x + 0.2, p.z + 0.2), [[0, N.rail - 0.1], [0, N.rail + 0.35], [-0.1, N.rail + 0.5]]);
      latin(kit, p.x, p.z, N.rail + 0.3, 0.95, detail, Math.PI / 2);
    }
  }
  kit.material = 'tile';
  steepRoof(kit, N.x0 + 0.2, N.z0, N.x1 - 0.2, F.back, N.wall + 0.1, N.ridge, 'z');
  kit.material = 'stone';
  kit.tri(v3(N.x0 + 0.2, N.wall, N.z0), v3(N.x1 - 0.2, N.wall, N.z0), v3((N.x0 + N.x1) / 2, N.ridge, N.z0), v3(0, 0, -1));
  range(kit, { box: [H.x0, H.z0, H.x1, H.z1], lift: floor, eaves: H.eaves, ridge: H.ridge, along: 'z', ends: ['gable', 'open'], hide: 'f', dress: 'l', rows: [[8.2, 12.2, 0.8]], bay: 5.2 }, detail, { wall: 'stone', trim: 'trim', roof: 'tile' });
  range(kit, { box: [S.x0, S.z0, S.x1, S.z1], lift: floor, eaves: S.eaves, ridge: S.ridge, along: 'z', ends: ['gable', 'gable'], hide: 'l', dress: 'r', rows: [[8.6, 10.9, 0.75]], bay: 5.6 }, detail, { wall: 'stone', trim: 'trim', roof: 'tile' });
  // the sacristy's lunette window and the bell gable over it
  const mx = (S.x0 + S.x1) / 2, f = facade(kit, mx, S.z1, 0, 1), o: Light = { u: 0, half: 2.7, y0: 10.2, spring: 10.25, rise: 2.7 };
  kit.material = 'trim'; if (detail < 2) f.surround(o, 0.32, 0.16, 8, false);
  kit.material = 'glass'; f.fill(o, 0.06, [10, 6, 3][detail]);
  kit.material = 'trim';
  if (detail < 2) { for (const u of [-0.9, 0.9]) f.panel(u - 0.13, u + 0.13, o.y0, 12.6, 0.12); f.block(-3.1, 3.1, 9.85, 10.2, 0, 0.25); }
  if (detail === 2) { kit.box(mx, S.z1 - 0.3, S.ridge - 1, S.ridge + 2, 0.8, 0.3, [false, true]); return; }
  const g = facade(kit, mx, S.z1 + 0.05, 0, 1), y = S.ridge - 0.5, bell: Opening = { u: 0, half: 0.45, y0: y + 0.9, spring: y + 2, rise: 0.45 };
  g.wall(-0.95, 0.95, y - 0.4, y + 2.9, [bell], 6, { depth: 0.7, reveal: 'shade' });
  facade(kit, mx, S.z1 - 0.65, 0, -1).wall(-0.95, 0.95, y - 0.4, y + 2.9, [bell], 6);
  for (const s of [-1, 1]) facade(kit, mx + s * 0.95, S.z1 - 0.3, s, 0).panel(-0.35, 0.35, y - 0.4, y + 2.9, 0);
  swept(kit, rect(mx - 0.95, S.z1 - 0.65, mx + 0.95, S.z1 + 0.05), [[0.15, y + 2.9], [0.15, y + 3.1], [-0.3, y + 3.5]]);
  latin(kit, mx, S.z1 - 0.3, y + 3.4, 1.1, detail);
}

/** The Cloister of Silence, walks and garden; `outer`: the box of the walls behind its walks. */
export function silence(kit: MeshKit, detail: Detail, outer: readonly [number, number, number, number]) {
  const C = CRUZ.court, near = detail === 0, court = [C.x0, C.z0, C.x1, C.z1] as const;
  kit.lift = C.floor;
  for (const { f, half } of courtSides(kit, ...court)) {
    const w = half * 2 / C.bays, arches: Light[] = Array.from({ length: C.bays }, (_, i) => ({ u: -half + (i + 0.5) * w, half: w / 2 - 0.85, y0: 0.75, spring: 2.7, rise: 2.1, lights: 3 }));
    kit.material = 'stone';
    windowWall(f, -half, half, -2.5, C.lower, arches, near ? 0 : 2, { depth: 0.75, back: 'dark' });
    const small: Opening[] = Array.from({ length: C.bays * 2 }, (_, i) => ({ u: -half + (i + 0.5) * w / 2, half: w / 4 - 0.22, y0: C.lower + 1, spring: C.lower + 2.35, rise: 0.4 }));
    kit.material = 'plaster';
    if (detail === 2) { f.panel(-half, half, C.lower, C.upper, 0); kit.material = 'dark'; f.panel(-half + 0.5, half - 0.5, C.lower + 1.1, C.lower + 2.5, 0.05); continue; }
    if (near) f.wall(-half, half, C.lower, C.upper, small, 6, { depth: 0.6, reveal: 'trim', back: 'dark' });
    else { f.panel(-half, half, C.lower, C.upper, 0); kit.material = 'dark'; for (const o of small) f.fill(o, 0.05, 2); }
    kit.material = 'trim';
    ledge(f, -half, half, C.lower - 0.25, C.lower + 0.05, 0.22, detail, false); ledge(f, -half, half, C.upper - 0.25, C.upper, 0.35, detail, false);
    if (near) ledge(f, -half, half, C.lower + 0.85, C.lower + 1, 0.12, detail, false);
    for (let i = 1; i < C.bays; i++) {
      const u = -half + i * w;
      kit.material = 'stone';
      buttress(f, u, 0.36, [[0.95, 3.6], [0.55, 5.1]], detail, { y0: -2.5, blind: false });
      if (near) { const p = f.at(u, 0, 0.5); kit.material = 'trim'; latin(kit, p.x, p.z, 5.2, 1.5, detail, Math.atan2(f.out.x, f.out.z) + Math.PI / 2 * 0); }
    }
  }
  kit.material = 'tile';
  courtRoof(kit, court, outer, C.upper - 0.05, C.upper + 1.7, 0.5);
  const mx = (C.x0 + C.x1) / 2, mz = (C.z0 + C.z1) / 2;
  if (detail < 2) { kit.material = 'paving'; paving(kit, C.x0, C.z0, C.x1, C.z1, groundAt); }
  kit.lift = groundAt(mx, mz);
  basin(kit, mx, mz, 1.6, 1, detail);
}

const quad = (kit: MeshKit, detail: Detail) => {
  // the reliquary block behind the chancel and the low piece in its corner
  const { relics: R, lean: L, floor } = CRUZ, m = { wall: 'stone', trim: 'trim', roof: 'tile' };
  range(kit, { box: [R.x0, R.z0, R.x1, R.z1], lift: floor, eaves: R.eaves, ridge: R.ridge, along: 'x', ends: ['hip', 'hip'], dress: 'frbl', rows: [[11, 13.6, 0.8]], bay: 5 }, detail, m);
  range(kit, { box: [L.x0, L.z0, L.x1, L.z1], lift: floor, eaves: L.eaves, ridge: L.ridge, along: 'x', ends: ['open', 'hip'], hide: 'lf', dress: 'rb', rows: [[6.4, 8, 0.5]], bay: 4 }, detail);
};

export function buildSantaCruz(detail: Detail) {
  const kit = new MeshKit();
  churchFront(kit, detail, false);
  laterArch(kit, detail);
  churchBody(kit, detail);
  quad(kit, detail);
  silence(kit, detail, [-43, -51.2, -8.6, -18.3]);
  // the walks' own back walls where nothing stands against them
  kit.lift = CRUZ.court.floor; kit.material = 'plaster';
  facade(kit, -8.6, -34.3, 1, 0).panel(-16.9, 16.9, -3, CRUZ.court.upper + 1.7, 0);
  facade(kit, -25.8, -18.3, 0, 1).panel(-17.2, 17.2, -3, CRUZ.court.upper + 1.7, 0);
  for (const r of CLOISTER_RANGES) range(kit, r, detail);
  return kit.finish();
}
