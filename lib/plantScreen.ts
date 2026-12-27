import { mercatorX01, mercatorY01 } from '../src/world3d/map/camera.ts';
import { FORUM, NEAR_ZOOM } from './coimbra.ts';
import type { House } from './town/city.ts';
import { TILE, type Relief } from './town/relief.ts';
import { houseRing } from './town/solids.ts';

type P = readonly [number, number];

// What stands before the plants: houses and hills. A square of plants that lies wholly behind them is not sent to the card (PlantField.pick).
//
// Of the land and the houses there is kept, for each cell of 4 m, what all of it surely reaches up to: a look that goes through the
// cell lower than that ends there. From the eye's place outwards the highest such look is found for each direction, by how far one
// has gone; a square is hidden if in every direction it takes up the looks end before its nearest plant and over its highest. All that is
// left out (walls, buildings of their own, roofs over the eaves, cells a house fills in part) only makes less hidden, never more.

const CELL = 4, SIDE = 1024, HALF = CELL * SIDE / 2, NONE = -32768;
/** heights are kept in tenths of a metre */
const TENTHS = 10;
/** the houses are measured so finely, m: no lane between two of them is so narrow */
const FINE = 0.5, POINTS = CELL / FINE;
/** … and what is narrower than twice this is no gap: neighbours stand wall to wall */
const SEAM = 0.15;
/** a floor is at least so high, m (lib/town/houses.ts: `heights`) */
export const FLOOR = 2.45;

const DIRECTIONS = 512, TURN = Math.PI * 2 / DIRECTIONS;
/** the steps outwards, m: up to `WIDE` no direction is as wide as a cell; beyond it the land alone counts, whose own cells are larger */
const WIDE = 320, FURTHEST = 2400;
const STEPS = (() => { const out: number[] = []; for (let d = 3; d < FURTHEST; d += Math.max(CELL, d * 0.05)) out.push(d); return Float64Array.from(out); })();

/** What of the plants' squares is asked: the box of their feet, and how high the highest crown reaches over the sea. */
export type Stand = { x0: number; y0: number; x1: number; y1: number; top: number };

export class PlantScreen {
  /** by cells of 4 m, with the houses; and by the land's own */
  private readonly tops = new Int16Array(SIDE * SIDE).fill(NONE);
  private land = new Int16Array(0);
  private wide = 0;
  /** the land's cells to a metre, and where the forum lies among those that are kept */
  private readonly per: number;
  private at: [number, number] = [0, 0];
  /** for each direction and step the steepest look, up over so far, that ends by then; and for which place of the eye it was found */
  private readonly looks = new Float32Array(DIRECTIONS * STEPS.length);
  private readonly found = new Uint32Array(DIRECTIONS);
  /** … and the step from which on nothing is steeper that matters: over it no plant of the land shows */
  private readonly ends = new Uint16Array(DIRECTIONS);
  /** no plant reaches higher, m over the sea */
  private highest = 0;
  private place = 0;
  private x = NaN;
  private z = NaN;
  private h = NaN;
  /** the eye stands where it can be hidden from at all: not high over the land, nor in a house */
  private open = false;

  constructor(grid: number) { this.per = grid / TILE; }

  /** Laid out in steps, for it is a tenth of a second's work. */
  *lay({ grid, tiles }: Relief, houses: readonly House[]) {
    const n = 2 ** NEAR_ZOOM, { per } = this, middle = [mercatorX01(FORUM[0]) * n * grid, mercatorY01(FORUM[1]) * n * grid], from = middle.map((m) => Math.floor(m - HALF * per)), wide = this.wide = Math.ceil(HALF * 2 * per) + 2;
    this.at = [middle[0] - from[0], middle[1] - from[1]];
    const land = this.land = new Int16Array(wide * wide).fill(NONE);
    // the lowest corner of each of the land's cells: between them it is flat
    for (const { x, y, heights } of tiles) {
      for (let j = Math.max(0, from[1] - y * grid); j < grid && y * grid + j < from[1] + wide; j++) for (let i = Math.max(0, from[0] - x * grid); i < grid && x * grid + i < from[0] + wide; i++) {
        const k = j * (grid + 1) + i;
        land[(y * grid + j - from[1]) * wide + x * grid + i - from[0]] = Math.floor(Math.min(heights[k], heights[k + 1], heights[k + grid + 1], heights[k + grid + 2]) * TENTHS);
      }
      yield;
    }
    const { tops } = this, own = (cell: number, o: number) => Math.floor(o + (cell * CELL - HALF) * per), lefts = Int32Array.from({ length: SIDE + 1 }, (_, i) => own(i, this.at[0]));
    for (let j = 0; j < SIDE; j++) {
      const a = own(j, this.at[1]) * wide, b = own(j + 1, this.at[1]) * wide;
      for (let i = 0; i < SIDE; i++) { const p = lefts[i], q = lefts[i + 1]; tops[j * SIDE + i] = Math.min(land[a + p], land[a + q], land[b + p], land[b + q]); }
      if (j % 128 === 127) yield;
    }
    // the houses, a row of cells at a time: a cell counts only if every point of it lies in one of them, and goes by the lowest
    const rows: { rings: P[][]; top: number; first: number; last: number }[][] = Array.from({ length: SIDE }, () => []), cellAt = (v: number) => Math.min(SIDE - 1, Math.max(0, Math.floor((v + HALF) / CELL)));
    const addHouse = (ring: P[], holes: P[][], top: number) => {
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const it = { rings: [ring, ...holes], top: Math.floor(top * TENTHS), first: cellAt(x0), last: cellAt(x1) };
      for (let j = cellAt(z0); j <= cellAt(z1); j++) rows[j].push(it);
    };
    for (const house of houses) {
      if (house.lidar?.parts) for (const part of house.lidar.parts) addHouse(part.ring, [], part.eaves);
      else addHouse(houseRing(house), house.courts?.rings ?? [], house.lidar?.eaves ?? house.floor + house.floors * FLOOR);
    }
    yield;
    // (what a line of points holds counts only with the number of that line in it: so nothing is wiped)
    const line = new Int32Array(SIDE * POINTS + 1), least = new Int32Array(SIDE), cuts = new Float64Array(64);
    let base = 0, done = 0;
    for (let j = 0; j < SIDE; j++) {
      const row = rows[j];
      if (!row.length) continue;
      for (const { first, last } of row) least.fill(32767, first, last + 1);
      for (let r = 0; r <= POINTS; r++) {
        const z = j * CELL - HALF + r * FINE;
        base += 65536;
        for (const { rings, top } of row) {
          let n = 0;
          for (const ring of rings) for (let a = 0, b = ring.length - 1; a < ring.length; b = a++) {
            const [xa, za] = ring[a], [xb, zb] = ring[b];
            if ((za > z) === (zb > z) || n === cuts.length) continue;
            const x = xa + (xb - xa) * (z - za) / (zb - za);
            let c = n++;
            for (; c && cuts[c - 1] > x; c--) cuts[c] = cuts[c - 1];
            cuts[c] = x;
          }
          for (let c = 1; c < n; c += 2) for (let k = Math.max(0, Math.ceil((cuts[c - 1] - SEAM + HALF) / FINE)), to = Math.min(line.length - 1, Math.floor((cuts[c] + SEAM + HALF) / FINE)); k <= to; k++) if (line[k] < base + top) line[k] = base + top;
        }
        for (const { first, last } of row) for (let i = first; i <= last; i++) for (let k = i * POINTS, to = k + POINTS; k <= to && least[i] > NONE; k++) least[i] = Math.min(least[i], line[k] < base + NONE ? NONE : line[k] - base);
      }
      for (const { first, last } of row) for (let i = first; i <= last; i++) if (least[i] > tops[j * SIDE + i]) tops[j * SIDE + i] = least[i];
      if ((done += row.length) > 400) { done = 0; yield; }
    }
  }

  /** What stands there surely reaches so high, m over the sea; far below it where nothing is known. */
  topAt(x: number, z: number) {
    const i = Math.floor((x + HALF) / CELL), j = Math.floor((z + HALF) / CELL);
    return i < 0 || j < 0 || i >= SIDE || j >= SIDE ? NONE / TENTHS : this.tops[j * SIDE + i] / TENTHS;
  }

  /** From here on it is asked for this place of the eye, m east and south of the forum and over the sea; no plant of the land reaches higher than `highest`. */
  from(x: number, z: number, h: number, highest: number) {
    if (x === this.x && z === this.z && h === this.h) return;
    this.x = x; this.z = z; this.h = h; this.highest = highest;
    this.place++;
    const top = this.topAt(x, z);
    this.open = h > top && h < top + 200;
  }

  /** The looks in one direction. */
  private look(direction: number) {
    this.found[direction] = this.place;
    const { x, z, h, tops, land, wide, per, looks, at } = this, a = direction * TURN, dx = Math.cos(a), dz = Math.sin(a), start = direction * STEPS.length, over = Math.max(0, this.highest - h);
    let best = -Infinity, k = 0;
    for (; k < STEPS.length; k++) {
      const d = STEPS[k];
      if (d > WIDE) break;
      const i = Math.floor((x + dx * d + HALF) / CELL), j = Math.floor((z + dz * d + HALF) / CELL);
      if (i >= 0 && j >= 0 && i < SIDE && j < SIDE) { const up = (tops[j * SIDE + i] / TENTHS - h) / d; if (up > best) best = up; }
      looks[start + k] = best;
      if (best * d > over) { this.ends[direction] = k; return; }
    }
    for (; k < STEPS.length; k++) {
      const d = STEPS[k], i = Math.floor((x + dx * d) * per + at[0]), j = Math.floor((z + dz * d) * per + at[1]);
      if (i >= 0 && j >= 0 && i < wide && j < wide) { const up = (land[j * wide + i] / TENTHS - h) / d; if (up > best) best = up; }
      looks[start + k] = best;
      if (best * d > over) break;
    }
    this.ends[direction] = Math.min(k, STEPS.length - 1);
  }

  /** Whether nothing of these plants can be seen, wherever one looks: crowns reach `out` m past the box of their feet. */
  hides({ x0, y0, x1, y1, top }: Stand, out: number) {
    if (!this.open) return false;
    const { x, z, h } = this, w = x0 - out - x, e = x1 + out - x, n = y0 - out - z, s = y1 + out - z;
    const nx = w > 0 ? w : e < 0 ? e : 0, nz = n > 0 ? n : s < 0 ? s : 0, near = Math.sqrt(nx * nx + nz * nz);
    if (near < 24) return false;
    let k = STEPS.length - 1;
    // (the last step before the nearest of them)
    if (near <= STEPS[k]) { let low = 0; while (low < k) { const m = (low + k + 1) >> 1; if (STEPS[m] <= near - CELL) low = m; else k = m - 1; } }
    const over = top - h, up = over > 0 ? over / near : over / Math.sqrt(Math.max(w * w, e * e) + Math.max(n * n, s * s));
    // the directions they take up, from the middle one to either side
    const cx = (w + e) / 2, cz = (n + s) / 2;
    // This direction is always in the rounded interval below.
    const middle = Math.atan2(cz, cx), { looks, found, ends, place } = this;
    const center = Math.round(middle / TURN) & (DIRECTIONS - 1);
    if (found[center] === place && looks[center * STEPS.length + Math.min(k, ends[center])] < up) return false;
    let least = 0, most = 0;
    for (let c = 0; c < 4; c++) { const px = c & 1 ? e : w, pz = c & 2 ? s : n, a = Math.atan2(cx * pz - cz * px, cx * px + cz * pz); if (a < least) least = a; if (a > most) most = a; }
    for (let d = Math.floor((middle + least) / TURN), to = Math.ceil((middle + most) / TURN); d <= to; d++) {
      const direction = d & (DIRECTIONS - 1);
      if (found[direction] !== place) this.look(direction);
      if (looks[direction * STEPS.length + Math.min(k, ends[direction])] < up) return false;
    }
    return true;
  }
}
