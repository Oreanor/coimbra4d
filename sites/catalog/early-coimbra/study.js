'use strict';
const kingdom = typeof kingdomPlans !== 'undefined';
const medieval = typeof medievalPlans !== 'undefined';
const { plans, marks } = medieval ? medievalPlans : kingdom ? kingdomPlans : earlyPlans;
const byId = id => document.getElementById(id);
const names = {
  'rua-borges-carneiro-900': 'Rua Borges Carneiro',
  'rua-do-cabido-900': 'Rua do Cabido',
  'rua-dos-coutinhos-900': 'Rua dos Coutinhos',
  'rua-fernandes-tomas-900': 'Rua Fernandes Tomás',
  'rua-joaquim-antonio-de-aguiar-900': 'Rua Joaquim António de Aguiar',
  'rua-larga-velha-900': 'Rua Larga',
  'rua-de-sao-joao-velha-900': 'Rua de São João',
  'rua-de-sobre-ribas-900': 'Rua de Sobre Ribas',
  'rua-do-loureiro-900': 'Rua do Loureiro',
  'travessa-do-paco-do-bispo-900': 'Travessa do Paço do Bispo',
  'via-olisipo-bracara': 'Дорога на север',
  'rua-da-ilha-900': 'Rua da Ilha',
  'rua-do-norte-900': 'Rua do Norte',
  'rua-de-sao-salvador-900': 'Rua de São Salvador',
  'rua-de-sao-cristovao-900': 'Rua de São Cristóvão',
  'caminho-da-porta-ferrea-900': 'Caminho da Porta Férrea',
  'rua-jose-falcao-900': 'Rua José Falcão',
  'rua-de-sao-pedro-velha-900': 'Rua de São Pedro',
  'rua-dos-militares-900': 'Rua dos Militares',
  'rua-dos-apostolos-900': 'Rua dos Apóstolos',
  'rua-ferreira-borges-900': 'Rua Ferreira Borges',
  'rua-dos-estudos-velha-900': 'Rua dos Estudos',
  'rua-da-estrela-900': 'Rua da Estrela',
  'rua-visconde-da-luz-900': 'Rua Visconde da Luz',
  'couraca-da-estrela-1132': 'Couraça da Estrela',
  'caminho-do-porto': 'Caminho do Porto',
  'rua-de-quebra-costas-900': 'Quebra-Costas',
};
const street = p => medieval ? medievalName(p.streets[0]) : names[p.streets[1]] || p.streets[1];
const houseNames = { court: 'с двором', house: 'дом', shop: 'с лавкой', room: 'без двора', tower: 'башня', domus: 'домус', taberna: 'таберна' };
const typeOf = h => houseNames[h.kind] || h.kind;
const num = n => n.toLocaleString('ru', { maximumFractionDigits: 2 });
const d = ring => 'M' + ring.join('L');
const polygon = ring => d(ring) + 'Z';
const shared = p => p.match === 'план';
const keys = medieval ? '45' : kingdom ? '34' : '123';
const bySeed = seed => marks.findIndex(p => p.seed === Number(seed));
const map = byId('map'), select = byId('plot'), buttons = document.querySelectorAll('[data-year]');
let current = bySeed(location.hash.slice(1)), phase = plans.length - 1, closeUp = false;
if (current < 0) current = Math.max(0, bySeed(medieval ? 220679526 : kingdom ? 1066308798 : 532076055));

if (medieval) {
  for (const kind of phases1500) byId(kind).textContent = marks.filter(m => m.how === kind).length;
  byId('filter').onchange = () => {
    const first = marks.findIndex(inSelection);
    if (first < 0) byId('filter').value = 'all';
    select.options.length = 0;
    options();
    choose(Number(select.options[0].value));
  };
} else if (kingdom) {
  for (const kind of ['whole', 'yard', 'both', 'half']) byId(kind).textContent = marks.filter(m => m.how === kind).length;
} else {
  const n = marks.filter(shared).length;
  byId('n3').textContent = n;
  byId('n2').textContent = marks.length - n;
}
function inSelection(p) {
  if (!medieval) return true;
  const value = byId('filter').value;
  return value === 'all' || value === p.how || (value === 'flagged' && p.next.length && p.flags.length) ||
    (value === 'quarry' && p.quarry) || inReview(p,value);
}
function markNumber(p,i) {
  const item=p.inspected?.individual;
  return item && ['manual','revisit','open'].includes(byId('filter').value) ? '№ '+item.n : String(i+1);
}
function options() {
  const rows=marks.map((p,i)=>({p,i})).filter(({p})=>inSelection(p));
  if (medieval && ['manual','revisit','open'].includes(byId('filter').value))
    // (a house flagged after the reviews has no number of its own: it goes last)
    rows.sort((a,b)=>(a.p.inspected.individual?.n??1e3)-(b.p.inspected.individual?.n??1e3));
  for (const {p,i} of rows) select.add(new Option(markNumber(p,i) + ' · ' + street(p), i));
}
if (medieval) {
  const requested = new URLSearchParams(location.search).get('filter');
  const filter = byId('filter');
  if (requested && Array.from(filter.options).some(option => option.value === requested)) {
    filter.value = requested;
    if (!inSelection(marks[current])) current = marks.findIndex(inSelection);
    if (current < 0) { filter.value = 'all'; current = 0; }
  }
}
options();

function kingdomMark(p, i) {
  const houses = phase === 0 ? [p.old] : p.next;
  const paths = houses.map(h => '<path class="mark ' + p.how + (i === current ? ' active' : '') +
    '" data-index="' + i + '" d="' + polygon(h.ring) + '"><title>' +
    markNumber(p,i) + ' · ' + street(p) + ' · ' + h.seed + '</title></path>' +
    (h.yard ? '<path class="court" d="' + polygon(h.yard) + '"/>' : '')).join('');
  if (phase === 0) return paths;
  if (p.how === 'half') return '<path class="remnant" d="' + polygon(p.old.ring) + '"/>' + paths;
  if (p.how === 'both') {
    const [, front, back] = p.next[0].ring;
    return paths + '<path class="split" d="' + d([front, back]) + '"/>';
  }
  return paths;
}

function kingdomInfo(p) {
  const status = {
    whole: 'Сохранили контур дома. Проёмы и крышу построили заново.',
    yard: 'Двор и наружные стены остались на тех же линиях. С улицы виден новый фасад.',
    both: 'По границам прежнего участка поставили два дома. Общая стена соединяет середины фасада и задней границы.',
    half: 'Участок разделён. Привязка сохранилась только для одной половины. Судьба второй неизвестна.',
  };
  byId('status').textContent = p.seed===1013730996 ?
    'Сохранили участок. В 1185 году стена отступила на 5,64 мм у соседней половины участка 120881543.' : status[p.how];
  byId('levels').innerHTML = [p.old, ...p.next].map((h, i) =>
    '<tr class="' + (phase === Math.min(i, 1) ? 'active' : '') + '"><th>' + (i ? 1185 : 1000) +
    '</th><td>' + typeOf(h) + '</td><td>' + num(h.w) + '</td><td>' + h.floors + '</td><td>' + num(h.floor) + '</td></tr>').join('');
  byId('later').innerHTML = typeof to1500 === 'undefined' ? '' : (to1500[p.seed] ?? []).map((s, i, a) =>
    '<a href="medieval.html#' + s + '">К 1500 году' + (a.length > 1 ? ' · дом ' + (i + 1) : '') + ' →</a>').join(' · ');
  if(p.seed===1013730996) byId('later').innerHTML+='<a href="../facts/coimbra-1185-1500-36.md#n45">Поправка стены у № 45 →</a>';
  byId('prior').innerHTML = p.from650 ? '<a href="index.html#' + p.seed + '">Контур 1000 года встречается и в ' +
    (p.from100 ? '100 и 650 годах' : '650 году') + ' →</a>' : '';
}

function draw() {
  const town = plans[phase], selected = marks[current], [x, z] = selected.at;
  const scale = closeUp ? (medieval && selected.inspected ? 12 : 5) : 1;
  const frame = medieval ? [-700, -530, 1260, 930] : kingdom ? [-540, -351, 944, 696] : [-430, -225, 724, 534];
  const view = closeUp ? [x - 362 / scale, z - 267 / scale, 724 / scale, 534 / scale] : frame;
  map.setAttribute('viewBox', view.join(' '));
  byId('scale').style.width = (10000 / scale / view[2]) + '%';
  byId('scale').textContent = (100 / scale) + ' м';
  const lines = town.streets.map(s => s.kind === 'square' || s.band
    ? '<path fill="#fffdf7" d="' + polygon(s.band || s.line) + '"/>'
    : '<path stroke="#fffdf7" stroke-width="' + s.width + '" d="' + d(s.line) + '"/>').join('');
  const chosen = town.streets.find(s => s.id === selected.streets[phase === plans.length - 1 ? 1 : 0]);
  const markers = marks.map((p, i) => {
    if (medieval) return inSelection(p) ? medievalMark(p, i) : '';
    if (kingdom) return kingdomMark(p, i);
    const ghost = phase === 0 && !shared(p);
    const cls = (shared(p) ? 'three' : 'two') + (ghost ? ' ghost' : '') + (i === current ? ' active' : '');
    return '<path class="mark ' + cls + '" data-index="' + i + '" d="' + polygon(p.phases[1].ring) +
      '"><title>' + (i + 1) + ' · ' + street(p) + ' · ' + p.seed + '</title></path>';
  }).join('');
  const radius = 16 / scale;
  const pin = '<circle cx="' + x + '" cy="' + z + '" r="' + radius +
    '" fill="none" stroke="#382c1e" stroke-width="1.5" vector-effect="non-scaling-stroke" pointer-events="none"/>';
  const quarry = medieval && phase && selected.quarry;
  map.innerHTML = (quarry ? '<path d="' + polygon(medievalPlans.quarry) +
    '" fill="#e7c288" stroke="#99652a" stroke-width="1.2"><title>Педрейра · условная граница</title></path>' : '') +
    '<g fill="none" stroke-linejoin="round" stroke-linecap="round">' + lines +
    (chosen ? '<path d="' + d(chosen.line) + '" stroke="#bd8f42" stroke-width="1.15"/>' : '') +
    '<path d="' + town.walls.map(d).join('') + '" stroke="#523930" stroke-width="2.2"/></g>' +
    '<path d="' + town.houses.map(polygon).join('') + '" fill="#cfc5ac" stroke="#f8f6e8" stroke-width=".34" fill-rule="nonzero"/>' +
    '<g fill="#a49778" stroke="#6b5b43" stroke-width=".5">' + town.buildings.map(r => '<path d="' + polygon(r) + '"/>').join('') +
    '</g>' + markers + (closeUp ? '' : pin) + (medieval ? reviewOverlay(selected) : '');
  byId('caption').textContent = town.year + ' год · ' + town.houses.length + ' рядовых домов в модели. Золотом показана выбранная улица.' +
    (quarry ? ' Охрой выделены предполагаемые границы каменоломни.' : '') +
    (medieval ? (phase ? ' Пунктиром показаны участки без подтверждённой пары.' : ' Цвет показывает изменение к 1500 году.') : kingdom ? (phase === 1 ? ' Пунктиром отмечена вторая половина без установленной связи.' : ' Цвет показывает дальнейшее изменение участка.') :
      phase === 0 ? ' Оранжевый пунктир показывает для сравнения контуры 650 года.' : '');
  buttons.forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.year) === phase));
  byId('zoom').textContent = closeUp ? 'Весь центр' : 'Приблизить участок';
  select.value = String(current);
  byId('name').textContent = street(selected);
  const rows = [['Ключ участка', selected.seed], ['Фасад × глубина', num(selected.w) + ' × ' + num(selected.d) + ' м'],
    ['Восток / юг', num(x) + ' / ' + num(z) + ' м'], ['Азимут фасада', num(selected.turn) + '°']];
  byId('values').innerHTML = rows.map(([k, v]) => '<dt>' + k + '</dt><dd>' + v + '</dd>').join('');
  if (medieval) return medievalInfo(selected);
  if (kingdom) return kingdomInfo(selected);
  byId('later').innerHTML = typeof to1185 !== 'undefined' && to1185.includes(selected.seed)
    ? '<a href="kingdom.html#' + selected.seed + '">Что стало с этим участком в 1185 году →</a>' : '';
  byId('status').textContent = ({
    'план': 'Контур и линия фасада совпадают во всех трёх срезах.',
    'фасад': 'В 100 году совпадает привязка фасада. План изменён к 650 году и повторён в 1000.',
    'сдвиг': 'В 100 году тот же ключ относится к смещённому дому. План совпадает с 650 года.',
    'без пары': 'Для 100 года пары по ключу нет. В 650 и 1000 годах план участка совпадает.',
  })[selected.match];
  byId('levels').innerHTML = selected.phases.map((p, i) =>
    '<tr class="' + (i === phase ? 'active' : '') + '"><th>' + plans[i].year + '</th>' +
    (p ? '<td>' + typeOf(p) + '</td><td>' + p.floors + '</td><td>' + num(p.floor) + '</td>' : '<td colspan="3">нет пары</td>') + '</tr>').join('');
}

function choose(i) {
  const direction = i < current ? -1 : 1;
  current = (i + marks.length) % marks.length;
  while (!inSelection(marks[current])) current = (current + direction + marks.length) % marks.length;
  draw();
  location.hash = String(marks[current].seed);
}
select.onchange = () => choose(Number(select.value));
function moveSelection(direction) {
  if (!medieval) return choose(current+direction);
  const rows=Array.from(select.options,option=>Number(option.value));
  choose(rows[(rows.indexOf(current)+direction+rows.length)%rows.length]);
}
byId('next').onclick = () => moveSelection(1);
byId('prev').onclick = () => moveSelection(-1);
byId('zoom').onclick = () => { closeUp = !closeUp; draw(); };
map.onclick = event => {
  const mark = event.target.closest('[data-index]');
  if (mark) choose(Number(mark.dataset.index));
};
buttons.forEach(b => b.onclick = () => { phase = Number(b.dataset.year); draw(); });
window.addEventListener('keydown', e => {
  if (e.target === select || e.altKey || e.ctrlKey || e.metaKey || e.key.length !== 1 || !keys.includes(e.key)) return;
  phase = keys.indexOf(e.key);
  draw();
});
window.addEventListener('hashchange', () => {
  const i = bySeed(location.hash.slice(1));
  if (i >= 0 && i !== current) {
    if (!inSelection(marks[i])) { byId('filter').value = 'all'; select.options.length = 0; options(); }
    current = i; draw();
  }
});
draw();
