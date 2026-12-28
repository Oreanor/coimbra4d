// What stood where in every century, on one sheet: a row for each volume of each place, a bar for its years (data/sites.json, monuments.json,
// walls.json). It shows what came of what, what is known and what is guessed, and what is still to be drawn: the list to work down from.
// Writes sites/coimbra-timeline/places.html.     node --experimental-strip-types scripts/town/sites.mjs [--check: only say what is amiss]
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { stands } from '../../lib/town/city.ts';
import { YEARS } from '../../lib/town/years.ts';
import { PLACES_TEXT } from '../../lib/town/placeTexts.ts';
import { readCity } from './bake.mjs';

const { sites, monuments, walls, streets } = readCity(), amiss = [];
const parts = [...monuments, ...walls.map((w) => ({ ...w, kind: `wall: ${w.kind}` })), ...streets.filter((s) => s.site)];
const known = new Set();
for (const s of sites) {
  if (!s.id || known.has(s.id)) amiss.push(`${s.id}: missing or duplicate site id`);
  known.add(s.id);
}
for (const m of parts) {
  if (!m.site) amiss.push(`${m.id}: no site`); else if (!known.has(m.site)) amiss.push(`${m.id}: no such site ${m.site}`);
  if (m.to != null && m.to <= m.from) amiss.push(`${m.id}: ends before it begins`);
  const seen = YEARS.some((y) => stands(m, y.year));
  if (!seen && !m.between) amiss.push(`${m.id}: stands in none of the ${YEARS.length} years (${m.from}–${m.to})`);
  if (seen && m.between) amiss.push(`${m.id}: said to stand between the ${YEARS.length} years, and stands in one of them (${m.from}–${m.to})`);
}
for (const s of sites) if (!parts.some((p) => p.site === s.id)) amiss.push(`${s.id}: a site without anything on it`);
for (const line of amiss) console.log(line);
console.log(`${sites.length} places, ${parts.length} volumes, ${amiss.length} amiss`);

if (process.argv.includes('--check')) {
  if (amiss.length) process.exitCode = 1;
} else {
  const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const TRUST = { known: 'известно', restored: 'восстановлено', guess: 'предположено' }, MODEL = { block: 'объём', rough: 'черновик', fine: 'готово' };
  const when = (m) => `${m.from <= -50 ? 'до н. э.' : m.from} – ${m.to ?? 'сегодня'}`;
  const row = (m) => {
    const cells = YEARS.map(({ year }, i) => { const on = stands(m, year), l = !on || i === 0 || !stands(m, YEARS[i - 1].year), r = !on || i === YEARS.length - 1 || !stands(m, YEARS[i + 1].year); return `<td>${on ? `<i class="${m.trust}${l ? ' l' : ''}${r ? ' r' : ''}"></i>` : ''}</td>`; }).join('');
    return `<tr title="${esc(m.source)}"><th scope="row">${esc(PLACES_TEXT[m.id]?.name.ru ?? m.id)}<small>${esc(m.kind)} · ${when(m)} · ${TRUST[m.trust]}</small></th>${cells}<td class="model ${m.model ?? 'block'}">${MODEL[m.model ?? 'block']}</td></tr>`;
  };
  const body = sites.map((s) => ({ s, own: parts.filter((p) => p.site === s.id).sort((a, b) => a.from - b.from || (a.to ?? 9999) - (b.to ?? 9999)) })).sort((a, b) => b.own.length - a.own.length)
    .map(({ s, own }) => `<tbody><tr class="site"><th colspan="${YEARS.length + 2}"><h2>${esc(s.name.ru)}</h2><p>${esc(s.story)}</p>${s.todo?.length ? `<ul>${s.todo.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</th></tr>${own.map(row).join('')}</tbody>`).join('\n');
  const file = fileURLToPath(new URL('../../sites/coimbra-timeline/places.html', import.meta.url));
  writeFileSync(file, `<!doctype html><html lang="ru"><meta charset="utf-8"><title>Коимбра: места и их объёмы по векам</title><style>
  body { margin: 32px auto; max-width: 1180px; padding: 0 20px; background: #fbf7ec; color: #342f28; font: 15px/1.45 Georgia, serif }
  h1 { font-size: 28px; margin: 0 0 6px } h2 { font-size: 19px; margin: 0 } p { margin: 2px 0 } ul { margin: 4px 0 0; padding-left: 20px; font-weight: 400 }
  table { width: 100%; border-collapse: collapse; table-layout: fixed } thead th { position: sticky; top: 0; background: #fbf7ec; padding: 8px 0; font-weight: 600; z-index: 1 } thead th:first-child { width: 34% } thead th:last-child { width: 82px }
  th { text-align: left; font-weight: 400; padding: 3px 0 } thead th:not(:first-child) { text-align: center } td { padding: 0; text-align: center } .site th { padding: 26px 0 6px; border-bottom: 1px solid #d9ceb4 } .site p, .site ul { font-size: 14px; max-width: 820px }
  small { display: block; color: #7a6f5e; font-size: 12px } i { display: block; height: 14px; background: #426e48 } i.restored { background: #a67022 } i.guess { background: #a0463a } i.l { border-radius: 7px 0 0 7px; margin-left: 12px } i.r { border-radius: 0 7px 7px 0; margin-right: 12px } i.l.r { border-radius: 7px }
  .model { font-size: 13px; color: #a0463a } .model.rough { color: #a67022 } .model.fine { color: #426e48 } b.k { display: inline-block; width: 26px; height: 11px; border-radius: 6px; margin: 0 6px 0 16px } tr:hover:not(.site) { background: #f1e8d2 }
  </style><h1>Места и их объёмы по векам</h1><p>Строка: один объём здания. Полоса: годы, когда он стоял. Источник виден, если навести на строку.
  <b class="k" style="background:#426e48"></b>известно<b class="k" style="background:#a67022"></b>восстановлено<b class="k" style="background:#a0463a"></b>предположено</p>
  <table><thead><tr><th>Объём</th>${YEARS.map(({ year }) => `<th>${year === 2026 ? 'сегодня' : year}</th>`).join('')}<th>Модель</th></tr></thead>${body}</table></html>`);
  console.log(file);
}
