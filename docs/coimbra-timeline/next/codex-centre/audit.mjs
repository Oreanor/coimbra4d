// Build the street-by-street register from the same model and plot index as progress.mjs.
// The dated visits are append-only. A later model revision never inherits an earlier sign-off silently.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { readSeen } from '../../../../scripts/town/seen.mjs';
import { outlineSeed } from '../../../../scripts/town/plots.mjs';
import { buildHouse } from '../../../../lib/town/houses.ts';
import { MeshKit } from '../../../../src/world3d/landmarks/meshKit.ts';

const here=name=>new URL(name,import.meta.url);
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,16);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const keyByNo=a=>new Map(a.map(r=>[r.no,r]));
const roofTypes = {eaves:'скаты к улице и двору',gable:'фронтон',hip:'вальмовая',flat:'плоская'};
const features = {sideGable:'боковой щипец',shapedEnd:'фигурный щипец',mansard:'мансарда',eavesGallery:'крытая галерея',boxDormers:'слуховые окна',dormer:'слуховое окно',roofRooms:'надстройка',terrace:'терраса',roofBalustrade:'балюстрада',crownedDormers:'слуховые окна с завершением',oculi:'окулюсы',setback:'отступ',shallowRoof:'пологий скат',retained:'осталась только стена'};
const source = h => {
  const m=h?.lidar;
  if (!h) return 'Нет отдельного корпуса';
  if (m?.cmc) return 'Муниципальная съёмка и LiDAR';
  if (m?.compound?.photo) return 'Ортофото и LiDAR';
  if (m?.compound) return 'Сложные скаты по LiDAR';
  if (m?.parts) return 'Корпуса по LiDAR';
  if (m?.planes) return 'Плоскости по LiDAR';
  if (m) return 'Высоты по LiDAR';
  if (h.front?.profile) return 'Профиль из замеров проекта';
  if (h.front?.roof || h.front?.mansard) return 'Задано в описании фасада';
  return 'Без отдельной отметки';
};
// Compare the top cover, not windows, railings or the house's position in the array.
// Normalise the height separately so raising a house does not count as a new roof shape.
// Shared vertices give the same signature regardless of triangle winding or the diagonal of a quad.
function topCover(h) {
  if (!h) return null;
  const kit=new MeshKit(), points=[], finishes=new Set();
  buildHouse(kit,h,2026,0);
  for (const [material,vertices] of kit.parts) {
    if (!/^(tile|tileOld|tilePale|tileGlazed|slate|lead|gravel|thatch|roofGreen)$/.test(material)) continue;
    for (let i=0;i<vertices.length;i+=18) {
      if (vertices[i+4]<.25 || vertices[i+1]<h.floor+2.25) continue;
      finishes.add(material);
      for (let j=i;j<i+18;j+=6) points.push([vertices[j],vertices[j+1],vertices[j+2]].map(n=>Math.round(n*100)));
    }
  }
  if (!points.length) return null;
  const high=Math.max(...points.map(p=>p[1]));
  return {shape:digest([...new Set(points.map(([x,y,z])=>[x,y-high,z].join(',')))].sort()),high:high/100,finish:[...finishes].sort()};
}
function roofDiff(a,b) {
  if (!a || !b) return 'Нет пары для сравнения';
  if (a.shape!==b.shape) return 'Изменилась геометрия покрытия';
  if (Math.abs(a.high-b.high)>.02) return 'Изменилась только отметка верха';
  if (!equal(a.finish,b.finish)) return 'Изменился материал';
  return 'Изменений покрытия не выявлено';
}
const checkKinds = ['match','adjusted','partial','blocked','ask'];
const roofKinds = ['full','detail','edge','hidden'];
export function makeAudit({streets,notes,records,prior,preview,replaced,outlines,town}) {
  const pub='public/today/town.json.gz';
  const live=existsSync(pub)?new Map(JSON.parse(gunzipSync(readFileSync(pub))).houses.map(h=>[h.seed,h])):new Map();
  const byNo=keyByNo(notes), lead=keyByNo(readSeen()), visits=new Map();
  const journal=here('seen/visits.jsonl');
  const scheduled=new Map(streets.flatMap(s=>s.houses.map(h=>[h.no,h])));
  for (const line of (existsSync(journal)?readFileSync(journal,'utf8'):'').split(/\r?\n/).filter(Boolean)) {
    const v=JSON.parse(line), original=scheduled.get(v.no);
    assert.ok(original && equal(original.at,v.at),'visit location '+v.no);
    assert.ok(checkKinds.includes(v.face) && roofKinds.includes(v.roof),'visit category '+v.no);
    assert.ok(/^20\d\d-\d\d-\d\d$/.test(v.checked) && /^[a-f0-9]{16}$/.test(v.version) && v.seen && v.evidence,'incomplete visit '+v.no);
    assert.ok([v.seen,...(v.alsoSeen??[])].every(d=>/^20\d\d-(0[1-9]|1[0-2])$/.test(d)),'photo month '+v.no);
    if (['partial','blocked','ask'].includes(v.face)) assert.ok(v.next,'missing reason '+v.no);
    if (v.roofChange) assert.ok(v.roof==='detail'||v.roof==='full','unverified roof work '+v.no);
    const history=visits.get(v.no)??[];
    assert.ok(!history.length || history.at(-1).checked<=v.checked,'visit order '+v.no);
    history.push(v); visits.set(v.no,history);
  }
  const register=[];
  for (const street of streets) for (const lot of street.houses) {
    const {no,at,lat,lng}=lot, outline=outlines[no], seed=outlineSeed(outline.m);
    const r=byNo.get(no), l=lead.get(no), a=prior.get(seed), h=preview.get(seed), p=live.get(seed), t=records.get(no);
    const history=visits.get(no)??[], last=history.at(-1), note=r??l;
    const surveyed=!!(r&&!r.skip), delegated=!!(r?.monument||replaced.has(no));
    // We can only name a specific edit if both versions are available. The retrospective
    // comparison is limited to the surveyed houses with a saved starting mesh.
    const before=t?topCover(a):null, after=t?topCover(h):null;
    const version=digest([at,note??null,h?.outline,h?.floor,h?.floors,h?.front,h?.lidar,after]);
    const stale=!!last && last.version!==version;
    const exact=!!t&&!!p&&p.floors===h.floors&&equal(p.outline,h.outline)&&equal(p.front,h.front);
    const published=t ? exact ? 'Та же запись в приложении' : 'Только пробная версия' : 'Нет сравнения';
    const status=stale?'stale':last?.face??(r?.skip?'blocked':delegated?'ask':surveyed?'recorded':l?'lead':'todo');
    const due=stale?'Изменилась версия модели или наблюдения':last ? (last.next??'') :
      (r?.skip ? r.note||r.skip : delegated?'Проверить с ведущей':surveyed?'Сверить результат с панорамой по новому журналу':
      l?'Независимо проверить наблюдение ведущей':'Первый осмотр');
    const m=h?.front, special=Object.keys(features).filter(k=>m?.[k]).map(k=>features[k]);
    const roofHistory=history.filter(v=>v.roofChange);
    const lastEdit=roofHistory.at(-1);
    const design=t?Object.keys(features).filter(k=>m?.[k]&&!equal(m[k],a?.front?.[k])).map(k=>features[k]):[];
    const photos=[...new Set([last?.seen,note?.seen,...(note?.alsoSeen??[]),...(last?.alsoSeen??[])].filter(Boolean))];
    const row={no,at,lat,lng,street:street.street,part:lot.part??'',viewStreet:note?.street??street.street,version,status,photos,
      who:r?'Codex':l?'Ведущая':'',sourceNote:note?.note??'',view:last?.view??note?.view??'',history,due,
      floors:{original:a?.floors??null,outline:lot.floors,street:note?.floors?.down??null,other:note?.floors?.up??null,preview:h?.floors??null,app:p?.floors??null},
      model:!!t,published,exact,roof:{source:source(h),live:source(p),type:roofTypes[m?.roof]??'',special,design,
        checked:stale?'pending':last?.roof??'pending',change:lastEdit?.roofChange??'',editDate:lastEdit?.checked,
        editCurrent:lastEdit?.version===version,observation:note?.attic??null,
        difference:t?roofDiff(before,after):'Нет сравнения',before,after,heights:m?.profile??(h?.lidar?{eaves:h.lidar.eaves,ridge:h.lidar.ridge}:null)},
      changes:t?{floors:t.floor,outline:t.restored,orientation:t.k!==0,upper:t.axes,ground:t.ground,finish:t.decoration,openingsBefore:t.before,openingsAfter:t.after,
        cornerErrorBefore:Math.round(t.priorError*100),cornerErrorAfter:Math.round(t.nowError*100)}:null};
    register.push(row);
  }
  assert.equal(new Set(register.map(h=>h.no)).size,scheduled.size);
  assert.equal(register.length,scheduled.size);
  const number=fn=>register.filter(fn).length;
  const stats={total:register.length,status:Object.fromEntries([...new Set(register.map(h=>h.status))].map(s=>[s,number(r=>r.status===s)])),
    roofEdits:number(r=>r.roof.change),roofDesign:number(r=>r.roof.design.length),roofWhole:number(r=>r.roof.checked==='full'),flights:number(r=>/Муниципальная|Ортофото/.test(r.roof.source)),
    roofNumbers:register.filter(r=>r.roof.change).map(r=>r.no),designNumbers:register.filter(r=>r.roof.design.length).map(r=>r.no),
    added:number(r=>r.model),inApp:number(r=>r.exact),byMe:number(r=>r.history.some(v=>!['blocked','ask'].includes(v.face))||r.who==='Codex'&&r.status!=='blocked'),
    confirmed:number(r=>['match','adjusted'].includes(r.status)),profile:number(r=>r.roof.source==='Профиль из замеров проекта'),
    cover:number(r=>r.roof.difference==='Изменилась геометрия покрытия'),heightOnly:number(r=>r.roof.difference==='Изменилась только отметка верха')};
  const exportData={generated:new Date().toISOString(),stats,houses:register};
  writeFileSync(here('audit.json'),JSON.stringify(exportData));
  const xy=register.map(r=>r.at);
  const min=i=>Math.min(...xy.map(p=>p[i]))-45, max=i=>Math.max(...xy.map(p=>p[i]))+45;
  const box=[min(0),min(1),max(0)-min(0),max(1)-min(1)];
  const roads=town.streets.filter(s=>s.line.some(([x,z])=>x>=box[0]&&x<=box[0]+box[2]&&z>=box[1]&&z<=box[1]+box[3])).map(s=>[s.width||3,s.line]);
  const data={...exportData,box,roads,rings:register.map(r=>outlines[r.no].ring)};
  const template=readFileSync(here('audit-template.html'),'utf8');
  assert.equal(template.split('<!--DATA-->').length,2,'audit data marker');
  const html=template.replace('<!--DATA-->',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
  writeFileSync(here('audit.html'),html);
  return stats;
}
