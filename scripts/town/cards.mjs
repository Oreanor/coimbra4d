// The stories of the places on one page, to read and to check them (data/cards/*.json, lib/town/cards.ts): what happened when, by whom and for whom,
// whose it was, its best years, what is left, and how each of it is known. Opens from the disk; pictures and copies are found in library/ (lib/town/keptFiles.ts).
// Writes sites/coimbra-timeline/cards/index.html.     node --experimental-strip-types scripts/town/cards.mjs [--check: only say what is amiss] [id …]
import { mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { amiss, tellIn } from '../../lib/town/cards.ts';
import { YEARS } from '../../lib/town/years.ts';
import { keptFile } from '../../lib/town/keptFiles.ts';

const folder = new URL('../../data/cards/', import.meta.url), docs = new URL('../../sites/coimbra-timeline/', import.meta.url), asked = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const cards = readdirSync(folder).filter((f) => f.endsWith('.json') && (!asked.length || asked.includes(f.slice(0, -5)))).map((f) => {
  try { return [f.slice(0, -5), JSON.parse(readFileSync(new URL(f, folder), 'utf8'))]; } catch (e) { console.log(`${f}: cannot be read: ${e.message}`); return null; }
}).filter(Boolean);
let wrong = 0;
for (const [id, card] of cards) {
  let list; try { list = amiss(card, id); } catch (e) { list = [`${id}: its form is wrong: ${e.message}`]; }
  for (const p of card.pictures ?? []) if (!keptFile(`images/${p}`)) list.push(`${id}: no such picture ${p}`);
  for (const s of card.sources ?? []) if (s.file && !keptFile(s.file)) list.push(`${id}: no such copy ${s.file}`);
  wrong += list.length; for (const line of list) console.log(line);
}
console.log(`${cards.length} places, ${cards.reduce((n, [, c]) => n + (c.life?.length ?? 0) + (c.owners?.length ?? 0), 0)} dated facts, ${wrong} amiss`);

if (!process.argv.includes('--check')) {
  // for the app: each card by itself, without what is for us only, and a list of whose card opens at which building
  const out = new URL('../../public/cards/', import.meta.url), of = {}; if (!asked.length) rmSync(fileURLToPath(out), { recursive: true, force: true }); mkdirSync(fileURLToPath(out), { recursive: true });
  for (const [id, { looks, open, pictures, sources, ...card }] of cards) {
    writeFileSync(new URL(`${id}.json`, out), JSON.stringify({ ...card, sources: sources.map(({ file, closed, read, ...s }) => s) }));
    for (const it of [id].concat(card.of ?? [])) of[it] = id;
  }
  if (!asked.length) writeFileSync(new URL('index.json', out), JSON.stringify({ of, at: Object.fromEntries(cards.map(([id, c]) => [id, c.at])),
    places: Object.fromEntries(cards.map(([id, c]) => [id, { name: c.name, kind: c.kind, at: c.at, sure: c.atSure === 'sure', from: c.from, to: c.to }])) }));
  const link = (p) => esc('../../../' + (keptFile(p) ?? `sites/coimbra-timeline/${p}`).split('/').map(encodeURIComponent).join('/'));
  const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const KIND = { palace: 'дворец', manor: 'усадебный дом', quinta: 'кинта', monastery: 'монастырь', convent: 'монастырь', college: 'коллегия', church: 'церковь', chapel: 'часовня', tower: 'башня', castle: 'замок', gate: 'ворота', bridge: 'мост', aqueduct: 'акведук', fountain: 'фонтан', hospital: 'больница', theatre: 'театр', market: 'рынок', station: 'вокзал', factory: 'фабрика', villa: 'вилла', garden: 'сад', square: 'площадь', other: 'место' };
  const STANDS = { whole: 'стоит', altered: 'стоит, перестроено', part: 'уцелела часть', ruin: 'руины', gone: 'не сохранилось' }, SURE = { document: 'документ', scholar: 'мнение учёного', press: 'газета или краевед', legend: 'предание', guess: 'наша догадка' };
  const read = { whole: 'прочитано целиком', pages: 'прочитаны нужные страницы', quoted: 'по чужой цитате' };
  const when = (m) => `${m.about ? 'около ' : ''}${m.year < 0 ? `${-m.year} до н. э.` : m.year}${m.until ? ` – ${m.until}` : ''}`, span = (o) => o.from === undefined && o.to === undefined ? 'годы неизвестны' : `${o.about ? 'около ' : ''}${o.from ?? '?'} – ${o.to ?? 'сегодня'}`;
  const known = (f) => `<span class="sure ${f.sure}" >${SURE[f.sure]} · ${esc(f.src.join(', '))}</span>`;
  const people = (m) => [m.patron && `для: ${esc(m.patron)}`, m.master && `мастер: ${esc(m.master)}`].filter(Boolean).join(' · ');
  const line = (c) => `<div class="line">${YEARS.map(({ year }) => { const t = tellIn(c, year); return `<b class="${t.state}" title="${t.owner ? esc(t.owner.who.ru) : ''}">${year === 2026 ? 'сегодня' : year}</b>`; }).join('')}</div>`;
  const page = ([id, c]) => `<details id="${id}" data-kind="${c.kind}" data-stands="${c.stands}" data-words="${esc([c.name.ru, c.name.pt, c.name.en, ...(c.also ?? [])].join(' ').toLowerCase())}">
<summary><h2>${esc(c.name.ru)}</h2><span>${KIND[c.kind] ?? c.kind} · ${STANDS[c.stands]} · ${c.from}${c.to ? ` – ${c.to}` : ''}</span><p>${esc(c.short.ru)}</p></summary>
${(c.pictures ?? []).length ? `<div class="pics">${c.pictures.slice(0, 6).map((p) => `<a href="${link(`images/${p}`)}"><img loading="lazy" src="${link(`images/${p}`)}" alt="${esc(p)}"></a>`).join('')}</div>` : ''}${line(c)}
<div class="two"><section><h3>Что было</h3><ol>${c.life.map((m) => `<li><b>${when(m)}</b> ${esc(m.text.ru)} <small>${people(m)}</small> ${known(m)}</li>`).join('')}</ol></section>
<section><h3>Кому принадлежало</h3>${c.owners.length ? `<ol>${c.owners.map((o) => `<li><b>${span(o)}</b> ${esc(o.who.ru)}${o.how ? `. ${esc(o.how.ru)}` : ''} ${known(o)}</li>`).join('')}</ol>` : '<p>Владельцев найти не удалось.</p>'}
${c.best ? `<h3>Лучшие годы, ${c.best.from} – ${c.best.to}</h3><p>${esc(c.best.text.ru)} ${known(c.best)}</p>` : ''}<h3>Сейчас</h3><p>${esc(c.today.text.ru)} ${known(c.today)}</p>
${c.tales?.length ? `<h3>Истории</h3><ol>${c.tales.map((t) => `<li>${esc(t.text.ru)} ${known(t)}</li>`).join('')}</ol>` : ''}</section></div>
<h3>Рассказ вслух</h3><p class="told">${esc(c.told.ru)}</p>
<details class="more"><summary>Что неясно, как выглядело, источники</summary><ul>${c.open.map((o) => `<li>${esc(o)}</li>`).join('')}</ul><ul>${c.looks.map((l) => `<li><b>${l.from} – ${l.to ?? 'сегодня'}</b> ${esc(l.text)} ${known(l)}</li>`).join('')}</ul>
<ul>${c.sources.map((s) => `<li><b>${esc(s.id)}</b> ${esc([s.author, s.title, s.year, s.page].filter(Boolean).join(', '))} ${s.file ? `<a href="${link(s.file)}">наша копия</a>` : ''} ${s.url ? `<a href="${esc(s.url)}">сайт</a>` : ''} ${s.closed ? `<small>копии нет: ${esc(s.closed)}</small>` : ''} <small>${read[s.read] ?? ''}</small></li>`).join('')}</ul></details></details>`;
  const sorted = [...cards].sort((a, b) => a[1].name.ru.localeCompare(b[1].name.ru, 'ru')), kinds = [...new Set(cards.map(([, c]) => c.kind))];
  const file = fileURLToPath(new URL('cards/index.html', docs)); mkdirSync(fileURLToPath(new URL('cards/', docs)), { recursive: true });
  writeFileSync(file, `<!doctype html><html lang="ru"><meta charset="utf-8"><title>Коимбра: истории мест</title><style>
  body { margin: 32px auto; max-width: 1080px; padding: 0 20px 60px; background: #fbf7ec; color: #342f28; font: 16px/1.5 Georgia, serif } h1 { font-size: 30px; margin: 0 } h2 { font-size: 21px; margin: 0; display: inline } h3 { font-size: 16px; margin: 18px 0 4px }
  body > details { border-top: 1px solid #d9ceb4; padding: 14px 0 } summary { cursor: pointer } summary span { color: #7a6f5e; margin-left: 12px } summary p { margin: 4px 0 0 } ol, ul { margin: 0; padding-left: 0; list-style: none } li { margin: 0 0 9px } small { color: #7a6f5e }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 34px } .pics { display: flex; gap: 8px; margin: 14px 0; overflow-x: auto } .pics img { height: 190px; display: block } .told { font-size: 17px; max-width: 760px }
  .line { display: flex; margin: 14px 0 4px } .line b { flex: 1; text-align: center; font-weight: 400; font-size: 14px; padding: 4px 0; border-bottom: 7px solid #e7dec8; color: #9a8f7c } .line .stands { border-color: #426e48; color: #342f28 } .line .gone { border-bottom-style: dotted }
  .sure { font-size: 12px; color: #426e48; white-space: nowrap } .sure.scholar, .sure.press { color: #a67022 } .sure.legend, .sure.guess { color: #a0463a } .more { margin-top: 12px; font-size: 14px } input, select { font: inherit; padding: 6px 10px; border: 1px solid #cbbf9f; background: #fff; border-radius: 6px; margin: 14px 8px 18px 0 } input { width: 300px }
  </style><h1>Истории мест</h1><p>Мест: ${cards.length}. У каждого факта указано, откуда он: документ, мнение учёного, газета или краевед, предание или наша догадка.</p>
  <input id="q" placeholder="Название"><select id="k"><option value="">все виды</option>${kinds.map((k) => `<option value="${k}">${KIND[k] ?? k}</option>`).join('')}</select><select id="s"><option value="">всё</option>${Object.entries(STANDS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
  ${sorted.map(page).join('\n')}
  <script>const q=document.getElementById('q'),k=document.getElementById('k'),s=document.getElementById('s'),all=[...document.querySelectorAll('body > details')];const show=()=>{for(const d of all)d.hidden=!(d.dataset.words.includes(q.value.toLowerCase())&&(!k.value||d.dataset.kind===k.value)&&(!s.value||d.dataset.stands===s.value))};q.oninput=k.onchange=s.onchange=show;if(location.hash)document.querySelector(location.hash)?.setAttribute('open','')</script></html>`);
  console.log(file);
}
