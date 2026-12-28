// node --experimental-strip-types scripts/town/study1500.mjs
import { strict as assert } from 'node:assert';
import { readFileSync, writeFileSync } from 'node:fs';
import { readTown, planOf, ring, writeTable } from './studyPlans.mjs';
import { footprint, largestOverlap, matchesHalf, nearestStreet, pairedStreet, samePlan } from './plotCheck1500.mjs';
import { priorCalcadaTown } from './calcada.mjs';
import { courtPlan } from '../../lib/town/houses.ts';
import { footOf } from './widths.mjs';
import { inside, middle } from './outlines.mjs';
import { overlapsPlot } from './earlyPlots.mjs';
import { drawnGround, groundOf } from './ground.mjs';
import { originalHouse } from './medievalWalls.mjs';
import { reviewer } from './review1500.mjs';
import { streetBand } from './entrances1500.mjs';

const [before, now] = ['kingdom', 'y1500'].map(readTown).map(priorCalcadaTown);
assert.deepEqual([before.year, now.year], [1185, 1500]);
// This report compares the original land survey. Do not turn the later
// reconstruction from the Tombo into new 1185–1500 correspondences.
const original = JSON.parse(readFileSync('data/kingdom-reference.json', 'utf8')).houses;
const byKey = arr => new Map(arr.map(h => [h.seed, h]));
const prior = byKey(before.houses), current = byKey(now.houses);
assert.equal(prior.size, before.houses.length);
assert.equal(current.size, now.houses.length);
const sources = original.filter(h => prior.has(h.seed));
const legacy = byKey(sources);
const joined = new Map(), children = new Map();
for (const wide of sources) {
  const parent = originalHouse(prior.get(wide.seed),1185);
  if (samePlan(parent, wide)) continue;
  // Rectangles and explicit outlines may start at opposite ends of the frontage.
  const part = matchesHalf(parent, wide, 1) ? 1 : 2;
  assert.ok(matchesHalf(parent, wide, part), 'old parent ' + wide.seed);
  const second = before.houses.filter(h => matchesHalf(h, wide, 3 - part));
  assert.equal(second.length, 1);
  joined.set(second[0].seed, wide);
}
for (const h of now.houses) if (h.plot1185) {
  const { seed, part } = h.plot1185, old = prior.get(seed);
  assert.ok(old && (part ? matchesHalf(h, old, part) : samePlan(old, h)));
  if (!children.has(seed)) children.set(seed, []);
  children.get(seed).push(h);
}
const footA = before.houses.map(footprint), footB = now.houses.map(footprint);
const quarry = now.quarters.find(q => q.id === 'pedreira-1300' && q.built === 0);
const ground = await groundOf('public/y1500/dem/14', 1100), drawn = drawnGround(ground);
const decisions = await reviewer(before,now,ground);
const allocated = now.houses.map(h => footprint(originalHouse(h,1500)));
// Check the missing plans against the published result. The estimate under the
// former floor uses rounded tiles, not a reconstruction of construction levels.
function limitOnSite(h, ref) {
  const plan = footOf(h), center = middle(plan);
  const q = now.quarters.findLast(t => inside(t.outline, ...center));
  if (quarry && q === quarry) return 'в границах каменоломни Педрейра';
  if (!q?.built || q.kind === 'farms') return 'вне застраиваемого городского квартала';
  const neighbour = now.houses.find(g => overlapsPlot(footOf(g), plan));
  if (neighbour) return 'конфликт границ по осям с домом ' + neighbour.seed;
  const [,,a,b] = plan;
  if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 2.6)
    return plan.length === 4 ? 'задняя сторона уже 2,6 м' : 'короткий уступ сложного плана, нужна ручная проверка';
  const bottom = Math.min(...plan.flatMap((p, i) => {
    const r = plan[(i + 1) % plan.length], mid = p.map((v, j) => (v + r[j]) / 2);
    return [ground(...p), ground(...mid), drawn(...p), drawn(...mid)];
  }));
  if (ref && ref.floor - bottom > 4)
    return 'от прежнего пола до низа основания более 4 м';
  return 'ограничение участка или рельефа';
}
const describe = h => ({ seed: h.seed, kind: h.kind, w: h.w, floors: h.floors, floor: h.floor, ring: ring(h),
  yard: h.kind === 'court' ? courtPlan(footOf(h)).inner.map(p => p.map(n => Math.round(n * 100) / 100)) : undefined });
const status = { same: 'целый', merge: 'объединение', restored: 'возвращён', added: 'добавлен', split: 'разделён', lost: 'без привязки' };
const info = h => [h.seed, h.kind, ...h.at, h.turn, h.w, h.d, h.floors, h.floor];
const props = y => ['ключ', 'тип', 'восток_м', 'юг_м', 'азимут', 'фасад_м', 'глубина_м', 'этажи', 'пол_м'].map(s => s + '_' + y);
const links = [], review = [], audit = [], marks = [], covered = new Set();
const flag = b => b ? 'да' : 'нет';
const label = 'догадка';
for (const h of before.houses) {
  const seed = h.seed, ref = legacy.get(seed) ?? joined.get(seed), later = current.get(ref?.seed ?? seed);
  const added = children.get(seed);
  const next = added ?? (later && samePlan(ref ?? originalHouse(h,1185), originalHouse(later,1500)) ? [later] : []);
  const split = next.length === 2;
  const merge = ref && !samePlan(ref, originalHouse(h,1185));
  if (next.length === 1 && !merge) assert.ok(samePlan(h, next[0]), 'mismatched walls ' + seed);
  if (split) assert.deepEqual(next.map(g => g.plot1185.part), [1, 2]);
  if (merge && next.length) assert.ok(matchesHalf(h, next[0], 1) || matchesHalf(h, next[0], 2));
  const how = !next.length ? 'lost' : merge ? 'merge' : split ? 'split' : ref ? (added ? 'restored' : 'same') : 'added';
  const shared = pairedStreet(h, next, before.streets, now.streets);
  const nominal = shared ?? [nearestStreet(h, before.streets), nearestStreet(next[0] ?? h, now.streets)];
  const check = decisions.inspect(h,next[0],nominal);
  const streets = check?.route ?? nominal;
  const occupied = !next.length && h.kind !== 'farm' ? largestOverlap(h, footB, false) : null;
  // A missing parent can itself have been clipped on the 1185 side.
  // Compare both unedited plots to recover the reason it was omitted.
  const earlier = occupied && largestOverlap(originalHouse(h,1185),allocated,false);
  const freed = earlier?.area > .01 && occupied.area <= .01;
  const result = next.length ? status[how] : h.kind === 'farm' ? 'хозяйство вне отбора' :
    freed ? 'при расстановке пересечение с домом '+earlier.seed+' ('+earlier.area+' м²), после правки снято' :
    occupied?.area > .01 ? 'пересечение с домом 1500' : !shared ? 'нет строгой пары фасадов' : limitOnSite(h, ref);
  const ids = next.map(g => g.seed).join(' | ');
  review.push([label, seed, ref?.seed ?? '', result, ids, ...streets, flag(shared), occupied?.seed ?? '', occupied?.area ?? '', h.plot1000?.seed ?? '', check?.method ?? '']);
  if (!next.length && !ref) continue;
  const a = largestOverlap(h, footA);
  const b = next.map(g => largestOverlap(g, footB));
  const diff = next.map(g => +((g.floor - h.floor).toFixed(2)));
  const flags = [];
  if (!(check?.valid ?? shared)) flags.push('фасад');
  if (diff.some(n => Math.abs(n) > 1.5)) flags.push('высота пола');
  if (a.area > .01 || b.some(o => o.area > .01)) flags.push('контакт соседей');
  const flagText = flags.join(' · ');
  if (legacy.has(seed)) {
    const second = merge ? before.houses.find(g => joined.get(g.seed)?.seed === seed) : null;
    audit.push([label, seed, second?.seed ?? '', merge ? 'две половины' : 'целый', result, ids,
      ...streets, flag(shared), h.w, ref.w, h.floor, ref.floor, next[0]?.floor ?? '', diff[0] ?? '',
      a.area, b[0]?.area ?? '', flagText, occupied?.seed ?? '', occupied?.area ?? '',check?.method??'']);
  }
  for (const [j, g] of next.entries()) {
    covered.add(g.seed);
    links.push([label, status[how], ...info(h), ...info(g), diff[j], ...streets, flag(shared), h.plot1000?.seed ?? '',
      a.seed ?? '', a.area, b[j].seed ?? '', b[j].area, flagText, check?.method??'']);
  }
  marks.push({ seed, streets, at: h.at, turn: h.turn, w: h.w, d: h.d, how,
    old: describe(h), next: next.map(describe), earlier: h.plot1000?.seed,
    mate: merge ? (joined.get(seed)?.seed ?? before.houses.find(g => joined.get(g.seed)?.seed === seed).seed) : undefined,
    flags, shared: !!shared, result, overlap: [a.area, ...b.map(o => o.area)],
    inspected: check ? decisions.record(h,next[0],check,flags,a,b[0]) : undefined,
    quarry: !next.length && quarry && inside(quarry.outline, ...middle(footOf(h))) || undefined });
}

assert.equal(legacy.size, audit.length);
decisions.save();
assert.equal(new Set(marks.map(p => p.seed)).size, marks.length);
marks.sort((a, b) => a.streets[0].localeCompare(b.streets[0], 'en') || a.at[1] - b.at[1]);
writeTable('coimbra-1185-1500-audit', ['метка','исходный_ключ','второй_ключ_1185','прежнее_сопоставление','итог',
  'ключ_1500','улица_1185','улица_1500','строгая_пара','фасад_1185_м','был_фасад_1500_м','пол_1185_м','был_пол_1500_м',
  'пол_1500_м','изменение_пола_м','пересечение_1185_м2','пересечение_1500_м2','проверить','другой_дом_1500','занято_им_м2','пара_по_модели'], audit);
writeTable('coimbra-1185-1500-review', ['метка','ключ_1185','исходная_связь','итог','ключи_1500','улица_1185','улица_1500',
  'строгая_пара','другой_дом_1500','занято_им_м2','ключ_1000','пара_по_модели'], review);
writeTable('coimbra-1185-1500-plots', ['метка','результат', ...props(1185), ...props(1500), 'изменение_пола_м',
  'улица_1185','улица_1500','строгая_пара','ключ_1000','сосед_1185','пересечение_1185_м2','сосед_1500','пересечение_1500_м2','проверить','пара_по_модели'], links);
const out = 'sites/catalog/early-coimbra/';
const save = (f, name, obj) => writeFileSync(out + f + '.js', '// Generated by scripts/town/study1500.mjs\nconst ' + name + ' = ' + JSON.stringify(obj) + ';\n');
const plans=[before,now].map(t=>{
  const plan=planOf(t);
  plan.streets.forEach((s,i)=>{ s.band=streetBand(t.streets[i]); });
  return plan;
});
save('medieval-plans', 'medievalPlans', { plans, marks, quarry: quarry?.outline });
const forward = {};
for (const p of marks) if (p.earlier && p.next.length) (forward[p.earlier] ??= []).push(p.seed);
save('to-1500', 'to1500', forward);
const count = arr => arr.reduce((obj, key) => { obj[key] = (obj[key] ?? 0) + 1; return obj; }, {});
const paired = marks.filter(m => m.next.length);
console.log({ before: prior.size, now: current.size, audit: count(audit.map(r => r[4])), plots: paired.length, next: covered.size,
  rows: links.length, review: count(review.map(r => r[3])), flags: count(paired.map(m => m.flags.join('+') || 'ok')),
  streets: new Set(paired.filter(m => m.shared).map(m => m.streets[0])).size, from1000: Object.keys(forward).length });
