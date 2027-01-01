// That the switch works once and only once: every roof on the list moves, a second pass moves nothing, the others are the very same objects.
import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { surveyedPlot } from '../../../../../lib/town/houses.ts'; import { laserShift, roofsOf, printOf } from './laserShift.ts';
const old = new Set(JSON.parse(readFileSync(process.argv[2], 'utf8'))), hit = new Set(); let moved = 0, twice = 0, same = 0, bad = 0, all = 0;
for (const raw of JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz'))).houses) { const h = surveyedPlot(raw, 2026), a = laserShift(h, old), b = laserShift(a, old); all++;
  const R = roofsOf(h), S = roofsOf(a); R.forEach((r, i) => { const k = printOf(h.seed, r.planes), on = old.has(k), d = JSON.stringify(r.planes) !== JSON.stringify(S[i].planes); if (on) hit.add(k); if (on !== d) bad++; if (d) moved++; }); if (b !== a) twice++; if (a === h) same++; }
const lost = [...old].filter((k) => !hit.has(k)); if (lost.length) console.log('не найдены', lost.join(' '));
console.log({ домов: all, 'без изменений': same, 'скатов сдвинуто': moved, 'из списка найдено': `${hit.size} из ${old.size}`, 'сдвинулись повторно': twice, ошибок: bad }); process.exit(twice || bad || hit.size !== old.size ? 1 : 0);
