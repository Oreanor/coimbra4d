// Build the street-by-street register from the same model and plot index as progress.mjs.
// The dated visits are append-only. A later model revision never inherits an earlier sign-off silently.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { clearedSite, readSeen } from '../../../../scripts/town/seen.mjs';
import { outlineSeed } from '../../../../scripts/town/plots.mjs';
import { digest, LEVEL, SHIFTS } from '../../../../scripts/town/visitStamp.mjs';
import { buildHouse } from '../../../../lib/town/houses.ts';
import { MeshKit } from '../../../../src/world3d/landmarks/meshKit.ts';
import { drawNamed } from './named-view.mjs';

const here=name=>new URL(name,import.meta.url);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const keyByNo=a=>new Map(a.map(r=>[r.no,r]));
const roofTypes = {shed:'односкатная',eaves:'скаты к улице и двору',gable:'фронтон',hip:'вальмовая',flat:'плоская'};
const features = {roofLights:'слуховые окна на нескольких скатах',roofStack:'труба на скате',gableLights:'остекление в щипце',bracedEaves:'свес с резной кромкой и подкосами',gableTrim:'обрамление фронтона',scrolls:'волюты и круглые вставки парапета',wallRemains:'неровные остатки стен',turret:'круглая башня с коническим завершением',roofSteps:'уступы надстройки на плоской крыше',tiers:'уступы террас вдоль улицы',roofWell:'плоская середина между скатами',roofRail:'решётчатый каркас на крыше',pediment:'фронтон над частью фасада',parapetHeight:'высокий парапет',roofFinish:'покрытие скатов',sideGable:'боковой щипец',shapedEnd:'фигурный щипец',mansard:'мансарда',archedAttic:'арочные окна аттика',parapetTeeth:'каменные выступы парапета',galleryWindows:'окно за оградой галереи',atticBays:'чердачные окна над свесом',frontParapet:'парапет уличной стены',eavesGallery:'крытая галерея',raisedCoping:'перепад высоты парапета',dormerSpan:'отдельная люкарна',boxDormers:'слуховые окна',dormer:'слуховое окно',roofRooms:'надстройка',terrace:'терраса',roofBalustrade:'балюстрада',crownedDormers:'слуховые окна с завершением',oculi:'окулюсы',setback:'отступ',setbackPath:'ступенчатые крылья по плану',bayParapets:'парапеты над группами окон',ledgeEaves:'нижний черепичный свес',shallowRoof:'пологий скат',retained:'осталась только стена'};
const source = h => {
  const m=h?.lidar;
  if (!h) return 'Нет отдельного корпуса';
  if (h.front?.retained) return 'Открытые стены без кровли';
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
function coverPoints(h,each) {
  const kit=new MeshKit(), finishes=new Set();
  buildHouse(kit,h,2026,0);
  // Metal on a measured roof may also be used for a shop fascia or a rail.
  // Unless used on a roof surface, exclude that trim from the roof-only comparison.
  const front=h.front;
  const trim=new Set([front?.railFinish,front?.loggiaFinish,front?.wallSection?.[2],
    ...(front?.facingPanels??[]).map(p=>p.finish), ...Object.values(front?.sides??{}).map(o=>o.wallSection?.[2])]);
  const cover=new Set([front?.roofFinish,front?.mansard?.finish,front?.mansard?.crown?.finish,
    ...((front?.tiers??[]).flatMap(t=>(t.caps??[]).map(c=>c.tile)))]);
  for (const [material,vertices] of kit.parts) {
    if (!/^(tile|tileOld|tilePale|tileGlazed|slate|lead|gravel|thatch|roofGreen)$/.test(material)) continue;
    if ((front?.profile?.measured || front?.roof==='flat') && (material==='lead'||material==='slate')
        && trim.has(material) && !cover.has(material)) continue;
    for (let i=0;i<vertices.length;i+=18) {
      if (vertices[i+4]<.25 || vertices[i+1]<h.floor+2.25) continue;
      finishes.add(material);
      for (let j=i;j<i+18;j+=6) each(vertices[j],vertices[j+1],vertices[j+2]);
    }
  }
  return finishes;
}
export function topCover(h) {
  if (!h) return null;
  const points=[], finishes=coverPoints(h,(...p)=>points.push(p.map(n=>Math.round(n*100))));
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
/** What a visit is signed with: every value to the centimetre, the levels too. */
export const versionOf=({at,note,h,after,revisions=[],named,mesh})=>digest([at,note??null,h?.outline,h?.floor,h?.floors,h?.front,h?.lidar,after,...revisions,
  ...(named ? [named.id,named.at,named.turn,named.floor,mesh] : []), ...(h?.streetWalls ? [h.streetWalls,h.podium,h.towers] : [])]);
/** The highest and the lowest point of the cover over each spot of the plan. */
function coverHeights(h) {
  const spots=new Map();
  coverPoints(h,(x,y,z)=>{ const k=Math.round(x*50)+','+Math.round(z*50), s=spots.get(k); if (s) { s[0]=Math.min(s[0],y); s[1]=Math.max(s[1],y); } else spots.set(k,[y,y]); });
  return spots;
}
/** The cover of a house and of the same house a little higher: nothing gone, nothing further than the allowance. Some houses are known
 * to their own roof by an exact level, and lose it when the land moves: that is a change of the drawing. */
export function sameCover(a,b) {
  const p=coverHeights(a), q=coverHeights(b);
  return p.size===q.size && [...p].every(([k,s])=>q.has(k) && s.every((y,i)=>Math.abs(y-q.get(k)[i])<=LEVEL+.011));
}
const raised=(item,by)=>item && {...item,floor:Math.round((item.floor+by)*100)/100};
/** A new relief moves a whole house by a centimetre or two, and the front is still the one that was looked at. Put the house back by up to
 * LEVEL: if it then has the very version of the visit, the visit holds. It is always measured from the level of the visit, so moves do not add up. */
export function holds(visit,{covered,...now}) {
  if (!visit) return false;
  if (visit.version===versionOf(now)) return true;
  for (const by of SHIFTS) {
    const h=raised(now.h,by), moved={...now,h,named:raised(now.named,by),after:covered?topCover(h):null};
    if (visit.version===versionOf(moved)) return !covered || !h || sameCover(now.h,h);
  }
  return false;
}
const checkKinds = ['cleared','match','adjusted','partial','blocked','ask'];
const roofKinds = ['full','detail','edge','hidden'];
export function makeAudit({streets,notes,records,prior,preview,replaced,outlines,town,departed=new Map()}) {
  const pub='public/today/town.json.gz';
  const liveTown=existsSync(pub)?JSON.parse(gunzipSync(readFileSync(pub))):null;
  const live=new Map(liveTown?.houses.map(h=>[h.seed,h]));
  const byNo=keyByNo(notes), lead=keyByNo(readSeen()), visits=new Map();
  const journal=here('seen/visits.jsonl');
  const scheduled=new Map(streets.flatMap(s=>s.houses.map(h=>[h.no,h])));
  for (const line of (existsSync(journal)?readFileSync(journal,'utf8'):'').split(/\r?\n/).filter(Boolean)) {
    const v=JSON.parse(line), original=scheduled.get(v.no);
    assert.ok(original && equal(original.at,v.at),'visit location '+v.no);
    assert.ok(checkKinds.includes(v.face) && roofKinds.includes(v.roof),'visit category '+v.no);
    assert.ok(/^20\d\d-\d\d-\d\d$/.test(v.checked) && /^[a-f0-9]{16}$/.test(v.version) && v.seen && v.evidence,'incomplete visit '+v.no);
    assert.ok([v.seen,...(v.alsoSeen??[])].every(d=>/^20\d\d-(0[1-9]|1[0-2])$/.test(d)),'photo month '+v.no);
    if (['cleared','partial','blocked','ask'].includes(v.face)) assert.ok(v.next,'missing reason '+v.no);
    for (const p of v.panoramas??[]) {
      assert.ok([v.seen,...(v.alsoSeen??[])].includes(p.month) && /^-?\d+\.\d+,-?\d+\.\d+$/.test(p.at),'street view month and position '+v.no);
    }
    for (const p of v.sourcePhotos??[]) assert.ok([v.seen,...(v.alsoSeen??[])].includes(p.date),'additional photo month '+v.no);
    if (v.roofChange) assert.ok(v.roof==='detail'||v.roof==='full','unverified roof work '+v.no);
    const history=visits.get(v.no)??[];
    assert.ok(!history.length || history.at(-1).checked<=v.checked,'visit order '+v.no);
    history.push(v); visits.set(v.no,history);
  }
  // Geometry-only changes are not new observations. Preserve the old sign-off
  // and invalidate it only where the actual drawing changed.
  const geometry=new Map(), edits=here('seen/geometry.jsonl');
  for(const line of (existsSync(edits)?readFileSync(edits,'utf8'):'').split(/\r?\n/).filter(Boolean)) {
    const event=JSON.parse(line), original=scheduled.get(event.no);
    assert.ok(original && equal(original.at,event.at) && event.detail,'geometry revision '+event.no);
    const revisions=geometry.get(event.no)??[];
    revisions.push(event);
    geometry.set(event.no,revisions);
  }
  const register=[];
  for (const street of streets) for (const lot of street.houses) {
    const {no,at,lat,lng}=lot, outline=outlines[no], seed=outlineSeed(outline.m);
    const r=byNo.get(no), l=lead.get(no), a=prior.get(seed), h=preview.get(seed), p=live.get(seed), t=records.get(no);
    const history=visits.get(no)??[], last=history.at(-1), note=r??l;
    const cleared=!!r && clearedSite(r) && !h;
    const surveyed=!!(r&&!r.skip), delegated=!!(r?.monument||replaced.has(no));
    // We can only name a specific edit if both versions are available. The retrospective
    // comparison is limited to the surveyed houses with a saved starting mesh.
    const before=t&&a?topCover(a):null, after=t?topCover(h):null;
    const revisions=geometry.get(no)??[];
    const named=typeof r?.monument==='string' && town.monuments.find(item=>item.id===r.monument);
    const kit=named && new MeshKit();
    const inspected=kit && drawNamed(kit,named);
    const walls=h?.streetWalls;
    const now={at,note,h,after,revisions,covered:!!t,...(inspected?{named,mesh:digest([...kit.parts])}:{})}, version=versionOf(now);
    const stale=!!last && !holds(last,now);
    const exact=!!(t||walls)&&!!p&&p.floors===h.floors&&equal(p.outline,h.outline)&&equal(p.front,h.front)&&equal(p.streetWalls,walls);
    const published=inspected ? 'Именная модель · сравнение с обычными домами не применяется' : cleared ? (p?'Корпус убран в пробной версии':'Корпус отсутствует в обеих версиях') : (t||walls) ? exact ? 'Та же запись в приложении' : 'Только пробная версия' : 'Нет сравнения';
    const status=stale?'stale':last?.face??(cleared?'recorded':r?.skip?'blocked':delegated?'ask':surveyed?'recorded':l?'lead':'todo');
    const due=stale?['Изменилась версия модели или наблюдения',departed.has(no)&&'Модель меняли после записи стен',...revisions.filter(e=>e.priorVersion===last.version).map(e=>e.detail),last?.next].filter(Boolean).join('. '):last ? (last.next??'') :
      (r?.skip ? r.note||r.skip : delegated?'Проверить с ведущей':surveyed?'Сверить результат с панорамой по новому журналу':
      l?'Независимо проверить наблюдение ведущей':'Первый осмотр');
    const m=h?.front, describe=k=>k==='mansard' && m.mansard.crown ? 'мансарда с пологим верхним скатом' :
      k==='dormerSpan' && m.pitchedDormers ? 'люкарна с двускатным завершением' :
      k==='tiers' && m.tiers.some(t=>t.eavesEdges?.length) ? 'отступ за черепичным свесом' :
      k==='tiers' && m.tiers.some(t=>t.caps?.some(c=>c.clerestory)) ? 'скат над полосой верхнего света' :
      k==='tiers' && m.tiers.some(t=>t.raisedCoping) ? 'уступ над повышенной частью парапета' :
      k==='tiers' && m?.tiers?.some(t=>t.caps?.length) ? (m.tiers.some(t=>t.caps?.some(c=>c.bellHeight))?'скаты крыльев и звонницы':'скаты над пониженной частью') : k==='retained' && m?.retained==='level' ? 'сохранившиеся стены' : k==='shapedEnd' && m?.shapedEnd?.straight ? 'прямой щипец с проёмами' : features[k];
    const special=Object.keys(features).filter(k=>m?.[k]).map(describe);
    const roofHistory=history.filter(v=>v.roofChange);
    const lastEdit=roofHistory.at(-1);
    const design=t?Object.keys(features).filter(k=>m?.[k]&&!equal(m[k],a?.front?.[k])).map(describe):[];
    const photos=[...new Set([last?.seen,note?.seen,...(note?.alsoSeen??[]),...(last?.alsoSeen??[])].filter(Boolean))];
    const row={no,at,lat,lng,street:street.street,part:lot.part??'',viewStreet:last?.viewStreet??note?.viewStreet??note?.street??street.street,version,status,photos,
      who:r||walls?'Codex':l?'Ведущая':'',sourceNote:note?.note??'',view:last?.view??note?.view??'',history,due,...(revisions.length?{revisions}:{}),...(note?.sourcePhotos?{sourcePhotos:note.sourcePhotos}:{}),
      floors:{original:a?.floors??null,outline:lot.floors,street:note?.keptFloors?null:note?.streetLevels??note?.floors?.down??(walls && !stale ? last?.modelVisit?.afterFloors : null)??null,other:note?.floors?.up??null,preview:h?.floors??null,app:p?.floors??null},
      model:!!t,cleared,published,exact,roof:{source:inspected?'Именная модель '+named.id:note?.roofBasis??source(h),live:inspected && liveTown?.monuments.some(item=>item.id===named.id)?'Именная модель '+named.id:source(p),type:cleared?'снят объём':m?.retained?'без крыши':m?.profile?.measured?.roof?.groups?.length>1?'составная кровля по профилям проекта':m?.roofWell?'скаты и плоская середина':roofTypes[m?.roof]??'',special,design,
        checked:stale?'pending':last?.roof??'pending',change:lastEdit?.roofChange??'',editDate:lastEdit?.checked,
        editCurrent:holds(lastEdit,now),observation:note?.attic??null,
        difference:t?.newHouse?'В исходной модели участка не было отдельной крыши':cleared?'Снят корпус вместе с покрытием':before&&!after&&m?.retained?'Убрана крыша над сохранившимися стенами':t?roofDiff(before,after):'Нет сравнения',before,after,heights:m?.profile??(h?.lidar?{eaves:h.lidar.eaves,ridge:h.lidar.ridge}:null)},
      changes:t?{...(t.newHouse?{newHouse:true}:{}),floors:t.floor,outline:t.restored,orientation:t.k!==0,upper:t.axes,ground:t.ground,finish:t.decoration,openingsBefore:t.before,openingsAfter:t.after,
        cornerErrorBefore:t.newHouse?null:Math.round(t.priorError*100),cornerErrorAfter:Math.round(t.nowError*100)}:null};
    if (walls) row.model=true;
    register.push(row);
  }
  assert.equal(new Set(register.map(h=>h.no)).size,scheduled.size);
  assert.equal(register.length,scheduled.size);
  const number=fn=>register.filter(fn).length;
  const stats={total:register.length,status:Object.fromEntries([...new Set(register.map(h=>h.status))].map(s=>[s,number(r=>r.status===s)])),
    roofEdits:number(r=>r.roof.change),roofDesign:number(r=>r.roof.design.length),roofWhole:number(r=>r.roof.checked==='full'),flights:number(r=>/Муниципальная|Ортофото/.test(r.roof.source)),
    roofNumbers:register.filter(r=>r.roof.change).map(r=>r.no),designNumbers:register.filter(r=>r.roof.design.length).map(r=>r.no),
    // A changed model version must not turn a blocked sightline into a survey.
    cleared:number(r=>r.cleared),added:number(r=>r.model),inApp:number(r=>r.exact),byMe:number(r=>r.who==='Codex' ? r.cleared||!byNo.get(r.no)?.skip : r.history.some(v=>!['blocked','ask'].includes(v.face))),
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
