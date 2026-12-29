// Run from the repository root with node --experimental-strip-types.
// Geometry in the packed snapshots, compared with our existing plan transcriptions.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Vector3 } from 'three';
import { streetBand } from '../../../scripts/town/entrances1500.mjs';
import { footOf, monumentFeet } from '../../../scripts/town/widths.mjs';
import { priorCalcadaTown } from '../../../scripts/town/calcada.mjs';
import { closeSolids, sides, closePoint, closeRing, ORIGIN } from '../../../lib/town/monuments/cruzClosePlan.ts';
import { castleRings } from '../../../lib/town/monuments/cruzTowerPlan.ts';
import { stairProfile } from '../../../lib/town/streetGrade.ts';
import { bridgeKind } from '../../../lib/town/ways.ts';
import { fromLngLat, drawnGround, groundOf } from '../../../scripts/town/ground.mjs';
import { buildWall, pathOf } from '../../../lib/town/walls.ts';
import { alcacovaPlan } from '../../../lib/town/monuments/medievalPalace.ts';
import { within } from '../../../lib/town/monuments/medievalVolumes.ts';
import { MeshKit, frameOf } from '../../../lib/town/build.ts';

const local = file => new URL(file, import.meta.url);
const read = file => JSON.parse(readFileSync(local(file), 'utf8'));
// The review page can be opened locally, even while the general catalogue is being rebuilt.
const notes = readFileSync(local('../../catalog/usage-log.tsv'), 'utf8').trimEnd().split(/\r?\n/)
  .map(row => row.split('\t'))
  .filter(row => ['second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth','thirteenth','fourteenth'].some(n => row[7] === 'sites/coimbra-timeline/review/fortifications-' + n + '.md'))
  .map(([source, , object, purpose, where, result, question, ref]) => ({source,object,purpose,where,result,question,ref}));
const plans = read('../castle/survey.json');
const digs = read('../castle/digs/2008-trenches-and-keep-forum-metres.json');
const reference = read('../walls-alarcao.geojson').features.find(f => f.geometry.type === 'LineString');
const line = reference.geometry.coordinates.map(fromLngLat);
const trace = pathOf(line);
const distance = ([x,z], [a,b]) => Math.hypot(x-a,z-b);
const centre = pts => [0,1].map(i => pts.reduce((sum,p) => sum + p[i],0) / pts.length);
const rounded = n => +n.toFixed(2);
const points = pts => pts.map(p => p.map(rounded));
const rows = [['год','участок','длина_оси_м','толщина_м','число_башен','без_id','типовые_5м_подъём_1.6м','ворота','отступ_от_рис5_средний_м','отступ_от_рис5_максимум_м','максимум_в_x_z','trust_участка']];
const area = new Set(['town-wall','almedina','belcouce','porta-da-traicao','porta-nova','castle']);
const snapshots = {};
for (const name of ['y650','qulumriya','kingdom','y1500','y1570','y1660','y1777','y1873','y1934','today']) {
  const town = JSON.parse(gunzipSync(readFileSync('public/'+name+'/town.json.gz')));
  const {year} = town;
  const walls = town.walls.filter(w => area.has(w.site));
  const main = w => w.site !== 'castle' && !/^(barbican-|couraca-|portagem-|wall-ramp|arco-)/.test(w.id);
  const defs = [];
  let total=0, sum=0;
  for (const w of walls) {
    const path = pathOf(w.line);
    const t = w.towers;
    const anonymous = t.filter(b => !b.id);
    // Compare axis to axis only. River spur, castle, support walls and other eras excluded.
    const delta = [];
    if(main(w) && [1000,1185,1500].includes(year)){
      const n = Math.ceil(path.length);
      let max=-1, far, accum=0;
      for(let i=0;i<n;i++){
        const {x,z} = path.spot((i+.5)*path.length/n);
        const off = trace.nearest([x,z]).away;
        if(off>max){ max=off; far=[x,z]; }
        accum+=off;
      }
      sum+=path.length*accum/n; total+=path.length;
      delta.push(rounded(accum/n),rounded(max),far.map(rounded).join(' '));
    } else delta.push('','','');
    rows.push([year,w.id,rounded(path.length),w.thick,t.length,anonymous.length,
      anonymous.filter(b=>b.size===5 && b.up===1.6).length,w.gates.length,...delta,w.trust]);
    defs.push({id:w.id,line:w.line,thick:w.thick,teeth:w.teeth,trust:w.trust,delta,
      towers:t.map(({id,at,shape,size,up,outline})=>({id,at,shape,size,up,outline})),
      gates:w.gates.map(g=>g.at),loops:w.loops});
  }
  const towers = walls.filter(main).flatMap(w=>w.towers);
  console.log(year, 'towers', towers.length,'anonymous',towers.filter(t=>!t.id).length,
    'compared metres / mean offset',total? [rounded(total),rounded(sum/total)] : '–');
  const monuments = [];
  for(const m of town.monuments.filter(m=>/^(castle-(keep(-stump)?|gatehouse|five|tower-women|south-block)|arco-pequeno.*|alcacova|anto(-old)?|sub-ripas)$/.test(m.id))){
    const [w,d]=m.size;
    const frame=frameOf(m.at,m.turn,m.floor);
    const world=([a,b])=>{
      const {x,z}=new Vector3(a,0,b).applyMatrix4(frame); return [x,z];
    };
    if(m.id==='alcacova'){
      // The palace's frame is relative to the gate, not to the bounding box.
      const palace=within('alcacova',new MeshKit(),m,()=>0).kit;
      const place=([x,z])=>{
        const p=palace.move(new Vector3(x,0,z)).applyMatrix4(frame);
        return [p.x,p.z];
      };
      const {perimeter, rounds, squares}=alcacovaPlan(year);
      monuments.push({id:m.id,ring:points(perimeter.map(place)),
        squares:squares.map(([a,b,c,e])=>points([[a,b],[c,b],[c,e],[a,e]].map(place))),
        rounds:points(rounds.map(({x,z,r})=>[...place([x,z]),r]))});
      continue;
    }
    const ring=m.outline ?? [[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]].map(world);
    // For composite buildings the frame is only a locator.
    monuments.push({id:m.id,ring:points(ring),trust:m.trust});
    if(year===1500 && m.id==='castle-keep'){
      const c=centre(ring);
      console.log('Keep',c.map(rounded),'to Elsden / joint fit',rounded(distance(c,centre(plans[1].ring))),rounded(distance(c,digs.keep.centre)));
      console.log('Max corner residual',rounded(Math.max(...ring.map(p=>Math.min(...plans[1].ring.map(q=>distance(p,q)))))));
    }
    if(year===1500 && m.id==='castle-five')console.log('Five exact vertices',JSON.stringify(ring)===JSON.stringify(plans[4].ring));
  }
  const road = year===1500 ? town.streets.find(s=>s.id==='couraca-da-estrela-1400').line : [];
  const unnamed = towers.filter(t=>!t.id);
  snapshots[year]={walls:defs,monuments,road,anonymous:unnamed.length,templates:unnamed.filter(t=>t.size===5&&t.up===1.6).length};
  if ([1500,1570,1777,1873].includes(year)) {
    const brook = read('../../../scripts/old/old.json').runa;
    const spring = town.monuments.find(m => m.site === 'fonte-nova');
    const ways = town.streets.filter(s=>/^(estrada-baixa-da-ribela|rua-da-fonte-nova-|caminho-do-vale|estrada-de-entre-muros-|largo-do-mercado-)/.test(s.id));
    const lower = ways.find(s=>s.id==='estrada-baixa-da-ribela');
    const fences = town.walls.filter(w=>/^horta-da-ribela-|^horta-velha-santa-cruz$/.test(w.id));
    const path = lower && pathOf(lower.line);
    const slope = path && drawnGround(await groundOf('public/y'+year+'/dem/14',600),192);
    const levels = path ? Array.from({length:121},(_,i)=>{
      const d = path.length*i/120, {x,z} = path.spot(d);
      return [rounded(d),rounded(slope(x,z))];
    }) : [];
    const market = town.monuments.find(m=>m.id==='market-old');
    snapshots[year].valley = {
      brook:brook.filter(([x])=>year<1530 || (year<1867 && x>-215)),
      spring:spring.at, levels, market:market ? monumentFeet(market).map(points) : [],
      roads:ways.map(s=>[s.id,s.line,s.width]),
      fences:fences.map(w=>[w.line,w.gates.map(g=>g.at)])
    };
    console.log('Valley',year,levels[0],levels.at(-1),spring.at,JSON.stringify(snapshots[year].valley.market));
  }
  if ([1660,1777,1873].includes(year)) {
    snapshots[year].quinta = {
      roads:town.streets.filter(s=>/^(estrada-de-entre-muros|rua-de-sao-bento|estrada-de-santana|estrada-da-beira-velha|bairro-sousa-pinto|escadas-do-liceu|quinta-entrada)/.test(s.id))
        .map(s=>[s.id,s.line,s.width]),
      walls:town.walls.filter(w=>/^(aqueduct$|mata-|quinta-santana-|quinta-ribela-alto|castle-jeronimos-wall)/.test(w.id)).map(w=>[w.id,w.line]),
      places:town.monuments.filter(m=>['tomar','santa-ana','sereia-gate','casa-de-campo-do-prior','sereia-lake','arch-of-honour'].includes(m.id)).map(m=>[m.id,m.at]),
      houses:town.houses.filter(h=>h.at[0]>298 && h.at[0]<740 && h.at[1]>-54 && h.at[1]<295).map(h=>points(footOf(h)))
    };
    snapshots[year].bento = {
      roads:town.streets.filter(s=>/^(estrada-de-entre-muros|rua-de-sao-bento|rua-do-arco-da-traicao|estrada-de-santana|estrada-da-beira-velha|bairro-sousa-pinto|escadas-do-liceu|alameda-do-jardim-botanico)/.test(s.id))
        .map(s=>[s.line,s.width]),
      walls:town.walls.filter(w=>/^(aqueduct$|aqueduct-town|mata-jesuitas-entre-muros|mata-jeronimos|mata-liceu|castle-jeronimos-wall)/.test(w.id)).map(w=>[w.id,w.line,w.thick]),
      places:town.monuments.filter(m=>['sao-bento','arch-of-honour','sao-martinho-chapel','santo-cristo-chapel','botanic-gate'].includes(m.id)).map(m=>m.at),
      houses:town.houses.filter(h=>h.at[0]>305 && h.at[0]<499 && h.at[1]>125 && h.at[1]<275).map(h=>h.at)
    };
  }
  if ([1570,1660,1777,1873].includes(year)) {
    const near = m=>['fonte-nova','casa-de-campo-do-prior','sereia'].includes(m.site) || m.id==='casa-de-campo-do-prior';
    snapshots[year].entre = {
      roads:town.streets.filter(s=>/^(estrada-de-entre-muros|caminho-do-vale|caminho-de-celas-baixo|estrada-de-celas-1)/.test(s.id))
        .map(s=>[s.id,s.kind,s.line,s.width]),
      walls:town.walls.filter(w=>/^(quinta-ribela-|mata-jesuitas-entre-muros)/.test(w.id)).map(w=>[w.site,w.line]),
      places:town.monuments.filter(near).map(m=>[m.id,m.at]),
      brook: year<1867 ? read('../../../scripts/old/old.json').runa : []
    };
  }
  // The river enclosure is a reconstruction. Show the actual transport lines
  // separately from the wall survey so the comparison of the main circuit is unchanged.
  if ([1500,1570,1660,1777,1873].includes(year)) {
    const streets = town.streets.filter(s=>/^(rua-da-alegria-|couraca-da-estrela-|couraca-water-path|rua-ferreira-borges-|largo-da-portagem-|ponte-manuelina|ponte-afonsina)/.test(s.id))
      .map(({id, line, width})=>({id, line, width}));
    const gates = town.monuments.filter(m=>['portagem-door','portagem-arch','alegria-arch','bridge-gate','portagem-chapel','portagem-gaol','portagem-toll-shed'].includes(m.id)).map(m=>{
      const [w,d]=m.size, frame=frameOf(m.at,m.turn,m.floor);
      const ring=m.outline ?? [[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]].map(([x,z])=>{
        const p=new Vector3(x,0,z).applyMatrix4(frame);return [p.x,p.z];
      });
      return {id:m.id,ring:points(ring),opening:m.kind==='archHouse'?Number(m.look.way)/w:undefined};
    });
    const quay=town.walls.filter(w=>/^quay-/.test(w.id)).map(w=>w.line);
    const plots = town.houses.filter(h => h.outline && h.at[0] > -356 && h.at[0] < -275 && h.at[1] > 152 && h.at[1] < 213)
      .map(h => points(h.outline));
    snapshots[year].river={streets,gates,quay,plots};
  }
  if (year===1500 || year===1570) {
    const streets = town.streets.filter(s=>/^(rua-ferreira-borges-|escadas-de-sao-bartolomeu-|azinhaga-da-praca-|arco-de-almedina-)/.test(s.id))
      .map(s=>({id:s.id,ring:points(streetBand(s,true))}));
    const plots = town.houses.filter(h=>h.at[0]>-322 && h.at[0]<-255 && h.at[1]>5 && h.at[1]<198)
      .map(h=>({id:h.seed,ring:points(footOf(h))}));
    const yards = town.walls.filter(w=>w.id.startsWith('calcada-yard-')).map(w=>points(w.line));
    snapshots[year].calcada = {plots, streets, yards};
    const coruche = read('../../../data/coruche-1500.json');
    const changed = coruche.adjustments.concat(coruche.frontages).map(h=>h.seed);
    const north = town.houses.filter(h=>h.at[0]>-334&&h.at[0]<-155&&h.at[1]>-226&&h.at[1]<36);
    snapshots[year].coruche = {
      plots:north.map(h=>({id:h.seed,ring:points(footOf(h)),changed:year===1500&&changed.includes(h.seed)})),
      streets:town.streets.filter(s=>/^(rua-ferreira-borges-|rua-visconde-da-luz-|escadas-de-sao-tiago-|escadas-de-sao-bartolomeu-|azinhaga-da-praca-|arco-de-almedina-|rua-do-corpo-de-deus-|rua-da-porta-nova|praca-8-de-maio-|praca-do-comercio-|rua-do-corvo-|rua-da-louca-)/.test(s.id))
        .map(s=>({id:s.id,ring:points(s.kind==='square'?s.line:streetBand(s,true))})),
      old:year===1500?coruche.adjustments.filter(q=>q.before.at&&q.before.at[1]<27&&q.before.outline)
        .map(q=>points(q.before.outline)):[]
    };
    if (year===1500) {
      // The walls follow the church frame. The reservation rectangles of
      // the church and dormitory overlap the court and are not masonry.
      const rect = (m, box) => {
        const [w,d]=m.size, [l,t,r,b]=box || [-w/2,-d,w/2,0];
        const frame=frameOf(m.at,m.turn,m.floor);
        return points([[l,t],[l,b],[r,b],[r,t]].map(([u,v])=>{
          const {x,z}=new Vector3(u,0,v).applyMatrix4(frame); return [x,z];
        }));
      };
      const part = id => town.monuments.find(m=>m.id===id);
      const near = ([x,z]) => x>=-333 && x<=-16 && z>=-318 && z<=-94;
      const chapel=part('corpo-de-deus-first'), [w,d]=chapel.size, c=w*.37;
      const slope=drawnGround(await groundOf('public/y1500/dem/14',600),192);
      // Diagnostic section perpendicular to the valley. No proposed channel
      // level or surveyed route is implied by these points.
      const profile=Array.from({length:145},(_,i)=>[-157-i,rounded(slope(-220,-157-i))]);
      const stair=town.streets.find(s=>s.id==='escadas-das-figueirinhas');
      const turns=stairProfile(stair,slope,0,town.streets);
      const samples=Array.from({length:161},(_,i)=>{
        const d=turns.whole.length*i/160,p=turns.whole.spot(d);
        return [rounded(d),rounded(slope(p.x,p.z))];
      });
      const garden=town.walls.filter(w=>w.site==='santa-cruz' && w.kind==='garden' && w.from===1451);
      const approach = id => town.streets.find(s=>s.id===id).line;
      snapshots[year].ribela = {
        tower:castleRings.map(points), garden:garden.map(w=>[w.line,w.thick,w.id]),
        gate:garden.flatMap(w=>w.gates).find(g=>g.id==='horta-velha-norte').at, stair:stair.line,
        links:['rua-da-porta-nova','acesso-porta-nova','carreirinho-das-figueirinhas'].map(approach),
        levels:samples, steps:turns.runs.map(r=>[r.a+turns.from,r.b+turns.from,r.y].map(rounded))
      };
      console.log('Figueirinhas',samples[0],samples.at(-1),turns.runs.length,'treads');
      snapshots[year].sansao = {
        roads:town.streets.filter(s=>s.id!==stair.id && s.line.some(near)).map(s=>points(s.kind==='square'?s.line:streetBand(s,true))),
        houses:town.houses.filter(h=>near(h.at)).map(h=>points(footOf(h))),
        precinct:closeSolids.map(p=>points(p.ring)),
        doors:sides.flatMap(s=>s.gates.map(([a,w])=>points([-1,1].map(k=>s.nx?closePoint(s.at,a+k*w/2):closePoint(a+k*w/2,s.at))))),
        church:[[-9.2,-3.7,9.2,0],[-4.2,0,4.2,1.2],[-7,-19.6,7,-3.7],[-11.8,-37.3,11.8,-19.6],[-7.7,-44.5,7.7,-37.3],[-3.15,-49,3.15,-44.5]].map(b=>points(closeRing(b))),
        ranges:[[-42.4,-68.1,-35,-36.65],[-42.55,-71.8,-6.65,-64.45]].map(b=>points(closeRing(b.map((v,i)=>v-(i%2 ? ORIGIN.z : ORIGIN.x))))),
        buildings:[...castleRings.map(points),rect(part('sao-joao-donas')),rect(part('donas-convent')),rect(chapel,[-w/2,-d*.62,w/2,0]),rect(chapel,[-c,-d,c,-d*.62])],
        apron:rect(part('corpo-de-deus-court-first')),
        basins:['chafariz-de-sansao','chafariz-de-sao-joao'].map(id=>{const m=part(id);return [...centre(rect(m)).map(rounded),m.size[0]/2]}),
        gates:town.walls.flatMap(w=>w.gates.filter(g=>['porta-nova','porta-dos-cruzios'].includes(g.id)).map(g=>[g.id,...g.at])),
        profile
      };
    }
    if (year===1500) {
      // A section along local X, from the Praça to the first bend of the barbican.
      const ground = drawnGround(await groundOf('public/y1500/dem/14'));
      const level = Array.from({length:85},(_,i)=>[-311+i/2,rounded(ground(-311+i/2,25.55))]);
      const backs = read('../../../data/calcada-1500.json').rear.map(h=>h.before.outline);
      const current = town.streets.find(s=>s.id==='rua-ferreira-borges-1392');
      const oldWay = priorCalcadaTown(town).streets.find(s=>s.id===current.id);
      const section = way => {
        const ring=streetBand(way,true), z=25.55;
        const cuts=ring.flatMap(([x,a],i)=>{
          const [u,b]=ring[(i+1)%ring.length];
          return (a<z)===(b<z) ? [] : [rounded(x+(u-x)*(z-a)/(b-a))];
        });
        if(cuts.length!==2)throw Error('Missing Calçada edge');
        return cuts.sort((a,b)=>a-b);
      };
      const house = town.houses.find(h=>h.seed===1532000000);
      const now = section(current), before = section(oldWay);
      if(![...now,...before].every(Number.isFinite))throw Error('Invalid Calçada cross-section');
      snapshots[year].calcada.section = {level,backs,now,before,floor:house.floor,land:house.land};
      console.log('Calçada at z=25.55', JSON.stringify({now,before,level:level.filter(([x])=>[-304,-303.5,-291,-290.5,-286.5,-281.5,-273].includes(x))}));
    }
  }
  if(year!==1500)continue;
  const ground=drawnGround(await groundOf('public/y1500/dem/14',600),192);
  // The mapped centreline starts at the river gate. The rendered deck
  // extends upstream into the square, as far as the foot of the ramp.
  const bridge = town.streets.find(s=>s.id==='ponte-afonsina');
  const approach = bridgeKind(bridge).span(bridge,ground,town.streets);
  const corners = (s,d) => {
    const p = approach.path.spot(s);
    return [p.x+d*p.nx,p.z+d*p.nz];
  };
  const strip = (a,b,w) => points([corners(a,w), corners(b,w), corners(b,-w), corners(a,-w)]);
  snapshots[year].river.approach = {
    deck:strip(0,approach.from,approach.W/2), tower:strip(approach.from-7.2,approach.from,3.6),
    walk:points([corners(approach.from,0), corners(0,0)])
  };
  const centres = {};
  for(const w of walls){
    if(w.id==='wall-ripas'||w.id==='almedina'){
      // In detail 0 the horizontal platform of each tower has its own paving above the walk.
      // Measure just the uppermost complete plane in each isolated run.
      for(const tower of w.id==='almedina'?[null]:w.towers){
        const kit=new MeshKit();
        buildWall(kit,{...w,towers:tower?[tower]:[]},ground,0,year);
        const v=kit.finish().get('paving')?.getAttribute('position');
        if(!v)continue;
        const pts=[];
        for(let i=0;i<v.count;i++) {
          const p=[v.getX(i),v.getZ(i)];
          if(tower && distance(p,tower.at)>tower.size*1.3) continue;
          pts.push([...p,v.getY(i)]);
        }
        const top=Math.max(...pts.map(p=>p[2]));
        const plane=pts.filter(p=>Math.abs(p[2]-top)<.001);
        const c=[0,1].map(i=>(Math.min(...plane.map(p=>p[i]))+Math.max(...plane.map(p=>p[i])))/2);
        centres[tower?.id??(tower?'extra':'almedina')]=c;
        console.log('Platform',tower?.id??(tower?'extra':'almedina'),c.map(rounded),rounded(top));
      }
    }
    if(['castle-yard-south','castle-yard-west','castle-court-south','castle-court-west','castle-outer'].includes(w.id)){
      const kit=new MeshKit(); buildWall(kit,w,ground,0,year);
      const parts=kit.finish();
      let top=-Infinity;
      for(const geo of parts.values()){
        const v=geo.getAttribute('position');
        for(let k=0;k<v.count;k++)top=Math.max(top,v.getY(k));
      }
      console.log(w.id, 'max incl. turrets',rounded(top),'above base',rounded(top-town.monuments.find(m=>m.id==='castle-keep').floor));
    }
  }
  for(const [a,b] of [['anto','contenda'],['contenda','almedina']]){
    if(centres[a] && centres[b]) console.log(a,b,rounded(distance(centres[a],centres[b])));
  }
  snapshots[year].intervals = [distance(centres.anto, centres.contenda), distance(centres.contenda, centres.almedina)].map(rounded);
  const slits=['castle-court-south','castle-court-west'].flatMap(id=>walls.find(w=>w.id===id).loops);
  console.log('Slits, centre offsets',slits.map((p,i)=>rounded(distance(p,centre(plans[23+i].line)))));
}
// The crossing is a graphic hypothesis. Use the oldest core, not the
// centre of the much larger later complex. Test against the model stream.
const valley = snapshots[1500].valley;
const cross = valley.cross = [[-227.8,-106],[-226,-158],[-220,-194],snapshots[1500].ribela.tower[0][0]];
function hit([x,z],[u,v],[a,b],[c,d]){
  const det=(u-x)*(d-b)-(v-z)*(c-a);
  if (!det) return;
  const t=((a-x)*(d-b)-(b-z)*(c-a))/det, s=((a-x)*(v-z)-(b-z)*(u-x))/det;
  if (t>=0 && t<=1 && s>=0 && s<=1) return [rounded(x+(u-x)*t),rounded(z+(v-z)*t)];
}
const cuts = line => line.slice(1).map((b,i)=>hit(cross[2],cross[3],line[i],b)).filter(Boolean);
valley.cut = cuts(valley.brook)[0];
const ranges = snapshots[1500].sansao.ranges.flatMap(r=>cuts([...r,r[0]]));
const [west,east] = snapshots[1500].ribela.links;
const bend = snapshots[1500].walls.find(w=>w.id==='wall-north-west').line.at(-2);
const north = pathOf(snapshots[1500].walls.find(w=>w.id==='wall-north').line);
const j = [-42.3,-165.8], pj=north.spot(north.nearest(j).s);
const controls = valley.controls = [[-166,-172],[rounded(pj.x),rounded(pj.z)]];
console.log('Valley crossing',cross.at(-1),valley.cut,ranges,'Gate ties',bend,controls,
  [distance(west[3],controls[0]),distance(east[1],j),distance(east[1],controls[1]),distance(bend,east[1])].map(rounded));
const survey=[1,4,7,8,9,10,13,14,15,16,17,18,19,20,21,33,38,39,43,44].map(i=>plans[i].ring);
writeFileSync(local('fortifications.tsv'),rows.map(row=>row.join('\t')).join('\n')+'\n');
writeFileSync(local('fortifications-data.js'),'// measure-fortifications.mjs\nconst fortifications = '+JSON.stringify({
  snapshots, notes, riverBefore:read('fortifications-river-before.json'), before:read('fortifications-before.json'), line:points(line), survey, fit:digs.keep['corners N,E,S,W']
})+';\n');
