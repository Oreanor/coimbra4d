// Houses of 1934 and 1960 that still stand: whose storeys are not those drawn today. From the root of the project:
//   node --experimental-strip-types --no-warnings sites/coimbra-timeline/dossiers/standing-storeys-1281/count.mjs [folder with y1934 and y1960, each with town.json.gz; none: public]
import { existsSync, readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../../../../src/world3d/landmarks/meshKit.ts'; import { openings } from '../../../../lib/town/houses.ts';
import { storeysToday } from '../../../../scripts/town/storeysToday.mjs';
const dir = process.argv[2] ?? 'public', rd = f => JSON.parse(gunzipSync(readFileSync(f))).houses, now = new Map(rd('public/today/town.json.gz').map(h => [h.seed, h])), memo = new Map(), T = s => memo.get(s) ?? memo.set(s, storeysToday(now.get(s), 1960)).get(s);
const centre = h => Math.abs(h.at[0]) < 700 && h.at[1] > -700 && h.at[1] < 500, out = [];
for (const y of [1934, 1960]) for (const [name, f] of [['было', `${dir}/before${y}.json.gz`], ['стало', `${dir}/y${y}/town.json.gz`]]) { if (!existsSync(f)) continue;
  const H = rd(f).filter(h => now.has(h.seed) && h.built && !(now.get(h.seed).age?.[0] > y && 'AB'.includes(now.get(h.seed).age[2]))), R = h => { const s = new Set(openings(new MeshKit(), h, y, () => h.floor).map(x => x.levels.length)); return s.size === 1 && ![...s].includes(0) ? [...s][0] : h.floors; }, L = H.filter(h => R(h) !== Math.max(T(h.seed).floors, T(h.seed).least)), D = H.filter(h => h.floors !== now.get(h.seed).floors), U = H.filter(h => h.floors < T(h.seed).least);
  console.log(y, name, 'стоят', H.length, '| не как сегодня нарисовано', L.length, 'в центре', L.filter(centre).length, '| не как в данных 2026', D.length, 'в центре', D.filter(centre).length, '| меньше описи', U.length, '| изменены', H.filter(h => h.guessed).length, 'с карнизом', H.filter(h => h.tops).length);
  if (name === 'стало') for (const h of L) { const b = now.get(h.seed), t = T(h.seed); out.push([y, h.seed, h.floors + (R(h) !== h.floors ? ' рис. ' + R(h) : ''), t.floors, t.least, b.floors, h.built, h.floor.toFixed(1), b.floor.toFixed(1), (h.floor - b.floor).toFixed(1), h.street, h.at.map(Math.round).join(','), centre(h) ? 'центр' : ''].join('\t')); }
}
console.log('год\tдом\tэтажей\tсегодня\tопись\tданные\tпостроен\tпол\tпол 2026\tвыше\tулица'); console.log(out.join('\n'));
