// The page and the table for the courtyard walk, from wishes.tsv and points.json. Run from the project root after points.mjs.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
if (!process.argv.includes('--renumber')) throw Error('The numbers of the places are fixed: photographs are labelled with them (ticket 1047).');
const here = 'sites/coimbra-timeline/dossiers/today/yard-walk/';
const json = (f) => JSON.parse(readFileSync(f, 'utf8')), unpack = (f) => JSON.parse(gunzipSync(readFileSync(f)));
const out = unpack('data/outlines.json.gz'), town = unpack('public/today/town.json.gz'), { points, none } = json(here + 'points.json');
const wishes = new Map(readFileSync(here + 'wishes.tsv', 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split('\t')).map(([no, what, from]) => [+no, { what, from }]));
const audit = new Map(json('sites/coimbra-timeline/next/codex-centre/audit.json').houses.map((h) => [h.no, h]));
const tickets = readdirSync('data/tickets', { recursive: true }).filter((f) => /\d{4}\.json$/.test(f)).map((f) => json('data/tickets/' + f));
const street = (no) => audit.get(no)?.street || (tickets.find((t) => t.houses?.includes(no))?.title ?? 'Коимбра').split(/ · |, /)[0];
const rings = out.houses.map((r) => { const p = []; for (let i = 3; i < r.length; i += 2) p.push([r[i] / 10, r[i + 1] / 10]); return p; });
const mid = (r) => r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);
const ref = audit.get(4); // the same straight conversion the audit uses
const geo = (x, z) => [(ref.lat - (z - ref.at[1]) * 8.983255e-6).toFixed(6), (ref.lng + (x - ref.at[0]) * 1.1760662e-5).toFixed(6)];
const link = (x, z) => 'https://www.google.com/maps/search/?api=1&amp;query=' + geo(x, z).join('%2C');
const names = new Map(json('data/street-names.json').streets.flatMap((n) => (n.now ? (n.lines ?? []).map((l) => [l, n.now]) : [])));
const area = (no) => { const z = out.zones[out.houses[no][2]], [x, y] = mid(rings[no]);
  if (Math.hypot(x + 150, y) > 760 && z !== 'santaclara') return 'Дальше от центра';
  return { baixa: 'Байша', erva: 'Байша', riverside: 'Байша', sofia: 'Байша', alta: 'Верхний город и склон', hill: 'Верхний город и склон', montarroio: 'Монтарройю', santaclara: 'Санта-Клара' }[z] ?? 'Республика и восток'; };
const order = ['Байша', 'Монтарройю', 'Верхний город и склон', 'Республика и восток', 'Санта-Клара', 'Дальше от центра'];
const groups = order.map((name) => ({ name, points: points.filter((p) => area(p.see[0].no) === name) })).filter((g) => g.points.length);
let n = 0;
for (const g of groups) { // nearest next, from the north-west; closed yards after all the others
  const rest = [...g.points], path = []; let at = [Math.min(...rest.map((p) => p.x)), Math.min(...rest.map((p) => p.z))];
  while (rest.length) { rest.sort((a, b) => b.open - a.open || Math.hypot(a.x - at[0], a.z - at[1]) - Math.hypot(b.x - at[0], b.z - at[1])); const p = rest.shift(); at = [p.x, p.z]; p.n = ++n; path.push(p); }
  g.points = path;
}
const wanted = new Set(wishes.keys()), esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const kind = (p) => (p.street ? ['street', 'видно с улицы'] : p.open ? ['open', 'есть проход между домами'] : ['shut', 'двор закрыт домами']);
const f1 = (v) => +v.toFixed(1);
function map(box, pts, k, label) { // k: size of a mark in metres
  const [x0, z0, x1, z1] = box, inside = (r) => r.some(([x, z]) => x > x0 && x < x1 && z > z0 && z < z1);
  const path = (list) => list.map((r) => 'M' + r.map((p) => p.map(f1).join(' ')).join('L') + 'z').join('');
  const near = rings.map((r, no) => [r, no]).filter(([r]) => r.length > 2 && inside(r)), here = new Set(pts.flatMap((p) => p.see.map((s) => s.no)));
  const shown = label ? wanted : here;
  let s = `<svg viewBox="${f1(x0)} ${f1(z0)} ${f1(x1 - x0)} ${f1(z1 - z0)}" role="img" aria-label="Карта, север вверху"><path class="h" d="${path(near.filter(([, no]) => !shown.has(no)).map((v) => v[0]))}"/><path class="w" d="${path(near.filter(([, no]) => shown.has(no)).map((v) => v[0]))}"/>`;
  const done = new Set(), put = [], size = label ? k * 0.85 : 2.6;
  for (const l of town.streets) { const name = names.get(l.id); if (!name || done.has(name)) continue;
    let top = null; for (let i = 0; i + 1 < l.line.length; i++) { const [a, b] = [l.line[i], l.line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (c[0] > x0 + 4 * k && c[0] < x1 - 4 * k && c[1] > z0 + k && c[1] < z1 - k && (!top || L > top.L)) top = { L, a, b, c }; }
    if (!top || top.L < 2.4 * k) continue;
    const dir = [(top.b[0] - top.a[0]) / top.L, (top.b[1] - top.a[1]) / top.L], half = name.length * size * 0.27, dots = [-1, -0.5, 0, 0.5, 1].map((v) => [top.c[0] + dir[0] * half * v, top.c[1] + dir[1] * half * v]);
    if (put.some((a) => dots.some((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < size * 1.3)) || pts.some((p) => dots.some((b) => Math.hypot(p.x - b[0], p.z - b[1]) < k))) continue;
    put.push(...dots); done.add(name); let t = (Math.atan2(top.b[1] - top.a[1], top.b[0] - top.a[0]) * 180) / Math.PI; if (t > 90) t -= 180; if (t < -90) t += 180;
    s += `<text class="s" font-size="${f1(size)}" stroke-width="${f1(size * 0.3)}" transform="translate(${top.c.map(f1).join(' ')}) rotate(${t.toFixed(0)})" text-anchor="middle" dy=".3em">${esc(name)}</text>`; }
  for (const p of pts) { const c = kind(p)[0];
    for (const v of p.see) { const [dx, dz] = [v.to[0] - p.x, v.to[1] - p.z], L = Math.hypot(dx, dz) || 1, u = [dx / L, dz / L], e = [p.x + u[0] * Math.max(L, k * 1.25), p.z + u[1] * Math.max(L, k * 1.25)], q = k * 0.42, b = [e[0] - u[0] * q, e[1] - u[1] * q];
      s += `<path class="a ${c}" stroke-width="${f1(k * 0.16)}" d="M${f1(p.x)} ${f1(p.z)}L${b.map(f1).join(' ')}"/><path class="t ${c}" d="M${e.map(f1).join(' ')}L${f1(b[0] - u[1] * q * 0.6)} ${f1(b[1] + u[0] * q * 0.6)}L${f1(b[0] + u[1] * q * 0.6)} ${f1(b[1] - u[0] * q * 0.6)}z"/>`; } }
  for (const p of pts) s += `<g class="m ${kind(p)[0]}"><circle cx="${f1(p.x)}" cy="${f1(p.z)}" r="${f1(k * 0.72)}" stroke-width="${f1(k * 0.12)}"/><text x="${f1(p.x)}" y="${f1(p.z)}" dy=".35em" font-size="${f1(k * (p.n > 99 ? 0.68 : 0.85))}" text-anchor="middle">${p.n}</text></g>`;
  return s + '</svg>';
}
const frame = (pts, pad) => { const xs = pts.flatMap((p) => [p.x, ...p.see.map((s) => s.to[0])]), zs = pts.flatMap((p) => [p.z, ...p.see.map((s) => s.to[1])]); return [Math.min(...xs) - pad, Math.min(...zs) - pad, Math.max(...xs) + pad, Math.max(...zs) + pad]; };
const parts = (pts) => { const [x0, z0, x1, z1] = frame(pts, 25), w = x1 - x0, h = z1 - z0; // long districts are cut into readable sheets
  const nx = Math.max(1, Math.round(w / 330)), nz = Math.max(1, Math.round(h / 330)), list = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const inside = pts.filter((p) => Math.min(nx - 1, Math.floor(((p.x - x0) / w) * nx)) === i && Math.min(nz - 1, Math.floor(((p.z - z0) / h) * nz)) === j); if (inside.length) list.push(inside); }
  return list; };
const word = (v, a, b, c) => `${v} ${v % 10 === 1 && v % 100 !== 11 ? a : v % 10 > 1 && v % 10 < 5 && (v % 100 < 10 || v % 100 > 20) ? b : c}`;
const side = (dx, dz) => ['восток', 'юго-восток', 'юг', 'юго-запад', 'запад', 'северо-запад', 'север', 'северо-восток'][(Math.round(Math.atan2(dz, dx) / (Math.PI / 4)) + 8) % 8];
const where = (p) => [...new Set(p.see.map((s) => street(s.no)))].slice(0, 2).join(' / ');
const card = (p) => { const [c, text] = kind(p), box = [p.x - 27, p.z - 27, p.x + 27, p.z + 27];
  return `<article id="p${p.n}" class="${c}"><h3><b>${p.n}</b> ${esc(where(p))}</h3><p class="k">${text}</p>${map(box, [p], 4.6)}<ul>${p.see.map((s) => `<li>${side(s.to[0] - p.x, s.to[1] - p.z)}, ${s.m} м: ${esc(wishes.get(s.no).what)} <small>№ ${s.no}</small></li>`).join('')}</ul><p><a href="${link(p.x, p.z)}">Открыть точку в картах</a></p><label><input type="checkbox" data-n="${p.see.map((s) => s.no).sort((a, b) => a - b).join('-')}"> Снято</label></article>`; };
const big = [
  ['Математический факультет', 206.9, 170.7, 'нижний ярус за столбами: что за ними, насколько отступает стена'],
  ['Капелла Сан-Мигел', -57.9, 183.7, 'двор за капеллой, с земли'],
  ['Сакристия Нового собора', 72.8, -28.6, 'двор ризницы'],
  ['Колокольня Старого собора', -123.9, 82.9, 'двор за башней и подпорные стены вокруг него'],
  ['Коллегия Colégio Novo', -199.3, -103.3, 'внутренние дворы'],
  ['Коллегия Espírito Santo, Rua da Sofia', -374.4, -372.7, 'оба двора вдоль и вид от Rua do Carmo'],
  ['Дворец правосудия', -535.2, -586, 'двор изнутри, чаша, цвет стен'],
  ['Казарма Санта-Ана', 562, 426.9, 'двор вблизи. Снимать только с разрешения'],
];
const count = (f) => points.filter(f).length, houses = (f) => points.filter(f).reduce((s, p) => s + p.see.length, 0);
const opened = (p) => p.open, shut = (p) => !p.open;
const best = groups.flatMap((g) => g.points).filter((p) => p.open && p.see.length >= 3).sort((a, b) => b.see.length - a.see.length || a.n - b.n);
const css = 'body{margin:0 auto;max-width:1100px;padding:20px 16px 60px;font:17px/1.5 "Segoe UI",system-ui,sans-serif;color:#22303c;background:#fff}h1{font-size:28px;line-height:1.2;margin:0 0 8px}h2{font-size:24px;margin:48px 0 10px}h3{font-size:19px;line-height:1.3;margin:0}h3.part{margin:32px 0 0;font-size:21px}h3 b{display:inline-block;min-width:32px;height:32px;line-height:32px;text-align:center;border-radius:16px;background:var(--c);color:#fff;margin-right:6px}svg{width:100%;height:auto;max-height:90vh;display:block;background:#fbfaf6;border:1px solid #e4e0d6;border-radius:8px;margin:8px 0}.sheet{margin:14px 0}.list{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:32px 22px;margin-top:24px}p{margin:8px 0}ul{margin:8px 0;padding-left:20px}a{color:#a3154b}small{color:#5c6770;white-space:nowrap}label{display:inline-flex;gap:8px;align-items:center;min-height:44px}input{width:22px;height:22px}article:has(:checked){opacity:.5}.open{--c:#c2185b}.street{--c:#1565a8}.shut{--c:#5b6168}.k{color:var(--c);font-weight:600;margin:4px 0}.h{fill:#dcd8cd;stroke:#fff;stroke-width:.4}.w{fill:#ffb74d;stroke:#d67f00;stroke-width:.4}.a{fill:none;stroke:var(--c)}.t{fill:var(--c)}.m circle{fill:var(--c);stroke:#fff}.m text{fill:#fff;font-weight:700}.s{fill:#33475b;stroke:#fff;paint-order:stroke;font-weight:600}body:has(#only:checked) .shut{display:none}.key b{color:var(--c)}';
const html = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Съёмка дворов · ${word(points.length, 'место', 'места', 'мест')}</title><style>${css}</style></head><body>
<h1>Съёмка дворов: ${word(points.length, 'место', 'места', 'мест')}, ${word(houses(() => true), 'дом', 'дома', 'домов')}</h1>
<p>Кружок показывает, где встать, стрелка — куда снимать. Нужные дома оранжевые. Снимай заднюю стену целиком, от земли до крыши, и общий вид двора.</p>
<p class="key"><b class="open">Розовые</b>: между домами есть проход, ${word(count((p) => p.open && !p.street), 'место', 'места', 'мест')}. <b class="street">Синие</b>: заднюю стену видно с улицы, ${count((p) => p.street)}. <b class="shut">Серые</b>: двор со всех сторон закрыт домами, ${count(shut)}. Туда можно попасть через подъезд или подворотню, если она есть, или снять из окна.</p>
<p>Точки посчитаны по контурам домов, на месте не проверены. Заборов, ворот и замков в данных нет, поэтому и розовый двор может оказаться закрытым. Дворы частные: если висит табличка или закрыта калитка, спроси разрешения.</p>
<p><label><input type="checkbox" id="only"> Скрыть закрытые дворы</label></p>
<p><strong>Начни с этих:</strong> здесь с одного места видно три дома и больше. ${best.map((p) => `<a href="#p${p.n}">${p.n}</a> (${p.see.length})`).join(', ')}.</p>
${groups.map((g) => `<section><h2>${g.name}: ${word(g.points.length, 'место', 'места', 'мест')}</h2>${(g.name === 'Дальше от центра' ? [] : parts(g.points)).map((pts) => { const box = frame(pts, 25); return `<div class="sheet">${map(box, pts, Math.min(9, Math.max(4.5, (box[2] - box[0]) / 46)), true)}</div>`; }).join('')}${[[opened, 'Можно подойти'], [shut, 'Двор закрыт домами']].map(([f, title]) => { const l = g.points.filter(f); return l.length ? `<div class="${f === shut ? 'shut' : ''}"><h3 class="part">${title}: ${l.length}</h3><div class="list">${l.map(card).join('')}</div></div>` : ''; }).join('')}</section>`).join('\n')}
<h2>Дворы больших зданий</h2><ul>${big.map(([a, x, z, b]) => `<li><a href="${link(x, z)}">${a}</a>: ${b}</li>`).join('')}</ul>
<h2>С земли, скорее всего, не снять</h2><p>По карте задняя стена этих домов не выходит на свободное место или выходит в щель: ${word(none.length, 'дом', 'дома', 'домов')}. Поможет вид из окна напротив или сверху.</p><ul>${none.map((no) => `<li><a href="${link(...mid(rings[no]))}">${esc(street(no))}</a>: ${esc(wishes.get(no).what)} <small>№ ${no}</small></li>`).join('')}</ul>
<script>for(const c of document.querySelectorAll('input')){const k='yard-'+(c.dataset.n||c.id);try{c.checked=localStorage[k]==='1'}catch{}c.onchange=()=>{try{localStorage[k]=c.checked?'1':'0'}catch{}}}</script></body></html>`;
writeFileSync(here + 'index.html', html);
const src = (f) => (f.startsWith('тикет') ? f.replace('тикет ', '№') : `[${f.replace('/README.md', '').replace('../', '')}](../${f})`);
writeFileSync(here + 'README.md', `# Съёмка дворов · 2026 · №1047

[Карта и места съёмки](index.html): ${word(points.length, 'место', 'места', 'мест')}, ${word(houses(() => true), 'дом', 'дома', 'домов')}. Ещё ${word(none.length, 'дом', 'дома', 'домов')} с земли, скорее всего, не снять.

- **Откуда список.** Просьбы о виде со двора из досье 2026 года и итогов тикетов, [wishes.tsv](wishes.tsv). Собраны поиском по словам и вычитаны вручную, поэтому отдельная просьба могла не попасть. Просьбы о виде только сверху не включены.
- **Как найдены точки.** [points.mjs](points.mjs) по контурам OpenStreetMap и улицам 2026 года, затем [page.mjs](page.mjs). Место выбирается так, чтобы видеть не меньше 60 % доступной задней стены с расстояния до 20 м.
- **Чего нет в данных.** Заборов, калиток, навесов и перепадов земли. Проход между домами не значит, что туда пускают.
- **Доступ.** С улицы ${count((p) => p.street)} мест (${houses((p) => p.street)} домов), есть проход ${count((p) => p.open && !p.street)} (${houses((p) => p.open && !p.street)}), двор закрыт домами ${count(shut)} (${houses(shut)}).

## Номер точки и дома

Для разбора присланных фото. В скобках сторона от точки и расстояние.

| Точка | Доступ | № в модели | Откуда просьба |
|---|---|---|---|
${groups.flatMap((g) => g.points).map((p) => `| ${p.n} | ${kind(p)[1]} | ${p.see.map((s) => `${s.no} (${side(s.to[0] - p.x, s.to[1] - p.z)}, ${s.m} м)`).join(', ')} | ${[...new Set(p.see.map((s) => src(wishes.get(s.no).from)))].join(', ')} |`).join('\n')}

## Без точки

${none.map((no) => `№${no}`).join(', ')}.
`);
console.log(groups.map((g) => g.name + ' ' + g.points.length).join(', '), '| лучшие', best.length, '| имён улиц', names.size, '|', (html.length / 1e6).toFixed(2), 'МБ', '| без адреса', [...wishes.keys()].filter((no) => street(no) === 'Коимбра').join(' '));
