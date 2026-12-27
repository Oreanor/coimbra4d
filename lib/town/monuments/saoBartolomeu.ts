import type { Builder } from '../build.ts';
import { belfry, corbels, flat, hole, leanTo, pierced, string, tiled, under, type Box, type Hole } from './medievalParts.ts';
import { boxFaces, facade, turned, v3, type Detail, type Facade } from './medievalKit.ts';
import { crossOn, finial, MeshKit, rail, steps, wing, window, type Skin } from './modernParts.ts';
import { saoTiago } from './saoTiago.ts';

/**
 * São Bartolomeu at the lower end of the Praça do Comércio: the church of the 1170s-80s, whose east end lay on the square, and today's,
 * begun in 1756 and turned about, with its front to the square.
 *
 * The old one: J. de Alarcão, "A igreja românica de S. Bartolomeu de Coimbra", Conimbriga 48 (2009), figs 1, 4 and 8; what the digs of
 * 1977-78 found was so like São Tiago, in its measures too, that he draws it by that church, 14.4 m wide against 15.2.
 * The new one: outline of today's map, the front measured on a photograph of 1950-75 (Centro Português de Fotografia), the tops of
 * the towers on one of about 1905; its sides, shut in by houses, are plain.
 */
const STONE = 'stoneOld', K = 0.945, DOOR = 1.98;

/** saoBartolomeuOld: São Tiago's plan and upright at 0.945 of the size; the vestry on the south; tower and balcony by the description of 1757. */
export const saoBartolomeuOld: Builder = (kit, it, ground, detail, year) => {
  const own = new MeshKit(), at = (x: number, z: number) => ground(x * K, z * K) / K;
  saoTiago(own, it, (x, z) => at(x - DOOR, z), detail, Math.min(1400, year));
  for (const [matter, geometry] of own.finish()) {
    const p = geometry.getAttribute('position'), q = (i: number) => v3((p.getX(i) - DOOR) * K, p.getY(i) * K, p.getZ(i) * K);
    kit.material = matter; for (let i = 0; i < p.count; i += 3) kit.tri(q(i), q(i + 1), q(i + 2));
  }
  // the vestry against the south wall, made larger in the 17th century
  const large = year >= 1640, v: Box = [7.2, -21.7, large ? 11.3 : 9.8, large ? -12.6 : -15.7], foot = under(ground, v);
  for (const [i, { f, half }] of boxFaces(kit, ...v).entries()) if (i !== 3) { kit.material = large ? 'white' : STONE; pierced(f, -half, half, foot, 3.6, i === 1 ? [[hole(0, 0.4, 1.6, 2.7)]] : [], detail, { back: 'glass' }); }
  leanTo(kit, v, 'r', 3.6, 5.2, detail, { wall: large ? 'white' : STONE, tile: 'tileOld' });
  if (year < 1400) return;
  // the bell tower by the north door; where along the wall, and how high, is a guess
  const t: Box = [-8.1, -14.2, -4.3, -10.4]; kit.material = STONE;
  for (const { f, half } of boxFaces(kit, ...t)) { kit.material = STONE; f.panel(-half, half, under(ground, t), 11.5, 0); }
  belfry(kit, t, 11.5, 14.8, detail, { arches: 1, w: 0.9, wall: STONE });
  tiled(kit, t, 14.8, 16.2, 'z', detail, { ends: ['hip', 'hip'], tile: 'tileOld', over: 0.3 });
  if (year < 1550) return;
  // over the west door a balcony with a parapet of stone
  const W = facade(kit, 0, 0, 0, 1); kit.material = STONE;
  if (detail < 2) { W.block(-2.5, 2.5, 6.25, 6.5, 0, 0.95); W.block(-2.5, 2.5, 6.5, 7.4, 0.78, 0.95); for (const s of [-1, 1]) W.block(Math.min(s * 2.5, s * 2.33), Math.max(s * 2.5, s * 2.33), 6.5, 7.4, 0, 0.78); }
  corbels(W, -2.3, 2.3, 6.24, detail, { step: 1.1, h: 0.5, d: 0.8, shelf: 0.02 });
};

function oval(f: Facade, u: number, y: number, a: number, b: number, rim: number, detail: Detail) {
  const { kit } = f, n = [20, 10, 6][detail], disc = (g: number, d: number) => kit.fan(Array.from({ length: n }, (_, k) => { const t = k / n * Math.PI * 2; return f.at(u + Math.cos(t) * (a + g), y + Math.sin(t) * (b + g), d); }), f.out);
  if (detail < 2) { kit.material = STONE; disc(rim, 0.05); } kit.material = 'glass'; disc(0, 0.08);
  if (detail === 0 && a > 1) { kit.material = 'white'; for (let i = -4; i <= 4; i++) { const x = i * a / 5, h = b * Math.sqrt(1 - (x / a) ** 2) - 0.03; f.panel(u + x - 0.02, u + x + 0.02, y - h, y + h, 0.1); } for (const k of [-0.33, 0.33]) { const h = a * Math.sqrt(1 - k * k) - 0.03; f.panel(u - h, u + h, y + b * k - 0.02, y + b * k + 0.02, 0.1); } }
}
/** saoBartolomeu: today's church. */
export const saoBartolomeu: Builder = (kit, _it, ground, detail, year) => {
  const nave: Box = [-6.85, -24.5, 6.8, 0], foot = under(ground, nave), F = facade(kit, 0, 0, 0, 1), skin: Skin = { wall: 'white', trim: STONE, roof: 'tileOld' }, top = 13.2, inner = 2.85, mid = 4.83;
  // ---- the front: a middle and two towers in one plane, pilasters of ashlar between them ----
  const door: Hole = { u: 0, half: 1.135, y0: 0, spring: 3.35, rise: 0.75 }, light: Hole = { u: 0, half: 0.575, y0: 6.4, spring: 8.4, rise: 0 }, n = detail === 0 ? 10 : 5;
  kit.material = 'white'; F.panel(-6.85, 6.8, foot, 0, 0);
  if (detail === 2) F.panel(-6.85, 6.8, 0, top, 0);
  else {
    F.wall(-inner, inner, 0, 5.6, [door], n, { depth: 0.5, reveal: STONE, back: 'door' }); kit.material = 'white'; F.wall(-inner, inner, 5.6, top, [light], 2, { depth: 0.25, reveal: STONE, back: 'glass' });
    for (const s of [-1, 1]) { const q = (half: number, y0: number, spring: number): Hole => ({ u: s * mid, half, y0, spring, rise: 0 }), [a, b] = s < 0 ? [-6.85, -inner] : [inner, 6.8], slit = q(0.125, 1.4, 2), win = q(0.375, 6.15, 7.1); for (const [y0, y1, h] of [[0, 4, slit], [4, top, win]] as const) { kit.material = 'white'; F.wall(a, b, y0, y1, [h], 2, { depth: 0.22, reveal: STONE, back: 'glass' }); kit.material = STONE; F.surround(h, h === slit ? 0.14 : 0.22, 0.05, 2); F.block(h.u - h.half - 0.2, h.u + h.half + 0.2, h.y0 - 0.2, h.y0, 0, 0.05); } }
  }
  oval(F, 0, 10.45, 1.3, 0.6, 0.27, detail); oval(F, 0, 12.25, 0.34, 0.24, 0.16, detail);
  if (detail < 2) {
    kit.material = STONE;
    for (const [a, b] of [[-6.85, -5.97], [-3.75, -inner], [inner, 3.75], [5.97, 6.8]]) { F.block(a, b, foot, 12.55, 0, 0.12); F.block(a - 0.07, b + 0.07, 12.3, 12.55, 0, 0.2); F.block(a - 0.07, b + 0.07, foot, 0.5, 0, 0.18); }
    // the door between two columns under a straight beam, a balcony on it, a window with a little gable
    F.surround(door, 0.38, 0.1, n);
    for (const s of [-1, 1]) { const p = F.at(s * 1.85, 0, 0.42); kit.material = STONE; F.block(s * 1.85 - 0.34, s * 1.85 + 0.34, -0.5, 0.75, 0, 0.74); turned(kit, p.x, p.z, [[0.29, 0.75], [0.29, 0.86], [0.225, 0.98], [0.2, 4], [0.22, 4.05], [0.32, 4.45], [0.32, 4.55]], detail === 0 ? 12 : 6); F.block(s * 1.85 - 0.28, s * 1.85 + 0.28, 0.75, 4.55, 0, 0.1); }
    F.block(-2.25, 2.25, 4.55, 5, 0, 0.74); F.block(-2.42, 2.42, 5, 5.26, 0, 0.96); rail(F, -2.15, 2.15, 5.26, 1.12, 0.78, STONE, detail);
    F.surround(light, 0.3, 0.08, 2); F.block(-1.1, 1.1, 8.72, 8.88, 0, 0.3); kit.tri(F.at(-1.15, 8.88, 0.26), F.at(1.15, 8.88, 0.26), F.at(0, 9.5, 0.26), F.out);
    for (const s of [-1, 1]) kit.quad(F.at(s * 1.2, 8.88, 0), F.at(s * 1.2, 8.88, 0.32), F.at(0, 9.55, 0.32), F.at(0, 9.55, 0), v3(s, 2, 0));
    // the clock on the left tower
    if (year >= 1860) { const disc = (r: number, d: number, m: string) => { kit.material = m; kit.fan(Array.from({ length: detail === 0 ? 20 : 8 }, (_, k) => { const t = k / (detail === 0 ? 20 : 8) * Math.PI * 2; return F.at(-mid + Math.cos(t) * r, 11.9 + Math.sin(t) * r, d); }), F.out); }; disc(0.58, 0.05, STONE); disc(0.47, 0.08, 'white'); if (detail === 0) { kit.material = 'iron'; F.panel(-mid - 0.02, -mid + 0.02, 11.9, 12.27, 0.1); F.panel(-mid, -mid + 0.24, 11.88, 11.92, 0.1); } }
    kit.material = STONE;
  }
  // ---- cornice all round the towers, balustrade between them ----
  const towers = [[-6.85, -inner], [inner, 6.8]].map(([a, b]): Box => [a, -3.95, b, 0]);
  if (detail < 2) { kit.material = STONE; F.block(-7.2, 7.15, 12.9, top, 0, 0.42); F.block(-7, 6.95, 12.62, 12.9, 0, 0.22); for (const s of [-1, 1]) { const f = facade(kit, s < 0 ? -6.85 : 6.8, -1.97, s, 0); f.block(-1.97, 1.97, 12.62, 12.9, 0, 0.22); f.block(-1.97, 1.97, 12.9, top, 0, 0.42); } rail(F, -inner, inner, top, 1.15, -0.25, STONE, detail); }
  kit.material = STONE; flat(kit, [-inner, -3.95, inner, 0], top);
  for (const t of towers) {
    const x = (t[0] + t[2]) / 2, z = -1.97;
    for (const { f, half } of boxFaces(kit, ...t)) { kit.material = STONE; f.panel(-half, half, top - 0.2, 14.05, 0); }
    if (detail < 2) for (const { f, half } of boxFaces(kit, ...t)) { kit.material = STONE; f.block(-half, half, 13.95, 14.1, 0, 0.1); }
    kit.material = STONE; belfry(kit, t, 14.05, 18, detail, { arches: 1, w: 1.02, wall: STONE });
    if (detail < 2) for (const { f, half } of boxFaces(kit, ...t)) { kit.material = STONE; f.block(-half - 0.3, half + 0.3, 18, 18.25, -0.3, 0.42); }
    kit.material = STONE; flat(kit, t, 18.1);
    // the onion of eight sides, drawn in to a spike with a ball
    turned(kit, x, z, [[1.5, 18.1], [1.5, 18.5], [1.28, 18.62], [1.62, 19.05], [1.72, 19.35], [1.6, 19.65], [1.1, 20.05], [0.62, 20.45], [0.34, 20.95], [0.16, 21.6], [0.3, 21.75], [0.3, 21.95], [0, 22.1]], detail === 2 ? 5 : 8, Math.PI / 8);
    if (detail < 2) for (const a of [t[0] + 0.28, t[2] - 0.28]) for (const b of [t[1] + 0.28, t[3] - 0.28]) { kit.material = STONE; finial(kit, a, b, 18.25, 1.35, detail, true); }
    if (detail === 0) { kit.material = 'iron'; const g = facade(kit, x, z, 0, 1); g.block(-0.02, 0.02, 22, 23, -0.02, 0.02); g.block(-0.3, 0.3, 22.55, 22.6, -0.02, 0.02); }
  }
  // ---- nave, chancel, vestries ----
  for (const [i, { f, half }] of boxFaces(kit, ...nave).entries()) if (i) { kit.material = 'white'; pierced(f, -half, half, foot, top, i === 2 ? [] : [[-7.6, -1.6, 4.4].map((u) => ({ ...hole(i === 3 ? u + 2.6 : u - 0.2 + 1.4, 1.3, 9.2, 11.2, 0.3) }))], detail, { back: 'glass', trim: STONE, w: 0.16 }); }
  tiled(kit, [-6.85, -24.5, 6.8, -3.95], top, 16.9, 'z', detail, { ends: ['gable', 'gable'], wall: 'white', tile: 'tileOld', over: 0.35 });
  if (detail < 2) { const g = facade(kit, 0, -3.95, 0, 1); kit.material = STONE; for (const s of [-1, 1]) { const p = (a: number, y: number, d: number) => g.at(s * a, y, d); kit.quad(p(inner, 15.35, 0.12), p(0, 17.02, 0.12), p(0, 17.02, -0.5), p(inner, 15.35, -0.5), v3(s, 2, 0)); kit.quad(p(inner, 15.15, 0.12), p(0, 16.82, 0.12), p(0, 17.02, 0.12), p(inner, 15.35, 0.12), v3(0, 0, 1)); } crossOn(g, 0, 17, 1.6, -0.15, detail); }
  const chancel: Box = [-4, -32, 5.2, -24.5];
  wing(kit, { box: chancel, eaves: 10.4, rise: 2.6, skin, roof: 'gable', rows: [window(6.6, 1.6, 0.55, { frame: 0.16 })], step: 4.5, over: 0.35, hide: 'f' }, ground, detail);
  wing(kit, { box: [6.8, -28.6, 13.8, -9], eaves: 7.6, rise: 2.1, skin, roof: 'hip', rows: [window(0.2, 1.5, 0.5, { frame: 0.14 }), window(4.2, 1.6, 0.5, { frame: 0.14 })], step: 3.6, over: 0.4, hide: 'l' }, ground, detail);
  wing(kit, { box: [-9.4, -23.6, -6.85, -12.1], eaves: 6.4, rise: 1, skin, roof: 'hip', rows: [window(2.6, 1.2, 0.45, { frame: 0.14 })], step: 4, over: 0.3, hide: 'r' }, ground, detail);
  // ---- before the door ----
  kit.material = STONE; steps(F, 0, 2.7, 0, ground, detail, { landing: 2.3, spread: true });
  if (year >= 1880 && detail < 2) for (const s of [-1, 1]) { const a = s < 0 ? -6.7 : 2.95, b = s < 0 ? -2.95 : 6.7, p = F.at((a + b) / 2, 0, 1.2), y = ground(p.x, p.z); kit.material = STONE; F.block(a, b, y - 0.7, y + 0.18, 0.95, 1.25); rail(F, a, b, y + 0.18, 0.95, 1.1, 'iron', detail, false); for (const u of [a, b]) { kit.material = STONE; F.block(u - 0.2, u + 0.2, y - 0.6, y + 1.25, 0.9, 1.3); const q = F.at(u, 0, 1.1); if (detail === 0) finial(kit, q.x, q.z, y + 1.25, 0.5, detail); } }
  string(F, -6.85, 6.8, -0.12, detail, { h: 0.12, d: 0.08 });
};
export const BARTOLOMEU_KINDS: Record<string, Builder> = { saoBartolomeu, saoBartolomeuOld };
