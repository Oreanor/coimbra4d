import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { Facade } from '../../src/world3d/landmarks/parts.ts';
import { box, side } from './canoFronts.ts';
import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { openGround } from './voltaFronts.ts';

// Rua Carlos Alberto Pinto de Abreu, the two tiled blocks 550 and 546 of one design, 2026 (ticket 516): every opening seen from the street.
// Three points of Street View, June 2026, gave the depths: the middle of the front stands a metre out, the glazed bays .8 m farther.
// Storeys and colours are in scripts/town/voltaCalcadas.mjs, the plan and the roofs in pintoAbreu.mjs. Sizes +-0.2 m.
type Hole = ReturnType<Look['holes']>[number];
/** From and to along the wall from its left corner, sill and head over the sea at 550. */
type Cut = readonly [kind: 'w' | 'n' | 'l' | 'd' | 's', a: number, b: number, y0: number, y1: number];
const BASE: Record<number, readonly [no: 546 | 550, up: number]> = { 1471534793: [550, 0], 1259061788: [546, 1.5] };
const STOREYS = [[33.28, 34.5, 37.5, 40.4], [33.28, 36.05, 39, 42]] as const;
const rows = (a: number, b: number, kind: Cut[0], ...ys: readonly (readonly [number, number])[]): Cut[] => ys.map(([y0, y1]) => [kind, a, b, y0, y1]);
const LOW = [33.34, 33.95] as const;
/** By the edge of the outline. Edge 0 is cut by the party wall at 4.08 m: its two stretches are measured each from its own corner. */
const NORTH: Record<number, readonly Cut[]> = {
  10: [...rows(1.15, 2.05, 'w', [41.4, 42.46], [38.5, 39.52], [35.57, 36.62], LOW), ...rows(3.15, 5.35, 'l', [40.45, 42.95], [37.55, 40.05], [34.6, 37.1]), ...rows(6.85, 7.5, 'w', [41.4, 42.46], [38.5, 39.52], [35.57, 36.62], LOW)],
  11: [], 0: rows(2.67, 3.62, 'n', [42, 42.68], [38.98, 39.65], [35.96, 36.65], LOW),
  9: rows(5.35, 5.9, 'n', [42.3, 43.3], [39.1, 40.1], [35.9, 36.9], LOW),
};
const SOUTH: Record<number, readonly Cut[]> = {
  0: [...rows(.45, 1.4, 'n', [43.5, 44.2], [40.46, 41.15], [37.47, 38.14], LOW), ['d', 2.75, 4.1, 33.3, 35.25]], 1: [],
  2: [...rows(.61, 1.56, 'w', [43.03, 44.1], [40.05, 41.1], [37.06, 38.1]), ...rows(2.75, 5.1, 'l', [42.05, 44.55], [39.05, 41.55], [36.1, 38.6]), ...rows(6.2, 7.2, 'w', [43.03, 44.12], [40.04, 41.13], [37.08, 38.13]),
    ['s', .15, 2.35, 33.65, 35.1], ['s', 2.85, 5.05, 33.65, 35.1], ['d', 5.65, 8.05, 33.3, 35.1]],
  3: rows(7.15, 7.75, 'n', [42.3, 43.2], [39.6, 40.5], [36.75, 37.6], [33.9, 34.8]),
};
const PANE: Record<Cut[0], Hole['pane']> = { w: 'casement', n: 'plain', l: 'loggia', d: 'door', s: 'plain' };

/** A glazed bay from the ground or from the first floor to the eaves: white breasts, bands of glass between posts. `at` in the frame of the wall. */
function bay(f: Facade, a: number, b: number, foot: number, top: number, out: number, glass: readonly (readonly [number, number])[], detail: number) {
  const { kit } = f; let from = foot;
  for (const [y0, y1] of glass) { kit.material = 'limeFaint'; box(f, a, b, from, y0, 0, out); kit.material = 'glass'; box(f, a + .05, b - .05, y0, y1, 0, out - .07); from = y1; }
  kit.material = 'limeFaint'; box(f, a, b, from, top, 0, out);
  if (detail > 1) return;
  kit.material = 'white';
  for (const [y0, y1] of glass) {
    for (const u of [a, (a + b) / 2 - .03, b - .07]) f.block(u, u + .07, y0, y1, out - .08, out);
    for (const y of [y0, y0 + (y1 - y0) * .72, y1 - .06]) f.block(a, b, y, y + .05, out - .07, out + .01);
    for (const u of [a, b - .07]) f.block(u, u + .07, y0, y1, 0, .07);
  }
}
/** A balcony with a closed white front before its recess. */
function breast(f: Facade, a: number, b: number, top: number) {
  f.kit.material = 'limeFaint'; box(f, a, b, top - 1.5, top - 1.3, 0, .9); box(f, a, b, top - 1.3, top, .8, .9);
  for (const u of [a, b - .1]) box(f, u, u + .1, top - 1.3, top, 0, .8);
}

const pair = (h: House) => h.front?.from === 2026 && h.outline?.length === 12 && h.front.profile?.parts ? BASE[h.seed] : undefined;

export function pintoPairFront(h: House, look: Look): Look {
  if (!pair(h)) return look;
  const ring = h.outline!;
  const first = Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]);
  return { ...openGround(h, look, ring.map((_, i) => i)), paintSides: true,
    holes(s, i, l) {
      const edge = s.edge ?? (s.first ? 0 : -1); if (edge < 0) return [];
      const south = edge === 0 ? Math.abs(l - 4.08) > Math.abs(l - first + 4.08) : edge < 8, cuts = (south ? SOUTH : NORTH)[edge];
      if (!cuts) return look.holes(s, i, l);
      const levels = STOREYS[south ? 1 : 0], from = i ? levels[i] : h.floor - pair(h)![1], to = levels[i + 1] ?? 99;
      return cuts.filter(([, , , y0, y1]) => (y0 + y1) / 2 >= from && (y0 + y1) / 2 < to).map(([kind, a, b, y0, y1]): Hole => ({
        u: (a + b) / 2 - l / 2, half: (b - a) / 2, y0: Math.max(.02, y0 - from), y1: Math.min(y1, to - .12) - from, pane: PANE[kind],
        ...(kind === 'd' && { colour: edge ? 'white' : 'timberDark' }), ...((kind === 'w' || kind === 'n') && y0 > LOW[0] && { sill: true }) })).sort((p, q) => p.u - q.u);
    },
  };
}

/** What stands out of the street front of both blocks: bays, balconies, the plaster that turns the corners, the white ground storey. */
export function pintoPairBays(kit: MeshKit, h: House, detail: number) {
  const own = pair(h); if (!own) return;
  const [no, up] = own, ring = h.outline!, wall = (i: number) => side(kit, [ring[i], ring[(i + 1) % 12]] as [P, P]);
  const Y = (v: number) => v + up, north = wall(10), middle = wall(0), south = wall(2), foot = h.foot;
  bay(middle.f, -.95 - middle.l / 2, 1.45 - middle.l / 2, foot, Y(43.6), .85, [[33.4, 34.1], [35.85, 37.1], [38.8, 40.1], [41.8, 43.15]].map(([a, b]) => [Y(a), Y(b)]), detail);
  bay(middle.f, 6.8 - middle.l / 2, 9.1 - middle.l / 2, Y(35.9), Y(45.35), .85, [[37.32, 38.6], [40.32, 41.68], [43.4, 44.8]].map(([a, b]) => [Y(a), Y(b)]), detail);
  for (const top of [41.43, 38.57, 35.58]) breast(north.f, 2.4 - north.l / 2, 5.5 - north.l / 2, Y(top));
  for (const top of [43.07, 40.02, 37.04]) breast(south.f, 2.15 - south.l / 2, 5.45 - south.l / 2, Y(top));
  // the lowest balcony of the north is closed with glass
  bay(north.f, 2.45 - north.l / 2, 5.45 - north.l / 2, foot, Y(34.1), .8, [[Y(33.3), Y(34.05)]], detail);
  // the gables over the eaves are plastered like the end walls, with one light in the attic
  for (const [edge, k, light] of [[9, 0, 5.35], [3, 1, 7.15]] as const) {
    const { f, l } = wall(edge), { planes, ring: own } = h.front!.profile!.parts![k], [p, q] = [ring[edge], ring[edge + 1]];
    const roof = (u: number) => Math.min(...planes!.map(([a, b, c]) => c + a * (p[0] + (q[0] - p[0]) * u / l - own[0][0]) + b * (p[1] + (q[1] - p[1]) * u / l - own[0][1])));
    const from = h.front!.profile!.parts![k].eaves - .02, n = 24;
    kit.material = h.front!.sides?.[edge]?.wall ?? 'white';
    for (let i = 0; i < n; i++) { const [u, v] = [l * i / n, l * (i + 1) / n], [a, b] = [Math.max(from, roof(u) - .03), Math.max(from, roof(v) - .03)]; if (a + b > 2 * from + .01) kit.quad(f.at(u - l / 2, from, .02), f.at(v - l / 2, from, .02), f.at(v - l / 2, b, .02), f.at(u - l / 2, a, .02), f.out); }
    const sill = Math.min(roof(light), roof(light + .55)) - 1.1;
    if (sill > from) { kit.material = 'white'; f.block(light - .05 - l / 2, light + .6 - l / 2, sill - .05, sill + .8, .02, .05); kit.material = 'glass'; f.block(light - l / 2, light + .55 - l / 2, sill, sill + .75, .05, .06); }
  }
  // the plaster of the end walls turns the corners; a white ground storey under the tiles
  kit.material = h.front!.sides?.[9]?.wall ?? 'white'; north.f.block(-north.l / 2, .35 - north.l / 2, foot, Y(44.1), 0, .03); south.f.block(south.l / 2 - .6, south.l / 2, foot, Y(45.9), 0, .04);
  kit.material = no === 550 ? 'white' : 'limeSmoke';
  for (const [a, b] of [[-.05, .13], [2.37, 2.83], [5.07, 5.63], [8.07, 8.2]]) south.f.block(a - south.l / 2, b - south.l / 2, foot, Y(35.15), 0, .035);
  south.f.block(-south.l / 2, 8.2 - south.l / 2, Y(35.15), Y(35.8), 0, no === 550 ? .035 : .5);
  for (const [a, b] of [[.13, 2.37], [2.83, 5.07]]) south.f.block(a - south.l / 2, b - south.l / 2, foot, Y(33.62), 0, .035);
}
