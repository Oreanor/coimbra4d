import type { Vector3 } from 'three';
import { swept, turned, type Facade } from '../../../src/world3d/landmarks/parts.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import type { Builder } from '../build.ts';
import { boxFaces, facade, front, ledge, rim, rowLayout, v3, walling, window, wing, type Box, type Detail, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The Penitenciaria (1876-1901), a prison of single cells after Ricardo Julio Ferraz. Its outline and that of all that stands in its walls are today's map's; what each part
// was, and the round yards, are on its general plan of 1898 (images gaps1-331). Heights and the shape of the lantern: the section of the project, signed Loureiro, in Martins 2011
// (dissertations/uc/martins-2011-..., PDF p. 171), scaled by the two heights written there on PDF p. 101: 31.6 m clear under the dome, 39 m to its lantern. The ends of the wings, the
// windows and the chimneys: photographs of about 2010 (the same, PDF pp. 98-106) and cards of about 1910. Dossier: sites/coimbra-timeline/dossiers/prison.md.
// The walls, 170 m and 450 m round, are in data/walls.json: they go up and down with the land.

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, UP = v3(0, 1, 0);
/** Darker walls with pale edges on every photograph up to 1934, all white on one of 1945-60; that they were ochre is by coloured cards. */
const OLD: Skin = { wall: 'ochre', trim: 'white', roof: 'tile' }, washed = (year: number) => year >= 1945;

/** What closes a pointed opening of the row `r` at `u`: a plate of stone cut into `n` lights with a round one over each pair. `d`: where the plate is. */
function lights(f: Facade, u: number, r: Row, n: number, d: number, detail: Detail) {
  const { kit } = f, gap = 0.13, half = (r.w * 2 - gap * (n + 1)) / n / 2, spring = r.t - half * 0.4, fan = detail ? 3 : 6;
  const at = (i: number) => u - r.w + gap + half + i * (2 * half + gap);
  kit.material = 'glass';
  for (let i = 0; i < n; i++) f.fill({ u: at(i), half, y0: r.y + 0.06, spring, rise: half * 1.35 }, d + 0.03, fan);
  if (detail) return;
  const eye = Math.min(half * 0.62, 0.3), y = spring + half * 1.35 + eye * 0.5;
  for (let i = 0; i + 1 < n; i++) { const c = (at(i) + at(i + 1)) / 2; kit.fan(Array.from({ length: 8 }, (_, k) => f.at(c + Math.cos(k * Math.PI / 4) * eye, y + Math.sin(k * Math.PI / 4) * eye, d + 0.03)), f.out); }
  kit.material = 'white';
  for (let i = 0; i < n; i++) for (let y = r.y + 1; y < spring; y += 1) f.panel(at(i) - half, at(i) + half, y - 0.025, y + 0.025, d + 0.05);
}
/** A merlon every `p` metres along a wall's top. */
function merlons(f: Facade, a: number, b: number, y: number, high: number, p: number, back = -0.35, out = 0.1) {
  const n = Math.max(2, Math.round((b - a) / p)), w = (b - a) / n;
  for (let i = 0; i < n; i++) { const l = a + (i + 0.2) * w, r = a + (i + 0.8) * w; f.block(l, r, y, y + high, back, out); f.kit.quad(f.at(l, y, back), f.at(r, y, back), f.at(r, y + high, back), f.at(l, y + high, back), f.out.clone().negate()); }
}
/** A square stack with a dark cap, from under the tiles. The cap stands out only near by. */
function stack(kit: MeshKit, x: number, z: number, y0: number, y1: number, wall: string, detail: Detail, w = 0.75) {
  if (detail === 2) return;
  const e = w + (detail ? 0 : 0.1), cap = y1 - 0.45, box = (r: number, a: number, b: number) => { for (const { f, half } of boxFaces(kit, x - r, z - r, x + r, z + r)) f.panel(-half, half, a, b, 0); };
  const lid = (y: number, out: Vector3) => kit.quad(v3(x - e, y, z - e), v3(x + e, y, z - e), v3(x + e, y, z + e), v3(x - e, y, z + e), out);
  kit.material = wall; box(w, y0, detail ? y1 : cap);
  kit.material = 'iron'; if (!detail) box(e, cap, y1); lid(y1, UP); if (!detail) lid(cap, UP.clone().negate());
}
/** half a wing's breadth; the middle of the hall from the front; from its middle to its sides, m */
const HALF = 8.2, MIDDLE = 55, HALL = 20.3;

/** A yard where each man walked by himself: walls like the spokes of a wheel round a warder's hut. `a0` … `a1`: how much of the wheel there is. */
function wheel(kit: MeshKit, x: number, z: number, r: number, a0: number, a1: number, spokes: number, ground: Ground, detail: Detail) {
  if (detail === 2) return;
  const at = (a: number, d: number): [number, number] => [x + Math.cos(a) * d, z + Math.sin(a) * d], whole = a1 - a0 > 6.2, high = { high: 2.8, cope: 'stone' };
  // at the middle distance a wall has two sides and a top: its ends stand against the next wall or the hut
  const wall = (a: [number, number], b: [number, number]) => {
    if (!detail) return walling(kit, a, b, 0.3, ground, 'plaster', detail, high);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), px = -(b[1] - a[1]) / l * 0.15, pz = (b[0] - a[0]) / l * 0.15, ga = ground(...a), gb = ground(...b), p = (e: [number, number], q: number, y: number) => v3(e[0] + q * px, y, e[1] + q * pz);
    kit.material = 'plaster'; for (const q of [-1, 1]) kit.quad(p(a, q, ga - 1), p(b, q, gb - 1), p(b, q, gb + 2.8), p(a, q, ga + 2.8), v3(q * px, 0, q * pz));
    kit.material = 'stone'; kit.quad(p(a, -1, ga + 2.8), p(b, -1, gb + 2.8), p(b, 1, gb + 2.8), p(a, 1, ga + 2.8), UP);
  };
  for (let i = 0; i < spokes; i++) { const [a, b] = [a0 + (a1 - a0) * i / spokes, a0 + (a1 - a0) * (i + 1) / spokes]; wall(at(a, r), at(b, r)); wall(at(a, 2.1), at(a, r)); }
  if (!whole) wall(at(a1, 2.1), at(a1, r));
  const y = ground(x, z); kit.material = 'plaster'; const n = detail ? 6 : 8; turned(kit, x, z, [[2.1, y - 1], [2.1, y + 3.4]], n); kit.material = 'tile'; turned(kit, x, z, [[2.5, y + 3.3], [0, y + 4.6]], n);
}

/** The blocks beside the gate court: x0 z0 x1 z1, eaves, rise of the roof. */
export const GATE_BLOCKS = [[-36, -0.3, -18, 16.9, 6.2, 4], [15.9, -0.1, 32.5, 17.3, 6.2, 3.9], [-18, -0.3, -8.4, 6.6, 4.8, 1.5], [8.4, -0.1, 15.9, 6.6, 4.8, 1.5], [-43, -0.8, -36, 6.2, 4.6, 1.2]] as const;
/** A low building askew to the rest: plain walls on its own four corners, a hipped roof to one point. */
function askew(kit: MeshKit, ring: readonly (readonly [number, number])[], high: number, rise: number, skin: Skin, ground: Ground, detail: Detail) {
  const n = ring.length, mx = ring.reduce((a, p) => a + p[0], 0) / n, mz = ring.reduce((a, p) => a + p[1], 0) / n, foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1;
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, s = Math.sign((q[1] - p[1]) * (x - mx) - (q[0] - p[0]) * (z - mz));
    front(facade(kit, x, z, (q[1] - p[1]) / l * s, -(q[0] - p[0]) / l * s), -l / 2, l / 2, foot, high, l < 6 || detail ? [] : [window(1.4, 1.4, 0.6, { frame: 0 })], skin, detail, { step: 3.6, lite: true, far: 1, cellar: false, land: ground });
    const over = ([a, b]: readonly [number, number]) => v3(a + (a - mx) * 0.07, high - 0.1, b + (b - mz) * 0.07); kit.material = skin.roof; kit.tri(over(p), over(q), v3(mx, high + rise, mz), v3(x - mx, 4, z - mz));
  });
}

/** The wings, the hall they meet in with its lantern and dome, and what was built between them. The floor is the hall's. */
function cells(kit: MeshKit, size: readonly [number, number, number], ground: Ground, detail: Detail, year: number, yards: boolean) {
  const [w, , h] = size, T = detail === 2, cz = -MIDDLE, k = h / 40.7, e = 12.6 * k, rise = 3.6 * k, long = 149, in_ = HALL - 2, skin = washed(year) ? WHITE : OLD;
  // three storeys of cells, one small window to each, high up under its vault
  const cell = (y: number): Row => window(y * k, 0.8, 0.5, { frame: 0.14, bars: [2, 1], deep: false });
  const rows: Row[] = [{ ...cell(2.4), minor: true }, cell(6.6), cell(10.7)];
  // a wing ends in one tall window of three lights, as high as its corridor, over a door; the first in the front to the court, of three storeys
  const tall: Row = { y: 4.4 * k, t: 8.6 * k, w: 1.55, rise: 2, frame: 0.3, only: (i, n) => i === (n - 1) / 2, bars: [3, 4], deep: true };
  const side = (r: Partial<Row>): Row => ({ y: 0, t: 0, w: 0.7, frame: 0.35, bars: [2, 3], ...r });
  const court: Row[] = [side({ y: 1.6 * k, t: 3.9 * k }), side({ y: 6 * k, t: 8 * k, rise: 0.6 }), side({ y: 10.4 * k, t: 12.7 * k })];
  const arms: [Box, string, 'f' | 'r' | 'b' | 'l'][] = [[[-HALF, cz + in_, HALF, 0], 'b', 'f'], [[-HALF, -long, HALF, cz - in_], 'f', 'b'], [[in_, cz - HALF, w / 2, cz + HALF], 'l', 'r'], [[-w / 2, cz - HALF, -in_, cz + HALF], 'r', 'l']];
  for (const [box, hide, out] of arms) {
    const first = out === 'f', alongX = out === 'r' || out === 'l', over = 0.45, [x0, z0, x1, z1] = box, under = (y: number) => e + rise * (1 - Math.abs(y) / (HALF + over));
    wing(kit, { box, hide: hide + out, eaves: e, rise, roof: 'none', skin, rows, step: 2.6, lite: true, bands: detail ? [] : [[4.3 * k, 0.18, 0.08], [8.6 * k, 0.18, 0.08]], quoins: 0.5, far: 0 }, ground, detail);
    // the tiles stop at the end wall, which stands over them; over the front to the court they are hipped (card of about 1910)
    kit.material = 'tile'; const t = 0.4;
    if (alongX) steepRoof(kit, out === 'l' ? x0 + t : x0, z0 - over, out === 'r' ? x1 - t : x1, z1 + over, e, e + rise, 'x'); else steepRoof(kit, x0 - over, first ? z0 : z0 + t, x1 + over, first ? z1 - t : z1, e, e + rise, 'z', [0, first ? HALF : 0]);
    if (detail === 0) { kit.material = skin.trim; for (const q of [-1, 1]) { const [a, b, c, d] = alongX ? [x0, (z0 + z1) / 2 + q * HALF, x1, (z0 + z1) / 2 + q * (HALF + over)] : [q * HALF, z0, q * (HALF + over), z1]; kit.quad(v3(a, e, b), v3(c, e, b), v3(c, e, d), v3(a, e, d), UP.clone().negate()); } }
    const { f, half } = boxFaces(kit, ...box)['frbl'.indexOf(out)], foot = Math.min(ground(x0, z0), ground(x1, z0), ground(x0, z1), ground(x1, z1), 0) - 1;
    if (first) courtFront(f, half, foot, k, court, skin, ground, detail, e);
    else {
      front(f, -half, half, foot, e, [tall], { ...skin, glass: T ? 'glass' : skin.trim }, detail, { n: 1, cellar: false, land: ground });
      if (!T) lights(f, 0, tall, 3, detail ? 0.12 : -0.24, detail);
      // the wall over the eaves: two slopes and a square block between the stacks, with a small niche in it
      const c = 3.9, up = 17.2 * k, line: [number, number][] = [[-half, e], [half, e], ...(T ? [] : [[half, e + 0.35] as [number, number]]), [c, under(c) + 0.35], [c, up], [-c, up], [-c, under(c) + 0.35], ...(T ? [] : [[-half, e + 0.35] as [number, number]])], back = f.out.clone().negate();
      for (const [d, n] of [[0, f.out], [-t, back]] as const) { kit.material = skin.wall; const l = T ? 0 : 0.35; if (l) f.kit.quad(f.at(-half, e, d), f.at(half, e, d), f.at(half, e + l, d), f.at(-half, e + l, d), n); f.kit.quad(f.at(-half, e + l, d), f.at(half, e + l, d), f.at(c, under(c) + 0.35, d), f.at(-c, under(c) + 0.35, d), n); f.kit.quad(f.at(-c, under(c) + 0.35, d), f.at(c, under(c) + 0.35, d), f.at(c, up, d), f.at(-c, up, d), n); }
      kit.material = skin.trim;
      for (let i = 1; i < line.length; i++) { const [a, b] = [line[i], line[(i + 1) % line.length]]; kit.quad(f.at(...a, 0.08), f.at(...b, 0.08), f.at(...b, -t), f.at(...a, -t), f.at(b[1] - a[1], a[0] - b[0], 0).sub(f.at(0, 0, 0))); }
      if (!T) { ledge(f, -c, c, up - 0.25, up, 0.1, detail); f.block(-0.8, 0.8, up, up + 0.8, -t, 0.08); kit.quad(f.at(-0.8, up, -t), f.at(0.8, up, -t), f.at(0.8, up + 0.8, -t), f.at(-0.8, up + 0.8, -t), back); }
      if (!detail) { for (const q of [-1, 1]) f.kit.quad(f.at(q * half, e, 0.09), f.at(q * c, under(c), 0.09), f.at(q * c, under(c) + 0.35, 0.09), f.at(q * half, e + 0.35, 0.09), f.out); kit.material = skin.trim; for (const u of [-0.9, 0, 0.9]) f.fill({ u, half: 0.42, y0: under(c) + 0.4, spring: under(c) + 1.1, rise: 0.55 }, 0.06, 5); kit.material = 'dark'; f.fill({ u: 0, half: 0.24, y0: under(c) + 0.5, spring: under(c) + 1.1, rise: 0.3 }, 0.1, 5); }
      if (detail < 2) { kit.material = 'door'; const p = f.at(0, 0, 0.6); if (ground(p.x, p.z) < 0.8) f.panel(-0.8, 0.8, 0, 2.6 * k, 0.05); }
    }
    // stacks in pairs astride the ridge: at the end, by the hall, two thirds along the long wing between them (bird's-eye view of about 2010, cards)
    const L = alongX ? x1 - x0 : z1 - z0, tops = 18.6 * k;
    for (const s of first ? [L - 3] : [1.2, ...(out === 'b' ? [L * 0.42] : []), ...(T ? [] : [L - 3])]) for (const q of [-3.3, 3.3]) { const p = f.at(q, 0, -s); stack(kit, p.x, p.z, under(3.3) - 0.6, s < 2 ? tops : tops - 0.3, skin.wall, detail, s < 2 ? 0.7 : 0.75); }
  }
  // the hall: eight sides under a frieze and small battlements, a tall window of two lights in the four that no wing meets
  const R = HALL / Math.cos(Math.PI / 8), top = 18.4 * k, foot = Math.min(...[45, 135, 225, 315].map((a) => ground(Math.cos(a / 57.2958) * HALL, cz + Math.sin(a / 57.2958) * HALL)), 0) - 1, half = HALL * Math.tan(Math.PI / 8);
  const great: Row = { y: 9.5 * k, t: 13.9 * k, w: 1.05, rise: 1.7, frame: 0.32, only: (i) => i === 1, bars: [2, 4], deep: true }, small = (y: number): Row => ({ ...cell(y), only: (i) => i !== 1 });
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, f = facade(kit, Math.cos(a) * HALL, cz + Math.sin(a) * HALL, Math.cos(a), Math.sin(a)), open = i % 2 === 1;
    front(f, -half, half, open ? foot : e - 0.4, top, !open ? [] : T ? [great] : [{ ...small(2.4), minor: true }, small(6.6), small(10.7), great].sort((p, q) => p.y - q.y), { ...skin, glass: T ? 'glass' : skin.glass }, detail, { n: 3, cellar: false, land: ground, far: 1 });
    if (T) continue;
    if (open) { kit.material = skin.trim; const u = 0, d = detail ? 0.13 : -0.2; f.fill({ u, half: great.w, y0: great.y, spring: great.t, rise: great.rise! }, d, detail ? 3 : 7); lights(f, u, great, 2, d, detail); }
    kit.material = skin.trim;
    if (detail) f.block(-half, half, top - 0.5, top + 0.35, -0.35, 0.2); else { ledge(f, -half, half, top - 0.5, top, 0.3, detail); f.block(-half, half, top, top + 0.35, -0.35, 0.1); }
    kit.quad(f.at(-half, top - 0.1, -0.35), f.at(half, top - 0.1, -0.35), f.at(half, top + 0.35, -0.35), f.at(-half, top + 0.35, -0.35), f.out.clone().negate());
    if (detail === 0) merlons(f, -half, half, top + 0.35, 0.4, 0.95);
    if (detail === 0) for (const q of [-1, 1]) f.block(q > 0 ? half - 0.45 : -half, q > 0 ? half : -half + 0.45, open ? foot : e, top - 0.5, 0, 0.06);
  }
  const eighth = Math.PI / 8, r = 6.5, base = 21.6 * k, up = 31.3 * k;
  kit.material = 'tile'; turned(kit, 0, cz, [[R + (T ? 0.3 : -0.2), top + (T ? 0 : 0.05)], [r / Math.cos(eighth) - 0.2, base]], 8, eighth, 'open');
  // the lantern: a pointed window of two lights to each side, a frieze and small battlements, and a dome of eight ribbed sides with a window in each
  const s = r * Math.tan(eighth), light: Row = { y: 22.9 * k, t: 26.8 * k, w: 1, rise: 1.6 };
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, f = facade(kit, Math.cos(a) * r, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a)), hole = { u: 0, half: light.w, y0: light.y, spring: light.t, rise: light.rise! };
    kit.material = skin.wall;
    if (detail === 0) { f.panel(-s, s, base - 1, light.y, 0); f.wall(-s, s, light.y, up, [hole], 7, { depth: 0.24, reveal: skin.trim, back: skin.trim }); kit.material = skin.trim; f.surround(hole, 0.24, 0.06, 7); lights(f, 0, light, 2, -0.24, detail); }
    else { f.panel(-s, s, base - 1, up, 0); if (T) { kit.material = 'glass'; f.panel(-0.8, 0.8, light.y, light.t + 0.8, 0.08); continue; } kit.material = skin.trim; f.fill({ ...hole, half: light.w + 0.24, rise: light.rise! + 0.24 }, 0.06, 3); lights(f, 0, light, 2, 0.08, detail); }
    kit.material = skin.trim; if (!detail) for (const q of [-1, 1]) f.block(q > 0 ? s - 0.4 : -s, q > 0 ? s : -s + 0.4, base - 0.6, up - 0.9, 0, 0.1);
    if (!detail) ledge(f, -s, s, up - 1.15, up - 0.95, 0.12, detail); ledge(f, -s, s, up - 0.45, up, 0.42, detail);
    if (detail === 0) { for (let i = 0; i < 7; i++) f.block(-s + (i + 0.25) * s * 2 / 7, -s + (i + 0.75) * s * 2 / 7, up - 0.95, up - 0.45, 0, 0.2); merlons(f, -s, s, up, 0.45, 0.62, 0.1, 0.38); }
    // the window in the dome stands out of its curve
    const g = facade(kit, Math.cos(a) * 5.75, cz + Math.sin(a) * 5.75, Math.cos(a), Math.sin(a)), eye = { u: 0, half: 0.5, y0: 33.5 * k, spring: 34.7 * k, rise: 0.5 };
    kit.material = 'lead'; g.block(-0.72, 0.72, eye.y0 - 0.3, eye.spring + 0.1, -1.5, 0, detail > 0);
    const arcs = detail ? 3 : 5; kit.material = 'lead'; const arch = Array.from({ length: arcs + 1 }, (_, j) => { const b = Math.PI * j / arcs; return [Math.cos(b) * 0.72, eye.spring + 0.1 + Math.sin(b) * 0.72] as [number, number]; });
    kit.fan(arch.map(([x, y]) => g.at(x, y, 0)), g.out); for (let j = 0; j < arcs; j++) { const [p, q] = [arch[j], arch[j + 1]]; kit.quad(g.at(...p, 0), g.at(...q, 0), g.at(...q, -1.9), g.at(...p, -1.9), g.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - eye.spring, 0).sub(g.at(0, 0, 0))); }
    kit.material = 'glass'; g.fill(eye, 0.04, detail ? 3 : 6);
    if (!detail) { kit.material = 'white'; g.panel(-0.03, 0.03, eye.y0, eye.spring + eye.rise - 0.01, 0.07); g.panel(-0.5, 0.5, eye.y0 + 0.85, eye.y0 + 0.91, 0.07); }
  }
  // (apothems and heights off the section)
  const curve: [number, number][] = T ? [[6.55, 31.3], [4.4, 36.6], [0, h / k]] : detail ? [[6.55, 31.3], [5.75, 33.2], [4.85, 35.8], [1.7, 39.2], [1.85, 40.05], [0, h / k]] : [[6.55, 31.3], [6, 31.35], [5.75, 33.2], [4.85, 35.8], [3.6, 37.6], [2.45, 38.6], [1.6, 39.2]], q = 1 / Math.cos(eighth);
  kit.material = 'lead'; turned(kit, 0, cz, curve.map(([a, y]) => [a * q, y * k]), 8, eighth);
  if (!detail) {
    for (let i = 0; i < 8; i++) { const a = eighth + i * Math.PI / 4; for (let j = 1; j + 1 < curve.length; j++) { const [[r0, y0], [r1, y1]] = [curve[j], curve[j + 1]]; kit.beam(v3(Math.cos(a) * r0 * q, y0 * k, cz + Math.sin(a) * r0 * q), v3(Math.cos(a) * r1 * q, y1 * k, cz + Math.sin(a) * r1 * q), 0.16, 0.16, UP); } }
    kit.material = 'glass'; turned(kit, 0, cz, [[1.55 * q, 39.15 * k], [1.55 * q, 39.8 * k]], 8, eighth, 'open');
    kit.material = 'lead'; turned(kit, 0, cz, [[1.55 * q, 39.8 * k], [1.85 * q, 39.85 * k], [1.85 * q, 40.05 * k], [0.3, 40.5 * k], [0.12, h], [0, h + 0.2]], 8, eighth);
  }
  if (!T) { kit.material = 'iron'; kit.beam(v3(0, h, cz), v3(0, h + 5.8 * k, cz), 0.07, 0.07, v3(1, 0, 0)); }
  // beside the end of the short wing: a broad block under one pyramid of tiles on either hand and a lower link from it to the wing, a strip on the outer side of the western one
  // (plans of 1898 and of 1934, the air photograph of about 2010: Martins 2011, PDF p. 98; the height of the roof over the wall by the card delcampe-391124822)
  // (the end of a link against its block has no wall)
  for (const [i, [x0, z0, x1, z1, high, up]] of GATE_BLOCKS.slice(0, [5, 4, 2][detail]).entries()) wing(kit, { box: [x0, z0, x1, z1], hide: ['', '', 'l', 'r', ''][i], eaves: high, rise: up, skin, step: high > 6 ? 3.6 : 3.1, far: 0, cellar: false, rows: detail ? [] : [window(1.5, high > 6 ? 2.1 : 1.7, 0.6)] }, ground, detail);
  // the kitchens and shops in the eastern corner of the yard, as the plan of 1934 has them; the one that stands askew is on that of 1898 too (heights: none was seen over the wall)
  if (year >= 1932 && year < 1950 && !T) {
    for (const [x0, z0, x1, z1, high] of (detail ? [[12, -33, 21.6, -0.2, 5.6], [21.6, -41.9, 37.5, -32.4, 5.2], [21.6, -11, 42.4, -0.2, 4.8]] : [[12, -33, 21.6, -0.2, 5.6], [21.6, -41.9, 37.5, -32.4, 5.2], [21.6, -10.3, 34.4, -0.2, 4.8], [34.4, -13, 42.4, -0.2, 4.8]]) as [number, number, number, number, number][])
      wing(kit, { box: [x0, z0, x1, z1], eaves: high, rise: Math.min(x1 - x0, z1 - z0) * 0.2, skin, step: 4.4, lite: true, far: 2, rows: detail ? [] : [window(high * 0.35, 1.3, 0.6, { frame: 0 })] }, ground, detail);
    if (!detail) askew(kit, [[30.9, -28.5], [36.7, -22.2], [31.1, -16.9], [25.2, -22.6]], 5, 1.7, skin, ground, detail);
    if (!detail) askew(kit, [[22.6, -32.4], [29.4, -26.9], [26.9, -24.3], [21.6, -29]], 3.4, 0.7, skin, ground, detail);
  }
  if (yards) {
    // (as they are on that plan: a whole wheel in the western corner, halves at the end of the long wing)
    const [turn, h2] = [Math.PI * 2, Math.PI / 2];
    wheel(kit, -30.9, -25.7, 14.8, 0, turn, 18, ground, detail); wheel(kit, -17.2, -150, 13.8, h2, h2 * 3, 9, ground, detail); wheel(kit, 1.6, -153.4, 14, -turn / 2, 0, 9, ground, detail);
    for (const z of [-114.9, -150]) wheel(kit, 19.6, z, 14, -h2, h2, 9, ground, detail);
  }
  // workshops, kitchens and the like, filled in between the wings since (today's map; their heights are guesses)
  if (year >= 1950) for (const [x0, z0, x1, z1, high, flat] of [[12, -42, 22.4, -0.3, 6.4], [22.4, -43.4, 38.6, -30.6, 5.4], [32.8, 8.2, 41, 17.5, 4.6], [32.8, -12.3, 42.7, 8.2, 5], [-43.2, -43.4, -29.3, -0.9, 6], [-29.3, -43.4, -20.5, -34.9, 5.4], [-23.9, -33.9, -10.1, -0.5, 6.4], [22.2, -103, 41, -77, 6, 1]] as const)
    wing(kit, { box: [x0, z0, x1, z1], eaves: high, rise: flat ? 0 : Math.min(x1 - x0, z1 - z0) * 0.2, roof: flat ? 'flat' : 'hip', skin: flat ? { ...WHITE, wall: 'plaster', roof: 'gravel' } : WHITE, step: 4.4, lite: true, far: 2, rows: [window(high * 0.45, 1.1, 0.6, { frame: 0 })] }, ground, detail);
}

/** The end of the first wing, a front of its own to the court before it: three storeys of three windows, battlements, a low tower over the door (photograph of about 2010). */
function courtFront(f: Facade, half: number, foot: number, k: number, rows: Row[], skin: Skin, ground: Ground, detail: Detail, eaves: number) {
  const { kit } = f, top = 14.8 * k, up = 17.6 * k, c = 2.6, back = f.out.clone().negate(), wide = (r: Row): Row => ({ ...r, w: 1.25, bars: [4, 3] });
  const door: Row = { y: 0.05, t: 3.4 * k, w: 0.95, frame: 0.3, back: 'door' }, u = 3.1;
  front(f, -half, -u, foot, top, rows, skin, detail, { n: 1, cellar: false, land: ground, far: 1 });
  front(f, -u, u, foot, top, [door, wide(rows[1]), wide(rows[2])], skin, detail, { n: 1, cellar: false, land: ground, far: 1 });
  front(f, u, half, foot, top, rows, skin, detail, { n: 1, cellar: false, land: ground, far: 1 });
  kit.material = skin.wall; f.panel(-c, c, top, up, 0.05);
  // its back over the tiles, and its sides
  for (const [a, b, y0, y1] of [[-half, half, eaves - 0.1, top], [-c, c, top, up]]) { kit.quad(f.at(a, y0, -0.4), f.at(b, y0, -0.4), f.at(b, y1, -0.4), f.at(a, y1, -0.4), back); for (const q of [-1, 1]) { const x = q < 0 ? a : b; kit.quad(f.at(x, y0, 0.05), f.at(x, y1, 0.05), f.at(x, y1, -0.4), f.at(x, y0, -0.4), f.at(q, 0, 0).sub(f.at(0, 0, 0))); } }
  kit.material = skin.trim;
  kit.quad(f.at(-half, top, 0), f.at(half, top, 0), f.at(half, top, -0.4), f.at(-half, top, -0.4), UP); kit.quad(f.at(-c, up, 0.05), f.at(c, up, 0.05), f.at(c, up, -0.4), f.at(-c, up, -0.4), UP);
  if (detail === 2) return;
  for (const [a, b] of [[-half, -c], [c, half]]) ledge(f, a, b, top - 0.35, top, 0.2, detail);
  ledge(f, -c, c, up - 0.35, up, 0.25, detail);
  if (detail) return;
  for (const [a, b] of [[-half, -c], [c, half]]) merlons(f, a, b, top, 0.4, 0.75, -0.3, 0.1); merlons(f, -c, c, up, 0.4, 0.75, -0.3, 0.15);
  for (const [x, y] of [[-half + 0.4, top], [half - 0.4, top], [-c + 0.4, up], [c - 0.4, up]]) { f.block(x - 0.4, x + 0.4, y, y + 0.9, -0.4, 0.2); kit.quad(f.at(x - 0.4, y, -0.4), f.at(x + 0.4, y, -0.4), f.at(x + 0.4, y + 0.9, -0.4), f.at(x - 0.4, y + 0.9, -0.4), back); }
  f.panel(-0.85, 0.85, top + 0.4, up - 0.6, 0.1); kit.material = skin.wall; f.panel(-0.65, 0.65, top + 0.55, up - 0.75, 0.13);
}

/** The office before it: two storeys of paired lights, a frieze and battlements, a tower of three sides over the door. */
function office(kit: MeshKit, [w, d, h]: readonly [number, number, number], ground: Ground, detail: Detail, year: number) {
  const now = washed(year), skin: Skin = { wall: now ? 'white' : 'plaster', trim: now ? 'stone' : 'white', roof: 'tile' }, T = detail === 2, e = h * 0.8, s = e * 0.5, out = 2.1, half = 5.2, z1 = -out;
  // near by the hole of a window is closed with a plate of stone, cut into two pointed lights (cards of about 1910)
  const pair = (y: number, t: number, rise: number): Row => ({ y, t, w: 0.86, rise, frame: 0.26, deep: true, ...(T ? {} : { back: skin.trim }) });
  const rows = [pair(1.5, 4, 0.86), pair(s + 1.2, s + 3.7, 0.6)], step = 3.9, quoins = 0.5, leave = (face: string, u: number) => face === 'f' && Math.abs(u) < half + 1.2;
  wing(kit, { box: [-w / 2, -d, w / 2, z1], eaves: e, rise: 0, roof: 'none', skin, step, rows, quoins, bands: [[0, 0.5, 0.12]], leave }, ground, detail);
  if (!T) for (const [i, { f, half: l }] of boxFaces(kit, -w / 2, -d, w / 2, z1).entries()) {
    const face = 'frbl'[i], { n, pitch, radius, trim } = rowLayout(l * 2, rows, { step, quoins });
    for (let j = 0; j < n; j++) {
      const u = (j - (n - 1) / 2) * pitch, p = f.at(u, 0, 0.6);
      if ([u - 1.12, u, u + 1.12].some((x) => leave(face, x))) continue;
      for (const [m, r] of rows.entries()) {
        const w = Math.min(r.w, radius - trim(r)); if (Math.max(ground(p.x, p.z), ground(f.at(u - w, 0, 0.6).x, f.at(u - w, 0, 0.6).z), ground(f.at(u + w, 0, 0.6).x, f.at(u + w, 0, 0.6).z)) > r.y) continue;
        lights(f, u, { ...r, w }, 2, detail ? 0.12 : -0.24, detail);
        if (!detail) { kit.material = skin.trim; if (m) { f.block(u - w - 0.45, u + w + 0.45, r.t + r.rise! + 0.34, r.t + r.rise! + 0.46, 0, 0.16); for (const q of [-1, 1]) f.block(u + q * (w + 0.39) - 0.06, u + q * (w + 0.39) + 0.06, r.t - 0.3, r.t + r.rise! + 0.4, 0, 0.14); } else f.block(u - w - 0.5, u + w + 0.5, r.y - 0.2, r.y, 0, 0.2); }
      }
    }
  }
  wing(kit, { box: [-w / 2 + 0.5, -d + 0.5, w / 2 - 0.5, z1 - 0.5], eaves: e - 0.1, rise: h - e, over: 0, skin, hide: 'frbl' }, ground, detail);
  // the gutter behind the battlements
  kit.material = 'plaster'; rim(kit, [-w / 2, -d, w / 2, z1], [-w / 2 + 0.5, -d + 0.5, w / 2 - 0.5, z1 - 0.5], e, e - 0.1);
  // slender round stacks behind the battlements on the cards; none is seen from the air about 2010
  if (!now && !T) for (const x of [-w / 2 + 3.5, -half - 1.4, half + 1.4, w / 2 - 3.5]) { kit.material = 'white'; turned(kit, x, z1 - 2.6, [[0.42, e - 0.1], [0.42, e + 0.9], [0.32, e + 1], [0.32, e + 3.2], [0.42, e + 3.3], [0.42, e + 3.5]], detail ? 6 : 8); }
  const crown = (f: ReturnType<typeof facade>, a: number, b: number, y: number) => {
    kit.material = skin.trim; ledge(f, a, b, y - 0.35, y, 0.28, detail); if (detail === 2) return;
    // the row of small arches under them
    if (!detail) for (let i = 0, m = Math.round((b - a) / 0.6), g = (b - a) / m; i < m; i++) kit.tri(f.at(a + i * g, y - 0.35, 0.14), f.at(a + (i + 1) * g, y - 0.35, 0.14), f.at(a + (i + 0.5) * g, y - 0.95, 0.14), f.out);
    const n = Math.max(2, Math.round((b - a) / (detail ? 2.4 : 1.2))), p = (b - a) / n; for (let i = 0; i < n; i++) { const l = a + (i + 0.15) * p, r = a + (i + 0.72) * p; f.block(l, r, y, y + 0.75, -0.2, 0.28); kit.quad(f.at(l, y, -0.2), f.at(r, y, -0.2), f.at(r, y + 0.75, -0.2), f.at(l, y + 0.75, -0.2), f.out.clone().negate()); }
  };
  for (const { f, half: l } of boxFaces(kit, -w / 2, -d, w / 2, z1)) crown(f, -l, l, e);
  // the tower
  const top = e + 1, foot = Math.min(ground(0, 0), ground(-half, 0), ground(half, 0), 0) - 1, plan: [number, number][] = [[-half, z1], [-half * 0.55, 0], [half * 0.55, 0], [half, z1]];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [plan[i], plan[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz);
    const plate = T ? {} : { back: skin.trim, deep: true }, main: Row = { y: s + 1.2, t: s + 3.9, w: 1.15, rise: 0.75, frame: 0.3, ...plate }, low: Row = { y: 1.5, t: 4, w: 0.55, rise: 0.55, frame: 0.2, ...plate }, high: Row = { y: s + 1.4, t: s + 3.9, w: 0.38, rise: 0.4, frame: 0.2, ...plate };
    front(f, -l / 2, l / 2, foot, top, i === 1 ? [{ y: 0.3, t: 3.6, w: 0.95, rise: 0.95, back: 'door', frame: 0.35 }, main] : [low, high], { ...skin, wall: 'white' }, detail, { n: 1, cellar: false });
    if (!T) { const d = detail ? 0.12 : -0.24; if (i === 1) lights(f, 0, main, 4, d, detail); else { lights(f, 0, low, 2, d, detail); lights(f, 0, high, 1, d, detail); } }
    crown(f, -l / 2, l / 2, top);
  }
  const back = facade(kit, 0, z1, 0, -1); kit.material = skin.trim; back.panel(-half, half, e - 0.2, top, 0); kit.material = 'gravel'; kit.fan(plan.map(([x, z]) => v3(x, top - 0.1, z)), UP);
}

/** A plain block of later years: a workshop under white sheet or tiles, or a house on its true outline under a flat roof. */
function block(kit: MeshKit, size: readonly [number, number, number], ring: readonly (readonly [number, number])[] | null, roof: string, ground: Ground, detail: Detail) {
  const [w, d, h] = size, skin: Skin = { wall: 'plaster', trim: 'concrete', roof: roof === 'sheet' ? 'white' : roof === 'tile' ? 'tile' : 'lead' }, flat = roof === 'flat';
  if (!ring) return wing(kit, { box: [-w / 2, -d, w / 2, 0], eaves: flat ? h : h * 0.72, rise: flat ? 0 : h * 0.28, roof: flat ? 'flat' : roof === 'sheet' ? 'gable' : 'hip', skin, step: 5, lite: true, far: 3, rows: [{ y: h * 0.36, t: h * 0.55, w: 1.1, frame: 0, bars: [3, 1] }] }, ground, detail);
  const foot = Math.min(0, ...ring.map(([x, z]) => ground(x, z))) - 1, n = Math.max(1, Math.round(h / 3.6)), s = h / n, turn = Math.sign(ring.reduce((a, p, i) => { const q = ring[(i + 1) % ring.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0));
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.1) return;
    const f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (q[1] - p[1]) / l * turn, -(q[0] - p[0]) / l * turn);
    front(f, -l / 2, l / 2, foot, h, l < 5 ? [] : Array.from({ length: n }, (_, k): Row => ({ y: k * s + 1.1, t: k * s + 2.5, w: 0.8, frame: 0, bars: [2, 1] })), skin, detail, { step: 3.6, lite: true, far: 3, cellar: false, land: ground });
  });
  kit.material = skin.roof; swept(kit, ring.map(([x, z]) => [x, z] as [number, number]), [[0.25, h - 0.3], [0.25, h], [0, h]]);
}

/** prison: look.part says which of it: none the wings and the hall, 'office', 'block' (look.roof: 'sheet', 'tile', 'flat'). look.yards: false once the round yards were gone, true before; none: by the year. */
export const prison: Builder = (kit, it, ground, detail, year) => {
  const look = it.look ?? {};
  if (look.part === 'office') return office(kit, it.size, ground, detail, year);
  if (look.part !== 'block') return cells(kit, it.size, ground, detail, year, Boolean(look.yards ?? year < 1950));
  const a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), own = it.outline?.map(([x, z]): [number, number] => { const dx = x - it.at[0], dz = z - it.at[1]; return [dx * oz - dz * ox, dx * ox + dz * oz]; });
  block(kit, it.size, own ?? null, String(look.roof ?? 'flat'), ground, detail);
};
