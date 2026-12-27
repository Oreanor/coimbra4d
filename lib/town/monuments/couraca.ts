import { UP, DOWN, edge, facade, latin, ngon, rect, swept, turned, v3 } from './medievalKit.ts';
import { flat, flight, hole, hood, leanTo, pierced, string, tiled, under, type Box, type P2 } from './medievalParts.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';

// What stood along the way in from the bridge: the gate at the mouth of the Calçada, the pillory and the chapel of the Portagem, the
// Arco da Alegria, the little chapel in the old gate of Belcouce, and the college's bay on the foot of its tower. Their size and look are of the street's survey of about
// 1775 (Museu Nacional Machado de Castro, 2936 and its sister sheets) where it draws them; what it does not show is kept plain.

/** An urn on a small foot. */
const urn = (kit: MeshKit, x: number, y: number, z: number, h: number, detail: Detail) => { if (detail < 2) turned(kit, x, z, [[h * 0.16, y], [h * 0.16, y + h * 0.12], [h * 0.08, y + h * 0.2], [h * 0.2, y + h * 0.45], [h * 0.2, y + h * 0.58], [h * 0.07, y + h * 0.68], [h * 0.09, y + h * 0.82], [0, y + h]], detail === 0 ? 7 : 5); };

/**
 * The Franciscans' college stood with five sides on what was left of the tower of Belcouce (a photograph of about 1890): rough stone
 * below, a ledge, a plastered wall above with one tall window to the right and a small one to the left.
 * size: across, from the nose back into the house, up to the top of its roof.
 */
const estrelaBay: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, n = Math.min(d - 0.3, W * 0.95), eaves = h - 1.7, ledge = 1.5, foot = under(ground, [-W, -d, W, 0]), c: P2 = [0, -d / 2 - 1];
  const plan = (o: number): P2[] => [[-W - o, -d], [-W - o, -n + o * 0.4], [0, o * 1.4], [W + o, -n + o * 0.4], [W + o, -d]], low = plan(0.45), up = plan(0);
  for (let i = 0; i < 4; i++) {
    const a = edge(kit, low[i], low[i + 1], c), b = edge(kit, up[i], up[i + 1], c), wide = Math.hypot(up[i + 1][0] - up[i][0], up[i + 1][1] - up[i][1]) / 2;
    kit.material = 'rough'; a.f.panel(-a.half, a.half, foot, ledge, 0);
    kit.material = 'plaster';
    pierced(b.f, -wide, wide, ledge, eaves, i === 1 ? [[hole(0.3, 1.1, ledge + 1.2, ledge + 2.6, 0)]] : i === 2 ? [[hole(0.2, 1.3, ledge + 0.9, Math.min(eaves - 0.9, ledge + 5))]] : [], detail, { back: 'glass', trim: 'stone', w: 0.18 });
    string(b.f, -wide, wide, eaves - 0.22, detail, { m: 'stone', d: 0.18 });
  }
  if (detail < 2) { kit.material = 'stoneOld'; for (let i = 0; i < 4; i++) kit.quad(v3(low[i][0], ledge, low[i][1]), v3(low[i + 1][0], ledge, low[i + 1][1]), v3(up[i + 1][0], ledge + 0.12, up[i + 1][1]), v3(up[i][0], ledge + 0.12, up[i][1]), UP); }
  // a low roof running back into the college's own
  const e = plan(0.4), tip = v3(0, h, -n - 0.4), end = v3(0, h, -d);
  kit.material = 'tile';
  for (const [i, j] of [[1, 2], [2, 3]]) kit.tri(v3(e[i][0], eaves, e[i][1]), v3(e[j][0], eaves, e[j][1]), tip, v3(e[i][0] + e[j][0], 4, 4));
  for (const [i, s] of [[1, -1], [3, 1]]) kit.quad(v3(e[i][0], eaves, e[i][1]), v3(e[i][0], eaves, -d), end, tip, v3(s, 2, 0));
  if (detail < 2) { kit.material = 'timber'; for (let i = 0; i < 4; i++) kit.quad(v3(e[i][0], eaves, e[i][1]), v3(e[i + 1][0], eaves, e[i + 1][1]), v3(up[i + 1][0], eaves, up[i + 1][1]), v3(up[i][0], eaves, up[i][1]), DOWN); }
};

/** A passage under a house across a street: two piers, one low arch, a room over it with windows to both sides, a tiled roof. look.way: the opening, m. */
const archHouse: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, half = Number(it.look?.way ?? w * 0.54) / 2, eaves = h - 1.7, foot = under(ground, [-W, -d, W, 0]), spring = 2.7, rise = Math.min(half, 2), top = spring + rise, floor = top + 0.7;
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s), way = { u: 0, half, y0: foot, spring, rise };
    kit.material = 'rough';
    if (detail === 0) f.wall(-W, W, foot, floor, [way], 10, { depth: s > 0 ? d : 0.02, reveal: 'stoneDark' }); else { f.panel(-W, -half, foot, floor, 0); f.panel(half, W, foot, floor, 0); f.panel(-half, half, top - rise * 0.35, floor, 0); if (s > 0) for (const k of [-1, 1]) facade(kit, k * half, -d / 2, -k, 0).panel(-d / 2, d / 2, foot, top - rise * 0.35, 0); if (s > 0) { kit.material = 'stoneDark'; flat(kit, [-half, -d, half, 0], top - rise * 0.35, DOWN); } }
    hood(f, way, 0.45, 0.1, detail, 'stone', true);
    kit.material = 'plaster';
    pierced(f, -W, W, floor, eaves, [[-1, 1].map((k) => hole(k * W * 0.45, 0.95, floor + 0.75, floor + 2.05, 0))], detail, { back: 'glass', trim: 'stone', w: 0.16 });
    string(f, -W, W, floor - 0.12, detail, { m: 'stone' });
  }
  kit.material = 'plaster'; for (const s of [-1, 1]) facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, eaves, 0);
  tiled(kit, [-W, -d, W, 0], eaves, h, 'x', detail, { wall: 'plaster' });
};

/**
 * The Arco da Alegria as the survey of about 1775 draws it: one tall round arch in a plain wall, a small barred window by either side of
 * its crown, a row of urns on the ledge and in their midst a little open temple under a dome; before it a forecourt between two lower
 * walls with urns too, the one on the river's side with a door. size: across, thick, up to the tip of the dome.
 */
const alegriaArch: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, half = 2.15, crown = 7.6, ledge = 9.2, low = 6.5, out = 7.5, thick = 0.7, box: Box = [-W, -d, W, out], foot = under(ground, box);
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s), way = hole(0, half * 2, foot, crown);
    kit.material = 'white';
    if (detail === 0) f.wall(-W, W, foot, ledge, [way], 12, { depth: s > 0 ? d : 0.02, reveal: 'stone' });
    else { const y = crown - half * 0.3; f.panel(-W, -half, foot, ledge, 0); f.panel(half, W, foot, ledge, 0); f.panel(-half, half, y, ledge, 0); if (s > 0) for (const k of [-1, 1]) facade(kit, k * half, -d / 2, -k, 0).panel(-d / 2, d / 2, foot, y, 0); }
    if (detail < 2) {
      hood(f, way, 0.42, 0.1, detail, 'stone', true);
      kit.material = 'stone'; for (const k of [-1, 1]) { f.block(k < 0 ? -half - 0.55 : half - 0.02, k < 0 ? -half + 0.02 : half + 0.55, crown - half - 0.3, crown - half, 0, 0.2); f.block(k < 0 ? -half - 0.5 : half - 0.02, k < 0 ? -half + 0.02 : half + 0.5, foot, 0.9, 0, 0.16); }
      for (const k of [-1, 1]) { const q = hole(k * (W + half + 0.4) / 2, 0.75, crown - 1.6, crown - 0.5, 0); kit.material = 'dark'; f.fill(q, 0.05, 2); if (detail === 0) { kit.material = 'iron'; for (const y of [0.25, 0.5, 0.75]) f.block(q.u - 0.4, q.u + 0.4, q.y0 + y * 1.1 - 0.02, q.y0 + y * 1.1 + 0.02, 0.05, 0.09); } }
    }
  }
  kit.material = 'white'; for (const s of [-1, 1]) facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, ledge, 0);
  const cap = (b: Box, y: number) => { kit.material = 'stone'; swept(kit, rect(...b), detail === 2 ? [[0, y - 0.3], [0.2, y]] : [[0, y - 0.38], [0.1, y - 0.3], [0.12, y - 0.16], [0.28, y - 0.08], [0.28, y]]); };
  cap([-W, -d, W, 0], ledge);
  kit.material = 'stoneOld';
  for (let k = 0; k < 8; k++) if (k !== 3 && k !== 4) urn(kit, -W + 0.35 + k * (w - 0.7) / 7, ledge, -d / 2, 1.15, detail);
  // the little temple: four posts, a ledge, a dome and its spike; a figure within
  const m = -d / 2, r = 0.8, t0 = ledge + 0.55, t1 = t0 + 2;
  kit.material = 'stone'; swept(kit, rect(-r - 0.2, m - 0.6, r + 0.2, m + 0.6), [[0, ledge - 0.05], [0, t0]]);
  for (const x of [-r, r]) for (const z of [-0.42, 0.42]) { if (detail === 2) continue; turned(kit, x, m + z, [[0.15, t0], [0.1, t0 + 0.15], [0.1, t1 - 0.15], [0.15, t1]], detail === 0 ? 6 : 4); }
  if (detail === 2) swept(kit, rect(-r, m - 0.42, r, m + 0.42), [[0, t0], [0, t1]]);
  else { kit.material = 'stoneOld'; turned(kit, 0, m, [[0.26, t0], [0.2, t0 + 0.7], [0.27, t0 + 1.05], [0.1, t0 + 1.25], [0.14, t0 + 1.45], [0, t0 + 1.6]], 6); }
  kit.material = 'stone'; swept(kit, rect(-r - 0.15, m - 0.57, r + 0.15, m + 0.57), [[0, t1], [0.12, t1 + 0.12], [0.12, t1 + 0.22]]);
  if (detail === 2) turned(kit, 0, m, [[r * 0.8, t1 + 0.2], [0.1, t1 + 1.05], [0, h]], 4);
  else turned(kit, 0, m, [[r * 0.8, t1 + 0.2], [r * 0.7, t1 + 0.62], [r * 0.35, t1 + 0.95], [0.08, t1 + 1.05], [0.05, h - 0.5], [0.12, h - 0.35], [0, h]], detail === 0 ? 10 : 6);
  // the forecourt's walls
  for (const s of [-1, 1]) {
    const b: Box = s < 0 ? [-W, -0.02, -W + thick, out] : [W - thick, -0.02, W, out];
    for (const [f, a, door] of [[facade(kit, s * (W - thick), out / 2, -s, 0), out / 2, s > 0], [facade(kit, s * W, out / 2, s, 0), out / 2, false], [facade(kit, s * (W - thick / 2), out, 0, 1), thick / 2, false]] as const) {
      kit.material = 'plaster'; f.panel(-a, a, foot, low, 0);
      if (door && detail < 2) { const y = f.at(-1.4, 0, 0.6), g = ground(y.x, y.z); kit.material = 'stone'; f.block(-2.05, -0.75, g - 0.6, g + 2.35, 0, 0.08); kit.material = 'door'; f.fill(hole(-1.4, 1, g - 0.6, g + 2.2, 0), 0.11, 2); }
    }
    cap(b, low);
    kit.material = 'stoneOld'; for (const z of [0.9, out / 2 + 0.4, out - 0.4]) urn(kit, s * (W - thick / 2), low, z, 1.15, detail);
  }
};

/** The town's pillory: three steps, a tall smooth column, four bent iron arms under its head and a vane. size: across the lowest step, the same, up to the tip of the vane's cross. */
const pillory: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, z = -d / 2, r = w / 2, n = 8, low = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => ground(x * r, z + y * r))) - 0.5, col = h - 2.3, step = 0.26;
  kit.material = 'stoneOld';
  const y = 3 * step;
  if (detail === 2) { swept(kit, ngon(0, z, r * 0.8, 6), [[0, low], [0, y]]); kit.material = 'stone'; turned(kit, 0, z, [[0.4, y], [0.25, y + col], [0, y + col + 0.5]], 4); return; }
  for (let k = 0; k < 3; k++) swept(kit, ngon(0, z, r * (1 - k * 0.24), n, Math.PI / 8), [[0, k ? k * step - 0.02 : low], [0, (k + 1) * step]]);
  kit.material = 'stone';
  swept(kit, rect(-0.45, z - 0.45, 0.45, z + 0.45), [[0, y - 0.02], [0, y + 0.6]]);
  turned(kit, 0, z, [[0.42, y + 0.6], [0.42, y + 0.75], [0.3, y + 0.9], [0.24, y + col * 0.6], [0.22, y + col - 0.6], [0.32, y + col - 0.45], [0.38, y + col - 0.1], [0.38, y + col + 0.1], [0.2, y + col + 0.35], [0, y + col + 0.5]], detail === 0 ? 12 : 8);
  kit.material = 'iron'; kit.beam(v3(0, y + col + 0.3, z), v3(0, h, z), 0.07, 0.07, v3(0, 0, 1));
  // the vane, all of sheet iron: a sphere of hoops, a flag over it, the cross of Christ on top (Loureiro II, 1964, p. 382)
  const s0 = h - 0.8, hoop = (at: (c: number, s: number) => ReturnType<typeof v3>, out: ReturnType<typeof v3>) => { const k = detail === 0 ? 8 : 5; for (let i = 0; i < k; i++) { const a = i * 2 * Math.PI / k, b = (i + 1) * 2 * Math.PI / k; kit.beam(at(Math.cos(a), Math.sin(a)), at(Math.cos(b), Math.sin(b)), 0.045, 0.045, out); } };
  hoop((c, s) => v3(c * 0.2, s0 + s * 0.2, z), v3(0, 0, 1)); hoop((c, s) => v3(0, s0 + s * 0.2, z + c * 0.2), v3(1, 0, 0)); hoop((c, s) => v3(c * 0.2, s0, z + s * 0.2), UP);
  kit.beam(v3(0.03, h - 0.39, z), v3(0.75, h - 0.39, z), 0.34, 0.03, v3(0, 0, 1), [true, true]);
  kit.beam(v3(-0.18, h - 0.1, z), v3(0.18, h - 0.1, z), 0.08, 0.04, v3(0, 0, 1), [true, true]);
  const top = y + col + 0.05, m = detail === 0 ? 6 : 3;
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 4, p = (t: number) => { const e = t * Math.PI * 0.95; return v3(Math.cos(a) * (0.3 + (1 - Math.cos(e)) * 0.48), top + Math.sin(e) * 0.42 - t * t * 0.28, z + Math.sin(a) * (0.3 + (1 - Math.cos(e)) * 0.48)); };
    for (let i = 0; i < m; i++) kit.beam(p(i / m), p((i + 1) / m), 0.07, 0.07, UP);
  }
};

/** The small chapel by the bridge's tower: one room under a tiled gable, its altar behind an open arch on two columns up a few steps, a door in its side, a bell cote at the back. */
const portagemChapel: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, eaves = h * 0.72, foot = under(ground, [-W, -d, W, 1]), f = facade(kit, 0, 0, 0, 1), way = hole(0, Math.min(2.6, w - 1.7), 0.02, eaves - 0.35), deep = 1.5;
  kit.material = 'white';
  if (detail === 0) f.wall(-W, W, foot, eaves, [way], 10, { depth: deep, reveal: 'white', back: 'plaster' }); else { f.panel(-W, W, foot, eaves, 0); kit.material = 'stoneDark'; f.fill(way, 0.05, 5); }
  hood(f, way, 0.28, 0.12, detail, 'stone', false);
  if (detail === 0) {
    kit.material = 'stone'; for (const s of [-1, 1]) { const p = f.at(s * (way.half - 0.12), 0, -0.2); turned(kit, p.x, p.z, [[0.24, way.y0], [0.24, way.y0 + 0.2], [0.14, way.y0 + 0.32], [0.13, way.spring - 0.35], [0.22, way.spring - 0.1], [0.22, way.spring]], 8); }
    // the altar and its cross
    kit.material = 'stone'; f.block(-0.75, 0.75, way.y0, way.y0 + 1, -deep, -deep + 0.55); kit.material = 'timber'; latin(kit, 0, -deep + 0.2, way.y0 + 1, 1.1, detail, 0);
  }
  flight(f, 0, way.half + 0.2, 0, ground, detail, { landing: 0.35 });
  kit.material = 'white';
  for (const s of [-1, 1]) { const g = facade(kit, s * W, -d / 2, s, 0); kit.material = 'white'; g.panel(-d / 2, d / 2, foot, eaves, 0); if (s > 0 || detail === 2) continue; const u = d * 0.22, p = g.at(u, 0, 0.6), y = Math.max(0, ground(p.x, p.z)); if (y - ground(p.x, p.z) > 1.2) continue; kit.material = 'stone'; g.block(u - 0.6, u + 0.6, y - 0.1, y + 2.15, 0, 0.08); kit.material = 'door'; g.fill(hole(u, 0.9, y - 0.05, y + 2, 0), 0.11, 2); flight(g, u, 0.6, y, ground, detail, { landing: 0.3 }); }
  kit.material = 'white'; facade(kit, 0, -d, 0, -1).panel(-W, W, foot, eaves, 0);
  tiled(kit, [-W, -d, W, 0], eaves, h, 'z', detail, { wall: 'white' });
  if (detail < 2) { kit.material = 'white'; const b: Box = [-0.55, -d + 0.02, 0.55, -d + 0.5], y0 = h - 0.7, y1 = h + 1.1; for (const s of [1, -1]) { const g = facade(kit, 0, s > 0 ? b[3] : b[1], 0, s); kit.material = 'white'; g.wall(-0.55, 0.55, y0, y1, [hole(0, 0.55, y0 + 0.75, y1 - 0.25)], 6, { depth: 0.24, reveal: 'stone' }); } kit.material = 'white'; for (const s of [-1, 1]) facade(kit, s * 0.55, (b[1] + b[3]) / 2, s, 0).panel(-0.24, 0.24, y0, y1, 0); kit.material = 'stone'; swept(kit, rect(...b), [[0, y1], [0.1, y1 + 0.08], [0, y1 + 0.4]]); }
};

/**
 * The little chapel of Santo António da Estrela, made in what was left of the gate of Belcouce, as the street's survey draws it: a narrow front between the stumps of the
 * gate's walls, a round doorway, over it a small window, beside it a smaller one, one slope of roof falling to the right with a cross on it, a knob on the left stump.
 * size: across with the stumps, deep, up to the roof's high side.
 */
const estrelaChapel: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, low = h * 0.7, mid = 4.1, foot = under(ground, [-W, -d, W, 0]), f = facade(kit, 0, 0, 0, 1), way = hole(0.45, 1.8, 0, 3.7);
  kit.material = 'plaster'; pierced(f, -W, W, foot, mid, [[way]], detail, { back: 'door', reveal: 'stone', depth: 0.3 });
  kit.material = 'plaster'; pierced(f, -W, W, mid, low, [[hole(0.45, 0.5, 4.7, 5.8)]], detail);
  hood(f, way, 0.24, 0.1, detail, 'stone', true);
  if (detail < 2) { kit.material = 'dark'; f.fill(hole(-1.35, 0.42, 1.3, 2.3, 0), 0.04, 2); }
  flight(f, way.u, 1.1, 0, ground, detail, { landing: 0.35 });
  kit.material = 'plaster'; for (const s of [-1, 1]) facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, s < 0 ? h : low, 0); facade(kit, 0, -d, 0, -1).panel(-W, W, foot, low, 0);
  leanTo(kit, [-W, -d, W, 0], 'r', low, h, detail, { over: 0.2, wall: 'plaster' });
  // the stumps of the gate on either side
  kit.material = 'rough'; for (const [x0, x1, top] of [[-W - 0.25, -W + 0.4, h + 0.35], [W - 0.75, W + 0.25, low - 0.3]]) swept(kit, rect(x0, -1.1, x1, 0.25), [[0, foot], [0, top]]);
  if (detail === 2) return;
  kit.material = 'stone'; turned(kit, -W + 0.08, -0.42, [[0.24, h + 0.3], [0.12, h + 0.5], [0.24, h + 0.75], [0.1, h + 0.95], [0.15, h + 1.1], [0, h + 1.25]], 6);
  latin(kit, 0.1, -0.35, h - (h - low) * 0.52, 1.2, detail, 0);
};

export const COURACA: Record<string, Builder> = { estrelaBay, archHouse, alegriaArch, pillory, portagemChapel, estrelaChapel };
