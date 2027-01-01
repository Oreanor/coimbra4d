// npm run house -- 2828 [house-1255028403 …] [--look] [--json]
// All that is known of a house in one short page: what to look at, what the model holds and by what right, the survey,
// the sources and the neighbours. --look also draws the model from four sides. A stale record is worked out anew first.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { OUT, townWarning, wholeStamp } from './houseStamp.mjs';

const args = process.argv.slice(2), asked = args.filter(a => !a.startsWith('--'));
if (!asked.length) { console.error('Назови дом: npm run house -- 2828 или house-1255028403'); process.exit(1); }
const FORM = { flat: 'плоская', gable: 'двускатная', hip: 'вальмовая', shed: 'односкатная', mixed: 'сложная' };
const FLOORS = { street: 'этажи с улицы', map: 'этажи по карте', guess: 'этажи по оценке' }, HAS = { yes: 'есть', small: 'дом мал для расчёта', few: 'мало точек', outside: 'за краем снимка', shade: 'тень или зелень' };
const roof = r => r ? FORM[r.form] + (r.levels ? ', разные уровни' : '') + (r.ridge === null ? '' : `, конёк ${r.ridge}°`) + (r.slope ? `, уклон ${r.slope}°` : '') : 'мало точек';
const cut = (s, n) => s && s.length > n ? s.slice(0, n) + '…' : s;

function page(r, fresh) {
  const { model: m, roof: q, sources: s, views: v } = r, lines = [];
  const put = (name, value) => { if (value !== undefined && value !== null && value !== '' && !(Array.isArray(value) && !value.length)) lines.push(`**${name}.** ${Array.isArray(value) ? value.join('; ') : value}`); };
  lines.push(`# №${r.no} · ${r.id}${r.street ? ' · ' + r.street : ''}`);
  put('Статус', `${r.status}${r.due ? ', ' + r.due : ''}${fresh ? ', запись пересчитана сейчас' : ''}`);
  put('Место', `${r.lat}, ${r.lng}${r.streetAway === undefined ? '' : `, улица взята как ближайшая с именем, до её края ${r.streetAway} м`}`);
  if (r.known) put('Исходные данные', [FLOORS[r.known.floors], `год постройки, надёжность ${r.known.age ?? '—'} (A точно, E догадка)`, `LiDAR: ${HAS[r.known.lidar]}`, `ортофото: ${HAS[r.known.ortho]}`, r.known.view ? 'вид с улицы есть' : 'вида с улицы нет']);
  put('Смотреть сначала', r.flags.length ? r.flags.map(f => f.text) : 'машинные проверки расхождений не нашли, осмотр всё равно нужен');
  put('Чего не хватает', r.needs);
  put('В модели предположительно', r.guessed);
  put('Модель', `${m.kind}, ${m.floors} эт., пол ${m.floor} м, ${m.w} × ${m.d} м, построен ${m.built}${m.age ? ` (${m.age.slice(0, 3).join(', ')})` : ''}`);
  put('Крыша', `LiDAR 2024 — ${roof(q.laser)}; модель — ${roof(q.model)}`);
  if (q.mae !== undefined) put('Высоты', `LiDAR ${q.laserLow}–${q.laserHigh} м, модель ${q.modelLow}–${q.modelHigh} м, обычное расхождение ${q.mae} м, у 10 % точек больше ${q.p90} м`);
  if (q.photo) put('Ортофото 2025', `средний цвет крыши rgb(${q.photo.rgb}), черепичных точек ${Math.round(q.photo.red * 100)} %, в модели ${Math.round(q.photo.modelRed * 100)} %`);
  if (r.openings) put('Проёмы', r.openings.manual ? 'дом со своей моделью, стыки смотреть в сцене' : `проверено ${r.openings.checked}, внутри соседа ${r.openings.hidden ?? 0}, под вопросом ${r.openings.candidates.length}` + r.openings.candidates.slice(0, 6).map(c => ` · стена ${c.edge}, этаж ${c.floor}, ${c.u} м, сосед house-${c.neighbour}`).join(''));
  if (m.front) put('Фасад в модели', '`' + cut(JSON.stringify(m.front), 900) + '`');
  if (v?.at) put('Точка съёмки', `${v.at} (${v.street}), снимки ${v.photos.join(', ') || 'без даты'}`);
  put('Соседи', r.beside.map(n => '№' + n));
  if (v?.panoramas.length) lines.push('\n## Панорамы', ...v.panoramas.map(p => `- ${p.at}, ${p.month}. ${cut(p.label, 300)}`));
  const journal = [...s.journal.sure.map(it => ['', it]), ...s.journal.maybe.map(it => ['по номеру, проверь · ', it])];
  if (journal.length) lines.push(`\n## Журнал источников · ${journal.length}`, ...journal.slice(-25).map(([mark, it]) => `- ${mark}строка ${it.line} · ${it.source} · ${it.where || it.purpose}. ${cut(it.result, 260)}`));
  const files = new Map();
  for (const [sure, list] of [[1, s.pages.sure], [0, s.pages.maybe]]) for (const it of list) { const f = files.get(it.file) ?? { sure: 0, at: [] }; f.sure ||= sure; f.at.push(it.line); files.set(it.file, f); }
  if (files.size) lines.push('\n## Досье', ...[...files].sort((a, b) => b[1].sure - a[1].sure).slice(0, 25).map(([f, it]) => `- ${f}:${it.at.slice(0, 5).join(',')}${it.sure ? '' : ' (по номеру, проверь)'}`));
  return lines.join('\n');
}

/** Front left, front right, behind and above, with the neighbours pale. */
async function look(r, file) {
  const [{ default: sharp }, { MeshKit }, { buildHouse }, { PALETTE }, { camera, rgb }] = await Promise.all([import('sharp'),
    import('../../src/world3d/landmarks/meshKit.ts'), import('../../lib/town/houses.ts'), import('../../lib/town/palette.ts'), import('./raster.mjs')]);
  const width = 640, height = 480, { h } = r, middle = o => [0, 1].map(k => { const v = o.outline.map(p => p[k]); return (Math.min(...v) + Math.max(...v)) / 2; });
  const [x, z] = middle(h), parts = [[h, true], ...r.beside.map(o => [o.h, false])].map(([it, own]) => {
    const kit = new MeshKit(); buildHouse(kit, it, 2026, 0);
    const [a, b] = middle(it);
    return { own, off: [a - x, b - z], lists: [...kit.finish()].map(([key, geometry]) => { const p = geometry.getAttribute('position'), list = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) list.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3); const c = rgb(PALETTE[key] ?? '#ff00ff'); return [list, own ? c : c.map(v => Math.round(v * 0.35 + 150))]; }) };
  });
  const tall = Math.max(r.roofTop ?? 0, h.floor + h.floors * 3) - h.floor, size = Math.max(h.w, h.d, tall), R = size * 1.7, turn = h.turn * Math.PI / 180, sheet = [];
  const flat = []; for (let a = -8; a < 8; a++) for (let b = -8; b < 8; b++) { const s = R / 3, q = (i, j) => [x + (a + i) * s, h.floor - 0.6, z + (b + j) * s]; flat.push(...q(0, 0), ...q(0, 1), ...q(1, 1), ...q(0, 0), ...q(1, 1), ...q(1, 0)); }
  // The front looks along (sin, -cos) of the turn. A neighbour between the eye and the house is left out of that view.
  const front = [Math.sin(turn), -Math.cos(turn)], right = [front[1], -front[0]];
  for (const [side, ahead, up] of [[-0.7, 0.9, 0.35], [0.7, 0.9, 0.35], [0.5, -0.9, 0.6], [0.05, 0.25, 1.3]]) {
    const way = [0, 1].map(k => front[k] * ahead + right[k] * side), long = Math.hypot(...way);
    const c = camera({ eye: [x + way[0] * R, h.floor + up * R + tall * 0.3, z + way[1] * R], aim: [x, h.floor + tall * 0.45, z], fov: 48, width, height, haze: 1e6 });
    c.see(flat, [150, 160, 112]);
    for (const { own, off, lists } of parts) if (own || up > 1 || (off[0] * way[0] + off[1] * way[1]) / long < 1) for (const [list, colour] of lists) c.see(list, colour);
    sheet.push(await sharp(Buffer.from(c.pixels.buffer), { raw: { width, height, channels: 3 } }).png().toBuffer());
  }
  await sharp({ create: { width: width * 2 + 6, height: height * 2 + 6, channels: 3, background: '#fff' } })
    .composite(sheet.map((input, i) => ({ input, left: (i % 2) * (width + 6), top: Math.floor(i / 2) * (height + 6) }))).png().toFile(file);
}

const seedOf = name => Number(/^house-(\d+)$/.exec(name)?.[1] ?? NaN), is = (name, no, seed) => seed === seedOf(name) || String(no) === name;
mkdirSync(OUT, { recursive: true });
const pictures = args.includes('--look'), file = OUT + '/summary.json';
const kept = existsSync(file) && JSON.parse(readFileSync(file, 'utf8')).whole === wholeStamp()
  ? readFileSync(OUT + '/2026.jsonl', 'utf8').split('\n').filter(l => asked.some(a => l.startsWith(`{"no":${a},`) || l.includes(`"id":"${a}"`))).map(l => JSON.parse(l)) : null;
const old = townWarning();
if (old) console.error(old + '\n');
let slow, absent;
if (!kept || pictures) {
  const [checks, { houseSources }] = await Promise.all([import('./houseChecks.mjs'), kept ? {} : import('./houseSources.mjs')]);
  const old = OUT + '/measured.json';
  slow = { ...checks, rows: checks.readHouses(), sources: houseSources?.(), measured: existsSync(old) ? new Map(JSON.parse(readFileSync(old, 'utf8'))) : new Map() };
}
for (const name of asked) {
  let it = kept?.find(r => is(name, r.no, Number(r.id.slice(6)))), fresh = false;
  const row = slow?.rows.find(r => is(name, r.no, r.h.seed));
  if (!it && row && !kept) {
    const old = slow.measured.get(row.no);
    fresh = old?.stamp !== row.stamp;
    it = slow.record(row, fresh ? slow.measure([row]).get(row.no) : old, slow.sources);
  }
  if (!it) {
    absent ??= (await import('./houseChecks.mjs')).absentHouses();
    const gone = absent.find(r => is(name, r.no, Number(r.id.slice(6))));
    console.error(`${name}: в сборке 2026 года нет такого дома` + (gone ? `. Он есть в списке сверки (${gone.street}, ${gone.status}), ближайший памятник ${gone.monument} в ${gone.metres} м. Проверь, построен ли он как памятник или пропущен` : ''));
    process.exitCode = 1;
    continue;
  }
  console.log(args.includes('--json') ? JSON.stringify(it) : page(it, fresh));
  if (pictures) {
    const picture = `${OUT}/${row.no}-${row.stamp}.png`;
    if (!existsSync(picture)) await look({ ...row, roofTop: it.roof.modelHigh }, picture);
    console.log(`\nВид модели с четырёх сторон: ${picture}`);
  }
}
