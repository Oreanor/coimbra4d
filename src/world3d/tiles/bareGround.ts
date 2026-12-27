// The height data of most of the world were taken from above, by satellite, and hold the roofs of the houses, smeared
// over the streets between them: flat Umeda in Osaka stood on hills of 20 to 70 m, and every bridge and ramp was built
// over those. Where high houses stand together the ground is let down to the open places round about, never by more
// than the houses are high. A real hill stays: a place with no high house by it cannot be a roof, so what stands out
// there is the hill, and it holds up the ground round it. Tried against the true ground (Japan's and France's surveys,
// scripts/bare-ground.mjs) before the numbers below were settled.
//
// Not touched: countries whose data are of the bare ground already, the ground set by hand (tiles/levelGround), and that
// round the landmarks, which were seated on the data as they are.

import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import { landmarkReach, LANDMARKS, toLandmarkFrame, type Landmark } from '../landmarks/registry.ts';
import { TRUE_GROUND, TRUE_TOWNS, type Corner } from '../landmarks/trueGround.ts';
import { DEM_SIZE } from './dem.ts';
import { edgeAt, sheetAt } from './levelGround.ts';

export type ReliefTile = { dx: number; dy: number; buffer: ArrayBuffer; dem?: Float32Array | null };

/** Houses from this height (m) up show in the relief; the first metres over it count double, up to the whole height. */
const LOW = 20;
/** The data smear a roof this far (m) round the house; … */
const SMEAR = 35;
/** … and a place this far from any high house is open ground. */
const OPEN = 30;
/** The false hills are narrower than twice this (m). */
const WIDTH = 150;
/** A real hill holds up the ground round it, less and less: to a third at so many metres. The last metre is let go,
 *  so that a hill of 60 m is not felt beyond HOLD_END. */
const HOLD = 180, HOLD_REST = 1, HOLD_END = HOLD * 4.1;
/** High houses are a quarter when they take up twice this share of the ground within so many metres: one church on a hill is none. */
const CROWD = 0.08, CROWD_REACH = 100;
/** The ground round a landmark keeps its height this far (m) from the model, and goes over to the other in as much again. */
const LANDMARK_ROOM = 120;

/** The data's own list of sources (the header x-amz-meta-x-imagery-sources of the terrarium tiles, not open to a page):
 *  laser surveys of the bare ground in the United States and the south of Canada, England, Norway, Austria, New Zealand. */
export function surveyedBare(lng: number, lat: number) {
  const inside = (w: number, s: number, e: number, n: number) => lng > w && lng < e && lat > s && lat < n;
  // (the border with Mexico runs down to the mouth of the Rio Grande)
  const border = lng < -106.5 ? 31.3 : lng < -97 ? 31.7 - (lng + 106.5) * 0.61 : 24.4;
  return inside(-125, border, -66, 49.6) || inside(-160.6, 18.8, -154.7, 22.4)
    || inside(-5.8, 49.8, 1.8, 55.8)
    || inside(4.4, 57.9, 11.4, 64) || inside(8, 64, 31, 71.3)
    || inside(9.6, 46.6, 13, 47.6) || inside(13, 46.6, 17.1, 48.9)
    || inside(166, -47.5, 179, -34);
}

/** The highest (or the lowest) value within `reach` cells each way (a number for each row), in a W x H field. */
function extreme(field: Float32Array, W: number, H: number, reach: Int32Array, lowest: boolean) {
  const line = (from: Float32Array, n: number, m: number, along: number, across: number, down: boolean) => {
    const out = new Float32Array(from.length), queue = new Int32Array(n);
    for (let j = 0; j < m; j++) {
      const o = j * across;
      let head = 0, tail = 0, next = 0;
      for (let i = 0; i < n; i++) {
        const r = reach[down ? i : j];
        for (; next < n && next <= i + r; next++) {
          const v = from[o + next * along];
          while (tail > head && (lowest ? from[o + queue[tail - 1] * along] >= v : from[o + queue[tail - 1] * along] <= v)) tail--;
          queue[tail++] = next;
        }
        while (queue[head] < i - r) head++;
        out[o + i * along] = from[o + queue[head] * along];
      }
    }
    return out;
  };
  return line(line(field, W, H, 1, W, false), H, W, W, 1, true);
}

/** The heights let fall on all sides of themselves, in place: there and back over the rows. */
function spread(field: Float32Array, W: number, H: number, pixel: (row: number) => number) {
  for (const way of [1, -1]) for (let n = 0; n < H; n++) {
    const y = way > 0 ? n : H - 1 - n, straight = Math.exp(-pixel(y) / HOLD), slant = Math.exp(-pixel(y) * Math.SQRT2 / HOLD), back = n ? -way * W : 0;
    for (let m = 0; m < W; m++) {
      const x = way > 0 ? m : W - 1 - m, i = y * W + x;
      let v = field[i];
      if (m) v = Math.max(v, field[i - way] * straight);
      if (back) {
        v = Math.max(v, field[i + back] * straight);
        if (x) v = Math.max(v, field[i + back - 1] * slant);
        if (x < W - 1) v = Math.max(v, field[i + back + 1] * slant);
      }
      field[i] = v;
    }
  }
  for (let i = 0; i < field.length; i++) field[i] = Math.max(0, field[i] - HOLD_REST);
  return field;
}

/**
 * The relief of a tile and the eight round it without the roofs, or null where there is nothing to take out: the new
 * heights in the order of `tiles`, whose own arrays are left as they are (other jobs read them). What a pixel gets
 * depends on what lies within 1.4 km, so two neighbours, each with its own eight, agree on their common edge.
 * `everywhere`: in the countries of bare data too, to see what the rule does to real hills.
 */
export function bareGround(tiles: readonly ReliefTile[], z: number, tx: number, ty: number, everywhere = false): (Float32Array | null)[] | null {
  const S = DEM_SIZE, size = 2 ** z;
  const lngAt = (x: number) => (tx + x) / size * 360 - 180;
  const latAt = (y: number) => Math.atan(Math.sinh(Math.PI * (1 - 2 * (ty + y) / size))) * 180 / Math.PI;
  if (!everywhere && surveyedBare(lngAt(0.5), latAt(0.5))) return null;
  /** a pixel's size (m) by its own row, not by the tile asked for: all who work out a row then round its distances alike */
  const pixelAt = (row: number) => 40075016.686 / Math.cosh(Math.PI * (1 - 2 * (ty - 1 + (row + 0.5) / S) / size)) / size / S;

  // The high houses, as boxes in pixels of the 3 x 3 tiles.
  const boxes: [x0: number, y0: number, x1: number, y1: number, height: number][] = [];
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const { dx, dy, buffer, dem } of tiles) {
    const layer = dem && buffer.byteLength ? new VectorTile(new PbfReader(new Uint8Array(buffer))).layers.building : null;
    if (!layer) continue;
    const k = S / layer.extent, ox = (dx + 1) * S, oy = (dy + 1) * S;
    for (let i = 0; i < layer.length; i++) {
      const feature = layer.feature(i), height = Number(feature.properties.render_height ?? 0);
      if (!(height > LOW)) continue;
      for (const ring of feature.loadGeometry()) {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const p of ring) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
        const box = [Math.max(0, Math.floor(ox + x0 * k)), Math.max(0, Math.floor(oy + y0 * k)), Math.min(3 * S - 1, Math.floor(ox + x1 * k)), Math.min(3 * S - 1, Math.floor(oy + y1 * k))] as const;
        if (box[2] < box[0] || box[3] < box[1]) continue;
        boxes.push([...box, Math.min(height, (height - LOW) * 2)]);
        left = Math.min(left, box[0]); top = Math.min(top, box[1]); right = Math.max(right, box[2]); bottom = Math.max(bottom, box[3]);
      }
    }
  }
  if (!boxes.length) return null;

  // Only the part of the field the houses can have a say in.
  const pad = Math.ceil((SMEAR + 4 * WIDTH + HOLD_END + OPEN) / Math.min(pixelAt(0), pixelAt(3 * S - 1))) + 5;
  left = Math.max(0, left - pad); top = Math.max(0, top - pad);
  right = Math.min(3 * S, right + pad + 1); bottom = Math.min(3 * S, bottom + pad + 1);
  const cells = (m: number) => Int32Array.from({ length: bottom - top }, (_, y) => Math.round(m / pixelAt(top + y)));
  const W = right - left, H = bottom - top, relief = new Float32Array(W * H), houses = new Float32Array(W * H);
  /** each tile's rows inside the field: `each(row in the tile, first column, columns, place in the field)` */
  const rows = ({ dx, dy }: ReliefTile, each: (from: number, to: number, count: number) => void) => {
    const ox = (dx + 1) * S, oy = (dy + 1) * S, x0 = Math.max(left, ox), x1 = Math.min(right, ox + S);
    if (x1 > x0) for (let y = Math.max(top, oy); y < Math.min(bottom, oy + S); y++) each((y - oy) * S + x0 - ox, (y - top) * W + x0 - left, x1 - x0);
  };
  for (const tile of tiles) if (tile.dem) rows(tile, (from, to, count) => relief.set(tile.dem!.subarray(from, from + count), to));
  for (const [x0, y0, x1, y1, height] of boxes) for (let y = y0 - top; y <= y1 - top; y++) for (let x = x0 - left; x <= x1 - left; x++) {
    const i = y * W + x;
    if (houses[i] < height) houses[i] = height;
  }

  /** the most that can be a roof */
  const roof = extreme(houses, W, H, cells(SMEAR), false);
  let crowds = false;
  const reaches = cells(CROWD_REACH), sums = new Int32Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) for (let x = 0, run = 0; x < W; x++) {
    if (houses[y * W + x] > 0) run++;
    sums[(y + 1) * (W + 1) + x + 1] = sums[y * (W + 1) + x + 1] + run;
  }
  for (let y = 0; y < H; y++) for (let x = 0, reach = reaches[y]; x < W; x++) {
    const i = y * W + x;
    if (!roof[i]) continue;
    const x0 = Math.max(0, x - reach), x1 = Math.min(W, x + reach + 1), y0 = Math.max(0, y - reach) * (W + 1), y1 = Math.min(H, y + reach + 1) * (W + 1);
    const share = (sums[y1 + x1] - sums[y0 + x1] - sums[y1 + x0] + sums[y0 + x0]) / ((x1 - x0) * (y1 - y0) / (W + 1));
    roof[i] *= Math.max(0, Math.min(1, share / CROWD - 1));
    if (roof[i]) crowds = true;
  }
  if (!crowds) return null;

  /** the relief without what is narrower than the window: a slope stays a slope, … */
  const opened = (m: number) => extreme(extreme(relief, W, H, cells(m), true), W, H, cells(m), false), level = opened(WIDTH);
  // … and a round hill keeps its top: twice the window takes four times as much off an even curve as the window did,
  // and nothing more off a heap of roofs on level ground
  const wide = opened(2 * WIDTH);
  for (let i = 0; i < level.length; i++) level[i] = Math.min(relief[i], level[i] + (level[i] - wide[i]) / 3);
  /** how far the hills in open ground stand out, and hold up what lies round them */
  const high = extreme(houses, W, H, cells(OPEN), false), hills = new Float32Array(W * H);
  for (let i = 0; i < hills.length; i++) if (!high[i]) hills[i] = relief[i] - level[i];
  const hold = spread(hills, W, H, (y) => pixelAt(top + y));

  const kept = roomOf(lngAt, latAt);
  let changed = false;
  const out = tiles.map((tile) => {
    if (!tile.dem) return null;
    const dem = tile.dem.slice();
    rows(tile, (from, to, count) => {
      for (let i = 0; i < count; i++) {
        const j = to + i, h = relief[j];
        if (!roof[j] || h <= level[j] + hold[j]) continue;
        const drop = h - Math.max(level[j] + hold[j], h - roof[j]);
        dem[from + i] = h - drop * kept(left + j % W, top + Math.floor(j / W));
        changed = true;
      }
    });
    return dem;
  });
  return changed ? out : null;
}

/** 0 by a landmark and on ground set by hand, 1 away from all: over pixels of the 3 x 3 tiles. */
function roomOf(lngAt: (x: number) => number, latAt: (y: number) => number) {
  const w = lngAt(-1), e = lngAt(2), n = latAt(-1), s = latAt(2), middle: [number, number] = [(w + e) / 2, (n + s) / 2];
  type Frame = Pick<Landmark, 'anchor' | 'heading'>;
  const near: { frame: Frame; reach: number; rings: readonly (readonly Corner[])[]; blend: number; most: number }[] = [];
  const add = (frame: Frame, reach: number, rings: readonly (readonly Corner[])[] = [], blend = 0) => {
    const most = Math.max(reach, ...rings.flat().map(([x, z]) => Math.hypot(x, z) + blend)) + LANDMARK_ROOM;
    const half = Math.hypot(...toLandmarkFrame({ anchor: middle, heading: 0 }, w, n));
    if (Math.hypot(...toLandmarkFrame(frame, ...middle)) < most + half) near.push({ frame, reach, rings, blend, most });
  };
  for (const { anchor, ground } of TRUE_TOWNS) add({ anchor, heading: 0 }, -Infinity, ground.rings, ground.blend);
  for (const landmark of LANDMARKS) add(landmark, landmarkReach(landmark) + LANDMARK_ROOM, TRUE_GROUND[landmark.id]?.rings, TRUE_GROUND[landmark.id]?.blend);
  return (px: number, py: number) => {
    const lng = lngAt((px + 0.5) / DEM_SIZE - 1), lat = latAt((py + 0.5) / DEM_SIZE - 1);
    let away = LANDMARK_ROOM;
    for (const { frame, reach, rings, blend, most } of near) {
      const [x, z] = toLandmarkFrame(frame, lng, lat), middle = Math.hypot(x, z);
      if (middle >= most) continue;
      away = Math.min(away, middle - reach);
      for (const ring of rings) if (away > 0) away = sheetAt(ring, x, z) !== null ? 0 : Math.min(away, edgeAt(ring, x, z).distance - blend);
      if (away <= 0) return 0;
    }
    const t = away / LANDMARK_ROOM;
    return t * t * (3 - 2 * t);
  };
}
