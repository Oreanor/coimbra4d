import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const { readOutlines, readBlocks } = await import('file:///C:/work/coimbra/scripts/town/outlines.mjs');
const seedAt = (x, z, y) => (Math.imul(Math.round(x * 4) + 9001, 73856093) ^ Math.imul(Math.round(z * 4) + 7001, 19349663) ^ Math.imul(y, 83492791)) >>> 1;
const out = readOutlines(), by = new Map(out.map(o => [seedAt(...o.m, 7), o])), bl = readBlocks();
const Y = { aeminium: 100, qulumriya: 1000, kingdom: 1185, y1500: 1500, y1570: 1570, y1660: 1660, y1777: 1777, y1873: 1873, y1934: 1934, today: 2026 };
for (const [id, y] of Object.entries(Y)) {
  const t = JSON.parse(gunzipSync(readFileSync(`C:/work/coimbra/public/${id}/town.json.gz`))), n = {}; const add = k => n[k] = (n[k] || 0) + 1;
  for (const h of t.houses) { const o = by.get(h.seed);
    if (o) { const g = o.age?.[2] ?? '-', seen = o.since && o.since <= y + 7;
      if (y === 2026) add('map' + (o.sure ? ' floors given' : ' floors guessed'));
      else if (seen || o.stood <= y) add('on a plan/photo of the time');
      else if (o.built <= y) add('older by age ' + g); else add('plot of a later house'); }
    else add((h.outline ? 'shaped ' : '') + (y >= 1560 && y < 1945 && bl(...h.at) > 0 ? 'made up inside black of plan 1880' : 'made up')); }
  console.log(y, t.houses.length, JSON.stringify(n)); }
