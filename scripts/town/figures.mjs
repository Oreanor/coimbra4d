// Turns round a statue without a browser: a row of close views with soft shading, for judging a figure's pose, hands and folds.
//   node --experimental-strip-types scripts/town/figures.mjs --out=a.png --one=<monument's id> --at=x,y,z --tall=2 [--year=1934] [--views=0,50,90,180] [--reach=1.2] [--up=0.1] [--cell=420x640]
//     at: the middle of the figure in the monument's own frame, m; tall: how much of the height to show; views: degrees from the front, to the figure's left;
//     reach: what lies farther from the middle than this many heights is left out, so a wall behind does not hide the back
//   --find: tells instead the clusters of small triangles above the ground, to learn where the figures stand
import sharp from 'sharp';
import { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../../lib/town/monuments/index.ts';
import { portalStatues } from '../../lib/town/monuments/portalSites.ts';
import { PALETTE } from '../../lib/town/palette.ts';
import { readCity } from './bake.mjs';
import { rgb } from './raster.mjs';

const option = (name, or) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? or, numbers = (t) => t.split(',').map(Number);
const one = option('one'), portal = portalStatues[one]; // the statues of the two portals are set out only when the town is unpacked
const m = portal ? { id: one, kind: 'portalStatue', from: 1634, at: [0, 0], turn: 180, size: [1.32, 1.32, portal.y + portal.height + 0.09] } : readCity().monuments.find((it) => it.id === one); if (!m) throw new Error('no such monument');
const kit = new MeshKit(), slope = Number(option('slope', 0));
MONUMENTS[m.kind](kit, m, (x, z) => slope * z, Number(option('detail', 0)), Number(option('year', Math.max(100, m.from))));
// the kit packs its numbers: read them through the attribute, never the bare array
const plain = (t) => { if (!t) return; const o = new Float32Array(t.count * 3); for (let i = 0; i < t.count; i++) { o[i * 3] = t.getX(i); o[i * 3 + 1] = t.getY(i); o[i * 3 + 2] = t.getZ(i); } return o; };
const parts = [...kit.finish()].map(([key, g]) => { const f = g.index ? g.toNonIndexed() : g; return { key, colour: rgb(PALETTE[key] ?? '#ff00ff'), p: plain(f.getAttribute('position')), n: plain(f.getAttribute('normal')) }; });
if (process.argv.includes('--find')) {
  const cells = new Map();
  for (const { p, key } of parts) for (let i = 0; i < p.length; i += 9) {
    const a = Math.hypot(p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]), b = Math.hypot(p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2]); if (Math.max(a, b) > 0.3) continue;
    const k = [0, 1, 2].map((c) => Math.round(p[i + c])).join(',') + ' ' + key; cells.set(k, (cells.get(k) ?? 0) + 1);
  }
  console.log(m.id, m.size.join('x')); for (const [k, n] of [...cells].sort((a, b) => b[1] - a[1]).slice(0, Number(option('top', 25)))) console.log(n, k);
  process.exit();
}
const at = numbers(option('at', `0,${m.size[2] / 2},${-m.size[1] / 2}`)), tall = Number(option('tall', m.size[2])), reach = Number(option('reach', 1.2)) * tall, up = Number(option('up', 0.08));
const [cw, ch] = option('cell', '420x640').split('x').map(Number), S = 2, W = cw * S, H = ch * S, views = numbers(option('views', '0,50,90,180'));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
let count = 0;
const sheet = await Promise.all(views.map(async (deg) => {
  const a = deg * Math.PI / 180, far = tall * 3.2, eye = [at[0] + Math.sin(a) * far, at[1] + up * far, at[2] + Math.cos(a) * far], f = norm(at.map((c, i) => c - eye[i])), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  const k = H / 1.08 / tall * Math.hypot(far, up * far), sun = norm([0, 1, 2].map((i) => -0.75 * r[i] + 0.7 * u[i] - 0.5 * f[i])), depth = new Float32Array(W * H), out = Buffer.alloc(W * H * 3, 226);
  for (const { p, n, colour } of parts) for (let i = 0; i < p.length; i += 9) {
    const mid = [0, 1, 2].map((c) => (p[i + c] + p[i + 3 + c] + p[i + 6 + c]) / 3 - at[c]); if (Math.hypot(mid[0], mid[2]) > reach || Math.abs(mid[1]) > tall) continue;
    const q = [0, 3, 6].map((o) => { const d = [p[i + o] - eye[0], p[i + o + 1] - eye[1], p[i + o + 2] - eye[2]], z = dot(d, f); return [W / 2 + dot(d, r) * k / z, H / 2 - dot(d, u) * k / z, 1 / z]; });
    if (q.some((v) => v[2] <= 0)) continue;
    const area = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (area >= -1e-9) continue; // turned away
    if (!deg) count++;
    const own = norm(cross([0, 1, 2].map((c) => p[i + 3 + c] - p[i + c]), [0, 1, 2].map((c) => p[i + 6 + c] - p[i + c]))), light = [0, 3, 6].map((o) => { const v = n ? [n[i + o], n[i + o + 1], n[i + o + 2]] : own; return 0.42 + 0.12 * v[1] + 0.62 * Math.max(0, dot(v, sun)); });
    const x0 = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0]))), y0 = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x + 0.5, Y = y + 0.5, wb = ((X - q[0][0]) * (q[2][1] - q[0][1]) - (Y - q[0][1]) * (q[2][0] - q[0][0])) / area, wc = ((q[1][0] - q[0][0]) * (Y - q[0][1]) - (q[1][1] - q[0][1]) * (X - q[0][0])) / area; if (wb < 0 || wc < 0 || wb + wc > 1) continue;
      const wa = 1 - wb - wc, d = q[0][2] * wa + q[1][2] * wb + q[2][2] * wc, o = y * W + x; if (d <= depth[o]) continue; depth[o] = d;
      const l = light[0] * wa + light[1] * wb + light[2] * wc; for (let c = 0; c < 3; c++) out[o * 3 + c] = Math.min(255, (colour[c] * 0.6 + 80) * l);
    }
  }
  return sharp(out, { raw: { width: W, height: H, channels: 3 } }).resize(cw, ch).png().toBuffer();
}));
console.log(m.id, m.kind, `${count} triangles seen from the front`);
await sharp({ create: { width: cw * views.length, height: ch, channels: 3, background: '#fff' } }).composite(sheet.map((input, i) => ({ input, left: i * cw, top: 0 }))).toFile(option('out', 'figures.png'));
