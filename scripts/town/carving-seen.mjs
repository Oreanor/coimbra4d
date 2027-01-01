// Which triangles of a carving can be seen from outside. node carving-seen.mjs mesh.bin mask.bin cell az0,az1,step el0,el1,step
// mesh.bin: two uint32 counts, float32 places, uint32 corners. mask.bin: one byte a triangle. See via-latina.py.
import { readFileSync, writeFileSync } from 'node:fs';

const [, , file, out, cellText, azText, elText] = process.argv;
const raw = readFileSync(file), [nv, nf] = new Uint32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + 8));
const at = raw.byteOffset + 8, v = new Float32Array(raw.buffer.slice(at, at + nv * 12)), f = new Uint32Array(raw.buffer.slice(at + nv * 12, at + nv * 12 + nf * 12));
const seen = new Uint8Array(nf), cell = Number(cellText);
const range = (text) => { const [a, b, step] = text.split(',').map(Number), all = []; for (let q = a; q <= b + 1e-6; q += step) all.push(q * Math.PI / 180); return all; };
for (const el of range(elText)) for (const az of range(azText)) {
  const d = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], r = [Math.cos(az), 0, -Math.sin(az)];
  const u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
  const X = new Float32Array(nv), Y = new Float32Array(nv), Z = new Float32Array(nv);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < nv; i++) {
    const a = v[3 * i], b = v[3 * i + 1], c = v[3 * i + 2];
    X[i] = (a * r[0] + c * r[2]) / cell; Y[i] = (a * u[0] + b * u[1] + c * u[2]) / cell; Z[i] = a * d[0] + b * d[1] + c * d[2];
    x0 = Math.min(x0, X[i]); x1 = Math.max(x1, X[i]); y0 = Math.min(y0, Y[i]); y1 = Math.max(y1, Y[i]);
  }
  const w = Math.ceil(x1 - x0) + 2, h = Math.ceil(y1 - y0) + 2, deep = new Float32Array(w * h).fill(-1e9), id = new Int32Array(w * h).fill(-1);
  for (let t = 0; t < nf; t++) {
    const a = f[3 * t], b = f[3 * t + 1], c = f[3 * t + 2], ax = X[a] - x0, ay = Y[a] - y0, bx = X[b] - x0, by = Y[b] - y0, cx = X[c] - x0, cy = Y[c] - y0;
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area <= 1e-6) { if (area > -1e-6) continue; }
    const front = area > 0, lo = Math.max(0, Math.floor(Math.min(ay, by, cy))), hi = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy))), le = Math.max(0, Math.floor(Math.min(ax, bx, cx))), ri = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx)));
    for (let y = lo; y <= hi; y++) for (let x = le; x <= ri; x++) {
      const px = x + .5, py = y + .5, p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area, s = 1 - p - q;
      if (p < -.02 || q < -.02 || s < -.02) continue;
      const z = p * Z[a] + q * Z[b] + s * Z[c], k = y * w + x;
      if (z > deep[k]) { deep[k] = z; id[k] = front ? t : -1; }
    }
  }
  for (const t of id) if (t >= 0) seen[t] = 1;
}
writeFileSync(out, seen);
