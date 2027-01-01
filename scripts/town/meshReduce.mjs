// Fewer triangles for a sculpted mesh: `node scripts/town/meshReduce.mjs in.bin out.bin target`. The files are little-endian: the numbers of points and faces (2 × uint32), the points (float32 × 3), the faces (uint32 × 3).
// Used by the sculptures written in Python, so that they need nothing but numpy.
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptSimplifier } from 'meshoptimizer';

const [from, to, target] = process.argv.slice(2), bytes = readFileSync(from), [n, m] = new Uint32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + 8));
const at = bytes.byteOffset + 8, points = new Float32Array(bytes.buffer.slice(at, at + n * 12)), faces = new Uint32Array(bytes.buffer.slice(at + n * 12, at + n * 12 + m * 12));
await MeshoptSimplifier.ready;
let [kept] = MeshoptSimplifier.simplify(faces, points, 3, +target * 3, 1);
// (a form of many pieces run into one another keeps its folds: for the far ones they are drawn together on a grid, wider and wider)
for (let grid = 12; kept.length > target * 3 && grid < 400; grid *= 1.3) {
  const first = new Map(), to = (i) => { const k = [0, 1, 2].map((c) => Math.round(points[i * 3 + c] / grid)).join(); if (!first.has(k)) first.set(k, i); return first.get(k); }, drawn = [];
  for (let i = 0; i < faces.length; i += 3) { const [a, b, c] = [to(faces[i]), to(faces[i + 1]), to(faces[i + 2])]; if (a !== b && b !== c && c !== a) drawn.push(a, b, c); }
  [kept] = MeshoptSimplifier.simplify(Uint32Array.from(drawn), points, 3, +target * 3, 1);
}
if (kept.length > target * 3) throw new Error(`${kept.length / 3} triangles are left of ${m}, not ${target}`);
const seen = new Map(), out = [], index = Uint32Array.from(kept, (i) => { if (!seen.has(i)) { seen.set(i, seen.size); out.push(points[i * 3], points[i * 3 + 1], points[i * 3 + 2]); } return seen.get(i); });
writeFileSync(to, Buffer.concat([Buffer.from(Uint32Array.of(seen.size, index.length / 3).buffer), Buffer.from(Float32Array.from(out).buffer), Buffer.from(index.buffer)]));
