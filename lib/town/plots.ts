import { santaAnaCourt, santaAnaTrace } from './santaAnaTrace.ts';
import type { Detail } from '../../src/world3d/landmarks/parts.ts';
import type { P, Town as TownData } from './city.ts';
import type { Flow } from './flow.ts';
import { PALETTE } from './palette.ts';

// Shared by the viewer and the compiler. Opening a prepared map only needs the
// spatial index and the palette, not the catalogue of building generators.
/** a square's side by detail, m: each is four of the one before */
export const SIDE = [120, 240, 480] as const;

/** A square, and what is drawn in it: numbers of houses and then buildings, and of walls and then streets. */
export type Plot = { key: string; detail: Detail; i: number; j: number; items: number[]; lines: number[] };
/**
 * What is drawn in it, in one piece: its corners, each kept once; of each the way its face looks (−127 … 127) and its paint; and `index`, which three of them make
 * a triangle. The triangles lie part by part (PARTS), and in a part paint by paint: `runs` says which of them have which paint, [paint, the first, how many], and
 * `parts` where each part begins and ends, and its box, PART numbers a part. All those are told in places of the index. And the room it all takes up.
 */
export type Built = { at: Float32Array; out: Int8Array; trust: Uint8Array; index: Uint16Array | Uint32Array; runs: [number, number, number][]; parts: Float32Array; box: number[]; ball: number[]; flows?: Flow[] };
/**
 * A square is cut in so many parts a side. They follow one another along a line that never leaps (Hilbert's), so those in view mostly lie together:
 * one draw from the first of them to the last (Town.narrow) leaves out nearly as much as one to each would.
 */
export const PARTS = 4;
/** what is told of a part: the place in the index where it begins, where the next one does, and its box; an empty one has none */
export const PART = 8;
/** The paints by number: the palette's names, and before them one for a name it has not. */
export const PAINTS = ['?', ...Object.keys(PALETTE)];

export const keyOf = (d: number, i: number, j: number) => `${d}/${i}/${j}`;

/** How far from its line a wall or a way is drawn, m. A bridge goes on over the land until the land has come up to it (ways.ts, levelSpan). */
const ASIDE = 14, ONWARD = 300;
/** What Rua da Sofia carries of the tram beyond its own ends in 1960 (monuments/tram1960.ts): the branch to the shed, and the wires by the town hall. */
const TO_SHED_1960: readonly P[] = [[-650, -575], [-640.5, -568.1], [-603.7, -600.8]], HALL_1960: P = [-208.67, -281.43];
/** a line is walked in steps of so many metres to see which squares it goes through */
const PACE = 20;

/** Every square there is something in, by its key; its larger ones always come with it. */
export function plotsOf(town: TownData): Map<string, Plot> {
  const plots = new Map<string, Plot>();
  const add = (list: 'items' | 'lines', n: number, i: number, j: number) => {
    for (const detail of [0, 1, 2] as const) {
      const a = i >> detail, b = j >> detail, key = keyOf(detail, a, b);
      let plot = plots.get(key);
      if (!plot) plots.set(key, plot = { key, detail, i: a, j: b, items: [], lines: [] });
      if (plot[list].at(-1) === n) return; // (then its larger ones have it as well)
      plot[list].push(n);
    }
  };
  let n = 0;
  const at = (x: number, z: number) => add('items', n++, Math.floor(x / SIDE[0]), Math.floor(z / SIDE[0]));
  for (const { at: [x, z] } of town.houses) at(x, z);
  for (const it of town.monuments) { const a = it.turn * Math.PI / 180, back = it.size[1] / 2; at(it.at[0] - Math.sin(a) * back, it.at[1] + Math.cos(a) * back); }
  n = 0;
  const cells = (x0: number, z0: number, x1: number, z1: number, to: Map<string, [number, number]>) => {
    for (let i = Math.floor(x0 / SIDE[0]); i <= Math.floor(x1 / SIDE[0]); i++) for (let j = Math.floor(z0 / SIDE[0]); j <= Math.floor(z1 / SIDE[0]); j++) to.set(`${i}/${j}`, [i, j]);
  };
  const along = (line: readonly P[], by: number, whole: boolean) => {
    const to = new Map<string, [number, number]>();
    if (whole) cells(Math.min(...line.map((p) => p[0])) - by, Math.min(...line.map((p) => p[1])) - by, Math.max(...line.map((p) => p[0])) + by, Math.max(...line.map((p) => p[1])) + by, to);
    else for (let k = 0; k < line.length; k++) {
      const a = line[k], b = line[Math.min(k + 1, line.length - 1)], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / PACE)), more = by + PACE / 2;
      for (let s = 0; s <= m; s++) { const x = a[0] + (b[0] - a[0]) * s / m, z = a[1] + (b[1] - a[1]) * s / m; cells(x - more, z - more, x + more, z + more, to); }
    }
    for (const [i, j] of to.values()) add('lines', n, i, j);
    n++;
  };
  for (const wall of town.walls) along([...wall.line, ...(wall.closed ? [wall.line[0]] : []), ...wall.towers.map((t) => t.at), ...wall.gates.map((g) => g.at)], wall.thick + ASIDE, false);
  for (const way of town.streets) {
    // The convent enclosure is drawn with the avenue, but extends into the next square.
    const line = town.year === 1873 && way.id === 'alameda-do-jardim-botanico-1790'
      ? [...way.line, ...santaAnaTrace.slice(2), ...santaAnaCourt]
      // The tram of 1960 goes on past both ends of Rua da Sofia, which has its wires, and past Praça 8 de Maio.
      : town.year === 1960 && way.id === 'rua-da-sofia' ? [...TO_SHED_1960, ...way.line, HALL_1960]
      : town.year === 1960 && way.id === 'praca-8-de-maio' ? [...way.line, HALL_1960] : way.line;
    along(line, way.kind === 'bridge' ? ONWARD : way.width / 2 + ASIDE, way.kind === 'square' || way.kind === 'bridge');
  }
  return plots;
}
