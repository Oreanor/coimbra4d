// Walls that come out through their own roof: the head of the wall lies above the slope that starts on it, and from the yard one sees its back.
//
//   node --experimental-strip-types scripts/town/check-wall-heads.mjs [town.json.gz] [--part=1/3] [--seed=1,2] [--least=0.3]      least: square metres above the roof
//
// A parapet is not told: it has a face to the roof as well. The windows cut by a roof are looked for by review/check-rear-eaves.mjs.
import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../../lib/town/build.ts'; import { buildHouse } from '../../lib/town/houses.ts';
const args = process.argv.slice(2), option = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d, least = Number(option('least', 0.3)), [part, parts] = option('part', '1/1').split('/').map(Number);
const town = JSON.parse(gunzipSync(readFileSync(args.find((a) => !a.startsWith('--')) ?? 'public/today/town.json.gz'))), IN = -0.12, STEP = 0.25, rows = [];
/** Where a triangle in the frame of a wall (along, up, out) meets a plane at the distance `v`: a stretch along it with its two heights. */
const cut = (T, v) => { const c = []; for (let j = 0; j < 3; j++) { const q = T[j], w = T[(j + 1) % 3]; if ((q[2] - v) * (w[2] - v) < 0) { const f = (v - q[2]) / (w[2] - q[2]); c.push([q[0] + (w[0] - q[0]) * f, q[1] + (w[1] - q[1]) * f]); } } return c.length === 2 ? c : null; };
const top = (list, u) => { let y = -Infinity; for (const T of list) for (let j = 0; j < 3; j++) { const [s0, y0] = T[j], [s1, y1] = T[(j + 1) % 3]; if ((s0 - u) * (s1 - u) <= 0 && s0 !== s1) y = Math.max(y, y0 + (y1 - y0) * (u - s0) / (s1 - s0)); } return y; };
const over = (list, u) => { let y = -Infinity; for (const [p, q] of list) if (Math.abs(q[0] - p[0]) > 0.02 && u >= Math.min(p[0], q[0]) && u <= Math.max(p[0], q[0])) y = Math.max(y, p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0])); return y; };
/** The points alone: in the mesh they lie between the normals. */
const plain = (p) => { const out = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { out[3 * i] = p.getX(i); out[3 * i + 1] = p.getY(i); out[3 * i + 2] = p.getZ(i); } return out; };
/** Square metres of each wall above the roof, as the house is drawn at this distance. */
function above(h, detail) {
  const kit = new MeshKit(); buildHouse(kit, h, 2026, detail, () => h.floor);
  const parts = [...kit.finish()].map(([m, g]) => [/^(tile|slate|lead|zinc|gravel)/.test(m), plain(g.getAttribute('position'))]);
  const O = h.outline, turn = Math.sign(O.reduce((s, [x, z], i) => { const [a, b] = O[(i + 1) % O.length]; return s + x * b - a * z; }, 0)), at = []; let sum = 0, worst = 0;
  for (let e = 0; e < O.length; e++) {
    const a = O[e], b = O[(e + 1) % O.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue;
    const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, roof = [], head = [], inner = [];
    const x0 = Math.min(a[0], b[0]) - 0.7, x1 = Math.max(a[0], b[0]) + 0.7, z0 = Math.min(a[1], b[1]) - 0.7, z1 = Math.max(a[1], b[1]) + 0.7;
    for (const [isRoof, p] of parts) for (let i = 0; i < p.length; i += 9) {
      if (Math.min(p[i], p[i + 3], p[i + 6]) > x1 || Math.max(p[i], p[i + 3], p[i + 6]) < x0 || Math.min(p[i + 2], p[i + 5], p[i + 8]) > z1 || Math.max(p[i + 2], p[i + 5], p[i + 8]) < z0) continue;
      const v = [0, 3, 6].map((j) => turn * ((p[i + j] - a[0]) * uz - (p[i + j + 2] - a[1]) * ux)); if (Math.min(...v) > 0.04 || Math.max(...v) < -0.6) continue;
      const T = [0, 3, 6].map((j, k) => [(p[i + j] - a[0]) * ux + (p[i + j + 2] - a[1]) * uz, p[i + j + 1], v[k]]);
      if (v.every((d) => Math.abs(d) < 0.04)) { if (!isRoof) head.push(T); continue; }
      const c = cut(T, IN); if (c) roof.push(c);
      if (!isRoof && v.every((d) => d < -0.06 && d > -0.6)) inner.push(T);
    }
    let area = 0; for (let u = STEP; u < l - STEP / 2; u += STEP) { const r = over(roof, u); if (r === -Infinity) continue; const t = top(head, u); if (t < r + 0.08 || top(inner, u) > r + 0.05) continue; area += (t - r) * STEP; worst = Math.max(worst, t - r); }
    if (area > 0.05) { sum += area; at.push(`${e}:${area.toFixed(1)}`); }
  }
  return { sum, worst, at };
}
let houses = 0; const only = option('seed', '').split(',').filter(Boolean).map(Number);
for (const [n, h] of town.houses.entries()) {
  if (!h.outline || (only.length ? !only.includes(h.seed) : n % parts !== part - 1)) continue;
  houses++;
  try {
    // the plain drawing for far off first, the full one only where it looks wrong
    if (above(h, 2).sum < least / 2) continue; const { sum, worst, at } = above(h, 0); if (sum < least) continue;
    rows.push([sum, `${h.seed}\t${sum.toFixed(1)} м²\tдо ${worst.toFixed(2)} м\tстены ${at.join(' ')}\t${['compound', 'planes', 'parts'].find((k) => h.lidar?.[k]) ?? (h.lidar ? 'lidar' : '-')}\t${h.at.map((v) => v.toFixed(0)).join('/')}`]);
  } catch (e) { rows.push([Infinity, `${h.seed}\tне построился: ${String(e.message).slice(0, 80)}`]); }
}
rows.sort((p, q) => q[0] - p[0]); for (const [, r] of rows) console.log(r); console.log(`домов ${houses}, стена выше кровли у ${rows.length} домов`);
