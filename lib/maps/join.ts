import { PART, type Built } from '../town/plots.ts';

/** What a file holds of a square: `with` are the figures kept in files of their own, [name, bytes]. */
export type Stored = Built & { with?: [string, number][] };

/** Several pieces of one square in one: every corner and every triangle as it is, part by part as `weave` lays
 * them (squares.ts). So a figure from a file of its own costs the page no mesh and no draw of its own. */
export function join(pieces: readonly Built[]): Built {
  const corners = pieces.reduce((sum, it) => sum + it.trust.length, 0), places = pieces.reduce((sum, it) => sum + it.index.length, 0);
  const at = new Float32Array(corners * 3), out = new Int8Array(corners * 4), trust = new Uint8Array(corners);
  const index = corners < 65535 ? new Uint16Array(places) : new Uint32Array(places);
  const parts = new Float32Array(pieces[0].parts.length), runs: Built['runs'] = [];
  const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  const first: number[] = [], run = pieces.map(() => 0);
  let n = 0;
  for (const it of pieces) {
    first.push(n);
    at.set(it.at, n * 3); out.set(it.out, n * 4); trust.set(it.trust, n);
    n += it.trust.length;
    if (it.index.length) for (let c = 0; c < 3; c++) {
      box[c] = Math.min(box[c], it.box[c]); box[c + 3] = Math.max(box[c + 3], it.box[c + 3]);
    }
  }
  let place = 0;
  for (let p = 0; p < parts.length; p += PART) {
    parts.set([place, place, Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], p);
    pieces.forEach((it, k) => {
      const from = it.parts[p], to = it.parts[p + 1], moved = place - from;
      for (let i = from; i < to; i++) index[place++] = it.index[i] + first[k];
      for (; run[k] < it.runs.length && it.runs[run[k]][1] < to; run[k]++) {
        const [paint, start, count] = it.runs[run[k]];
        runs.push([paint, start + moved, count]);
      }
      for (let c = 2; c < 5; c++) {
        parts[p + c] = Math.min(parts[p + c], it.parts[p + c]); parts[p + c + 3] = Math.max(parts[p + c + 3], it.parts[p + c + 3]);
      }
    });
    parts[p + 1] = place;
  }
  const x = (box[0] + box[3]) / 2, y = (box[1] + box[4]) / 2, z = (box[2] + box[5]) / 2;
  let r = 0;
  for (let k = 0; k < at.length; k += 3) r = Math.max(r, (at[k] - x) ** 2 + (at[k + 1] - y) ** 2 + (at[k + 2] - z) ** 2);
  const flows = pieces.flatMap(it => it.flows ?? []);
  return { at, out, trust, index, runs, parts, box, ball: [x, y, z, Math.sqrt(r)], ...(flows.length && { flows }) };
}
