import type { Builder } from '../build.ts';
import { sheet, under, UP, type P2 } from './eastParts.ts';
import { boxFaces, facade, footOf, shaped, v3, walling, window, wing, type Detail, type Facade, type Row, type Skin } from './modernParts.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';

/**
 * Quinta das Canas and the Lapa dos Esteios, over the left bank of the Mondego: the house, the terraces of its garden, the hanging rock, the gate with the arms, the house with the turret. Dossier: sites/coimbra-timeline/dossiers/quinta-das-canas.md.
 *   KNOWN: plans, heights and roofs of both houses, the levels of the terraces and of the rock by the laser of 2024; the gate by photographs of 2013 and 2026; the rock, its parapet and its stairs by postcards of 1900-1934; the seat with the statues by a postcard of the 1940s.
 *   GUESS: the windows (one row is seen from over the river, no more), the porch in the court, the stairs between the terraces, on which corner the statues stood, everything before 1822 on the rock.
 * The place lies 320 m outside the part one may walk in: it is seen from afar only, so nothing here is finer than that asks for.
 */
const LIME: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };
const chimney = (kit: Facade['kit'], x: number, z: number, y0: number, y1: number, a: number, b: number) => { kit.material = 'white'; kit.box(x, z, y0, y1 - 0.25, a, b); kit.material = 'stone'; kit.box(x, z, y1 - 0.25, y1 - 0.12, a + 0.08, b + 0.08); kit.material = 'dark'; kit.box(x, z, y1 - 0.12, y1, a - 0.06, b - 0.06); };

// ---- the house -------------------------------------------------------------------
/** canasHouse: a long front to the river under one hipped roof, two wings behind it round a court open to the gate. Roof edges by the laser less 0.45 m of eaves. */
export const CANAS_HOUSE = { front: [-17.05, -12.6, 17.05, 0], left: [-17.05, -26.1, -10.45, -12.6], right: [9.95, -26.1, 17.05, -12.6], farLeft: [-17.05, -43.1, -10.45, -26.1], farRight: [9.95, -43.1, 17.05, -26.1] } as const;
const canasHouse: Builder = (kit, it, ground, detail) => {
  const H = CANAS_HOUSE, tall = window(1, 2.15, 0.6, { bars: [2, 4], deep: false }), low = window(1, 1.5, 0.5, { bars: [2, 3], deep: false }), far: readonly Row[] = [window(0.95, 1.2, 0.45, { bars: [2, 2], deep: false })];
  wing(kit, { box: H.front, eaves: 5.2, rise: 3.9, roof: 'hip', skin: LIME, rows: [tall], faces: { f: [{ ...tall, only: (i, n) => i !== n >> 1 }], b: [{ ...tall, only: (i, n) => i > 2 && i < n - 3 && i !== n >> 1 }] }, step: 3.7, frontCount: 9, quoins: 0.55, far: 5 }, ground, detail);
  for (const [a, b] of [[H.left, H.farLeft], [H.right, H.farRight]] as const) {
    wing(kit, { box: a, eaves: 5.05, rise: 2.1, roof: 'hip', along: 'z', skin: LIME, rows: [low], step: 3.4, hide: 'f', far: 3 }, ground, detail);
    wing(kit, { box: b, eaves: 3.8, rise: 1.9, roof: 'hip', along: 'z', skin: LIME, rows: far, step: 3.6, hide: 'f', far: 3 }, ground, detail);
    // (the lower half of each wing goes in under the higher one: the gap between the two hips is closed by the wall of the higher)
  }
  const f = facade(kit, 0, 0, 0, 1), b = facade(kit, 0, -12.6, 0, -1);
  kit.material = 'doorGreen'; f.panel(-0.75, 0.75, 0, 3.15, 0.05); if (detail < 2) { kit.material = 'stone'; for (const s of [-1, 1]) f.block(Math.min(s * 0.75, s * 0.97), Math.max(s * 0.75, s * 0.97), 0, 3.15, 0, 0.1); f.block(-0.97, 0.97, 3.15, 3.4, 0, 0.12); f.block(-1.5, 1.5, Math.min(ground(0, 1), 0) - 0.6, 0, 0, 0.7); }
  // in the court a porch under a gable before the door, a small outhouse at the right wing, a flat one at the end of the left
  const p = facade(kit, 0, -15.1, 0, -1), foot = footOf(ground, [-3.1, -15.1, 3.1, -12.6]), n = [8, 4, 2][detail];
  kit.material = 'white'; if (detail === 2) p.panel(-3.1, 3.1, foot, 3.8, 0); else { p.wall(-3.1, 3.1, 0, 3.8, [-1.95, 0, 1.95].map((u) => ({ u, half: 0.72, y0: 0, spring: 2.1, rise: 0.7 })), n, { depth: 0.35, reveal: 'stone' }); p.panel(-3.1, 3.1, foot, 0, 0); kit.material = 'paving'; kit.quad(v3(-3.1, 0.02, -15.1), v3(3.1, 0.02, -15.1), v3(3.1, 0.02, -12.6), v3(-3.1, 0.02, -12.6), UP); kit.material = 'doorGreen'; b.panel(-0.7, 0.7, 0, 2.7, 0.05); }
  for (const s of [-1, 1]) { kit.material = 'white'; facade(kit, s * 3.1, -13.85, s, 0).panel(-1.25, 1.25, foot, 3.8, 0); kit.material = 'tile'; kit.quad(v3(s * 3.5, 3.7, -15.45), v3(0, 5.6, -15.45), v3(0, 5.6, -10.6), v3(s * 3.5, 3.7, -12.3), v3(s * 1.9, 3.5, 0)); }
  kit.material = 'white'; kit.tri(p.at(-3.1, 3.8, 0), p.at(3.1, 3.8, 0), p.at(0, 5.5, 0), p.out);
  wing(kit, { box: [8, -22.1, 9.95, -18.9], eaves: 2.3, rise: 0.5, roof: 'flat', parapet: 0.1, skin: LIME, hide: 'r' }, ground, detail);
  wing(kit, { box: [-16.1, -47, -11.9, -43.1], eaves: 2.3, rise: 0, roof: 'flat', parapet: 0.15, skin: LIME, rows: [window(0.9, 0.9, 0.4, { deep: false })], hide: 'f', far: 1 }, ground, detail);
  if (detail === 2) return;
  for (const [x, z, y0, y1, a, c] of [[-8.5, -2.5, 6, 8.1, 0.5, 0.7], [7, -2.1, 5.8, 8, 0.45, 0.6], [14, -2.1, 5.8, 8, 0.45, 0.6], [-6, -11, 5.5, 7.8, 0.5, 0.45], [5, -11, 5.5, 7.8, 0.5, 0.45], [14.5, -23.5, 5.9, 8.1, 0.5, 0.5]] as const) chimney(kit, x, z, y0, y1, a, c);
};

// ---- the terraces -----------------------------------------------------------------
/** Levels over the lowest, and edges, in metres from the outer wall of the lowest back to the house (the front of the house is at z = -23.45): the laser of 2024. */
export const CANAS_TERRACES = { low: 0, mid: 4.5, high: 6.4, back: -23.45, step: -12, strip: -19, x: [-21, 21], highX: [-14.5, 13.5] } as const;
/** Where the terraces stand on the map. */
export const TERRACES_AT: P2 = [45.58, 2002.24];
/** The outline of the lowest terrace in the frame of the terraces: along the edge of the rock by the laser of 2024, from the north end of the wall behind it round to its south end. */
const LOWEST: readonly P2[] = ([[26.5, 1993], [33, 1994.6], [41, 1995.2], [45.6, 1999.6], [49.6, 2005.5], [51.6, 2013], [52.3, 2021], [51.9, 2028], [50.6, 2034.5], [45.5, 2037], [45.3, 2026]] as P2[]).map(([x, z]): P2 => { const a = 60.2 * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), dx = x - TERRACES_AT[0], dz = z - TERRACES_AT[1]; return [dx * oz - dz * ox, dx * ox + dz * oz]; });
const canasTerraces: Builder = (kit, it, ground, detail) => {
  const t = CANAS_TERRACES, [x0, x1] = t.x, [h0, h1] = t.highX, seat = !!it.look?.statues;
  const block = (box: readonly [number, number, number, number], top: number, wall: string, cope: number, hide = '') => {
    const foot = Math.min(footOf(ground, box), top - 0.5) - 0.3;
    for (const [i, { f, half }] of boxFaces(kit, ...box).entries()) { if (hide.includes('frbl'[i])) continue; kit.material = wall; f.panel(-half, half, foot, top + cope, 0); if (detail < 2 && cope) { kit.material = wall; f.block(-half, half, top, top + cope, -0.35, 0); kit.quad(f.at(-half, top, -0.35), f.at(half, top, -0.35), f.at(half, top + cope, -0.35), f.at(-half, top + cope, -0.35), f.out.clone().negate()); kit.material = 'stoneOld'; f.block(-half - 0.05, half + 0.05, top + cope, top + cope + 0.1, -0.42, 0.06); } }
    kit.material = 'pathEarth'; kit.quad(v3(box[0], top, box[1]), v3(box[2], top, box[1]), v3(box[2], top, box[3]), v3(box[0], top, box[3]), UP);
  };
  // (the lowest lies between that wall and the edge of the rock, by its own outline)
  const low = LOWEST, sunk = under(ground, low) - 0.5; kit.material = 'pathEarth'; sheet(kit, low, 0);
  for (let i = 0; i + 1 < low.length; i++) { const a = low[i], b = low[i + 1], rock = i > 3 && i < 9; kit.material = 'rubbleGrey'; walling(kit, a, b, 0.4, rock ? () => -1 : () => sunk + 1, 'rubbleGrey', detail, { top: 0.7, cope: 'stoneOld' }); }
  block([x0, t.back, x1, t.step], t.mid, 'white', 0.7, 'b'); block([h0, t.back, h1, t.strip], t.high, 'white', 0.55, 'b');
  // the walls that hold the walks at both ends of the house
  for (const x of [x0, x1]) walling(kit, [x, t.back], [x, t.back - 30], 0.5, ground, 'rubbleGrey', detail, { top: [t.mid + 0.7, x < 0 ? 6.1 : 6.6], cope: 'stoneOld' });
  // stairs: from the walk of the house down to the middle terrace, from that along its wall down to the lowest
  const k = [1, 2, 4][detail]; kit.material = 'stone';
  for (let i = 0; i < 11; i += k) kit.box(-0.5, t.strip + 0.16 * (2 * i + k), t.mid - 0.2, t.high - i * 0.173, 1.3, 0.16 * k);
  kit.material = 'white'; if (detail < 2) kit.box(-0.5, t.strip - 0.17, t.high, t.high + 0.02, 1.3, 0.2);
  for (let i = 0; i < 26; i += k) kit.box(x0 + 2 + 0.16 * (2 * i + k), t.step + 0.75, -0.3, t.mid - i * 0.173, 0.16 * k, 0.75);
  if (detail < 2) { kit.material = 'hedge'; for (const [z, a, b] of [[-8.8, -12, 8], [-5.6, -14, 2]] as const) kit.box((a + b) / 2, z, 0, 0.75, (b - a) / 2, 0.3); for (const s of [-1, 1]) kit.box(s * 11, t.strip + 3.4, t.mid, t.mid + 0.75, 6.5, 0.3); }
  if (!seat) return;
  // on the end of the middle terrace towards the city a seat (look.tiles: covered with tiles), three pedestals with statues over its back
  const f = facade(kit, x1 - 0.4, (t.strip + t.step) / 2 + 0.3, -1, 0), y = t.mid, skin = it.look?.tiles ? 'azulejoWhite' : 'white';
  kit.material = skin; f.block(-3.1, 3.1, y, y + 0.45, 0, 0.55); if (detail < 2) { kit.material = 'limeIce'; f.block(-3.1, 3.1, y + 0.45, y + 0.5, 0, 0.58); }
  for (const s of [-1, 1]) { kit.material = skin; const a = Math.min(s * 0.35, s * 2.45), b = Math.max(s * 0.35, s * 2.45); f.block(a, b, y + 0.5, y + 1.02, -0.28, 0.12); f.block(a + 0.25, b - 0.25, y + 1.02, y + 1.18, -0.28, 0.12); }
  for (const [i, u] of [-2.8, 0, 2.8].entries()) { kit.material = skin; f.block(u - 0.35, u + 0.35, y + 0.45, y + 1.05, -0.3, 0.56); kit.material = 'stoneOld'; f.block(u - 0.3, u + 0.3, y + 1.05, y + 1.27, -0.24, 0.4); const p = f.at(u, 0, 0.1); mourner(kit, p.x, y + 1.27, p.z, i, detail); }
};
/** One of the three figures of the 17th century, 1.6 m high: 0 and 2, women in a long robe and a mantle; 1, the one wrapped in a cloth over his head, a hand at his chin. Simple masses: their pose and their cloth, no faces. They look towards -x, with their backs to the city. */
function mourner(kit: Facade['kit'], x: number, y: number, z: number, which: number, detail: Detail) {
  kit.material = 'stoneOld'; const n = [14, 7, 4][detail], man = which === 1;
  // rings up the body: height, how far it leans forward and aside, half its width and its depth
  const rows = man ? [[0, 0, 0.02, 0.2, 0.17], [0.3, 0.01, 0.03, 0.17, 0.15], [0.62, 0.03, 0.03, 0.2, 0.17], [0.86, 0.03, 0.01, 0.19, 0.16], [1.08, 0.06, 0, 0.2, 0.15], [1.25, 0.09, -0.01, 0.21, 0.14], [1.35, 0.11, -0.01, 0.12, 0.12]] : [[0, 0, 0, 0.25, 0.21], [0.35, 0, 0.01, 0.2, 0.17], [0.7, 0.01, 0.03, 0.2, 0.17], [0.95, 0, 0.02, 0.15, 0.13], [1.14, 0.01, 0, 0.19, 0.14], [1.27, 0, 0, 0.19, 0.11], [1.34, 0, 0, 0.07, 0.07]];
  const ring = ([h, lean, side, w, d]: readonly number[]) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, fold = detail || h > 1 ? 1 : 1 + 0.07 * Math.cos(a * 7 + which); return v3(x - lean - Math.cos(a) * d * fold, y + h, z + side + Math.sin(a) * w * fold); });
  for (let i = 0; i + 1 < rows.length; i++) kit.loft(ring(rows[i]), ring(rows[i + 1]), [false, i === rows.length - 2]);
  const lean = man ? 0.15 : 0.02, top = man ? 1.47 : 1.45, ball = (px: number, py: number, pz: number, r: number, k: number) => { for (let j = 0; j < 4; j++) kit.loft(...([j, j + 1].map((q) => { const t = Math.PI * (q / 4 - 0.5); return Array.from({ length: Math.max(5, n >> 1) }, (_, i, l = Math.max(5, n >> 1)) => v3(px - Math.cos(i / l * 2 * Math.PI) * Math.max(0.005, Math.cos(t)) * r, py + Math.sin(t) * r * k, pz + Math.sin(i / l * 2 * Math.PI) * Math.max(0.005, Math.cos(t)) * r * 0.9)); }) as [ReturnType<typeof v3>[], ReturnType<typeof v3>[]])); };
  ball(x - lean, y + top, z, man ? 0.125 : 0.105, 1.25); if (detail === 2) return; if (!man) ball(x + 0.06, y + top + 0.03, z, 0.085, 1);
  const limb = (pts: readonly (readonly [number, number, number])[], r: number) => kit.chord(pts.map(([a, b, c]) => v3(x - a, y + b, z + c)), (i) => r * (1 - 0.12 * i));
  if (man) { limb([[0.07, 1.22, 0.2], [0.14, 0.95, 0.25], [0.24, 1.1, 0.1], [0.25, 1.33, 0.02]], 0.055); limb([[0.07, 1.22, -0.2], [0.1, 0.95, -0.25], [0.22, 0.86, -0.02]], 0.055); limb([[-0.02, 1.42, -0.12], [-0.06, 1.1, -0.17], [0.02, 0.75, -0.18], [0.03, 0.4, -0.16]], 0.07); }
  else { const s = which ? 1 : -1; limb([[0.02, 1.2, s * 0.18], [0.03, 0.95, s * 0.25], [0.17, 0.88, s * 0.1]], 0.05); limb([[0.02, 1.2, -s * 0.18], [0, 0.95, -s * 0.24], [0.04, 0.72, -s * 0.24]], 0.05); limb([[0.13, 1.2, -s * 0.12], [0.18, 0.95, s * 0.02], [0.17, 0.7, s * 0.16], [0.13, 0.3, s * 0.2]], 0.06); }
}

// ---- the rock ---------------------------------------------------------------------
/** The ledge at the foot of the rock, from the north to the south: z of the map, the foot of the rock, the outer edge of the ledge, its level (these by the laser of 2024), how far the rock comes out above, and its height.
 *  The last two are off the postcards (the face seen from the river against the parapet) and the low brush at its brow in the laser survey: what that calls ground lies lower behind the brow. Origin of the monument: 64 east, 2044 south, 24.3 over the sea. */
export const LAPA: readonly (readonly [number, number, number, number, number, number])[] = [
  [1999, 51.5, 58, 24.2, 50.4, 30.5], [2006, 54, 62, 25, 52.6, 31.2], [2014, 55, 62.6, 25.2, 54, 31.25], [2022, 55.4, 63.6, 25.6, 54.6, 31.25], [2030, 54, 64.6, 26, 54, 31.4], [2037, 52.5, 62, 26.5, 53.4, 32.8],
  [2042, 50.3, 57.4, 26.6, 53, 34], [2048, 48.4, 56, 26.6, 52.6, 34.8], [2054, 47.8, 56.4, 26.4, 52.6, 35.3], [2060, 47.6, 59.4, 26.1, 53, 36], [2066, 49.4, 61, 25.8, 54.6, 36.8], [2071, 52, 61, 25.5, 57, 37.3], [2077, 54.6, 61.8, 25.2, 57.6, 37.2], [2082, 57, 62, 24.9, 57.4, 36]];
/** The belvederes on the brow: where along the rock, and how far across from the middle. The northern is the corner of wall the postcards show there; the southern is a guess, for the guide has several. */
export const BELVEDERES = [[2052.5, 2.3], [2069, 2]] as const;
const LAPA_AT = [64, 2044, 24.3] as const, lapa = (x: number, z: number, y: number) => v3(LAPA_AT[1] - z, y - LAPA_AT[2], x - LAPA_AT[0]);
/** The ledge between two stations. */
function station(z: number) { let i = 1; while (i < LAPA.length - 1 && LAPA[i][0] < z) i++; const a = LAPA[i - 1], b = LAPA[i], t = Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0]))), k = t * t * (3 - 2 * t); return a.map((v, j) => v + (b[j] - v) * (j ? k : t)) as unknown as typeof a; }
const rough = (a: number, b: number) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s) - 0.5; };
const canasRock: Builder = (kit, it, ground, detail) => {
  const walls = !!it.look?.walls, tablets = !!it.look?.tablets, pace = [1.1, 2.6, 7][detail], [za, zb] = [LAPA[0][0], LAPA[LAPA.length - 1][0]], m = Math.round((zb - za) / pace), zs = Array.from({ length: m + 1 }, (_, i) => za + (zb - za) * i / m);
  // the face: under the lip a hollow, over it beds of sandstone, each standing out a little or going back, then the brow with its turf
  const bed = detail === 2 ? 5 : detail ? 7 : 13;
  const face = zs.map((z) => { const [, foot, , level, brow, top] = station(z), h = top - level, hang = Math.max(0, brow - foot), key = [[0, foot], [0.1, foot - 0.25 * hang], [0.2, foot - 0.1 * hang], [0.36, foot + 0.62 * hang], [0.48, brow], [0.72, brow - 0.15], [0.9, brow - 0.7], [1, brow - 1.9]]; return Array.from({ length: bed + 1 }, (_, j) => { const t = j / bed, i = Math.max(1, key.findIndex(([q]) => q >= t - 1e-9)), [a, b] = [key[i - 1], key[i]], x = a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]), ledges = j && j < bed ? rough(j, 3) * 0.6 + rough(Math.round(z / 2.2), j) * 0.55 : 0; return lapa(x + ledges, z, level - (j ? 0 : 0.4) + h * t); }); });
  for (let i = 0; i < m; i++) for (let j = 0; j < bed; j++) { kit.material = j % 4 === 2 ? 'stoneBrown' : 'stoneDark'; const [a, b, c, d] = [face[i][j], face[i + 1][j], face[i + 1][j + 1], face[i][j + 1]]; kit.tri(a, b, c, v3(0, 0.3, 1)); kit.tri(a, c, d, v3(0, 0.3, 1)); }
  // its top: over the garden a strip of turf to the terrace, farther south a back of grass that falls to the land behind
  kit.material = 'lawn'; const land = (x: number, z: number) => { const p = lapa(x, z, 0); return LAPA_AT[2] + ground(p.x, p.z); }, back = zs.map((z) => { const [, , , , brow, top] = station(z), flat = z < 2034, x = brow - (flat ? 3.2 : 7); return [lapa(x, z, flat ? top : Math.max(land(x, z) + 0.05, top - 1)), lapa(x - (flat ? 0 : 7), z, flat ? top - 1.5 : Math.min(top - 1.5, land(x - 7, z) - 0.3))]; });
  for (let i = 0; i < m; i++) { kit.quad(face[i][bed], face[i + 1][bed], back[i + 1][0], back[i][0], UP); kit.quad(back[i][0], back[i + 1][0], back[i + 1][1], back[i][1], v3(0, 1, -0.3)); }
  kit.material = 'stoneDark'; for (const i of [0, m]) for (let j = 0; j < bed; j++) kit.tri(face[i][j], face[i][j + 1], back[i][1], v3(i ? -1 : 1, 0, 0)); for (const i of [0, m]) kit.tri(face[i][bed], back[i][0], back[i][1], v3(i ? -1 : 1, 0, 0));
  // the ledge itself; its outer wall down to the bank, or before the walls a slope of earth and stones
  for (let i = 0; i < m; i++) {
    const [s, t] = [station(zs[i]), station(zs[i + 1])], low = (x: number, z: number, y: number) => { const p = lapa(x, z, 0); return Math.min(LAPA_AT[2] + ground(p.x, p.z), y) - 0.8; };
    kit.material = 'pathEarth'; kit.quad(lapa(s[1] - 2, zs[i], s[3]), lapa(s[2], zs[i], s[3]), lapa(t[2], zs[i + 1], t[3]), lapa(t[1] - 2, zs[i + 1], t[3]), UP);
    const out = walls ? 0 : 3; kit.material = walls ? 'white' : 'moss'; kit.quad(lapa(s[2], zs[i], s[3]), lapa(t[2], zs[i + 1], t[3]), lapa(t[2] + out, zs[i + 1], low(t[2] + out, zs[i + 1], t[3])), lapa(s[2] + out, zs[i], low(s[2] + out, zs[i], s[3])), v3(0, out ? 1 : 0, 1));
    if (!walls) continue;
    // the parapet, level in lengths of some 7 m and stepping down between them
    const y = Math.max(...[0, 1].map((q) => station(Math.min(zb, (Math.floor((zs[i] - za) / 7) + q) * 7 + za))[3])) + 0.85, mid = (zs[i] + zs[i + 1]) / 2; if (mid < 2001.5) continue;
    kit.material = 'white'; const o = (q: typeof s, z: number, d: number, h: number) => lapa(q[2] + d, z, h);
    kit.quad(o(s, zs[i], 0, s[3]), o(t, zs[i + 1], 0, t[3]), o(t, zs[i + 1], 0, y), o(s, zs[i], 0, y), v3(0, 0, 1)); kit.quad(o(s, zs[i], -0.4, s[3]), o(t, zs[i + 1], -0.4, t[3]), o(t, zs[i + 1], -0.4, y), o(s, zs[i], -0.4, y), v3(0, 0, -1)); kit.material = 'stoneOld'; kit.quad(o(s, zs[i], -0.4, y), o(t, zs[i + 1], -0.4, y), o(t, zs[i + 1], 0, y), o(s, zs[i], 0, y), UP);
    kit.material = 'white'; for (const [q, z, k] of [[s, zs[i], 1], [t, zs[i + 1], -1]] as const) kit.quad(o(q, z, -0.4, q[3]), o(q, z, 0, q[3]), o(q, z, 0, y), o(q, z, -0.4, y), v3(k, 0, 0));
  }
  if (!walls) return;
  // on the brow the belvederes of the guide of 1867: a small floor, a low wall with flower boxes on it, a seat along the wall
  for (const [z, r] of BELVEDERES) {
    const q = station(z), c = lapa(q[4] - 3.4, z, q[5] + 0.12), n = [6, 6, 3][detail], at = (i: number, k: number): P2 => { const a = Math.PI * i / n; return [c.x + Math.cos(a) * k, c.z + Math.sin(a) * k]; }, y = c.y;
    kit.material = 'pathEarth'; for (let i = 0; i < n; i++) { const [u, w] = [at(i, r), at(i + 1, r)]; kit.tri(v3(u[0], y, u[1]), v3(w[0], y, w[1]), v3(c.x, y, c.z), UP); }
    for (let i = 0; i < n; i++) { walling(kit, at(i, r), at(i + 1, r), 0.34, () => y - 0.6, 'white', detail, { top: y + 0.75, cope: 'stoneOld' }); if (detail === 2) continue; kit.material = 'stoneOld'; const [u, w] = [at(i, r - 0.36), at(i + 1, r - 0.36)], m2: P2 = [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2], in_ = Math.hypot(c.x - m2[0], c.z - m2[1]), f = facade(kit, m2[0], m2[1], (c.x - m2[0]) / in_, (c.z - m2[1]) / in_), h = Math.hypot(w[0] - u[0], w[1] - u[1]) / 2; f.block(-h, h, y, y + 0.43, -0.2, 0.2); if (i % 2 === 0) { const g = facade(kit, m2[0], m2[1], (m2[0] - c.x) / in_, (m2[1] - c.z) / in_); kit.material = 'terracotta'; f.block(-h * 0.7, h * 0.7, y + 0.75, y + 1.05, -0.5, -0.22); g.block(-h * 0.7, h * 0.7, y + 0.75, y + 1.05, 0.22, 0.5); kit.material = 'leaf'; f.block(-h * 0.64, h * 0.64, y + 1.05, y + 1.3, -0.48, -0.24); g.block(-h * 0.64, h * 0.64, y + 1.05, y + 1.3, 0.24, 0.48); } }
  }
  // the seat with a round back in the parapet, half way
  { const [, , e, y] = station(2034), p = lapa(e - 0.4, 2034, y), f = facade(kit, p.x, p.z, 0, -1); kit.material = 'white'; f.block(-1.35, 1.35, p.y, p.y + 0.45, 0, 0.5); shaped(f, 0, Array.from({ length: 7 }, (_, i): P2 => { const a = i / 6 * Math.PI / 2; return [1.35 * Math.cos(a) + 0.02, p.y + 0.85 + 0.5 * Math.sin(a)]; }), -0.3, 0.02, true); }
  // the stair at the south end, the rock on its right as one goes up; blocks of wall step up beside it
  const k = [1, 2, 6][detail]; kit.material = 'stoneOld';
  for (let i = 0; i < 36; i += k) { const z = 2074.5 + i * 0.34, p = lapa(59.55, z + 0.17 * k, 0); kit.box(p.x, p.z, -1.5, 25.1 - LAPA_AT[2] + (i + k) * 0.172, 0.17 * k, 1.95); }
  kit.material = 'white'; for (let i = 0; i < 6; i++) { const p = lapa(61.75, 2075.5 + i * 2.04, 0); kit.box(p.x, p.z, -5, 25.1 - LAPA_AT[2] + (i + 1) * 1.03 + 0.75, 1.02, 0.25); }
  // the stair at the north end, down to the boats
  kit.material = 'stoneOld'; for (let i = 0; i < 34; i += k) { const p = lapa(58 + 0.17 * (2 * i + k), 2000, 0); kit.box(p.x, p.z, 17.2 - LAPA_AT[2], 24 - LAPA_AT[2] - (i + k) * 0.185, 1.3, 0.17 * k); }
  // the stones with verses on the face of the rock: white, left without a word
  if (tablets && detail < 2) for (const [z, w, h, up] of [[2058.5, 0.5, 1.35, 4.4], [2049, 0.42, 0.95, 4]] as const) { const q = station(z), p = lapa(q[4] + 0.35, z, q[3] + up), f = facade(kit, p.x, p.z, 0, 1); kit.material = 'marble'; f.block(-w, w, p.y, p.y + h, -1.1, 0); shaped(f, 0, [[w, p.y + h], [w * 0.55, p.y + h + 0.2], [0.02, p.y + h + 0.22]], -0.2, 0); }
};

// ---- the gate ---------------------------------------------------------------------
/** canasGate: a flat arch between two piers, a curved cornice, a round gable with the arms, two urns; it stands back between two walls that bend out to the road. look.seats: the tiled seats and the lanterns; look.iron: the gates. */
export const CANAS_GATE = { half: 1.33, spring: 4.15, rise: 0.42, outer: 1.85, cornice: 5.05 } as const;
const canasGate: Builder = (kit, it, ground, detail) => {
  const G = CANAS_GATE, f = facade(kit, 0, 0, 0, 1), b = facade(kit, 0, -0.62, 0, -1), n = [14, 8, 4][detail], arc = Array.from({ length: n + 1 }, (_, i): P2 => { const u = -G.half + 2 * G.half * i / n; return [u, G.spring + G.rise * (1 - (u / G.half) ** 2)]; }), low = Math.min(footOf(ground, [-7, -1, 7, 5]), 0) - 0.5;
  const bend = (u: number) => 0.34 * (Math.abs(u) < G.half ? Math.cos(u / G.half * Math.PI / 2) : 0);
  kit.material = 'stone';
  for (const g of [f, b]) { for (const s of [-1, 1]) g.panel(Math.min(s * G.half, s * G.outer), Math.max(s * G.half, s * G.outer), low, G.cornice, 0); for (let i = 0; i < n; i++) kit.quad(g.at(arc[i][0], arc[i][1], 0), g.at(arc[i + 1][0], arc[i + 1][1], 0), g.at(arc[i + 1][0], G.cornice + bend(arc[i + 1][0]), 0), g.at(arc[i][0], G.cornice + bend(arc[i][0]), 0), g.out); }
  for (const s of [-1, 1]) { kit.quad(f.at(s * G.half, low, 0), f.at(s * G.half, G.spring, 0), f.at(s * G.half, G.spring, -0.62), f.at(s * G.half, low, -0.62), v3(-s, 0, 0)); kit.quad(f.at(s * G.outer, low, 0), f.at(s * G.outer, G.cornice, 0), f.at(s * G.outer, G.cornice, -0.62), f.at(s * G.outer, low, -0.62), v3(s, 0, 0)); }
  for (let i = 0; i < n; i++) kit.quad(f.at(...arc[i], 0), f.at(...arc[i + 1], 0), f.at(...arc[i + 1], -0.62), f.at(...arc[i], -0.62), v3(0, -1, 0));
  // mouldings round the opening, the feet of the piers, the cornice that rises in the middle
  if (detail < 2) { for (const s of [-1, 1]) { f.block(Math.min(s * G.half, s * (G.half + 0.14)), Math.max(s * G.half, s * (G.half + 0.14)), 0.85, G.spring, 0, 0.07); f.block(Math.min(s * (G.half - 0.02), s * (G.outer + 0.06)), Math.max(s * (G.half - 0.02), s * (G.outer + 0.06)), low, 0.85, 0, 0.13); } for (let i = 0; i < n; i++) { const [a, c] = [arc[i], arc[i + 1]]; kit.quad(f.at(a[0], a[1], 0.07), f.at(c[0], c[1], 0.07), f.at(c[0], c[1] + 0.15, 0.07), f.at(a[0], a[1] + 0.15, 0.07), f.out); kit.quad(f.at(a[0], a[1] + 0.15, 0), f.at(c[0], c[1] + 0.15, 0), f.at(c[0], c[1] + 0.15, 0.07), f.at(a[0], a[1] + 0.15, 0.07), UP); } }
  const m = n + 4, wide = G.outer + 0.3, us = Array.from({ length: m + 1 }, (_, i) => -wide + 2 * wide * i / m);
  for (let i = 0; i < m; i++) { const [u, w] = [us[i], us[i + 1]], [p, q] = [G.cornice + bend(u), G.cornice + bend(w)]; for (const [y0, y1, d] of detail ? [[-0.05, 0.3, 0.26]] : [[-0.05, 0.1, 0.12], [0.1, 0.2, 0.2], [0.2, 0.3, 0.32]]) { kit.quad(f.at(u, p + y0, d), f.at(w, q + y0, d), f.at(w, q + y1, d), f.at(u, p + y1, d), f.out); kit.quad(f.at(u, p + y0, 0), f.at(w, q + y0, 0), f.at(w, q + y0, d), f.at(u, p + y0, d), v3(0, -1, 0)); } kit.quad(f.at(u, p + 0.3, 0.32), f.at(w, q + 0.3, 0.32), f.at(w, q + 0.3, -0.75), f.at(u, p + 0.3, -0.75), UP); kit.quad(f.at(u, G.cornice - 0.05, -0.68), f.at(w, G.cornice - 0.05, -0.68), f.at(w, q + 0.3, -0.68), f.at(u, p + 0.3, -0.68), v3(0, 0, -1)); }
  for (const s of [-1, 1]) kit.quad(f.at(s * wide, G.cornice - 0.05, 0.32), f.at(s * wide, G.cornice + 0.3, 0.32), f.at(s * wide, G.cornice + 0.3, -0.75), f.at(s * wide, G.cornice - 0.05, -0.75), v3(s, 0, 0));
  const B = G.cornice + 0.28, gable = (r: number, h: number, d0: number, d1: number) => shaped(f, 0, Array.from({ length: n + 1 }, (_, i): P2 => { const a = i / n * Math.PI / 2; return [Math.max(0.01, r * Math.cos(a)), B + 0.0 + h * Math.sin(a)]; }), d0, d1, true);
  gable(1.5, 1.28, -0.5, 0.02); for (let i = 0; i < 2 * n && detail < 2; i++) { const a = (i / n - 1) * Math.PI / 2, c = ((i + 1) / n - 1) * Math.PI / 2, p = (t: number, k: number, d: number) => f.at(Math.sin(t) * 1.5 * k, B + Math.cos(t) * 1.28 * k, d); kit.quad(p(a, 0.86, 0.2), p(c, 0.86, 0.2), p(c, 1.03, 0.2), p(a, 1.03, 0.2), f.out); kit.quad(p(a, 1.03, 0.2), p(c, 1.03, 0.2), p(c, 1.03, -0.5), p(a, 1.03, -0.5), p((a + c) / 2, 2, 0).sub(p((a + c) / 2, 1, 0))); kit.quad(p(a, 0.86, 0.2), p(c, 0.86, 0.2), p(c, 0.86, 0), p(a, 0.86, 0), p((a + c) / 2, 0, 0).sub(p((a + c) / 2, 1, 0))); }
  arms(f, B + 0.28, detail);
  for (const s of [-1, 1]) { const x = s * 1.78, z = -0.25; kit.material = 'stoneOld'; kit.box(x, z, G.cornice + 0.3, G.cornice + 0.55, 0.22, 0.22); turned(kit, x, z, detail === 2 ? [[0.2, 5.6], [0.18, 6.5], [0, 6.75]] : [[0.17, 5.6], [0.1, 5.68], [0.11, 5.74], [0.22, 5.9], [0.2, 6.14], [0.13, 6.2], [0.24, 6.26], [0.25, 6.32], [0.15, 6.36], [0.2, 6.48], [0.17, 6.62], [0.09, 6.72], [0, 6.8]], [12, 6, 4][detail]); }
  // the walls: straight beside the gate, then bending out to the road on both sides; round on top
  const line = (s: number): (readonly [number, number, number])[] => (s > 0 ? [[G.outer, -0.3, 4.35], [4.4, -0.3, 3.95], [5.4, 0.1, 3.9], [6.6, 1.3, 3.9], [8.4, 3.4, 3.8], [11, 5.2, 3.6], [15, 6.4, 3.3]] : [[G.outer, -0.3, 4.35], [4.2, -0.3, 3.95], [4.6, 0.3, 3.9], [5.1, 1.9, 3.9], [6.6, 3.2, 3.9], [9, 4.6, 3.8], [12, 5.7, 3.6], [15, 6.4, 3.4]]).map(([x, z, h]) => [s * x, z, h] as const);
  for (const s of [-1, 1]) { const l = line(s); for (let i = 0; i + 1 < l.length; i++) { const [a, c] = [l[i], l[i + 1]], g = (p: readonly [number, number, number]) => i && s ? Math.min(0, ground(p[0], p[1])) + p[2] : p[2]; walling(kit, [a[0], a[1]], [c[0], c[1]], 0.45, ground, 'concrete', detail, { top: [g(a), g(c)], cope: 'stoneOld' }); } }
  if (it.look?.iron) { // two leaves: close bars above, scrolls and a ring below
    kit.material = 'iron'; const d = -0.3, D = detail ? 1 : 2, r = facade(kit, 0, d, 0, -1), head = (u: number) => G.spring + G.rise * (1 - (u / G.half) ** 2); for (const u of [-G.half + 0.03, -0.04, 0.04, G.half - 0.03]) for (const [g, o] of [[f, d], [r, 0]] as const) g.block(g === f ? u - 0.03 : -u - 0.03, g === f ? u + 0.03 : -u + 0.03, 0.05, head(u) - 0.02, o, o + 0.03);
    for (const y of [0.12, 2.75, 2.95]) for (const [g, o] of [[f, d], [r, 0]] as const) g.block(-G.half, G.half, y, y + 0.05, o, o + 0.02);
    if (detail < 2) for (let i = 1; i < 11 * D; i++) { const u = -G.half + 2 * G.half * i / (11 * D); if (Math.abs(u) < 0.06) continue; for (const [g, o] of [[f, d + 0.012], [r, 0.012]] as const) g.panel((g === f ? u : -u) - 0.011, (g === f ? u : -u) + 0.011, 0.12, head(u), o); }
    if (!detail) for (const s of [-1, 1]) for (const [y, r] of [[1.35, 0.28], [2.2, 0.17], [0.55, 0.17]] as const) for (let i = 0; i < 12; i++) { const [a, c] = [i, i + 1].map((t) => t / 12 * 2 * Math.PI), p = (t: number, k: number) => f.at(s * 0.68 + Math.cos(t) * k, y + Math.sin(t) * k, d + 0.025); kit.quad(p(a, r), p(c, r), p(c, r + 0.035), p(a, r + 0.035), f.out); kit.quad(p(a, r), p(c, r), p(c, r + 0.035), p(a, r + 0.035), v3(0, 0, -1)); }
  }
  if (it.look?.seats && detail < 2) for (const s of [-1, 1]) {
    const u = s * 3.15, g = facade(kit, u, -0.07, 0, 1); kit.material = 'azulejoWhite'; g.block(-0.95, 0.95, -0.9, 0.42, 0, 0.5); g.block(-0.95, 0.95, 0.42, 0.72, 0, 0.14); kit.material = 'stoneOld'; g.block(-0.98, 0.98, 0.42, 0.48, 0, 0.54); kit.material = 'azulejoWhite'; shaped(g, 0, [[0.62, 0.72], [0.55, 0.92], [0.35, 1.06], [0.02, 1.12]], 0, 0.14);
    // white tiles with small blue stars, a dark blue line about every field
    if (!detail) { kit.material = 'azulejoBlue'; g.block(-0.95, 0.95, 0.37, 0.41, 0.5, 0.51); g.block(-0.95, 0.95, 0.08, 0.11, 0.5, 0.51); shaped(g, 0, [[0.47, 0.54], [0.47, 0.86], [0.34, 0.98]], 0.14, 0.148); kit.material = 'azulejoWhite'; shaped(g, 0, [[0.43, 0.58], [0.43, 0.84], [0.32, 0.94]], 0.148, 0.156); }
    kit.material = 'iron'; const l = g.at(-s * 0.35, 0, 0.3); g.block(-s * 0.35 - 0.02, -s * 0.35 + 0.02, 2.05, 2.75, 0, 0.3); turned(kit, l.x, l.z, [[0.07, 2.7], [0.16, 3.08], [0.19, 3.1], [0.05, 3.25], [0, 3.35]], 6); kit.material = 'glass'; turned(kit, l.x, l.z, [[0.085, 2.74], [0.15, 3.05]], 6);
  }
};
/** The arms on the gable: a curled frame, a shield halved, six moons and a chequer of blue and silver, a mask under it, a shell over it. */
function arms(f: Facade, y: number, detail: Detail) {
  const { kit } = f; kit.material = 'stoneOld'; if (detail === 2) return f.block(-0.42, 0.42, y, y + 1.15, 0, 0.3);
  shaped(f, 0, [[0.2, y - 0.06], [0.44, y + 0.08], [0.5, y + 0.3], [0.42, y + 0.52], [0.5, y + 0.72], [0.38, y + 0.92], [0.3, y + 1.06], [0.02, y + 1.12]], -0.05, 0.3); if (detail) return;
  const disc = (u: number, v: number, r: number, d: number, k = 1) => { for (let i = 0; i < 10; i++) { const p = (t: number, q: number, e: number) => f.at(u + Math.cos(t) * q, v + Math.sin(t) * q * k, e), [a, c] = [i, i + 1].map((t) => t / 10 * 2 * Math.PI); kit.quad(p(a, r, 0.26), p(c, r, 0.26), p(c, r * 0.75, d), p(a, r * 0.75, d), p((a + c) / 2, 1, 0.6).sub(p(0, 0, 0))); kit.tri(p(a, r * 0.75, d), p(c, r * 0.75, d), f.at(u, v, d + 0.02), f.out); } };
  for (const s of [-1, 1]) for (const [u, v, r] of [[0.42, 0.12, 0.12], [0.5, 0.42, 0.1], [0.43, 0.74, 0.13], [0.3, 0.98, 0.09]] as const) disc(s * u, y + v, r, 0.38);
  disc(0, y + 1.02, 0.24, 0.36, 0.6); disc(0, y - 0.02, 0.15, 0.42, 1.15); kit.material = 'dark'; for (const s of [-1, 1]) f.panel(s * 0.055 - 0.02, s * 0.055 + 0.02, y + 0.01, y + 0.035, 0.442); f.panel(-0.05, 0.05, y - 0.09, y - 0.065, 0.442);
  kit.material = 'stone'; shaped(f, 0, [[0.02, y + 0.14], [0.2, y + 0.24], [0.26, y + 0.42], [0.26, y + 0.86]], 0.3, 0.36); kit.material = 'stoneOld';
  for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) f.block(0.01 + i * 0.08, 0.09 + i * 0.08, y + 0.3 + j * 0.09 + (i === 2 && !j ? 0.06 : 0), y + 0.39 + j * 0.09, 0.36, 0.38); for (const [u, v] of [[-0.19, 0.76], [-0.07, 0.76], [-0.19, 0.6], [-0.07, 0.6], [-0.17, 0.44], [-0.06, 0.44]]) f.block(u - 0.035, u + 0.035, y + v - 0.03, y + v + 0.04, 0.36, 0.38);
}

// ---- the house with the turret --------------------------------------------------------
/** canasTurret: by the road, a range under a hipped roof, a lower one before it, a round turret with a pointed roof of tiles in the corner behind. Of the works of the end of the 19th century. */
const canasTurret: Builder = (kit, it, ground, detail) => {
  const w = window(1, 1.6, 0.5, { bars: [2, 3], deep: false }), s = window(1, 1.15, 0.42, { bars: [2, 2], deep: false });
  wing(kit, { box: [-6.6, -15.6, 10.6, -4.4], eaves: 4.4, rise: 2.5, roof: 'hip', skin: LIME, rows: [w], step: 3.5, far: 3 }, ground, detail);
  wing(kit, { box: [-12.6, -7.6, 3.6, 1.6], eaves: 3.4, rise: 1.2, roof: 'hip', skin: LIME, rows: [s], step: 3.4, far: 3 }, ground, detail);
  const X = -7, Z = -11, n = [20, 10, 6][detail], foot = footOf(ground, [X - 2.5, Z - 2.5, X + 2.5, Z + 2.5]); kit.material = 'white'; turned(kit, X, Z, [[2.3, foot], [2.3, 7.3]], n, 0, 'open'); kit.material = 'stone'; if (detail < 2) turned(kit, X, Z, [[2.3, 7.1], [2.5, 7.25], [2.5, 7.35]], n, 0, 'open'); kit.material = 'tile'; turned(kit, X, Z, [[2.75, 7.3], [1.3, 8.35], [0, 9.3]], n);
  if (detail < 2) { for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 2 * Math.PI, f = facade(kit, X + Math.cos(a) * 2.28, Z + Math.sin(a) * 2.28, Math.cos(a), Math.sin(a)); kit.material = 'stone'; f.block(-0.34, 0.34, 5.25, 6.65, -0.2, 0.07); kit.material = 'glass'; f.panel(-0.24, 0.24, 5.38, 6.52, 0.08); }
    kit.material = 'iron'; kit.box(X, Z, 9.2, 10.4, 0.025, 0.025); kit.box(X + 0.2, Z, 10.05, 10.25, 0.3, 0.012); chimney(kit, 2.5, -8.5, 5.2, 8, 0.75, 0.35); kit.material = 'terracotta'; if (!detail) for (let i = 0; i < 4; i++) turned(kit, 2 + i * 0.33, -8.5, [[0.1, 8], [0.13, 8.35], [0.09, 8.45]], 8); }
};
export const CANAS_ESTATE_KINDS: Record<string, Builder> = { canasHouse, canasTerraces, canasRock, canasGate, canasTurret };

