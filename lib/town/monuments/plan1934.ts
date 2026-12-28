import { Vector3 } from 'three';
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { bellGable } from './medievalParts.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, ledge, MeshKit, window, wing, type Box, type Row, type Skin } from './modernParts.ts';

/**
 * Large buildings that we know from the town plan of 1934 (1:1000, José Baptista Lopes; laid on our metres, some 2 m off).
 *   KNOWN: where they stood, their outlines, which way the roofs ran; of the workers' quarter also its houses (Calmeiro 2021, pp. 194-197).
 *   KNOWN of the workers' quarter besides: fronts, doors and windows, by two photographs (sites/coimbra-timeline/images/gaps1/c1900-1955-workers-quarter-chapel-and-palm-ag-0211-gaps1-314.jpg and
 *   c1945-1955-workers-quarter-and-slaughterhouse-sn-17-gaps1-315.jpg): every house a door between two windows, and each of them on the ground before it, so that the roofs go down the street in steps.
 *   GUESSED: heights; elsewhere doors and windows too, kept plain.
 * A part: [left, back, right, front, eaves, rise, ridge along x or z, openings], metres in the building's own frame;
 * openings: d dwellings to the front, b dwellings to the back, h a hall with high windows, g gates to the front, c the chapel, its door to the back.
 */
type Part = readonly [number, number, number, number, number, number, 'x' | 'z', string];
const SKIN: Skin = { wall: 'plaster', trim: 'stone', roof: 'tile' }, HOMES: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };
const HIGH = window(2.6, 1.4, 0.8), LOW: Row = window(0.95, 1.25, 0.45, { only: (i) => i % 3 !== 1 }), DOOR: Row = { y: 0.05, t: 2.15, w: 0.5, back: 'timber', deep: false, only: (i) => i % 3 === 1 }, GATE: Row = { y: 0, t: 2.8, w: 1.2, back: 'timber' };
/** Gabled roofs side by side, their gables to the front: `n` of them over a hall `w` wide and `d` deep. */
const ribs = (n: number, w: number, d: number, eaves: number): Part[] => Array.from({ length: n }, (_, i) => [-w / 2 + i * w / n, -d, -w / 2 + (i + 1) * w / n, 0, eaves, w / n * 0.32, 'z', 'g'] as const);

const PLANS: Record<string, readonly Part[]> = {
  slaughterhouse: [[-19.5, -10, 18.5, -1, 5, 2.4, 'x', 'g'], [20.5, -26, 29.5, 0, 5, 2.4, 'z', 'h'], [-29.5, -34, -20.5, -3, 5, 2.4, 'z', 'h'], [-27.5, -43, 28.5, -34, 5, 2.4, 'x', 'h'], [-10.5, -24, 11.5, -16, 5, 2.2, 'x', 'h']],
  quarter: [[-36.5, -9.4, 36.5, 0, 3.1, 2.4, 'x', 'd'], [9.5, -37, 34.5, -29, 3.1, 2.1, 'x', 'b'], [-30.5, -37, -5.5, -29, 3.1, 2.1, 'x', 'b'], [-1.2, -31.8, 6, -17.4, 4.3, 1.6, 'z', 'c']],
  hallCumeada: ribs(13, 61, 32.6, 4.4),
  hallCouraca: ribs(11, 44.6, 19.6, 4.4),
  riverYard: [[-44.5, -12, 44.5, 0, 7, 3, 'x', 'h'], [-44.5, -33, -31.5, -12, 7, 3, 'z', 'h'], [-9.5, -32, -0.5, -12, 7, 2.4, 'z', 'h'], ...[0, 1, 2, 3].map((i) => [-29.5 + i * 4.5, -31, -25 + i * 4.5, -13, 4.2, 1.5, 'z', 'g'] as const), [5.5, -25, 32.5, -16, 5, 2.4, 'x', 'h']],
};

/** Draws what stands on a floor of its own, `y` over the entry's. */
function raised(kit: MeshKit, y: number, ground: Ground, draw: (kit: MeshKit, ground: Ground) => void) {
  const own = new MeshKit(); draw(own, (x, z) => ground(x, z) - y);
  for (const [matter, geometry] of own.finish()) { geometry.translate(0, y, 0); kit.material = matter; const p = geometry.getAttribute('position'), at = (i: number) => new Vector3(p.getX(i), p.getY(i), p.getZ(i)); for (let i = 0; i < p.count; i += 3) kit.tri(at(i), at(i + 1), at(i + 2)); }
}
/** The width of one of the fifteen houses of the quarter, a door between two windows, m. */
const HOME = 8.2;
/** A row of single-storey houses, each on the ground before its door; neighbours that lie nearly level have one roof. */
function row(kit: MeshKit, [x0, z0, x1, z1]: Box, eaves: number, rise: number, ground: Ground, detail: Detail, back: boolean) {
  const n = Math.round((x1 - x0) / HOME), w = (x1 - x0) / n, door = (i: number) => ground(x0 + (i + 0.5) * w, back ? z0 - 1 : z1 + 1) + 0.1, homes = [LOW, DOOR];
  for (let i = 0, j; i < n; i = j) {
    const floors = [door(i)]; for (j = i + 1; j < n && Math.abs(door(j) - floors[0]) < 0.22; j++) floors.push(door(j));
    const box: Box = [x0 + i * w, z0, x0 + j * w, z1]; raised(kit, floors.reduce((a, b) => a + b) / floors.length, ground, (own, land) => wing(own, { box, eaves, rise, along: 'x', roof: 'gable', skin: HOMES, step: w / 3, over: 0.3, cellar: false, faces: { f: back ? [LOW] : homes, b: back ? homes : [LOW], l: [], r: [] } }, land, detail));
  }
}
/** The chapel of the quarter: a white front with posts at its corners, a cornice and a bell gable, a round-topped door between two narrow windows; behind it a plain room under tiles. */
function chapel(kit: MeshKit, [x0, z0, x1, z1]: Box, eaves: number, rise: number, land: Ground, detail: Detail) {
  const HIGH_FRONT = 5.7, THICK = 0.55, foot = Math.min(land(x0, z0), land(x1, z0), 0) - 1;
  wing(kit, { box: [x0 + 0.15, z0 + THICK, x1 - 0.15, z1], eaves, rise, along: 'z', roof: 'gable', skin: HOMES, over: 0.25, cellar: false, hide: 'b', faces: { f: [], l: [], r: [] } }, land, detail);
  const f = facade(kit, (x0 + x1) / 2, z0, 0, -1), half = (x1 - x0) / 2, arc = detail === 0 ? 8 : 4, windows = [-1, 1].map((s) => ({ u: s * half * 0.56, half: 0.32, y0: 1.2, spring: 2.6, rise: 0.32 })), way = { u: 0, half: 0.72, y0: 0, spring: 2.5, rise: 0.72 };
  // the front is a wall of its own, higher than the roof behind it
  kit.material = 'white'; if (detail === 2) f.panel(-half, half, foot, HIGH_FRONT, 0); else f.wall(-half, half, foot, HIGH_FRONT, [windows[0], way, windows[1]], arc, { depth: 0.28, reveal: 'stone', back: 'glass' });
  kit.material = 'white'; facade(kit, (x0 + x1) / 2, z0 + THICK, 0, 1).panel(-half, half, eaves - 0.5, HIGH_FRONT, 0); for (const [x, s] of [[x0, -1], [x1, 1]]) facade(kit, x, z0 + THICK / 2, s, 0).panel(-THICK / 2, THICK / 2, foot, HIGH_FRONT, 0);
  if (detail === 2) { kit.material = 'timber'; f.panel(-0.72, 0.72, 0, 3, 0.06); }
  kit.material = 'timber'; if (detail < 2) { f.panel(-way.half, way.half, 0, 2.4, -0.2); kit.material = 'stone'; f.panel(-way.half, way.half, 2.4, 2.52, -0.18); for (const o of [...windows, way]) f.surround(o, 0.16, 0.07, arc); }
  // corner posts, plinth and cornice, the parapet over it with its knobs, the bell gable in its middle
  kit.material = 'white'; for (const s of [-1, 1]) f.block(s > 0 ? half - 0.6 : -half, s > 0 ? half : -half + 0.6, foot, HIGH_FRONT - 0.4, 0, 0.1);
  kit.material = 'stone'; if (detail < 2) { for (const s of [-1, 1]) f.block(s > 0 ? way.half + 0.18 : -half, s > 0 ? half : -way.half - 0.18, foot, 0.45, 0, 0.13); ledge(f, -half - 0.12, half + 0.12, HIGH_FRONT - 0.4, HIGH_FRONT, 0.24, detail); }
  kit.material = 'white'; kit.box((x0 + x1) / 2, z0 + THICK / 2, HIGH_FRONT, HIGH_FRONT + 0.45, half, THICK / 2);
  kit.material = 'stone'; if (detail < 2) for (const s of [-1, 1]) turned(kit, (x0 + x1) / 2 + s * (half - 0.3), z0 + THICK / 2, [[0.2, HIGH_FRONT + 0.45], [0.09, HIGH_FRONT + 0.7], [0.2, HIGH_FRONT + 0.95], [0.12, HIGH_FRONT + 1.15], [0, HIGH_FRONT + 1.5]], 8);
  kit.material = 'white'; bellGable(facade(kit, (x0 + x1) / 2, z0 + 0.1, 0, -1), 0, 1.5, HIGH_FRONT + 0.4, 1.9, detail);
}

export const planOf1934: Builder = (kit, it, ground, detail) => {
  for (const [x0, z0, x1, z1, eaves, rise, along, what] of PLANS[String(it.look?.plan)] ?? []) {
    if (what === 'd' || what === 'b') { row(kit, [x0, z0, x1, z1], eaves, rise, ground, detail, what === 'b'); continue; }
    if (what === 'c') {
      raised(kit, ground((x0 + x1) / 2, z0 - 1) + 0.12, ground, (own, land) => chapel(own, [x0, z0, x1, z1], eaves, rise, land, detail));
      // the white walls that close the court on both sides of it (the photograph of about 1910)
      kit.material = 'white'; for (const [a, b] of [[-5.5, x0], [x1, 9.5]]) { const y = Math.max(ground(a, z0), ground(b, z0)); kit.box((a + b) / 2, z0 + 0.8, Math.min(ground(a, z0), ground(b, z0)) - 0.8, y + 1.9, (b - a) / 2, 0.18); }
      continue;
    }
    // (a shed with a gable of its own has its gate on the ground before it)
    const sill = x1 - x0 < 6 ? Math.max(-1, Math.min(1, ground((x0 + x1) / 2, z1 + 0.8))) : 0, faces = what === 'g' ? { f: [{ ...GATE, y: sill, t: sill + 2.8 }], b: [HIGH] } : { f: x1 - x0 > 80 ? [{ ...HIGH, only: (i: number) => i !== 6 && i !== 13 }, { ...GATE, deep: false, only: (i: number) => i === 6 || i === 13 }] : [HIGH], b: [HIGH], l: [HIGH], r: [HIGH] };
    wing(kit, { box: [x0, z0, x1, z1], eaves, rise, along, roof: 'gable', skin: SKIN, step: 4.4, over: 0.3, faces: { l: [], r: [], ...faces } }, ground, detail);
  }
};
export const PLAN_1934: Record<string, Builder> = { planOf1934 };
