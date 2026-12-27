// Run from the project root after list.mjs and a staged bake of today (see README).
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { makeAudit } from './audit.mjs';
import { readCentre } from '../../../../scripts/town/seen.mjs';
import { readOutlines, middle, inside } from '../../../../scripts/town/outlines.mjs';
import { outlineSeed } from '../../../../scripts/town/plots.mjs';
import { openings, buildHouse, facadeMaterials } from '../../../../lib/town/houses.ts';
import { MeshKit } from '../../../../src/world3d/landmarks/meshKit.ts';
import { PALETTE } from '../../../../lib/town/palette.ts';

const here = name => new URL(name, import.meta.url);
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const read = file => JSON.parse(gunzipSync(readFileSync(file)));
const stage = 'tmp/centre-preview/today/town.json.gz';
const start = 'tmp/centre-start/town.json.gz';
const town = read(stage), outlines = readOutlines(), rows = readCentre();
const index = t => new Map(t.houses.map(h => [h.seed, h]));
const baseline = here('before.json');
const prior = index(existsSync(start) ? read(start) : json(baseline));
// A plot absent from the first bake can still have an unmodified, dated baseline.
const later = json(here('later-baseline.json')).houses;
for (const h of later) if (!prior.has(h.seed)) prior.set(h.seed,h);
const preview = index(town);
const streets = json(here('houses.json')), all = streets.flatMap(s=>s.houses);
const original = existsSync('tmp/centre-start/houses.json') ? json('tmp/centre-start/houses.json').flatMap(s=>s.houses) : all;
assert.deepEqual(all.map(h=>[h.no,h.at]).sort(),original.map(h=>[h.no,h.at]).sort(),'The house numbers or locations changed');
const matches = (h, at) => h?.outline && Math.hypot(...middle(h.outline).map((v,i) => v - at[i])) < 4;
// Start corners change when another side is chosen as the street front.
// Compare both sets of vertices, independent of the order of the ring.
const errorFrom = (a,b) => Math.max(...a.map(([x,z])=>Math.min(...b.map(([u,v])=>Math.hypot(x-u,z-v)))));
const footprintError = (a,b) => Math.max(errorFrom(a,b),errorFrom(b,a));
const picked = new Map(), pending = [], kit = new MeshKit();
const replaced = new Map();
for (const r of rows) {
  const o = outlines[r.no], seed = outlineSeed(o.m), h = preview.get(seed);
  assert.ok(Math.hypot(o.m[0]-r.at[0], o.m[1]-r.at[1]) < 0.3, 'check outline ' + r.no);
  assert.deepEqual(r.at,original.find(o=>o.no===r.no)?.at,'number or location ' + r.no);
  if (!h) {
    const named = town.monuments.find(m=>m.outline?.length && inside(m.outline,...r.at));
    if (named) { replaced.set(r.no,{r,id:named.id}); continue; }
  }
  if (!matches(h,r.at) || !matches(prior.get(seed),r.at)) { pending.push(r.no); continue; }
  if (r.front && h.front?.from !== 2026) { pending.push(r.no); continue; }
  if (r.front) assert.deepEqual(h.front, {...r.front,from:2026}, 'stale preview ' + r.no);
  assert.ok(Object.values(r.floors).includes(h.floors), 'floor ' + r.no);
  const sides = openings(kit,h,2026);
  for (const [k,face] of Object.entries(r.front?.sides ?? {})) {
    const side = sides[Number(k)], tag = 'corner ' + r.no + ' / ' + k;
    assert.ok(side?.open, tag);
    const counts = [face.ground, ...face.rows].map(row=>row.replaceAll('-', '').replace(/q+/g,'q').length);
    assert.deepEqual(side.floors.map(f=>f.length), counts, tag);
  }
  if (r.front?.reverse) {
    const reverse = r.front.reverse;
    const back = reverse.edge == null ? sides.find(s=>s.face==='back') : sides[reverse.edge];
    if (reverse.edge != null && reverse.rows) {
      assert.deepEqual(back.floors.map(f=>f.length),[reverse.ground,...reverse.rows].map(row=>row.replaceAll('-','').length),'corner on slope '+r.no);
    }
    assert.equal(back?.floors.length,r.floors.up,'upper street '+r.no);
    assert.equal(sides[0].floors.length,r.floors.down,'lower street '+r.no);
    assert.ok(back.levels.every((level,i)=>!i || level > back.levels[i-1]),'level order '+r.no);
  }
  if (r.front?.end) assert.equal(sides.find(s=>s.face===r.front.end)?.floors.flat().length,1,'gable '+r.no);
  if (r.front?.blindSides) assert.ok(sides.slice(1).every(s=>!s.floors.flat().length),'blind side '+r.no);
  const mesh = new MeshKit();
  for (const detail of [0,1,2]) buildHouse(mesh,h,2026,detail);
  for (const [material,vertices] of mesh.parts) {
    assert.ok(PALETTE[material] && vertices.every(Number.isFinite), 'mesh ' + r.no + ' ' + material);
  }
  picked.set(seed,h);
}
const records = new Map();
for (const r of rows) {
  const seed = outlineSeed(outlines[r.no].m);
  if (!picked.has(seed)) continue;
  const before = prior.get(seed), h = picked.get(seed);
  const nearest = before.outline.map(([x,z],i,a) => Math.hypot((x+a[(i+1)%a.length][0])/2-h.at[0],(z+a[(i+1)%a.length][1])/2-h.at[1]));
  const k = nearest.indexOf(Math.min(...nearest));
  const old = openings(kit,before,2026)[k].floors, now = openings(kit,h,2026)[0].floors;
  const differs = (a,b) => a.length !== b.length || a.some((o,j) => Math.abs(o.u-b[j].u)>0.3 || !!o.balcony !== !!b[j].balcony || !!o.rail !== !!b[j].rail || (o.pane==='door') !== (b[j].pane==='door'));
  const axes = !!r.axes && now.some((f,i)=>i>0 && old[i] && differs(f,old[i]));
  const ground = !!r.front?.ground && !!old[0] && differs(now[0],old[0]);
  const plan = outlines[r.no].ring;
  const priorError = footprintError(plan,before.outline), nowError = footprintError(plan,h.outline);
  const restored = priorError > 0.15 && nowError < 0.1;
  const finish = facadeMaterials(h,2026), priorFinish = facadeMaterials(before,2026);
  const decoration = Object.keys(finish).some(key=>finish[key]!==priorFinish[key]);
  records.set(r.no,{r, h, k, axes, ground, restored, decoration, priorError, nowError, old:before.floors, floor:h.floors!==before.floors, before:old.map(f=>f.length), after:now.map(f=>f.length)});
}
const list = [...records.values()], count = f => list.filter(f).length;
if (existsSync(start)) writeFileSync(baseline, JSON.stringify({ houses:rows.map(r=>prior.get(outlineSeed(outlines[r.no].m))).filter(Boolean) }));
const remaining = all.filter(h=>h.state==='todo').length;
const notes = readdirSync(here('seen/')).filter(f=>f.endsWith('.json')).flatMap(f=>json(here('seen/'+f)));
const ask = notes.filter(r=>r.monument), skipped = notes.filter(r=>r.skip);
const referred = new Set(ask.map(r=>r.no));
const done = all.filter(o=>o.state==='seen'||o.state==='codex').length;
const other = all.filter(h=>h.state==='seen'&&!records.has(h.no)).length;
const coelho = json(here('seen/rua-eduardo-coelho.json'));
const coelhoSurvey = coelho.map(r=>records.get(r.no)).filter(Boolean);
const coelhoCount = f => coelhoSurvey.filter(f).length;
const padeiras = json(here('seen/rua-das-padeiras.json'));
const pSurvey = padeiras.map(r=>records.get(r.no)).filter(Boolean);
const pCount = f => pSurvey.filter(f).length;
const pTrees = [[-478,-54.4],[-472,-56.4]];
const maio = json(here('seen/praca-8-de-maio.json'));
const maySurvey = maio.map(r=>records.get(r.no)).filter(Boolean);
const mayCount = f => maySurvey.filter(f).length;
const mayPots = [[-281.8,-237.9],[-281.1,-234.5],[-280.5,-231.1],[-279.9,-227.7]];
const moeda = json(here('seen/rua-da-moeda.json'));
const moedaLots = streets.find(s=>s.street==='Rua da Moeda').houses;
const moedaSurvey = moeda.map(r=>records.get(r.no)).filter(Boolean);
const moedaCount = f=>moedaSurvey.filter(f).length;
const moedaLeft = moedaLots.filter(h=>h.state==='todo').length;
const moedaWest = moedaSurvey.filter(t=>[952,1121,2103,3253,3349,3393,3930,3951,4086,4246,4405,4555,5392,5958,6199].includes(t.r.no));
const westCount = f=>moedaWest.filter(f).length;
const audit=makeAudit({streets,notes,records,prior,preview,replaced,outlines,town});
const direita = json(here('seen/rua-direita.json'));
const direitaLots = streets.find(s=>s.street==='Rua Direita').houses;
const direitaSurvey = direita.map(r=>records.get(r.no)).filter(Boolean);
const direitaCount = f=>direitaSurvey.filter(f).length;
const direitaLeft = direitaLots.filter(h=>h.state==='todo').length;
const direitaIds = new Set([...direitaLots,...direita].map(o=>o.no));
const direitaLog = json(here('audit.json')).houses.filter(o=>direitaIds.has(o.no));
const lines = [
  '# Коимбра · сверка современной модели',
  '',
  '[Журнал по всем домам с поиском и картой](audit.html) · [Машиночитаемые данные](audit.json) · [Правила повторной проверки](AUDIT.md) · [Rua Direita](direita.png) · [Rua da Moeda](moeda.png)',
  '',
  'В новом журнале по панорамам и видам пробной модели подтверждены основные черты видимых фасадов у **'+audit.confirmed+'** домов. Частично проверено — '+(audit.status.partial||0)+'. Ранние записи без отдельного подтверждения — '+(audit.status.recorded||0)+'. Только у ведущей — '+(audit.status.lead||0)+'. Совпадают с данными фасада, этажами и контуром в файле приложения **'+audit.inApp+' из '+audit.added+'** исправленных рядовых домов. Это проверка данных на момент отчёта, а не показ страницы в браузере.',
  '',
  'Крыши учитываются отдельно. В журнале прямо описаны изменения видимых деталей у '+audit.roofEdits+' домов. Вся крыша проверена у '+audit.roofWhole+'. В пробной модели профиль из прежних замеров проекта сохранён у '+audit.profile+'. При сравнении с исходной версией геометрия покрытия изменилась у '+audit.cover+', только высота верха у '+audit.heightOnly+'. Смена уклона, контура или автоматического построения тоже меняет геометрию. Счётчики пересекаются.',
  '',
  '**Где правили крышу по результатам сверки** — '+(audit.roofNumbers.map(no=>'['+no+'](audit.html#'+no+')').join(', ')||'в журнале пока нет записей')+'.',
  '',
  'В пробной модели у '+audit.roofDesign+' домов с начала обхода добавлены детали крыши или верхней части стены. Сюда входят отступы, балюстрады, террасы, мансарды и слуховые окна. В это число входят и более ранние правки, которые ещё предстоит сверить. Номера участков — '+audit.designNumbers.join(', ')+'.',
  '',
  'Всего осмотрено **'+done+' из '+all.length+'**. В проверочной модели 2026 года изменены рядовые дома, всего **'+list.length+'**. Ведущая осмотрела ещё '+other+'. Передано для отдельной работы '+ask.length+' зданий. Вошли в именные модели — '+replaced.size+' участка. Закрыты от обзора — '+skipped.length+'. В очереди — '+remaining+'. Ожидают сверки с моделью — '+pending.length+'.',
  '',
  'Из подсчёта рядовых домов исключены участки, для которых в сборке появилась именная модель. '+[...replaced.values()].map(({r,id})=>r.no+' ('+id+')').join(', ')+'. Для участка 153 в исходной копии не было дома. Для сравнения взята версия до работы на Louça из public/today от 26.12.2026.',
  '',
  '[Карта центра и Praça do Comércio](progress.png) · [Rua da Louça](louca.png) · [Rua Adelino Veiga](veiga.png) · [Rua da Sofia](sofia.png) · [Карта Avenida Emídio Navarro](navarro-map.png) · [Сравнение у моста](navarro.png) · [Сравнение у парка](navarro-park.png) · [Записи для сборки](seen/STATE.md)',
  '',
  'На Rua da Louça проверены выходы к [Praça 8 de Maio](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109314,-8.4292063&heading=235&pitch=14) и к [проспекту](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2101237,-8.431771&heading=125&pitch=18), по видам августа 2022 и сентября 2026 соответственно. На [Largo da Maracha](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2103449,-8.430871&heading=102&pitch=18) есть июнь 2026, под сеткой у 3331 окна видны в марте 2022. У [арки](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2104549,-8.430436&heading=67&pitch=15) последняя прямая съёмка в июне 2020, у [развилки с Corvo](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2107495,-8.429294&heading=254&pitch=12) в мае 2014. Для закрытых участков указана дата попытки обзора с улицы. Дома, которые не удалось уверенно различить, не изменены.',
  '',
  'Сравнения до и после на Rua da Louça сняты с геометрии модели. На [северной стороне](louca-north.png) у двух лавок разные крыши. На [южной](louca-south.png) выросли недостающие этажи. У [галереи](louca-gallery.png) верхнее крыло занимает часть здания, у [угла с проспектом](louca-corner.png) показаны крытые балконы на консолях. Пропорции выступов и деление крыльев приблизительны.',
  '',
  'На [карте Rua do Corvo](corvo.png) отмечены также входы с двух площадей. [Сравнение северной стороны](corvo-north.png) и [дома у Largo da Maracha](corvo-west.png) построены с геометрии города. На [западном конце](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2103449,-8.430871&heading=142&pitch=14) видно четыре слуховых окна в июне 2026. С [площади у переулка](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2103148,-8.4303596&heading=76&pitch=14) дома видны в марте 2022, [за углом](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2103444,-8.4302211&heading=75&pitch=16) в июне 2020. В [восточном проходе](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2107495,-8.429294&heading=193&pitch=18) последний прямой вид за май 2014. У 1765 со [стороны площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109314,-8.4292063&heading=201&pitch=14) четыре этажа, с [верхней улицы](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2105785,-8.4290889&heading=314&pitch=26) три. Прямой съёмки сквозь весь квартал нет.',
  '',
  'На Corvo и примыкающих площадях изменены девять новых домов, у уже учтённого 3331 уточнены две стороны. Из шести расхождений этажности с исходной версией четыре исправлены при осмотре этой улицы. На участках 1208 и 4007 ко времени проверки число этажей уже совпало в промежуточной сборке с LiDAR. У 6642 верх за оградой виден не полностью. Участки без обзора не вошли в число проверенных.',
  '',
  '## Rua Direita от Praça 8 de Maio до Rua da Nogueira',
  '',
  '[Карта улицы](direita.png) · [Наблюдения](seen/rua-direita.json) · [Журнал осмотров](seen/visits.jsonl)',
  '',
  'По списку улицы осмотрено '+(direitaLots.length-direitaLeft)+' из '+direitaLots.length+'. Два угла площади 1847 и 2662 сверены повторно без замены прежних записей. Ещё '+(direitaIds.size-direitaLots.length)+' фасадов выходят на эту улицу с соседних участков. Из '+direitaIds.size+' осмотров с моделью совпали видимые признаки у '+direitaLog.filter(h=>h.status==='match'||h.status==='adjusted').length+', частичная сверка у '+direitaLog.filter(h=>h.status==='partial').length+'.',
  '',
  'В пробной модели изменены '+direitaSurvey.length+' дома. С начала обхода этажность отличается у '+direitaCount(t=>t.floor)+', стены возвращены к контуру у '+direitaCount(t=>t.restored)+', сторона фасада изменена у '+direitaCount(t=>t.k!==0)+'. Переносов домов нет. Верхние ряды изменены у '+direitaCount(t=>t.axes)+', нижние проёмы у '+direitaCount(t=>t.ground)+', всего у '+direitaCount(t=>t.axes||t.ground)+' без повторов. Отделка изменилась у '+direitaCount(t=>t.decoration)+'.',
  '',
  'В промежуточной версии до ручной сверки уже изменилось число этажей у 7131 и 5966. В этом проходе исправлено ещё десять. У 4741 и 8014 снято по этажу. У 3917 и 5633 к трём добавлен четвёртый, у 7052 к двум третий. У 7411 над дверями видны четыре яруса. На месте одноэтажных 8064, 7747, 7426 и 8152 показаны четыре яруса. Их верхние окна и состояние после работ требуют повторного осмотра.',
  '',
  'У [распорок](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110779,-8.429672&heading=202&pitch=59) в июне 2020 видны ярусы над входом 7411. Часть северной стены разобрать удаётся только [в мае 2014](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110589,-8.4295399&heading=30&pitch=10). На [повороте в марте 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2111101,-8.4297918&heading=125&pitch=30) видны поросль и заложенная витрина у 6755. Временные подпорки не переносились.',
  '',
  'У [Arco do Ivo](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2113834,-8.4303848&heading=345&pitch=42) в марте 2022 у 6185 три этажа с главной улицы и ещё один в глубине. У голубого 2122 белая часть отодвинута за двухэтажную стену. В январе 2022 у [входа 4957](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.211673,-8.4309507&heading=183&pitch=-3) и на углу 3165 штукатурка скрывает заложенные проёмы. Со стороны [Rua da Nogueira](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.21173,-8.4310968&heading=128&pitch=24) в марте 2022 видна пара маленьких окон на боковой стене 5946.',
  '',
  'Для '+direitaCount(t=>t.r.front?.profile)+' домов взяты отметки высот из проекта. У 5966 виден прямой край, за ним принята плоская крыша. Верхняя отметка замеров выше этой плоскости, надстройки по ней не дорисованы. С улицы видны карнизы, отдельные уступы и свесы. Полностью проверить скаты не удалось.',
  '',
  'Виды модели до и после сверки',
  '',
  '[Север у площади](direita-east-north.png) · [Южный угол у площади](direita-square.png) · [Юг у стройки](direita-east-south.png) · [У Rua João Cabreira](direita-cabreira.png)',
  '',
  '[Секции одного фасада](direita-south.png) · [Север у Arco do Ivo](direita-north.png) · [Из бокового переулка](direita-ivo.png) · [Два яруса и отступ](direita-corner.png)',
  '',
  '[У Beco do Castilho](direita-castilho.png) · [К Rua da Nogueira](direita-west.png) · [Белый угол у площади](direita-plaza.png) · [Бок со стороны Rua da Nogueira](direita-nog.png) · [Заложенные проёмы](direita-sealed.png) · [Торец у проспекта](direita-avenue.png)',
  '',
  '## Rua da Moeda от Praça 8 de Maio к западу',
  '',
  '[Карта улицы](moeda.png) · [Северная сторона у площади](moeda-north.png) · [Южная сторона у площади](moeda-south.png)',
  '',
  'По списку улицы разобрано '+(moedaLots.length-moedaLeft)+' из '+moedaLots.length+'. Дом 2262 учтён с площадью. В проверочной модели по записям этой улицы изменено домов — '+moedaSurvey.length+'. Осталось в очереди — '+moedaLeft+'.',
  '',
  'С началом обхода отличается этажность у '+moedaCount(t=>t.floor)+'. Восстановлены стены по контурам у '+moedaCount(t=>t.restored)+', направление фасада изменено у '+moedaCount(t=>t.k!==0)+'. Переносов домов нет. Верхние ряды изменены у '+moedaCount(t=>t.axes)+', нижние проёмы у '+moedaCount(t=>t.ground)+', всего у '+moedaCount(t=>t.axes||t.ground)+' без повторов. Отделка изменена у '+moedaCount(t=>t.decoration)+'.',
  '',
  'У [входа с площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.210925,-8.4295462&heading=233&pitch=12) и [перед каркасом 6326](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2108997,-8.4296671&heading=188&pitch=57) самая свежая доступная съёмка за июнь 2020. Над глухим низом 6326 видны два открытых пролёта и плита с выпусками арматуры. В модели два яруса вместо четырёх. Был ли дом достроен после съёмки, неизвестно. У 4424 три ряда над лавкой, включая длинный балкон и две решётки, всего четыре этажа вместо пяти. Ни на одной стороне восточного участка не видно перепада на этаж. Верх 8135 и отступ у 5280 видны плохо, исходная этажность сохранена.',
  '',
  'На [изгибе улицы](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2108175,-8.4300402&heading=245&pitch=12) доступна съёмка ноября 2026 года. По ней уточнены окна и входы, в том числе у 3316 и 5979. Цвета при возможности сверены с дневной съёмкой июня 2020. Временный барьер и вазоны на балконах не перенесены в уличное озеленение и ограды.',
  '',
  '### От изгиба до Largo das Olarias',
  '',
  'Западная часть улицы добавила '+moedaWest.length+' домов. Этажность отличается от начала обхода у '+westCount(t=>t.floor)+', стены возвращены к контуру у '+westCount(t=>t.restored)+', сторона фасада изменена у '+westCount(t=>t.k!==0)+'. Изменены верхние ряды у '+westCount(t=>t.axes)+', нижние проёмы у '+westCount(t=>t.ground)+', проёмы без повторов у '+westCount(t=>t.axes||t.ground)+', отделка у '+westCount(t=>t.decoration)+'. Переносов домов нет.',
  '',
  '[Два угла площади](moeda-olarias.png) · [Север у площади](moeda-west-north.png) · [Юг у площади](moeda-west-south.png) · [Север у изгиба](moeda-bend-north.png) · [Юг у изгиба](moeda-bend-south.png) · [Со стороны проспекта](moeda-rear.png) · [Оборотная сторона пекарни](moeda-rear-west.png)',
  '',
  'На [площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2105182,-8.4309255&heading=76&pitch=39) и [с проспекта](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2108455,-8.4309447&heading=160&pitch=12) последняя доступная съёмка марта 2022. У 3951 три этажа и тёмная мансарда с одним слуховым окном со стороны улицы и четырьмя со стороны площади. На 952 два полных этажа и отдельная пара проёмов в фигурном щипце. В промежуточной сборке до осмотра было три этажа, в исходной два. У 4405 на [дневном виде июня 2020](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2106912,-8.4304643&heading=329&pitch=46) видна красная решётка под крытой галереей. Что находится за ней, неизвестно.',
  '',
  'У 3930 и 1121 на Rua da Moeda три этажа вместо исходных двух. У 3951, 4246, 4086 и 5958 три вместо четырёх. На [виде от ноября 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2107969,-8.4301082&heading=275&pitch=20) различимы растения на решётке 1121 и временные барьеры внизу. У [задних стен 1121 и 3316](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110615,-8.4302695&heading=160&pitch=16) в марте 2022 видны четыре и пять ярусов соответственно. На улице у обоих по три. В модели сохранена высота по данным проекта. Внутренние переходы неизвестны.',
  '',
  'У 6326 теперь показаны два открытых пролёта без рам и перил. Горшки и поросль у 5392, 3930, 1121 привязаны к решёткам домов. Пандус и ограда на площади переданы в [записку ведущей](seen/ASK.md).',
  '',
  '## Praça 8 de Maio от Rua da Sofia до Rua Visconde da Luz',
  '',
  '[Карта площади](maio.png) · [Напротив ратуши](maio-east.png) · [Над Rua Direita](maio-north.png) · [У Rua da Moeda](maio-west.png)',
  '',
  'Из пяти участков на площади три рядовых дома. Участки 103 и 398 входят в отдельные модели ратуши и Santa Cruz, наблюдения по ним переданы в [ASK.md](seen/ASK.md). Включены четыре соседних угла. В модель за проход внесено домов — '+maySurvey.length+'. Углы 3281, 2464, 1765 и 2673 учтены ранее.',
  '',
  'С началом обхода расходится этажность у '+mayCount(t=>t.floor)+' домов. Перед этим проходом у 7230 уже было четыре этажа по данным высот. В этом проходе у 7432 один заменён на четыре, у 2662 четыре на три. У 3936 было три, теперь пять с учётом низкого ряда над лавкой и верхнего объёма за карнизом. Низкий ярус может быть антресолью. Пять этажей 4054 подтвердились с обеих сторон. Целого дополнительного этажа из-за уклона у проверенных углов нет.',
  '',
  'Контур стен восстановлен у '+mayCount(t=>t.restored)+', изменена сторона фасада у '+mayCount(t=>t.k!==0)+'. Переносов домов нет. Верхние проёмы изменены у '+mayCount(t=>t.axes)+', нижние у '+mayCount(t=>t.ground)+', всего у '+mayCount(t=>t.axes||t.ground)+' без повторов. Отделка изменилась у '+mayCount(t=>t.decoration)+'. У двух узких домов 7432 и 7230 относительная высота парапетов приблизительна. У 7230 верхняя галерея показана упрощённо двумя парами створок. В переулках не все дальние проёмы и границы балконов видны целиком.',
  '',
  'На [северном углу](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2114631,-8.4291907&heading=208&pitch=19) и [со стороны Sofia](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115124,-8.4293497&heading=155&pitch=15) последняя съёмка в июне 2026. С [нижнего уровня площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109314,-8.4292063&heading=337&pitch=14) видны углы в августе 2022. Дневные цвета и боковые стены сверены по июню 2020 [на площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110371,-8.4291262&heading=253&pitch=18), на [Rua da Moeda](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109487,-8.4294287&heading=65&pitch=21) и [Rua Direita](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.211057,-8.4294053&heading=287&pitch=20).',
  '',
  '## Rua das Padeiras от Eduardo Coelho до Avenida Fernão de Magalhães',
  '',
  '[Карта улицы](padeiras.png) · [Северная сторона](padeiras-north.png) · [Южная сторона](padeiras-south.png) · [Дома за Gala](padeiras-gala.png) · [У проспекта](padeiras-west.png)',
  '',
  'В списке 32 участка. Два угла уже учтены с Eduardo Coelho, ещё на 25 проверены фасады, у пяти нет надёжного вида. С учётом семи соседних углов в модель внесены правки для '+pSurvey.length+' домов. По сравнению с исходной версией этажность изменилась у '+pCount(t=>t.floor)+', восстановлены стены по контурам проекта у '+pCount(t=>t.restored)+', сторона главного фасада исправлена у '+pCount(t=>t.k!==0)+'. Изменены верхние проёмы у '+pCount(t=>t.axes)+', нижние у '+pCount(t=>t.ground)+'. Домов с изменёнными проёмами без повторов — '+pCount(t=>t.axes||t.ground)+'. Отделка изменилась у '+pCount(t=>t.decoration)+'. Два дерева у скамеек перед 1255 отмечены зелёными точками и переданы ведущей.',
  '',
  'На [восточном участке](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.21006,-8.4299558&heading=241&pitch=13), [у Gala](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2097697,-8.4305511&heading=185&pitch=41) и [на широком отрезке](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.20966,-8.4310609&heading=97&pitch=17) последний прямой проезд в октябре 2009. Сбоку у [Gala](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2098647,-8.4306557&heading=192&pitch=25) есть частичный вид апреля 2016, опубликованный в 2017. Съёмка марта 2022 заканчивается за поворотом. Оба угла у [проспекта](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2096145,-8.4315319&heading=74&pitch=9) и [соседний фасад](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2094409,-8.4314792&heading=43&pitch=9) видны в сентябре 2026.',
  '',
  'У 6342 и 5213 верхние надстройки отнесены к мансардам. У 1316 видны два ряда окон над высоким остеклённым низом, внутреннюю антресоль по улице не проверить. Входы под маркизами местами приблизительны. Перепада между улицами в полный этаж на осмотренных углах не обнаружено. На участках без обзора ни высота, ни проёмы не менялись.',
  '',
  '## Rua Eduardo Coelho от Praça do Comércio до Rua do Corvo',
  '',
  '[Карта обхода](coelho.png) · [На площади](coelho-square.png) · [У западных лавок](coelho-shops.png) · [Восточная сторона](coelho-east.png) · [Угол Rua Velha](coelho-corner.png)',
  '',
  'В списке разобраны все 19 номеров улицы. Вместе с соседними углами изменено домов — '+coelhoSurvey.length+', закрыты от обзора — '+coelho.filter(r=>r.skip).length+'. Расхождений этажности с исходной версией — '+coelhoCount(t=>t.floor)+', восстановлено контуров стен — '+coelhoCount(t=>t.restored)+', изменена сторона фасада у '+coelhoCount(t=>t.k!==0)+'. Исправлены верхние проёмы у '+coelhoCount(t=>t.axes)+', нижние у '+coelhoCount(t=>t.ground)+', всего у '+coelhoCount(t=>t.axes||t.ground)+' домов без повторов. Изменилась отделка у '+coelhoCount(t=>t.decoration)+'. Этажность изменена в этот проход у 2124, 2791, 4949, 6626 и 3894. На участках 7122 и 7713 промежуточная сборка с данными высот уже показывала четыре этажа. Переданы на проверку три дополнительных дерева у 1297, на плане они отмечены зелёными точками.',
  '',
  'На [выходе к площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2094842,-8.4295687&heading=345&pitch=21) последняя прямая съёмка в мае 2014. С [площадки перед церковью](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.209506,-8.4295164&heading=303&pitch=20) в декабре 2017 видны три дерева на линии скамеек. С [дальнего края площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2089167,-8.4295082&heading=178&pitch=12) в декабре 2018 различимы два верхних объёма за карнизами 2791 и 4949. Оба дома в начале обхода имели четыре этажа, перед осмотром пять, сейчас шесть.',
  '',
  'На [развилке с Rua Velha](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2099206,-8.4296134&heading=356&pitch=21) съёмка ноября 2024. Положение определял по порядку дверей и повороту улицы. На [выходе с Rua das Padeiras](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2101098,-8.4298437&heading=60&pitch=18) есть только октябрь 2009. Со стороны Rua do Corvo и Visconde da Luz прямого обзора внутренних домов нет. Участки без надёжной видимости оставлены как были. Даты в этих строках относятся к проверке подходов.',
  '',
  '| Улица осмотра | Изменено домов | Этажность | Стены по контуру | Сторона фасада | Окна или балконы | Первый этаж | Отделка |',
  '|---|---:|---:|---:|---:|---:|---:|---:|',
  ...[...new Set(list.map(t=>t.r.street))].map(street=>{
    const here = list.filter(t=>t.r.street===street);
    return '| '+street+' | '+[here.length, ...[t=>t.floor,t=>t.restored,t=>t.k!==0,t=>t.axes,t=>t.ground,t=>t.decoration].map(f=>here.filter(f).length)].join(' | ')+' |';
  }),
  '',
  'На Rua Adelino Veiga проверены все 21 дом из очереди этой улицы и семь соседних углов. Внутри переулка доступна [съёмка октября 2009](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2093283,-8.4304278&heading=275&pitch=21). От площади видна часть восточного фасада в мае 2014. У гостиницы использован [вид сентября 2018](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2092976,-8.4305812&heading=323&pitch=32), на западном конце — [сентябрь 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.209104,-8.4312906&heading=92&pitch=19). В последнем ракурсе видны третьи этажи 6569 и 6233. Восемь расхождений этажности с началом обхода, семь новых исправлений. У 3155 четыре этажа уже были в сборке перед этим проходом.',
  '',
  'Число домов с изменениями отделки — '+count(t=>t.decoration)+'. Учитываются материалы стен, рам, наличников, углов, поясов и карниза. Изменения проёмов считаются по основной стене. Число домов с проверенными проёмами на боковых стенах — '+count(t=>t.r.front?.sides)+'.',
  '',
  'На Avenida Emídio Navarro видны [два дома у моста в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.206171,-8.428264&heading=40&pitch=23) и [двор у клиники в сентябре 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.208315,-8.431534&heading=60&pitch=8). У 1576 показана уцелевшая лицевая стена. У 193 верхние этажи отступают от улицы, у 161 два небольших объёма на крыше. Глубина отступов и очертания надстроек приблизительны.',
  '',
  'На Rua da Sofia проверены виды за [июнь 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.211919,-8.429698&heading=236&pitch=29) и [сентябрь 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.213714,-8.431321&heading=238&pitch=29). Участок 3281 дополнительно проверен по июньской съёмке 2020 года с площади. Этажность 1446 дана по двум наружным ярусам магазина, внутренние перекрытия не видны.',
  '',
  'По площади использованы [дневная панорама Google](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.209048,-8.429515&heading=132&pitch=20) в мае 2014 года, [вид с верхней улицы](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.208902,-8.429044&heading=270&pitch=30) в апреле 2014 года и [фотосфера](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2089167,-8.4295082&heading=315&pitch=21) в декабре 2018 года. Цвет проверялся днём. В таблице стоит дата съёмки основного вида, а у частично закрытых фасадов отмечены ограничения.',
  '',
  'Домов с изменённой этажностью со стороны выбранного фасада — **'+count(t=>t.floor)+'**. Из них с отдельным подсчётом с другой стороны — '+count(t=>t.floor&&t.r.floors.up&&t.r.floors.down)+'. Число домов с изменённой стороной главного фасада — '+count(t=>t.k!==0)+'. Переносов домов на другой участок нет.',
  '',
  'Число домов, у которых стены возвращены к контуру проекта, — **'+count(t=>t.restored)+'**. Раньше сборщик продлевал стены до дороги. Сравнение учитывает расхождения углов более 15 см в модели. Панорамы использованы для проверки вида улицы, расстояния взяты из координат проекта. С контуром в пределах 10 см совпадают '+count(t=>t.nowError<0.1)+' из '+list.length+'.',
  '',
  'Окна или балконы изменены у '+count(t=>t.axes)+' домов, входы и другие проёмы первого этажа — у '+count(t=>t.ground)+'. Число домов с изменениями проёмов без повторов — '+count(t=>t.axes||t.ground)+'. Боковые стены в этот подсчёт не включены. Виды с [Largo da Fornalhinha](corvo-square.png) и [угла Praça 8 de Maio](corvo-east.png) показывают разные стены угловых домов. Сравнение фасадов использует общую отметку основания и не показывает рельеф улицы.',
  '',
  'Максимальное отклонение угла до правки, м — '+list.filter(t=>t.restored).map(t=>t.r.no+' ('+t.priorError.toFixed(2).replace('.',',')+')').join(', ')+'.',
  '',
  'У 2754 сохранён стык с соседним колледжем. При сборке граница срезается у стены соседнего здания примерно на 70 см. Это не учтено в числе исправлений. Высоты и точные размеры внутренних перекрытий с улицы не видны.',
  '',
  'Для проёмов сравниваются совпадающие по номеру этажи одной стены, число и тип проёмов, положение с допуском 30 см в модели. Категории пересекаются. Отличия цвета в эти итоги не входят.',
  '',
  'Дома с отступом от карниза — '+count(t=>t.r.front?.setback)+', с открытой террасой — '+count(t=>t.r.front?.terrace)+', с отдельной калиткой или оградой — '+count(t=>t.r.front?.sideGate)+', с лоджиями — '+count(t=>t.r.front?.rows?.some(row=>/[qQ]/.test(row)))+'. Ведущая подтвердила приём трёх деревьев и двух кустов на площади, ещё трёх деревьев на проспекте. [Точки для зелени и заметки](seen/ASK.md).',
  '',
  'Цифры в столбце проёмов идут снизу вверх. Первый этаж включён, мансарда отдельно. Знак «?» относится к закрытому первому этажу. Сравнение сделано с моделью на начало обхода. Угловой дом относится к улице, с которой его видно. Размеры и границы домов взяты из проекта.',
  '',
  '| Участок | Откуда виден | Съёмка | Этажей в модели до → после | Проёмы до → после | Наблюдение |',
  '|---:|---|---|---|---|---|',
  ...list.map(({r,h,old,before,after})=>'| '+r.no+' | '+r.street+' | '+[r.seen,...(r.alsoSeen??[])].join(', ')+' | '+old+' → '+h.floors+(r.floors.up&&r.floors.down?' (с другой улицы '+r.floors.up+')':'')+' | '+(before.join('·')||'—')+' → '+after.map((n,i)=>i===0&&!r.front?.ground?'?':n).join('·')+' | '+r.note+' |'),
  '', '## На проверку ведущей', '',
  ...ask.map(r=>'- '+r.no+' · '+r.seen+' · '+r.monument+' — '+r.note),
  '', '## Нет прямого вида', '',
  ...skipped.map(r=>'- '+r.no+' · '+(r.viewOnly ? 'вид с улицы ' : '')+r.seen+' — '+r.note),
  '', pending.length?'Дополнительно сверить номера '+pending.join(', '):'', ''
];
writeFileSync(here('report.md'),lines.join('\n'));
console.log(lines.slice(0,7).join('\n'),pending);
const colors = ['#d7dcde','#7898b7','#00866e','#d95f2b','#ca9625'];
const category = o => records.has(o.no) ? records.get(o.no).floor ? 3 : 2 : o.state==='seen'||replaced.has(o.no)?1:o.state==='skip'||pending.includes(o.no)||referred.has(o.no)?4:0;
const path = p => 'M'+p.map(point=>point.join(',')).join('L')+'Z';
const label = (x,y,size,s,weight=400,color='#183743') => '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'">'+s+'</text>';
const plan = (x,y,w,h,box,zoom=false,classify=category) => {
  let s='<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+box.join(' ')+'" overflow="hidden">';
  for (const road of town.streets) if (road.line.some(([a,b])=>a>=box[0]-100&&a<=box[0]+box[2]+100&&b>=box[1]-100&&b<=box[1]+box[3]+100)) {
    s+='<path d="'+path(road.line).slice(0,-1)+'" stroke="#e9eded" stroke-width="'+Math.max(1.6,road.width)+'" fill="'+(road.kind==='square'?'#f0f3f1':'none')+'"/>';
  }
  for(const o of all) {
    const [a,b]=o.at;
    if (a<box[0]-40||a>box[0]+box[2]+40||b<box[1]-40||b>box[1]+box[3]+40) continue;
    const c=classify(o);
    s+='<path d="'+path(outlines[o.no].ring)+'" fill="'+colors[c]+'" stroke="#fff" stroke-width="'+(zoom?0.25:0.65)+'"/>';
  }
  if (zoom) {
    for (const [a,b,size] of [[-314.5,61.6,1.3],[-313.7,66.8,1.15],[-324.4,-24.1,1.15],[-323.3,32.6,0.65],[-322.3,37.6,0.65]]) {
      s+='<circle cx="'+a+'" cy="'+b+'" r="'+size+'" fill="#578a38" stroke="#fff" stroke-width=".2"/>';
    }
    for(const {r} of [...list,...replaced.values()]) {
      if (r.street!=='Praça do Comércio') continue; // neighbouring lane numbers are on its own map
      const [a,b]=r.at;
      if (a<box[0]||a>box[0]+box[2]||b<box[1]||b>box[1]+box[3]) continue;
      const small = r.no===5940;
      s+=label(a-(small?1.9:r.no===4046?1.2:2.6),b+(small?-0.6:r.no===4046?1.53:0.78),small?1.88:2.32,String(r.no),700,'#fff');
    }
  } else {
    s+=label(-860,-280,34,'Baixa',600)+label(88,-184,34,'Alta',600)+label(-770,920,34,'Santa Clara',600)+label(-620,305,24,'Ponte de Santa Clara');
  }
  return s+'</svg>';
};
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1300" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,70,43,'Коимбра   /   Обход центра',700)+label(48,116,24,'Осмотрено  '+done+' из '+all.length+'     ·     Изменено домов  '+list.length+'     ·     Этажность  '+count(t=>t.floor)+'     ·     Сторона фасада  '+count(t=>t.k!==0))+
  ['В очереди','Осмотрены ранее','Фасады','Этажность','На уточнении'].map((s,i)=>'<rect x="'+(48+290*i)+'" y="156" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,176,21,s)).join('')+
  label(48,246,27,'Исторический центр',600)+label(919,246,27,'Praça do Comércio',600)+label(1270,246,18,'●  Деревья и кусты',500,'#578a38')+
  plan(32,265,835,936,[-1178,-730,1610,1830])+plan(912,265,642,936,[-356,-42,85,124],true)+
  label(48,1254,18,'Север вверху  ·  Номера на фрагменте соответствуют участкам отчёта  ·  Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(svg)).png().toFile(new URL('progress.png',import.meta.url).pathname.replace(/^\/(.:\/)/,'$1'));

// Two consecutive, rotated strips of a street. The same transform is
// applied to every plot and street. Side labels avoid hiding narrow plots.
const sofia = json(here('seen/rua-da-sofia.json'));
const navarro = json(here('seen/avenida-emidio-navarro.json'));
const veiga = json(here('seen/rua-adelino-veiga.json'));
const louca = json(here('seen/rua-da-louca.json'));
const corvo = [...json(here('seen/rua-do-corvo.json')), ...louca.filter(r=>r.no===3331).map(r=>({...r,edge:2}))];
function strip(start, y, title, riverside=false, lane=false) {
  const narrow = lane==='louca', cross = lane==='corvo', bend = lane==='coelho', bakers = lane==='padeiras';
  const scale = bakers ? 7.68 : bend ? 10.65 : cross ? 10.1 : narrow ? 12 : lane ? 9.9 : riverside ? 3.92 : 5.9;
  const project = ([x,z]) => bakers ? [70+scale*(0.92*(x+496)-0.392*(z+51)),y+scale*(0.392*(x+496)+0.92*(z+51)-4)]
    : bend ? [65+scale*(-0.22*(x+326)-0.976*(z+18)),y+scale*(0.976*(x+326)-0.22*(z+18)-2)]
    : cross ? [72+scale*(0.95*(x+434)-0.313*(z+123)),y+scale*(0.313*(x+434)+0.95*(z+123))]
    : narrow ? [70+scale*(0.938*(x+517)-0.346*(z+106)-start), y+scale*(0.346*(x+517)+0.938*(z+106)+1.8)]
    : lane ? [72+scale*(x+477),y+scale*(z+15)] : riverside
    ? [70+scale*(0.75*(x+512)+0.661*(z-75)-start), y+36+scale*(-0.661*(x+512)+0.75*(z-75))]
    : [70+scale*(-0.566*(x+315)-0.824*(z+275.7)-start), y-scale*(0.824*(x+315)-0.566*(z+275.7))];
  const inRange = ([a,b]) => a>-100 && a<1700 && Math.abs(y-b)<345;
  const extent = lane ? 258 : 211;
  let s = label(52,y-extent-(narrow?59:34),25,title,700)+'<svg x="45" y="'+(y-extent)+'" width="1510" height="'+2*extent+'" viewBox="45 '+(y-extent)+' 1510 '+2*extent+'" overflow="hidden">';
  for (const street of town.streets) {
    const ring=street.line.map(project);
    if (!ring.some(inRange) && !street.line.some(([x,z])=>Math.abs(x+315)<1&&Math.abs(z+275.7)<1)) continue;
    s+='<path d="'+path(ring).slice(0,-1)+'" stroke="#edf0f0" stroke-width="'+(street.width*scale)+'" fill="none"/>';
  }
  for (const o of all) if (inRange(project(o.at))) {
    s+='<path d="'+path(outlines[o.no].ring.map(project))+'" fill="'+colors[category(o)]+'" stroke="#fff" stroke-width="1.7"/>';
  }
  if (riverside || bakers) for(const tree of bakers ? pTrees : [[-233,303],[-222,314],[-190,343]]) {
    const [x,z]=project(tree);
    s+='<circle cx="'+x+'" cy="'+z+'" r="7" stroke="#fff" stroke-width="2" fill="#578a38"/>';
  }
  s+='</svg>';
  for(const sign of [-1,1]) {
    // The survey point of a concave plan can be in a courtyard. Point at the
    // surveyed street wall instead, just inside the building.
    const marker = r => {
      if (cross && r.no===4007) return outlines[r.no].ring[3].map((v,j)=>v*0.52+r.at[j]*0.48);
      if (!lane || r.edge == null) return r.at;
      const ring=outlines[r.no].ring, [x,z]=ring[r.edge], [u,v]=ring[(r.edge+1)%ring.length];
      const length=Math.hypot(u-x,v-z);
      return [(x+u)/2+(v-z)/length,(z+v)/2-(u-x)/length];
    };
    const plots=(bakers?padeiras:bend?coelho:cross?corvo:narrow?louca:lane?veiga:riverside?navarro:sofia).map(r=>[r,...project(marker(r))]).filter(([r,a,b])=>{
      if (a<(start>0?70:60) || a>1530) return false;
      if (bakers) return sign===([1255,2183,2680,1427,5190,3174,5630,2219,6593,3485,4344,3574,4496].includes(r.no)?1:-1);
      if (bend) return sign===([1297,2124,7540,6338,7174,7484,7122,5952,3886,7713,7985,6604,7852].includes(r.no)?-1:1);
      if (cross) return sign*(r.at[1]+163+0.33*(r.at[0]+312))>0;
      if (narrow) return sign*(r.at[1]+140.7+0.368*(r.at[0]+425))>0;
      if (lane) return sign*(r.at[1] - (r.at[0]<-450 ? 0 : -15)) > 0;
      return riverside ? (r.skip ? -1 : 1) === sign : sign*(b-y)>0;
    }).sort((a,b)=>a[1]-b[1]);
    let right=33;
    const xx=plots.map(([,a])=>right=Math.max(right+56,a));
    for(let i=xx.length-1;i>=0;i--) xx[i]=Math.min(xx[i],i===xx.length-1?1528:xx[i+1]-56);
    plots.forEach(([r,a,b],i)=>{
      const end=y+sign*(lane ? 283 : riverside ? 135 : 185), x=xx[i], color=r.skip?'#6a531b':r.monument?'#74560f':'#163b43';
      s+='<path d="M'+a+','+b+' L'+x+','+end+'" stroke="#264253" stroke-width="1.3"/><circle cx="'+a+'" cy="'+b+'" r="3.1" fill="#163b43"/>';
      s+='<rect x="'+(x-26)+'" y="'+(end-13)+'" width="52" height="26" fill="#fff" rx="4"/><g text-anchor="middle">'+label(x,end+6,19,r.no,700,color)+'</g>';
    });
  }
  return s;
}
const streetMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1300" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,68,42,'Rua da Sofia   /   От площади к суду',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','На уточнении'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(-52,440,'01    Praça 8 de Maio   →   São Domingos')+strip(183,968,'02    São Domingos   →   Palácio da Justiça')+
  label(48,1245,19,'Северо-запад справа   ·   Номера соответствуют участкам отчёта   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(streetMap)).png().toFile(here('sofia.png').pathname.replace(/^\/(.:\/)/,'$1'));
const riverMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1300" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,68,42,'Avenida Emídio Navarro   /   Вдоль Мондегу',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','На уточнении'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(-21,440,'01    От вокзала к мосту Санта-Клара',true)+strip(345,968,'02    От моста к городскому парку',true)+
  label(1220,723,19,'●  Молодые деревья',600,'#578a38')+
  label(48,1245,19,'Юго-восток справа   ·   Номера соответствуют участкам отчёта   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(riverMap)).png().toFile(here('navarro-map.png').pathname.replace(/^\/(.:\/)/,'$1'));
const laneMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="880" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,64,42,'Rua Adelino Veiga   /   '+veiga.length+' домов',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','На уточнении'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(0,480,'',false,true)+
  label(50,811,21,'Avenida Fernão de Magalhães',600)+label(1308,811,21,'Praça do Comércio',600)+
  label(48,853,18,'Север вверху   ·   Этажность сравнивается с началом обхода   ·   Номера участков из отчёта   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(laneMap)).png().toFile(here('veiga.png').pathname.replace(/^\/(.:\/)/,'$1'));
const loucaMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1540" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,64,42,'Rua da Louça   /   '+louca.filter(r=>records.has(r.no)).length+' в модели, '+louca.filter(r=>r.skip).length+' без надёжного вида',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','Нет обзора'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(-6,485,'01    Avenida Fernão de Magalhães   →   Largo da Maracha   →   лавки',false,'louca')+
  strip(115,1142,'02    Арка   →   середина улицы   →   Praça 8 de Maio',false,'louca')+
  label(48,1480,20,'Северо-восток справа   ·   Съёмка 2014–2026   ·   Номера участков из отчёта   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(loucaMap)).png().toFile(here('louca.png').pathname.replace(/^\/(.:\/)/,'$1'));
const corvoMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="880" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,64,42,'Rua do Corvo   /   '+corvo.filter(r=>records.has(r.no)).length+' в модели, '+corvo.filter(r=>r.skip).length+' без надёжного вида',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','Нет обзора'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(0,480,'',false,'corvo')+
  label(50,811,21,'Largo da Maracha',600)+label(456,811,21,'Largo da Fornalhinha',600)+label(1358,811,21,'Praça 8 de Maio',600)+
  label(48,853,18,'Северо-восток справа   ·   Этажность по сравнению с началом обхода   ·   3331 учтён на Louça   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(corvoMap)).png().toFile(here('corvo.png').pathname.replace(/^\/(.:\/)/,'$1'));
const coelhoMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="880" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,64,40,'Rua Eduardo Coelho   /   '+coelhoSurvey.length+' в модели, '+coelho.filter(r=>r.skip).length+' без надёжного вида',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','Нет обзора'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(0,480,'',false,'coelho')+
  label(50,811,21,'Praça do Comércio',600)+label(790,811,21,'Rua Velha',600)+label(1050,811,21,'Rua das Padeiras',600)+label(1368,811,21,'Rua do Corvo',600)+
  label(48,853,18,'Север справа   ·   2009–2024   ·   Зелёные точки — предложения по деревьям   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(coelhoMap)).png().toFile(here('coelho.png').pathname.replace(/^\/(.:\/)/,'$1'));
const padeirasMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="880" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,64,40,'Rua das Padeiras   /   '+pSurvey.length+' в модели, '+padeiras.filter(r=>r.skip).length+' без надёжного вида',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','Нет обзора'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(0,480,'',false,'padeiras')+
  label(50,811,21,'Av. Fernão de Magalhães',600)+label(620,811,21,'Rua da Gala',600)+label(995,811,21,'Almoxarife',600)+label(1240,811,21,'Rua Eduardo Coelho',600)+
  label(48,853,18,'Северо-восток справа   ·   2009–2026   ·   Зелёные точки — предложения по деревьям   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(padeirasMap)).png().toFile(here('padeiras.png').pathname.replace(/^\/(.:\/)/,'$1'));

// Keep the narrow plots legible by turning the numbers to follow the party walls.
const maioMap = () => {
  const place=(x,z)=>[48+(x+340)*9,154+(z+269)*9];
  const caption=(x,z,txt,rot=0,size=19,ink='#2e5966')=>{
    const [a,b]=place(x,z);
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+rot+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+ink+'" font-size="'+size+'" font-weight="bold">'+txt+'</text>';
  };
  const selected=new Set(maio.map(r=>r.no));
  const localCategory=o=>selected.has(o.no) ? category(o) : ['seen','codex'].includes(o.state) ? 1 : 0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,42,'Praça 8 de Maio   /   От Rua da Sofia до Rua Visconde da Luz',700)+
    ['Без проверки','Осмотрены ранее','Фасады','Этажность','Именные здания'].map((t,i)=>'<rect x="'+(48+294*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+294*i,121,21,t)).join('')+
    plan(48,154,936,972,[-340,-269,104,108],true,localCategory);
  const seenEarlier = [3281,2464,1765,2673];
  for (const no of [...maio.map(r=>r.no),...seenEarlier]) {
    const o = all.find(o=>o.no===no), narrow=no===7230||no===7432;
    svg+=caption(...o.at,no,no===7230?69:no===7432?76:0,narrow?16:20,'#fff');
  }
  for(const p of mayPots){
    const [x,y]=place(...p);
    svg+='<circle cx="'+x+'" cy="'+y+'" r="7" stroke="white" stroke-width="2" fill="#568640"/>';
  }
  svg+=caption(-325,-218.2,'Rua Direita',0,16)+caption(-323,-203.7,'Rua da Moeda',-14,15)+
    caption(-299,-198,'8 de Maio',-90,23)+caption(-325,-179,'Rua da Louça',-17,16)+
    caption(-263,-230.5,'Câmara Municipal',-9,19,'#fff')+caption(-258,-201.5,'Santa Cruz',-9,19,'#fff');
  const note=(y,t,bold=false)=>label(1032,y,bold?27:21,t,bold?700:400);
  svg+=note(212,'За этот проход',true)+note(260,'Осмотрено новых участков — '+maio.length)+
    note(300,'Внесено в модель — '+maySurvey.length)+note(340,'Передано ведущей — '+maio.filter(r=>r.monument).length)+
    note(420,'Сравнение с началом обхода',true)+note(468,'Этажность — '+mayCount(t=>t.floor))+
    note(508,'Контуры стен — '+mayCount(t=>t.restored))+note(548,'Сторона главного фасада — '+mayCount(t=>t.k!==0))+
    note(588,'Окна и входы — '+mayCount(t=>t.axes||t.ground))+note(628,'Отделка — '+mayCount(t=>t.decoration))+
    note(706,'Что видно с площади',true)+note(754,'3936   Голубая плитка, два общих балкона')+
    note(795,'4054   Три оси и две на боковой стене')+note(836,'7432   Широкая арка на втором этаже')+
    note(877,'2262   Пять арок и слуховое окно')+note(957,'Озеленение у ратуши',true)+
    note(1005,'Зелёные точки — четыре кадки у входа.')+note(1045,'Положение примерное. В слой зелени')+
    note(1081,'за этот проход они не добавлены.')+
    label(48,1170,18,'Север вверху   ·   Номера участков из проекта   ·   Панорамы 2014–2026   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(maioMap())).png().toFile(here('maio.png').pathname.replace(/^\/(.:\/)/,'$1'));

// Rua da Moeda, from Olarias to the square.
const moedaMap = () => {
  const box=[-459,-227,160,91], k=9.4;
  const caption=(x,z,title,angle,size=18,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const local=new Set(moeda.map(r=>r.no));
  const classify=o=>local.has(o.no) ? category(o) : ['seen','codex'].includes(o.state) ? 1 : 0;
  let picture='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1260" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,42,'Rua da Moeda   /   '+(moedaLots.length-moedaLeft)+' из '+moedaLots.length+' участков',700)+
    ['В очереди','Осмотрены ранее','Фасады','Этажность','На уточнении'].map((t,i)=>'<rect x="'+(48+294*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+294*i,121,21,t)).join('')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of [...moedaLots,all.find(h=>h.no===1847)]) {
    const narrow=[8135,6511,6326,6009,5979,5958,6199,3951].includes(o.no);
    if(o.no===1847) picture+=caption(-320,-213.5,o.no,0);
    else picture+=caption(...o.at,o.no,narrow?76:0,o.no===8135?14:narrow?16:18,o.state==='todo'?'#55707a':'#fff');
  }
  picture+=caption(-348,-196.4,'Rua da Moeda',-15,16,'#284653')+caption(-406,-177,'Rua da Moeda',-22,16,'#284653')+
    caption(-382,-159,'Rua da Louça',-21,16,'#284653')+caption(-304.5,-198,'8 de Maio',-90,19,'#284653');
  picture+=label(48,1064,28,'Изменения в модели с начала обхода',700)+
    label(48,1110,23,'Домов  '+moedaSurvey.length+'  ·  Этажность  '+moedaCount(t=>t.floor)+'  ·  Контуры стен  '+moedaCount(t=>t.restored)+'  ·  Сторона фасада  '+moedaCount(t=>t.k!==0)+'  ·  Проёмы  '+moedaCount(t=>t.axes||t.ground)+'  ·  Отделка  '+moedaCount(t=>t.decoration))+
    label(48,1161,21,'У 6326 видны два уровня каркаса в июне 2020 года. У 4424 над магазином три ряда проёмов. Углы со стороны площади учтены ранее.')+
    label(48,1226,18,'Север вверху   ·   Номера участков из проекта   ·   Панорамы 2020, 2022 и 2026 годов   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return picture;
};
await sharp(Buffer.from(moedaMap())).png().toFile(here('moeda.png').pathname.replace(/^\/(.:\/)/,'$1'));

// Rua Direita. Colour denotes the kind of change. A separate mark flags uncertain views.
const direitaMap = () => {
  const box=[-467,-306,167,108], k=9;
  const caption=(x,z,title,angle,size=18,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const local=new Set(direita.map(r=>r.no));
  const classify=o=>local.has(o.no) ? category(o) : ['seen','codex'].includes(o.state) ? 1 : 0;
  let picture='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1360" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,42,'Rua Direita   /   '+(direitaLots.length-direitaLeft)+' из '+direitaLots.length+' участков',700)+
    ['В очереди','Осмотрены ранее','Фасады','Этажность'].map((t,i)=>'<rect x="'+(48+294*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+294*i,121,21,t)).join('')+
    '<circle cx="1234" cy="112" r="10" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1255,121,21,'Нужна перепроверка')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of direitaLog) {
    const [x,z]=o.no===4923 ? [-418.2,-275.7] : o.at;
    const angle=x>-360 ? (o.no===1847||o.no===2662 ? 0 : x>-332 ? 85 : -75) : -53;
    const size=[8014,8152,8064,7747,7426,7052,6811].includes(o.no)?14:16;
    picture+=caption(x,z,o.no,angle,size);
    if(['partial','stale','blocked'].includes(o.status)){
      const u=48+(x-box[0])*k+10*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-10*Math.cos(angle*Math.PI/180);
      picture+='<circle cx="'+u+'" cy="'+v+'" r="4.3" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  picture+=caption(-422,-268.9,'Rua Direita',34,16,'#284653')+caption(-382,-243.5,'Rua Direita',32,15,'#284653')+
    caption(-345,-223.5,'Rua Direita',18,15,'#284653')+caption(-304.5,-213,'8 de Maio',-90,18,'#284653');
  picture+=label(48,1172,28,'Изменения с начала обхода   ·   С учётом соседних фасадов',700)+
    label(48,1218,23,'Домов  '+direitaSurvey.length+'  ·  Этажность  '+direitaCount(t=>t.floor)+'  ·  Контуры стен  '+direitaCount(t=>t.restored)+'  ·  Сторона фасада  '+direitaCount(t=>t.k!==0)+'  ·  Проёмы  '+direitaCount(t=>t.axes||t.ground)+'  ·  Отделка  '+direitaCount(t=>t.decoration))+
    label(48,1267,21,'Углы 1847 и 2662 учтены с площадью. Пометка на доме относится к видимому фасаду. По крышам ведётся отдельный учёт.')+
    label(48,1325,18,'Север вверху   ·   Номера участков проекта   ·   Панорамы 2014, 2020 и 2022 годов   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return picture;
};
await sharp(Buffer.from(direitaMap())).png().toFile(here('direita.png').pathname.replace(/^\/(.:\/)/,'$1'));

