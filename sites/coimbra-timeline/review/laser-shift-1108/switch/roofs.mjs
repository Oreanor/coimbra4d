// The built roofs of the Lower Town against the laser, read the present way and the new one (hook.mjs). From the root:
//   node --experimental-strip-types roofs.mjs OUT.json [x0 x1 z0 z1]      and the same with NODE_OPTIONS=--import=./…/hook.mjs LASER_ROOFS=tmp/n1108/old.json
import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { check } from '../../check-roof-lidar.mjs'; import { todayOutlines } from '../../../../../scripts/town/seen.mjs'; import { outlineSeed } from '../../../../../scripts/town/plots.mjs'; import { readOutlines } from '../../../../../scripts/town/outlines.mjs';
const [, , out, x0 = -400, x1 = -200, z0 = -200, z1 = 0] = process.argv, have = new Map(JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz'))).houses.map((h) => [h.seed, h])), rows = []; void todayOutlines;
readOutlines().forEach((o, no) => { if (!o) return; const h = have.get(outlineSeed(o.m)); if (!h?.outline || h.at[0] < +x0 || h.at[0] >= +x1 || h.at[1] < +z0 || h.at[1] >= +z1) return; const c = check(no); if (c.pairs >= 10) rows.push(c); });
writeFileSync(out, JSON.stringify(rows)); const q = (k, t) => { const a = rows.map((r) => r[k]).filter(Number.isFinite).sort((p, r) => p - r); return a[Math.floor(t * (a.length - 1))].toFixed(2); };
console.log('домов', rows.length, '· расхождение в клетке, середина по домам', q('mae', .5), '· у 90 % домов до', q('mae', .9), '· худшие клетки дома (90 %), середина', q('p90', .5));
