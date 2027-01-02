import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, doorways } from '../lib/town/houses.ts';
import type { Town, Street, P } from '../lib/town/city.ts';
import { courseOf, roomOf } from '../lib/town/paving.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { Solids } from '../lib/town/solids.ts';
import { plotsOf } from '../lib/town/plots.ts';
import { stairProfile, streetFloor, streetGrade } from '../lib/town/streetGrade.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';
import { calcada, coruche, calcadaHouses, pracaWest, priorCalcadaPlots, storeysWritten } from '../scripts/town/calcada.mjs';
import { fitted, throughPortagem, monumentFeet } from '../scripts/town/widths.mjs';
import { detailStreets } from '../scripts/town/details1500.mjs';
import { streetBand } from '../scripts/town/entrances1500.mjs';
import { footprint, sharedArea } from '../scripts/town/plotCheck1500.mjs';
import { area } from '../scripts/town/outlines.mjs';
import { storeysBy } from '../scripts/town/plots.mjs';

const file = (s:string) => new URL('../'+s,import.meta.url);
const town: Town = JSON.parse(gunzipSync(readFileSync(file('public/y1500/town.json.gz'))).toString());
const plots = town.houses.filter(h=>h.seed>=1532000000 && h.seed<=1532000012);
const edited = town.houses.filter(h=>h.seed===1675513216 || h.seed===2072014029);
const prior = priorCalcadaPlots(town.houses,1500);
const route = 'rua-ferreira-borges-1392';

test('Calçada uses the same profile with or without the inherited 1570 rectangle', async () => {
  const ground = await groundOf(fileURLToPath(file('public/y1500/dem/14')));
  const streets: Street[] = JSON.parse(readFileSync(file('data/streets.json'),'utf8'));
  const axis = streets.filter(s=>s.id===route);
  const old = {...plots[0],seed:1024903721,outline:undefined,turn:271.1,w:5,d:13.55};
  assert.equal(plots.length,13);
  assert.equal(edited.length,2);
  // The southern neighbour of the market house and the old house between two
  // new southern bays, have a party wall on each side.
  for(const id of [825587421,1606384158])
    assert.deepEqual(town.houses.find(h=>h.seed===id)!.joined,[true,true]);
  assert.deepEqual(town.houses.find(h=>h.seed===1261539261)!.joined,[true,false]);
  // (and the west side of the Praça came with ticket 1325)
  assert.equal(prior.length,town.houses.length-13-coruche.frontages.length-pracaWest.frontages.length);
  assert.ok(!town.houses.some(h=>h.seed===old.seed));
  for (const list of [prior,[...prior,old],town.houses]) {
    const row = calcadaHouses(list,1500,ground);
    // (the mark of a walled yard is laid on the houses after these rows are, by scripts/town/cortinhais.mjs)
    const unmarked = (all: Town['houses']) => all.map(({ yard, ...h }) => h);
    assert.deepEqual(unmarked(JSON.parse(JSON.stringify(row))),unmarked(town.houses));
    const [street] = throughPortagem(detailStreets(fitted(axis,row,1500),1500,row),town.monuments);
    assert.deepEqual(street.room,town.streets.find(s=>s.id===route)!.room);
    for(const year of [1185,1570]) assert.equal(calcadaHouses(list,year,ground),list);
  }
  const shop = plots.find(h=>h.seed===1532000002)!;
  assert.deepEqual([shop.w,shop.d,shop.floors],[3.3,6.6,3]);
  // A lot on a plot of the register of 1532 has its storeys, one beside them has them by the shares of the street there (ticket 1136).
  for (const h of plots) if (h!==shop) {
    const high=Math.max(...(h.land ?? [0]).flat()), share=storeysWritten(h) ?? storeysBy([6,2,15,2],h.seed);
    assert.ok(h.floors===share || h.floors>share && high>(h.floors-1)*2.7-1.2,`${h.seed}: ${h.floors}, share ${share}, land ${high}`);
  }
  const market = plots.find(h=>h.seed===1532000000)!;
  assert.deepEqual(market.open,[2,3]);
  assert.deepEqual(market.joined,[false,true]);
  assert.ok(Number(market.land![2])>2 && Number(market.land![3])>2);
  for(const h of [...plots,...edited]) for(const level of [0,1,2] as const) {
    const kit = new MeshKit();
    buildHouse(kit,h,1500,level,ground);
    const meshes = kit.finish();
    assert.ok(meshes.size);
    for (const geometry of meshes.values()) {
      assert.ok(Number.isFinite(geometry.boundingSphere?.radius));
      geometry.dispose();
    }
  }
});

test('both backs stop at the barbican without displacing either street frontage', () => {
  const walls = town.walls.filter(w=>['barbican-almedina-south','barbican-calcada','barbican-belcouce'].includes(w.id));
  assert.equal(walls.length,3);
  const segments = walls.flatMap(w=>w.line.slice(1).map(([x,z],i)=>{
    const [a,b]=w.line[i], scale=w.thick*.5/Math.hypot(x-a,z-b),p=scale*(z-b),q=scale*(x-a);
    return footprint({outline:[[a+p,b-q],[a-p,b+q],[x-p,z+q],[x+p,z-q]]});
  }));
  const inWall = (ring:P[])=>segments.reduce((n,s)=>n+sharedArea(footprint({outline:ring}),s),0);
  let lost=0;
  for (const h of edited) {
    const old = calcada.rear.find((q:{seed:number})=>q.seed===h.seed).before;
    assert.deepEqual(h.outline!.slice(0,2),old.outline.slice(0,2));
    assert.ok(Math.abs(area(h.outline!)) < Math.abs(area(old.outline)));
    assert.ok(Math.abs(area(h.outline!))-sharedArea(footprint(h),footprint(old))<.003);
    lost+=inWall(old.outline);
  }
  assert.ok(lost>32.9 && lost<33.2);
  const neighbours = town.houses.map(h=>({id:h.seed,shape:footprint(h)}));
  const paving = town.streets.filter(s=>s.line.some(([x,z])=>x>-340&&x<-250&&z>0&&z<183))
    .map(s=>({id:s.id,shape:footprint({outline:s.kind==='square'?s.line:streetBand(s,true)!})}));
  for (const id of [route,'arco-de-almedina-1400','escadas-de-sao-bartolomeu-1300'])
    assert.ok(paving.some(x=>x.id===id));
  for (const h of [...edited,...plots]) {
    assert.ok(inWall(h.outline!)<1e-7,String(h.seed));
    const lot=footprint(h);
    for(const {id,shape} of [...neighbours,...paving]) if(id!==h.seed)
      assert.ok(sharedArea(lot,shape)<1e-7,h.seed+' / '+id);
  }
  const yards=town.walls.filter(w=>w.id.startsWith('calcada-yard-'));
  assert.equal(yards.length,16);
  for(const w of yards) {
    assert.ok(w.kind==='garden' && w.trust==='guess' && !w.teeth && !w.towers.length && w.height<1.5);
    const [x,z]=w.line[1];
    assert.ok(walls.some(v=>v.line.slice(1).some(([u,b],i)=>{
      const [a,c]=v.line[i], t=Math.max(0,Math.min(1,((x-a)*(u-a)+(z-c)*(b-c))/((u-a)**2+(b-c)**2)));
      return Math.hypot(x-a-(u-a)*t,z-c-(b-c)*t)<v.thick/2;
    })),w.id);
  }
});

test('the downhill paving meets the shops, market steps and the turn to Almedina', async () => {
  const way=town.streets.find(s=>s.id===route)!;
  const ground=drawnGround(await groundOf(fileURLToPath(file('public/y1500/dem/14'))));
  const path=courseOf(way), room=roomOf(way)!;
  const grade=streetGrade(way,ground,way.width/2);
  let samples=0;
  for(let s=0; s<path.length; s+=.5) {
    const p=path.spot(s);
    if(p.z<17 || p.z>183)continue;
    const {mid,share}=room(s);
    for(const k of [-1,0,1]) {
      const u=mid+k*share*way.width/2;
      const x=p.x+p.nx*u, z=p.z+p.nz*u;
      const y=grade(s,u,x,z);
      assert.ok(Math.abs(y-grade(s,u))<1e-6);
      assert.ok(y-ground(x,z)<=.04001,'fill at z='+z);
      samples++;
    }
  }
  assert.ok(samples>950);
});

test('Calçada rear roofs stay clear of the hillside above the yards', async () => {
  const relief=drawnGround(await groundOf(fileURLToPath(file('public/y1500/dem/14'))));
  const houses = town.houses.filter(h=>h.at[0]>-302 && h.at[0]<-280 && h.at[1]>20 &&
    h.at[1]<182 && h.turn>240 && h.turn<310 && (h.kind==='house'||h.kind==='shop'));
  for(const id of [67779576,1532000005,1532000006,1532000007]) assert.ok(houses.some(h=>h.seed===id));
  for (const h of houses) for (const detail of [0,1,2] as const) {
    const kit = new MeshKit();
    buildHouse(kit,h,1500,detail,relief);
    let samples=0;
    for(const [name,mesh] of kit.finish()) {
      if(name.startsWith('tile')) {
        const points=mesh.getAttribute('position');
        for(let j=0;j<points.count;j++) {
          const height=points.getY(j)-relief(points.getX(j),points.getZ(j));
          assert.ok(height>.3,h.seed+' roof clearance '+height+' m');
          samples++;
        }
      }
      mesh.dispose();
    }
    assert.ok(samples>0,String(h.seed));
  }
});

const byId = (id:number) => town.houses.find(h=>h.seed===id)!;
const rowSeeds = new Set<number>(coruche.frontages.map((h:{seed:number})=>h.seed));
const north = town.houses.filter(h=>rowSeeds.has(h.seed));
const extension = town.walls.filter(w=>w.id==='barbican-coruche'||w.id==='barbican-judiaria');

test('Coruche keeps the route, both gateways and the wall projection clear of the new houses', () => {
  assert.equal(north.length,29);
  assert.equal(extension.length,2);
  const [first,second] = extension;
  const flank=town.walls.find(w=>w.id==='barbican-almedina-north')!;
  assert.ok(flank.line.some(p=>p[0]===first.line[0][0]&&p[1]===first.line[0][1]));
  assert.deepEqual(first.line.at(-1),second.line[0]);
  for (const w of extension) assert.ok(w.trust==='guess' && !w.teeth && !w.gates.length);
  assert.equal(first.towers.length,1);
  assert.equal(first.towers[0].id,'gregorio-lourenco');
  assert.equal(second.towers.length,0);
  assert.equal(byId(790201706).kind,'house');
  const buildings=town.houses.map(h=>({id:h.seed,shape:footprint(h)}));
  const paving=town.streets.filter(s=>s.line.some(([x,z])=>x>-350&&x<-151&&z>-221&&z<29))
    .map(s=>({id:s.id,shape:footprint({outline:s.kind==='square'?s.line:streetBand(s,true)!})}));
  for (const id of ['rua-da-porta-nova','rua-do-corpo-de-deus-1400','rua-visconde-da-luz-1210',
    'escadas-de-sao-tiago-1300','arco-de-almedina-1400',coruche.passage.id])
    assert.ok(paving.some(x=>x.id===id),id);
  const block=(outline:P[])=>footprint({outline});
  const bands=(walls:Town['walls'])=>walls.flatMap(w=>w.line.slice(1).map(([x,z],i)=>{
    const [a,b]=w.line[i], t=w.thick*.5/Math.hypot(x-a,z-b),p=t*(z-b),q=t*(x-a);
    return block([[a+p,b-q],[a-p,b+q],[x-p,z+q],[x+p,z-q]]);
  }));
  const solids=new Solids(town);
  // Walk the axis in both directions through the gate at the north end.
  for(let i=-5;i<=5;i+=.25) {
    const at=toLngLat(-172+i*.43,-172+i*.9);
    assert.ok(!solids.blocked(at,1.65,()=>0),'Porta Nova '+i);
  }
  const market = coruche.adjustments.filter((a:{lot:string})=>a.lot==='praça');
  assert.equal(market.length,6);
  for(const {seed} of market) {
    const h = byId(seed);
    assert.ok(Math.abs(area(h.outline!))>30);
    assert.ok(h.outline![2][1]>h.outline![3][1]);
    for(const {id,shape} of [...buildings,...paving]) if(id!==h.seed)
      assert.ok(sharedArea(footprint(h),shape)<1e-7,h.seed+' / '+id);
  }
  const barriers=[...bands(extension),block(first.towers[0].outline!)];
  const flankStrips=bands([flank]);
  for (const barrier of barriers) for(const {id,shape} of [...paving,...buildings])
    assert.ok(sharedArea(barrier,shape)<1e-7,'barbican / '+id);
  for (const h of north) {
    for(const {id,shape} of [...buildings,...paving]) if(id!==h.seed)
      assert.ok(sharedArea(footprint(h),shape)<1e-7,h.seed+' / '+id);
  }
  for(const id of [724387695,1124919313]) {
    const old=prior.find((q:{seed:number})=>q.seed===id)!;
    assert.ok(flankStrips.some(b=>sharedArea(footprint(old),b)>1));
    for (const b of flankStrips) assert.ok(sharedArea(footprint(byId(id)),b)<1e-7);
  }
});

test('the market stair is separate from the lane to São Bartolomeu until the 1611 closure', async () => {
  for (const yr of [1500,1570,1660,1777,1873]) {
    const city:Town=JSON.parse(gunzipSync(readFileSync(file('public/y'+yr+'/town.json.gz'))).toString());
    const stairs = city.streets.find(s=>s.id===coruche.passage.id);
    assert.equal(city.streets.find(s=>s.id.startsWith('escadas-de-sao-bartolomeu'))?.kind,'lane');
    assert.equal(Boolean(stairs),yr<1611);
    if(!stairs) continue;
    assert.equal(stairs.kind,'steps');
    const strip=footprint({outline:streetBand(stairs,true)!});
    for (const h of city.houses) assert.ok(sharedArea(footprint(h),strip)<1e-7,yr+' / '+h.seed);
    const relief=drawnGround(await groundOf(fileURLToPath(file('public/y'+yr+'/dem/14'))));
    const {runs,path}=stairProfile(stairs,relief,0,city.streets);
    const floor=streetFloor(city,relief,plotsOf(city)), solids=new Solids(city);
    for(const step of runs) {
      const p=path.spot((step.a+step.b)/2);
      assert.equal(floor(p.x,p.z),step.y,'floor at '+p.x);
      for(const side of [-.7,0,.7]){
        const at=toLngLat(p.x+side*p.nx,p.z+side*p.nz);
        assert.ok(!solids.blocked(at,step.y+1.65,relief),yr+' blocked at '+p.x);
      }
    }
    assert.ok(runs.length>5 && runs.at(-1)!.y>runs[0].y+1.5);
  }
});

test('front steps and downhill returns survive a different round of plot sampling', async () => {
  const ground=await groundOf(fileURLToPath(file('public/y1500/dem/14')));
  const back=[317731703,1849717508];
  const sample=prior.map((h:Town['houses'][number])=>back.includes(h.seed) ? {...h,open:undefined}
    : h.seed===2006007954 ? {...h,room:undefined} : h);
  const fitted=calcadaHouses(sample,1500,ground) as Town['houses'];
  for(const id of back) assert.deepEqual(fitted.find(h=>h.seed===id)!.open,[2]);
  assert.equal(fitted.find(h=>h.seed===2006007954)!.room,2);
  const relief=drawnGround(ground), solids=new Solids(town);
  const gate=town.monuments.find(m=>m.id==='portagem-door')!;
  const piers=monumentFeet(gate);
  const yard=town.streets.find(s=>s.id==='largo-da-portagem-1400')!;
  for(const id of back){
    const house=byId(id);
    for(const outline of [...piers,yard.line])
      assert.ok(sharedArea(footprint(house),footprint({outline}))<1e-7);
    const doors=doorways(new MeshKit(),house,1500,relief).filter(d=>d.front);
    assert.ok(doors.length>0);
    for(const door of doors) for(let u=.4;u<=2.5;u+=.2){
      const at=toLngLat(door.x+u*door.out[0],door.z+u*door.out[1]);
      assert.ok(!solids.blocked(at,door.y+1.65,relief),'blocked entrance '+id);
    }
  }
});

test('the bend of Coruche follows the hillside on both edges and beneath rear eaves', async () => {
  const ground=drawnGround(await groundOf(fileURLToPath(file('public/y1500/dem/14'))));
  const way=town.streets.find(s=>s.id==='rua-visconde-da-luz-1210')!;
  const path=courseOf(way), room=roomOf(way)!;
  const grade=streetGrade(way,ground,way.width/2);
  for(let m=0;m<path.length;m+=.5) {
    const p=path.spot(m), {mid,share}=room(m);
    for(const k of [-1,0,1]) {
      const u=mid+k*share*way.width/2;
      const x=p.x+p.nx*u, z=p.z+p.nz*u;
      const offset=grade(m,u,x,z)-ground(x,z);
      assert.ok(offset>=-.02001 && offset<=.04001,'bed at z='+z);
    }
  }
  for (const h of [...north,byId(1252239254),byId(1005797338)]) for (const detail of [0,1,2] as const) {
    const kit = new MeshKit();
    buildHouse(kit,h,1500,detail,ground);
    let count=0;
    for(const [name,mesh] of kit.finish()) {
      if(name.startsWith('tile')) {
        const p=mesh.getAttribute('position');
        for(let i=0;i<p.count;i++){
          assert.ok(p.getY(i)>ground(p.getX(i),p.getZ(i))+.3,'buried roof '+h.seed);
          count++;
        }
      }
      mesh.dispose();
    }
    assert.ok(count>0);
  }
});

test('Calçada and Coruche thresholds follow all three terrain grids', async () => {
  const raw=await groundOf(fileURLToPath(file('public/y1500/dem/14')));
  const houses=town.houses.filter(h=>h.fitEntry);
  assert.equal(houses.length,53);
  for (const cells of [96,128,192]) {
    const ground=drawnGround(raw,cells);
    for(const h of houses) {
      const row=doorways(new MeshKit(),h,1500,ground).filter(d=>d.front && d.steps);
      assert.ok(row.length>0,String(h.seed));
      for(const d of row) {
        const rise=d.y-ground(d.x,d.z);
        assert.ok(Math.abs(rise-.17)<.001,h.seed+' / '+cells+' / '+rise);
        if(h.seed===2006007954 || h.seed===317731703 || h.seed===1849717508)
          assert.equal(d.steps?.out,.34);
      }
    }
    const kit=new MeshKit();
    buildHouse(kit,byId(31988779),1500,0,ground);
    for (const [material,mesh] of kit.finish()) {
      if(material.startsWith('tile')) {
        const p=mesh.getAttribute('position');
        for(let i=0;i<p.count;i++) assert.ok(p.getY(i)>ground(p.getX(i),p.getZ(i))+.3);
      }
      mesh.dispose();
    }
  }
});
