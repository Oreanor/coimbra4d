import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { originalHouse, wallChanges, levelChanges } from './medievalWalls.mjs';
import { approach, crossCheck } from './entrances1500.mjs';
import { groundOf } from './ground.mjs';
import { manual, withdrawn, describeReview, saveManual } from './manual1500.mjs';
import { revisit, pavingChecks, checkPassage } from './revisit1500.mjs';
import { ring, writeTable } from './studyPlans.mjs';

export const previousCases=()=>readFileSync('sites/catalog/facts/coimbra-1185-1500-315-before.tsv','utf8')
  .trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
const cm=v=>Math.round(v*100)/100;
const display=(n)=>n.toFixed(2).replace('.',',');
const point=p=>p?.join(' / ') ?? '';
const three=r=>r?.map(v=>v==null?'—':display(v)).join(' / ')??'';

export async function reviewer(before,now,ground) {
  const cases=new Map(previousCases().map(r=>[+r[2],r]));
  assert.equal(cases.size,315);
  for (const seed of withdrawn) assert.ok(cases.has(seed) && !before.houses.some(h=>h.seed===seed), 'stands in 1185 '+seed);
  const old=approach(before,await groundOf('public/kingdom/dem/14',1100)), current=approach(now,ground);
  const report=[], hand=[];
  const paving=[before,now].map(pavingChecks);
  function inspect(h,g,streets) {
    const row=cases.get(h.seed);
    if(!row) return null;
    assert.equal(g?.seed,+row[11]);
    const specimen=manual.get(h.seed);
    const angles=revisit.get(h.seed)?.angles;
    const u=old(h,h,specimen?.streets[0],angles?.[0]), v=current(g,h,specimen?.streets[1],angles?.[1]);
    const {pair,valid,method}=crossCheck(u,v);
    const delta=cm(g.floor-h.floor), land=u.levels.map((z,i)=>cm(v.levels[i]-z));
    const err=cm(Math.max(...land.map(d=>Math.abs(delta-d))));
    const matches=Math.abs(delta)>1.5 && err<=.35;
    const route=pair?.map(t=>t.name) ?? specimen?.streets ?? streets;
    const probes=[u,v].map((p,i)=>{
      const pass=pair?.[i] ?? p.entries.find(t=>t.name===route[i]);
      const reason=pass?.full?'три точки и вход':p.failed[route[i]] ?? 'нет подходящего участка';
      return {from:pass?.door??p.door,to:pass?.to,gap:pass?.gap,rays:pass?.rays,reason};
    });
    let why='';
    if(!valid) {
      if (!pair && u.entries.length && v.entries.length) why='Входы выходят на разные линии.';
      else if(!pair) why='Не удалось связать входы с одной улицей.';
      else why='Совпали выходы на улицу, часть фасада остаётся под вопросом.';
      why+=' '+probes.map((p,i)=>(i?'1500':'1185')+' — '+p.reason).join('. ')+'.';
    }
    const changes=[];
    const prior=originalHouse(h,1185);
    const wall=wallChanges.get(h.seed);
    if(wall && prior!==h && prior.outline!==h.outline) changes.push(wall.neighbour?'уступ у дома '+wall.neighbour:'общая граница');
    for (const [j,year] of [1185,1500].entries()) {
      const house=j?g:h, level=levelChanges.get(year+'/'+house.seed);
      if (level && house.floor===level.floor) changes.push(level.before===level.floor?'профиль земли '+year:
        'пол '+year+' с '+display(level.before)+' до '+display(level.floor)+' м');
    }
    const individual=describeReview(h,g,u,v,changes);
    if (angles) individual.revisit=checkPassage(h.seed,individual.traces,paving.map(m=>m.get(h.seed)??[]),changes);
    const initial=row.at(-1), contacts=[+row[26],+row[28]];
    return {valid,method,route,why,probes,land,err,matches,changes,initial,contacts,individual,
      earlier:prior.outline!==h.outline ? ring(prior):undefined};
  }
  function record(h,g,check,flags,a,b) {
    const row=cases.get(h.seed);
    const outcome=!flags.length?'снято':flags.length===1 && check.matches?'согласуется с рельефом':'нужна проверка';
    if (check.individual) hand.push({m:check.individual,h,g,outcome,flags,check,a,b});
    const [x,y]=check.probes;
    const entry=p=>[point(p.from),p.gap??'',three(p.rays),p.reason];
    const detail=check.changes.join(' · ') || 'геометрия сохранена';
    const note=[];
    if(check.initial.includes('контакт') && !flags.includes('контакт соседей')) note.push('наложение устранено');
    if(check.initial.includes('фасад') && check.valid) note.push('проверена линия выхода');
    if(check.initial.includes('высота пола') && !flags.includes('высота пола')) note.push('после проверки порога разность полов не превышает 1,5 м');
    if(check.why) note.push(check.why);
    if(check.individual) note.push('Ручная сверка № '+check.individual.n+'. '+check.individual.note);
    if(flags.includes('контакт соседей')) note.push('остаётся наложение, сосед указан в строке');
    if(flags.includes('высота пола')) note.push(check.matches?'перепад согласуется с рельефом':'перепад не объяснён полностью');
    report.push(['догадка',h.seed,g.seed,outcome,check.initial,flags.join(' · '),detail,note.join(' · '),
      ...check.route,check.method,...entry(x),...entry(y),row[10],h.floor,row[19],g.floor,cm(g.floor-h.floor),
      ...check.land,check.err,...check.contacts,a.area,b.area,a.seed??'',b.seed??'','../early-coimbra/medieval.html#'+h.seed]);
    return {...check,outcome,adjacent:[a.seed,b.seed]};
  }
  function save() {
    assert.equal(report.length,cases.size-withdrawn.size);
    saveManual(hand);
    const cols=y=>['вход_восток_юг','до_края_м','три_луча_м','проверка_выхода'].map(k=>k+'_'+y);
    writeTable('coimbra-1185-1500-315', ['метка','ключ_1185','ключ_1500','решение','было','осталось','изменение','обоснование',
      'улица_1185','улица_1500','пара_по_модели',...cols(1185),...cols(1500),
      'был_пол_1185','пол_1185','был_пол_1500','пол_1500','разность_полов_м','рост_земли_10%','рост_земли_50%','рост_земли_90%',
      'расхождение_макс_м','было_м2_1185','было_м2_1500','стало_м2_1185','стало_м2_1500','сосед_1185','сосед_1500','карта'],report);
  }
  return {inspect,record,save};
}
