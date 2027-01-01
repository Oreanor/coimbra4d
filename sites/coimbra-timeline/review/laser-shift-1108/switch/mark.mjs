// Which roofs were measured on the laser as it lay: each is held against the raw points, at their old place and at the true one, and goes on the list if it lies
// better on the true points once moved. Writes prints and a report; changes nothing else. node --experimental-strip-types …/mark.mjs OUT.json [today y1934 …]
import { existsSync, readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { surveyedPlot } from '../../../../../lib/town/houses.ts'; import { roofHeight } from '../../../../../lib/town/roofPlanes.ts';
import { SHIFT, moved, printOf, roofsOf } from './laserShift.ts';
const [out, ...folders] = process.argv.slice(2), W = 5200, b = readFileSync('node_modules/.cache/coimbra-lidar/roof.bin'), R = new Uint16Array(b.buffer, b.byteOffset, b.length / 2);
if (existsSync(out)) { console.log('Список уже есть, второй раз не делается:', out); process.exit(1); }
const YEAR = { today: 2026, y1934: 1934, y1873: 1873 };
const inside = (x, z, o) => { let c = false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) { const [p, r] = o[i], [s, t] = o[j]; if ((r > z) !== (t > z) && x < (s - p) * (z - r) / (t - r) + p) c = !c; } return c; };
const edge = (x, z, o) => Math.min(...o.map(([p, r], i) => { const [s, t] = o[(i + 1) % o.length], e = [s - p, t - r], k = Math.max(0, Math.min(1, ((x - p) * e[0] + (z - r) * e[1]) / (e[0] ** 2 + e[1] ** 2 || 1))); return Math.hypot(x - p - k * e[0], z - r - k * e[1]); }));
const seen = new Set(), list = [], rows = [];
for (const folder of folders.length ? folders : ['today']) for (const raw of JSON.parse(gunzipSync(readFileSync(`public/${folder}/town.json.gz`))).houses) {
  if (!raw.outline) continue; let h; try { h = surveyedPlot(raw, YEAR[folder]); } catch { continue; }
  const roofs = roofsOf(h);
  for (const r of roofs) {
    const key = printOf(h.seed, r.planes); if (seen.has(key)) continue; seen.add(key);
    const row = { seed: h.seed, no: h.no, where: r.where, at: h.at.map(Math.round), key }; rows.push(row);
    if (r.planes.every(([a, b]) => Math.hypot(a, b) < .03)) { row.why = 'плоская'; continue; }
    const nest = roofs.filter((o) => o !== r && o.ring !== r.ring && o.where === 'profile.parts' && inside(...o.ring.reduce((s, p) => [s[0] + p[0] / o.ring.length, s[1] + p[1] / o.ring.length], [0, 0]), r.ring)).map((o) => o.ring), holes = [...(r.caps ?? []).map((c) => c.ring).filter(Boolean), ...nest];
    const e = [0, 0, 0], xs = r.ring.map((p) => p[0]), zs = r.ring.map((p) => p[1]), to = r.planes.map(moved); let n = 0;
    for (let j = Math.floor(Math.min(...zs)) - 1; j <= Math.max(...zs) + 1; j++) for (let i = Math.floor(Math.min(...xs)) - 1; i <= Math.max(...xs) + 1; i++) {
      const l = R[(j + 3000) * W + i + 2200] / 100, x = i + .5, z = j + .5, X = x + SHIFT[0], Z = z + SHIFT[1]; if (!l) continue;
      const ok = (x, z) => inside(x, z, r.ring) && edge(x, z, r.ring) > .5 && !holes.some((o) => inside(x, z, o) || edge(x, z, o) < .5); if (!ok(x, z) || !ok(X, Z)) continue; n++;
      const err = (planes, x, z) => Math.min(1, Math.abs(roofHeight(planes, r.ring[0], [x, z], r.groups) - l));
      e[0] += err(r.planes, x, z); e[1] += err(r.planes, X, Z); e[2] += err(to, X, Z);
    }
    row.n = n; row.e = e.map((v) => +(v / (n || 1)).toFixed(3));
    if (n < 8) row.why = 'мало точек'; else if (row.e[0] > .6 && row.e[2] > .6) row.why = 'не сходится с лазером'; else { row.move = row.e[2] < row.e[1]; row.why = row.move ? 'по лазеру' : 'по участку или снимку'; }
  }
  // what the points cannot tell goes with the other roofs of the house; alone, with the points there are, and with none, by where it is written
  const own = rows.filter((r) => r.seed === h.seed), told = own.filter((r) => r.move !== undefined && !r.by), yes = told.filter((r) => r.move).length;
  for (const r of own) { if (r.move === undefined && r.why !== 'плоская') { r.by = 1; r.move = told.length ? yes * 2 >= told.length : r.n ? r.e[2] <= r.e[1] : r.where.startsWith('lidar') || r.where === 'measured'; } }
}
for (const r of rows) if (r.move) list.push(r.key);
writeFileSync(out, JSON.stringify(list)); writeFileSync(out.replace('.json', '-report.json'), JSON.stringify(rows));
const by = {}; for (const r of rows) { const k = `${r.where} · ${r.why} · ${r.move ? 'сдвинуть' : 'оставить'}`; (by[k] ??= []).push(r); }
for (const [k, v] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) { const m = (i) => { const a = v.filter((r) => r.e && r.n).map((r) => r.e[i]).sort((x, y) => x - y); return a.length ? a[a.length >> 1].toFixed(2) : '-'; }; console.log(String(v.length).padStart(5), k, '| сейчас', m(0), 'только лазер', m(1), 'и скаты', m(2)); }
console.log('в списке', list.length, 'из', rows.length);
