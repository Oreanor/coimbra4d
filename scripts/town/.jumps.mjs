// Where the bare ground changes from one year to the next, outside the works that are told of (scripts/old/levels.json).
import { readFileSync } from 'node:fs';
import { CITY_ORIGIN } from '../../cities/active.ts';
import { YEARS, plainIn } from '../../lib/town/years.ts';
import { oldLand } from '../oldLand.mjs';
const { works, levels } = JSON.parse(readFileSync(new URL('../old/levels.json', import.meta.url), 'utf8'));
const within = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const L = YEARS.map(({ year }) => [year, oldLand(CITY_ORIGIN, year)]);
for (let i = 1; i < L.length; i++) {
  const [y0, a] = L[i - 1], [y1, b] = L[i], big = []; let n = 0, over = 0, sum = 0;
  for (let x = -480; x <= 480; x += 20) for (let z = -480; z <= 480; z += 20) {
    const p = a.onHill(x, z), q = b.onHill(x, z); if (!p || !q || p.counts < 0.9 || q.h < plainIn(y1) + 9) continue;
    if (works.some((w) => w.years[1] > y0 && w.years[0] <= y1 && within(x, z, w.outline))) continue;
    const d = b.laid(x, z, b.risen(q.h, b.valley(x, z))) - a.laid(x, z, a.risen(p.h, a.valley(x, z))); n++; sum += Math.abs(d); if (Math.abs(d) > 0.3) { over++; big.push([d, x, z]); }
  }
  big.sort((p, q) => Math.abs(q[0]) - Math.abs(p[0]));
  const has = (y) => levels.filter((l) => l[4] <= y && l[5] >= y).length;
  console.log(y0, y1, `${n} places on the hill, off by ${(sum / n).toFixed(2)} on average, over 0.3 m: ${over}; levels of the year ${has(y0)} ${has(y1)}; most:`, big.slice(0, 7).map(([d, x, z]) => `${d.toFixed(1)}@${x},${z}`).join(' '));
}

const M = JSON.parse(readFileSync(new URL('../../data/monuments.json', import.meta.url), 'utf8')), off = [];
for (const m of M) if (m.floor !== undefined && m.look?.door !== false) for (const [y, l] of L) if ((m.from ?? -9e9) <= y && y < (m.to ?? 9e9)) { const it = l.onHill(...m.at); if (!it || it.counts < 0.9) continue; const g = l.laid(...m.at, l.risen(it.h, l.valley(...m.at))); if (Math.abs(g - m.floor) > 1) off.push([m.id, y, +(g - m.floor).toFixed(1)]); }
console.log('ground before the front off the floor by over 1 m:'); const by = new Map(); for (const [i, y, d] of off) by.set(i, [...(by.get(i) ?? []), `${y}:${d}`]); for (const [i, v] of by) console.log('  ', i, v.join(' '));
