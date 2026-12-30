// Where every plant stands (scripts/land.mjs): read, and picked for a frame. Plain arrays, for the tests too.

/** the squares they lie in the file by, m */
export const SQUARE = 160;
export type Plants = { count: number; /** m east and south of the forum, and over the sea */ x: Float32Array; y: Float32Array; h: Float32Array; kind: Uint8Array; size: Float32Array; turn: Float32Array; tone: Float32Array };
/** Plants of one kind and shape that stand in one square: they follow one another in the file. */
export type Run = { kind: number; first: number; count: number };
type Positions = Pick<Plants, 'x' | 'y' | 'h' | 'size'> & { stride?: number };

/** Two RGBA texels per plant. Picking reads the same buffer as the shader. */
export function plantTable(plants: Plants, row: number) {
  const rows = Math.ceil(plants.count / row), stride = 8;
  const texels = new Float32Array(row * rows * stride);
  for (let i = 0; i < plants.count; i++) {
    const j = i * stride, turn = plants.turn[i], tone = plants.tone[i];
    texels[j] = plants.x[i]; texels[j + 1] = plants.h[i]; texels[j + 2] = plants.y[i]; texels[j + 3] = plants.size[i];
    texels[j + 4] = turn; texels[j + 5] = tone;
    texels[j + 6] = 0.9 + 0.2 * (turn * 7.3 % 1); texels[j + 7] = tone * 5.7 % 1;
  }
  const positions = { x: texels, h: texels.subarray(1), y: texels.subarray(2), size: texels.subarray(3), stride };
  return { texels, rows, positions };
}

/** Relief can arrive after the table. Refit the visibility bounds using the
 * rounded heights actually drawn, visiting only real plants in the last row. */
export function refitRoots(squares: Square[], { x, h, y, size, stride = 1 }: Positions,
  level: (x: number, z: number) => number | null, tall: (kind: number) => number) {
  let highest = 0;
  for (const square of squares) {
    let low = Infinity, high = -Infinity, top = -Infinity;
    for (const run of square.runs) {
      const height = tall(run.kind);
      for (let i = run.first; i < run.first + run.count; i++) {
        const j = i * stride, root = level(x[j], y[j]);
        if (root != null) h[j] = root;
        low = Math.min(low, h[j]); high = Math.max(high, h[j]);
        top = Math.max(top, h[j] + height * size[j]);
      }
    }
    square.low = low; square.high = high; square.top = top; square.seen = 0;
    highest = Math.max(highest, top);
  }
  return highest;
}

export type Square = { x0: number; y0: number; x1: number; y1: number; low: number; high: number; /** no crown reaches higher, m over the sea */ top: number; /** so many pictures more it is drawn without asking whether it is hidden (PlantField) */ seen: number; runs: Run[] };

export function readPlants(data: Uint8Array): Plants {
  const head = new DataView(data.buffer, data.byteOffset, data.byteLength).getUint32(0, true), count = head & 0xffffff, per = head >>> 24 || 10;
  if (data.byteLength !== 4 + count * 10) throw new Error(`plants: ${data.byteLength} bytes for ${count}`);
  // Network responses are aligned. A byte slice from another container need not be.
  const aligned = data.byteOffset % 2 ? new Uint8Array(data) : data;
  const bytes = aligned.buffer, start = aligned.byteOffset + 4;
  // (a plain loop: `from` with a function takes ten times as long, and the page stands still for it)
  const plane = (a: ArrayLike<number>, of: (v: number) => number) => { const out = new Float32Array(count); for (let i = 0; i < count; i++) out[i] = of(a[i]); return out; };
  const x = new Int16Array(bytes, start, count), y = new Int16Array(bytes, start + count * 2, count), h = new Uint16Array(bytes, start + count * 4, count), small = (n: number) => new Uint8Array(bytes, start + count * (6 + n), count);
  return { count, x: plane(x, (v) => v / per), y: plane(y, (v) => v / per), h: plane(h, (v) => v / 50 - 50), kind: small(0).slice(), size: plane(small(1), (v) => v / 127), turn: plane(small(2), (v) => v / 255 * Math.PI * 2), tone: plane(small(3), (v) => v / 255) };
}

/** `tall`: how high a plant of a kind reaches at most, m, at its usual size */
export function squaresOf({ count, x, y, h, kind, size }: Plants, tall: (kind: number) => number = () => 0) {
  const squares: Square[] = []; let key = NaN, square: Square | undefined, run: Run | undefined;
  for (let i = 0; i < count; i++) {
    const at = Math.floor((y[i] + 4096) / SQUARE) * 64 + Math.floor((x[i] + 4096) / SQUARE);
    if (at !== key || !square) { key = at; run = undefined; squares.push(square = { x0: x[i], y0: y[i], x1: x[i], y1: y[i], low: h[i], high: h[i], top: h[i], seen: 0, runs: [] }); }
    square.x0 = Math.min(square.x0, x[i]); square.x1 = Math.max(square.x1, x[i]); square.y0 = Math.min(square.y0, y[i]); square.y1 = Math.max(square.y1, y[i]);
    square.low = Math.min(square.low, h[i]); square.high = Math.max(square.high, h[i]); square.top = Math.max(square.top, h[i] + tall(kind[i]) * size[i]);
    if (run && run.kind === kind[i]) run.count++; else square.runs.push(run = { kind: kind[i], first: i, count: 1 });
  }
  return squares;
}

/**
 * Where one level gives way to the next, m, for a plant 12 m tall: over these stretches both are drawn, each in its share of the pixels.
 * The full crown goes on well past the street one stands in: it gave way at 38 m, and tufts were seen to go and others to come right before the eye.
 */
const BORDERS = [[85, 115], [220, 280], [450, 550], [1200, 1450]] as const;
/** (undergrowth is much of all there is, and nobody looks at it so closely) */
export const bordersFor = (height: number) => { const k = (0.3 + 0.7 * height / 12) * (height < 3 ? 0.55 : 1); return BORDERS.map(([a, b]) => [a * k, b * k] as const); };
/** Undergrowth is not drawn at all from so far off, m. */
export const smallEnd = (height: number) => height < 3 ? [330 + height * 170, 420 + height * 200] as const : null;
/** [from, to, from, to]: where a level comes in and where it goes out. `sight`: all of it so many times as far (looks/level.ts) */
export function rangeOf(height: number, level: number, levels: number, sight = 1): [number, number, number, number] {
  const borders = bordersFor(height), end = smallEnd(height), into = level ? borders[level - 1] : [-2, -1], out = level < levels - 1 ? borders[level] : [1e6, 2e6];
  const [a, b] = end && end[1] < out[1] ? end : out;
  const far = (d: number) => d > 0 && d < 1e6 ? d * sight : d;
  return [far(into[0]), far(into[1]), far(a), far(b)];
}

/** What a view holds: its six planes one after another, `normal · place + constant` at least 0 on the inside. Places are as the plants': m east, up, south. */
export type Planes = Float64Array;
/** Whether a box is in a view: 0 no, 1 across its edge, 2 all of it. */
export function boxIn(p: Planes, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): 0 | 1 | 2 {
  let all: 1 | 2 = 2;
  for (let i = 0; i < 24; i += 4) {
    const a = p[i], b = p[i + 1], c = p[i + 2], d = p[i + 3];
    if (a * (a > 0 ? x1 : x0) + b * (b > 0 ? y1 : y0) + c * (c > 0 ? z1 : z0) + d < 0) return 0;
    if (a * (a > 0 ? x0 : x1) + b * (b > 0 ? y0 : y1) + c * (c > 0 ? z0 : z1) + d < 0) all = 1;
  }
  return all;
}

/** A growing list of plants to draw. */
export class Picked {
  list = new Uint32Array(256);
  count = 0;
  readonly range: readonly [number, number, number, number];
  /** `height`: of its kind, m, as modelled (for a view's edge: how far a plant reaches) */
  readonly height: number;
  constructor(range: readonly [number, number, number, number], height = 0) { this.range = range; this.height = height; }
  private room(n: number) { if (this.count + n > this.list.length) { const next = new Uint32Array(Math.max(this.count + n, this.list.length * 2)); next.set(this.list); this.list = next; } }
  /** Those of a run that are in range, and in the view, if one is given. */
  add(run: Run, { x, y, h, size, stride = 1 }: Positions, ex: number, ey: number, eh: number, nearest: number, furthest: number, view: Planes | null = null) {
    const from = this.range[0], to = this.range[3];
    if (furthest <= from || nearest >= to) return;
    this.room(run.count);
    const { list, height } = this, end = run.first + run.count, all = nearest > from && furthest < to;
    let n = this.count;
    if (all && !view) { for (let i = run.first; i < end; i++) list[n++] = i; this.count = n; return; }
    const a = Math.max(0, from) ** 2, b = to ** 2;
    for (let i = run.first; i < end; i++) {
      const j = i * stride, px = x[j], py = y[j], ph = h[j];
      if (!all) { const dx = px - ex, dy = py - ey, dh = ph - eh, d = dx * dx + dy * dy + dh * dh; if (d < a || d >= b) continue; }
      if (view) {
        // a ball round the whole plant
        const tall = height * size[j], up = ph + tall * 0.5, r = -0.5 - tall * 0.85;
        if (view[0] * px + view[1] * up + view[2] * py + view[3] < r || view[4] * px + view[5] * up + view[6] * py + view[7] < r
          || view[8] * px + view[9] * up + view[10] * py + view[11] < r || view[12] * px + view[13] * up + view[14] * py + view[15] < r
          || view[16] * px + view[17] * up + view[18] * py + view[19] < r || view[20] * px + view[21] * up + view[22] * py + view[23] < r) continue;
      }
      list[n++] = i;
    }
    this.count = n;
  }
}
/** How near and how far a square's plants can be, m. */
export function spanOf(s: Square, ex: number, ey: number, eh: number): [number, number] {
  const near = (a: number, b: number, e: number) => e < a ? a - e : e > b ? e - b : 0, far = (a: number, b: number, e: number) => Math.max(b - e, e - a);
  const nx = near(s.x0, s.x1, ex), ny = near(s.y0, s.y1, ey), nh = near(s.low, s.high, eh), fx = far(s.x0, s.x1, ex), fy = far(s.y0, s.y1, ey), fh = far(s.low, s.high, eh);
  return [Math.sqrt(nx * nx + ny * ny + nh * nh), Math.sqrt(fx * fx + fy * fy + fh * fh)];
}
