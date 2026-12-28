import type { Builder } from '../build.ts';
import { boxFaces, facade, turned, v3 } from './medievalKit.ts';
import { corbels, flight, hole, hood, pierced, string, under } from './medievalParts.ts';
import { DOOR, greatDoor } from './subRipasDoor.ts';
import { boards, curledWindow, wavyLabel } from './subRipasWindow.ts';
import { footOf, front, window, wing, within, type Part, type Row, type Skin } from './modernParts.ts';

/**
 * The palace of Sub-Ripas: two houses of João Vaz and his son on either side of a lane, and a room on an arch between them.
 *   KNOWN: the ground plan (the state's survey of about 1940, SIPA DES.00008137; it lies on today's map to about 1 m), the order of the
 *   openings to the lane and of the arch (photographs of 1872-1955), the arms of the Perestrelos over the court's gate since the 18th century,
 *   the tower's solid foot and its later top storey (Trindade 2006, p. 411).
 *   GUESSED: heights, to about a metre off those photographs; the sides that look to the slope and to the gardens; how it looked before 1547.
 * Drawn along the lane: u to the north, v to the east, both from the middle of the Lower House's front.
 */
const STONE: Skin = { wall: 'stoneOld', trim: 'stone', roof: 'tileOld' }, LIME: Skin = { wall: 'plaster', trim: 'stone', roof: 'tileOld' };
/**
 * Sashes of small panes, as all photographs show them, came in with the 18th century. Before that: shutters of boards, as in the other houses
 * of 1660 (houses.ts); no picture shows this house then. `win`: a window as the year closes it.
 */
const SASHES = 1750;
const openings = (year: number) => {
  const win = (y: number, h: number, w: number, more: Partial<Row> = {}) => window(y, h, w, year < SASHES ? { ...more, bars: undefined, back: 'timber' } : more);
  return { win, UP5: win(5.4, 1.5, 0.5, { bars: [4, 4] }), UP8: win(8.5, 1.5, 0.5, { bars: [4, 4] }), SLIT: window(1.8, 0.9, 0.3, year < SASHES ? { back: 'dark' } : {}) };
};

/** The Lower House on the town's wall: its middle is the old tower, solid at its foot. */
export const subRipasLower: Builder = (kit, it, ground, detail, year) => {
  const { win, UP5, UP8, SLIT } = openings(year);
  // the entry's box begins 0.6 m before the front and 0.4 m south of its middle
  const U = 0.4, V = -0.6, b = (u0: number, v0: number, u1: number, v1: number) => [u0 + U, v0 + V, u1 + U, v1 + V] as const;
  // what stands on the slope is turned with the wall, looking north-west over the lower town
  // (`within` goes from a complex to its part: here the other way round, from the middle of the part's front to the house)
  const NX = 0.894, NZ = -0.448, slope = (u: number, v: number): Part => ({ u: -(u + U) * NZ + (v + V) * NX, v: -(u + U) * NX - (v + V) * NZ, nx: -NX, nz: NZ, size: it.size });
  const few = { f: [SLIT, UP5], b: [SLIT, UP5], l: [], r: [SLIT, UP5] };
  // The footprint here is also the Contenda outline in data/walls.json. Trindade 2006,
  // p. 411, pl. II and photo 4: a solid foot, ashlar, then a thinner limewashed storey.
  within(kit, slope(8.2, -13.4), ground, (own, land) => {
    const box = [-4.8, -7.4, 4.8, 0] as const;
    const faces = boxFaces(own, ...box), foot = footOf(land, box);
    own.material = 'wallDressed';
    for (const { f, half } of faces) f.panel(-half, half, foot, 9.4, 0);
    const upper = [win(10.4, 1.5, 0.51, { rise: 0.34 })];
    wing(own, { box, foot: 9.4, eaves: 13.6, rise: 2.1, roof: 'hip', skin: LIME, step: 4.6, quoins: 0.5, cellar: false,
      faces: { f: upper, l: upper, r: upper, b: [] } }, land, detail);
    // Enclosed projection on the north face. Only its present form is visible.
    if (year >= 1850 && detail < 2) {
      const { f } = faces[0];
      own.material = 'stone';
      for (const u of [-0.66, 0, 0.66]) {
        f.block(u - 0.15, u + 0.15, 5.14, 5.78, 0, 0.5);
        f.block(u - 0.18, u + 0.18, 5.56, 5.98, 0, 0.89);
      }
      f.block(-1.04, 1.04, 5.98, 6.24, 0, 1.04);
      wing(own, { box: [-0.96, -0.04, 0.96, 0.98], foot: 6.24, eaves: 9.05, rise: 0.49, roof: 'hip',
        skin: LIME, hide: 'bf', cellar: false, over: 0.14 }, land, detail);
      own.material = 'plaster';
      pierced(facade(own, 0, 0.98, 0, 1), -0.96, 0.96, 6.24, 9.05, [[hole(0, 0.66, 7.08, 8.16, 0)]], detail,
        { depth: 0.2, trim: 'stone', w: 0.14, back: 'glass' });
    }
  });
  within(kit, slope(-0.25, -15.15), ground, (own, land) => wing(own, { box: [-6.2, -9.6, 4.5, 0], eaves: 8.4, rise: 2.3, roof: 'hip', skin: LIME, step: 4, faces: few }, land, detail));
  // a gallery with a terrace on it
  within(kit, slope(-5, -23.2), ground, (own, land) => wing(own, { box: [-4.8, -3.2, 4.8, 0], eaves: 3.6, rise: 0, roof: 'flat', parapet: 0.9, skin: LIME, step: 2.4, faces: { f: [win(0.5, 1.6, 0.6, { rise: 0.6 })], l: [], b: [win(0.5, 1.6, 0.6, { rise: 0.6 })], r: [SLIT] } }, land, detail));
  within(kit, slope(10.2, -7.2), ground, (own, land) => wing(own, { box: [-2.2, -5.4, 2.2, 0], eaves: 4.6, rise: 0, roof: 'flat', parapet: 0.9, skin: LIME, step: 2.2, faces: { f: [SLIT], l: [SLIT], b: [], r: [] } }, land, detail));
  // the house at its south end
  const south = b(-12.5, -9.8, -6.9, 0.5);
  wing(kit, { box: south, eaves: 10.8, rise: 1.9, roof: 'hip', skin: LIME, step: 2.8, quoins: 0.6, faces: { f: [{ y: 0.1, t: 2.3, w: 0.5, back: 'door', only: (i) => i === 0 }, { ...UP5, y: 5.6, t: 7.3 }], l: [UP5, UP8], b: [UP5, UP8], r: [] } }, ground, detail);
  // the front to the lane
  const main = b(-7, -9.6, 7.2, 0), eaves = 10.2, [face] = boxFaces(kit, ...main), f = face.f, half = face.half, m = (main[0] + main[2]) / 2, at = (u: number) => u + U - m, door = at(2.7), wide = [-4.4, 0.5, 4.9].map(at);
  wing(kit, { box: main, eaves, rise: 2.4, roof: 'hip', hide: 'f', skin: STONE, step: 4, faces: { b: [UP5, UP8], l: [], r: [UP8] } }, ground, detail);
  kit.material = 'stoneOld';
  pierced(f, -half, half, under(ground, [...main]), eaves, [[hole(at(-4.4), 0.9, 2.5, 3.4, 0), hole(at(0.2), 1.1, 2.5, 3.7, 0), hole(door, DOOR.half * 2, 0, DOOR.top, 0.15), hole(at(5.4), 0.5, 3.2, 3.8, 0)], wide.map((u) => hole(u, 1.1, 5.8, 7.9, 0.3))], detail, { trim: 'stone', w: 0.12, back: year < SASHES ? 'dark' : 'glass' });
  kit.material = 'door'; if (detail < 2) { f.fill({ u: door, half: DOOR.half - 0.02, y0: 0, spring: DOOR.top - 0.15, rise: 0.15 }, detail === 0 ? -0.38 : 0.06, 6); flight(f, door, 0.75, 0, ground, detail, { landing: 0.35 }); }
  greatDoor(f, door, detail, year);
  // iron bars in the square openings by the door
  if (detail === 0) { kit.material = 'iron'; for (const [u, w, y, h] of [[-4.4, 0.45, 2.5, 0.9], [0.2, 0.55, 2.5, 1.2], [5.4, 0.25, 3.2, 0.6]] as const) { const n = Math.round(w * 2 / 0.2), m = Math.round(h / 0.24); for (let i = 1; i < n; i++) f.panel(at(u) - w + i * w * 2 / n - 0.015, at(u) - w + i * w * 2 / n + 0.015, y, y + h, -0.3); for (let i = 1; i < m; i++) f.panel(at(u) - w, at(u) + w, y + i * h / m - 0.015, y + i * h / m + 0.015, -0.3); } }
  if (detail === 0) wide.forEach((u, i) => curledWindow(f, u, 5.8, 1.8, 0.55, { panes: year >= SASHES, ajar: i === 1, roses: i === 1, strips: i === 2 && year === 1934 }));
  corbels(f, -half, half, eaves - 0.25, detail, { d: 0.22 });
  // the round stair-turret in the corner by the arch, on its corbel
  if (detail < 2) { kit.material = 'stoneOld'; turned(kit, 6.3 + U, V, [[0.05, 4], [0.6, 4.9], [0.6, eaves - 0.1]], detail ? 6 : 12); }
};

/** The Upper House round its court, and its wing that goes over the lane on an arch. Dated on its walls 1542 and 1547. */
export const subRipasUpper: Builder = (kit, it, ground, detail, year) => {
  // its box looks to the lane from the Lower House's side: across it runs south, back it runs east
  const box = (u0: number, v0: number, u1: number, v1: number) => [2 - u1, -1.2 - v1, 2 - u0, -1.2 - v0] as const;
  const { win, UP5, UP8 } = openings(year), eaves = 11, over = 5, rows = { f: [UP5, UP8], b: [UP5, UP8], l: [UP5, UP8], r: [UP5, UP8] };
  wing(kit, { box: box(6.2, 15.5, 12.3, 20.4), eaves: eaves + 0.6, rise: 1.9, roof: 'hip', skin: STONE, faces: rows }, ground, detail);
  wing(kit, { box: box(-0.5, 15.7, 6.4, 19.7), eaves: 9.6, rise: 1.4, roof: 'hip', skin: LIME, faces: { f: [win(6.4, 1.4, 0.5)], b: [win(6.4, 1.4, 0.5)], l: [], r: [] } }, ground, detail);
  wing(kit, { box: box(-7.6, 6.4, -1.7, 16.2), eaves, rise: 1.9, roof: 'hip', skin: LIME, faces: rows }, ground, detail);
  // the wing over the lane: a barrel vault under two storeys
  const long = box(6.6, -1.2, 11.8, 15.7), z = (long[1] + long[3]) / 2, m = (long[3] - long[1]) / 2, foot = footOf(ground, [...long]);
  const lane = -1.2 - 1.4, low = Math.max(ground(long[0], lane), ground(long[2], lane)), spring = Math.max(1.8, Math.min(2.7, low + 2.3));
  for (const s of [1, -1]) {
    const a = facade(kit, s > 0 ? long[2] : long[0], z, s, 0), to = (v: number) => s * (z + 1.2 + v), way = { u: to(1.4), half: 1.9, y0: foot, spring, rise: 1.8 };
    kit.material = 'stoneOld';
    if (detail === 0) a.wall(-m, m, foot, over, [way], 12, s > 0 ? { depth: long[2] - long[0], reveal: 'stoneDark' } : {}); else { a.panel(-m, m, foot, over, 0); kit.material = 'dark'; a.fill(way, 0.05, detail === 1 ? 6 : 3); }
    if (detail < 2) { hood(a, hole(way.u, way.half * 2, low, spring + way.rise, way.rise), 0.35, 0.08, detail, 'stone'); if (s > 0) { const u = to(6); kit.material = 'stone'; a.block(u - 0.75, u + 0.75, 2.85, 4.4, 0, 0.06); kit.material = year < SASHES ? 'dark' : 'glass'; a.panel(u - 0.55, u + 0.55, 3, 4.2, 0.08); kit.material = 'iron'; if (detail === 0) for (let i = -2; i <= 2; i++) { a.panel(u + i * 0.2 - 0.02, u + i * 0.2 + 0.02, 3, 4.2, 0.12); a.panel(u - 0.55, u + 0.55, 3.6 + i * 0.24 - 0.02, 3.6 + i * 0.24 + 0.02, 0.12); } } }
    front(a, -m, m, over, eaves, [UP5, UP8], STONE, detail, { step: 3.3, cellar: false, land: ground });
    if (detail === 0) { const n = Math.max(1, Math.round(m * 2 / 3.3)); for (let i = 0; i < n; i++) { const c = -m + (i + 0.5) * m * 2 / n; wavyLabel(a, c, 6.9, 0.5); if (year < SASHES) for (const y of [5.4, 8.5]) boards(a, c, y, y + 1.5, 0.5, 0.06); } }
    if (detail < 2) for (const y of [over - 0.1, 7.95, eaves - 0.3]) string(a, -m, m, y, detail);
    // the little carved heads and scenes set in the walls, some sixty of them, in no clear order
    if (detail === 0) { kit.material = 'stone'; for (let i = 0; i < 14; i++) { const u = -m + 1 + ((i * 2.9) % (m * 2 - 2)), y = [5.25, 6.6, 8.25, 9.7][(i * 3) % 4], r = i % 3 ? 0.17 : 0.24, n = Math.max(1, Math.round(m * 2 / 3.3)), q = ((u + m) / (m * 2 / n)) % 1; if (Math.abs(q - 0.5) > 0.3) a.block(u - r, u + r, y - r, y + r, 0, 0.09); } }
  }
  kit.material = 'stoneOld';
  for (const s of [1, -1]) facade(kit, (long[0] + long[2]) / 2, s > 0 ? long[3] : long[1], 0, s).panel(-(long[2] - long[0]) / 2, (long[2] - long[0]) / 2, foot, eaves, 0);
  wing(kit, { box: [...long], eaves, rise: 1.8, roof: 'hip', hide: 'frbl', along: 'z', skin: STONE }, ground, detail);
  // the high wall of the court with its gate and pinnacles
  const [x0, , x1] = box(-1.7, 6, 6.6, 6), zw = -7.7, w = facade(kit, (x0 + x1) / 2, zw, 0, 1), h = (x1 - x0) / 2, u = 2 - 1.3 - (x0 + x1) / 2, sill = Math.max(0, ground(2 - 1.3, zw + 0.6)), top = 6.6, base = footOf(ground, [x0, zw - 0.5, x1, zw]), gate = { u, half: 0.85, y0: sill, spring: sill + 2.2, rise: 0.5 };
  kit.material = 'plaster'; if (detail === 0) w.wall(-h, h, base, top, [gate], 8, { depth: 0.5, reveal: 'stone' }); else w.panel(-h, h, base, top, 0);
  kit.material = 'door'; if (detail < 2) w.fill(gate, detail ? 0.05 : -0.3, 6);
  kit.material = 'plaster'; facade(kit, (x0 + x1) / 2, zw - 0.5, 0, -1).panel(-h, h, base, top, 0);
  kit.material = 'stone'; kit.quad(v3(x0, top, zw - 0.55), v3(x1, top, zw - 0.55), v3(x1, top, zw + 0.05), v3(x0, top, zw + 0.05), v3(0, 1, 0));
  if (detail > 1) return;
  hood(w, hole(u, 1.7, sill, gate.spring + gate.rise, gate.rise), 0.3, 0.1, detail, 'stone', true);
  kit.material = 'stone';
  for (let i = 0; i <= 4; i++) turned(kit, x0 + 0.4 + (x1 - x0 - 0.8) * i / 4, zw - 0.25, [[0.24, top], [0.24, top + 0.3], [0.1, top + 0.4], [0.2, top + 0.7], [0, top + 1.3]], 6);
  if (year >= 1750) { w.block(u - 0.5, u + 0.5, sill + 3, sill + 4.2, 0, 0.16); for (const s of [-1, 1]) { const p = w.at(u + s * 0.95, 0, 0.15); turned(kit, p.x, p.z, [[0.16, sill + 2.95], [0.13, sill + 3.5], [0.17, sill + 3.6], [0.1, sill + 3.8], [0, sill + 4]], 6); } }
};
