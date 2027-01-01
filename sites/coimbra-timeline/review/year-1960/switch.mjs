// Puts the year 1960 into the timeline, all files or none: node sites/coimbra-timeline/review/year-1960/switch.mjs [--write]. Without --write it only says what would change.
// To be run together with the general build: the app looks for public/y1960 as soon as the settings name it. Undo: --undo takes back what the last --write changed.
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { EDITS, patched } from './edits.mjs';
const root = new URL('../../../../', import.meta.url), at = (f) => new URL(f, root), keep = new URL('./before.json', import.meta.url), put = (u, s) => { const t = new URL(u.href + '.tmp1960'); writeFileSync(t, s); renameSync(t, u); };
if (process.argv.includes('--undo')) { const was = JSON.parse(readFileSync(keep, 'utf8')); for (const [f, { before, after }] of Object.entries(was)) if (readFileSync(at(f), 'utf8') !== after) { console.log(`Не тронуто: ${f} с тех пор меняли, верни 1960 год вручную`); } else { put(at(f), before); console.log('возвращено', f); } process.exit(); }
const plan = EDITS.map(([f]) => { const before = readFileSync(at(f), 'utf8'); return { f, before, after: patched(f, before) }; }), todo = plan.filter((p) => p.after !== p.before);
for (const p of plan) console.log(p.after === p.before ? 'уже есть ' : 'изменится', p.f);
if (!process.argv.includes('--write')) { console.log('Проба, ничего не записано. Записать: --write'); process.exit(); }
if (!existsSync(at('public/y1960/town.json.gz')) && !process.argv.includes('--before-build')) { console.log('Нет public/y1960: включай вместе с общей сборкой, ключ --before-build'); process.exit(1); }
writeFileSync(keep, JSON.stringify(Object.fromEntries(todo.map(({ f, before, after }) => [f, { before, after }])))); for (const p of todo) put(at(p.f), p.after); console.log(`Записано файлов: ${todo.length}`);
