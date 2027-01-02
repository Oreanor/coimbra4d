import { jet } from '../flow.ts';
import type { Builder } from '../build.ts';
import { balustrade } from './lagrimasParts.ts';
import { bar, band, sheet, UP } from './eastParts.ts';
import { boxFaces, crossOn, facade, finial, footOf, front, ledge, MeshKit, paved, pilaster, portal, rail, ring, round, scroll, shaped, steps, v3, wing, window, type Box, type Detail, type Facade, type Ground, type Row, type Skin, type Wing } from './modernParts.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';

// Named places in the east of the town, between Cumeada, Celas and Portela, that a person of Coimbra would look for: old ones that stand in the past years too
// (two fountains, a chapel by the road, two country houses, the weather observatory), three schools of 1948-58 by the stadium, the monument of 1971.
// Outlines from OpenStreetMap and off the air photographs of the DGT (2025); how each looks: the photographs, drawings and sheets named in its entry.

const eight = (r: number, x = 0, z = 0) => Array.from({ length: 8 }, (_, k): [number, number] => { const t = (k + 0.5) * Math.PI / 4; return [x + Math.cos(t) * r, z + Math.sin(t) * r]; });

/** weatherHouse: the Meteorological Observatory on Cumeada, off the University's own drawing (front and two plans): a low house with a hipped roof, in the middle of its
 *  front a tower of eight sides, half of it standing out, two storeys, a dome over it. look.now: as today, the house a third longer, the dome gone and tiles in its place. */
const weatherHouse: Builder = (kit, it, ground, detail) => {
  const now = !!it.look?.now, r = 3.35, eaves = 4.7, skin: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, rows = [window(1.15, 1.9, 0.6, { bars: [2, 4] })], x0 = now ? -15 : -7.8;
  wing(kit, { box: [x0, -12.4, 7.8, 0], eaves, rise: 2.6, roof: 'hip', skin, rows, step: 3.4, quoins: 0.55, bands: [[0.5, 0.18, 0.08]], leave: (face, u) => face === 'f' && Math.abs(u + (x0 + 7.8) / 2) < r + 0.5, far: 2 }, ground, detail);
  if (now) wing(kit, { box: [-20, -7.7, -14.8, -0.2], eaves: 3.6, rise: 1.6, roof: 'hip', skin, rows: [window(1, 1.5, 0.5)], step: 3.6, hide: 'r', far: 1 }, ground, detail);
  const top = 9, c = eight(r), foot = Math.min(0, ground(0, 2)) - 1;
  for (let i = 0; i < 8; i++) {
    const p = c[i], q = c[(i + 1) % 8], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, l = Math.hypot(mx, mz), f = facade(kit, mx, mz, mx / l, mz / l), half = r * Math.sin(Math.PI / 8), out = mz > 0.2, door = mz > r * 0.8;
    front(f, -half, half, out ? foot : 4.4, top, [...(out && !door ? [window(1.15, 1.9, 0.5, { bars: [2, 4] })] : []), window(5.8, 1.9, 0.5, { bars: [2, 4], deep: false })], skin, detail, { n: 1, cellar: false, far: out ? 1 : 0 });
    if (detail < 2) { kit.material = 'stone'; for (const s of [-1, 1]) f.panel(s < 0 ? -half : half - 0.2, s < 0 ? -half + 0.2 : half, out ? foot : 4.6, top, 0.03); if (out) ledge(f, -half, half, 4.7, 5, 0.12, detail); ledge(f, -half, half, top - 0.35, top, 0.2, detail); }
    if (door) { kit.material = 'doorGreen'; f.panel(-0.62, 0.62, 0.05, 2.6, 0.06); if (detail < 2) { kit.material = 'stone'; f.block(-0.85, -0.62, 0, 2.8, 0, 0.1); f.block(0.62, 0.85, 0, 2.8, 0, 0.1); f.block(-0.85, 0.85, 2.6, 2.85, 0, 0.14); steps(f, 0, 0.9, 0.05, ground, detail); } }
  }
  const n = detail === 2 ? 6 : 16;
  if (now) { kit.material = 'tile'; turned(kit, 0, 0, [[r + 0.4, top], [0, top + 1.9]], 8, Math.PI / 8); }
  else { kit.material = 'stone'; sheet(kit, eight(r), top); kit.material = 'lead'; turned(kit, 0, 0, [[r * 0.86, top], [r * 0.86, top + 0.5], [r * 0.8, top + 1.5], [r * 0.56, top + 2.7], [0, top + 3.4]], n); }
  // the mast with the wind's instruments, on the back of the house (the photograph of 1902)
  if (!now && detail < 2) { kit.material = 'stone'; turned(kit, -4.4, -6.2, [[0.55, 6.4], [0.4, 9.6]], 8); kit.material = 'iron'; bar(kit, v3(-4.4, 9.6, -6.2), v3(-4.4, 12.2, -6.2), 0.05, 4); if (!detail) { bar(kit, v3(-5.1, 11.2, -6.2), v3(-3.7, 11.2, -6.2), 0.03, 4); bar(kit, v3(-4.4, 11.7, -6.8), v3(-4.4, 11.7, -5.6), 0.03, 4); } }
};

/** A tub of stone with water in it, before a wall. */
function basin(kit: MeshKit, [x0, z0, x1, z1]: Box, high: number, ground: Ground, detail: Detail) {
  const low = footOf(ground, [x0, z0, x1, z1]), t = 0.22;
  kit.material = 'stone'; kit.box((x0 + x1) / 2, (z0 + z1) / 2, low, high, (x1 - x0) / 2, (z1 - z0) / 2, [false, false]);
  sheet(kit, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], high, UP, [[[x0 + t, z1 - t], [x1 - t, z1 - t], [x1 - t, z0 + t], [x0 + t, z0 + t]]]);
  kit.material = 'water'; kit.quad(v3(x0 + t, high - 0.12, z0 + t), v3(x1 - t, high - 0.12, z0 + t), v3(x1 - t, high - 0.12, z1 - t), v3(x0 + t, high - 0.12, z1 - t), UP);
  if (detail < 2) { kit.material = 'stone'; band(kit, [[x0 + t, z1 - t], [x1 - t, z1 - t], [x1 - t, z0 + t], [x0 + t, z0 + t]], high - 0.12, high, true, true); }
}
/** The royal arms in a wall: a shield in scrolls under a crown, a tablet below (its words are not carved). */
function arms(f: Facade, y: number, detail: Detail) {
  if (detail === 2) return; const { kit } = f; kit.material = 'stoneOld';
  shaped(f, 0, [[0.5, y], [0.95, y + 0.35], [1.02, y + 1.3], [0.86, y + 1.9]], 0, 0.14);
  kit.material = 'stone'; shaped(f, 0, [[0.05, y + 0.32], [0.45, y + 0.6], [0.52, y + 1.6]], 0.1, 0.26);
  shaped(f, 0, [[0.5, y + 1.75], [0.62, y + 2.2], [0.3, y + 2.5], [0.05, y + 2.6]], 0, 0.22); f.block(-0.72, 0.72, y - 0.75, y - 0.15, 0, 0.1);
  if (!detail) { f.block(-0.03, 0.03, y + 2.55, y + 2.95, 0.05, 0.12); f.block(-0.13, 0.13, y + 2.72, y + 2.78, 0.05, 0.12); kit.material = 'stoneOld'; for (const s of [-1, 1]) f.block(s * 0.25 - 0.09, s * 0.25 + 0.09, y + 1, y + 1.25, 0.26, 0.3); f.block(-0.09, 0.09, y + 1, y + 1.25, 0.26, 0.3); for (let k = 0; k < 3; k++) f.block(-0.6, 0.6, y - 0.62 + k * 0.17, y - 0.58 + k * 0.17, 0.1, 0.115); }
}
/** wallFountain: a fountain that is a wall. look.shape 'celas': four flat pilasters, a bent gable over the middle, four urns, the king's arms, two masks at the foot (1761, off a photograph);
 *  'cheira': the doorway of a chapel set up again over one spout and a wide tank (1860, by its description). */
const wallFountain: Builder = (kit, it, ground, detail) => {
  const celas = it.look?.shape !== 'cheira', [w, d] = it.size, h = w / 2, f = facade(kit, 0, 0, 0, 1), foot = Math.min(footOf(ground, [-h, -d, h, 0.5]), -1), top = celas ? 8 : 3.5, thick = Math.min(1.1, d);
  kit.material = 'stoneOld'; kit.box(0, -thick / 2, foot, top, h, thick / 2, [false, true]);
  kit.material = 'stone';
  if (celas) {
    const u = [h - 0.4, h * 0.44];
    f.panel(-h, h, foot, 1.2, 0.04); f.block(-h * 0.44 - 0.42, h * 0.44 + 0.42, foot, top, 0, 0.14);
    for (const s of [-1, 1]) for (const [k, a] of u.entries()) pilaster(f, s * a, 0.31, 2.2, top - 0.3, k ? 0.3 : 0.16, detail);
    f.block(-h, h, 1.95, 2.2, 0, 0.34); f.block(-h, h, top - 0.3, top, 0, 0.42); f.block(-h * 0.44 - 0.6, h * 0.44 + 0.6, top - 0.34, top + 0.04, 0, 0.6);
    // the gable: a low bend at each side, rising to a point
    const g = h * 0.44 + 0.5; shaped(f, 0, detail === 2 ? [[g, top], [g * 0.45, top + 1], [0.05, top + 1.5]] : [...scroll(g, g * 0.62, top + 0.04, top + 0.65, 4), [g * 0.45, top + 1], [g * 0.2, top + 1.25], [0.05, top + 1.5]], -thick * 0.7, 0.34, true);
    if (detail < 2) { kit.material = 'stoneOld'; shaped(f, 0, [[g * 0.66, top + 0.2], [g * 0.36, top + 0.75], [0.05, top + 1.08]], 0.2, 0.37); }
    kit.material = 'stoneOld'; for (const s of [-1, 1]) for (const a of [h - 0.4, h * 0.44 + 0.9]) { if (detail < 2) { kit.box(s * a, -0.35, top - 0.02, top + 0.45, 0.26, 0.26); finial(kit, s * a, -0.35, top + 0.45, 1.05, detail, true); } }
    arms(facade(kit, 0, 0.14, 0, 1), 3.35, detail);
    basin(kit, [-1.7, 0.12, 1.7, 1.05], 0.5, ground, detail);
    if (!detail) for (const s of [-1, 1]) jet(kit, v3(s * 1.1, 1.32, 0.45), v3(s * 1.1, 0.38, 0.628), 0.18);
    if (detail < 2) { kit.material = 'stoneOld'; for (const s of [-1, 1]) { const p = f.at(s * 1.1, 1.4, 0.12); turned(kit, p.x, p.z, [[0.1, 0.95], [0.32, 1.15], [0.36, 1.6], [0.16, 1.85], [0, 1.85]], detail ? 5 : 8); } }
  } else {
    // two tapering piers with a head, an arch between them, over it a curved gable
    if (detail < 2) for (const s of [-1, 1]) { shaped(f, s * 1.35, [[0.17, 0.5], [0.3, 2.6], [0.36, 2.62], [0.36, 2.95]], 0, 0.3); if (!detail) { const p = f.at(s * 1.35, 0, 0.3); turned(kit, p.x, p.z, [[0.05, 2.15], [0.17, 2.3], [0.17, 2.48], [0.05, 2.6]], 7); } }
    kit.material = 'stoneDark'; f.fill({ u: 0, half: 0.95, y0: 0.5, spring: 2.05, rise: 0.8 }, 0.03, [8, 5, 3][detail]);
    kit.material = 'stone'; if (detail < 2) f.surround({ u: 0, half: 0.95, y0: 0.5, spring: 2.05, rise: 0.8 }, 0.18, 0.12, detail ? 4 : 8);
    f.block(-h, h, 3.25, 3.5, 0, 0.34); shaped(f, 0, round(1.75, 3.5, 1.15, [7, 4, 2][detail]), -thick * 0.7, 0.24, true);
    if (detail < 2) { kit.material = 'stoneOld'; shaped(f, 0, round(1.15, 3.66, 0.66, detail ? 3 : 6), 0.2, 0.3); for (const s of [-1, 1]) finial(kit, s * (h - 0.35), -0.4, 3.5, 0.9, detail); }
    basin(kit, [-1.75, 0.1, 1.75, 1.95], 0.62, ground, detail);
    if (!detail) { kit.material = 'gold'; bar(kit, v3(0, 1.05, 0.02), v3(0, 1, 0.42), 0.035, 6); jet(kit, v3(0, 0.98, 0.42), v3(0, 0.5, 0.71), 0.33); }
  }
};

/** roadChapel: Senhor dos Remédios at Celas. A front with scrolls and a cross, a small nave, the low vestry at its side, all on a terrace over the bend of the road with steps at one end
 *  (photographs of 2024 and 2025). look.shelter: before that, the stone cross under a small roof on four pillars (that it was so is written; how it looked is not). */
const roadChapel: Builder = (kit, it, ground, detail) => {
  const f = facade(kit, 0, 0, 0, 1);
  if (it.look?.shelter) {
    const z = -2.6, low = footOf(ground, [-2.2, -4.8, 2.2, -0.4]);
    kit.material = 'stone'; for (let k = 0; k < (detail ? 1 : 3); k++) kit.box(0, z, low, 0.36 - k * 0.18, 1.9 + k * 0.35, 1.9 + k * 0.35);
    for (const x of [-1, 1]) for (const s of [-1, 1]) { kit.box(x * 1.55, z + s * 1.55, 0.3, 3, 0.17, 0.17); if (!detail) { kit.box(x * 1.55, z + s * 1.55, 0.3, 0.6, 0.25, 0.25); kit.box(x * 1.55, z + s * 1.55, 2.8, 3, 0.25, 0.25); } }
    kit.material = 'timber'; for (const s of [-1, 1]) { kit.box(0, z + s * 1.55, 3, 3.2, 1.8, 0.14); kit.box(s * 1.55, z, 3, 3.2, 0.14, 1.8); }
    kit.material = 'tileOld'; turned(kit, 0, z, [[2.1 * Math.SQRT2, 3.16], [0, 4.5]], 4, Math.PI / 4); if (!detail) { kit.material = 'timber'; kit.quad(v3(-2.1, 3.15, z - 2.1), v3(2.1, 3.15, z - 2.1), v3(2.1, 3.15, z + 2.1), v3(-2.1, 3.15, z + 2.1), v3(0, -1, 0)); }
    kit.material = 'stoneOld'; kit.box(0, z, 0.3, 0.75, 0.4, 0.4); const c = facade(kit, 0, z, 0, 1); if (detail < 2) crossOn(c, 0, 0.75, 1.9, 0, detail); return;
  }
  const skin: Skin = { wall: 'white', trim: 'stone', roof: 'tileOld' }, foot = footOf(ground, [-4.6, -7, 5.6, 2]) - 0.4;
  wing(kit, { box: [-2, -7, 2, -0.45], eaves: 3.9, rise: 1.1, roof: 'gable', along: 'z', skin, rows: [], hide: 'f', foot, over: 0.2 }, ground, detail);
  wing(kit, { box: [2, -6.6, 5.6, -1.5], eaves: 2.75, rise: 1.05, roof: 'hip', skin, rows: [], faces: { r: [{ ...window(-2.2, 1.9, 0.42, { back: 'door' }), only: (i) => i === 0 }, window(0.9, 1, 0.34, { only: (i) => i === 1 })] }, step: 2.6, hide: 'l', foot, over: 0.25 }, ground, detail);
  // the front: thicker than the nave, its corners as piers with a small pyramid
  kit.material = 'white'; kit.box(0, -0.25, foot, 4, 2.1, 0.25, [false, true]);
  shaped(f, 0, detail === 2 ? [[2.1, 4], [0.5, 5.4]] : [[1.75, 4], ...scroll(1.6, 0.42, 4.35, 5.3, 5), [0.42, 5.5]], -0.5, 0, true);
  for (const s of [-1, 1]) { kit.box(s * 1.85, -0.2, 3.9, 4.6, 0.26, 0.28); }
  kit.material = 'stoneOld'; for (const s of [-1, 1]) finial(kit, s * 1.85, -0.2, 4.6, 0.6, detail); if (detail < 2) kit.box(0, -0.25, 5.5, 5.72, 0.32, 0.26); crossOn(f, 0, 5.72, 1.4, -0.25, detail);
  if (!detail) { kit.material = 'limeGrey'; for (const s of [-1, 1]) for (const [u, y, r] of [[1.38, 4.42, 0.17], [0.55, 5.12, 0.16]]) f.fill({ u: s * u, half: r, y0: y - r * 0.4, spring: y, rise: r }, 0.03, 6); }
  portal(f, { half: 0.6, top: 2.05, rise: 0.3, beam: 2.95, gable: 'round', columns: 0, out: 0.2, y0: 0, door: 'red' }, 'stone', detail);
  // the terrace, its wall to the street, the steps at its left end
  const line: [number, number][] = [[5.6, -1.5], [5.6, 1.7], [0.4, 2.3], [-2.8, 1.5], [-2.8, -0.5]];
  kit.material = 'paving'; sheet(kit, [...line, [2.1, -0.5], [2.1, -1.5]], 0); kit.material = 'white'; band(kit, line, foot, 0, true); 
  for (let i = 0; i < 3; i++) { const [a, b] = [line[i + 1], line[i]], s = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) * -1 / Math.hypot(b[0] - a[0], b[1] - a[1]), (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1])), half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2; if (detail < 2) { kit.material = 'stone'; s.block(-half, half, -0.12, 0.03, -0.3, 0.05); } rail(s, -half, half, 0.03, 0.9, -0.12, 'iron', detail, false); }
  const g = ground(-4.8, 0.5), n = detail ? 3 : Math.max(2, Math.round(-g / 0.18)); kit.material = 'stone';
  if (g < -0.1 && detail < 2) for (let i = 0; i < n; i++) { const x = -2.8 - i * 0.29, y = g * (i + 1) / (n + 1); kit.box(x - 0.145, 0.5, foot, y, 0.145, 0.95, [false, true]); }
};

/** quintaPalace: the house of the marquises of Pomares at Portela: four ranges round a small court, one tiled roof; to the garden seven tall windows with gables by turns pointed and round over
 *  a floor almost blind, in the middle the great doorway with a stone balcony and the arms, urns at the corners, a terrace with balusters at each side (photographs in Mora 2001; the measures off the
 *  air photograph of 2025). look.old: the house before the fire and the rebuilding, plain: only that there was one is known. */
const quintaPalace: Builder = (kit, it, ground, detail) => {
  const old = !!it.look?.old, box: Box = [-12, -30, 12, 0], court: Box = [-2.9, -23.2, 7.8, -13.2], skin: Skin = old ? { wall: 'plaster', trim: 'stoneOld', roof: 'tileOld' } : { wall: 'white', trim: 'stone', roof: 'tile' }, eaves = old ? 7 : 9.1;
  if (old) {
    const rows = [window(1.2, 0.8, 0.35, { minor: true }), window(4.3, 1.5, 0.5, { bars: [2, 3] })];
    ring(kit, { box, court, eaves, rise: 2.3, skin, rows, step: 4, paving: 'cobbles', leave: (s, u, y) => s === 'f' && y < 3 && Math.abs(u) < 2, far: 3 }, ground, detail);
    const f = facade(kit, 0, 0, 0, 1); portal(f, { half: 1.3, top: 2.4, rise: 1.1, beam: 3.8, gable: 'none', columns: 0, out: 0.15 }, 'stoneOld', detail); return;
  }
  const side = [window(1.3, 1.1, 0.45, { minor: true }), window(5.2, 2.2, 0.6, { bars: [2, 4], head: 'ledge' })], tall: Row = { y: 4.75, t: 7.35, w: 0.68, bars: [2, 4], frame: 0.2, deep: false };
  ring(kit, { box, court, eaves, rise: 2.7, skin, rows: side, step: 3.43, quoins: 0.9, paving: 'cobbles', bands: [[4.3, 0.28, 0.12]], faces: { f: [window(1.5, 1.3, 0.5, { only: (i) => i === 1 || i === 5 }), { ...tall, rail: true, only: (i) => i !== 3 }] }, inner: [window(4.9, 1.6, 0.55, { bars: [2, 3] })], far: 6 }, ground, detail);
  // (the front has seven bays: 24 m by 3.43)
  const f = facade(kit, 0, 0, 0, 1);
  if (detail < 2) {
    kit.material = 'stone';
    for (let i = 0; i < 7; i++) if (i !== 3) { const u = -12 + (i + 0.5) * 24 / 7; f.block(u - 1, u + 1, 7.72, 7.9, 0, 0.26); shaped(f, u, i % 2 ? round(0.98, 7.9, 0.42, detail ? 2 : 5) : [[0.98, 7.9], [0.05, 8.38]], 0, 0.22); }
    for (const x of [-11.6, 11.6]) { kit.box(x, -0.4, eaves - 0.1, eaves + 0.9, 0.36, 0.36); finial(kit, x, -0.4, eaves + 0.9, 1.5, detail, true); }
  }
  // the door between two bent piers, over it the balcony, the window and the arms
  kit.material = 'doorGreen'; f.panel(-1.25, 1.25, 0, 3.3, 0.06);
  if (detail < 2) {
    kit.material = 'stone';
    for (const x of [-1, 1]) { f.block(x * 1.62 - 0.32, x * 1.62 + 0.32, 0, 3.4, 0, 0.3); f.block(x * 1.62 - 0.38, x * 1.62 + 0.38, 0, 0.8, 0, 0.42); shaped(f, x * 1.62, [[0.3, 3.3], [0.42, 3.9], [0.42, 4.3]], 0, 0.72); }
    shaped(f, 0, [[1.3, 3.3], [1.3, 3.75], [0.7, 4.05], [0.1, 4.15]], 0, 0.22); f.block(-2.2, 2.2, 4.3, 4.6, 0, 1.05); rail(f, -2.1, 2.1, 4.6, 0.95, 0.95, 'stone', detail);
    for (const x of [-1, 1]) f.block(x * 2.1 - 0.12, x * 2.1 + 0.12, 4.6, 5.55, 0, 1.05);
    f.panel(-0.95, 0.95, 4.6, 7.65, 0.06); shaped(f, 0, [[1.35, 4.9], [1.05, 5.7], [0.95, 7.6], [1.3, 7.7], [1.3, 7.85], [0.8, 8.1], [0.55, 8.7], [0.1, 8.95]], 0, 0.1);
    kit.material = 'glass'; f.panel(-0.62, 0.62, 4.7, 7.3, 0.14); kit.material = 'stoneOld'; shaped(f, 0, [[0.2, 7.75], [0.42, 8.05], [0.36, 8.5], [0.1, 8.75]], 0.1, 0.24);
    if (!detail) { kit.material = 'white'; f.panel(-0.03, 0.03, 4.7, 7.3, 0.16); for (const y of [5.35, 6, 6.65]) f.panel(-0.62, 0.62, y - 0.03, y + 0.03, 0.16); kit.material = 'dark'; f.panel(-0.02, 0.02, 0.05, 3.25, 0.075); kit.material = 'stone'; for (const x of [-1, 1]) for (let k = 0; k < 3; k++) { f.panel(x * 0.62 - 0.42, x * 0.62 + 0.42, 0.35 + k, 0.38 + k, 0.075); } }
  }
  // the terraces at both sides, at the height of the upper floor
  for (const x of [-1, 1]) {
    const b: Box = x < 0 ? [-16, -6.5, -12, -0.6] : [12, -6.5, 16, -0.6]; kit.material = 'white'; kit.box((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, footOf(ground, b), 4.5, 2, 2.95, [false, false]); kit.material = 'paving'; sheet(kit, [[b[0], b[3]], [b[2], b[3]], [b[2], b[1]], [b[0], b[1]]], 4.5);
    if (detail < 2) for (const [k, { f: g, half }] of boxFaces(kit, ...b).entries()) { if (k === (x < 0 ? 1 : 3)) continue; kit.material = 'stone'; g.block(-half, half, 4.3, 4.5, -0.1, 0.12); rail(g, -half, half, 4.5, 0.95, -0.2, 'stone', detail); }
    kit.material = 'stone'; if (detail < 2) finial(kit, x * 15.8, -0.8, 5.5, 1.1, detail, true);
  }
  wing(kit, { box: [0, -37.5, 13, -30], eaves: 5.6, rise: 1.8, roof: 'hip', skin, rows: [window(1.2, 1.4, 0.45)], step: 4, faces: { f: [] }, far: 1 }, ground, detail);
  // the chapel's door across the court, its round window and cross
  if (detail === 0) { const g = facade(kit, 0, -23.2, 0, 1); kit.material = 'doorGreen'; g.panel(-0.6, 0.6, 0.1, 2.7, 0.06); kit.material = 'stone'; g.block(-0.85, -0.6, 0, 2.9, 0, 0.14); g.block(0.6, 0.85, 0, 2.9, 0, 0.14); g.block(-1, 1, 2.7, 3, 0, 0.22); shaped(g, 0, [[0.85, 3], [0.7, 4], [0.9, 4.1], [0.5, 4.45], [0.1, 4.55]], 0, 0.12); kit.material = 'glass'; g.fill({ u: 0, half: 0.34, y0: 3.3, spring: 3.55, rise: 0.34 }, 0.16, 8); kit.material = 'stone'; crossOn(g, 0, 4.55, 0.7, 0.06, detail); }
};

/**
 * The roof of a hipped range whose eaves cornice swings up over the middle of its front like a wave, the tiles going up with it, and a dark
 * shutter under the crest. Measured on the photograph of 2013 (library/coimbra/images/commons-sete-fontes-front-2013), 169 pixels to a metre.
 * `box` is the range, `C` half the free length of its front, which `f` looks along; the ridge lies at z = `ridge`, its ends `hip` metres in from the eaves.
 */
function risingCornice(f: Facade, e: number, [x0, z0, x1, z1]: Box, C: number, [rise, ridge, hip]: readonly [number, number, number], skin: Skin, detail: Detail) {
  const { kit } = f, over = 0.45, back = 0.05, low = e - 0.42, slope = rise / (z1 - back - ridge), out = 0.25;
  const all = [[0, 0.98], [0.3, 0.97], [0.65, 0.91], [1, 0.77], [1.3, 0.58], [1.55, 0.36], [1.75, 0.12], [1.95, 0]] as const;
  const half = detail === 2 ? [all[0], all[3], all[5], all[7]] : all, wave = [...half.slice(1).map(([u, h]) => [-u, h] as const).reverse(), ...half], end = 1.95;
  // The main slopes end just behind the wall; the eaves before it lie almost flat, but for the gap under the wave.
  const [l, r, n, m] = [x0 - over, x1 + over, z0 - over, z1 - back], [a0, b0] = [v3(l + hip, e + rise, ridge), v3(r - hip, e + rise, ridge)]; kit.material = skin.roof;
  kit.quad(v3(l, e, m), v3(r, e, m), b0, a0, v3(0, 1, slope)); kit.quad(v3(l, e, n), v3(r, e, n), b0, a0, v3(0, 1, -slope)); kit.tri(v3(l, e, n), v3(l, e, m), a0, v3(-1, 1, 0)); kit.tri(v3(r, e, n), v3(r, e, m), b0, v3(1, 1, 0));
  for (const [a, b] of [[-C, -end], [end, C]]) {
    kit.material = skin.roof; kit.quad(f.at(a, e, -back), f.at(b, e, -back), f.at(b, e - 0.03, over), f.at(a, e - 0.03, over), UP);
    if (detail < 2) { kit.quad(f.at(a, e - 0.09, over), f.at(b, e - 0.09, over), f.at(b, e - 0.03, over), f.at(a, e - 0.03, over), f.out); kit.material = 'stone'; kit.quad(f.at(a, e - 0.09, 0), f.at(b, e - 0.09, 0), f.at(b, e - 0.09, over), f.at(a, e - 0.09, over), UP.clone().negate()); }
  }
  kit.material = skin.wall; shaped(f, 0, [[end, low - 0.03], ...[...half].reverse().map(([u, h]) => [u, low + h + 0.03] as const)], -0.2, 0.03, false);
  for (let i = 1; i < wave.length; i++) {
    const [[a, ha], [b, hb]] = [wave[i - 1], wave[i]], p = (u: number, y: number, d: number) => f.at(u, y, d), up = f.at(b, hb, 0).sub(f.at(a, ha, 0)).cross(f.out).multiplyScalar(-1), side = up.y < 0 ? up.negate() : up;
    const at = (h: number) => -back - h / slope - 0.1;
    kit.material = 'stone';
    // two steps of the moulding, each with its underside
    for (const [y0, y1, d0, d1] of detail < 2 ? [[0, 0.2, 0, 0.12], [0.2, 0.42, 0.12, out]] : [[0, 0.42, 0, out]]) {
      kit.quad(p(a, low + ha + y0, d1), p(b, low + hb + y0, d1), p(b, low + hb + y1, d1), p(a, low + ha + y1, d1), f.out);
      kit.quad(p(a, low + ha + y0, d0), p(b, low + hb + y0, d0), p(b, low + hb + y0, d1), p(a, low + ha + y0, d1), side.clone().negate());
    }
    kit.quad(p(a, e + ha, out), p(b, e + hb, out), p(b, e + hb, over), p(a, e + ha, over), side.clone().negate());
    kit.material = skin.roof;
    kit.quad(p(a, e + ha, over), p(b, e + hb, over), p(b, e + hb + 0.07, over), p(a, e + ha + 0.07, over), f.out);
    kit.quad(p(a, e + ha + 0.07, over), p(b, e + hb + 0.07, over), p(b, e + hb + 0.07, at(hb)), p(a, e + ha + 0.07, at(ha)), side);
  }
  kit.material = 'slate'; f.fill({ u: 0, half: 0.43, y0: low - 0.21, spring: low + 0.82, rise: 0.1 }, 0.06, 4);
}

/** estateHouse: the house of the Quinta das Sete Fontes, two storeys, the middle of its front drawn back between two flanks; the plan of the map, said to be of the 17th century.
 *  Without look.now: as it may have been before about 1900, plain (a guess: no picture). look.now: the front of the photographs of 2013 and 2026: a horseshoe stair round a tiled
 *  wall with a niche, a balcony in the recess, the cornice swinging up over the door, and between the arms of the stair a basin of water behind a low kerb.
 *  Its heights, chimneys and dormers are off the laser of 2024 and the air photographs of 2018-2025; the outline of the map lies 0.8 m east of the house there, so they are moved along with it.
 *  See sites/coimbra-timeline/dossiers/quinta-das-sete-fontes/README.md. */
const estateHouse: Builder = (kit, it, ground, detail) => {
  const now = !!it.look?.now, skin: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, e = now ? 8.35 : 7, C = 5.5, W = 14.9;
  const rows = now ? [window(0.9, 1.5, 0.5, { bars: [2, 3] }), window(4.05, 2.35, 0.52, { bars: [4, 5], head: 'ledge' })] : [window(1.2, 1, 0.4, { bars: [2, 2] }), window(4.2, 1.6, 0.5, { bars: [2, 3] })];
  const low = now ? [window(0.1, 2.3, 0.6, { bars: [2, 4], head: 'ledge' }), rows[1]] : rows, bands = now ? [[3.75, 0.14, 0.05]] as const : undefined;
  wing(kit, { box: [-W, -17.4, W, -2.1], eaves: e, rise: 3.1, roof: now ? 'none' : 'hip', skin, rows, step: 3.4, bands, hide: now ? 'frl' : 'f', quoins: now ? 0.6 : undefined, far: 4 }, ground, detail);
  for (const s of [-1, 1]) {
    const box: Box = s < 0 ? [-W, -2.1, -C, 0] : [C, -2.1, W, 0];
    wing(kit, { box: s < 0 ? [-W, now ? -14 : -9, -C, 0] : [C, now ? -14 : -9, W, 0], eaves: e, rise: now ? 2.95 : 2.2, roof: 'hip', along: 'z', skin, hide: 'frbl' }, ground, detail);
    wing(kit, { box, eaves: e, rise: 0, roof: 'none', skin, faces: { f: low }, frontCount: 2, step: 3.4, hide: now ? 'brl' : 'b', bands, quoins: now ? 0.6 : undefined, far: 2 }, ground, detail);
  }
  const f = facade(kit, 0, -2.1, 0, 1), foot = Math.min(0, ground(0, 0)) - 1;
  // the sides from corner to corner (in the east not where the projection stands before them)
  if (now) for (const s of [-1, 1]) {
    const g = facade(kit, s * W, -8.7, s, 0); front(g, -8.7, 8.7, foot, e, rows, skin, detail, { step: 3.4, far: 4, land: ground, hide: (u) => s > 0 && u > -3.3 && u < 2.9 }); kit.material = 'stone';
    if (detail < 2) { ledge(g, -8.7, 8.7, 3.75, 3.89, 0.05, detail); ledge(g, -8.7, 8.7, e - 0.42, e, 0.25, detail); } if (!detail) for (const k of [-1, 1]) g.block(Math.min(k * 8.7, k * 8.1), Math.max(k * 8.7, k * 8.1), foot, e - 0.4, 0, 0.06);
  }
  // the walls that lead into the recess have one window each, on the noble floor
  if (now) for (const s of [-1, 1]) { const g = facade(kit, s * C, -1.05, -s, 0); front(g, -1.05, 1.05, foot, e, [{ ...rows[1], w: 0.42 }], skin, detail, { n: 1, cellar: false, land: ground }); kit.material = 'stone'; if (detail < 2) { ledge(g, -1.05, 1.05, 3.75, 3.89, 0.05, detail); ledge(g, -1.05, 1.05, e - 0.42, e, 0.25, detail); } }
  front(f, -C, C, foot, e, rows, skin, detail, { n: 3, cellar: false, far: 1, hide: (u, y) => Math.abs(u) < 1.4 && (now || y < 3) || now && y < 3 });
  if (detail < 2) { kit.material = 'stone'; for (const [a, b] of now ? [[-C, -1.95], [1.95, C]] : [[-C, C]]) ledge(f, a, b, e - 0.42, now ? e - 0.06 : e, 0.25, detail); }
  if (!now) { portal(f, { half: 0.8, top: 2.6, beam: 3, gable: 'none', columns: 0, out: 0.12 }, 'stone', detail); kit.material = 'stone'; if (detail < 2) steps(f, 0, 1.4, 0.02, ground, detail); return; }

  // the door on the noble floor and the cornice that rises over it
  const B = 3.9, L = 2.15;
  kit.material = 'doorGreen'; f.panel(-0.65, 0.65, B, B + 2.35, 0.06);
  if (!detail) { for (const s of [-1, 1]) for (const [y0, y1] of [[0.15, 0.75], [0.87, 1.5], [1.62, 2.2]]) f.block(s * 0.34 - 0.21, s * 0.34 + 0.21, B + y0, B + y1, 0.06, 0.09); kit.material = 'dark'; f.panel(-0.012, 0.012, B, B + 2.35, 0.07); }
  kit.material = 'stone';
  risingCornice(f, e, [-W, -17.4, W, -2.1], C, [4.3, -9, 7.5], skin, detail);
  if (detail < 2) {
    kit.material = 'stone'; for (const s of [-1, 1]) f.block(Math.min(s * 0.65, s * 0.95), Math.max(s * 0.65, s * 0.95), B, B + 2.7, 0, 0.12); f.block(-0.65, 0.65, B + 2.35, B + 2.7, 0, 0.12); f.block(-1.24, 1.24, B + 3.05, B + 3.2, 0, 0.27); f.block(-0.95, 0.95, B + 2.7, B + 3.05, 0, 0.1);
    // three chimneys: a broad one, a square one, a tall thin one
    for (const [x, z, y, a, b] of [[-12.8, -5, 12.4, 0.8, 0.28], [-5.9, -5.1, 12.1, 0.42, 0.48], [5.85, -4.5, 12.55, 0.24, 0.24]]) {
      kit.material = 'white'; kit.box(x, z, e + 0.8, y - 0.3, a, b); kit.material = 'stoneOld'; kit.box(x, z, y - 0.3, y - 0.2, a + 0.07, b + 0.07); kit.box(x, z, y - 0.08, y, a + 0.07, b + 0.07); kit.material = 'dark'; kit.box(x, z, y - 0.2, y - 0.08, a - 0.04, b - 0.04);
    }
    // two dormers to the west, a broad one to the north by the corner, two panes in the slopes
    for (const [box, along, d, half] of [[[-14.2, -7.5, -10.8, -5.7], 'x', [-1, 0], 0.6], [[-14.2, -13.1, -10.8, -11.3], 'x', [-1, 0], 0.6], [[-11.2, -15.8, -7.9, -11.4], 'z', [0, -1], 1.3]] as [Box, 'x' | 'z', [number, number], number][]) {
      const north = along === 'z', y = north ? 10.1 : 10.15, sill = north ? 9.5 : 9.3; wing(kit, { box, eaves: y, rise: north ? 0.7 : 0.5, roof: 'hip', along, over: 0.2, skin, hide: north ? 'f' : 'r', foot: e + 0.1, cellar: false }, ground, detail);
      const g = facade(kit, north ? (box[0] + box[2]) / 2 : box[0], north ? box[1] : (box[1] + box[3]) / 2, ...d); kit.material = 'glass'; g.panel(-half, half, sill, y - 0.12, 0.03); kit.material = 'white'; if (!detail) for (const u of north ? [-0.65, 0, 0.65] : [-0.2, 0.2]) g.panel(u - 0.03, u + 0.03, sill, y - 0.12, 0.05);
    }
    for (const [x, z, a, b] of [[-11.4, -10, 0.45, 0.35], [11.1, -9.6, 0.5, 0.5]]) { const h = (u: number) => e + 4.3 / 7.5 * (W + 0.45 - Math.abs(u)) + 0.05; kit.material = 'glass'; kit.quad(v3(x - a, h(x - a), z - b), v3(x + a, h(x + a), z - b), v3(x + a, h(x + a), z + b), v3(x - a, h(x - a), z + b), v3(Math.sign(x), 1, 0)); }
  }
  // a narrow projection of the east wall under tiles of its own; what is in it cannot be seen
  const E: Box = [W, -10.7, W + 0.9, -6.3]; kit.material = 'white'; for (const [i, { f: g, half }] of boxFaces(kit, ...E).entries()) if (i !== 3) g.panel(-half, half, foot, 7.2, 0);
  kit.material = 'tile'; kit.quad(v3(W, 7.75, E[1] - 0.15), v3(W, 7.75, E[3] + 0.15), v3(W + 1.1, 7.15, E[3] + 0.15), v3(W + 1.1, 7.15, E[1] - 0.15), v3(0.5, 1, 0));
  if (detail < 2) { kit.quad(v3(W + 1.1, 7.05, E[1] - 0.15), v3(W + 1.1, 7.05, E[3] + 0.15), v3(W + 1.1, 7.15, E[3] + 0.15), v3(W + 1.1, 7.15, E[1] - 0.15), v3(1, 0, 0)); kit.quad(v3(W, 7.05, E[1] - 0.15), v3(W, 7.05, E[3] + 0.15), v3(W + 1.1, 7.05, E[3] + 0.15), v3(W + 1.1, 7.05, E[1] - 0.15), UP.clone().negate()); for (const [z, k] of [[E[1] - 0.15, -1], [E[3] + 0.15, 1]]) kit.quad(v3(W, 7.05, z), v3(W + 1.1, 7.05, z), v3(W + 1.1, 7.15, z), v3(W, 7.75, z), v3(0, 0, k)); }

  // the balcony in the recess, a straight flight down to the landing, and from there an arm to each side, bent like a horseshoe: all off the laser of 2024
  const Z = -0.2, D = 1.25, X = 2.4, F = 7.7, near = 2.8, wall = 5.3, n = [16, 8, 4][detail], g0 = Math.min(ground(5, F), ground(-5, F), L - 1), down = Math.min(0, ground(6, F), ground(-6, F), ground(0, 0)) - 0.8;
  const on = (rx: number, rz: number, t: number, s = 1): [number, number] => [s * (X + rx * Math.sin(t * Math.PI / 2)), F - rz * Math.cos(t * Math.PI / 2)];
  const inner = (t: number, s = 1) => on(1.65, F - wall, t, s), outer = (t: number, s = 1) => on(3.95, F - near, t, s), y = (i: number) => L - (L - g0) * (i + 1) / (n + 1);
  kit.material = 'white'; band(kit, [[-C, Z], [C, Z]], down, B - 0.2); kit.material = 'stone'; kit.box(0, (Z - 2.1) / 2, B - 0.2, B, C, (Z + 2.1) / 2 + 0.05);
  const N = [10, 5, 3][detail]; for (let i = 0; i < N; i++) kit.box(0, Z + (near - Z) * (i + 1) / N / 2, down, B - (B - L) * (i + 1) / (N + 1), D, (near - Z) * (i + 1) / N / 2);
  sheet(kit, [[-X, near], [X, near], [X, wall], [-X, wall]], L); kit.material = 'white'; band(kit, [[-X, near], [X, near]], down, L, true);
  kit.material = 'azulejo'; band(kit, [[-X, wall], [X, wall]], down, L);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const a = inner(i / n, s), b = inner((i + 1) / n, s), c = outer((i + 1) / n, s), d = outer(i / n, s), h = y(i), next = i + 1 < n ? y(i + 1) : down;
    kit.material = 'stone'; sheet(kit, [a, b, c, d], h); band(kit, [b, c], next, h, s < 0);
    if (!i) band(kit, [a, d], h, L, s < 0);
    kit.material = 'white'; band(kit, [d, c], down, h, s > 0); kit.material = 'azulejo'; band(kit, [a, b], down, h, s < 0);
  }
  // the basin between the arms: water, and before it a low kerb that swells out in the middle
  const kerb = (d: number): [number, number][] => Array.from({ length: (detail ? 6 : 12) + 1 }, (_, i) => { const u = -1 + 2 * i / (detail ? 6 : 12); return [u * 4.05, F + d + 0.75 * (1 - u * u)]; }), rim = Math.max(ground(0, F), ground(-4, F), ground(4, F)) + 0.3;
  kit.material = 'stoneOld'; band(kit, kerb(0.3), down, rim); band(kit, kerb(0), down, rim, true); sheet(kit, [...kerb(0), ...kerb(0.3).reverse()], rim);
  kit.material = 'water'; sheet(kit, [...Array.from({ length: n + 1 }, (_, i): [number, number] => inner((n - i) / n, -1)), ...Array.from({ length: n + 1 }, (_, i): [number, number] => inner(i / n)), ...kerb(0).reverse()], rim - 0.2);
  if (detail === 2) return;
  const m = detail ? 4 : 8, arm = (g: typeof inner, s: number) => Array.from({ length: m + 1 }, (_, k): [number, number, number] => { const [x, z] = g(k / m, s); return [x, L - (L - g0) * k / m + 0.16 * Math.min(1, k), z]; });
  const i0 = [...arm(inner, -1).reverse(), ...arm(inner, 1)]; balustrade(kit, i0, 0.9, detail, { m: 'stone', posts: [0, m, m + 1, i0.length - 1] });
  for (const s of [-1, 1]) {
    const o: [number, number, number][] = [...arm(outer, s).reverse(), [s * D, L, near], [s * D, B, Z]]; balustrade(kit, o, 0.9, detail, { m: 'stone', posts: [0, m, m + 1, m + 2] });
    // the rail of the balcony: a closed slab at the wall and one at the flight, balusters between them
    balustrade(kit, [[s * 2.8, B, Z], [s * 4.45, B, Z]], 0.9, detail, { m: 'stone' }); kit.material = 'stone'; for (const [a, b] of [[D + 0.1, 2.8], [4.45, C]]) { kit.box(s * (a + b) / 2, Z, B, B + 0.82, (b - a) / 2, 0.09); kit.box(s * (a + b) / 2, Z, B + 0.82, B + 0.9, (b - a) / 2, 0.13); }
  }
  // a niche with a basin in the tiled wall; small balconies before the windows of the flanks
  const w = facade(kit, 0, wall, 0, 1), q = rim - 0.2, k = Math.min(1, (L - 0.12 - q) / 1.75); kit.material = 'stone'; w.block(-0.62, 0.62, down, q + 0.5 * k, 0, 0.6); shaped(w, 0, [[0.55, 0.5], [0.6, 1.35], [0.45, 1.65], [0.2, 1.75]].map(([u, h]) => [u, q + h * k] as [number, number]), 0, 0.18); kit.material = 'dark'; w.panel(-0.24, 0.24, q + 0.65 * k, q + 1.35 * k, 0.2);
  for (const u of [-1, 1].flatMap((s) => [s * 10.2 - 2.35, s * 10.2 + 2.35])) { kit.material = 'stone'; facade(kit, 0, 0, 0, 1).block(u - 0.95, u + 0.95, 3.85, 4.02, 0, 0.42); balustrade(kit, [[u - 0.8, 4.02, 0.28], [u + 0.8, 4.02, 0.28]], 0.75, detail, { m: 'stone' }); }
  paved(kit, [-12, 0.1, 12, 9.4], ground, 'paving', detail, { over: 0.04, step: 2.4 });
};

type V = ReturnType<typeof v3>;
type Piece = { box: Box; eaves: number; rise?: number; /** a flat roof */ flat?: string; rows?: readonly Row[]; faces?: Wing['faces']; hide?: string; skin?: Skin; step?: number; up?: number; far?: number; gable?: boolean; foot?: number };
const glassBand = (y: number, h: number, w = 1.15): Row => ({ y, t: y + h, w, frame: 0.12, bars: [3, 2] });
/** The blocks of a school, one list for each, off the map: tiles over the old ones, flat roofs over what came later. */
function pieces(kit: MeshKit, list: readonly Piece[], skin: Skin, ground: Ground, detail: Detail) {
  for (const p of list) {
    const up = p.up ?? 0, rows = (p.rows ?? []).map((r) => ({ ...r, y: r.y + up, t: r.t + up })), faces = p.faces && Object.fromEntries(Object.entries(p.faces).map(([k, rs]) => [k, rs!.map((r) => ({ ...r, y: r.y + up, t: r.t + up }))]));
    wing(kit, { box: p.box, eaves: p.eaves + up, rise: p.flat ? 0 : p.rise ?? 2.6, roof: p.flat ? 'flat' : p.gable ? 'gable' : 'hip', parapet: 0.5, skin: { ...(p.skin ?? skin), ...(p.flat ? { roof: p.flat } : {}) }, rows, faces, hide: p.hide, step: p.step ?? 3.4, lite: true, far: p.far ?? 0, cellar: false, foot: p.foot }, ground, detail);
  }
}
/** townSchool: three schools of the years after the war in Solum, each by its own plan (look.plan): 'infanta', the girls' grammar school; 'brotero', the industrial and commercial school with
 *  the two boxes added in 2010; 'magisterio', the school for teachers, today the college of education. */
const townSchool: Builder = (kit, it, ground, detail) => {
  const plan = String(it.look?.plan), f = facade(kit, 0, 0, 0, 1);
  if (plan === 'infanta') {
    const skin: Skin = { wall: 'limeFaint', trim: 'limeOld', roof: 'tile' }, two = [glassBand(1.2, 1.7, 0.95), glassBand(4.7, 1.8, 0.95)], e = 7.6;
    pieces(kit, [
      { box: [-17, -14.2, 17, 0], eaves: 8.4, rise: 2.8, rows: two, far: 4, step: 3.7, faces: { f: two.map((r) => ({ ...r, w: 0.75, only: (i, n) => Math.abs(i - (n - 1) / 2) > 1.8 })) } },
      { box: [-59, -13.9, -16, -3.7], eaves: e, rows: two, far: 4, hide: 'r' }, { box: [16, -13.9, 59.6, -3.7], eaves: e, rows: two, far: 4, hide: 'l' },
      { box: [-79.2, -19.2, -58, -8.2], eaves: e, rows: two, far: 2, hide: 'r' }, { box: [-79.3, -30.7, -68.3, -13.5], eaves: e, rows: two, hide: 'f' }, { box: [58.6, -18.9, 79.4, -7.9], eaves: e, rows: two, far: 2, hide: 'l' }, { box: [69, -29.5, 79.4, -13.2], eaves: e, rows: two, hide: 'f' },
      { box: [-59, -58.8, -45.6, -9], eaves: e, rows: two, hide: 'f', far: 1 }, { box: [45.9, -43.2, 59.6, -9], eaves: e, rows: two, hide: 'f', far: 1 },
      { box: [-18.5, -28.9, -7.4, -9], eaves: e, rows: two, hide: 'fb' }, { box: [7.6, -28.9, 17.5, -9], eaves: e, rows: two, hide: 'fb' }, { box: [-18.5, -45.2, 17.5, -28.9], eaves: 8.4, rise: 3, rows: [glassBand(4.7, 2.4, 1.05)], far: 1 }, { box: [16, -30.6, 31.8, -17.2], eaves: 5.4, rise: 2.4, rows: two.slice(0, 1), hide: 'l' },
    ], skin, ground, detail);
    // the middle: a gable on two broad piers, three openings above three doors between round columns
    kit.material = 'limeOld'; f.block(-6.3, 6.3, Math.min(-1, ground(0, 1) - 1), 8.4, 0, 0.5); shaped(f, 0, [[6.9, 8.4], [6.9, 8.75], [0.05, 11.7]], -4, 0.9, false);
    // The entrance ridge rises above the main roof at the back of the gable.
    const peak = v3(0, 11.82, -6), ends = [v3(-7.1, 8.72, -6), v3(7.1, 8.72, -6)];
    kit.tri(ends[0], peak, ends[1], v3(0, 0, -1));
    kit.material = 'tile';
    for (const end of ends) kit.quad(end.clone().setZ(1.05), peak.clone().setZ(1.05), peak, end, v3(Math.sign(end.x) * 3, 7, 0));
    kit.material = 'glass'; for (const [a, b] of [[0.1, 3.2], [4.4, 7.3]]) f.panel(-3.9, 3.9, a, b, 0.53);
    if (detail < 2) {
      kit.material = 'stone'; for (const u of [-4.05, -1.35, 1.35, 4.05]) for (const [a, b] of [[0, 3.3], [4.3, 7.4]]) { const p = f.at(u, 0, 0.75); turned(kit, p.x, p.z, [[0.3, a], [0.22, a + 0.25], [0.2, b - 0.2], [0.3, b]], detail ? 5 : 9); }
      f.block(-4.5, 4.5, 3.3, 4.3, 0.4, 1); f.block(-4.5, 4.5, 7.4, 7.6, 0.4, 1); f.block(-6.4, 6.4, 8.1, 8.42, 0.3, 0.75); rail(f, -3.9, 3.9, 4.3, 0.85, 0.75, 'iron', detail, false); kit.material = 'stoneOld'; shaped(f, 0, [[0.6, 9], [1, 9.3], [0.75, 10.4], [0.2, 10.7]], 0.85, 1.05);
      kit.material = 'white'; for (const u of [-3.1, -2.5, -0.3, 0.3, 2.5, 3.1]) for (const [a, b] of [[0.1, 3.2], [4.4, 7.3]]) f.panel(u - 0.03, u + 0.03, a, b, 0.55);
      kit.material = 'stone'; steps(f, 0, 6, 0.02, ground, detail, { landing: 2.6 });
    }
    return;
  }
  if (plan === 'brotero') {
    // own x = map x - 1316.45, own z = map z - 443.1; the ground behind lies a storey higher
    const skin: Skin = { wall: 'white', trim: 'limeOld', roof: 'tile' }, three = [glassBand(1.1, 1.9), glassBand(4.7, 1.9), glassBand(8.3, 1.9)], u = 3.1, two = [glassBand(1, 2), glassBand(4.4, 2.2)], flat: Skin = { wall: 'white', trim: 'limeOld', roof: 'gravel' }, shed: Skin = { wall: 'limeGrey', trim: 'lead', roof: 'lead' };
    pieces(kit, [
      { box: [-40.2, -21.4, 42, -1.2], eaves: 11.3, rise: 3.6, rows: three, far: 5 }, { box: [-57.9, -21.4, -38, -8.6], eaves: 11.3, rise: 2.6, rows: three, hide: 'r', far: 1 },
      { box: [36.6, -84, 54.9, -38], eaves: 7.2, rise: 3, rows: two, up: u, far: 3 },
      { box: [-51.6, -115.4, 47.2, -82.8], eaves: 5.6, flat: 'slate', skin: shed, rows: [glassBand(2.6, 1.8, 1.4)], up: u, far: 4 },
      { box: [-77.9, -80.4, -39.1, -32.8], eaves: 7.8, flat: 'limeAsh', skin: { wall: 'limeAsh', trim: 'lead', roof: 'limeAsh' }, rows: [glassBand(5.4, 1.2, 1.5)], up: 1.5, far: 2 }, { box: [-39.1, -36.5, 36.4, -32.8], eaves: 3, flat: 'concrete', skin: flat, rows: [], up: u - 1 },
      { box: [36.6, -40, 42, -20], eaves: 3.2, flat: 'gravel', skin: flat, rows: [], up: u },
    ], skin, ground, detail);
    // the entrance bay to the avenue: tall windows between piers
    const g = facade(kit, 31, 0, 0, 1), low = Math.min(-1, ground(31, 1) - 1); kit.material = 'limeOld'; kit.box(31, -0.6, low, 11.5, 6.2, 0.6, [false, true]);
    kit.material = 'glass'; for (const x of [-3.6, 0, 3.6]) { g.panel(x - 1.1, x + 1.1, 4.4, 10.7, 0.03); if (x) g.panel(x - 1.1, x + 1.1, 1, 3.2, 0.03); }
    kit.material = 'door'; g.panel(-1.1, 1.1, 0, 3, 0.05); if (detail < 2) { kit.material = 'limeOld'; for (const x of [-5.4, -1.8, 1.8, 5.4]) g.block(x - 0.3, x + 0.3, 0, 11.2, 0, 0.45); g.block(-6.3, 6.3, 11.2, 11.6, 0, 0.6); g.block(-5.1, 5.1, 3.4, 4.2, 0, 0.12); g.block(-5.1, 5.1, 7.3, 7.9, 0, 0.12); kit.material = 'stone'; steps(g, 0, 2.2, 0.02, ground, detail); }
    // the two boxes of 2010, open to the street behind the car park like the lens of a camera
    for (const [z0, z1] of [[-92.7, -82.4], [-39.9, -29.5]]) {
      const [x0, x1, y0, y1] = [47.2, 77.8, u + 2.9, u + 8.2], b = facade(kit, x1, (z0 + z1) / 2, 1, 0), half = (z1 - z0) / 2, lowB = footOf(ground, [x0, z0, x1, z1]);
      for (const [k, { f: s, half: h }] of boxFaces(kit, x0, z0, x1, z1).entries()) { if (k === 1) continue; kit.material = 'white'; s.panel(-h, h, lowB, y0, 0); kit.material = 'limeSmoke'; s.panel(-h, h, y0, y1, 0.05); if (!detail) { kit.material = 'lead'; for (let i = 1; i < 26; i++) { const a = -h + 2 * h * i / 26; s.panel(a - 0.02, a + 0.02, y0, y1, 0.07); } } }
      kit.material = 'limeGrey'; b.panel(-half, half, lowB, y0, 0); kit.material = 'white'; for (const s of [-1, 1]) b.block(s < 0 ? -half : half - 0.45, s < 0 ? -half + 0.45 : half, y0, y1 - 0.05, -3, 0.02); b.block(-half, half, y1 - 0.5, y1 - 0.05, -3, 0.02); b.block(-half, half, y0, y0 + 0.25, -3, 0); kit.material = 'white'; b.panel(-half, half, y0, y1, -3); kit.material = 'glass'; b.panel(-half + 0.5, half * 0.6, y0 + 0.3, y0 + 2.2, -2.95);
      kit.material = 'gravel'; sheet(kit, [[x0 - 0.06, z1 + 0.06], [x1, z1 + 0.06], [x1, z0 - 0.06], [x0 - 0.06, z0 - 0.06]], y1); // (over the edge of the cladding)
    }
    return;
  }
  // 'magisterio': own x = map x - 1721, own z = map z - 439.1
  const skin: Skin = { wall: 'plaster', trim: 'limeOld', roof: 'tile' }, two = [glassBand(1.1, 1.9), glassBand(4.9, 1.9)], grey: Skin = { wall: 'concrete', trim: 'limeOld', roof: 'gravel' }, e = 8.2;
  pieces(kit, [
    { box: [-48.4, -48, -33.3, 0], eaves: e, rise: 3, rows: two, far: 3, /* (none behind the tall glass of the door) */ faces: { f: two.map((r) => ({ ...r, only: (i, n) => Math.abs(i - (n - 1) / 2) > 1 })) } }, { box: [-40, -16, 9.2, -4.7], eaves: e, rise: 2.6, rows: two, hide: 'l', far: 4 },
    { box: [17.3, -59.6, 48.2, -36.3], eaves: e, rise: 3.4, rows: two, far: 3 }, { box: [17.3, -40, 30.2, -23.9], eaves: e, rise: 3, rows: two, hide: 'b', far: 2 },
    { box: [-46.6, -59.3, -26.2, -47.8], eaves: 9, flat: 'gravel', skin: grey, rows: [glassBand(1.4, 1, 1), glassBand(5.6, 1.4, 1)], far: 2 },
    { box: [-33.3, -55, 0.6, -24.5], eaves: 4.6, flat: 'lead', skin: grey, rows: [glassBand(1, 2.2)], hide: 'l', far: 1 }, { box: [0.6, -60, 17.4, -33], eaves: 7.4, flat: 'lead', skin: grey, rows: [glassBand(4, 2.2)], far: 1 },
  ], skin, ground, detail);
  const g = facade(kit, -40.9, 0, 0, 1); kit.material = 'glass'; g.panel(-1.6, 1.6, 0.05, 6.6, 0.08); if (detail < 2) { kit.material = 'limeOld'; g.block(-2, -1.6, 0, 7, 0, 0.35); g.block(1.6, 2, 0, 7, 0, 0.35); g.block(-2, 2, 6.6, 7, 0, 0.35); g.block(-1.6, 1.6, 2.7, 3.1, 0, 0.2); kit.material = 'white'; for (const x of [-0.55, 0.55]) g.panel(x - 0.03, x + 0.03, 0.05, 6.6, 0.1); kit.material = 'stone'; steps(g, 0, 2.2, 0.02, ground, detail); }
};

/** walkingSoldier: the monument of 1971 by Cabral Antunes: a soldier walking with a child on his shoulders, his rifle low at his side, in bronze on a stone block (off a photograph of 2007; the measures are ours). */
const walkingSoldier: Builder = (kit, it, ground, detail) => {
  const z = -it.size[1] / 2, b = 2.3, s = (it.size[2] - b) / 3.4, n = [9, 6, 4][detail], low = footOf(ground, [-2, z - 2, 2, z + 2]), at = (x: number, y: number, a: number) => v3(x * s, b + y * s, z + a * s);
  // `limb`: from one place to another, thick at each end
  const limb = (p: V, q: V, r0: number, r1: number) => { const along = q.clone().sub(p).normalize(), u = v3(along.y, -along.x, 0); if (u.lengthSq() < 1e-6) u.set(1, 0, 0); u.normalize(); const w = along.clone().cross(u), c = (o: V, r: number) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n * Math.PI * 2; return o.clone().addScaledVector(u, Math.cos(t) * r * s).addScaledVector(w, Math.sin(t) * r * s); }); const [a, b] = [c(p, r0), c(q, r1)]; kit.loft(a, b); if (detail < 2) { kit.fan(a, along.clone().negate()); kit.fan(b, along); } };
  const ball = (p: V, r: number) => { const m = [5, 4, 2][detail]; turned(kit, p.x, p.z, Array.from({ length: m + 1 }, (_, i): [number, number] => { const t = -Math.PI / 2 + Math.PI * i / m; return [Math.max(0, Math.cos(t) * r * s), p.y + Math.sin(t) * r * s]; }), n); };
  kit.material = 'stone'; kit.box(0, z, low, 0.3, 1.9, 1.9); kit.box(0, z, 0.3, b, 1.05, 1.35);
  kit.material = 'doorGreen'; if (detail < 2) kit.box(0, z, b, b + 0.1, 0.8, 1.2);
  // legs in a long stride, the body leaning forward, arms up to the child's knees
  const hip = at(0, 1.2, -0.05), neck = at(0, 2.05, 0.2);
  limb(at(0.1, 0.05, 0.62), at(0.12, 0.62, 0.42), 0.1, 0.12); limb(at(0.12, 0.62, 0.42), at(0.1, 1.22, 0), 0.12, 0.17); limb(at(-0.1, 0.05, -0.72), at(-0.12, 0.62, -0.38), 0.1, 0.12); limb(at(-0.12, 0.62, -0.38), at(-0.1, 1.22, -0.02), 0.12, 0.17);
  limb(hip, at(0, 1.62, 0.08), 0.24, 0.22); limb(at(0, 1.62, 0.08), neck, 0.24, 0.17); ball(at(0, 2.27, 0.27), 0.15);
  // the child
  limb(at(0, 2.2, 0.02), at(0, 2.75, 0.06), 0.15, 0.12); ball(at(0, 2.86, 0.09), 0.14);
  if (detail === 2) return;
  for (const [x, y, a, q] of [[0.12, 0.62, 0.42, 0.125], [-0.12, 0.62, -0.38, 0.125], [0.1, 1.22, 0, 0.175], [-0.1, 1.22, -0.02, 0.175], [0, 1.62, 0.08, 0.235], [0, 2.02, 0.2, 0.19]]) ball(at(x, y, a), q);
  for (const e of [-1, 1]) { limb(at(e * 0.1, 0.06, e > 0 ? 0.56 : -0.78), at(e * 0.1, 0.06, e > 0 ? 0.86 : -0.5), 0.08, 0.06); if (e > 0) { limb(at(0.27, 1.95, 0.16), at(0.4, 2.08, 0.4), 0.09, 0.07); limb(at(0.4, 2.08, 0.4), at(0.17, 2.25, 0.36), 0.07, 0.05); } else { limb(at(-0.27, 1.95, 0.16), at(-0.38, 1.55, 0.02), 0.09, 0.07); limb(at(-0.38, 1.55, 0.02), at(-0.34, 1.16, 0.1), 0.07, 0.05); } limb(at(e * 0.13, 2.24, 0.1), at(e * 0.17, 2.1, 0.42), 0.08, 0.06); limb(at(e * 0.17, 2.1, 0.42), at(e * 0.15, 1.8, 0.48), 0.06, 0.05); limb(at(e * 0.14, 2.68, 0.08), at(e * 0.12, 2.42, 0.3), 0.045, 0.04); }
  const cap = at(0, 0, 0.27); turned(kit, cap.x, cap.z, [[0.19 * s, b + 2.33 * s], [0.17 * s, b + 2.44 * s], [0, b + 2.46 * s]], n); limb(at(-0.34, 0.95, 0.72), at(-0.32, 1.32, -0.62), 0.03, 0.05);
};

export const EAST_KINDS: Record<string, Builder> = { weatherHouse, wallFountain, roadChapel, quintaPalace, estateHouse, townSchool, walkingSoldier };
