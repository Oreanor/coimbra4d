import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { writeTable } from './studyPlans.mjs';
import { details } from './details1500.mjs';
import { revisit, saveRevisit } from './revisit1500.mjs';

// Fixed selection, including the previous measurements. Never select by the
// current warnings. Two ends of the same joint have separate case numbers.
const file = new URL('../../sites/catalog/facts/coimbra-1185-1500-56-before.tsv',import.meta.url);
export const manual = new Map(readFileSync(file,'utf8').trimEnd().split(/\r?\n/).slice(1).map(l=>{
  const [n,seed,flags,from,to,a,b,u,v,ref,place,pages,note]=l.split('\t');
  assert.ok(note && pages);
  const second=revisit.get(+seed);
  if(second) assert.equal(second.n,+n);
  return [+seed,{n:+n,flags,streets:second?.streets??[from,to],floors:[+a,+b],contacts:[+u,+v],ref,
    place:+n===33?'Corpo de Deus / Coruche':+n===54?'Santiago / Calçada':place,pages,note:second?.note??note}];
}));
assert.equal(manual.size,56);
/** Reviewed plots that are in 1185 no more: the canons' houses, given or confirmed in 1172, stand on them (ticket 498). Nothing is left to compare; the archives of the review keep their rows. */
export const withdrawn = new Set([191185938,1948872247]);

export function describeReview(h,g,u,v,changes) {
  const item=manual.get(h.seed);
  if (!item) return;
  assert.equal(h.seed,g.seed);
  assert.ok(u.trace && v.trace);
  const related = [];
  for (const [j,year] of [1185,1500].entries()) {
    const house=j?g:h;
    const d=details.get(year+'/'+house.seed);
    if (d) {
      if (d.patch.outline) changes.push('уточнён контур '+year);
      if (d.patch.medievalEntry) changes.push('перенос входа '+year);
      if (d.patch.floor!=null) changes.push('порог '+year+' с '+d.before.floor.toFixed(2).replace('.',',')+
        ' до '+house.floor.toFixed(2).replace('.',',')+' м');
    }
    for (const c of details.values()) if (c.key===item.n && c.year===year && c.seed!==h.seed)
      related.push('контур соседа '+c.seed+' в '+year);
    if (item.contacts[j]>.01 && !d?.patch.outline && !related.length && [4,44].includes(item.n))
      changes.push('уточнена граница соседа в '+year);
  }
  changes.push(...related);
  if ([18,19,20].includes(item.n)) changes.push('край открытого места в 1185'+(item.n===20?' и 1500':''));
  if (item.n===26) changes.push('ширина лестницы в 1500');
  return {...item,traces:[u.trace,v.trace]};
}

export function saveManual(review) {
  const numbers=[...manual].filter(([seed])=>!withdrawn.has(seed)).map(([,m])=>m.n).sort((a,b)=>a-b);
  assert.equal(review.length,numbers.length);
  const triplet=v=>v.map(t=>t==null?'—':t.toFixed(2).replace('.',',')).join(' / ');
  const yearCols=y=>['улица','прежний_пол_м','нынешний_пол_м','был_контакт_м2','контакт_м2','вход_восток_юг',
    'фасад_три_луча_м','дверь_три_луча_м','угол_град'].map(k=>k+'_'+y);
  const rows=review.sort((a,b)=>a.m.n-b.m.n).map(({m,h,g,outcome,flags,check,a,b},index)=>{
    assert.equal(m.n,numbers[index]);
    const detail=m.traces.flatMap((trace,i)=>[m.streets[i],m.floors[i],(i?g:h).floor,m.contacts[i],(i?b:a).area,
      check.probes[i].from.join(' / '),triplet(trace.rays),triplet(trace.passage),trace.angle??'']);
    return [m.n,h.seed,'догадка',m.place,m.flags,outcome,flags.join(' · '),m.note,m.pages,check.method,
      ...detail,check.err,'coimbra-1185-1500-56.md#'+m.ref,'../early-coimbra/medieval.html#'+h.seed];
  });
  writeTable('coimbra-1185-1500-56',['номер','ключ','метка','место','было','итог','осталось','решение_условно',
    'источники','пара_по_модели',...yearCols(1185),...yearCols(1500),'макс_невязка_рельефа_м','разбор','карта'],rows);
  saveRevisit(review);
}
