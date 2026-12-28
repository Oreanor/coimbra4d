import { swept, turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { boxFaces, facade, front, ledge, v3, walling, window, wing, type Box, type Detail, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The Penitenciaria (1876-1901), a prison of single cells after Ricardo Julio Ferraz. Its outline and that of all that stands in its walls are today's map's; what each part
// was, and the round yards, are on its general plan of 1898 (sites/coimbra-timeline/images/gaps1/1898-goes-penitentiary-general-plan-gaps1-331.jpg); the office is on a card of about 1910, the lantern
// and the end of a wing on a photograph of 1915. The walls, 170 m and 450 m round, are in data/walls.json: they go up and down with the land.

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, UP = v3(0, 1, 0);
/** half a wing's breadth; the middle of the hall from the front; from its middle to its sides, m */
const HALF = 8.2, MIDDLE = 55, HALL = 20.3;

/** A yard where each man walked by himself: walls like the spokes of a wheel round a warder's hut. `a0` … `a1`: how much of the wheel there is. */
function wheel(kit: MeshKit, x: number, z: number, r: number, a0: number, a1: number, spokes: number, ground: Ground, detail: Detail) {
  if (detail === 2) return;
  const at = (a: number, d: number): [number, number] => [x + Math.cos(a) * d, z + Math.sin(a) * d], whole = a1 - a0 > 6.2, high = { high: 2.8, cope: 'stone' };
  for (let i = 0; i < spokes; i++) { const [a, b] = [a0 + (a1 - a0) * i / spokes, a0 + (a1 - a0) * (i + 1) / spokes]; walling(kit, at(a, r), at(b, r), 0.3, ground, 'plaster', detail, high); walling(kit, at(a, 2.1), at(a, r), 0.3, ground, 'plaster', detail, high); }
  if (!whole) walling(kit, at(a1, 2.1), at(a1, r), 0.3, ground, 'plaster', detail, high);
  const y = ground(x, z); kit.material = 'plaster'; turned(kit, x, z, [[2.1, y - 1], [2.1, y + 3.4]], 8); kit.material = 'tile'; turned(kit, x, z, [[2.5, y + 3.3], [0, y + 4.6]], 8);
}

/** The wings, the hall they meet in with its lantern and dome, and what was built between them. The floor is the hall's. */
function cells(kit: MeshKit, size: readonly [number, number, number], ground: Ground, detail: Detail, year: number, yards: boolean) {
  const [w, , h] = size, T = detail === 2, cz = -MIDDLE, e = h * 0.375, rise = h * 0.14, long = 149, in_ = HALL - 2;
  const rows: Row[] = [window(1.9, 0.85, 0.5, { frame: 0.12, bars: [2, 1], deep: false, minor: true }), window(e * 0.6, 0.85, 0.5, { frame: 0.12, bars: [2, 1] })];
  // (a wing ends in a gable with tall lights: over them the corridor between the cells has its day)
  const end: Row[] = [{ y: e * 0.2, t: e * 0.72, w: 0.95, rise: 0.95, bars: [2, 4], frame: 0.26, only: (i, n) => Math.abs(i - (n - 1) / 2) < 1.2 }];
  const arms: [Box, string, 'f' | 'r' | 'b' | 'l'][] = [[[-HALF, cz + in_, HALF, 0], 'b', 'f'], [[-HALF, -long, HALF, cz - in_], 'f', 'b'], [[in_, cz - HALF, w / 2, cz + HALF], 'l', 'r'], [[-w / 2, cz - HALF, -in_, cz + HALF], 'r', 'l']];
  for (const [box, hide, out] of arms) {
    wing(kit, { box, hide, eaves: e, rise, roof: 'gable', skin: WHITE, rows, faces: { [out]: end }, step: 2.6, lite: true, bands: [[e * 0.48, 0.25, 0.1]], quoins: 0.7, far: 3 }, ground, detail);
    if (detail === 2) continue;
    const f = boxFaces(kit, ...box)['frbl'.indexOf(out)].f; kit.material = 'glass'; f.fill({ u: 0, half: 0.8, y0: e + rise * 0.34, spring: e + rise * 0.34, rise: 0.8 }, 0.08, detail ? 5 : 10);
    kit.material = 'stone'; for (const s of [-1, 1]) f.block(s * HALF - 0.6, s * HALF + 0.6, e, e + 1.1, -0.9, 0.3);
  }
  // the hall: eight sides, high arched lights on the four that no wing meets
  const R = HALL / Math.cos(Math.PI / 8), top = h * 0.43, foot = Math.min(...[45, 135, 225, 315].map((a) => ground(Math.cos(a / 57.2958) * HALL, cz + Math.sin(a / 57.2958) * HALL)), 0) - 1, half = HALL * Math.tan(Math.PI / 8);
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, f = facade(kit, Math.cos(a) * HALL, cz + Math.sin(a) * HALL, Math.cos(a), Math.sin(a)), open = k % 2 === 1;
    front(f, -half, half, open ? foot : e - 0.4, top, open ? [{ y: 1.6, t: 2.9, w: 0.6, frame: 0.16, minor: true, bars: [2, 2] }, { y: top * 0.46, t: top * 0.72, w: 0.85, rise: 0.85, frame: 0.24, bars: [2, 4] }] : [], WHITE, detail, { step: 3.6, cellar: false, far: 2, land: ground });
    if (!T) { kit.material = 'stone'; ledge(f, -half, half, top - 0.5, top, 0.3, detail); }
  }
  const r = 6.2, base = h * 0.6, up = h * 0.79, n = T ? 8 : 16, eighth = Math.PI / 8;
  kit.material = 'tile'; turned(kit, 0, cz, [[R + 0.6, top - 0.05], [r / Math.cos(eighth) - 0.2, base + 0.4]], 8, eighth);
  // the lantern: a pair of lights to each side under a frieze and small battlements, a ribbed dome (card of about 1910)
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, f = facade(kit, Math.cos(a) * r, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a)), s = r * Math.tan(eighth);
    kit.material = 'plaster'; f.panel(-s, s, base - 1, up, 0); kit.material = 'glass';
    if (T) { f.panel(-s * 0.55, s * 0.55, base + 1.2, up - 1.4, 0.08); continue; }
    for (const u of [-0.75, 0.75]) f.fill({ u, half: 0.5, y0: base + 1.1, spring: up - 2.1, rise: 0.5 }, 0.08, detail ? 3 : 6);
    kit.material = 'stone'; for (const q of [-1, 1]) f.block(q * s - 0.25, q * s + 0.25, base - 0.6, up, 0, 0.14); ledge(f, -s, s, up - 0.5, up, 0.32, detail);
    if (detail === 0) for (let i = 0; i < 4; i++) f.block(-s + (i + 0.2) * s / 2, -s + (i + 0.75) * s / 2, up, up + 0.5, 0.05, 0.32);
  }
  const d = h - up, q = r / Math.cos(eighth); kit.material = 'lead';
  turned(kit, 0, cz, T ? [[q, up], [q * 0.72, up + d * 0.5], [0, h]] : [[q, up], [q * 0.97, up + d * 0.2], [q * 0.85, up + d * 0.42], [q * 0.63, up + d * 0.6], [q * 0.34, up + d * 0.72], [q * 0.12, up + d * 0.76], [q * 0.12, up + d * 0.88], [0, h]], n, eighth);
  // two low buildings beside the end of the short wing, on the plan of 1898 and on today's map
  for (const box of [[-33.5, 6.5, -17, 17.5], [15.3, 8.2, 30.5, 17.5]] as Box[]) wing(kit, { box, eaves: 4.6, rise: 2, skin: WHITE, step: 3.4, rows: [window(1.3, 1.6, 0.55)] }, ground, detail);
  if (yards) {
    // (as they are on that plan: a whole wheel in the western corner, halves at the end of the long wing)
    const [turn, h2] = [Math.PI * 2, Math.PI / 2];
    wheel(kit, -30.9, -25.7, 14.8, 0, turn, 18, ground, detail); wheel(kit, -17.2, -150, 13.8, h2, h2 * 3, 9, ground, detail); wheel(kit, 1.6, -153.4, 14, -turn / 2, 0, 9, ground, detail);
    for (const z of [-114.9, -150]) wheel(kit, 19.6, z, 14, -h2, h2, 9, ground, detail);
  }
  // workshops, kitchens and the like, filled in between the wings since (today's map; their heights are guesses)
  if (year >= 1950) for (const [x0, z0, x1, z1, high, flat] of [[12, -42, 22.4, 1.2, 6.4], [22.4, -43.4, 38.6, -30.6, 5.4], [30.5, 8.2, 41, 17.5, 4.6], [30, -12.3, 42.7, 8.2, 5], [-43.2, -43.4, -29.3, 6.8, 6], [-29.3, -43.4, -20.5, -34.9, 5.4], [-29.2, -0.2, -6.5, 6.5, 5], [-23.9, -33.9, -10.1, -0.2, 6.4], [22.2, -103, 41, -77, 6, 1]] as const)
    wing(kit, { box: [x0, z0, x1, z1], eaves: high, rise: flat ? 0 : Math.min(x1 - x0, z1 - z0) * 0.2, roof: flat ? 'flat' : 'hip', skin: flat ? { ...WHITE, wall: 'plaster', roof: 'gravel' } : WHITE, step: 4.4, lite: true, far: 2, rows: [window(high * 0.45, 1.1, 0.6, { frame: 0 })] }, ground, detail);
}

/** The office before it: two storeys of paired lights, a frieze and battlements, a tower of three sides over the door. */
function office(kit: MeshKit, [w, d, h]: readonly [number, number, number], ground: Ground, detail: Detail) {
  const skin: Skin = { wall: 'plaster', trim: 'white', roof: 'tile' }, e = h * 0.8, s = e * 0.5, out = 2.1, half = 5.2, z1 = -out;
  const pair = (y: number, t: number): Row => ({ y, t, w: 0.85, rise: 0.85, frame: 0.32, bars: [2, 3] });
  wing(kit, { box: [-w / 2, -d, w / 2, z1], eaves: e, rise: 0, roof: 'none', skin, step: 3.9, rows: [pair(1.3, s - 1.9), pair(s + 1, e - 2.4)], quoins: 0.5, bands: [[0, 0.5, 0.12], [s - 0.1, 0.25, 0.12]], leave: (face, u) => face === 'f' && Math.abs(u) < half + 1.2 }, ground, detail);
  wing(kit, { box: [-w / 2 + 0.5, -d + 0.5, w / 2 - 0.5, z1 - 0.5], eaves: e - 0.1, rise: h - e, over: 0, skin, hide: 'frbl' }, ground, detail);
  const crown = (f: ReturnType<typeof facade>, a: number, b: number, y: number) => {
    kit.material = 'white'; ledge(f, a, b, y - 0.7, y, 0.28, detail); if (detail === 2) return;
    const n = Math.max(2, Math.round((b - a) / (detail ? 2.4 : 1.2))), p = (b - a) / n; for (let i = 0; i < n; i++) f.block(a + (i + 0.15) * p, a + (i + 0.72) * p, y, y + 0.75, -0.2, 0.28);
  };
  for (const { f, half: l } of boxFaces(kit, -w / 2, -d, w / 2, z1)) crown(f, -l, l, e);
  // the tower
  const top = h * 1.02, foot = Math.min(ground(0, 0), ground(-half, 0), ground(half, 0), 0) - 1, plan: [number, number][] = [[-half, z1], [-half * 0.55, 0], [half * 0.55, 0], [half, z1]];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [plan[i], plan[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz);
    front(f, -l / 2, l / 2, foot, top, i === 1 ? [{ y: 0.3, t: s - 2, w: 0.95, rise: 0.95, back: 'door', frame: 0.35 }, { y: s + 1, t: e - 2.2, w: 1.75, rise: 1.1, bars: [3, 3], frame: 0.35 }] : [{ y: 1.6, t: s - 2, w: 0.4, rise: 0.4, frame: 0.2, bars: [1, 2] }, { y: s + 1, t: e - 2, w: 0.4, rise: 0.4, frame: 0.2, bars: [1, 2] }], { ...skin, wall: 'white' }, detail, { n: 1, cellar: false });
    crown(f, -l / 2, l / 2, top);
  }
  const back = facade(kit, 0, z1, 0, -1); kit.material = 'white'; back.panel(-half, half, e - 0.2, top, 0); kit.material = 'gravel'; kit.fan(plan.map(([x, z]) => v3(x, top - 0.1, z)), UP);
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
  if (look.part === 'office') return office(kit, it.size, ground, detail);
  if (look.part !== 'block') return cells(kit, it.size, ground, detail, year, Boolean(look.yards ?? year < 1950));
  const a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), own = it.outline?.map(([x, z]): [number, number] => { const dx = x - it.at[0], dz = z - it.at[1]; return [dx * oz - dz * ox, dx * ox + dz * oz]; });
  block(kit, it.size, own ?? null, String(look.roof ?? 'flat'), ground, detail);
};
