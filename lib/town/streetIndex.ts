import type { P } from './city.ts';

export type Box = readonly [number, number, number, number];
export function boxOf(line: readonly P[], by: number): Box {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const [x, z] of line) {
    a = Math.min(a, x); b = Math.min(b, z);
    c = Math.max(c, x); d = Math.max(d, z);
  }
  return [a - by, b - by, c + by, d + by];
}
export const meet = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

const bin = (v: number) => Math.floor(v / 128);

/** Static bounds in town metres. An equal-distance tie belongs to the first
 * way in the snapshot, independently of the order of the bins crossed. */
export class StreetIndex<T extends { box: Box }> {
  private readonly bins = new Map<number, number[]>();
  private readonly entries: readonly T[];
  constructor(entries: readonly T[]) {
    this.entries = entries;
    for (let n = 0; n < entries.length; n++) {
      const [x0, z0, x1, z1] = entries[n].box;
      for (let i = bin(x0); i <= bin(x1); i++) for (let j = bin(z0); j <= bin(z1); j++) {
        const key = i * 65536 + j, group = this.bins.get(key);
        if (group) group.push(n); else this.bins.set(key, [n]);
      }
    }
  }
  query(box: Box) {
    const [x0, z0, x1, z1] = box, found = new Set<number>();
    for (let i = bin(x0); i <= bin(x1); i++) for (let j = bin(z0); j <= bin(z1); j++) {
      const group = this.bins.get(i * 65536 + j);
      if (group) for (const n of group) if (meet(this.entries[n].box, box)) found.add(n);
    }
    return [...found].sort((a,b) => a-b).map(n => this.entries[n]);
  }
}
