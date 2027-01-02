import { SE_SILL, backCourse, backPolygon, returnCourse, returnDrop, returnPolygon } from '../lib/town/monuments/seVelhaWalk.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { collegeLevels, collegeCuts, terrainLevels } from '../lib/town/monuments/collegeLevels.ts';
import { unpack } from '../lib/town/unpack.ts';
import { castleSideLevel, gateBox } from '../lib/town/monuments/alcacovaWalk.ts';
import { courseOf, liftOf } from '../lib/town/paving.ts';
import { streetGrade, surveyedGrade } from '../lib/town/streetGrade.ts';
import type { Street } from '../lib/town/city.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import type { Monument } from '../lib/town/city.ts';
import { oldColumns } from '../lib/town/monuments/artesPlan.ts';
import { altaWalk } from '../lib/town/monuments/altaWalk.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { MeshKit } from '../lib/town/build.ts';

const models: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json',import.meta.url),'utf8'));
const scene = (id: string, year: number) => {
  const m = models.find(it=>it.id===id)!;
  const monument = {...m, at:[0,0] as const, turn:180, floor:90};
  return new Solids({year,houses:[],walls:[],monuments:[monument]});
};
const level = () => 90;

test('Artes gallery is a floor with individual columns and a low ceiling', () => {
  for (const [id,year] of [['artes',1660],['artes-1911',2026]] as const) {
    const s = scene(id,year);
    for(let i=0;i<50;i++) {
      const x=-23.3+46.6*i/49, z=-57.35+42.7*i/49;
      for(const p of [[x,-57.35],[x,-14.65],[-23.3,z],[23.3,z]]) {
        const at=toLngLat(p[0],p[1]);
        assert.equal(s.top(at,level),null);
        assert.equal(s.blocked(at,91.9,level),false);
        assert.ok(s.verticalStop(at,92,102,level)<96);
      }
    }
    // a column of the western side; between two of the southern
    assert.ok(s.blocked(toLngLat(-21.54,year<1911?-36+oldColumns(19.3,false)[6]:-35.45-2.1),91.9,level));
    assert.ok(!s.blocked(toLngLat(0,-16.46),91.9,level));
  }
});

test('College entrances stay open below the lintel without removing adjacent walls', () => {
  for(const [id,year] of [['artes',1660],['artes-1911',2026],['se-nova-cloister',1873],['sao-jeronimo-1720',1934],['sao-paulo',1777]] as const) {
    const s = scene(id,year);
    const m = models.find(it=>it.id===id)!;
    const plan = altaWalk(m,year)!;
    for(let z=0;z>plan.entrances[0].box[1]+.5;z-=.1) {
      const at=toLngLat(0,z);
      assert.equal(s.top(at,level),null,id+' '+z);
      assert.equal(s.blocked(at,92.1,level),false,id+' '+z);
    }
    assert.ok(s.blocked(toLngLat(4,-.48),91.7,level),id);
    assert.ok(s.verticalStop(toLngLat(0,-1),92,99,level)<94);
  }
});

test('Visible vestibule is open on both sides at eye level', () => {
  for (const id of ['artes','artes-1911','se-nova-cloister','sao-paulo']) {
    const m=models.find(it=>it.id===id)!;
    for(const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      MONUMENTS[m.kind](kit,m,()=>0,detail,id==='artes'?1660:id==='artes-1911'?2026:1777);
      const end=altaWalk(m,1777)!.entrances[0].box[1];
      for(const [mat,geom] of kit.finish()) {
        const p=geom.getAttribute('position');
        for(let i=0;i<p.count;i+=3) {
          const u=[i,i+1,i+2];
          if (u.every(j=>p.getZ(j)<=end+.01)||u.every(j=>p.getZ(j)>.32))continue;
          if (u.every(j=>p.getY(j)<.75)||u.every(j=>p.getY(j)>2.35))continue;
          if (u.every(j=>p.getX(j)<-.84)||u.every(j=>p.getX(j)>.84))continue;
          assert.fail(id+' '+detail+' '+mat+' '+u.map(j=>[p.getX(j),p.getY(j),p.getZ(j)]));
        }
      }
    }
  }
});

test('The camera follows the exterior treads and sloping inner paving', () => {
  for (const [id,year,landing] of [['artes-1911',2026,1.4],['se-nova-cloister',1873,1]] as const) {
    const s = scene(id,year);
    const floor = (z:number) => s.raisedFloor(0,z,89.86,()=>89.86)!;
    let last = floor(landing+3);
    for(let i=1;i<=1800;i++) {
      const z=landing+3-i/100,at=floor(z);
      assert.ok(Math.abs(at-last)<.21, id+' '+z+' '+at+' '+last);
      last=at;
    }
  }
});

test('The offset palace portals have an uninterrupted dogleg to the paved court', () => {
  const s = scene('bishops-palace',1873);
  const pts = [[-8.15,1],[-8.15,-7.7],[-5.9,-7.7],[-5.9,-14],[0,-14]];
  for(let i=1;i<pts.length;i++)for(let j=0;j<=80;j++){
    const [x,z]=pts[i-1].map((v,k)=>v+(pts[i][k]-v)*j/80);
    const at=toLngLat(x,z);
    assert.ok(!s.blocked(at,91.74,level));
    assert.equal(s.top(at,level),null);
  }
});

test('The junction at São Salvador has no fill spike on the downhill side', () => {
  const roads: Street[] = JSON.parse(readFileSync(new URL('../data/streets.json',import.meta.url),'utf8'));
  const ground = (x:number,z:number) => 89.145 + (x+14.633)*.12 - (z+37.5)*.24;
  for (const id of ['rua-de-sao-salvador-1400','travessa-de-sao-salvador-1400']) {
    const road = roads.find(s=>s.id===id)!;
    const path = courseOf(road), grade = streetGrade(road,ground,road.width/2);
    for(let i=0;i<60;i++) {
      const x=-15.3+i*.02, z=-37.5;
      const {s}=path.nearest([x,z]), p=path.spot(s);
      const h=grade(s,(x-p.x)*p.nx+(z-p.z)*p.nz,x,z)+liftOf(road,0);
      assert.ok(h>ground(x,z)&&h-ground(x,z)<.14, id);
    }
  }
});

test('The arch, earth court and palace wings occupy separate pedestrian volumes', () => {
  const pos=(x:number,z:number)=>{
    const a=78.2*Math.PI/180;
    return toLngLat(4.8-Math.cos(a)*x+Math.sin(a)*z,144.9-Math.sin(a)*x-Math.cos(a)*z);
  };
  for (const [year,id] of [[1000,'emirs-house'],[1185,'royal-palace-first'],[1395,'royal-palace']] as const) {
    const ms=models.filter(m=>m.id==='alcacova'||m.id===id).map(m=>({...m,floor:m.floor ?? 97.4}));
    const s=new Solids({year,monuments:ms,houses:[],walls:[]});
    for(const m of ms) {
      const kit=new MeshKit();
      MONUMENTS[m.kind](kit,m,()=>-2,0,year);
      assert.ok(kit.finish().size>0);
    }
    for(let i=0;i<150;i++){
      const [x,z]=gateBox(0,0,8-i*.15,9)[0];
      assert.equal(s.top(pos(x,z),level),null,String(i));
      assert.ok(!s.blocked(pos(x,z),99.1,level));
    }
    assert.ok(s.blocked(pos(-23,-1),99.1,level));
    assert.ok(s.blocked(pos(29,-22),99.1,level),id);
  }
});

test('The Roman court, its east door, the four treads and the portico share the built levels',()=>{
  const yard=scene('forum-yard',100),forum=scene('forum',100);
  assert.equal(yard.top(toLngLat(0,-27),level),null);
  assert.ok(yard.blocked(toLngLat(6,-27.1),91.7,level));
  assert.equal(yard.raisedFloor(0,-.8,90),90.8);
  assert.equal(yard.raisedFloor(0,-2.2,90),90.2);
  assert.equal(forum.top(toLngLat(0,-34.2),level),null);
  assert.equal(forum.raisedFloor(0,-32,88),90);
  assert.equal(forum.raisedFloor(0,-4.64,88),90);
  assert.equal(forum.raisedFloor(0,-4.48,88),89.7);
  assert.equal(forum.raisedFloor(0,-2,88),88.8);
});

test('Via Latina fan, landing, both flights and covered deck are continuous',()=>{
  const s=scene('via-latina',1777);
  const height=(x:number,z:number)=>s.raisedFloor(x,z,90)!;
  for(const sign of [-1,1]){
    let floor=90;
    const walk=(x:number,z:number)=>{
      const h=height(x,z);
      assert.ok(Math.abs(h-floor)<.19,[x,z,h,floor].join(', '));
      floor=h;
      assert.equal(s.top(toLngLat(x,z),level),null);
      assert.ok(!s.blocked(toLngLat(x,z),h+1.7,level));
    };
    for(let i=60;i>=-12;i--)walk(1.75,i/10);
    for(let i=0;i<=75;i++)walk(1.75+sign*i/10,-1.2);
    for(let i=-12;i>=-47;i--)walk(1.75+sign*7.5,i/10);
    for(let i=75;i<=270;i++)walk(1.75+sign*i/10,-4.7);
    assert.equal(floor,93.6);
    assert.ok(s.verticalStop(toLngLat(1.75,-4.7),95,102,level)<97.2);
  }
});

test('Packed maps keep two facades along Loureiro, with a way between',async()=>{
  for(const folder of ['y1873','y1934','today']){
    const t=await unpack(readFileSync(new URL('../public/'+folder+'/town.json.gz',import.meta.url)));
    const hs=t.houses.filter(h=>[1564685402,1564685403,1656294171].includes(h.seed));
    // In 2026 the street goes under one house and round the other (undercroft.ts), as it does on photographs.
    assert.equal(hs.length,folder==='today'?2:3);
    assert.equal(t.houseEvidence?.length,t.houses.length);
    const evidence=(seed:number)=>t.houseEvidence?.[t.houses.findIndex(h=>h.seed===seed)];
    assert.ok(evidence(1564685402));
    if(folder!=='today')assert.equal(evidence(1564685403),evidence(1564685402));
    for(const h of hs){
      assert.ok(h.d>1 && h.w>2);
      assert.equal(h.land?.length,h.outline?.length);
    }
    const s=new Solids({...t,houses:hs,walls:[],monuments:[]});
    for(let i=0;i<=160;i++){
      const x=-157+i/10,z=-86.4+(x+179.5)*11.8/45.6;
      assert.equal(s.top(toLngLat(x,z),level),null,folder+' '+x);
    }
    assert.ok(s.top(toLngLat(-150,-84),level)!=null);
    assert.ok(s.top(toLngLat(-150,-72),level)!=null);
  }
});

test('The west porch, north nave and transept have distinct returns',()=>{
  const se=scene('se-velha',1934);
  assert.equal(se.top(toLngLat(-11.45,-11.2),level),null);
  assert.ok(se.top(toLngLat(-11.45,-33),level)!=null);
  assert.equal(se.top(toLngLat(-5,-1),level),null);
  assert.equal(se.raisedFloor(0,1.15,59),SE_SILL-.67);
  assert.equal(se.raisedFloor(0,5.75,59),SE_SILL-3.05);
  const old=scene('se-velha',1395);
  assert.equal(old.raisedFloor(0,1.15,64,()=>63.7),SE_SILL);
  assert.equal(old.raisedFloor(0,4,64,()=>64),64);
  // The council's house stood on the north: a parapet there, steps only on the south.
  assert.ok(old.blocked(toLngLat(-3.3,.8),SE_SILL+1.7,()=>60));
  assert.equal(old.blocked(toLngLat(0,.8),SE_SILL+1.7,()=>60),false);
  assert.equal(old.raisedFloor(-4,1.3,60,()=>60),60);
  assert.ok(old.raisedFloor(4,1.3,60,()=>60)!>62);
});

test('The episcopal gate faces its own ten treads and keeps both jambs',()=>{
  const gate=scene('bishops-gate',1185), yard=scene('bishops-yard',1185);
  assert.equal(gate.top(toLngLat(0,-1),level),null);
  assert.ok(gate.blocked(toLngLat(1.48,-1),91.7,level));
  assert.ok(gate.verticalStop(toLngLat(0,-1),91.7,98,level)<92.6);
  for(let i=0;i<10;i++){
    const z=-6.5+.47*(i+.5);
    assert.equal(yard.top(toLngLat(2.6,z),level),null);
    assert.ok(Math.abs(yard.raisedFloor(2.6,z,88)!-(90.05-i*.16))<.001);
  }
  assert.ok(yard.blocked(toLngLat(-2,-.18),91.7,level));
});

test('The loggia opens to the court between its columns, never over the drop nor into the range behind it',()=>{
  // (its walk lies 1.1 m over the floor of the forum: 91.1 here)
  for (const year of [1777,1960,2026]) {
    const l=scene('bishops-loggia',year);
    for (const x of [0,2.8,-4.2]) assert.equal(l.top(toLngLat(x,-4.6),level),null,`${year}: bay at ${x}`);
    assert.ok(l.blocked(toLngLat(1.4,-4.6),92.8,level),`${year}: a column`);
    for (const x of [-10,0,9]) assert.ok(l.blocked(toLngLat(x,-.2),92.8,level),`${year}: the rail at ${x}`);
    assert.ok(l.blocked(toLngLat(-10,-4.6),92.8,level),`${year}: the end of the northern range`);
    // the two bays walled up in the 19th century, open again since the 1970s
    assert.equal(l.blocked(toLngLat(-10,-2),92.8,level),year===1960,`${year}: the walled bays`);
  }
});

test('No gallery through the screened bays of the Sé Nova cloister',()=>{
  const se=models.find(m=>m.id==='se-nova-cloister')!;
  assert.equal(altaWalk(se,1934)?.galleries.length,4);
  assert.equal(altaWalk(se,2026)?.galleries.length,0);
});

test('The outer episcopal stair meets the approach, including a lower street',()=>{
  const gate=scene('bishops-gate',1185);
  for(let i=0;i<5;i++){
    const z=.31+i*.34;
    assert.ok(Math.abs(gate.raisedFloor(0,z,89.22,()=>89.22)!-(90-i*.17))<.001);
  }
  assert.equal(gate.raisedFloor(0,2.1,89.22,()=>89.22),89.22);
});

test('Pedreira keeps its arcade level and the exterior slope intact',()=>{
  const m=models.find(m=>m.id==='pedreira')!;
  assert.equal(m.floor,81.55);
  const yard=new Solids({year:1660,houses:[],walls:[],monuments:[{...m,floor:m.floor!}]});
  assert.ok(Math.abs(yard.raisedFloor(-86,264,84)!-81.59)<.001);
  assert.equal(yard.raisedFloor(-89.7,273,80),80);
  const old=new Solids({year:1500,houses:[],walls:[],monuments:[]});
  assert.equal(old.raisedFloor(-89.7,257,80),80);
});

test('Joanina closes its basement on the downhill side without lifting the walker',()=>{
  const data=models.find(m=>m.id==='joanina')!;
  const lib=new Solids({year:1777,houses:[],walls:[],monuments:[{...data,floor:97.8}]});
  const foot=toLngLat(-89.783,213.283);
  assert.ok(lib.top(foot,level)!=null);
  assert.ok(lib.blocked(foot,92.52,level));
  assert.equal(lib.top(toLngLat(-89.5,213),level),null);
});

// Until ticket 1144 the lane was led west of the room, through the corner of the house on the square. Elsden's plan of the Press ground (about 1773) and the view of 1870 have it under the room.
test('Rua da Ilha goes under the arch by the Old Cathedral',async()=>{
  for (const [folder,id,from] of [['y1777','rua-da-ilha-1550',155],['y1873','rua-da-ilha',150]] as const){
    const t=await unpack(readFileSync(new URL('../public/'+folder+'/town.json.gz',import.meta.url)));
    const way=t.streets.find(s=>s.id===id); if(!way) continue; // the slices are still to be rebuilt
    const s=new Solids(t),path=courseOf({...way,room:undefined}),street=()=>63.6;
    for(let a=from;a<path.length-1;a+=.1){
      const {x,z}=path.spot(a),p=toLngLat(x,z);
      assert.equal(s.top(p,street),null,`${folder} ${a.toFixed(1)}`);
      for(const y of [64,65.3]) assert.equal(s.blocked(p,y,street),false,`${folder} ${a.toFixed(1)} ${y}`);
    }
    // the room is over the street, its two sides and the house on the square stand on the ground
    assert.ok(s.blocked(toLngLat(-131.3,48.1),69,street));
    for(const [x,z] of [[-130.3,46.4],[-137,49]]) assert.ok(s.top(toLngLat(x,z),street)!=null,`${folder} ${x} ${z}`);
  }
});

test('The east gate has no invisible lip across either mouth of the arch',async()=>{
  for (const folder of ['qulumriya','kingdom','y1660','y1777']){
    const t=await unpack(readFileSync(new URL('../public/'+folder+'/town.json.gz',import.meta.url)));
    const w=t.walls.find(w=>['castle-sun-gate','castle-town-gate','castle-town-gate-late','castle-arch-low'].includes(w.id))!;
    const [x,z]=w.gates![0].at;
    const s=new Solids({...t,houses:[],monuments:[],walls:[w]});
    for(let i=-32;i<=32;i++) {
      const p=toLngLat(x+i*.095,z+i*.031);
      assert.equal(s.top(p,()=>100),null,folder+' '+i);
      assert.equal(s.blocked(p,101.7,()=>100),false);
    }
    assert.ok(s.top(toLngLat(x-1,z+3),()=>100)!=null);
  }
});

test('The terrain cut follows each built court without crossing the street front',async()=>{
  for (const folder of ['kingdom','y1395','y1570','y1660','y1873','today']){
    const t=await unpack(readFileSync(new URL('../public/'+folder+'/town.json.gz',import.meta.url)));
    for(const a of collegeLevels.filter(a=>t.year>=a.from && t.year<a.to)){
      const m=t.monuments.find(m=>m.id===a.id)!;
      assert.deepEqual([...m.at,m.turn,m.floor],[a.x,a.z,a.turn,a.floor],a.id);
      const plan=altaWalk(m,t.year);
      if(!plan){assert.equal(a.id,'trindade');continue} // tests/trindade.test.ts
      for(const {box:[l,t,r,b]} of [...plan.courts,...plan.galleries]){
        const x=(l+r)/2,z=(t+b)/2;
        assert.ok(a.inside(a.x+a.c*x+a.s*z,a.z-a.s*x+a.c*z),a.id);
      }
      assert.equal(a.inside(a.x,a.z),false);
    }
  }
});

test('The north stair of Picadeiro reaches the lower path even when its bank rises',async()=>{
  for (const folder of ['kingdom','y1395','y1660']){
    const t=await unpack(readFileSync(new URL('../public/'+folder+'/town.json.gz',import.meta.url)));
    const s=new Solids(t);
    const length=Math.hypot(4.8,1.5), dx=4.8/length,dz=1.5/length;
    const hill=(x:number,z:number)=>103.2+.22*(length-(x-242.4)*dx-(z-118.2)*dz);
    let last=106.12;
    for(let i=0;i<=105;i++){
      const d=length*i/105, x=242.4+d*dx+dz*.65,z=118.2+d*dz-dx*.65;
      const h=s.raisedFloor(x,z,hill(x,z),hill)!;
      assert.ok(Math.abs(last-h)<.28,folder+' '+i+' '+last+' '+h);
      last=h;
    }
    assert.ok(Math.abs(last-103.2)<.1);
  }
});

test('Quinchorro stays open where two sections of the wall meet',async()=>{
  const t=await unpack(readFileSync(new URL('../public/today/town.json.gz',import.meta.url)));
  const s=new Solids(t);
  for(let i=-22;i<=22;i++){
    const p=toLngLat(-127-i*.026,285.78+i*.1);
    assert.equal(s.top(p,()=>56),null,'section '+i);
  }
});

test('Almedina is open through both faces of the wall but solid at its jambs',async()=>{
  const t=await unpack(readFileSync(new URL('../public/today/town.json.gz',import.meta.url)));
  const s=new Solids(t);
  const a=12.4/Math.hypot(12.4,10),b=10/Math.hypot(12.4,10);
  const point=(d:number,u:number)=>toLngLat(-256.7+d*b+u*a,26.9+d*a-u*b);
  for(let i=-21;i<=21;i++){
    const p=point(i/10,0);
    assert.equal(s.top(p,()=>36),null,'depth '+i);
    assert.equal(s.blocked(p,37.7,()=>36),false);
  }
  for(const u of [-1.8,1.8])assert.ok(s.top(point(0,u),()=>36)!=null);
});

test('Sé Velha: ground stays below both stair thresholds at the nave edge',()=>{
  const se=models.find(m=>m.id==='se-velha')!;
  const cut=terrainLevels.find(c=>c.id===se.id)!;
  for(const year of [1395,1500,1570,1660,1777,1873,1934,1960,2026]){
    const solids=new Solids({year,houses:[],walls:[],monuments:[{...se,floor:se.floor!}]});
    const v=year<1939?-17.6:-30.8;
    // Above the first tread, as on the 1960 and 2026 relief.
    const ground=()=>65.3;
    for(const u of [8-1e-6,8,8+1e-6]){
      const x=cut.x+cut.c*u+cut.s*v,z=cut.z-cut.s*u+cut.c*v;
      const label=year+' x='+u;
      assert.equal(cut.cutAt(x,z),se.floor,label);
      assert.ok(collegeCuts.some(c=>inCut(c,x,z,ground(),year)),label);
      const h=solids.raisedFloor(x,z,ground(),ground);
      assert.ok(h!=null&&h>=SE_SILL-1e-6&&h<SE_SILL+.19,label+' floor '+h);
    }
  }
});

test('The southern route changes after 1939 and does not pierce the nave supports',()=>{
  for(const year of [1395,1777,1873,1934,2026]){
    const s=scene('se-velha',year);
    const z=year<1939?-17.6:-30.8;
    assert.equal(s.top(toLngLat(9,z),level),null);
    assert.ok(s.top(toLngLat(9,year<1939?-30.8:-17.6),level)!=null);
    assert.ok(s.blocked(toLngLat(3.6,-13.85),92,level));
    let last=90.3;
    for(let i=0;i<80;i++){
      const x=7.6+i*.1, y=s.raisedFloor(x,z,88)!;
      assert.ok(Math.abs(y-last)<.19);
      assert.equal(s.blocked(toLngLat(x,z),y+1.7,level),false);
      last=y;
    }
    assert.ok(Math.abs(last-93.82)<.001);
  }
});

test('Pedreira opens to the upper street and the old downhill face stays closed',()=>{
  const s=scene('pedreira',2026);
  assert.ok(s.blocked(toLngLat(0,-.2),91.7,level));
  for(const [x,z] of [[-16.5,-26.7],[-16.5,-20],[-16.5,-17.8],[0,-17.8],[2.4,-14],[2.4,-12],[2.4,-8]]){
    assert.equal(s.top(toLngLat(x,z),level),null);
    assert.equal(s.blocked(toLngLat(x,z),91.7,level),false);
  }
});

test('Rua da Alegria meets the water path at the junction without a levelling lip',async()=>{
  const t=await unpack(readFileSync(new URL('../public/y1570/town.json.gz',import.meta.url)));
  const ground=(x:number,z:number)=>31+.17*(x+133.5)-.44*(z-328.1);
  const road=t.streets.find(s=>s.id==='rua-da-alegria-1517')!;
  const trail=t.streets.find(s=>s.id==='couraca-water-path')!;
  assert.deepEqual(trail.line.slice(0,4),[[-133.5,328.1],[-142,333],[-135,340],[-143,352]]);
  for(const way of [road,trail]){
    const path=courseOf(way),grade=streetGrade(way,ground,way.width/2);
    for(const [x,z] of [[-133.5,328.1],[-133.8,328.25],[-134,328.4]]){
      const {s}=path.nearest([x,z]),p=path.spot(s),u=(x-p.x)*p.nx+(z-p.z)*p.nz;
      assert.ok(Math.abs(grade(s,u,x,z)-ground(x,z))<.03,way.id);
    }
  }
});

test('Via Latina keeps a paving course below the fan and both side flights',()=>{
  const solids=scene('via-latina',2026);
  for(const [x,base] of [[1.75,5.6],[-27.4,3.5125],[26,3.5125]]){
    let h=89.8;
    for(let i=50;i>=-10;i--){
      const next=solids.raisedFloor(x,base+i/100,89.8)!;
      assert.ok(Math.abs(next-h)<=.205,[x,i,h,next].join(','));
      h=next;
    }
  }
});

test('Alta lane junctions and the upper cap of Freitas meet the bank',async()=>{
  const t=await unpack(readFileSync(new URL('../public/today/town.json.gz',import.meta.url)));
  for(const [id,x,z] of [['rua-do-colegio-novo',-171.79,-106.12],['rua-do-colegio-novo-low',-138.3,-175.4],
    ['couraca-de-lisboa',-119.5,285.4],['couraca-de-lisboa',-171.86,270.5],['couraca-de-lisboa',-51.09,292.1],['calcada-martim-de-freitas',261.12,129.12]] as const){
    const way=t.streets.find(s=>s.id===id)!;
    const ground=(a:number,b:number)=>97+.1*(a-x)+.18*(b-z);
    const path=courseOf(way),{s}=path.nearest([x,z]),p=path.spot(s),u=(x-p.x)*p.nx+(z-p.z)*p.nz;
    const grade=streetGrade(way,ground,way.width/2);
    assert.ok(Math.abs(grade(s,u,x,z)-ground(x,z))<.035,id);
    if(id==='calcada-martim-de-freitas')assert.equal(grade(0,0,p.x,p.z),surveyedGrade(0));
  }
});

test('The slope behind Sé Velha stops at the cloister back wall, including the eastern corners',async()=>{
  for(const name of ['y1395','y1934','today']){
    const t=await unpack(readFileSync(new URL('../public/'+name+'/town.json.gz',import.meta.url)));
    const m=t.monuments.find(m=>m.id==='se-velha-cloister')!;
    const clip=collegeLevels.find(c=>c.id===m.id)!;
    assert.deepEqual([...m.at,m.turn,m.floor],[clip.x,clip.z,clip.turn,clip.floor]);
    const solid=new Solids({year:t.year,houses:[],walls:[],monuments:[m]});
    for(const [x,z] of [[-85.501,77],[-88.252,54.917],[-100,60]]){
      assert.ok(clip.inside(x,z));
      assert.ok(solid.raisedFloor(x,z,71.2)!<=m.floor+.121);
    }
    assert.equal(solid.raisedFloor(-80,77,71.2),71.2);
  }
});

test('Ruin walls stop a walker without roofing the open court or sealing the breach',()=>{
  const late=scene('court-late',650),ruin=scene('forum-ruin',1000);
  for(const [s,x,z] of [[late,-26,-22],[late,21.75,-3.65],[late,30.6,-14],
    [ruin,-27,-34.2],[ruin,-30.7,-30],[ruin,22.61,-.3]] as const){
    const p=toLngLat(x,z);
    assert.ok(s.blocked(p,91.7,level),[x,z].join(','));
    assert.equal(s.top(p,level),null);
  }
  for(const [s,x,z] of [[late,0,-12],[ruin,0,-34.2],[ruin,0,-4.2]] as const)
    assert.equal(s.blocked(toLngLat(x,z),91.7,level),false);
});

test('The broken east wall gives access to the forum in 1000 from the lower bank',()=>{
  const s=scene('forum-ruin',1000);
  let last=0;
  for(let i=0;i<=150;i++){
    const z=-41.5+.05*i,land=87.15+.086*(-z-34);
    const floor=s.raisedFloor(0,z,land)!;
    if(i)assert.ok(Math.abs(last-floor)<.201,[z,last,floor].join(','));
    assert.equal(s.blocked(toLngLat(0,z),floor+1.7,()=>land),false);
    last=floor;
  }
  assert.ok(Math.abs(last-89.94)<.001);
  // Cross the last few stones sideways onto the 1000 street.
  last=s.raisedFloor(0,-39.9,87.55)!;
  for(let i=1;i<=52;i++){
    const floor=s.raisedFloor(-.05*i,-39.9,87.55)!;
    assert.ok(Math.abs(floor-last)<=.181);
    last=floor;
  }
});

test('The corner returns at Sé Velha have a single diagonal riser, matching their stone surfaces',()=>{
  const level=(offset:number,v:number)=>v<=1.56?1+returnCourse(offset,v,0,1.56):2+returnCourse(offset,v,1.56,1.92);
  assert.ok(Math.abs(level(2.011,1.525)-level(2.086,1.594))<=1);
  for(let i=0;i<=20;i++){
    assert.ok(returnDrop(i+1,true)-returnDrop(i,true)<.231);
    const points=returnPolygon(i,1.56,1.92);
    const mean=(j:number)=>points.reduce((s,p)=>s+p[j],0)/points.length;
    assert.equal(returnCourse(mean(0),mean(1),1.56,1.92),i);
  }
});

test('the early Sé porch has matching stone and collision levels behind the returns',()=>{
  for(let i=0;i<=12;i++){
    const ring=backPolygon(i);
    const mean=(k:number)=>ring.reduce((sum,p)=>sum+p[k],0)/ring.length;
    assert.equal(backCourse(mean(0),mean(1)),i);
  }
  assert.ok(Math.abs(backCourse(2.678,-.091)-returnCourse(2.601,.0035,0,1.56))<=1);
});

test('the north castle stair returns to ground at both ends of each lower course',()=>{
  for(const n of [12,13,14]){
    for(let j=1;j<=4;j++){
      const row=Array.from({length:n},(_,k)=>castleSideLevel(k,n,j)).filter(v=>v!=null);
      assert.equal(row[0],n);
      assert.equal(row.at(-1),n);
      assert.equal(Math.min(...row),n-4+j);
      for(let k=1;k<row.length;k++)assert.equal(Math.abs(row[k]-row[k-1]),1);
    }
    assert.equal(castleSideLevel(n-4,n,5),null);
  }
});

test('Rua da Ilha runs along the flat front of the press and follows its landing',()=>{
  const s=scene('university-press',1934);
  for(const [x,z] of [[0,-.2],[1.55,-.2],[-15,-.2]])assert.ok(s.blocked(toLngLat(x,z),91.7,level));
  for(const x of [0,4,-15])assert.equal(s.blocked(toLngLat(x,.9),91.7,level),false);
  assert.equal(s.raisedFloor(0,.9,90,level),90.3);
});

test('the council house before the cathedral leaves the west stair and both streets free, and is gone by 1500',()=>{
  const list=JSON.parse(readFileSync('data/monuments.json','utf8'));
  const all=(Array.isArray(list)?list:list.monuments).filter((m:{site?:string})=>m.site==='casa-do-vodo');
  assert.deepEqual(all.map((m:{id:string})=>m.id),['casa-do-vodo','casas-de-goncalo-egee']);
  const se=(Array.isArray(list)?list:list.monuments).find((m:{id:string})=>m.id==='se-velha'), a=se.turn*Math.PI/180;
  for(const m of all){
    assert.ok(m.from<=1185 && m.to<1500);
    for(const [x,z] of m.outline){
      const u=(x-se.at[0])*-Math.cos(a)-(z-se.at[1])*Math.sin(a), v=(x-se.at[0])*Math.sin(a)-(z-se.at[1])*Math.cos(a);
      assert.ok(v>8.2 || Math.abs(u)>3.4,`${m.id} ${x},${z}`);
      // Rua de Quebra Costas runs from (-158.1, 26.2) to (-151, 21)
      const t=Math.max(0,Math.min(1,((x+158.1)*7.1-(z-26.2)*5.2)/(7.1**2+5.2**2)));
      assert.ok(Math.hypot(x+158.1-7.1*t,z-26.2+5.2*t)>1.9,`${m.id} ${x},${z}`);
    }
  }
});

test('the houses of the canons leave the west stair, the street of 1172 before the front and the lane on their north side free',()=>{
  const read=(f:string)=>{const d=JSON.parse(readFileSync(f,'utf8'));return Array.isArray(d)?d:Object.values(d).find(Array.isArray) as any[];};
  const list=read('data/monuments.json'), row=list.find(m=>m.id==='casas-dos-conegos'), se=list.find(m=>m.id==='se-velha'), a=se.turn*Math.PI/180;
  assert.ok(row.from<=1172 && row.to===1498);
  const ring=row.outline as [number,number][], away=([x,z]:number[])=>Math.min(...ring.map((p,i)=>{
    const q=ring[(i+1)%4], l=(q[0]-p[0])**2+(q[1]-p[1])**2, t=Math.max(0,Math.min(1,((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/l));
    return Math.hypot(x-p[0]-t*(q[0]-p[0]),z-p[1]-t*(q[1]-p[1]));}));
  const at=(u:number,v:number)=>[se.at[0]-Math.cos(a)*u+Math.sin(a)*v,se.at[1]-Math.sin(a)*u-Math.cos(a)*v];
  // the foot of the middle flight, the outer corner of its south return, the south-west buttress
  for(const [u,v,free] of [[0,6.6,1.5],[6.1,1.6,2],[10.5,0,1.8]])assert.ok(away(at(u,v))>free,`${u},${v}: ${away(at(u,v))}`);
  for(const id of ['rua-da-ilha-900','rua-da-ilha-se-1172','beco-da-carqueja-1172']){
    const s=read('data/streets.json').find(s=>s.id===id);assert.ok(s.from<=1172 && s.to===1400,id);
    for(let i=0;i+1<s.line.length;i++)for(let t=0;t<=1;t+=.05){const p=[0,1].map(k=>s.line[i][k]*(1-t)+s.line[i+1][k]*t);assert.ok(away(p)>s.width/2,`${id} ${p}: ${away(p)}`);}
  }
});
