import type { Builder } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drapedTop } from '../draped.ts';
import { surfaceOf } from '../laid.ts';
import { liftOf } from '../paving.ts';
import { REPUBLICA_LANES } from '../republicaLanes.ts';
import { pathOf } from '../walls.ts';
import { pavement } from './maioSquare.ts';
import { v3, type MeshKit } from './modernParts.ts';

// The roadway round the Praça da República as made anew with the Metrobus: a pale stone kerb between the red lane and the cars, north of the crossing by the Sereia park a narrow island of small stones, and
// before the houses in the south the broad pavement, so that one lane of 4 m is left. Panoramas of June 2026: Tvsg_6oSpCmlcFOuPxxhTw by no. 37 and 3u6uEJX3MY3ji2n317_Oaw by no. 28, good to 0.4 m near
// them and to 1 m further off. A guess: that the kerb goes on behind the plastic barriers between no. 37 and the park, where the works were not over. Ticket 1334,
// dossier: sites/coimbra-timeline/dossiers/era-details-2026.md.

export const LANE = REPUBLICA_LANES[1560648623], OUT = LANE.width / 2 + 0.02;
/** From where to where along the lane, by the nearest place to these two; how wide and how high. */
export const KERB = { from: [488.5, -12.3], to: [549, -42.2], wide: 0.3, high: 0.14 } as const;
export const ISLAND = { from: [549.2, -47.9], to: [549.6, -60.3], wide: 1.1, edge: 0.2 } as const;
/** The pavements in the south: the kerb from west to east, then the foot of the houses back. */
export const SOUTH: [P[], P[]][] = [
  [[[465.2, -2.6], [468, -4.6], [472, -6.4], [476, -7], [483, -6.4], [490, -5.7], [495, -5.3], [497.9, -4.6], [500.6, -3], [502.8, -0.4], [504.2, 3.2], [504.6, 7]], [[501.2, 7], [500.4, 4.8], [498.6, 3], [480.8, 1.6], [465.8, 0.7], [465.2, -0.3]]],
  [[[518.4, 7], [518.4, 4.5], [519.3, 1.6], [521.5, -1], [530, -1.8], [541.4, -2.3], [550, -1.8], [554, 0.2], [557, 3.8]], [[555.6, 5.9], [555.2, 6.2], [521.9, 4.3], [520.5, 5.7], [520.4, 7]]],
];
const UP = v3(0, 1, 0), ROAD = { id: 'praca-da-republica-faixa', kind: 'street' } as Parameters<typeof liftOf>[0];

/** (Its heights are those of the paving as drawn, see laid.ts; by itself or from afar, those reckoned from the land.) */
const republicaToday: Builder = (kit, it, ground, detail, year, laid) => {
  const [x0, z0] = it.at, c = [4, 8, 20][detail], town: Ground = (x, z) => ground(x - x0, z - z0), land = drapedTop(bedOf(town, liftOf(ROAD, detail), c), c), path = pathOf(LANE.line), lift = [0, 0.03, 0.15][detail];
  const drawn = laid && detail < 2 ? surfaceOf(laid, it.outline!, detail, year) : null, top = (x: number, z: number) => { const y = drawn?.(x, z); return y == null ? null : y - (it.floor ?? 0); }, road: Ground = (x, z) => top(x, z) ?? land(x, z);
  // (+ is away from the square, whichever way the path's own normal looks)
  const spot = path.spot(path.nearest([549.1, -46]).s), k = spot.nx > 0 ? 1 : -1;
  const strip = (from: readonly [number, number], to: readonly [number, number], rows: [number, number, string][], high: number) => {
    const s0 = path.nearest([...from]).s, s1 = path.nearest([...to]).s, n = Math.max(2, Math.ceil((s1 - s0) / [1.5, 6, 20][detail]));
    const at = (i: number, u: number, e: number) => { const p = path.spot(s0 + (s1 - s0) * i / n), x = p.x + p.nx * k * u, z = p.z + p.nz * k * u; return v3(x - x0, road(x, z) + e + (e > 0 ? lift : 0), z - z0); };
    const first = rows[0][0], last = rows[rows.length - 1][1];
    for (let i = 0; i < n; i++) {
      for (const [u, v, of] of rows) { kit.material = of as MeshKit['material']; kit.quad(at(i, u, high), at(i + 1, u, high), at(i + 1, v, high), at(i, v, high), UP); }
      kit.material = 'kerb'; for (const [u, o] of [[first, -1], [last, 1]]) kit.quad(at(i, u, -0.1), at(i + 1, u, -0.1), at(i + 1, u, high), at(i, u, high), at(i, last, 0).sub(at(i, first, 0)).setY(0).multiplyScalar(o));
    }
    for (const i of [0, n]) kit.quad(at(i, first, -0.1), at(i, last, -0.1), at(i, last, high), at(i, first, high), at(i, first, 0).sub(at(i ? n - 1 : 1, first, 0)).setY(0));
  };
  strip(KERB.from, KERB.to, [[OUT, OUT + KERB.wide, 'kerb']], KERB.high);
  strip(ISLAND.from, ISLAND.to, detail === 2 ? [[OUT, OUT + ISLAND.wide, 'kerb']] : [[OUT, OUT + ISLAND.edge, 'kerb'], [OUT + ISLAND.edge, OUT + ISLAND.wide - ISLAND.edge, 'setts'], [OUT + ISLAND.wide - ISLAND.edge, OUT + ISLAND.wide, 'kerb']], KERB.high);
  // (a little over the pavement of the street itself, which runs further back, and over that of the side streets)
  const own = (line: readonly P[]) => line.map(([x, z]): P => [x - x0, z - z0]), y: Ground = (x, z) => Math.max(land(x + x0, z + z0) + 0.03, (top(x + x0, z + z0) ?? -1e9) - [0.13, 0.16, 0.3][detail] + 0.045);
  for (const [kerb, back] of SOUTH) pavement(kit, own(kerb), own(back), y, 1, detail, x0, z0, 'marble');
};
export const REPUBLICA_TODAY_KINDS: Record<string, Builder> = { republicaToday };
