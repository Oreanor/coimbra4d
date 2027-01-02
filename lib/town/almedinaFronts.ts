import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Detail, type Facade } from '../../src/world3d/landmarks/parts.ts';
import type { House } from './city.ts';

// The walls round the little square behind the Arco de Almedina, 2026 (tickets 1426 and 1427). The map takes them for party walls and leaves them blank.
// Measured on a round panorama of March 2019 (the shop 1820 also on a photograph of 2025, 0.1 m). The panorama is stitched and gives by turns too little and too much: for the walls in the north
// and the west its camera was solved on the eaves and the cornice the laser of 2024 knows and on the corners of the houses, and what was left over was spread evenly (0.2 m).
// Each wall is a sheet of plaster 0.12 m thick before the blank one, so that its openings have real reveals. No words and no wares. Dossier: today/arco-de-almedina/square-1426.md.
export const FRONTS = { book: 868588419, pink: 1588995515, shop: 1496646616, office: 1006061788 } as const;

/** An opening: from, to along the wall from its left end as one sees it from the square, foot and head over the sea. */
export type Light = { a: number; b: number; y0: number; y1: number; kind: 'sash' | 'door' | 'glass'; cols?: number; rows?: number; colour?: string; frame?: string; band?: number; rail?: boolean; /** how far the stone of the opening slopes in to the glass, m */ splay?: number };
type Sheet = { wall: string; stone: string; from: number; to: number; foot: number; head: number; lights: readonly Light[]; thick?: number };
const THICK = 0.12, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** The wall from `p` to `q`, seen with `p` on the left; `u` from `p`, `y` over the sea. */
export function wallOf(kit: MeshKit, p: readonly [number, number], q: readonly [number, number]): { f: Facade; l: number } {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), f = facade(kit, p[0], p[1], -(q[1] - p[1]) / l, (q[0] - p[0]) / l);
  return { f, l };
}

/** An iron railing before the wall on a slab of stone. */
export function ironRail(f: Facade, a: number, b: number, y: number, out: number, stone: string, detail: Detail, high = 0.92) {
  const { kit } = f; kit.material = stone; f.block(a, b, y - 0.14, y, 0, out);
  kit.material = 'iron'; const d = out - 0.05, bar = (p: readonly [number, number, number], q: readonly [number, number, number], w = 0.035) => kit.beam(f.at(...p), f.at(...q), w, w, Math.abs(p[1] - q[1]) > 0.1 ? f.out : UP);
  const ends = [[a + 0.05, 0], [a + 0.05, d], [b - 0.05, d], [b - 0.05, 0]] as const;
  for (const h of detail === 0 ? [0.08, high] : [high]) for (let i = 1; i < 4; i++) bar([ends[i - 1][0], y + h, ends[i - 1][1]], [ends[i][0], y + h, ends[i][1]]);
  if (detail === 2) return;
  const n = Math.max(2, Math.round((b - a) / (detail ? 0.3 : 0.13))); for (let i = 0; i <= n; i++) { const u = a + 0.05 + (b - a - 0.1) * i / n; bar([u, y, d], [u, y + high, d], 0.016); }
  if (detail === 0) for (const u of [a + 0.05, b - 0.05]) for (let k = 1; k * 0.13 < d; k++) bar([u, y, k * 0.13], [u, y + high, k * 0.13], 0.016);
}

/** What fills an opening, `d` before the wall. */
function fill(f: Facade, o: Light, d: number, detail: Detail) {
  const { kit } = f, { a, b, y0, y1 } = o;
  kit.material = o.kind === 'door' ? o.colour ?? 'door' : 'glass'; f.panel(a, b, y0, y1, d);
  if (detail === 2) return;
  const t = o.kind === 'glass' ? 0.045 : 0.06, bar = (p: number, q: number, v0: number, v1: number) => f.block(p, q, v0, v1, d, d + 0.03);
  kit.material = o.frame ?? 'ironWhite';
  if (o.kind !== 'door') for (const [p, q, v0, v1] of [[a, b, y0, y0 + t], [a, b, y1 - t, y1], [a, a + t, y0 + t, y1 - t], [b - t, b, y0 + t, y1 - t]]) bar(p, q, v0, v1);
  const cols = o.cols ?? 1, rows = o.rows ?? 1;
  if (o.kind === 'door') { if (detail === 0) { kit.material = 'dark'; for (let i = 1; i < cols; i++) { const u = a + (b - a) * i / cols; f.panel(u - 0.008, u + 0.008, y0 + 0.03, y1 - 0.03, d + 0.004); } } return; }
  for (let i = 1; i < cols; i++) { const u = a + (b - a) * i / cols, w = cols === 2 || i * 2 === cols ? 0.035 : 0.014; bar(u - w, u + w, y0 + t, y1 - t); }
  if (detail === 0) for (let i = 1; i < rows; i++) { const y = y0 + (y1 - y0) * i / rows; bar(a + t, b - t, y - 0.014, y + 0.014); }
}

export function sheetWall(f: Facade, { wall, stone, from, to, foot, head, lights, thick: T = THICK }: Sheet, detail: Detail) {
  const { kit, panel, at } = f;
  if (detail === 2) { for (const o of lights) fill(f, o, 0.03, 2); return; }
  // the plaster round the openings, in level strips
  const ys = [...new Set([foot, head, ...lights.flatMap((o) => [o.y0, o.y1])])].filter((y) => y >= foot && y <= head).sort((p, q) => p - q); kit.material = wall;
  for (let i = 1; i < ys.length; i++) { const [y0, y1] = [ys[i - 1], ys[i]], m = (y0 + y1) / 2, cut = lights.filter((o) => o.y0 < m && o.y1 > m).sort((p, q) => p.a - q.a); let u = from; for (const o of cut) { if (o.a > u) panel(u, o.a, y0, y1, T); u = o.b; } if (to > u) panel(u, to, y0, y1, T); }
  kit.quad(at(from, head, 0), at(to, head, 0), at(to, head, T), at(from, head, T), UP);
  for (const [u, s] of [[from, -1], [to, 1]]) kit.quad(at(u, foot, 0), at(u, foot, T), at(u, head, T), at(u, head, 0), at(s, 0, 0).sub(at(0, 0, 0)));
  for (const o of lights) {
    const { a, b, y0, y1 } = o, s = o.band ?? 0.16, near = detail === 0; kit.material = stone;
    const i = o.splay ?? 0, [A, B, L, H] = [a + i, b - i, y0 + i, y1 - i], tilt = (x: number, y: number) => at(x, y, i + 0.01).sub(at(0, 0, 0));
    for (const [u, v, k] of [[a, A, 1], [b, B, -1]]) kit.quad(at(v, L, 0.01), at(u, y0, T), at(u, y1, T), at(v, H, 0.01), tilt(k * T, 0));
    kit.quad(at(A, L, 0.01), at(B, L, 0.01), at(b, y0, T), at(a, y0, T), tilt(0, T)); kit.quad(at(A, H, 0.01), at(B, H, 0.01), at(b, y1, T), at(a, y1, T), tilt(0, -T));
    if (s) for (const [p, q, v0, v1] of [[a - s, a, y0, y1], [b, b + s, y0, y1], [a - s, b + s, y1, y1 + s], ...(o.kind === 'door' || o.rail ? [] : [[a - s, b + s, y0 - s, y0]])]) { if (near) f.block(p, q, v0, v1, T - 0.005, T + 0.02); else panel(p, q, v0, v1, T + 0.02); }
    fill(f, { ...o, a: A, b: B, y0: L, y1: H }, 0.015, detail);
  }
}

/** 4140, no. 17: cream, three windows wide, a shop and a dark red door below, a balcony along the top floor. */
const AXES = [1, 3.12, 5.25], BOOK: Sheet = { wall: 'white', stone: 'plaster', from: 0, to: 6.07, foot: 30.3, head: 43.15, lights: [
  // the glazed door of the shop and its window over a low wall, under one frame
  { a: 0.9, b: 1.8, y0: 31.03, y1: 33.6, kind: 'glass', cols: 2, rows: 1, frame: 'dark', band: 0 }, { a: 1.8, b: 3.72, y0: 31.45, y1: 33.6, kind: 'glass', cols: 2, frame: 'dark', band: 0 },
  { a: 4.72, b: 5.77, y0: 31, y1: 33.46, kind: 'door', colour: 'limeGarnet', band: 0.12 },
  ...AXES.map((u): Light => ({ a: u - 0.52, b: u + 0.52, y0: 35.23, y1: 36.63, kind: 'sash', cols: 2, rows: 1 })),
  ...AXES.map((u): Light => ({ a: u - 0.52, b: u + 0.52, y0: 37.46, y1: 39.75, kind: 'sash', cols: 2, rows: 2, rail: true })),
  ...AXES.map((u): Light => ({ a: u - 0.52, b: u + 0.52, y0: 40.27, y1: 42.7, kind: 'sash', cols: 2, rows: 2, rail: true })),
] };
/** 5658: the narrow pink back, one window to a floor and a green door. Its roof in the model lies 0.3 m under the laser, so the top window ends under it. */
const PINK: Sheet = { wall: 'pink', stone: 'limeSalmon', from: 0, to: 1.84, foot: 30.3, head: 41.25, lights: [
  { a: 0.35, b: 1.38, y0: 30.8, y1: 32.61, kind: 'door', colour: 'doorGreen', cols: 2, band: 0.05 },
  ...[[34.68, 35.72], [37.52, 38.72], [40.15, 41.15]].map(([y0, y1]): Light => ({ a: 0.25, b: 1.05, y0, y1, kind: 'sash', cols: 4, rows: 4, band: 0.05 })),
] };

/** 2672: the light grey back of the offices of Rua Ferreira Borges. A stone portal with two glazed doors, two rows of four windows each in one frame of stone, two slits, a window with hollowed corners, a deep cornice, the attic behind it. */
export const OFFICE = { portal: [4.91, 11.68, 31.05, 34.36], rows: [[5.02, 11.46, 35.04, 37.38], [5.12, 11.5, 38.5, 40.85]], slits: [[1.26, 1.98, 35.28, 36.59], [2.74, 3.49, 39.4, 40.77]], star: [2.51, 32.72, 0.575, 0.515], cornice: [41.92, 42.2], attic: 44.35 } as const;
const four = ([a, b, y0, y1]: readonly number[]): Light[] => { const side = 0.27, w = (b - a - 2 * side - 3 * 0.34) / 4; return [0, 1, 2, 3].map((i): Light => { const u = a + side + i * (w + 0.34); return { a: u, b: u + w, y0: y0 + 0.24, y1: y1 - 0.24, kind: 'glass', frame: 'ironWhite', band: 0, splay: 0.1 }; }); };
function officeWall(kit: MeshKit, h: House, p: readonly [number, number], q: readonly [number, number], detail: Detail) {
  const { f, l } = wallOf(kit, p, q), { at, panel } = f, T = 0.24, { portal: [a, b, y0, y1], rows, slits, star: [cu, cy, hu, hy], cornice: [c0, c1], attic } = OFFICE, S = 'stoneAnca', near = detail === 0;
  const inner = { a: a + 0.47, b: b - 0.5, y0: y0 + 0.06, y1: y1 - 0.42 };
  sheetWall(f, { wall: 'limeSmoke', stone: S, from: 0, to: l, foot: 30.1, head: c0, thick: T, lights: [
    { ...inner, kind: 'glass', band: 0, frame: 'lead' }, ...rows.flatMap(four),
    ...slits.map(([u0, u1, v0, v1]): Light => ({ a: u0 + 0.13, b: u1 - 0.13, y0: v0 + 0.13, y1: v1 - 0.13, kind: 'glass', frame: 'iron', band: 0, splay: 0.115 })),
  ] }, detail);
  // a frame of stone about an opening, a little before the plaster
  const ring = (o: readonly number[], i: readonly number[], d: number, back = T - 0.005) => { kit.material = S; for (const [u0, u1, v0, v1] of [[o[0], i[0], o[2], o[3]], [i[1], o[1], o[2], o[3]], [i[0], i[1], i[3], o[3]], [i[0], i[1], o[2], i[2]]]) if (u1 > u0 && v1 > v0) { if (near) f.block(u0, u1, v0, v1, back, d); else panel(u0, u1, v0, v1, d); } };
  const box = detail === 2 ? 0.05 : T + 0.04;
  for (const r of rows) { const w = four(r); if (detail === 2) continue; ring(r, [w[0].a, w[3].b, w[0].y0, w[0].y1], box); for (let i = 1; i < 4; i++) f.block(w[i - 1].b, w[i].a, w[0].y0, w[0].y1, T - 0.005, box - 0.01); }
  if (detail < 2) for (const r of slits) ring(r, [r[0] + 0.13, r[1] - 0.13, r[2] + 0.13, r[3] - 0.13], box);
  // the portal: its frame in two steps, a panel of stone between the two doors, the low course and the step before it
  if (detail === 2) { kit.material = S; panel(a + 2.2, a + 4.3, y0, inner.y1, 0.06); } else {
    ring([a, b, 30.1, y1], [inner.a, inner.b, inner.y0, inner.y1], T + 0.06); ring([inner.a, inner.b, inner.y0, inner.y1], [inner.a + 0.14, inner.b - 0.14, inner.y0, inner.y1 - 0.38], 0.13, 0.01);
    kit.material = S; f.block(a + 2.22, a + 4.34, inner.y0, inner.y1 - 0.38, 0.01, 0.1);
    kit.material = 'lead'; const bar = (u: number, w = 0.05) => f.block(u - w / 2, u + w / 2, inner.y0, inner.y1 - 0.38, 0.015, 0.07);
    for (const u of [a + 0.66, a + 1.12, a + 2.17, a + 4.39, a + 5.16, b - 0.68]) bar(u, 0.07); for (const [u, v] of [[a + 0.66, a + 2.17], [a + 4.39, b - 0.68]]) for (const y of [inner.y0, inner.y1 - 0.46]) f.block(u, v, y, y + 0.08, 0.015, 0.06);
    kit.material = 'stoneOld'; f.block(a + 0.65, b - 0.08, 30.1, 30.92, T, T + 0.42); kit.material = S; f.block(a, b, 30.1, y0 + 0.05, T, T + 0.12);
  }
  // stone at the foot of the wall
  kit.material = 'plaster'; for (const [u0, u1] of [[0, a], [b, l]]) f.block(u0, u1, 30.1, 31.03, T - 0.005, T + 0.05);
  // the window with hollowed corners and its bent bars, set on the wall
  if (detail < 2) {
    const D = T + 0.055, n = near ? 4 : 2, outline = (u: number, v: number, r: number) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([s, t], k) => Array.from({ length: n + 1 }, (_, i): [number, number] => { const g = (k % 2 ? i / n : 1 - i / n) * Math.PI / 2; return [cu + s * (u - r * Math.cos(g)), cy + t * (v - r * Math.sin(g))]; }));
    const O = outline(hu, hy, 0.25), I = outline(hu - 0.15, hy - 0.14, 0.17), m = O.length, mid = at(0, 0, 0); kit.material = S;
    for (let i = 0; i < m; i++) { const j = (i + 1) % m, [o, e, x, y] = [O[i], O[j], I[i], I[j]], way = at(e[1] - o[1], o[0] - e[0], 0).sub(mid); kit.quad(at(...x, D), at(...y, D), at(...e, D), at(...o, D), f.out); kit.quad(at(...o, T), at(...e, T), at(...e, D), at(...o, D), way); kit.quad(at(...x, T), at(...y, T), at(...y, D), at(...x, D), way.clone().negate()); }
    kit.material = 'glass'; for (let i = 0; i < m; i++) kit.tri(at(cu, cy, T + 0.008), at(...I[i], T + 0.008), at(...I[(i + 1) % m], T + 0.008), f.out);
    if (near) { kit.material = 'iron'; const w = hu - 0.16, v = hy - 0.15, arc = (from: readonly [number, number], to: readonly [number, number], bow: readonly [number, number]) => { let last: ReturnType<typeof at> | undefined; for (let i = 0; i <= 6; i++) { const g = i / 6, c = 4 * g * (1 - g), p = at(cu + from[0] + (to[0] - from[0]) * g + bow[0] * c, cy + from[1] + (to[1] - from[1]) * g + bow[1] * c, T + 0.03); if (last) kit.beam(last, p, 0.014, 0.014, f.out); last = p; } };
      for (const s of [-1, 1]) { for (const [k, by] of [[0.45, 0.4], [0.84, 0.56]]) { arc([-w, s * v * k], [w, s * v * k], [0, -s * v * by]); arc([s * w * k, -v], [s * w * k, v], [-s * w * by, 0]); } } }
  }
  // the cornice of concrete round the corner over the small arch; the attic stands behind it under a roof of sheet metal
  kit.material = 'limeAsh'; f.block(-0.95, l - 0.06, c0, c1, 0, 0.95); if (near) f.block(0, l, c0 - 0.16, c0, 0, T + 0.1);
  const o = h.outline!, i = o.findIndex(([x, z]) => x === p[0] && z === p[1]), r = o[(i + o.length - 1) % o.length], south = wallOf(kit, r, p); south.f.block(0, south.l, c0, c1, 0, 0.95);
  const panes = [0, 1, 2, 3, 4].map((k): Light => ({ a: 5.55 + k * 1.36, b: 5.55 + k * 1.36 + 1.12, y0: 43, y1: 44.22, kind: 'glass', frame: 'ironWhite', band: 0 }));
  sheetWall(f, { wall: 'limeCream', stone: 'limeCream', from: 5.3, to: l - 0.05, foot: c1, head: attic, thick: 0.1, lights: panes }, detail);
  kit.material = 'limeCream'; f.block(-0.35, l - 0.05, attic, attic + 0.32, 0, 0.45); kit.quad(at(-0.35, attic, 0), at(0, attic, 0), at(0, attic + 0.32, 0), at(-0.35, attic + 0.32, 0), f.out.clone().negate()); // (its end stands clear of the corner)
  // the rail on the upper roof, 1.1 m behind the wall
  if (detail < 2) { kit.material = 'iron'; const rail = (u: number, v: number) => at(u, v, -1.15), to = 11.8, steps = near ? 17 : 6; kit.beam(rail(2.5, 48.3), rail(to, 48.3), 0.05, 0.05, UP); for (let k = 0; k <= steps; k++) { const u = 2.5 + (to - 2.5) * k / steps; kit.beam(rail(u, 47.4), rail(u, 48.3), 0.03, 0.03, f.out); } }
}

/** The lower part of the wall of 1820 north of the shop: two openings with stone brackets in their upper corners, their steps, and two balcony doors. `u` from the middle of the wall. */
export const ENTRY = { niche: { u: -5.1, half: 0.95, foot: 31.05, head: 33.7 }, window: { u: -1.93, half: 0.95, foot: 31.04, head: 33.5 }, doors: [-4.52, -1.65], sill: 34.92, lintel: 36.6 } as const;
function shopNorth(kit: MeshKit, h: House, detail: Detail) {
  const o = h.outline!, [p, q] = [o[9], o[10]], { f, l } = wallOf(kit, p, q), U = (u: number) => u + l / 2, { at } = f, { niche, window, doors, sill, lintel } = ENTRY;
  // the back of the niche is plastered pink
  kit.material = 'pink'; f.panel(U(niche.u - niche.half), U(niche.u + niche.half), niche.foot, niche.head, -0.86);
  for (const e of [niche, window]) {
    const [a, b] = [U(e.u - e.half), U(e.u + e.half)], left = e === niche ? 0.68 : 0.6, right = e === niche ? 0.42 : 0.2;
    kit.material = 'stone'; for (const [s, t, v0, v1] of [[a - left, a, 30.3, e.head], [b, b + right, 30.3, e.head], [a - left, b + right, e.head, e.head + 0.3]]) f.block(s, t, v0, v1, 0, 0.05);
    if (detail < 2) for (const [u, s] of [[a, 1], [b, -1]]) {
      // a bracket: hollowed from the jamb to the lintel
      const curve = [[0, 0.3], [0.04, 0.16], [0.1, 0.08], [0.22, 0.05], [0.24, 0]] as const, v = (i: number, d: number) => at(u + s * curve[i][0], e.head - curve[i][1], d);
      for (let i = 1; i < curve.length; i++) { kit.tri(at(u, e.head, 0.05), v(i - 1, 0.05), v(i, 0.05), f.out); kit.quad(v(i - 1, 0.05), v(i, 0.05), v(i, -0.2), v(i - 1, -0.2), at(s, -1, 0).sub(at(0, 0, 0))); }
    }
    f.block(a, b, 30.3, e.foot, -0.05, 0.1); kit.material = 'slate';
    if (e === window) f.block(U(-3.4), U(-1), 30.3, 30.9, 0.1, 0.46); else f.block(a - 0.05, b - 0.1, 30.3, 30.93, 0.1, 0.5);
  }
  // stone at the foot of the wall between the window and the shop
  kit.material = 'limeGrey'; f.block(U(-0.78), U(0.66), 30.3, 31.55, 0, 0.06);
  for (const u of doors) {
    const half = u < -3 ? 0.42 : 0.46, light: Light = { a: U(u - half), b: U(u + half), y0: sill, y1: lintel, kind: 'sash', cols: 2, rows: 4 };
    kit.material = 'stone'; for (const [s, t, v0, v1] of [[light.a - 0.17, light.a, sill, lintel], [light.b, light.b + 0.17, sill, lintel], [light.a - 0.2, light.b + 0.2, lintel, lintel + 0.24]]) f.block(s, t, v0, v1, 0, 0.08);
    fill(f, light, 0.015, detail); ironRail(f, U(u - 0.9), U(u + (u < -3 ? 0.75 : 0.85)), sill, 0.5, 'stone', detail);
  }
}

export const isAlmedinaFront = (h: House, year: number) => year === 2026 && !!h.outline && (h.seed === FRONTS.book || h.seed === FRONTS.pink || h.seed === FRONTS.office || h.seed === FRONTS.shop && h.outline.length === 11);
export function almedinaFronts(kit: MeshKit, h: House, detail: Detail) {
  const keep = kit.material, o = h.outline!;
  if (h.seed === FRONTS.shop) shopNorth(kit, h, detail);
  else if (h.seed === FRONTS.office) { const i = o.findIndex(([x, z]) => x === -268.9 && z === 18.9); if (i >= 0) officeWall(kit, h, o[i], o[(i + 1) % o.length], detail); }
  else {
    const book = h.seed === FRONTS.book, i = o.findIndex(([x, z]) => book ? x === -265.3 && z === 6.2 : x === -267.1 && z === 6.6), q = o[(i + 1) % o.length];
    if (i >= 0) {
      const { f } = wallOf(kit, o[i], q); sheetWall(f, book ? BOOK : PINK, detail);
      if (book) {
        for (const u of AXES) { kit.material = 'iron'; if (detail < 2) { kit.beam(f.at(u - 0.54, 38.3, 0.17), f.at(u + 0.54, 38.3, 0.17), 0.03, 0.03, UP); const n = detail ? 5 : 9; for (let k = 0; k <= n; k++) kit.beam(f.at(u - 0.54 + 1.08 * k / n, 37.46, 0.17), f.at(u - 0.54 + 1.08 * k / n, 38.3, 0.17), 0.014, 0.014, f.out); } }
        ironRail(f, 0.15, 5.9, 40.25, 0.55, 'stone', detail, 0.88);
        // the frame of the shop and the low wall under its window
        kit.material = 'plaster'; for (const [a, b, y0, y1] of [[0.74, 0.9, 30.3, 33.6], [3.72, 3.88, 30.3, 33.6], [0.74, 3.88, 33.6, 33.78]]) f.block(a, b, y0, y1, THICK - 0.005, THICK + 0.03); kit.material = 'white'; f.block(1.8, 3.72, 30.3, 31.47, THICK - 0.005, THICK + 0.05);
      }
    }
  }
  kit.material = keep;
}
