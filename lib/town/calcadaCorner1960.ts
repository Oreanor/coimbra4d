import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { sheet } from './carmo505.ts';
import { dress } from './castro479.ts';
import { arc, band } from './evenBand.ts';
import { d, w } from './flores483.ts';

// The low white house at the eastern end of the Bairro Sousa Pinto (55-57), which looks on the open square by the Arcos do Jardim, as portugal-866 (after 1959), makers-382 and makers-392 (1969) have it: on
// the square three small windows under the eaves and, below, a double door, a little window and a door; on the Calçada two windows over two doorways under arches of stone. Today four large windows look on
// the square. Its plot breaks that wall in two (edges 2 and 3); the places along it are shares of the whole wall, 10.3 m, good to some 15 cm; those on the Calçada and all heights by rays from the camera
// (calcadaRow1960.ts), good to 10 cm. The wall is plain white without surrounds. Its roof is in calcadaRow1960.ts. Dossier: sites/coimbra-timeline/dossiers/year-1960/arcos-do-jardim.md.

export const CORNER = 1117372914;
/** Metres from the southern corner of the house along both walls: middle, half the breadth; foot and top over the sea; what it is. */
export const ROWS = [
  [[3.14, 0.58, 0, 86.5, 'door'], [5.89, 0.33, 85.9, 86.6, 'window'], [8.1, 0.4, 0, 86.45, 'door']],
  [[3.12, 0.33, 87.75, 88.6, 'window'], [5.89, 0.33, 87.75, 88.6, 'window'], [8.1, 0.33, 87.75, 88.6, 'window']],
] as const;
/** The same on the Calçada, from the house next to it; the doorways end in an arch. */
export const CALCADA = [[[1.3, 0.48, 86.3], [2.95, 0.49, 86.3]], [[0.88, 0.4, 87.53, 88.6], [2.68, 0.39, 87.53, 88.6]]] as const;
const EAVES = 88.9, UPPER = 87.1, STONE = 'stoneOld', small = { pane: 'sash', grid: [3, 4], frame: 'white' } as const;

export function calcadaCorner1960(h: House, look: Look): Look {
  if (h.seed !== CORNER || h.outline?.length !== 5) return look;
  const o = h.outline, y = h.floor, first = Math.hypot(o[3][0] - o[2][0], o[3][1] - o[2][1]), wall = (k: 2 | 3, i: 0 | 1): Hole[] => ROWS[i].filter(([u]) => k === 2 ? u < first : u > first).map(([at, half, foot, top, kind]) => { const u = k === 2 ? at : at - first;
    return kind === 'door' ? d(u, half, top - y, { colour: half > 0.5 ? 'timberWorn' : 'doorMaroon', blind: true }) : w(u, half, foot - y, top - y, small); });
  return { ...dress(h, look, { ...sheet(h, { floors: [UPPER - y, EAVES - UPPER], look: { wall: 'white', band: 'white', wide: 0.06, frame: 'white' },
    rows: { 0: [[], []], 1: [CALCADA[0].map(([u, half, top], i) => d(u, half, top - y, { rise: 0.24, colour: 'timberDark', ...(i ? {} : { glazed: true }) })), CALCADA[1].map(([u, half, y0, y1]) => w(u, half, y0 - y, y1 - y, small))], 2: [wall(2, 0), wall(2, 1)], 3: [wall(3, 0), wall(3, 1)], 4: [[], []] } }),
    draw: ({ kit, side: on, detail }) => {
      const f = on(1);
      if (detail < 2) for (const [u, half, top] of CALCADA[0]) {
        // (the arch is flat: 0.24 m over a doorway of 0.97; its stones are 0.16 m broad)
        const rise = 0.24, r = (half * half + rise * rise) / (2 * rise), a = Math.asin(half / r), c = top - r, n = detail ? 4 : 10, up = Math.PI / 2;
        kit.material = STONE; band(kit, f, arc(u, c, r, up + a, up - a, n), arc(u, c, r + 0.17, up + a, up - a, n), 0, 0.07);
        for (const s of [-1, 1]) f.block(u + s * (half + 0.08) - 0.08, u + s * (half + 0.08) + 0.08, y - 0.3, top - rise + 0.03, 0, 0.07);
      }
      // the dark gutter under the tiles
      kit.material = 'iron'; for (const k of [1, 2, 3]) { const g = on(k); g.block(-0.3, g.l + 0.3, EAVES - 0.27, EAVES - 0.17, 0.42, 0.54); }
    } }), corners: undefined, belts: undefined, lowStoreys: false };
}
