import type { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';

// The packs belong to one rendering grid. A file can contain neighbouring squares,
// but each square has its own dependency key in the compiler's local cache.
export const GRID = { low: 96, medium: 128, high: 192 } as const;
export type MapIndex = {
  grid: number;
  year: number;
  land: Record<string, string>;
  blocks: Record<string, string>;
  /** Total typed array bytes per block, before upload. */
  blockBytes?: Record<string, number>;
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
const ORIGINAL = 0x31424d43, MAGIC = 0x32424d43; // CMB1 / CMB2
const offset = 8;

// Preserve the index sequence, including the first corner of every triangle.
// The ordinary triangle codec may rotate a face. No mesh reordering or quantisation.
type Coding = 'sequence' | 'vertex' | 'rgba' | 'bytes' | 'repeat';

// Facades repeat individual coordinates much more often than whole vertices.
// One byte per component: distance to an equal word, or zero and a literal
// in the trailing stream. Compare bits so signed zero and NaN payloads survive.
function repeatedCoordinates(a: Float32Array) {
  const words = new Uint32Array(a.buffer, a.byteOffset, a.length);
  const previous = new Uint32Array(4096);
  const packed = new Uint8Array(a.byteLength);
  const view = new DataView(packed.buffer);
  let end = words.length;
  for (let i = 0; i < words.length; i++) {
    const word = words[i], slot = Math.imul(word ^ (word >>> 16), 0x9e3779b1) >>> 20;
    const last = previous[slot] - 1;
    previous[slot] = i + 1;
    if (last >= 0 && i - last <= 255 && words[last] === word) packed[i] = i - last;
    else {
      if (end + 4 >= packed.length) return null;
      view.setUint32(end, word, true);
      end += 4;
    }
  }
  return packed.subarray(0, end);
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
    if (encoder && name === 'index' && a.length >= 64 && (a instanceof Uint16Array || a instanceof Uint32Array)) {
      coding = 'sequence';
      packed = encoder.encodeIndexSequence(bytes, a.length, a.BYTES_PER_ELEMENT);
    } else if (encoder && name === 'positions' && a instanceof Float32Array && a.length >= 96 && a.length % 3 === 0) {
      coding = 'vertex';
      packed = encoder.encodeVertexBuffer(bytes, a.length / 3, 12);
    } else if (name === 'data' && a instanceof Uint8Array && a.length % 4 === 0) {
      coding = 'rgba';
    } else if (name === 'at' && a instanceof Float32Array && a.length >= 96) {
      const compact = repeatedCoordinates(a);
      coding = compact ? 'repeat' : 'bytes';
      packed = compact ?? bytes;
    } else if (raw || name === 'at' || name === 'out') {
      coding = 'bytes';
    }
    if (coding) {
      columns.push([packed, 0, coding]);
      size += packed.length;
      return { $column: raw ? 'buffer' : type, n: a.length, coding, length: packed.length };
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
  if (magic !== MAGIC && magic !== ORIGINAL) throw new Error('Unknown map format');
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
      else if (coding === 'vertex' && decoder && kind === 'Float32Array' && count % 3 === 0)
        decoder.decodeVertexBuffer(dest, count / 3, 12, source);
      else if (coding === 'rgba' && length === raw && length % 4 === 0) {
        const n = length / 4;
        for (let c = 0; c < 4; c++) for (let i = 0; i < n; i++) dest[4*i + c] = source[c*n + i];
      } else if (coding === 'repeat' && kind === 'Float32Array' && length >= count) {
        const words = new Uint32Array(a.buffer);
        let literal = p + count;
        for (let i = 0; i < count; i++) {
          const back = source[i];
          if (back > i) throw new Error('Invalid map coordinate reference');
          if (back) words[i] = words[i - back];
          else {
            if (literal + 4 > p + length) throw new Error('Missing map coordinate');
            words[i] = view.getUint32(literal, true);
            literal += 4;
          }
        }
        if (literal !== p + length) throw new Error('Extra map coordinates');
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
