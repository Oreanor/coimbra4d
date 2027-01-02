import type { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import type { Lamp } from '../town/lampFixtures.ts';
import type { Plot } from '../town/plots.ts';

// The packs belong to one rendering grid. A file can contain neighbouring squares,
// but each square has its own dependency key in the compiler's local cache.
export const GRID = { low: 96, medium: 128, high: 192 } as const;
export type MapIndex = {
  grid: number;
  year: number;
  land: Record<string, string>;
  blocks: Record<string, string>;
  /** By block, the files of the figures that stand in it: several years have the same ones. */
  pieces?: Record<string, string[]>;
  /** Total typed array bytes per block, before upload. */
  blockBytes?: Record<string, number>;
  /** Prepared with the very same ground, collision tests and plot order as a live town. */
  layout?: { plots: Plot[]; lights: Lamp[] };
  relief: string;
  yards: string;
};

export function geometryBytes({ at, out, trust, index, parts }: { at: Float32Array; out: Int8Array; trust: Uint8Array; index: Uint16Array | Uint32Array; parts: Float32Array }) {
  return at.byteLength + out.byteLength + trust.byteLength + index.byteLength + parts.byteLength;
}

export function blockOf(key: string) {
  const [detail, i, j] = key.split('/').map(Number);
  return [detail, i >> detail, j >> detail].join('/');
}

// The header describes the ordinary structured data formerly sent by the workers.
// Keep float bits (including the infinite bounds of empty parts), separate the
// byte planes of consecutive differences so that gzip can find repeated patterns.
const kinds = { Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array };
type Kind = keyof typeof kinds;
type Column = InstanceType<(typeof kinds)[Kind]> | Uint8Array;
function bits(a: Column) {
  if (a.BYTES_PER_ELEMENT === 8) return new Uint32Array(a.buffer, a.byteOffset, 2 * a.length);
  if (a.BYTES_PER_ELEMENT === 4) return new Uint32Array(a.buffer, a.byteOffset, a.length);
  if (a.BYTES_PER_ELEMENT === 2) return new Uint16Array(a.buffer, a.byteOffset, a.length);
  return new Uint8Array(a.buffer, a.byteOffset, a.length);
}
const MAGIC = 0x33424d43; // CMB3
const offset = 8;

// sequence: the index as meshopt has it, every triangle from its own first corner.
// mark: an index whose corners are numbered as they are first met (weave, squares.ts).
// repeat: words found again a little before, by column. All of them give back every bit.
type Coding = 'sequence' | 'mark' | 'repeat' | 'rgba' | 'bytes';

/** Words by byte: all the lowest ones first. What is alike then lies together. */
function planes(words: ArrayLike<number>, into: Uint8Array, p: number) {
  const n = words.length;
  for (let k = 0; k < n; k++) {
    const word = words[k];
    into[p + k] = word; into[p + n + k] = word >>> 8; into[p + 2*n + k] = word >>> 16; into[p + 3*n + k] = word >>> 24;
  }
  return p + 4 * n;
}
const planed = (bytes: Uint8Array, p: number, n: number) =>
  bytes[p] | bytes[p + n] << 8 | bytes[p + 2*n] << 16 | bytes[p + 3*n] << 24;

// A facade has few heights and few places along it, so a coordinate is often one of the last 255 on its axis.
// A byte for each word: how far back an equal one is, or 0, and then the new words themselves, each as the
// difference from the new one before it. Compare bits so signed zero and NaN payloads survive.
const met = new Uint32Array(65536);
function repeats(words: Uint32Array, stride: number) {
  const n = words.length / stride, back = new Uint8Array(words.length), fresh: Uint32Array[] = [];
  for (let c = 0; c < stride; c++) {
    met.fill(0);
    const own = new Uint32Array(n);
    let count = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const word = words[i * stride + c], slot = Math.imul(word ^ (word >>> 16), 0x9e3779b1) >>> 16, before = met[slot] - 1;
      met[slot] = i + 1;
      if (before >= 0 && i - before <= 255 && words[before * stride + c] === word) back[c * n + i] = i - before;
      else { own[count++] = word - last; last = word; }
    }
    fresh.push(own.subarray(0, count));
  }
  const packed = new Uint8Array(back.length + 4 * fresh.reduce((sum, own) => sum + own.length, 0));
  packed.set(back);
  let p = back.length;
  for (const own of fresh) p = planes(own, packed, p);
  return packed;
}
function repeated(packed: Uint8Array, words: Uint32Array, stride: number) {
  const n = words.length / stride;
  let p = words.length;
  for (let c = 0; c < stride; c++) {
    const from = c * n;
    let count = 0, last = 0;
    for (let i = 0; i < n; i++) if (!packed[from + i]) count++;
    if (p + 4 * count > packed.length) throw new Error('Missing map coordinate');
    for (let i = 0, k = p; i < n; i++) {
      const back = packed[from + i];
      if (back > i) throw new Error('Invalid map coordinate reference');
      words[i * stride + c] = back ? words[(i - back) * stride + c] : last = last + planed(packed, k++, count) | 0;
    }
    p += 4 * count;
  }
  if (p !== packed.length) throw new Error('Extra map coordinates');
}

// A new corner is 0, one met before is how far under the highest so far. 255: the distance follows at the end.
function marks(index: Uint16Array | Uint32Array) {
  const near = new Uint8Array(index.length), far: number[] = [];
  let top = 0;
  for (let i = 0; i < index.length; i++) {
    const under = top - index[i];
    if (under >= 0 && under < 255) near[i] = under;
    else if (Math.abs(under) > 0x7fffffff) return null;
    else { near[i] = 255; far.push(under); }
    if (under <= 0) top = index[i] + 1;
  }
  // (what is numbered some other way is for meshopt)
  if (far.length * 8 > index.length) return null;
  const packed = new Uint8Array(near.length + 4 * far.length);
  packed.set(near);
  planes(far, packed, near.length);
  return packed;
}
function marked(packed: Uint8Array, index: Uint16Array | Uint32Array) {
  const n = index.length, count = (packed.length - n) / 4;
  let top = 0, k = 0;
  for (let i = 0; i < n; i++) {
    let under = packed[i];
    if (under === 255) {
      if (k >= count) throw new Error('Missing map corner');
      under = planed(packed, n + k++, count);
    }
    const corner = top - under;
    index[i] = corner;
    if (index[i] !== corner) throw new Error('Invalid map corner');
    if (under <= 0) top = corner + 1;
  }
  if (k !== count) throw new Error('Extra map corners');
}
export function encode(value: unknown, encoder?: typeof MeshoptEncoder) {
  const columns: [Column, number, Coding?][] = [];
  let size = 0;
  const header = new TextEncoder().encode(JSON.stringify(value, (name, v) => {
    if (typeof v === 'number' && !Number.isFinite(v)) return { $number: String(v) };
    const raw = v instanceof ArrayBuffer;
    if (!raw && !ArrayBuffer.isView(v)) {
      if (v instanceof Map || v instanceof Set || typeof v === 'function') throw new Error('Unsupported map property ' + name);
      return v;
    }
    const a = raw ? new Uint8Array(v) : v as Column;
    const type = a.constructor.name;
    if (!Object.hasOwn(kinds, type)) throw new Error('Unsupported array ' + type);
    const bytes = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
    let coding: Coding | undefined, packed: Uint8Array = bytes;
    let columnStride: number | undefined;
    if (name === 'index' && a.length >= 64 && (a instanceof Uint16Array || a instanceof Uint32Array)) {
      const near = marks(a);
      if (near || encoder) {
        coding = near ? 'mark' : 'sequence';
        packed = near ?? encoder!.encodeIndexSequence(bytes, a.length, a.BYTES_PER_ELEMENT);
      }
    } else if ((name === 'at' || name === 'positions') && a instanceof Float32Array && a.length >= 96 && a.length % 3 === 0) {
      coding = 'repeat'; columnStride = 3;
      packed = repeats(new Uint32Array(a.buffer, a.byteOffset, a.length), 3);
    } else if (name === 'out' && a instanceof Int8Array && a.length >= 96 && a.length % 4 === 0) {
      // A direction and its paint are one word. The bytes may start anywhere.
      coding = 'repeat'; columnStride = 1;
      packed = repeats(new Uint32Array(bytes.slice().buffer), 1);
    } else if (name === 'data' && a instanceof Uint8Array && a.length % 4 === 0) {
      coding = 'rgba';
    } else if (raw || name === 'at' || name === 'out') {
      coding = 'bytes';
    }
    if (coding) {
      columns.push([packed, 0, coding]);
      size += packed.length;
      return { $column: raw ? 'buffer' : type, n: a.length, coding, length: packed.length, ...(columnStride && { stride: columnStride }) };
    }
    const stride = ['positions', 'colors'].includes(name) ? 3 : 1;
    columns.push([a, stride]);
    size += a.byteLength;
    return { $column: raw ? 'buffer' : type, n: a.length, stride };
  }));
  const out = new Uint8Array(offset + header.length + size), view = new DataView(out.buffer);
  view.setUint32(0, MAGIC, true);
  view.setUint32(4, header.length, true);
  out.set(header, offset);
  let p = offset + header.length;
  for (const [a, stride, coding] of columns) {
    if (coding) {
      if (coding === 'rgba') {
        // Contiguous masks compress much better than interleaved yard texels.
        const n = a.length / 4;
        for (let c = 0; c < 4; c++) for (let i = 0; i < n; i++) out[p++] = a[4*i + c];
      } else { out.set(a, p); p += a.length; }
      continue;
    }
    const words = bits(a), n = words.length, width = words.BYTES_PER_ELEMENT;
    for (let k = 0; k < n; k++) {
      const d = words[k] - (k < stride ? 0 : words[k - stride]);
      out[p + k] = d;
      if (width > 1) out[p + n + k] = d >>> 8;
      if (width > 2) { out[p + 2*n + k] = d >>> 16; out[p + 3*n + k] = d >>> 24; }
    }
    p += a.byteLength;
  }
  return out;
}

export function decode<T>(bytes: Uint8Array, transfers?: ArrayBuffer[], decoder?: typeof MeshoptDecoder): T {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const magic = view.getUint32(0, true);
  if (magic !== MAGIC) throw new Error('Unknown map format');
  let p = offset + view.getUint32(4, true);
  const header = new TextDecoder().decode(bytes.subarray(offset, p));
  const result = JSON.parse(header, (_, v) => {
    if (!v || typeof v !== 'object') return v;
    if (Object.hasOwn(v, '$number')) return Number(v.$number);
    if (!Object.hasOwn(v, '$column')) return v;
    const { $column: type, n: count, stride, coding } = v;
    const kind: Kind = type === 'buffer' ? 'Uint8Array' : type;
    if (!Object.hasOwn(kinds, kind) || !Number.isSafeInteger(count) || count < 0) throw new Error('Invalid map column');
    const raw = count * kinds[kind].BYTES_PER_ELEMENT, length = coding ? v.length : raw;
    if (!Number.isSafeInteger(length) || length < 0 || p + length > bytes.length || raw > 128 * 1024 * 1024)
      throw new Error('Invalid map column size');
    const a = new kinds[kind](count);
    transfers?.push(a.buffer);
    if (coding) {
      const source = bytes.subarray(p, p + length), dest = new Uint8Array(a.buffer);
      if (coding === 'sequence' && decoder && (kind === 'Uint16Array' || kind === 'Uint32Array'))
        decoder.decodeIndexSequence(dest, count, a.BYTES_PER_ELEMENT, source);
      else if (coding === 'mark' && length >= count && (length - count) % 4 === 0 && (a instanceof Uint16Array || a instanceof Uint32Array))
        marked(source, a);
      else if (coding === 'repeat' && raw % 4 === 0 && (stride === 1 || stride === 3) && raw / 4 % stride === 0 && length >= raw / 4)
        repeated(source, new Uint32Array(a.buffer), stride);
      else if (coding === 'rgba' && length === raw && length % 4 === 0) {
        const n = length / 4;
        for (let c = 0; c < 4; c++) for (let i = 0; i < n; i++) dest[4*i + c] = source[c*n + i];
      } else if (coding === 'bytes' && length === raw) dest.set(source);
      else throw new Error('Unsupported map encoding');
      p += length;
      return type === 'buffer' ? a.buffer : a;
    }
    if (![1,3,4].includes(stride)) throw new Error('Invalid map stride');
    const words = bits(a), width = words.BYTES_PER_ELEMENT, n = words.length;
    for (let k = 0; k < n; k++) {
      let d = bytes[p + k];
      if (width > 1) d |= bytes[p + n + k] << 8;
      if (width > 2) d |= bytes[p + 2*n + k] << 16 | bytes[p + 3*n + k] << 24;
      words[k] = d + (k < stride ? 0 : words[k - stride]);
    }
    p += a.byteLength;
    return type === 'buffer' ? a.buffer : a;
  });
  if (p !== bytes.length) throw new Error('Invalid map length');
  return result;
}
