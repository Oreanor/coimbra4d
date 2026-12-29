import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { YEARS } from '../../../lib/town/years.ts';
import { evidenceFor, sourceCounts, facadeProgress } from './data.mjs';

test('A modern inspection only suggests continuity back to construction, including that year',()=>{
  const rows=[['plan',0],['plan',0],['later',1],['rule',null],['known','old']];
  const progress=y=>facadeProgress(y,rows,new Set([0,1]),[{built:1660},{built:1900}]);
  assert.deepEqual(progress(1570),{total:2,checked:[],probable:[]});
  for(const year of [1660,1777,1873,1934])
    assert.deepEqual(progress(year),{total:2,checked:[],probable:[0]});
  assert.deepEqual(progress(2026),{total:2,checked:[0],probable:[]});
});
import { openQuestions } from './gaps.mjs';

test('Questions follow later evidence, partial answers, and changes of street visibility',()=>{
  const entry=(task,answer,next,source='book')=>[source,'','Tower',task,'p.5',answer,next,'ref'].join('\t');
  const lines=['header',entry('height','','Find plan'),entry('door','','Find photograph')];
  const read=()=>openQuestions(lines.join('\n'),[]);
  assert.equal(read().length,2);
  lines.push(entry('height','Plan found','Check scale','archive'));
  assert.deepEqual(read().map(q=>q.need),['Check scale','Find photograph']);
  lines.push(entry('height','12 m','','survey'));
  assert.deepEqual(read().map(q=>q.need),['Find photograph']);
  lines.push(entry('height','','Check date'));
  assert.equal(read().length,2);
  const street=status=>openQuestions('header',[[1,'Rua',status],[2,'Rua','match']]);
  assert.equal(street('blocked').length,1);
  assert.equal(street('adjusted').length,0);
});

test('An improved facade, a later footprint and a contemporary plan are different evidence', () => {
  const o = { built:1890, since:1880, age:[1850,1900,'A'] };
  assert.equal(evidenceFor(2026,o), 'map');
  assert.equal(evidenceFor(1873,o), 'plan');
  assert.equal(evidenceFor(1777,o), 'later');
  assert.equal(evidenceFor(1777,{...o,stood:1777}), 'plan');
  for(const grade of 'ABCDE')
    assert.equal(evidenceFor(1873,{built:1860,age:[1810,1870,grade]}),grade);
  assert.equal(evidenceFor(1500,null,true),'rule');
  assert.equal(evidenceFor(1570,null,true),'block');
  assert.equal(evidenceFor(1934,null,false),'rule');
});

test('Usage counts unique records with evidence and excludes mere mentions, notes and requests', () => {
  const records = ['Есть выписки','По карточкам','Есть заметки','Только ссылки','Запрос','Нет записи','К разбору']
    .map((state,i)=>({state,group:'test', files:i===1?[]:['a','b']}));
  const counts=sourceCounts(records);
  assert.equal(counts.used,2);
  assert.equal(counts.total,7);
  assert.equal(counts.files.used,1);
  assert.equal(counts.files.total,6);
  assert.equal(counts.groups[0].requests,1);
});

test('Offline report covers every town snapshot and preserves the street register', () => {
  const html=readFileSync('sites/catalog/status.html','utf8');
  const data=JSON.parse(html.split('<script id="data" type="application/json">')[1].split('</script>')[0]);
  assert.deepEqual(data.years,YEARS.map(y=>y.year));
  const active=new Set(data.map.inProgress);
  assert.equal(active.size,data.map.inProgress.length);
  const confirmed=new Set(data.layers[2026].facades.checked);
  for(const no of active) assert.ok(!confirmed.has(no));
  for(const {no} of JSON.parse(readFileSync('data/republica-2026.json','utf8')))
    assert.ok(active.has(no)||confirmed.has(no));
  const parts=data.places.flatMap(s=>s.parts);
  for(const {id,year} of YEARS){
    const t=JSON.parse(gunzipSync(readFileSync('public/'+id+'/town.json.gz')));
    const layer=data.layers[year];
    assert.equal(layer.houses.length,t.houses.length);
    assert.deepEqual(t.houseEvidence,layer.houses.map(h=>h[0]),'3D house evidence for '+year);
    assert.deepEqual(parts.filter(p=>p.years.includes(year)).map(p=>p.id).sort(),t.monuments.map(p=>p.id).sort());
    assert.deepEqual(layer.named.map(p=>p[0]),t.monuments.map(m=>m.trust));
    for(const [code,,ring] of [...layer.houses,...layer.named]){
      assert.ok(['map','plan','A','B','C','D','E','later','block','rule','known','restored','guess'].includes(code));
      assert.ok(ring.length>=6&&ring.every(Number.isFinite));
    }
  }
  const audit=JSON.parse(readFileSync('sites/coimbra-timeline/next/codex-centre/audit.json','utf8'));
  const visited=data.map.views.filter(v=>!v.outside);
  assert.equal(data.map.houses.length,audit.stats.total);
  assert.equal(new Set(visited.map(v=>v.no)).size,audit.stats.total-audit.stats.status.todo);
  assert.equal(visited.filter(v=>['adjusted','match'].includes(v.status)).length,audit.stats.confirmed);
  const sample=data.map.survey;
  assert.equal(new Set(sample.map(h=>h.no)).size,76);
  assert.equal(sample.filter(h=>!h.outside).length,2);
  for (const h of sample) {
    const centre=audit.houses.find(row=>row.no===h.no);
    assert.equal(h.outside,!centre);
    if (centre) assert.equal(h.status,centre.status);
    assert.ok(data.map.views.filter(v=>v.no===h.no).length<=1);
  }
  assert.ok(!html.includes('audit.html##'));
  assert.ok(data.sources.used===data.sources.groups.reduce((n,g)=>n+g.used,0));
});

test('Local marker corresponds to the complete page and requests are only shown under gaps', () => {
  const html=readFileSync('sites/catalog/status.html','utf8');
  const marker=readFileSync('sites/catalog/status/version.js','utf8');
  const meta=html.match(/<meta name="status-version" content="([a-f0-9]{20})">/);
  assert.ok(meta);
  assert.equal(createHash('sha256').update(html.replace(meta[0],'<!-- VERSION -->')).digest('hex').slice(0,20),meta[1]);
  assert.equal(marker.trim(),`window.coimbraStatusVersion="${meta[1]}";`);
  assert.ok(!html.includes('Most Wanted')&&!html.includes('<section id="library">'));
  assert.match(html,/<section id="gaps">[\s\S]*?id="copy"[\s\S]*?id="gapsList"/);
});

test('Check only metadata, skip unchanged or unfinished reports, remember view before refreshing', async () => {
  const code=readFileSync('sites/catalog/status/live.js','utf8');
  let version='same', reloads=0, saved;
  const context={
    location:{pathname:'/status',href:'http://localhost/status',reload:()=>reloads++},
    document:{querySelector:()=>({content:'same'}),querySelectorAll:()=>[],addEventListener(){}},
    sessionStorage:{getItem:()=>null,removeItem(){},setItem:(_,s)=>saved=JSON.parse(s)},
    $:()=>({classList:{add(){},remove(){}},dataset:{year:'1934'},value:'Sofia'}),
    fetch:async(_,init)=>{assert.equal(init.method,'HEAD');return {ok:!!version,headers:{get:()=>version}}},
    addEventListener(){},setTimeout(){},clearTimeout(){},getSelection(){},AbortSignal,
    historical:true,pending:false,selected:'Rua da Sofia',cx:4,cy:5,scale:2,pick:null,
    limit:10,gapLimit:35,scrollY:110,offline:false,drag:null,
  };
  runInNewContext(code,context);
  await context.checkVersion();
  version=null;
  await context.checkVersion();
  assert.equal(reloads,0);
  version='changed';
  await context.checkVersion();
  assert.equal(reloads,1);
  assert.equal(saved.view.year,'1934');
  assert.equal(saved.view.scale,2);
  assert.equal(saved.view.fields.object,'Sofia');
});

test('Status UI switches Russian, English and Portuguese using the embedded dictionaries',()=>{
  const html=readFileSync('sites/catalog/status.html','utf8');
  const data=JSON.parse(html.split('<script id="data" type="application/json">')[1].split('</script>')[0]);
  const ui=html.split('<script data-section="status">')[1].split('</script>')[0];
  const context={window:{},places:data.places,locale:{lang:'ru'}};
  runInNewContext(ui.slice(ui.indexOf('window.sectionLabels ='),ui.lastIndexOf('(() => {'))+
    'const labels=window.sectionLabels;'+ui.slice(ui.indexOf('const clean ='),ui.indexOf('function update(node,attr)')),context);
  const samples=['Сколько объектов подлежит проверке','В работе','133 сверено · 436 в работе',
    'Достоверность · 1934 год','Участок № 42','Сканы периодики','Возможно, тот же дом · фасад не сверён'];
  for(const lang of ['en','pt','ru']){
    context.locale.lang=lang;
    for(const text of samples){
      const result=context.translate(text);
      if(lang==='ru') assert.equal(result,text);
      else assert.doesNotMatch(result,/[а-яё]/i);
    }
    assert.equal(context.translate('В работе'),{ru:'В работе',en:'In progress',pt:'Em curso'}[lang]);
  }
});
