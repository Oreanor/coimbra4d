import type { House } from './city.ts';
import type { Look } from './houses.ts';

// The houses of Marechal Carmona (Norton de Matos) in 1960: scripts/town/carmona1960.mjs gives each the oblong of its row. Off the air photograph of about 1959: two storeys alike, smooth pale walls, one
// hipped roof over a pair or a row of four, no balconies, no lights in the roof. A guess: the white of the walls, the pitch, the heights of the storeys.
const PITCH = 0.42, FLOORS = [2.85, 2.75], OVER = 0.35;

export function carmona1960(h: House, look: Look): Look {
  if (!h.hood || !h.outline) return look;
  const [west, north, east, south] = h.hood, [x, z] = h.outline[0], eaves = h.floor + FLOORS[0] + FLOORS[1], holes = look.holes;
  // the eaves run round the row, not along the walls between its houses
  const edge = (x: number, z: number) => Math.min(Math.abs(x - west), Math.abs(x - east), Math.abs(z - north), Math.abs(z - south)) < 0.35;
  const free = h.outline.map((p, k, r) => { const q = r[(k + 1) % r.length]; return [k, 0, edge((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 0] as const; }).filter(([, , l]) => l > 0);
  return { ...look, floors: [...FLOORS], wall: 'white', low: undefined, base: undefined, band: 'white', roofCaps: false, chimneys: 0, dormer: false, boxDormers: undefined,
    roof: { form: 'hip', tile: 'tile', pitch: PITCH, over: OVER, planes: [[PITCH, 0, eaves + PITCH * (x - west)], [-PITCH, 0, eaves + PITCH * (east - x)], [0, PITCH, eaves + PITCH * (z - north)], [0, -PITCH, eaves + PITCH * (south - z)]] },
    openEaves: { outline: h.outline, free }, holes: (s, i, l) => holes(s, i, l).map((o) => o.pane === 'door' ? o : { ...o, half: Math.min(Math.max(o.half, 0.45), 0.6), y0: 0.95, y1: 2.15, pane: 'casement', grid: [2, 2], frame: undefined, colour: undefined, balcony: undefined }) };
}
