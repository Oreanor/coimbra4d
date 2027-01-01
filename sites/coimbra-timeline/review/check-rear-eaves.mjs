// Walls whose windows are cut by their own roof: the surveyed eaves over them lie below the head of the wall.
// node --experimental-strip-types sites/coimbra-timeline/review/check-rear-eaves.mjs [town.json.gz]
// Remedy: `eavesDrop` of that edge in the facade record of the house (ticket 65, matematica-apostolos).
import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../../../lib/town/build.ts'; import { buildHouse } from '../../../lib/town/houses.ts';
const town = JSON.parse(gunzipSync(readFileSync(process.argv[2] ?? 'public/today/town.json.gz'))), rows = [], DEPTH = -.09; let walls = 0;
for (const h of town.houses) {
  if (!h.outline) continue;
  const kit = new MeshKit(); buildHouse(kit, h, 2026, 0, () => h.floor);
  const parts = [...kit.finish()].filter(([m]) => /^(tile|slate|lead|glass)/.test(m)).map(([m, g]) => [m.startsWith('glass'), g.getAttribute('position')]), O = h.outline;
  for (let e = 0; e < O.length; e++) {
    const a = O[e], b = O[(e + 1) % O.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 2) continue; walls++;
    const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, roof = [], glass = [];
    for (const [pane, p] of parts) for (let i = 0; i < p.count; i += 3) {
      const T = [0, 1, 2].map((j) => { const x = p.getX(i + j) - a[0], z = p.getZ(i + j) - a[1]; return [x * ux + z * uz, p.getY(i + j), -x * uz + z * ux]; });
      if (pane) { if (T.every((v) => v[2] < .02 && v[2] > -.4 && v[0] > -.1 && v[0] < l + .1)) glass.push([0, 1].map((k) => [Math.min(...T.map((v) => v[k])), Math.max(...T.map((v) => v[k]))])); continue; }
      if (Math.min(...T.map((v) => v[2])) > -1) continue; // a tiled lip or a hood, not the roof
      const cut = []; for (let j = 0; j < 3; j++) { const q = T[j], w = T[(j + 1) % 3]; if ((q[2] - DEPTH) * (w[2] - DEPTH) < 0) { const f = (DEPTH - q[2]) / (w[2] - q[2]); cut.push([q[0] + (w[0] - q[0]) * f, q[1] + (w[1] - q[1]) * f]); } }
      if (cut.length === 2) roof.push(cut);
    }
    const over = (u) => { let y = -Infinity; for (const [p, q] of roof) if (Math.abs(q[0] - p[0]) > .05 && u >= Math.min(p[0], q[0]) && u <= Math.max(p[0], q[0])) y = Math.max(y, p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0])); return y; };
    let worst = 0, panes = 0; for (const [[p, q], [low, high]] of glass) { const y = over((p + q) / 2); if (y > low && y < high) { panes++; worst = Math.max(worst, high - y); } }
    if (panes) rows.push([worst, `${h.seed} стена ${e} · срезано до ${worst.toFixed(2)} м · ${h.open?.includes(e) ? 'улица' : 'двор'} · ${h.at.map((v) => v.toFixed(0)).join('/')}`]);
  }
}
rows.sort((p, q) => q[0] - p[0]); console.log(`стен ${walls}, кровля режет окна у ${rows.length}`); for (const [, r] of rows) console.log(r);
