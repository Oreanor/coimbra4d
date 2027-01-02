import { archCurve, turned, type Opening } from '../../../src/world3d/landmarks/parts.ts';
import type { Ground, Monument } from '../city.ts';
import type { Builder } from '../build.ts';
import { boxFaces, facade, footOf, ledge, MeshKit, placeOf, ring, shaped, v3, window, wing, type Box, type Complex, type Detail, type Facade, type Part, type Skin } from './modernParts.ts';

/*
 * Santo António dos Olivais: the church on its hill, the stair with the gate and the six chapels of the Passion, the churchyard, and what stood there before.
 * Everything is measured in ONE frame, the church's: x to the right as one looks at its front (south), z out of the front (down the stair, west), y over the floor of its porch.
 * Measured drawings of the monuments office, 1962 (SIPA DES.00008307-08313: site plan 1:200, fronts 1:100; sites/coimbra-timeline/images/gaps1), the site plan laid on today's map by 24
 * corners (0.44 m); what they lack (gate, chapels, side arches) by two photographs, Novais about 1930 and Marques Abreu (makers/, portugal/), whose cameras were found from the drawn front and tower
 * and from the levels of the state's laser survey of 2024: 0.15 m. The bell-cote before the tower and the chapel on the saint's cell: engraving of 1879 (its standpoint found the same way); the tower's first roof: photograph of January 1884.
 */
export const OLIVAIS: Complex = { at: [1843.7, -993.9], turn: 252.8, floor: 167.7 };
const at = (u: number, v: number, size: readonly [number, number, number], floor?: number, nx = 0, nz = 1): Part => ({ u, v, nx, nz, size, ...(floor === undefined ? {} : { floor }) });
/** Where each stands in that frame. A chapel of the stair looks at the stair, on the landing beside it. */
export const OLIVAIS_PARTS = {
  church: at(3.25, 0, [22.5, 33.8, 18.9]), terrace: at(4.55, 0, [50.9, 54, 0.6]), stair: at(0.4, 36.4, [15.4, 36.4, 8.5], 159.8),
  calvario: at(-6.4, 2.15, [4.1, 4.2, 7.2], 166.8, 1, 0), descida: at(6.4, 2.05, [4.3, 4.1, 7.2], 166.8, -1, 0), veronica: at(-4.2, 12.65, [3.3, 3.3, 5.4], 164.6, 1, 0),
  flagelacao: at(4.6, 12.45, [3.1, 3.4, 5.4], 164.6, -1, 0), horto: at(-4, 28.3, [3.2, 3.35, 5.6], 160.2, 1, 0), prisao: at(4.75, 28.15, [3.1, 3.4, 5.6], 160.2, -1, 0),
  saint: at(-12.1, -25.2, [5, 4.1, 10], undefined, -1, 0), cell: at(-6.45, -27.5, [3.6, 4.4, 5.9]), crib: at(21.55, -42.5, [3.95, 4.7, 4.9], undefined, -0.956, -0.293), conceicao: at(5.65, -49, [4.6, 2.7, 6]), conceicaoFirst: at(5.65, -49, [4.6, 7.2, 6]), way: at(-18.2, 32.9, [21, 29.6, 5.1], 159.4),
  chapel: at(0, -8, [6.2, 13, 6.4]), enlarged: at(-0.1, -6.9, [8, 22, 9.6]), convent: at(-12.1, -0.8, [16.4, 45.2, 8.6]), guests: at(13.1, -52.75, [36, 7.8, 6.5], undefined, 0.091, 0.996),
} satisfies Record<string, Part>;
/** What the entries in data/monuments.json say of them. */
export const olivaisPlaces = () => Object.fromEntries(Object.entries(OLIVAIS_PARTS).map(([id, part]) => [id, placeOf(OLIVAIS, part)])) as Record<keyof typeof OLIVAIS_PARTS, ReturnType<typeof placeOf>>;

const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tileOld' }, GREY = 'stoneOld', UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type P2 = readonly [number, number];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Draws in the church's frame what has a frame (and a floor) of its own. */
function inChurch(kit: MeshKit, { u, v, nx, nz, floor = OLIVAIS.floor }: Part, ground: Ground, draw: (kit: MeshKit, ground: Ground) => void) {
  const own = new MeshKit(), dy = OLIVAIS.floor - floor, to = (x: number, y: number, z: number) => v3((x - u) * nz - (z - v) * nx, y + dy, (x - u) * nx + (z - v) * nz);
  draw(own, (x, z) => ground((x - u) * nz - (z - v) * nx, (x - u) * nx + (z - v) * nz) - dy);
  for (const [matter, geometry] of own.finish()) {
    const p = geometry.getAttribute('position'), q = (i: number) => to(p.getX(i), p.getY(i), p.getZ(i));
    kit.material = matter; for (let i = 0; i < p.count; i += 3) kit.tri(q(i), q(i + 1), q(i + 2));
  }
}

type Hole = Opening & { back?: string; frame?: number; bars?: readonly [number, number]; barsOf?: string; deep?: number; sill?: boolean };
/** A door or window at its place on a wall: middle, half its width, from and to what height, and the arch over that. */
const hole = (u: number, half: number, y0: number, top: number, rise = 0, more: Partial<Hole> = {}): Hole => ({ u, half, y0, spring: top, rise, ...more });
/** A length of wall with its openings wherever they are, one row of them; near by they are holes in it. */
function band(f: Facade, u0: number, u1: number, y0: number, y1: number, holes: readonly Hole[], detail: Detail, wall = 'white') {
  const { kit, panel } = f, n = [9, 4, 1][detail], all = [...holes].sort((a, b) => a.u - b.u), grown = (h: Hole, w: number): Opening => ({ u: h.u, half: h.half + w, y0: h.y0 - (h.sill === false ? 0 : w), spring: h.spring + (h.rise ? 0 : w), rise: h.rise ? h.rise + w : 0 });
  kit.material = wall;
  if (detail) {
    panel(u0, u1, y0, y1, 0);
    for (const h of all) {
      if (detail === 2) { if (h.half * (h.spring - h.y0) < 0.5) continue; kit.material = h.back ?? 'glass'; panel(h.u - h.half, h.u + h.half, h.y0, h.spring + h.rise * 0.6, 0.1); continue; }
      if (h.frame !== 0) { kit.material = 'stone'; f.fill(grown(h, h.frame ?? 0.2), 0.06, n); }
      kit.material = h.back ?? 'glass'; f.fill(h, 0.1, n);
    }
    return;
  }
  for (const [k, h] of all.entries()) { const a = k ? (all[k - 1].u + all[k - 1].half + h.u - h.half) / 2 : u0, b = k < all.length - 1 ? (h.u + h.half + all[k + 1].u - all[k + 1].half) / 2 : u1; kit.material = wall; f.wall(a, b, y0, y1, [h], n, { depth: h.deep ?? 0.32, reveal: 'stone' }); }
  if (!all.length) panel(u0, u1, y0, y1, 0);
  for (const h of all) {
    const d = -(h.deep ?? 0.32), fw = h.frame ?? 0.2, [across, up] = h.bars ?? [0, 0], top = h.spring + h.rise;
    kit.material = h.back ?? 'glass'; f.fill(h, d, n);
    kit.material = h.barsOf ?? 'white'; const t = 0.022;
    const edge = (u: number) => { if (h.rise <= 0) return h.spring; const c = archCurve(h.half, h.rise, 12); for (let i = 1; i < c.length; i++) if (u <= c[i][0]) return h.spring + mix(c[i - 1][1], c[i][1], (u - c[i - 1][0]) / (c[i][0] - c[i - 1][0] || 1)); return h.spring; };
    for (let i = 1; i < across; i++) { const u = -h.half + 2 * h.half * i / across; panel(h.u + u - t, h.u + u + t, h.y0, edge(u), d + 0.03); }
    for (let i = 1; i < up; i++) { const y = h.y0 + (top - h.y0) * i / up; if (y <= h.spring) panel(h.u - h.half, h.u + h.half, y - t, y + t, d + 0.035); }
    if (!fw) continue;
    kit.material = 'stone'; f.surround(h, fw, 0.06, n); if (h.sill !== false) f.block(h.u - h.half - fw, h.u + h.half + fw, h.y0 - fw * 0.8, h.y0, 0, 0.1);
  }
}
/** A wall under a line of any shape, `line` from left to right, its top [u, y]. */
function under(f: Facade, line: readonly P2[], foot: number, d: number) { for (let i = 1; i < line.length; i++) f.kit.quad(f.at(line[i - 1][0], foot, d), f.at(line[i][0], foot, d), f.at(line[i][0], line[i][1], d), f.at(line[i - 1][0], line[i - 1][1], d), f.out); }
/** A slab upright between the depths d0 and d1 of a face under such a line, seen from both sides; `cope`: the stone along its top, standing out a little. */
function crest(f: Facade, line: readonly P2[], foot: number, d0: number, d1: number, cope: string | null, detail: Detail, thick = 0.16) {
  const { kit, at: p, out } = f, wall = kit.material, back = out.clone().negate(), side = p(1, 0, 0).sub(p(0, 0, 0));
  under(f, line, foot, d1);
  for (let i = 1; i < line.length; i++) kit.quad(p(line[i - 1][0], foot, d0), p(line[i][0], foot, d0), p(line[i][0], line[i][1], d0), p(line[i - 1][0], line[i - 1][1], d0), back);
  for (const [k, s] of [[0, -1], [line.length - 1, 1]] as const) kit.quad(p(line[k][0], foot, d0), p(line[k][0], foot, d1), p(line[k][0], line[k][1], d1), p(line[k][0], line[k][1], d0), side.clone().multiplyScalar(s));
  kit.material = cope ?? wall; const e = cope && detail === 0 ? 0.07 : 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], lift = v3(0, b[0] - a[0], 0).add(side.clone().multiplyScalar(a[1] - b[1])); if (lift.lengthSq() < 1e-6) continue;
    kit.quad(p(a[0], a[1], d0 - e), p(b[0], b[1], d0 - e), p(b[0], b[1], d1 + e), p(a[0], a[1], d1 + e), lift);
    if (e) for (const [d, o] of [[d1 + e, out], [d0 - e, back]] as const) kit.quad(p(a[0], a[1], d), p(b[0], b[1], d), p(b[0], b[1] - thick, d), p(a[0], a[1] - thick, d), o);
  }
  kit.material = wall;
}
/** A roof whose section across x is the same from z0 to z1. */
function along(kit: MeshKit, line: readonly P2[], z0: number, z1: number, matter = SKIN.roof) {
  kit.material = matter;
  for (let i = 1; i < line.length; i++) { const [[x0, y0], [x1, y1]] = [line[i - 1], line[i]]; kit.quad(v3(x0, y0, z0), v3(x1, y1, z0), v3(x1, y1, z1), v3(x0, y0, z1), v3(y0 - y1, x1 - x0, 0)); }
}
/** A buttress out of a face, its head falling from `y0` at the wall to `y1` at its end. */
function prop({ kit, at: p, out, block }: Facade, half: number, foot: number, y0: number, y1: number, len: number, head: string | null = null) {
  const wall = kit.material, side = p(1, 0, 0).sub(p(0, 0, 0)); block(-half, half, foot, y1, 0, len); for (const s of [-1, 1]) kit.tri(p(s * half, y1, 0), p(s * half, y1, len), p(s * half, y0, 0), side.clone().multiplyScalar(s));
  kit.material = head ?? wall; kit.quad(p(-half, y0, 0), p(half, y0, 0), p(half, y1, len), p(-half, y1, len), out.clone().multiplyScalar(0.5).add(UP)); kit.material = wall;
}
/** A stone pyramid on a waisted foot, as they stand on the gate, the chapels and the side arches: `h` from the block's top to the tip. */
function spike(kit: MeshKit, x: number, z: number, y: number, h: number, half: number, detail: Detail) {
  if (detail === 2) return; const q = Math.SQRT2, a = Math.PI / 4; kit.material = 'stone';
  if (detail === 1) { turned(kit, x, z, [[half * q * 0.5, y], [half * q * 0.5, y + h * 0.3], [half * q, y + h * 0.32], [0, y + h]], 4, a); return; }
  turned(kit, x, z, [[half * q * 0.85, y], [half * q * 0.5, y + h * 0.1], [half * q * 0.5, y + h * 0.24], [half * q, y + h * 0.33], [half * q, y + h * 0.38], [0, y + h]], 4, a);
}
/** A pear-shaped urn on a block, as on the church and its tower. */
function urn(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail) {
  if (detail === 2) return; kit.material = 'stone';
  turned(kit, x, z, (detail ? [[0.12, 0], [0.2, 0.4], [0.26, 0.55], [0, 1]] : [[0.17, 0], [0.09, 0.12], [0.18, 0.24], [0.18, 0.29], [0.07, 0.34], [0.1, 0.4], [0.24, 0.55], [0.22, 0.66], [0.07, 0.84], [0, 1]]).map(([r, t]): [number, number] => [r * h * 0.68, y + t * h]), detail ? 5 : 10);
}
/** A cross with a little more to its ends, facing the front's way. */
function rood(f: Facade, u: number, y: number, h: number, d: number, detail: Detail, matter = 'stone', w = 0.075, arms = 0.27) {
  if (detail === 2) return; const { kit } = f, back = facade(kit, f.at(u, 0, d).x, f.at(u, 0, d).z, -f.out.x, -f.out.z); kit.material = matter;
  for (const [g, m] of [[f, u], [back, 0]] as const) { const q = g === f ? d : 0; g.block(m - w, m + w, y, y + h, q, q + w); g.block(m - h * arms, m - w, y + h * 0.78, y + h * 0.78 + w * 2, q, q + w); g.block(m + w, m + h * arms, y + h * 0.78, y + h * 0.78 + w * 2, q, q + w); }
}
/** A flat curl of stone on a wall. */
function curl(f: Facade, u: number, y: number, r: number, d: number, detail: Detail, thick = 0.12) {
  if (detail) return; const { kit, at: p, out } = f, n = 12, ringOf = (q: number, e: number) => Array.from({ length: n }, (_, i) => p(u + Math.cos(i / n * Math.PI * 2) * q, y + Math.sin(i / n * Math.PI * 2) * q, d + e));
  kit.material = 'stone'; const [a, b, c] = [ringOf(r, 0), ringOf(r, thick), ringOf(r * 0.42, thick + 0.06)];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, o = a[i].clone().add(a[j]).multiplyScalar(0.5).sub(p(u, y, d)); kit.quad(a[i], a[j], b[j], b[i], o); }
  kit.fan(b, out); kit.fan(c, out);
}
/** The same shape on both hands of the middle, from the middle's right to the full line from left to right. */
const both = (half: readonly P2[], u = 0): P2[] => [...half.map(([a, y]): P2 => [u - a, y]).reverse(), ...half.filter(([a]) => a > 0).map(([a, y]): P2 => [u + a, y])];
/** Half a width at a height, off a list from the bottom up. */
const wide = (line: readonly P2[], y: number) => { for (let i = 1; i < line.length; i++) if (y <= line[i][1]) return mix(line[i - 1][0], line[i][0], (y - line[i - 1][1]) / (line[i][1] - line[i - 1][1] || 1)); return line[line.length - 1][0]; };

// ---- the church ----
/** The choir window, its light and its stone, [half its width, y]. */
const LIGHT: P2[] = [[0, 5.42], [0.36, 5.5], [0.54, 5.74], [0.7, 5.78], [0.7, 6.1], [0.58, 6.22], [0.66, 6.5], [0.58, 6.96], [0.7, 7.08], [0.7, 7.32], [0.56, 7.36], [0.4, 7.68], [0, 7.8]];
const FRAME: P2[] = [[0, 5.14], [0.46, 5.22], [0.74, 5.52], [1, 5.56], [1, 6.06], [0.84, 6.22], [0.98, 6.46], [0.98, 6.66], [0.84, 6.96], [1, 7.12], [1, 7.52], [0.76, 7.56], [0.46, 7.96], [0, 8.07]].map(([a, y]) => [a, Math.min(y, 7.95)]);
/** The curved gable over the cornice, half of it. */
const GABLE: P2[] = [[0, 11], [0.55, 11], [1, 10.85], [1.45, 10.6], [1.85, 10.3], [2.1, 10.24], [2.18, 10.18], [2.45, 9.85], [2.85, 9.5], [3.3, 9.28], [4, 9.12], [4.05, 8.67]];

function choirWindow(f: Facade, W: number, y0: number, y1: number, detail: Detail) {
  const { kit, at: p, out } = f, side = p(1, 0, 0).sub(p(0, 0, 0));
  if (detail) { kit.material = 'white'; f.panel(-W, W, y0, y1, 0); if (detail === 2) { kit.material = 'glass'; f.panel(-0.7, 0.7, 5.6, 7.6, 0.1); return; } kit.material = 'stone'; shaped(f, 0, FRAME, 0, 0.06); kit.material = 'glass'; shaped(f, 0, LIGHT, 0.06, 0.09); return; }
  const ys = [...new Set([y0, ...LIGHT.map((q) => q[1]), ...FRAME.map((q) => q[1]), y1])].sort((a, b) => a - b), within = (line: readonly P2[], y: number) => y < line[0][1] || y > line[line.length - 1][1] ? 0 : wide(line, y);
  for (let i = 1; i < ys.length; i++) {
    const [a, b] = [ys[i - 1], ys[i]]; if (b - a < 0.005) continue; const [l0, l1] = [within(LIGHT, a + 0.001), within(LIGHT, b - 0.001)], [o0, o1] = [within(FRAME, a + 0.001), within(FRAME, b - 0.001)];
    for (const s of [-1, 1]) {
      const strip = (u0: number, u1: number, v0: number, v1: number, d: number) => { if (Math.max(u1 - u0, v1 - v0) > 0.01) kit.quad(p(s * u0, a, d), p(s * u1, a, d), p(s * v1, b, d), p(s * v0, b, d), out); };
      kit.material = 'white'; strip(l0, W, l1, W, 0);
      kit.material = 'stone'; strip(l0, o0, l1, o1, 0.08); if (o0 && o1) kit.quad(p(s * o0, a, 0), p(s * o1, b, 0), p(s * o1, b, 0.08), p(s * o0, a, 0.08), side.clone().multiplyScalar(s));
      if (l0 || l1) { kit.quad(p(s * l0, a, 0.08), p(s * l1, b, 0.08), p(s * l1, b, -0.22), p(s * l0, a, -0.22), side.clone().multiplyScalar(-s).add(v3(0, (l0 - l1) * 0.5, 0))); kit.material = 'glass'; strip(0, l0, 0, l1, -0.22); }
    }
  }
  kit.material = 'dark'; const ends = (u: number) => { const on: number[] = []; for (let i = 1; i < LIGHT.length; i++) { const [[a, p0], [b, q0]] = [LIGHT[i - 1], LIGHT[i]]; if ((a - u) * (b - u) <= 0 && a !== b) on.push(mix(p0, q0, (u - a) / (b - a))); } return [Math.min(...on), Math.max(...on)] as const; }; // (each upright from the stone to the stone)
  for (const u of [-0.45, -0.15, 0.15, 0.45]) f.panel(u - 0.018, u + 0.018, ...ends(Math.abs(u)), -0.19); for (const y of [5.9, 6.2, 6.5, 6.8, 7.1, 7.4]) f.panel(-wide(LIGHT, y), wide(LIGHT, y), y - 0.018, y + 0.018, -0.185);
}
/** A saint of clay in his niche. */
function niche(f: Facade, u: number, detail: Detail) {
  const { kit } = f; if (detail === 2) return; kit.material = 'stone';
  f.block(u - 0.74, u + 0.74, 5.52, 5.7, 0, 0.26); f.surround({ u, half: 0.62, y0: 7, spring: 7, rise: 0.46 }, 0.13, 0.22, detail ? 3 : 8, false);
  if (detail) return;
  for (const s of [-1, 1]) { f.block(u + s * 0.79 - 0.13, u + s * 0.79 + 0.13, 6.98, 7.13, 0, 0.22); curl(f, u + s * 0.74, 5.58, 0.15, 0.16, detail, 0.1); f.block(u + s * 0.45 - 0.07, u + s * 0.45 + 0.07, 5.32, 5.52, 0, 0.16); }
  const p = f.at(u, 0, -0.16); kit.material = 'clay'; turned(kit, p.x, p.z, [[0.2, 5.8], [0.15, 6.2], [0.17, 6.52], [0.15, 6.62], [0.05, 6.68], [0.1, 6.76], [0.09, 6.86], [0, 6.92]], 7);
}
/** The porch behind the great arch: its floor, walls with tiles, the pointed door of about 1480 at its back, and the iron grille before it all. */
function porch(kit: MeshKit, f: Facade, arch: Hole) {
  const back = facade(kit, 0, -6.9, 0, 1), X = 3.2, H = 4.2; kit.material = 'paving'; kit.quad(v3(-X, 0, -6.9), v3(X, 0, -6.9), v3(X, 0, 0), v3(-X, 0, 0), UP);
  kit.material = 'white'; kit.quad(v3(-X, H, -6.9), v3(X, H, -6.9), v3(X, H, -0.9), v3(-X, H, -0.9), DOWN); const inner = facade(kit, 0, -0.9, 0, -1); inner.wall(-X, X, 0, H, [{ ...arch, u: 0 }], 8);
  for (const s of [-1, 1]) { const g = facade(kit, s * X, -3.9, -s, 0); kit.material = 'white'; g.panel(-3, 3, 0, H, 0); kit.material = 'azulejo'; g.panel(-3, 3, 0.1, 1.5, 0.02); kit.material = 'stone'; g.surround({ u: 0, half: 0.75, y0: 0, spring: 2, rise: 0.75 }, 0.2, 0.06, 8); kit.material = 'dark'; g.fill({ u: 0, half: 0.75, y0: 0, spring: 2, rise: 0.75 }, 0.04, 8); }
  const door: Opening = { u: 0, half: 0.95, y0: 0, spring: 1.75, rise: 1.4 };
  kit.material = 'white'; back.wall(-X, X, 0, H, [{ ...door, half: 1.35, rise: 1.9 }], 10, { depth: 0.01 }); kit.material = 'azulejo'; for (const s of [-1, 1]) back.panel(s > 0 ? 1.6 : -X, s > 0 ? X : -1.6, 0.1, 1.5, 0.02);
  kit.material = GREY; back.surround({ ...door, half: 1.35, rise: 1.9 }, 0.18, 0.1, 10); back.surround({ ...door, half: 1.15, rise: 1.65 }, 0.2, -0.08, 10); back.surround(door, 0.2, -0.2, 10); kit.material = 'door'; back.fill(door, -0.35, 10);
  kit.material = 'iron'; const top = (u: number) => arch.spring + arch.rise * Math.sqrt(Math.max(0, 1 - (u / arch.half) ** 2)), d = -0.45, t = 0.02;
  for (let i = -8; i <= 8; i++) { const u = i * 0.235; f.panel(u - t, u + t, 0.02, Math.max(2.3, top(u) - 0.05), d); } for (const y of [0.12, 1.15, 2.3]) f.panel(-arch.half, arch.half, y - 0.03, y + 0.03, d + 0.02);
}
const BUTT: readonly (readonly [number, number])[] = [[-7.7, 5.5], [-11.75, 5.7], [-15.3, 5.7], [-18.7, 5.7], [-22.3, 5.7]];

/** look.state: 'belfry' (to about 1880), 'spire' (the tower with its first roof), 'tower' (from the 1890s, with the range on the north). */
const olivaisChurch: Builder = (kit, it, land, detail) => inChurch(kit, OLIVAIS_PARTS.church, land, (kit, ground) => {
  const T = detail === 2, near = detail === 0, state = String(it.look?.state ?? 'tower'), foot = Math.min(-1.9, footOf(ground, [-8, -33.75, 9.5, 0])), f = facade(kit, 0, 0, 0, 1), W = 4.95;
  const arch = hole(0, 2, 0, 2.4, 0.95, { back: 'dark', frame: 0.3, sill: false, deep: 0.9 });
  // the front
  kit.material = 'white';
  if (near) { f.wall(-W, W, foot, 4.6, [arch], 14, { depth: 0.9, reveal: 'stone' }); kit.material = 'stone'; f.surround(arch, 0.3, 0.08, 14); f.block(-0.2, 0.2, 3.3, 3.8, 0, 0.16); porch(kit, f, arch); }
  else { f.panel(-W, W, foot, 4.6, 0); if (!T) { kit.material = 'stone'; f.fill({ ...arch, half: 2.3, rise: 1.25 }, 0.05, 6); } kit.material = 'dark'; f.fill(arch, 0.09, T ? 3 : 6); }
  choirWindow(f, 1.3, 4.6, 7.95, detail);
  for (const s of [-1, 1]) { const u = s * 2.6, a = s < 0 ? -W : 1.3, b = s < 0 ? -1.3 : W; if (T) { kit.material = 'white'; f.panel(a, b, 4.6, 7.95, 0); kit.material = 'stoneDark'; f.panel(u - 0.45, u + 0.45, 5.8, 7.1, 0.08); } else { band(f, a, b, 4.6, 7.95, [hole(u, 0.44, 5.76, 6.74, 0.44, { back: 'plaster', frame: 0.16, deep: 0.42, sill: false })], detail); niche(f, u, detail); } }
  // its returns: to the tower on the left, to the chapel of Our Lady of Sorrows on the right
  for (const [x, nx, z1] of [[-W, -1, state === 'belfry' ? -0.75 : -2.45], [W, 1, -0.83]] as const) { const g = facade(kit, x, z1 / 2, nx, 0), h = -z1 / 2; kit.material = 'white'; g.panel(-h, h, foot, 8.67, 0); if (!T) { kit.material = GREY; g.panel(nx < 0 ? h - 0.75 : -h, nx < 0 ? h : -h + 0.75, foot, 7.95, 0.05); kit.material = 'stone'; for (const [y0, y1, o] of near ? [[7.95, 8.18, 0.16], [8.18, 8.44, 0.3], [8.44, 8.67, 0.46]] : [[8.1, 8.67, 0.42]]) ledge(g, -h, h + (nx < 0 ? o : 0), y0, y1, o, detail); } }
  kit.material = 'stone';
  if (!T) {
    for (const s of [-1, 1]) { kit.material = GREY; const p = (a: number, b: number, y0: number, y1: number, o: number) => f.block(s > 0 ? a : -b, s > 0 ? b : -a, y0, y1, 0, o); p(4.05, W + 0.06, foot, 7.95, 0.12); p(3.97, W + 0.14, foot, 0.62, 0.22); if (near) p(4, W + 0.1, 0.62, 0.75, 0.17); }
    kit.material = 'stone'; for (const [y0, y1, o] of near ? [[7.95, 8.18, 0.16], [8.18, 8.44, 0.3], [8.44, 8.67, 0.46]] : [[8.1, 8.67, 0.42]]) { ledge(f, -W - o, W + o, y0, y1, o, detail); }
    // the low gable over the window
    for (const s of [-1, 1]) kit.beam(f.at(s * 1.95, 8.6, 0.12), f.at(0, 9.62, 0.12), 0.24, 0.3, f.out); kit.material = GREY; kit.tri(f.at(-1.75, 8.67, 0.06), f.at(1.75, 8.67, 0.06), f.at(0, 9.6, 0.06), f.out);
  } else { kit.material = 'stone'; f.panel(-W - 0.3, W + 0.3, 8.1, 8.67, 0.3); }
  kit.material = 'white'; crest(f, both(T ? [GABLE[0], GABLE[3], GABLE[7], GABLE[11]] : near ? GABLE : GABLE.filter((_, i) => i % 2 === 0 || i === 11)), 8.6, -0.75, 0, 'stone', detail, 0.24);
  for (const s of [-1, 1]) { const x = s * 4.45; kit.material = 'stone'; if (!T) kit.box(x, -0.4, 8.67, 9.08, 0.44, 0.42); if (near) kit.box(x, -0.4, 9.08, 9.22, 0.32, 0.32); urn(kit, x, -0.4, 9.2, 2.1, detail); curl(f, s * 0.44, 10.45, 0.3, 0, detail); }
  if (!T) { kit.material = 'stone'; f.block(-0.6, 0.6, 10.96, 11.14, -0.72, 0.06); f.block(-0.38, 0.38, 11.14, 11.5, -0.62, -0.06); if (near) f.block(-0.5, 0.5, 11.5, 11.6, -0.68, 0); rood(f, 0, 11.58, 1.9, -0.36, detail); }
  // five steps before it, three-sided
  if (!T) { kit.material = 'stone'; for (let i = 0; i < 5; i++) f.block(-2.2 - i * 0.36, 2.2 + i * 0.36, i === 4 ? -1.6 : -0.87, -0.03 - i * 0.17, 0, 0.35 + i * 0.35); }

  // the nave and the chancel, their roofs, the range on the north under the same slope
  // (the range on the north, two floors of rooms, came with the Gothic chapel; before it, on the photograph of 1884, the bare wall of the nave and a shorter chancel)
  const late = state === 'tower', S = 3.85, N = late ? -8 : -3.9, END = late ? -33.75 : -29.9, MID = -23.5, side = (x: number, nx: number, z0: number, z1: number) => facade(kit, x, (z0 + z1) / 2, nx, 0);
  const navy: P2[] = late ? [[N - 0.35, 7.1], [-3.9, 8.5], [0, 10.4], [S + 0.4, 8]] : [[N - 0.35, 7.7], [0, 10.4], [S + 0.4, 8]], chancel: P2[] = late ? [[N - 0.35, 6.95], [-3.9, 8.05], [0, 9.7], [S + 0.35, 6.85]] : [[N - 0.35, 6.6], [0, 9.7], [S + 0.35, 6.85]];
  const on = (nx: number, z0: number, z1: number, z: number) => (nx > 0 ? -1 : 1) * (z - (z0 + z1) / 2);
  { // south
    const z0 = MID, z1 = -7.7, g = side(S, 1, z0, z1), u = (z: number) => on(1, z0, z1, z), h = (z1 - z0) / 2; band(g, -h, h, foot, 7.95, [hole(u(-13.6), 0.62, 3.5, 5.7, 0.28, { bars: [3, 5] }), hole(u(-20.6), 0.55, 2.6, 3.85, 0, { bars: [2, 2] })], detail);
    const c = side(S, 1, -28, MID), cu = 2.25; band(c, -cu, cu, foot, 6.95, [hole(on(1, -28, MID, -26.9), 0.5, 1.4, 4.4, 0.3, { bars: [2, 5] })], detail);
    if (!T) { kit.material = 'stone'; ledge(g, -h, h, 7.6, 7.95, 0.22, detail); ledge(c, -cu, cu, 6.6, 6.92, 0.2, detail); }
    for (const [z, x1] of BUTT) { const a = 0.45; kit.material = 'white'; if (T && z !== BUTT[1][0] && z !== BUTT[3][0]) continue; kit.box((S + x1) / 2, z, foot, 6.9, (x1 - S) / 2, a, [false, false]); kit.material = 'stone'; kit.quad(v3(S, 7.7, z - a - 0.05), v3(S, 7.7, z + a + 0.05), v3(x1 + 0.08, 6.9, z + a + 0.05), v3(x1 + 0.08, 6.9, z - a - 0.05), v3(0.6, 1, 0)); kit.material = 'white'; for (const s of [-1, 1]) kit.tri(v3(S, 6.9, z + s * a), v3(x1, 6.9, z + s * a), v3(S, 7.66, z + s * a), v3(0, 0, s)); }
  }
  if (late) { // north: two floors, their upper windows under flat arches; the catechism rooms
    const z0 = END, z1 = -5.65, g = side(N, -1, z0, z1), u = (z: number) => on(-1, z0, z1, z), h = (z1 - z0) / 2;
    band(g, -h, h, foot, 3.9, [...[-21.4, -16.4, -11.4].map((z) => hole(u(z), 0.5, 1.9, 3.3, 0, { bars: [2, 3] })), hole(u(-30.8), 0.6, 0.3, 2.8, 0, { back: 'door', sill: false }), hole(u(-6.75), 0.55, 0.3, 2.8, 0, { back: 'door', sill: false })], detail);
    band(g, -h, h, 3.9, 7.2, [-30.8, -21.4, -16.4, -11.4, -6.75].map((z) => hole(u(z), 0.5, 4.65, 6.2, 0.2, { bars: [2, 4] })), detail);
    if (!T) { kit.material = GREY; g.block(-h, h, foot, 0.75, 0, 0.06); kit.material = 'stone'; ledge(g, -h, h, 6.86, 7.12, 0.2, detail); }
  }
  else for (const [z0, z1, h] of [[MID, -0.75, 7.65], [END, MID, 6.6]]) { const g = side(N, -1, z0, z1), u = (z1 - z0) / 2; kit.material = 'white'; g.panel(-u, u, foot, h, 0); if (!T) { kit.material = 'stone'; ledge(g, -u, u, h - 0.32, h, 0.2, detail); } }
  // (the range ends at the tower)
  if (late) { along(kit, navy, MID - 0.25, -5.65); along(kit, [[-W, 8.17], ...navy.slice(1)], -5.65, -0.75); } else along(kit, navy, MID - 0.25, -0.75);
  along(kit, chancel, END - 0.25, MID - 0.25);
  { // what shows of the front from behind at both corners of the nave, and the ends of the chancel and the sacristy over the lower roofs beside them
    kit.material = 'white'; for (const [a, b] of [[-W, -3.9], [S, W]]) facade(kit, (a + b) / 2, -0.76, 0, -1).panel(-(b - a) / 2, (b - a) / 2, foot, 8.67, 0);
    // The sacristy steps back only at its far end. Here the chancel runs to its own rear wall.
    const half = (-28 - END) / 2;
    side(S, 1, END, -28).panel(-half, half, foot, 6.9, 0);
    if (!late) under(facade(kit, S, 0, -1, 0), [[-33.75, 5.35], [-30.9, 7.4], [END, 6.75]], foot, 0);
    facade(kit, (S + 8.4) / 2, -1.77, 0, -1).panel(-(8.4 - S) / 2, (8.4 - S) / 2, 6, 8, 0); }
  // the wall between the two roofs, with its low gable, and the back of it all
  { const flip = (l: readonly P2[]): P2[] => l.map(([x, y]): P2 => [-x, y]).reverse(), under9 = (l: readonly P2[], lift: number) => l.map(([x, y], k): P2 => [k === 0 ? N : k === l.length - 1 ? S : x, y + lift]), b = facade(kit, 0, END, 0, -1);
    kit.material = 'white'; crest(facade(kit, 0, MID - 0.25, 0, -1), flip(under9(navy, 0.22)), 6.4, 0, 0.45, 'stone', detail);
    if (late) { band(b, -S, -N, foot, 3.4, [hole(-0.05, 0.42, 1.8, 2.8, 0, { bars: [3, 3] }), hole(5.3, 0.55, 0.3, 2.9, 0, { back: 'door', sill: false })], detail); band(b, -S, -N, 3.4, 6.2, [hole(-0.05, 0.42, 4.8, 5.8, 0, { bars: [3, 3] }), hole(5.3, 0.5, 4.6, 6, 0.15, { bars: [2, 3] })], detail); }
    else { // (a low passage behind the altar to the sacristy)
      kit.material = 'white'; b.panel(-S, -N, foot, 6.2, 0); const q = facade(kit, 0, -33.75, 0, -1); band(q, -S, -N, foot, 3.9, [hole(-0.05, 0.42, 1.8, 2.8, 0, { bars: [3, 3] })], detail); const g = facade(kit, N, (END - 33.75) / 2, -1, 0), h = (END + 33.75) / 2; band(g, -h, h, foot, 3.9, [hole(0, 0.5, 0.3, 2.3, 0, { back: 'door', sill: false })], detail);
      kit.material = 'white'; kit.tri(v3(N, 3.9, -33.75), v3(N, 3.9, END), v3(N, 5.2, END), v3(-1, 0, 0)); kit.material = SKIN.roof; kit.quad(v3(N - 0.3, 3.8, -34.05), v3(S, 3.8, -34.05), v3(S, 5.25, END), v3(N - 0.3, 5.25, END), v3(0, 1, -0.4)); }
    kit.material = 'white'; under(b, flip(under9(chancel, -0.05)), 6.2, 0); rood(b, 0, 9.65, 0.6, -0.12, detail, 'stone', 0.045);
    if (!T && late) { kit.material = 'stone'; for (const c of [-S, -N]) b.block(c > 0 ? c - 0.55 : c, c > 0 ? c : c + 0.55, foot, 6.6, 0, 0.08); } }

  // the chapel of Our Lady of Sorrows, behind a blind front level with the church's
  { const g = facade(kit, 6.675, -0.83, 0, 1), h = 1.725; band(g, -h, h, foot, 7.45, [hole(-0.35, 0.55, 1, 2.75, 0, { bars: [4, 6], barsOf: 'iron', back: 'dark' })], detail); kit.material = 'white'; const l = facade(kit, 8.4, -1.3, 1, 0); l.panel(-0.47, 0.47, foot, 8, 0); if (!T) { kit.material = 'stone'; ledge(g, -h, h + 0.2, 7.45, 8, 0.22, detail); } else { kit.material = 'stone'; g.panel(-h, h, 7.45, 8, 0.05); }
    kit.material = 'stone'; kit.quad(v3(4.95, 8, -0.83), v3(8.4, 8, -0.83), v3(8.4, 8, -1.77), v3(4.95, 8, -1.77), UP);
    const s = side(9.5, 1, -7.7, -1.77), k = 2.965; band(s, -k, k, foot, 6.25, [hole(1.9, 0.16, 1.85, 2.5, 0, { frame: 0.08, back: 'dark' })], detail); if (near) { kit.material = 'stone'; curlFlat(s, -0.4, 4.7, 0.62, 0.05); kit.material = 'white'; curlFlat(s, -0.4, 4.7, 0.46, 0.07); }
    kit.material = 'white'; for (const [z, nz] of [[-1.77, 1], [-7.7, -1]] as const) { const b = facade(kit, 6.675, z, 0, nz); under(b, nz > 0 ? [[-2.825, 7.8], [2.825, 6.2]] : [[-2.825, 6.2], [2.825, 7.8]], foot, 0); }
    kit.material = SKIN.roof; kit.quad(v3(S, 7.85, -1.77), v3(9.8, 6.15, -1.77), v3(9.8, 6.15, -7.95), v3(S, 7.85, -7.95), v3(0.3, 1, 0)); }

  // the sacristy across the back, with its oratory (set back a little on the east) and the wash-room (standing out on the west), all under one roof with one ridge
  { const X0 = S, X1 = 9.8, XE = 10.5, X2 = 14.5, B = -33.75, BE = -33.05, W1 = -28, WW = -26.4, RZ = -30.9, RY = 7.45, EY = 5.35, WY = 4.3, face = (a: number, b: number, z: number, nz: number) => ({ g: facade(kit, (a + b) / 2, z, 0, nz), h: (b - a) / 2, u: (x: number) => nz * (x - (a + b) / 2) });
    const lying = (u: number) => hole(u, 0.55, 3.05, 3.85, 0.18, { bars: [3, 1], frame: 0.22 }), r = face(X0, XE, B, -1), w = face(X0, X1, W1, 1), re = face(XE, X2, BE, -1), ww = face(X1, X2, WW, 1);
    band(r.g, -r.h, r.h, foot, EY, [9, 6.75, 4.65].map((x) => lying(r.u(x))), detail); band(w.g, -w.h, w.h, foot, EY, [8.65, 6.45, 4.65].map((x) => lying(w.u(x))), detail);
    band(re.g, -re.h, re.h, foot, EY, [hole(re.u(13.1), 0.6, 2.85, 3.9, 0, { bars: [3, 3] })], detail); band(ww.g, -ww.h, ww.h, foot, WY - 0.05, [hole(ww.u(12), 0.35, 2.4, 3.5, 0, { bars: [2, 2] })], detail);
    for (const x of T ? [] : [5.35, 7.5]) { kit.material = 'white'; prop(facade(kit, x, W1, 0, 1), 0.33, foot, 4.75, 4.3, 1.15, 'stone'); }
    { const m = (BE + WW) / 2, h = (WW - BE) / 2, g = facade(kit, X2, m, 1, 0), n = facade(kit, X1, (W1 + WW) / 2, -1, 0), k = (WW - W1) / 2; kit.material = 'white'; under(g, [[-h, WY - 0.05], [m - RZ, RY - 0.05], [h, EY - 0.05]], foot, 0); under(n, [[-k, EY - 0.1], [k, WY - 0.05]], foot, 0); const q = facade(kit, XE, (B + BE) / 2, 1, 0); q.panel(-0.35, 0.35, foot, EY, 0);
      if (!T) { kit.material = 'stone'; curlFlat(g, m + 27.7, 2.9, 0.46, 0.05); kit.material = 'glass'; curlFlat(g, m + 27.7, 2.9, 0.32, 0.08); kit.material = 'stone'; for (const [e, y] of [[r, EY], [w, EY], [re, EY], [ww, WY]] as const) ledge(e.g, -e.h, e.h, y - 0.3, y, 0.2, detail); } }
    const roof = (x0: number, x1: number, top: number, z: number, y: number) => { const s = Math.sign(z - RZ); kit.material = SKIN.roof; kit.quad(v3(top, RY, RZ), v3(x1, RY, RZ), v3(x1, y, z), v3(x0, y, z), v3(0, 1, s)); };
    roof(X0 - 0.5, XE, 3.2, B - 0.3, EY); roof(XE, X2 + 0.2, XE, BE - 0.3, EY); roof(X0, X1, 3.2, W1 + 0.3, EY); roof(X1, X2 + 0.2, X1, WW + 0.3, WY); kit.material = 'white'; kit.tri(v3(XE, RY, RZ), v3(XE, EY, B - 0.3), v3(XE, EY, BE - 0.3), v3(1, 0, 0));
    if (!T) for (const x of [8.85, 4.2, -0.1]) { kit.material = 'azulejo'; const b = facade(kit, x, B, 0, -1); b.panel(-0.7, 0.7, 0.7, 1.3, 0.05); kit.material = 'stone'; b.block(-0.74, 0.74, foot, 0.72, 0, 0.5); b.block(-0.76, 0.76, 1.3, 1.4, 0, 0.1); } }

  // up from the forecourt to the churchyard, between the tower and the chapel of the Calvary
  if (!T && state !== 'belfry') { kit.material = 'stone'; for (let i = 0; i < 5; i++) kit.box(-6.55 - i * 0.17, -1.2, -1.6, -0.87 + (i + 1) * 0.225, 1.5 - i * 0.17, 1.2, [false, true]); }

  const X: P2 = [-8, -4.8], Z: P2 = [-5.65, -2.45], tx = -6.4, tz = -4.05;
  if (state === 'belfry') {
    // the old bell-cote on the corner of the north range: a bell in an arch, a little gable, two urns and an iron cross
    const D: Box = [-8, -1.3, -W, -0.06], c = (D[0] - W) / 2, front = D[3];
    for (const [i, { f: g, half: h }] of boxFaces(kit, ...D).entries()) { kit.material = 'white'; g.panel(-h, h, foot, 8.75, 0); if (T || i === 1 || i === 2) continue; kit.material = GREY; for (const s of [-1, 1]) if (!(i === 0 && s > 0)) g.block(s > 0 ? h - 0.42 : -h, s > 0 ? h : -h + 0.42, foot, 7.72, 0, 0.05); kit.material = 'stone'; ledge(g, -h, h, 7.72, 8.02, 0.2, detail); if (near) ledge(g, -h, h, 8.62, 8.8, 0.12, detail); }
    kit.material = 'white'; const wingWall: P2[] = [[-10.1, 4.3], [-10.1, 4.85], [-9.95, 5.2], [-9.65, 5.35], [-9.35, 5.2], [-9.05, 4.95], [-8.75, 5.12], [-8.5, 5.7], [-8.4, 6.8]]; crest(f, T ? [wingWall[1], wingWall[8]] : wingWall, foot, -0.75, -0.35, 'stone', detail, 0.12);
    const o = (h: number): Hole => hole(0, h, 8.95, 10.6, h, { back: 'dark', frame: 0.18, deep: 0.4, sill: false });
    for (const [i, { f: g, half: h }] of boxFaces(kit, D[0] + 0.12, D[1] + 0.1, D[2] - 0.12, D[3]).entries()) { band(g, -h, h, 8.75, 11.7, i % 2 ? [] : [o(0.62)], detail); if (!T) { kit.material = 'stone'; ledge(g, -h, h, 11.7, 11.95, 0.22, detail); if (near) for (const s of [-1, 1]) g.block(s > 0 ? h - 0.3 : -h, s > 0 ? h : -h + 0.3, 8.8, 11.7, 0, 0.08); } }
    if (near) { kit.material = 'iron'; turned(kit, c, front - 0.24, [[0.36, 9.5], [0.26, 9.8], [0.2, 10.2], [0, 10.35]], 9); }
    const g = facade(kit, c, front, 0, 1); kit.material = 'white'; crest(g, [[-1.38, 11.95], [-0.5, 12.6], [0, 12.85], [0.5, 12.6], [1.38, 11.95]], 11.9, -1.1, 0, 'stone', detail);
    for (const s of [-1, 1]) urn(kit, c + s * 1.18, front - 0.4, 12, 1.05, detail); urn(kit, c, front - 0.55, 12.8, 0.7, detail); if (!T) rood(g, 0, 13.4, 1.6, -0.55, detail, 'iron', 0.02);
  } else {
    for (const [i, { f: g, half: h }] of boxFaces(kit, X[0], Z[0], X[1], Z[1]).entries()) {
      band(g, -h, h, foot, 7.95, i === 0 ? [hole(0, 0.48, 5.5, 7.1, 0.48, { bars: [2, 5], frame: 0.24 })] : [], detail); kit.material = 'white'; g.panel(-h, h, 7.95, 11.56, 0);
      band(g, -h, h, 11.56, 15.5, [hole(0, 0.6, 12.1, 14.4, 0.6, { back: 'dark', frame: 0.2, deep: 0.5 })], detail);
      if (!T) {
        kit.material = GREY; for (const s of [-1, 1]) g.block(s > 0 ? h - 0.5 : -h, s > 0 ? h : -h + 0.5, foot, 15.5, 0, 0.07);
        kit.material = 'stone'; for (const [y0, y1, o] of near ? [[7.95, 8.18, 0.16], [8.18, 8.44, 0.3], [8.44, 8.67, 0.46], [11.44, 11.62, 0.12], [15.1, 15.24, 0.12], [15.5, 15.8, 0.2], [15.8, 16.15, 0.38]] : [[8.1, 8.67, 0.42], [15.6, 16.15, 0.36]]) ledge(g, -h - o, h + o, y0, y1, o, detail);
        // a low gable to each side
        kit.material = GREY; kit.tri(g.at(-h, 16.15, 0.05), g.at(h, 16.15, 0.05), g.at(0, 16.95, 0.05), g.out); kit.material = 'stone'; for (const s of [-1, 1]) kit.beam(g.at(s * (h + 0.32), 16.2, 0.12), g.at(0, 17.02, 0.12), 0.17, 0.42, g.out);
        if (near && i === 0) { if (state === 'spire') { kit.material = 'stone'; shaped(g, 0, [[0, 9.1], [0.5, 9.75], [0.16, 9.95], [0, 10.9]], 0, 0.08); } else { kit.material = 'stone'; shaped(g, 0, [[0.5, 9.15], [0.78, 9.3], [0.72, 9.6], [0.78, 10.5], [0.72, 10.8], [0.5, 10.9]], 0, 0.06); curlFlat(g, 0, 10.05, 0.52, 0.12); kit.material = 'marble'; curlFlat(g, 0, 10.05, 0.44, 0.14); kit.material = 'dark'; g.panel(-0.018, 0.018, 10.05, 10.4, 0.16); kit.quad(g.at(0, 10.03, 0.16), g.at(0.24, 9.93, 0.16), g.at(0.25, 9.97, 0.16), g.at(0, 10.07, 0.16), g.out); } }
      } else { kit.material = 'stone'; g.panel(-h - 0.25, h + 0.25, 15.5, 16.15, 0.25); g.panel(-h - 0.25, h + 0.25, 8.1, 8.67, 0.25); kit.tri(g.at(-h - 0.34, 16.15, 0.34), g.at(h + 0.34, 16.15, 0.34), g.at(0, 17, 0.34), g.out); }
      const e = h + 0.34; kit.material = state === 'spire' ? 'stone' : SKIN.roof; for (const s of [-1, 1]) kit.tri(g.at(s * e, 16.15, 0.34), g.at(0, 17, 0.34), v3(tx, 17, tz), g.at(s, 0, 0).sub(g.at(0, 0, 0)).setY(2));
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { if (!T) { kit.material = 'stone'; kit.box(tx + sx * 1.42, tz + sz * 1.42, 16.1, 16.5, 0.2, 0.2); } urn(kit, tx + sx * 1.42, tz + sz * 1.42, 16.5, 1.3, detail); }
    if (near) { kit.material = 'iron'; for (const s of [-1, 1]) turned(kit, tx, tz + s * 1.36, [[0.4, 12.55], [0.3, 12.85], [0.22, 13.3], [0, 13.5]], 9); }
    if (state === 'spire') { kit.material = 'tile'; turned(kit, tx, tz, [[1.12 * Math.SQRT2, 16.4], [0, 19.7]], 4, Math.PI / 4); }
    const y = state === 'spire' ? 19.6 : 17; if (!T) { rood(facade(kit, tx, tz, 0, 1), 0, y - 0.1, 2, 0, detail, 'iron', 0.02, 0.14); if (near) { kit.material = 'iron'; kit.beam(v3(tx - 0.42, y + 1, tz), v3(tx + 0.4, y + 1, tz), 0.03, 0.1, UP); } }
  }
  // the lamps on the corner piers
  if (near) for (const s of [-1, 1]) { const p = f.at(s * 4.1, 3.9, 0.75); kit.material = 'iron'; kit.beam(f.at(s * 4.1, 4.3, 0.1), p.clone().setY(4.3), 0.04, 0.04, UP); turned(kit, p.x, p.z, [[0.08, 3.65], [0.17, 4.05], [0.05, 4.25], [0, 4.3]], 6); }
});
/** A round disc laid on a wall. */
function curlFlat(f: Facade, u: number, y: number, r: number, d: number, n = 18) { f.kit.fan(Array.from({ length: n }, (_, i) => f.at(u + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r, d)), f.out); }

// ---- the stair ----
const FORE = -0.87, RISE = 0.22, TREAD = 0.4, LEFT = -4.17, RIGHT = 4.5, THICK = 0.55;
/** Six flights of five steps, where each begins; the seventh is one step alone. */
const FLIGHTS = [6.05, 9.95, 13.85, 17.5, 21.5, 25.4] as const, LAST = 29.7;
/** Where one treads down the middle of it: [z of the step's edge, level below it]. */
export const OLIVAIS_STEPS: readonly P2[] = [...FLIGHTS.flatMap((z, k) => Array.from({ length: 5 }, (_, i): P2 => [z + i * TREAD, FORE - (k * 5 + i + 1) * RISE])), [LAST, FORE - 31 * RISE]];
const levelAt = (z: number) => { let y = FORE; for (const [e, l] of OLIVAIS_STEPS) if (z >= e) y = l; return y; }, FLOOR = levelAt(35);

const olivaisStair: Builder = (kit, it, land, detail) => inChurch(kit, OLIVAIS_PARTS.stair, land, (kit, ground) => {
  const T = detail === 2, near = detail === 0, low = (x0: number, x1: number, z0: number, z1: number) => Math.min(levelAt(z1), ...[z0, z1].flatMap((z) => [ground(x0, z), ground(x1, z)])) - 0.9;
  const flat = (x0: number, x1: number, z0: number, z1: number, y: number, matter = 'paving') => { kit.material = matter; kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), UP); };
  // the forecourt and the steps
  flat(-6.4, 6.4, 0, FLIGHTS[0], FORE);
  if (T) { kit.material = 'paving'; kit.quad(v3(LEFT, FORE, 6), v3(RIGHT, FORE, 6), v3(RIGHT, FLOOR, 28), v3(LEFT, FLOOR, 28), v3(0, 1, 0.3)); flat(LEFT, RIGHT, 28, 36.4, FLOOR); }
  else {
    let y = FORE; for (const [k, [z, l]] of OLIVAIS_STEPS.entries()) { const next = OLIVAIS_STEPS[k + 1]?.[0] ?? 35.45, long = next - z > 1; kit.material = GREY; kit.quad(v3(LEFT, l, z), v3(RIGHT, l, z), v3(RIGHT, y, z), v3(LEFT, y, z), v3(0, 0, 1)); flat(LEFT, RIGHT, z, next, l, long ? 'paving' : 'stone'); y = l; }
  }
  // its walls, sloping with it, between the chapels, the side arches and the gate
  const top = (z: number) => levelAt(z) + 0.92;
  for (const [x, spans] of [[LEFT - THICK, [[5.5, 10.95], [14.35, 17.7], [23.1, 26.65], [29.95, 35.5]]], [RIGHT, [[5.5, 10.85], [14.05, 17.7], [23.1, 26.55], [29.75, 35.5]]]] as const) for (const [z0, z1] of spans) {
    // (level over a landing, a slope over a flight, a little lower where the slope ends)
    const line: P2[] = [[z0, top(z0)]]; for (const z of FLIGHTS) if (z > z0 - 0.5 && z < z1) line.push([Math.max(z0 + 0.01, z - 0.1), top(z - 0.2)], [Math.min(z1 - 0.01, z + 1.9), top(z + 1.9) + 0.12], [Math.min(z1 - 0.005, z + 1.95), top(z + 1.9)]); line.push([z1, top(z1)]);
    const foot = low(x, x + THICK, z0, z1), g = facade(kit, x + THICK, 0, 1, 0), l = T ? [line[0], line[line.length - 1]] : line; kit.material = 'white'; crest(g, l.map(([z, y]): P2 => [-z, y]).reverse(), foot, -THICK, 0, 'stone', detail, 0.12);
  }
  // the forecourt's own walls, from the two upper chapels on, tiles on their inner side
  for (const s of [-1, 1]) { const g = facade(kit, s * 6.4, 4.8, -s, 0), top = FORE + 0.92; kit.material = 'white'; crest(g, [[-0.7, top], [0.7, top]], low(s * 6.4, s * 6.9, 4.1, 5.5), -0.5, 0, 'stone', detail, 0.12); if (near) { kit.material = 'azulejo'; g.panel(-0.7, 0.7, FORE + 0.02, top - 0.14, 0.02); } }
  // low walls closing the forecourt beside the stair
  if (!T) for (const [a, b] of [[RIGHT + THICK - 0.05, 6.4], [-6.4, LEFT - THICK + 0.05]]) { kit.material = 'white'; const g = facade(kit, 0, 5.5, 0, 1); crest(g, [[a, FORE + 0.92], [b, FORE + 0.92]], low(a, b, 4.9, 5.6), -0.5, 0, 'stone', detail, 0.12); }

  // the two arches half way down, a way out to each side
  const landing = FORE - 20 * RISE, m = 20.45;
  for (const s of [-1, 1]) {
    const x = s < 0 ? LEFT : RIGHT, inner = facade(kit, x, m, -s, 0), outer = facade(kit, x + s * 0.62, m, s, 0), foot = low(x, x + s * 0.7, 17.7, 23.1), way: Opening = { u: 0, half: 1.02, y0: landing, spring: landing + 1.75, rise: 1.02 }, H = 2.68, C = -2.02;
    for (const g of [inner, outer]) {
      kit.material = 'white'; if (T) { g.panel(-H, H, foot, C, 0); kit.material = 'dark'; g.fill(way, 0.06, 2); continue; }
      g.wall(-H, H, foot, C, [way], near ? 10 : 4, { depth: 0.31, reveal: 'white' }); kit.material = 'stone'; g.surround(way, 0.22, 0.06, near ? 10 : 4); for (const e of [-1, 1]) g.block(e > 0 ? 1.02 : -1.28, e > 0 ? 1.28 : -1.02, way.spring - 0.16, way.spring, 0, 0.12);
      ledge(g, -H - 0.05, H + 0.05, C - 0.2, C, 0.12, detail); curl(g, -0.62, C + 0.36, 0.2, 0, detail, 0.08); curl(g, 0.62, C + 0.36, 0.2, 0, detail, 0.08);
    }
    if (T) continue;
    kit.material = 'white'; for (const e of [-1, 1]) { const q = facade(kit, x + s * 0.31, m + e * H, 0, e); q.panel(-0.31, 0.31, foot, C, 0); } flat(Math.min(x, x + s * 0.62), Math.max(x, x + s * 0.62), 17.7, 23.1, C, 'stone'); flat(Math.min(x, x + s * 0.62), Math.max(x, x + s * 0.62), 19.4, 21.5, landing + 0.015);
    kit.material = 'white'; crest(outer, both([[0, C + 0.98], [0.26, C + 0.96], [0.32, C + 0.74], [0.6, C + 0.6], [0.85, C + 0.34], [1.18, C + 0.22], [1.3, C]]), C - 0.02, -0.55, -0.07, 'stone', detail, 0.12);
    const p = outer.at(0, 0, -0.31); kit.material = 'stone'; if (near) turned(kit, p.x, p.z, [[0.24, C + 0.96], [0.12, C + 1.06], [0.21, C + 1.22], [0.15, C + 1.38], [0, C + 1.43]], 8); rood(outer, 0, C + 1.36, 0.86, -0.31, detail, 'stone', 0.045);
    for (const e of [-1, 1]) { const q = outer.at(e * 1.95, 0, -0.31); if (near) { kit.material = 'stone'; kit.box(q.x, q.z, C, C + 0.22, 0.27, 0.27); } spike(kit, q.x, q.z, C + 0.2, 1.3, 0.26, detail); }
  }
  // out of the southern arch a stair down to both hands, out of the northern one a straight one: as many steps as the slope asks for
  if (!T) {
    const R = 0.19, G = 0.34, xa = RIGHT + 0.62, xb = 7.3, steps = (n: number, put: (i: number, y: number) => void) => { for (let i = 0; i < n; i++) put(i, landing - (i + 1) * R); };
    kit.material = GREY; kit.box((xa + xb) / 2, m, low(xa, xb, 19.4, 21.5), landing, (xb - xa) / 2, 1.05, [false, true]);
    const many = (gx: number, gz: number, dz: number, dx: number) => { let n = 1; while (n < 13 && landing - (n + 1) * R > ground(gx + dx * n * G, gz + dz * n * G) + 0.02) n++; return n; };
    for (const e of [-1, 1]) { const n = Math.min(8, many(6.2, m + e * 1.05, e, 0)); steps(n, (i, y) => { const z = m + e * (1.05 + (i + 0.5) * G); kit.material = GREY; kit.box((xa + xb) / 2, z, Math.min(y, ground(xa, z), ground(xb, z)) - 0.8, y, (xb - xa) / 2, G / 2 + 0.005, [false, true]); }); if (near) { kit.material = 'iron'; const g = facade(kit, xb - 0.06, m, 1, 0), end = 1.05 + n * G; for (let i = 0; i <= n + 3; i++) { const t = Math.min(end, i * 0.4), u = -e * t, y = landing - Math.max(0, t - 1.05) / G * R; g.panel(u - 0.014, u + 0.014, y - 0.05, y + 0.88, 0); } for (const [t0, t1] of [[0, 1.05], [1.05, end]]) kit.beam(g.at(-e * t0, landing - Math.max(0, t0 - 1.05) / G * R + 0.9, 0), g.at(-e * t1, landing - Math.max(0, t1 - 1.05) / G * R + 0.9, 0), 0.05, 0.05, UP); } }
    const n = many(LEFT - 0.62, m, 0, -1); steps(n, (i, y) => { const x = LEFT - 0.62 - (i + 0.5) * G; kit.material = GREY; kit.box(x, m, Math.min(y, ground(x, m - 1), ground(x, m + 1)) - 0.8, y, G / 2 + 0.005, 1.02, [false, true]); });
    // its white cheeks, sloping with it (engraving of 1868, photograph of 1884)
    for (const e of [-1, 1]) { const x0 = LEFT - 0.62, x1 = x0 - n * G - 0.15, z = m + e * 1.16, out = v3(0, 0, e), y0 = landing + 0.4, y1 = landing - n * R + 0.4, g = low(x1, x0, z - 0.2, z + 0.2) - 0.8; for (const [d, w] of [[0.14, 1], [-0.14, -1]]) { kit.material = 'white'; kit.quad(v3(x0, g, z + e * d), v3(x1, g, z + e * d), v3(x1, y1, z + e * d), v3(x0, y0, z + e * d), out.clone().multiplyScalar(w)); } kit.quad(v3(x1, g, z - 0.14), v3(x1, g, z + 0.14), v3(x1, y1, z + 0.14), v3(x1, y1, z - 0.14), v3(-1, 0, 0)); kit.material = 'stone'; kit.quad(v3(x0, y0, z - 0.14), v3(x0, y0, z + 0.14), v3(x1, y1, z + 0.14), v3(x1, y1, z - 0.14), v3(-0.5, 1, 0)); }
  }

  // the gate: three arches, a curved wall sweeping down from it on both hands, a niche with the saint on top
  const B = 35.45, F = 36.4, f = facade(kit, 0, F, 0, 1), b = facade(kit, 0, B, 0, -1), PIER = -7.9, IMP = -5.35, TOP = -3.45, arcs: Opening[] = [[-2.755, 1.075], [0.405, 1.275], [3.63, 1.14]].map(([u, half]) => ({ u, half, y0: PIER - 0.6, spring: IMP, rise: half })), E: P2 = [-4.25, 5.2], foot = Math.min(PIER - 1, footOf(ground, [-6.5, B, 7.3, F]));
  if (T) for (const g of [f, b]) { const s = g === f ? 1 : -1; kit.material = 'white'; g.panel(s > 0 ? E[0] : -E[1], s > 0 ? E[1] : -E[0], foot, TOP + 0.3, 0); g.panel(s > 0 ? -2 : -2.8, s > 0 ? 2.8 : 2, TOP, -1.7, -0.3); kit.material = 'dark'; for (const o of arcs) g.fill({ ...o, u: o.u * s }, 0.06, 3); }
  else {
    for (const g of [f, b]) {
      const s = g === f ? 1 : -1, own = arcs.map((o) => ({ ...o, u: o.u * s })).sort((p, q) => p.u - q.u), n = near ? 14 : 6, ends: P2 = s > 0 ? E : [-E[1], -E[0]];
      kit.material = 'white'; g.wall(ends[0], ends[1], foot, TOP, own, n, { depth: 0.475, reveal: 'stone' });
      for (const o of own) {
        kit.material = 'stone'; g.surround({ ...o, y0: IMP }, 0.27, 0.07, n, false);
        for (const e of [-1, 1]) { const u = o.u + e * o.half, w = 0.42, q = (a: number, c: number, y0: number, y1: number, d: number) => g.block(e > 0 ? u + a : u - c, e > 0 ? u + c : u - a, y0, y1, 0, d); kit.material = 'stone'; q(0, w, foot, IMP - 0.3, 0.08); if (near) { q(-0.06, w + 0.03, PIER, PIER + 0.42, 0.16); q(-0.03, w, PIER + 0.42, PIER + 0.62, 0.12); q(-0.03, w, IMP - 0.72, IMP - 0.66, 0.11); q(-0.06, w + 0.02, IMP - 0.3, IMP - 0.14, 0.13); q(-0.11, w + 0.05, IMP - 0.14, IMP, 0.19); } else q(-0.08, w, IMP - 0.25, IMP, 0.15); }
        if (near) { g.block(o.u - 0.17, o.u + 0.17, IMP + o.half - 0.06, IMP + o.half + 0.42, 0, 0.17); const w = o.half + 0.2, y = -3.86; for (const e of [-1, 1]) { g.panel(Math.min(o.u + e * 0.3, o.u + e * w), Math.max(o.u + e * 0.3, o.u + e * w), y, y + 0.05, 0.03); g.panel(o.u + e * w - 0.025, o.u + e * w + 0.025, IMP + 0.5, y, 0.03); } }
      }
      kit.material = 'stone'; if (near) ledge(g, ends[0], ends[1], -3.72, -3.6, 0.08, detail); for (const [y0, y1, d] of near ? [[TOP, TOP + 0.13, 0.12], [TOP + 0.13, TOP + 0.3, 0.24]] : [[TOP, TOP + 0.3, 0.22]]) ledge(g, ends[0] - d, ends[1] + d, y0, y1, d, detail);
    }
    for (const [x, s] of [[E[0], -1], [E[1], 1]]) { const g = facade(kit, x, (B + F) / 2, s, 0); kit.material = 'white'; g.panel(-0.475, 0.475, foot, TOP, 0); kit.material = 'stone'; ledge(g, -0.7, 0.7, TOP + 0.05, TOP + 0.3, 0.24, detail); }
    kit.material = 'stone'; kit.quad(v3(E[0] - 0.24, TOP + 0.3, B - 0.24), v3(E[1] + 0.24, TOP + 0.3, B - 0.24), v3(E[1] + 0.24, TOP + 0.3, F + 0.24), v3(E[0] - 0.24, TOP + 0.3, F + 0.24), UP);
    // the wall over the cornice, in curves between its four piers
    const Y = TOP + 0.3, M = 0.42, far: P2[] = [[3.85, Y + 0.5], [3.78, Y + 0.68], [3.55, Y + 0.78], [3.34, Y + 0.64], [3.12, Y + 0.42], [2.8, Y + 0.32], [2.5, Y + 0.44], [2.28, Y + 0.78], [2.16, Y + 1.12], [1.95, Y + 1.24], [1.3, Y + 1.24], [1.16, Y + 1.3], [0.92, Y + 1.26], [0.76, Y + 1.1], [0.46, Y + 1.12], [0.4, Y + 1.4], [0.46, Y + 1.6], [0.38, Y + 1.74], [0, Y + 1.78]];
    kit.material = 'white'; crest(f, both([...far].reverse(), M), Y - 0.02, -0.72, -0.24, 'stone', detail, 0.14);
    for (const s of [-1, 1]) {
      kit.material = 'stone'; f.block(M + s * 1.6 - 0.28, M + s * 1.6 + 0.28, Y, Y + 1.12, -0.76, -0.18); if (near) f.block(M + s * 1.6 - 0.35, M + s * 1.6 + 0.35, Y + 1.12, Y + 1.23, -0.83, -0.11); spike(kit, M + s * 1.6, F - 0.48, Y + (near ? 1.22 : 1.1), near ? 1.24 : 1.36, 0.22, detail);
      const x = s < 0 ? -3.76 : 4.72; kit.material = 'stone'; f.block(x - 0.38, x + 0.38, Y, Y + 0.54, -0.86, -0.1); if (near) { f.block(x - 0.44, x + 0.44, Y + 0.54, Y + 0.65, -0.92, -0.04); kit.quad(f.at(x - 0.22, Y + 0.28, -0.07), f.at(x, Y + 0.08, -0.07), f.at(x + 0.22, Y + 0.28, -0.07), f.at(x, Y + 0.48, -0.07), f.out); } spike(kit, x, F - 0.48, Y + (near ? 0.64 : 0.52), near ? 1.44 : 1.56, 0.3, detail);
      curl(f, M + s * 3.55, Y + 0.44, 0.23, -0.24, detail); curl(f, M + s * 2.1, Y + 1.02, 0.2, -0.24, detail, 0.08); curl(f, M + s * 1.08, Y + 1.02, 0.2, -0.24, detail, 0.08);
    }
    // the niche with Saint Anthony, the ball and the cross
    kit.material = 'stone'; shaped(f, M, [[0.5, Y], [0.7, Y + 0.12], [0.56, Y + 0.45], [0.7, Y + 0.85], [0.5, Y + 1.05], [0.42, Y + 1.4], [0.48, Y + 1.72]], -0.24, -0.12); const o: Opening = { u: M, half: 0.27, y0: Y + 0.1, spring: Y + 0.92, rise: 0.27 };
    kit.material = 'dark'; f.fill(o, -0.1, near ? 8 : 4); if (near) { kit.material = 'stone'; f.surround(o, 0.1, -0.02, 8); const p = f.at(M, 0, -0.06); kit.material = 'plaster'; turned(kit, p.x, p.z, [[0.17, Y + 0.1], [0.12, Y + 0.5], [0.15, Y + 0.72], [0.05, Y + 0.8], [0.08, Y + 0.9], [0, Y + 1.02]], 6); }
    kit.material = 'stone'; f.block(M - 0.3, M + 0.3, Y + 1.8, Y + 1.92, -0.76, -0.2); const c = f.at(M, 0, -0.48); turned(kit, c.x, c.z, near ? [[0.3, Y + 1.92], [0.15, Y + 2.02], [0.13, Y + 2.08], [0.17, Y + 2.14], [0.21, Y + 2.28], [0.17, Y + 2.42], [0, Y + 2.5]] : [[0.2, Y + 1.92], [0.25, Y + 2.3], [0, Y + 2.54]], near ? 10 : 5); rood(f, M, Y + 2.46, 1.27, -0.48, detail, 'stone', 0.055);
    // the wings
    for (const s of [-1, 1]) {
      const a = s < 0 ? -E[0] : E[1], line: P2[] = [[a, TOP], [a + 0.07, -4], [a + 0.2, -4.5], [a + 0.42, -4.88], [a + 0.66, -5], [a + 0.68, -5.3], [a + 0.72, -5.85], [a + 0.88, -6.2], [a + 1.2, -6.38], [a + 1.52, -6.3], [a + 1.64, -6.02], [a + 1.82, -5.82], [a + 2.02, -5.84], [a + 2.15, -6.05], [a + 2.18, -6.4]];
      kit.material = 'white'; crest(f, s > 0 ? line : line.map(([u, y]): P2 => [-u, y]).reverse(), foot, -0.8, -0.12, 'stone', detail, 0.16); curl(f, s * (a + 1.88), -6.12, 0.3, -0.12, detail); curl(b, -s * (a + 1.88), -6.12, 0.3, -0.15, detail);
    }
  }
  // steps up to it from the square, and the rounded kerb before it
  if (!T) { flat(-3.83, 4.77, B, F + 0.02, FLOOR); kit.material = GREY; f.block(-4.35, 5.3, foot, PIER, -0.95, 0.42); f.block(-4.6, 5.55, foot, PIER - 0.18, -0.95, 0.8);
    const y = PIER - 0.42, n = near ? 6 : 2, edge: P2[] = [...Array.from({ length: n + 1 }, (_, i): P2 => { const a = Math.PI * (1 - i / n / 2); return [-4.9 + Math.cos(a) * 1.8, 1 + Math.sin(a) * 1.5]; }), ...Array.from({ length: n + 1 }, (_, i): P2 => { const a = Math.PI / 2 * (1 - i / n); return [5.7 + Math.cos(a) * 1.8, 1 + Math.sin(a) * 1.5]; })], ringed: P2[] = [[-6.7, -0.3], ...edge, [7.5, -0.3]];
    kit.material = 'cobbles'; kit.fan(ringed.map(([u, d]) => f.at(u, y, d)), UP); kit.material = GREY; for (let i = 1; i < ringed.length; i++) { const [p, q] = [ringed[i - 1], ringed[i]]; kit.quad(f.at(p[0], foot, p[1]), f.at(q[0], foot, q[1]), f.at(q[0], y, q[1]), f.at(p[0], y, p[1]), f.at((p[0] + q[0]) / 2 - 0.4, 0, (p[1] + q[1]) / 2).sub(f.at(0, 0, -2))); } }
});

/** One of the six chapels of the Passion, its front to the stair: a square window with a grille, framed with tiles (the two on the forecourt have a door), a slit to each side, a steep roof of glazed tiles, four pyramids. look.eaves: over its landing; `door`; `props`: the buttresses the plan of 1962 gives it, 'west' or 'south'. */
const olivaisPasso: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, E = Number(it.look?.eaves ?? 2.6), T = detail === 2, near = detail === 0, foot = footOf(ground, [-X, -d, X, 0]), door = !!it.look?.door;
  for (const [i, { f, half }] of boxFaces(kit, -X, -d, X, 0).entries()) {
    const slit = hole(0, 0.13, E - 1.25, E - 0.5, 0, { frame: 0.09, back: 'dark', deep: 0.25 });
    if (i === 0) {
      band(f, -half, half, foot, E, [door ? hole(0, 0.55, 0.05, 2.05, 0, { back: 'dark', frame: 0.13, deep: 0.3, bars: [6, 5], barsOf: 'iron', sill: false }) : hole(0, 0.5, 0.95, 2.05, 0, { back: 'dark', frame: 0.13, deep: 0.3, bars: [5, 4], barsOf: 'iron' })], detail);
      if (near) { kit.material = 'azulejo'; const a = (door ? 0.55 : 0.5) + 0.13; f.panel(-a - 0.26, -a, 1.4, 2.42, 0.02); f.panel(a, a + 0.26, 1.4, 2.42, 0.02); f.panel(-a, a, 2.18, 2.42, 0.02); if (door) for (const s of [-1, 1]) f.panel(s < 0 ? -half + 0.1 : a, s < 0 ? -a : half - 0.1, 0.06, 0.95, 0.02); else f.panel(-a, a, 0.06, 0.82, 0.02); }
    } else band(f, -half, half, foot, E, i === 2 ? [] : [slit], detail);
    if (!T) { kit.material = 'white'; ledge(f, -half - 0.1, half + 0.1, E - 0.18, E, 0.14, detail); }
  }
  const at4 = (o: number, y: number) => [v3(-X - o, y, -d - o), v3(X + o, y, -d - o), v3(X + o, y, o), v3(-X - o, y, o)], tip = v3(0, h - 0.4, -d / 2);
  kit.material = 'tileGlazed'; const [r0, r1] = [at4(0.3, E), at4(-0.42, E + 0.34)]; if (!T) { kit.loft(r0, r1); kit.material = 'stone'; kit.quad(r0[0], r0[1], r0[2], r0[3], DOWN); kit.material = 'tileGlazed'; }
  for (let i = 0; i < 4; i++) { const [a, b] = T ? [r0[i], r0[(i + 1) % 4]] : [r1[i], r1[(i + 1) % 4]]; kit.tri(a, b, tip, v3((a.x + b.x) / 2, 0.6, (a.z + b.z) / 2 + d / 2)); }
  if (T) return;
  kit.material = 'stone'; turned(kit, 0, -d / 2, near ? [[0.09, h - 0.5], [0.05, h - 0.36], [0.13, h - 0.22], [0.1, h - 0.1], [0, h]] : [[0.1, h - 0.45], [0.1, h - 0.2], [0, h]], near ? 7 : 4);
  for (const sx of [-1, 1]) for (const z of [-0.24, -d + 0.24]) { if (near) { kit.material = 'stone'; kit.box(sx * (X - 0.24), z, E + 0.05, E + 0.42, 0.24, 0.24); } spike(kit, sx * (X - 0.24), z, E + 0.4, 1.15, 0.24, detail); }
  // on the slope side what props the two upper ones: Calvary a pier to the west at its outer corner; the Descent one straight out of its back and a long one cornerwise
  const k = Math.SQRT1_2; kit.material = 'white';
  if (it.look?.props === 'west') prop(facade(kit, -X, -d + 0.33, -1, 0), 0.33, foot, E - 1.9, E - 2.2, 1);
  if (it.look?.props === 'south') { prop(facade(kit, 0, -d, 0, -1), 0.4, foot, E - 0.5, E - 2, 1.1); prop(facade(kit, X - 0.2, -d + 0.2, k, -k), 0.38, foot, E - 0.25, E - 3.2, 2.1); }
};

// ---- round the church ----
/** The way to the new cemetery, up the slope beside the stair: five flights of five low steps between whitewashed cheeks, each flight's foot [x, z]. The first three are on both photographs of the 1930s, the rest follow its line on today's map (Escada Cemitério de Santo António dos Olivais) and the hill. */
export const OLIVAIS_WAY = { foot: -8.3, rise: 0.18, tread: 0.36, half: 2.05, at: [[-9.8, 32.4], [-11.8, 26.6], [-14.7, 20.9], [-18.2, 15.3], [-22.1, 9.9], [-26.6, 3.4]] as readonly P2[] } as const;
const olivaisWay: Builder = (kit, it, land, detail) => inChurch(kit, OLIVAIS_PARTS.way, land, (kit, ground) => {
  const { foot, rise, tread, half, at: nodes } = OLIVAIS_WAY, T = detail === 2, near = detail === 0;
  for (let k = 0; k < 5; k++) {
    const [a, b] = [nodes[k], nodes[k + 1]], X = (z: number) => mix(a[0], b[0], (a[1] - z) / (a[1] - b[1])), y0 = foot + k * 5 * rise, y1 = y0 + 5 * rise, z0 = a[1], z1 = z0 - 4 * tread, z2 = b[1];
    const cross = (p: number, q: number, h0: number, h1: number, matter: string) => { kit.material = matter; kit.quad(v3(X(p) - half, h0, p), v3(X(p) + half, h0, p), v3(X(q) + half, h1, q), v3(X(q) - half, h1, q), h0 === h1 ? UP : v3(0, 0.2, 1)); };
    if (near) for (let i = 0; i < 5; i++) { const z = z0 - i * tread, y = y0 + i * rise; cross(z, z, y - (i ? 0 : 0.5), y + rise, GREY); if (i < 4) cross(z, z - tread, y + rise, y + rise, 'stone'); } else cross(z0, z1, y0, y1, GREY);
    cross(z1, z2, y1, y1, 'setts'); if (T) continue;
    const l = Math.hypot(a[0] - b[0], a[1] - b[1]), dir: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], L = 2.5;
    for (const s of [-1, 1]) { // a cheek: level behind, down with the steps, its edge to the ground
      const x = X(z0) + s * (half + 0.18) - dir[0] * 0.4, z = z0 - dir[1] * 0.4, end = [x + dir[0] * L, z + dir[1] * L], low = Math.min(y0, ground(x, z), ground(end[0], end[1])) - 0.6, f = facade(kit, x - dir[1] * 0.16, z + dir[0] * 0.16, -dir[1], dir[0]); kit.material = 'white';
      crest(f, [[0, y0 + 0.5], [0.3, y0 + 0.5], [L - 0.3, y1 + 0.55], [L, y1 + 0.55]], low, -0.32, 0, 'stone', detail, 0.08);
      const [p, q] = [v3(X(z1) + s * half, y1, z1), v3(X(z2) + s * half, y1, z2)], g = Math.min(ground(p.x, p.z), ground(q.x, q.z)); if (g < y1 - 0.1) { kit.material = 'rough'; kit.quad(p, q, q.clone().setY(g - 0.8), p.clone().setY(g - 0.8), v3(s, 0, 0)); }
    }
  }
});

/** The churchyard's paving on its terrace; its parapets are in data/walls.json. look: `level` of the yard over the floor of the church, `fore` (with a yard before the older, shorter church, and steps up to it), `cistern`, `benches` ('tiled' or 'plain'), `rail` (on the low wall of the graves), `of` what it is made. */
export const OLIVAIS_YARD: readonly P2[] = [[-20.9, 0], [-19.6, -47.6], [-5.6, -50.2], [30, -54], [23.7, -33.75], [16.9, -7.5], [9.2, -7.5], [9.2, 0]];
const olivaisTerrace: Builder = (kit, it, land, detail) => inChurch(kit, OLIVAIS_PARTS.terrace, land, (kit, ground) => {
  const y = Number(it.look?.level ?? 0.3), p = ([x, z]: P2) => v3(x, y, z), [a, b, , d, e, g] = OLIVAIS_YARD, sheet = (...q: P2[]) => kit.fan(q.map(p), UP); kit.material = String(it.look?.of ?? 'gravel');
  sheet(a, [-7.5, 0], [-7.5, -49.8], b); sheet([-7.5, -33.7], [23.7, -33.7], d, OLIVAIS_YARD[2], [-7.5, -49.8]); sheet([3.5, -7.5], g, e, [3.5, -33.7]);
  if (it.look?.fore) { sheet([-7.5, 0], [-7.5, -8], [9.2, -8], [9.2, 0]); if (detail < 2) { kit.material = GREY; for (let i = 0; i < 5; i++) kit.box(0, 0.2 + i * 0.36, Math.min(y - 1, ground(0, 2)) - 0.4, y - 0.03 - (i + 1) * 0.17, 2.6, 0.2, [false, true]); } }
  // what holds it up where the hill falls away: a wall under its edge
  const n = OLIVAIS_YARD.length, long = detail ? 60 : 7; for (let i = 0; i < n; i++) {
    const [q, w] = [OLIVAIS_YARD[i], OLIVAIS_YARD[(i + 1) % n]], l = Math.hypot(w[0] - q[0], w[1] - q[1]), m = Math.ceil(l / long); if (i === 6) continue; kit.material = 'limeOld';
    for (let k = 0; k < m; k++) { const [s, t] = [[k / m, (k + 1) / m].map((c): P2 => [mix(q[0], w[0], c), mix(q[1], w[1], c)])].flat(), [h0, h1] = [s, t].map(([x, z]) => Math.min(y - 0.2, ground(x, z)) - 1); kit.quad(v3(s[0], h0, s[1]), v3(t[0], h1, t[1]), v3(t[0], y, t[1]), v3(s[0], y, s[1]), v3(q[1] - w[1], 0, w[0] - q[0]).negate()); }
  }
  if (detail) return;
  if (it.look?.cistern) { kit.material = 'stone'; kit.box(0.8, -39, -0.3, 0.95, 0.75, 0.75, [false, false]); kit.quad(v3(0.05, 0.95, -39.75), v3(1.55, 0.95, -39.75), v3(1.55, 0.95, -38.25), v3(0.05, 0.95, -38.25), UP); kit.material = 'dark'; kit.quad(v3(0.35, 0.97, -39.45), v3(1.25, 0.97, -39.45), v3(1.25, 0.97, -38.55), v3(0.35, 0.97, -38.55), UP); }
  // seats along the parapet with tiles at their backs
  if (it.look?.benches) for (const [q, w, from] of [[a, b, 1.2], [b, OLIVAIS_YARD[2], 1]] as [P2, P2, number][]) {
    const l = Math.hypot(w[0] - q[0], w[1] - q[1]), m = Math.floor((l - from) / 4.3), dir: P2 = [(w[0] - q[0]) / l, (w[1] - q[1]) / l], f = facade(kit, q[0] - dir[1] * 0.32, q[1] + dir[0] * 0.32, -dir[1], dir[0]);
    for (let k = 0; k < m; k++) { const c = from + k * 4.3, u = c + 3.7; kit.material = 'stone'; f.block(c, u, y - 0.05, y + 0.45, 0, 0.42); if (it.look.benches === 'tiled') { kit.material = 'azulejo'; f.panel(c, u, y + 0.45, y + 0.95, 0.02); } }
  }
  if (it.look?.rail) { // iron on the low wall between yard and graves
    kit.material = 'iron'; const f = facade(kit, 0, -33.95, 0, -1); for (const [x0, x1] of [[10.8, 14.9], [16.7, 23.6]]) { const n = Math.round((x1 - x0) / 0.3); for (let i = 0; i <= n; i++) { const u = -(x0 + (x1 - x0) * i / n); f.panel(u - 0.013, u + 0.013, 1.35, 2.6, 0); } for (const h of [1.5, 2.5]) kit.beam(f.at(-x0, h, 0), f.at(-x1, h, 0), 0.04, 0.04, UP); }
  }
});

/** The chapel on the place of the saint's cell. look.state: 'plain' (after the fire of 1851) or 'gothic' (António Augusto Gonçalves, 1890s). */
const olivaisSaint: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, T = detail === 2, near = detail === 0, foot = footOf(ground, [-X, -d, X, 0]);
  if (it.look?.state === 'plain') {
    const E = 4.1; for (const [i, { f, half }] of boxFaces(kit, -X, -d, X, 0).entries()) { band(f, -half, half, foot, 2.55, i ? [] : [hole(0, 0.62, 0.3, 1.65, 0.62, { back: 'door', sill: false })], detail); kit.material = 'white'; f.panel(-half, half, 2.55, E, 0); if (!T) { kit.material = 'stone'; ledge(f, -half, half, E - 0.2, E, 0.18, detail); } if (!i && !T) { kit.material = 'stone'; curlFlat(f, 0, 3.25, 0.42, 0.05); kit.material = 'glass'; curlFlat(f, 0, 3.25, 0.28, 0.08); } }
    // a roof hollow like a bell
    const at4 = (o: number, y: number) => [v3(-X - o, y, -d - o), v3(X + o, y, -d - o), v3(X + o, y, o), v3(-X - o, y, o)], r = [at4(0.45, E - 0.05), at4(-0.2, E + 0.3), at4(-0.95, E + 0.95)]; kit.material = SKIN.roof; kit.loft(r[0], r[1]); kit.loft(r[1], r[2]);
    const tip = v3(0, h - 0.15, -d / 2); for (let i = 0; i < 4; i++) { const [a, b] = [r[2][i], r[2][(i + 1) % 4]]; kit.tri(a, b, tip, v3((a.x + b.x) / 2, 0.6, (a.z + b.z) / 2 + d / 2)); }
    rood(facade(kit, 0, -d / 2, 0, 1), 0, h - 0.25, 0.8, 0, detail, 'iron', 0.02); return;
  }
  const E = 7.1, A = h, f = facade(kit, 0, 0, 0, 1), lancet = (u: number): Hole => hole(u, 0.24, 2.9, 5, 0.5, { frame: 0.12, deep: 0.25 }), door = hole(0, 0.65, 0.3, 2.2, 1, { back: 'door', frame: 0.2, deep: 0.5, sill: false });
  band(f, -X, X, foot, 2.7, [], detail, 'stone'); // (the door stands in a moulded arch of its own over this wall)
  band(f, -X, X, 2.7, 5.7, [lancet(-1.72), lancet(1.72)], detail, 'stone'); kit.material = 'stone'; f.panel(-X, X, 5.7, E, 0); kit.tri(f.at(-X, E, 0), f.at(X, E, 0), f.at(0, A - 0.2, 0), f.out);
  if (T) { kit.material = 'door'; f.fill(door, 0.12, 2); }
  else {
    // the portal, three mouldings deep under a pointed hood; a hood over each lancet
    const n = near ? 10 : 4; kit.material = 'stone'; f.block(-1.42, 1.42, foot, 0.34, 0, 0.42); for (const [g, o] of [[0.6, 0.1], [0.4, 0.2], [0.2, 0.3]]) { kit.material = g === 0.4 ? 'stone' : 'stoneOld'; f.surround({ ...door, half: 0.65 + g, rise: 1 + g * 1.3 }, 0.2, 0.42 - o + 0.02, n); } kit.material = 'door'; f.fill(door, 0.04, n); kit.material = 'stone'; f.surround(door, 0.2, 0.09, n);
    if (near) for (const u of [-1.72, 1.72]) f.surround({ u, half: 0.42, y0: 5.2, spring: 5.2, rise: 0.36 }, 0.1, 0.1, 6, false);
    curlFlat(f, 0, 6.5, 0.98, 0.07); kit.material = 'glass'; curlFlat(f, 0, 6.5, 0.8, 0.1); if (near) { kit.material = 'stone'; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; kit.beam(f.at(0, 6.5, 0.13), f.at(Math.cos(a) * 0.82, 6.5 + Math.sin(a) * 0.82, 0.13), 0.07, 0.06, f.out); } curlFlat(f, 0, 6.5, 0.2, 0.17, 10); }
    // buttresses set cornerwise, in two stages, each with a sloping head
    for (const s of [-1, 1]) for (const z of [0]) { const c = v3(s * (X - 0.1), 0, z - 0.1), dir = v3(s, 0, 1).normalize(), across = v3(-dir.z, 0, dir.x); for (const [y0, y1, o] of [[foot, 3.4, 1.05], [3.4, 5.9, 0.7]]) { const g = facade(kit, c.x, c.z, dir.x, dir.z); kit.material = 'stone'; g.block(-0.3, 0.3, y0, y1, 0, o); kit.quad(g.at(-0.3, y1 + 0.5, 0.15), g.at(0.3, y1 + 0.5, 0.15), g.at(0.3, y1, o), g.at(-0.3, y1, o), dir.clone().setY(1)); for (const k of [-0.3, 0.3]) kit.tri(g.at(k, y1, 0), g.at(k, y1, o), g.at(k, y1 + 0.5, 0.15), across.clone().multiplyScalar(-Math.sign(k))); } }
  }
  for (const s of [-1, 1]) { const g = facade(kit, s * X, -d / 2, s, 0); kit.material = 'stone'; g.panel(-d / 2, d / 2, foot, E, 0); if (near) kit.beam(g.at(s * -(d / 2 - 0.5), 6.6, -0.1), g.at(s * -(d / 2 - 0.5), 6.7, 0.65), 0.18, 0.2, UP); /* (blind, with a gargoyle) */ if (!T) { kit.material = 'stone'; ledge(g, -d / 2, d / 2, E - 0.3, E, 0.18, detail); } }
  // (behind the front the roof goes on into the wall of the church)
  const back = -d - 0.4; kit.material = SKIN.roof; for (const s of [-1, 1]) kit.quad(v3(s * (X + 0.25), E - 0.05, -0.35), v3(0, A - 0.5, -0.35), v3(0, A - 0.5, back), v3(s * (X + 0.25), E - 0.05, back), v3(s, 1, 0));
  kit.material = 'stone'; kit.tri(v3(-X, E, back), v3(X, E, back), v3(0, A - 0.52, back), v3(0, 0, -1)); crest(f, [[-X - 0.12, E - 0.1], [0, A - 0.1], [X + 0.12, E - 0.1]], E - 0.12, -0.36, 0.02, 'stone', detail, 0.22); if (near) for (const s of [-1, 1]) f.block(s * X - 0.22, s * X + 0.22, E - 0.35, E + 0.1, -0.3, 0.12); rood(f, 0, A - 0.15, 0.95, -0.17, detail, 'stone', 0.05);
};

/** The chapel of the Crib by the churchyard's southern wall: a small one under a gable cut off by its cross, a round-arched door between pilasters, tiles along the foot of its front (SIPA). */
const olivaisCrib: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, E = h - 1.6, R = h - 0.25, T = detail === 2, foot = footOf(ground, [-X, -d, X, 0]), door = hole(0, 0.62, 0.3, 1.85, 0.62, { back: 'door', frame: 0.1, sill: false });
  for (const [i, { f, half }] of boxFaces(kit, -X, -d, X, 0).entries()) {
    band(f, -half, half, foot, E, i ? [] : [door], detail); if (T) continue;
    if (i % 2) { kit.material = 'stone'; ledge(f, -half, half, E - 0.2, E, 0.16, detail); }
    if (!i) { kit.material = 'azulejo'; for (const s of [-1, 1]) f.panel(s < 0 ? -half + 0.1 : 0.98, s < 0 ? -0.98 : half - 0.1, 0.35, 1.35, 0.02); kit.material = 'stone'; for (const s of [-1, 1]) f.block(s * 0.84 - 0.13, s * 0.84 + 0.13, foot, 2.62, 0, 0.09); f.block(-1.08, 1.08, 2.62, 2.8, 0, 0.16); }
  }
  const f = facade(kit, 0, 0, 0, 1), b = facade(kit, 0, -d, 0, -1); kit.material = 'white'; kit.tri(b.at(-X, E, 0), b.at(X, E, 0), b.at(0, R - 0.15, 0), b.out); crest(f, [[-X - 0.1, E], [-0.35, R + 0.05], [0.35, R + 0.05], [X + 0.1, E]], E - 0.02, -0.35, 0.02, 'stone', detail, 0.14); rood(f, 0, R + 0.05, 0.8, -0.17, detail, 'stone', 0.05);
  kit.material = SKIN.roof; for (const s of [-1, 1]) kit.quad(v3(0, R - 0.15, -0.3), v3(0, R - 0.15, -d - 0.2), v3(s * (X + 0.25), E - 0.1, -d - 0.2), v3(s * (X + 0.25), E - 0.1, -0.3), v3(s, 1.4, 0));
};

/** The porch chapel of Our Lady of the Conception: a porch on six Tuscan columns, three bays wide, before a wall that rises over its roof to a curved gable with a niche; a straight-headed door between two seats (SIPA, Anacleto). look: `tiles` of the 18th century on that wall, `body` the vaulted room behind it, while no range stands there. Heights are guesses. */
const olivaisPorch: Builder = (kit, it, ground, detail) => {
  const [w, , h] = it.size, X = w / 2, T = detail === 2, near = detail === 0, B = -2.6, P = 0.3, E = 2.75, R = 3.55, back = facade(kit, 0, B, 0, 1), foot = footOf(ground, [-X, B, X, 0]), G = h - 0.5, tiles = !!it.look?.tiles, door = hole(0, 0.55, P, 2.3, 0, { back: 'door', frame: 0.16, sill: false });
  band(back, -X, X, foot, E, [door], detail); kit.material = 'white'; crest(back, both([[0, G], [0.55, G - 0.05], [0.85, G - 0.4], [1.25, G - 0.75], [1.7, G - 0.85], [1.85, G - 1.15], [X, G - 1.25]]), E, -0.4, 0, 'stone', detail, 0.14); for (const s of [-1, 1]) { const g = facade(kit, s * X, B - 0.2, s, 0); g.panel(-0.2, 0.2, foot, E, 0); }
  if (!T) {
    for (const s of [-1, 1]) { const a = s < 0 ? -X + 0.15 : 0.75, b = s < 0 ? -0.75 : X - 0.15; if (tiles) { kit.material = 'azulejo'; back.panel(a, b, P + 0.45, E - 0.1, 0.02); back.panel(s < 0 ? -1.5 : 0.5, s < 0 ? -0.5 : 1.5, R + 0.1, R + 0.75, 0.02); } kit.material = 'stone'; back.block(a, b, P, P + 0.45, 0, 0.4); }
    const o: Opening = { u: 0, half: 0.3, y0: R + 0.2, spring: R + 0.95, rise: 0.3 }; kit.material = tiles ? 'azulejo' : 'plaster'; back.fill(o, 0.03, 6); kit.material = 'stone'; back.surround(o, 0.12, 0.1, 6); if (near) { curl(back, -0.95, G - 0.75, 0.18, 0, detail, 0.08); curl(back, 0.95, G - 0.75, 0.18, 0, detail, 0.08); }
  }
  // its platform with two steps, the columns, the beams and the roof of three slopes
  kit.material = 'stone'; kit.box(0, B / 2, foot, P, X, -B / 2, [false, true]); if (!T) kit.box(0, 0.17, foot, P / 2, X * 0.8, 0.17, [false, true]);
  const post = (x: number, z: number) => { if (detail) { kit.box(x, z, P, E, 0.12, 0.12, [false, false]); return; } turned(kit, x, z, [[0.17, P], [0.17, P + 0.12], [0.12, P + 0.2], [0.1, E - 0.3], [0.17, E - 0.14], [0.17, E]], 8); };
  for (const x of T ? [-X + 0.2, X - 0.2] : [-X + 0.2, -X / 3, X / 3, X - 0.2]) post(x, -0.2); if (!T) for (const s of [-1, 1]) post(s * (X - 0.2), B + 0.55);
  kit.material = 'stone'; kit.box(0, -0.2, E, E + 0.18, X, 0.14); for (const s of [-1, 1]) kit.box(s * (X - 0.14), (B - 0.34) / 2, E, E + 0.18, 0.14, -(B + 0.34) / 2);
  const o = 0.28, y = E + 0.14, a = v3(-X - o, y, o), b = v3(X + o, y, o), c = v3(X + o, y, B), e = v3(-X - o, y, B), t0 = v3(-X + 0.75, R, B), t1 = v3(X - 0.75, R, B); kit.material = SKIN.roof; kit.quad(a, b, t1, t0, v3(0, 1, 0.4)); kit.tri(b, c, t1, v3(1, 1, 0)); kit.tri(a, e, t0, v3(-1, 1, 0)); kit.material = 'timber'; kit.quad(a, b, c, e, DOWN);
  if (it.look?.body) wing(kit, { box: [-X + 0.1, -it.size[1], X - 0.1, B - 0.4], eaves: 3.3, rise: 1.2, roof: 'gable', along: 'z', skin: SKIN, hide: 'f', faces: { b: [] }, rows: [window(2, 0.7, 0.16, { frame: 0.1, back: 'dark' })], step: 5, cellar: false, over: 0.25, far: 1 }, ground, detail);
};

/** The cross of 1536 (João de Ruão) where the roads met at the foot of the hill. look.state: 'open' (a small shelter open on all sides: four posts and a low roof, their look a guess) or 'chapel' (what the 18th century made of it: smooth Doric pilasters on a plinth at the corners, a frieze, a straight-headed door, and a steep square roof of glazed tiles like those of the stair; Anacleto, SIPA). */
const olivaisCross: Builder = (kit, it, ground, detail) => {
  const [w, , h] = it.size, X = w / 2, T = detail === 2, near = detail === 0, foot = footOf(ground, [-X, -w, X, 0]), open = it.look?.state === 'open', E = open ? 2.4 : 2.85, tip = v3(0, open ? h : h - 0.35, -X), at4 = (o: number, y: number) => [v3(-X - o, y, -w - o), v3(X + o, y, -w - o), v3(X + o, y, o), v3(-X - o, y, o)];
  const cross = (z: number) => { if (T) return; const c = facade(kit, 0, z, 0, 1); kit.material = GREY; kit.box(0, z, 0, 0.3, 0.3, 0.2); turned(kit, 0, z, [[0.17, 0.3], [0.12, 0.42], [0.1, 0.8], [0.15, 0.9], [0.13, 1]], near ? 8 : 5); rood(c, 0, 0.98, 1.2, -0.03, detail, GREY, 0.06); if (near) { kit.material = 'stone'; const p = c.at(0, 0, 0.09); turned(kit, p.x, p.z, [[0.04, 1.2], [0.08, 1.6], [0.05, 1.72], [0.06, 1.82], [0, 1.9]], 6); } };
  kit.material = 'stone'; kit.box(0, -X, foot, 0.02, X + 0.12, X + 0.12, [false, true]);
  if (open) { for (const sx of [-1, 1]) for (const z of [-0.16, -w + 0.16]) kit.box(sx * (X - 0.16), z, 0, E, 0.15, 0.15, [false, false]); cross(-X); }
  else {
    const door = hole(0, 0.62, 0.05, 2.1, 0, { back: 'azulejo', frame: 0.14, deep: 0.55, sill: false });
    for (const [i, { f, half }] of boxFaces(kit, -X, -w, X, 0).entries()) {
      band(f, -half, half, foot, E, i ? [] : [door], detail); if (T) continue;
      kit.material = 'stone'; f.block(-half - 0.05, half + 0.05, foot, 0.3, 0, i ? 0.06 : 0); for (const s of [-1, 1]) { const a = s < 0 ? -half - 0.05 : half - 0.33, b = a + 0.38; f.block(a, b, foot, 0.32, 0, 0.12); f.block(a, b, 0.32, 2.3, 0, 0.06); if (near) f.block(a - 0.03, b + 0.03, 2.3, 2.42, 0, 0.1); }
      ledge(f, -half, half, 2.42, 2.68, 0.05, detail); ledge(f, -half, half, 2.68, E, 0.2, detail);
    }
    cross(-0.3);
  }
  const r0 = at4(0.28, E), r1 = at4(open ? 0 : -0.3, E + (open ? 0.12 : 0.3)); const roof = open ? SKIN.roof : 'tileGlazed'; kit.material = roof; if (!T) { kit.loft(r0, r1); kit.material = 'timber'; kit.quad(r0[0], r0[1], r0[2], r0[3], DOWN); kit.material = roof; }
  for (let i = 0; i < 4; i++) { const [a, b] = T ? [r0[i], r0[(i + 1) % 4]] : [r1[i], r1[(i + 1) % 4]]; kit.tri(a, b, tip, v3((a.x + b.x) / 2, 0.6, (a.z + b.z) / 2 + X)); }
  if (!T && !open) { kit.material = 'stone'; turned(kit, 0, -X, near ? [[0.09, h - 0.45], [0.05, h - 0.32], [0.12, h - 0.2], [0.1, h - 0.09], [0, h]] : [[0.1, h - 0.4], [0.1, h - 0.18], [0, h]], near ? 7 : 4); }
};

// ---- before the church of today ----
/** The chapels that stood here first. look.state: 'first' (a plain chapel: a guess) or 'enlarged' (about 1480: as wide as the nave of today, its pointed door still stands). */
const olivaisChapel: Builder = (kit, it, land, detail) => {
  const first = it.look?.state === 'first', part = first ? OLIVAIS_PARTS.chapel : OLIVAIS_PARTS.enlarged, T = detail === 2, near = detail === 0;
  inChurch(kit, part, land, (kit, ground) => {
    const [x0, x1, z0, z1, E, R] = first ? [-2.9, 2.9, -17, -8, 3.9, 5.9] : [-3.9, 3.85, -23.5, -6.9, 6, 8.5], [a0, a1, y0, e, r] = first ? [-2.1, 2.1, -21, 3.2, 4.8] : [-3, 3, -28.9, 4.8, 6.9], skin: Skin = { ...SKIN, wall: first ? 'plaster' : 'white' }, foot = footOf(ground, [x0, y0, x1, z1]), slit = (y: number, h: number) => window(y, h, 0.16, { rise: 0.16, frame: 0.14, back: 'dark' });
    wing(kit, { box: [x0, z0, x1, z1], eaves: E, rise: R - E, roof: 'gable', along: 'z', skin, hide: 'f', faces: { b: [] }, rows: [slit(first ? 1.9 : 3.2, first ? 0.9 : 1.4)], step: first ? 4.5 : 5.5, cellar: false, over: 0.3, quoins: first ? undefined : 0.5, far: 1 }, ground, detail);
    wing(kit, { box: [a0, y0, a1, z0], eaves: e, rise: r - e, roof: 'gable', along: 'z', skin, hide: 'f', faces: { b: [slit(first ? 1.6 : 2.2, 1.1)] }, rows: [], step: 9, cellar: false, over: 0.3, far: 1 }, ground, detail);
    const mid = (x0 + x1) / 2, f = facade(kit, mid, z1, 0, 1), half = (x1 - x0) / 2;
    if (first) band(f, -half, half, foot, E, [hole(0, 0.6, 0.05, 1.75, 0.6, { back: 'door', sill: false, frame: 0.22 })], detail, skin.wall);
    else {
      const door = hole(0, 0.95, 0.05, 1.75, 1.4, { back: 'door', frame: 0.22, deep: 0.45, sill: false }); band(f, -half, half, foot, E, [door], detail, skin.wall); if (near) { kit.material = GREY; f.surround({ ...door, half: 1.17, rise: 1.7 }, 0.2, 0.14, 10); f.surround({ ...door, half: 1.37, rise: 1.95 }, 0.14, 0.2, 10); }
      if (!T) { kit.material = 'stone'; curlFlat(f, 0, 5.1, 0.5, 0.06); kit.material = 'dark'; curlFlat(f, 0, 5.1, 0.34, 0.09); }
    }
    if (!T) { kit.material = 'stone'; const g = f; for (const s of [-1, 1]) kit.beam(g.at(s * (half + 0.12), E - 0.02, -0.1), g.at(0, R + 0.22, -0.1), 0.26, 0.4, g.out); rood(g, 0, R + 0.2, 0.9, -0.1, detail, 'stone', 0.06); kit.material = 'paving'; g.block(-1.5, 1.5, foot, 0.04, 0, 1.2); }
    if (!first) { // a bell in an arch on the corner of the front, and the low sacristy
      const b = facade(kit, x1 - 0.75, z1 - 0.1, 0, 1), o: Opening = { u: 0, half: 0.34, y0: E + 0.7, spring: E + 1.55, rise: 0.34 }; if (!T) { kit.material = 'white'; b.wall(-0.7, 0.7, E - 0.1, E + 2.3, [o], 6, { depth: 0.5, reveal: 'stone' }); const c = facade(kit, x1 - 0.75, z1 - 0.6, 0, -1); kit.material = 'white'; c.wall(-0.7, 0.7, E - 0.1, E + 2.3, [o], 6); for (const s of [-1, 1]) { const q = facade(kit, x1 - 0.75 + s * 0.7, z1 - 0.35, s, 0); q.panel(-0.25, 0.25, E - 0.1, E + 2.3, 0); } kit.material = 'stone'; crest(b, [[-0.82, E + 2.3], [0, E + 2.9], [0.82, E + 2.3]], E + 2.26, -0.56, 0.06, 'stone', detail, 0.1); if (near) { kit.material = 'iron'; turned(kit, x1 - 0.75, z1 - 0.35, [[0.24, E + 0.95], [0.17, E + 1.2], [0.1, E + 1.45], [0, E + 1.5]], 8); } }
    }
  });
};

/** The small convent of the Capuchos, 1540-1851: a cloister of two low floors against the north of the church, refectory, kitchen and stores in its far range, cells over them, the chapter room on the saint's cell in the corner by the altar; the novices' house behind, the porter's lodge before it. Its rooms are told, no plan is left. */
const olivaisConvent: Builder = (kit, it, land, detail) => inChurch(kit, OLIVAIS_PARTS.convent, land, (kit, ground) => {
  const cell = window(3.75, 0.85, 0.34, { bars: [2, 2], frame: 0.14 }), low = window(1.1, 0.8, 0.34, { bars: [2, 2], frame: 0.14, minor: true }), T = detail === 2, E = 5.3;
  ring(kit, { box: [-20.3, -32, -3.9, -12], court: [-14.6, -26.4, -8, -17.6], eaves: E, rise: 1.4, skin: SKIN, rows: [low, cell], faces: { r: [] }, step: 2.5, inner: T ? [] : [window(3.6, 1.05, 0.4, { bars: [2, 2] })], arcades: T ? [] : [{ step: 2.2, w: 0.75, spring: 1.75, rise: 0.5, top: 2.95, deep: 1.8 }], cellar: false, far: 2 }, ground, detail);
  wing(kit, { box: [-20.3, -46, -14.6, -32], eaves: E, rise: 1.5, skin: SKIN, rows: [low, cell], hide: 'f', step: 2.5, cellar: false, far: 2 }, ground, detail);
  // the lodge, one floor under a roof that leans on the church
  const L: Box = [-10.1, -12, -3.9, -1.35], foot = footOf(ground, L), n = facade(kit, L[0], (L[1] + L[3]) / 2, -1, 0), h = (L[3] - L[1]) / 2; band(n, -h, h, foot, 3.2, [hole(h - 2.2, 0.65, 0.05, 2.15, 0, { back: 'door', sill: false }), hole(-1.2, 0.4, 1.2, 2.1, 0, { bars: [2, 2] })], detail); if (!T) { kit.material = 'stone'; ledge(n, -h, h, 3, 3.2, 0.16, detail); }
  const w = facade(kit, 0, L[3], 0, 1); band(w, L[0], L[2], foot, 3.2, [hole(-9.1, 0.36, 1.2, 2.1, 0, { bars: [2, 2] }), hole(-6.6, 0.6, 0.05, 2.1, 0, { back: 'door', sill: false })], detail); kit.material = 'white'; under(w, [[L[0], 3.2], [L[2], 4.95]], 3.2, 0); along(kit, [[L[0] - 0.3, 3.15], [L[2], 5]], L[1], L[3] + 0.2);
  kit.material = 'white'; facade(kit, L[2], (L[1] + L[3]) / 2, 1, 0).panel(-h, h, foot, 4.95, 0);
  if (T) return;
  // the bell over the novices' house and its clock
  kit.material = 'white'; kit.box(-17.45, -38, 6.2, 8.4, 0.6, 0.35); const c = facade(kit, -17.45, -37.65, 0, 1); kit.material = 'dark'; c.fill({ u: 0, half: 0.3, y0: 7.2, spring: 7.7, rise: 0.3 }, 0.02, 5); kit.material = 'stone'; kit.box(-17.45, -38, 8.4, 8.55, 0.7, 0.45);
});
/** The long range on the eastern wall of the yard: guests over stables till 1834, in the 20th century a court for the young. The porch chapel stands before its fourth bay. */
const olivaisGuests: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, free = (i: number) => i !== 3, doors = (i: number) => free(i) && i % 2 === 1; wing(kit, { box: [-X, -d, X, 0], eaves: h - 1.9, rise: 1.9, roof: 'gable', along: 'x', skin: SKIN, rows: [window(0.35, 2, 0.55, { back: 'door', only: doors }), window(3.2, 0.9, 0.42, { bars: [2, 2], only: free })], faces: { b: [window(3.1, 1, 0.4, { bars: [2, 2] })], l: [window(3.1, 1, 0.42, { bars: [2, 2] })], r: [window(3.1, 1, 0.42, { bars: [2, 2] })] }, step: 3, cellar: false, far: 4 }, ground, detail);
};

export const OLIVAIS_KINDS: Record<string, Builder> = { olivaisChurch, olivaisStair, olivaisPasso, olivaisTerrace, olivaisSaint, olivaisCrib, olivaisPorch, olivaisCross, olivaisWay, olivaisChapel, olivaisConvent, olivaisGuests };
export type { Monument };
