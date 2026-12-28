// The last 36 are a frozen subset, not "whichever alerts remain today".
// Quantities for the street edge are from the same centimetre polygons
// as the comparison map. This does not change the frontage checks.
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { cityIn } from '../../lib/town/city.ts';
import { joined } from './ends.mjs';
import { fitted, throughPortagem } from './widths.mjs';
import { atCorner } from './details1500.mjs';
import { historicStreet } from './historicStreets1500.mjs';
import { streetBand } from './entrances1500.mjs';
import { footprint, sharedArea } from './plotCheck1500.mjs';
import { writeTable } from './studyPlans.mjs';

const read=file=>readFileSync(new URL('../../'+file,import.meta.url),'utf8');
export const revisit=new Map(JSON.parse(read('data/medieval-access.json')).map(m=>[m.seed,m]));
const previous=read('sites/catalog/facts/coimbra-1185-1500-36-before.tsv').trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
assert.equal(revisit.size,36);
assert.deepEqual([...revisit].map(([seed,m])=>[m.n,seed]),previous.map(r=>[+r[0],+r[1]]));

const first32=read('sites/catalog/facts/coimbra-1185-1500-32-before.tsv').trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
const surveyed=[...revisit.values()].filter(r=>r.survey);
assert.equal(surveyed.length,32);
assert.deepEqual(surveyed.map(r=>[r.n,r.seed]),first32.map(r=>[+r[0],+r[1]]));
assert.ok(first32.every(r=>r[4]==='нужна проверка'));

const prior24=read('sites/catalog/facts/coimbra-1185-1500-24-before.tsv').trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
const archive=surveyed.filter(r=>r.archive);
assert.equal(archive.length,24);
assert.deepEqual(archive.map(r=>[r.n,r.seed]),prior24.map(r=>[+r[0],+r[1]]));
assert.ok(prior24.every(r=>r[4]==='нужна проверка'));

const prior17=read('sites/catalog/facts/coimbra-1185-1500-17-before.tsv').trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
const deeds=archive.filter(r=>r.deeds);
assert.equal(deeds.length,17);
assert.deepEqual(deeds.map(r=>[r.n,r.seed]),prior17.map(r=>[+r[0],+r[1]]));
assert.ok(prior17.every(r=>r[4]==='нужна проверка'));

const prior14=read('sites/catalog/facts/coimbra-1185-1500-14-before.tsv').trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
const plan1857=deeds.filter(r=>r.plan1857);
assert.equal(plan1857.length,14);
assert.deepEqual(plan1857.map(r=>[r.n,r.seed]),prior14.map(r=>[+r[0],+r[1]]));
assert.ok(prior14.every(r=>r[4]==='нужна проверка'));

export function pavingChecks(scene) {
  const {year,houses,streets}=scene;
  const raw=JSON.parse(read('data/streets.json'));
  const roads=joined(cityIn({streets:raw,monuments:[],quarters:[],walls:[],sites:[]},year).streets,year);
  const polygon=s=>footprint({outline:s.kind==='square'?s.line:streetBand(s,true)});
  const changes=new Map();
  for(const way of fitted(roads,houses,year)){
    const after=atCorner(way);
    const [current]=throughPortagem([historicStreet(after,year,houses)],scene.monuments);
    if(after===way && current===way) continue;
    assert.deepEqual(current,streets.find(s=>s.id===way.id),way.id);
    // At Sansão the square already includes the fountains and part of
    // the monastery envelope. Check each building separately, so a
    // reduction elsewhere cannot mask a new intrusion at a corner.
    if(current.source.includes('coimbra-1185-1500-14.md')) {
      const old=polygon(after), updated=polygon(current);
      for(const h of [...houses,...scene.monuments]) {
        const block=h.size ? footprint({...h,w:h.size[0],d:h.size[1]}) : footprint(h);
        assert.ok(sharedArea(updated,block)<=sharedArea(old,block)+1e-7,
          way.id+' / '+(h.seed??h.id));
      }
    }
    // Keep the 36-house trim accounting separate from later survey work.
    if(after===way) continue;
    const a=polygon(way), b=polygon(after);
    for(const h of houses) {
      const wall=footprint(h);
      const old=sharedArea(a,wall), current=sharedArea(b,wall);
      assert.ok(current<=old+.00001,way.id+' / '+h.seed);
      if (!revisit.has(h.seed) || old-current<.0001) continue;
      const row={street:way.id,before:+old.toFixed(5),after:+current.toFixed(5)};
      if (!changes.has(h.seed)) changes.set(h.seed,[]);
      changes.get(h.seed).push(row);
    }
  }
  return changes;
}
export function checkPassage(seed,traces,paving,changes) {
  const study=revisit.get(seed);
  if(!study) return;
  const walks=traces.map(t=>t.walk);
  for(const w of walks) assert.ok(w?.path,study.n+' '+w?.reason);
  for(const [j,year] of [1185,1500].entries()) {
    if(paving[j].length) changes.push('край покрытия '+year);
  }
  if(study.survey?.change) changes.push(study.survey.change);
  if(study.archive?.change) changes.push(study.archive.change);
  if(study.streets) changes.push('уточнено направление выхода');
  const error=Math.max(...walks[0].rise.map((v,i)=>Math.abs(walks[1].rise[i]-v)));
  const moved=walks[0].path[0].some((v,i)=>walks[1].path[0][i]!==v);
  return {...study,paving,error:moved?null:+error.toFixed(2)};
}

export function saveRevisit(review) {
  const trio=v=>v.map(t=>t==null?'—':t.toFixed(2).replace('.',',')).join(' / ');
  const yearCols=y=>['улица','третья_проба_на_стыке','фасад_м','дверь_м','пол_минус_земля_у_входа_м',
    'поворот_град','длина_м','подъём_после_площадки_м','макс_уклон_проц','линия_восток_юг_м',
    'исправлена_кромка','было_под_домом_м2','осталось_под_домом_м2'].map(k=>k+'_'+y);
  const rows=review.filter(r=>r.m.revisit).map(({m,h,outcome,flags,check},j)=>{
    const r=m.revisit;
    assert.equal(+previous[j][1],h.seed);
    const detail=m.traces.flatMap((trace,i)=>{
      const w=trace.walk, patches=r.paving[i];
      return [m.streets[i],trace.junction?.name??'',trio(trace.rays),trio(trace.passage),trio(w.rise),
        w.angle,w.length,w.delta,w.grade??'',w.path.map(p=>p.join(' ')).join(' / '),
        ...['street','before','after'].map(key=>patches.map(p=>p[key]).join(' | '))];
    });
    return [m.n,h.seed,'догадка',previous[j][6],outcome,flags.join(' · '),check.method,r.note,
      ...detail,r.error??'вход смещён',check.err,'coimbra-1185-1500-36.md#n'+m.n,'../early-coimbra/medieval.html#'+h.seed];
  });
  assert.equal(rows.length,revisit.size);
  const bySeed=new Map(rows.map(row=>[row[1],row]));
  const fields=y=>['улица_до','улица','фасад_до_м','фасад_м','дверь_м','путь_м','уклон_проц','пол_минус_земля_м'].map(f=>f+'_'+y);
  const survey=surveyed.map(({n,seed,note,survey,archive},i)=>{
    const prev=first32[i], row=bySeed.get(seed);
    assert.ok(row && survey.source && note);
    const metrics=[8,21].flatMap(k=>[prev[k],row[k],prev[k+2],row[k+2],row[k+3],row[k+6],row[k+8],row[k+4]]);
    return [n,seed,'догадка',prev[5],row[4],row[5],survey.source,[survey.change,archive?.change].filter(Boolean).join(' · ') || 'сохранено',note,
      ...metrics,row[34],row[35],'coimbra-1185-1500-32.md#n'+n,row.at(-1)];
  });
  writeTable('coimbra-1185-1500-32',['номер','ключ','метка','было','итог','осталось','основание','изменение','решение_условно',
    ...fields(1185),...fields(1500),'невязка_у_двери_м','невязка_вдоль_стены_м','источники','карта'],survey);
  const current=new Map(survey.map(row=>[row[1],row]));
  function compare({seed,n},entry,old,size) {
    const row=current.get(seed).slice();
    assert.equal(n,+old[0]);
    assert.equal(row[1],+old[1]);
    row[3]=old[5];
    row[6]=entry.source;
    row[7]=entry.change??'сохранено';
    row[8]=entry.note;
    for(const k of [9,17]) {
      row[k]=old[k+1];
      row[k+2]=old[k+3];
    }
    row[row.length-2]='coimbra-1185-1500-'+size+'.md#n'+n;
    return row;
  }
  const header=['номер','ключ','метка','было','итог','осталось','основание','изменение','решение_условно',
    ...fields(1185),...fields(1500),'невязка_у_двери_м','невязка_вдоль_стены_м','источники','карта'];
  writeTable('coimbra-1185-1500-24',header,archive.map((r,i)=>compare(r,r.archive,prior24[i],24)));
  writeTable('coimbra-1185-1500-14',header,plan1857.map((r,i)=>compare(r,r.plan1857,prior14[i],14)));
  writeTable('coimbra-1185-1500-17',header,deeds.map((r,i)=>compare(r,r.deeds,prior17[i],17)));
  writeTable('coimbra-1185-1500-36',['номер','ключ','метка','было','итог','осталось','пара_по_модели','решение_условно',
    ...yearCols(1185),...yearCols(1500),'невязка_у_двери_м','невязка_вдоль_стены_м','источники','карта'],rows);
}
