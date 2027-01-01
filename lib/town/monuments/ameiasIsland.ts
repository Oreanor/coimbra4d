import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drapedTop } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { pathOf } from '../walls.ts';
import { pavement } from './maioSquare.ts';
import { v3, type MeshKit } from './modernParts.ts';
import { lawn } from './portagemGarden.ts';
import { TRAIN } from './tram1960.ts';

// The island of the tram stop before the station, between the tram and the railway, after the avenue was made anew with the bridge of 1954: a wedge of grass with a paved strip along the tram,
// a roof on five thin posts, three clipped bushes, two young trees (data/greens.json) and a white marker post at its blunt end. Outline: the town plan of 1960 (Gonçalves 2010, fig. 32), its side
// towards the railway a metre farther out, as on the card. All that stands on it: postcard delcampe-301117329, whose camera was worked out from the houses, good to 1-2 m there; the heights
// good to 10 %. About 1964 paved islands took its place (delcampe-874482121). Dossier: sites/coimbra-timeline/dossiers/year-1960/stops.md. In the town's metres, the entry's frame is turned to its axes.

/** A pale strip flush with the asphalt along the rail on the river's side: from the middle of the track, m; it comes out of the rail 3 m before the island and is 1.3 m broad 5 m on. On the card it goes on
 * behind the parked cars; that it goes as far as the kerb of the car park, which lies in the same line, is a guess. Width and beginning against the rails on the card, good to 0.3 m. */
export const STRIP = { in: 1.02, wide: 1.3, grow: 5, from: [-529.9, 74.2] as P, to: [-487.3, 114.7] as P };
/** Clockwise on the map, from its corner by the railway. */
export const ISLAND: P[] = [[-526.8, 72], [-526.5, 70.9], [-524.6, 68.6], [-521.2, 66.7], [-520, 66.5], [-504.2, 89.3], [-503.5, 90.8], [-504.3, 91.1]];
export const GRASS: P[] = [[-526.4, 71.8], [-526, 71], [-524.3, 69.1], [-521.9, 67.9], [-509, 86.5], [-508.9, 87.1], [-509.6, 86.9]];
/** Along the side of the tram from its blunt end, and from that side in: unit vectors. */
const ALONG: P = [0.57, 0.8217], IN: P = [-0.8217, 0.57], spotOf = (u: number, w: number): P => [-520 + ALONG[0] * u + IN[0] * w, 66.5 + ALONG[1] * u + IN[1] * w];
/** The roof, 10.5 m long, higher towards the tram: its first post, their step, how far in they stand; the edge over the grass and the one over the strip. */
export const ROOF = { first: 9.25, step: 2.1, posts: 5, in: 2.05, ends: [1.3, 0.8], edge: [2.45, 0.2], low: 2.1, high: 2.4 } as const;
export const SHELTER_POSTS: P[] = Array.from({ length: ROOF.posts }, (_, i) => spotOf(ROOF.first + ROOF.step * i, ROOF.in));
/** The bushes: in tiers at the two ends, like an egg before the roof. */
export const BUSHES: { at: P; tall: number; tiers: number }[] = [{ at: spotOf(2.6, 4.3), tall: 1.55, tiers: 3 }, { at: spotOf(11.3, 3.1), tall: 1.15, tiers: 1 }, { at: spotOf(19.3, 2.75), tall: 1.45, tiers: 3 }];
export const MARKER: P = spotOf(0.6, 2.9);

const SQUARE = { id: 'avenida-emidio-navarro-oeste-1954', kind: 'square', width: 0, line: [], from: 1954, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

function roof(kit: MeshKit, own: (p: P) => P, y: Ground, detail: Detail) {
  const [a, b] = [ROOF.first - ROOF.ends[0], ROOF.first + ROOF.step * (ROOF.posts - 1) + ROOF.ends[1]], [low, high] = ROOF.edge, mid = own(spotOf((a + b) / 2, ROOF.in)), floor = y(...mid), T = 0.09;
  const over = (w: number) => floor + ROOF.high + (ROOF.low - ROOF.high) * (w - high) / (low - high), v = (u: number, w: number, e = 0) => { const [x, z] = own(spotOf(u, w)); return v3(x, over(w) + e, z); };
  const out = (k: P, s: number) => v3(k[0] * s, 0, k[1] * s);
  kit.material = 'lead'; kit.quad(v(a, high, T), v(b, high, T), v(b, low, T), v(a, low, T), UP);
  kit.material = 'ironWhite'; kit.quad(v(a, high), v(b, high), v(b, low), v(a, low), DOWN);
  for (const [w, s] of [[low, 1], [high, -1]] as const) kit.quad(v(a, w), v(b, w), v(b, w, T), v(a, w, T), out(IN, s));
  for (const [u, s] of [[a, -1], [b, 1]] as const) kit.quad(v(u, low), v(u, high), v(u, high, T), v(u, low, T), out(ALONG, s));
  if (detail === 2) return;
  kit.material = 'iron';
  for (let i = 0; i < ROOF.posts; i++) {
    const u = ROOF.first + ROOF.step * i, [x, z] = own(spotOf(u, ROOF.in)), top = over(ROOF.in);
    kit.beam(v3(x, y(x, z) - 0.1, z), v3(x, top, z), 0.07, 0.07, v3(IN[0], 0, IN[1]));
    // what carries the sheet: a rib under it on every post
    if (!detail) kit.beam(v(u, low - 0.08, -0.03), v(u, high + 0.08, -0.03), 0.05, 0.06, UP);
  }
}

function bush(kit: MeshKit, [x, z]: P, y: number, tall: number, tiers: number, detail: Detail) {
  const n = detail ? 6 : 10, r = tall * (tiers > 1 ? 0.27 : 0.3); kit.material = 'leaf';
  if (tiers === 1 || detail) { turned(kit, x, z, [[0.02, y], [r, y + tall * 0.3], [r * 0.92, y + tall * 0.6], [r * 0.5, y + tall * 0.9], [0, y + tall]], n); return; }
  for (let i = 0; i < tiers; i++) {
    const a = y + tall * (0.1 + 0.3 * i), h = tall * 0.3, k = r * (1 - i * 0.24);
    turned(kit, x, z, [[k * 0.35, a], [k, a + h * 0.35], [k * 0.9, a + h * 0.65], [k * 0.3, a + h * 1.02]], n);
  }
  turned(kit, x, z, [[r * 0.14, y], [r * 0.14, y + tall * 0.2]], 5);
}

const ameiasIsland: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, floor = it.floor ?? 21.3, own = ([x, z]: P): P => [x - x0, z - z0], town: Ground = (x, z) => ground(x - x0, z - z0) + floor, c = [4, 8, 20][detail];
  const bed = drapedTop(bedOf(town, liftOf(SQUARE, detail), c), c), y: Ground = (x, z) => bed(x + x0, z + z0) - floor, top: Ground = (x, z) => y(x, z) + [0.13, 0.16, 0.3][detail];
  pavement(kit, ISLAND.map(own), [], y, 1, detail, x0, z0); lawn(kit, GRASS.map(own), (x, z) => top(x, z) - 0.06, detail, x0, z0);
  roof(kit, own, top, detail);
  if (detail === 2) return;
  const way = pathOf(TRAIN), [s0, s1] = [STRIP.from, STRIP.to].map((p) => way.nearest(p).s), step = detail ? 6 : 1.5, n = Math.ceil((s1 - s0) / step), up = 0.012 * (detail + 1);
  const on = (i: number, out: boolean) => { const s = s0 + (s1 - s0) * i / n, p = way.spot(s), u = STRIP.in + (out ? STRIP.wide * Math.min(1, (s - s0) / STRIP.grow) : 0), [x, z] = own([p.x + p.nx * u, p.z + p.nz * u]); return v3(x, y(x, z) + up, z); };
  kit.material = 'concrete'; for (let i = 0; i < n; i++) kit.quad(on(i, false), on(i + 1, false), on(i + 1, true), on(i, true), UP);
  for (const { at, tall, tiers } of BUSHES) { const p = own(at); bush(kit, p, top(...p), tall, tiers, detail); }
  // the marker: a white post that narrows upwards, on a dark foot
  const [x, z] = own(MARKER), h = top(x, z), side = Math.atan2(ALONG[1], ALONG[0]) + Math.PI / 4;
  kit.material = 'stoneDark'; turned(kit, x, z, [[0.2, h - 0.1], [0.2, h + 0.12]], 4, side);
  kit.material = 'white'; turned(kit, x, z, [[0.18, h + 0.12], [0.09, h + 1.6]], 4, side);
};
export const AMEIAS_ISLAND_KINDS: Record<string, Builder> = { ameiasIsland };
