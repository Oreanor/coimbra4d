// Places to photograph courtyards from. Reads wishes.tsv, writes points.json. Run from the project root:
// node sites/coimbra-timeline/dossiers/today/yard-walk/points.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
if (!process.argv.includes('--renumber')) throw Error('The numbers of the places are fixed: photographs are labelled with them (ticket 1047).');
const here = 'sites/coimbra-timeline/dossiers/today/yard-walk/';
const unpack = (f) => JSON.parse(gunzipSync(readFileSync(f)));
const out = unpack('data/outlines.json.gz'), town = unpack('public/today/town.json.gz');
const wishes = readFileSync(here + 'wishes.tsv', 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split('\t')).map(([no, what, from]) => ({ no: +no, what, from }));
const ringOf = (r) => { const p = []; for (let i = 3; i < r.length; i += 2) p.push([r[i] / 10, r[i + 1] / 10]); return p; };
const rings = out.houses.map((r) => (r.length > 8 ? ringOf(r) : null));
const all = wishes.flatMap((w) => rings[w.no] ?? []);
const M = 90, S = 0.5;
const x0 = Math.min(...all.map((p) => p[0])) - M, z0 = Math.min(...all.map((p) => p[1])) - M;
const W = Math.ceil((Math.max(...all.map((p) => p[0])) + M - x0) / S), H = Math.ceil((Math.max(...all.map((p) => p[1])) + M - z0) / S);
const grid = new Uint8Array(W * H); // 1 building, 2 street
const fill = (ring, v) => {
  const zs = ring.map((p) => p[1]);
  for (let j = Math.max(0, Math.floor((Math.min(...zs) - z0) / S)); j <= Math.min(H - 1, Math.ceil((Math.max(...zs) - z0) / S)); j++) {
    const z = z0 + (j + 0.5) * S, xs = [];
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; if (a[1] > z !== b[1] > z) xs.push(a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); });
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.round((xs[k] - x0) / S)); i < Math.min(W, Math.round((xs[k + 1] - x0) / S)); i++) grid[j * W + i] = v;
  }
};
rings.forEach((r) => r && fill(r, 1));
for (const h of JSON.parse(readFileSync('data/courts.json')).houses) for (const r of h.rings) fill(r, 0);
// Streets of 2026: the carriageway and half a metre of the pavement.
for (const s of town.streets) for (let k = 0; k + 1 < s.line.length; k++) {
  const [a, b] = [s.line[k], s.line[k + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / S), r = Math.max(1.5, (s.width ?? 4) / 2 + 0.5);
  for (let t = 0; t <= n; t++) {
    const cx = a[0] + ((b[0] - a[0]) * t) / (n || 1), cz = a[1] + ((b[1] - a[1]) * t) / (n || 1);
    if (cx < x0 - 9 || cz < z0 - 9 || cx > x0 + W * S + 9 || cz > z0 + H * S + 9) continue;
    for (let j = Math.floor((cz - r - z0) / S); j <= (cz + r - z0) / S; j++) for (let i = Math.floor((cx - r - x0) / S); i <= (cx + r - x0) / S; i++)
      if (i >= 0 && j >= 0 && i < W && j < H && grid[j * W + i] === 0 && Math.hypot(x0 + (i + 0.5) * S - cx, z0 + (j + 0.5) * S - cz) <= r) grid[j * W + i] = 2;
  }
}
const at = (x, z) => { const i = Math.floor((x - x0) / S), j = Math.floor((z - z0) / S); return i < 0 || j < 0 || i >= W || j >= H ? 1 : grid[j * W + i]; };
// Ground one can walk to from a street through gaps of about a metre. Fences and gates are not in the data.
const wide = (i, j) => i > 0 && j > 0 && i < W - 1 && j < H - 1 && [0, 1, -1, W, -W].every((d) => grid[j * W + i + d] !== 1);
const open = new Uint8Array(W * H), queue = [];
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (grid[j * W + i] === 2 && wide(i, j)) { open[j * W + i] = 1; queue.push(j * W + i); }
while (queue.length) { const c = queue.pop(); for (const d of [1, -1, W, -W]) { const n = c + d; if (!open[n] && grid[n] !== 1 && wide(n % W, Math.floor(n / W))) { open[n] = 1; queue.push(n); } } }
// A closed yard under 20 square metres is a slit or a light well: nobody can stand there.
const size = new Map(), yard = new Int32Array(W * H);
const roomy = (x, z) => {
  const c = Math.floor((z - z0) / S) * W + Math.floor((x - x0) / S);
  if (!yard[c]) {
    const id = size.size + 1, stack = [c]; let cells = 0; yard[c] = id;
    while (stack.length) { const q = stack.pop(); cells++; for (const d of [1, -1, W, -W]) if (!yard[q + d] && grid[q + d] === 0) { yard[q + d] = id; stack.push(q + d); } }
    size.set(id, cells * S * S);
  }
  return size.get(yard[c]) >= 20;
};
const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.4); for (let t = 1; t < n; t++) if (at(a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n) === 1) return false; return true; };
const cells = new Map();
for (const w of wishes) {
  const ring = rings[w.no];
  if (!ring) throw Error('no outline ' + w.no);
  const area = ring.reduce((s, a, i) => { const b = ring[(i + 1) % ring.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), sign = area > 0 ? 1 : -1;
  const walls = [];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.5)); if (L < 0.8) return;
    const nx = (sign * (b[1] - a[1])) / L, nz = (-sign * (b[0] - a[0])) / L;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, p = [a[0] + (b[0] - a[0]) * t + nx * 0.8, a[1] + (b[1] - a[1]) * t + nz * 0.8];
      if (at(...p) !== 0) continue;
      let street = false; // a wall looking straight at a street is not a rear one
      for (let d = 0.8; d < 14 && !street; d += 0.5) { const v = at(p[0] + nx * d, p[1] + nz * d); if (v === 1) break; street = v === 2; }
      if (!street) walls.push({ p, nx, nz, len: L / n });
    }
  });
  w.walls = walls; w.at = ring.reduce((s, p) => [s[0] + p[0] / ring.length, s[1] + p[1] / ring.length], [0, 0]);
  w.rear = walls.reduce((s, q) => s + q.len, 0); w.best = 0;
  if (!walls.length) continue;
  const lo = [Math.min(...ring.map((p) => p[0])) - 20, Math.min(...ring.map((p) => p[1])) - 20], hi = [Math.max(...ring.map((p) => p[0])) + 20, Math.max(...ring.map((p) => p[1])) + 20];
  for (let x = Math.floor(lo[0] / 1.5) * 1.5; x < hi[0]; x += 1.5) for (let z = Math.floor(lo[1] / 1.5) * 1.5; z < hi[1]; z += 1.5) {
    const v = at(x, z); if (v === 1 || [[S, 0], [-S, 0], [0, S], [0, -S]].some(([a, b]) => at(x + a, z + b) === 1)) continue;
    if (v === 0 && !open[Math.floor((z - z0) / S) * W + Math.floor((x - x0) / S)] && !roomy(x, z)) continue;
    let seen = 0, sx = 0, sz = 0;
    for (const q of walls) {
      const dx = x - q.p[0], dz = z - q.p[1], d = Math.hypot(dx, dz); if (d > 20) continue;
      const cos = (dx * q.nx + dz * q.nz) / (d || 1); if (d > 1 && cos < 0.25) continue;
      if (clear([x, z], q.p)) { const k = q.len * (d < 2.5 ? 0.4 : d < 4 ? 0.8 : 1); seen += k; sx += q.p[0] * k; sz += q.p[1] * k; }
    }
    if (seen <= 0) continue;
    const key = x + ',' + z, c = cells.get(key) ?? cells.set(key, { x, z, street: v === 2, open: !!open[Math.floor((z - z0) / S) * W + Math.floor((x - x0) / S)], see: [] }).get(key);
    c.see.push({ w, seen, to: [sx / seen, sz / seen] }); 
    w.best = Math.max(w.best, seen); if (c.open) w.bestOpen = Math.max(w.bestOpen ?? 0, seen);
  }
}
// Prefer ground that can be reached; greedy: the place that serves most houses first.
const left = new Set(wishes.filter((w) => w.best > 0)), points = [];
const good = (s, c) => { const reach = (s.w.bestOpen ?? 0) >= Math.min(3, 0.5 * s.w.best); return left.has(s.w) && (reach ? c.open && s.seen >= 0.6 * s.w.bestOpen : s.seen >= 0.6 * s.w.best); };
while (left.size) {
  let top = null;
  for (const c of cells.values()) {
    const see = c.see.filter((s) => good(s, c)); if (!see.length) continue;
    const score = see.reduce((s, v) => s + 0.7 + 0.3 * (v.seen / v.w.best), 0) + (c.open ? 0.2 : 0);
    if (!top || score > top.score) top = { c, see, score };
  }
  if (!top) break;
  points.push({ x: top.c.x, z: top.c.z, open: top.c.open, street: top.c.street, see: top.see.map((s) => ({ no: s.w.no, to: s.to.map((v) => +v.toFixed(1)), m: +Math.hypot(s.to[0] - top.c.x, s.to[1] - top.c.z).toFixed(0), wall: +s.seen.toFixed(1) })) });
  top.see.forEach((s) => left.delete(s.w));
}
const none = wishes.filter((w) => !(w.best > 0)).map((w) => w.no);
writeFileSync(here + 'points.json', JSON.stringify({ points, none }, null, 1));
console.log('домов', wishes.length, 'точек', points.length, 'проход', points.filter((p) => p.open && !p.street).length, 'с улицы', points.filter((p) => p.street).length, 'закрыт', points.filter((p) => !p.open).length, 'без задней стены', none.join(' '));
const count = (f) => points.filter(f).reduce((s, p) => s + p.see.length, 0);
console.log('домов: с улицы', count((p) => p.street), 'проход', count((p) => p.open && !p.street), 'закрыт', count((p) => !p.open));
