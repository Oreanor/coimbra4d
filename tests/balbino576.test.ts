import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Ray, Vector3 } from 'three';
import { plan } from '../lib/town/surveyKit.ts';
import type { House } from '../lib/town/city.ts';
import { balbino576House } from '../lib/town/balbino576.ts';
import { buildHouse, facadeMaterials, openings, surveyedPlot } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

const ground=drawnGround(await groundOf('public/today/dem/14',2600));
const houses:House[]=JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const bySeed=(seed:number)=>houses.find(h=>h.seed===seed)!;
const blocks=[723787124,832908236,1503801233,1654257440].map(bySeed);
const stepped=[1542752634,839703767,154385749].map(bySeed);
const service=bySeed(1869703361);
const yard=[775159032,1492682340,803850776].map(bySeed);
const slope=[757226655,2131557592,847599870].map(bySeed);
const bend=[955494472,1338112126,706818167,1853680402].map(bySeed);
const north=[372021404,902372160,477114351].map(bySeed);
const group=[...blocks,...stepped,service,...yard,...slope,...bend,...north];

test('Balbino: only the surveyed plots, in 2026, with a small terrain tolerance',()=>{
  for (const h of group) {
    const moved={...h,floor:h.floor+.55}, shifted={...h,outline:h.outline!.slice(1).concat([h.outline![0]])};
    assert.notEqual(balbino576House(moved),moved);
    assert.equal(balbino576House(shifted),shifted);
    assert.equal(balbino576House({...h,floor:h.floor+3}).floor,h.floor+3);
    const plot=surveyedPlot(h,2026);
    assert.deepEqual(plot.lidar,balbino576House(h).lidar);
    assert.notDeepEqual(surveyedPlot(h,1960).lidar,plot.lidar);
    assert.deepEqual(plot.outline,h.outline);
  }
});

test('Rotunda do Lagar: two pitches and all nine stacks',()=>{
  for (const [i,h] of blocks.entries()) {
    const roof=balbino576House(h).lidar!.compound!;
    assert.equal(roof.slopes.length,2);
    assert.equal(roof.caps?.filter(c=>c.chimney).length,[2,3,2,2][i]);
  }
});

test('Rotunda do Lagar: opposite entrances and garages, four storeys of paired loggias',()=>{
  for(const [i,h] of blocks.entries()){
    const walls=openings(new MeshKit(),h,2026,ground);
    const face=walls.find(w=>w.k===[0,2,5,2][i])!.floors;
    const back=walls.find(w=>w.k===[2,0,1,0][i])!.floors;
    assert.equal(face.length,5);
    assert.equal(face[1].filter(o=>o.pane==='door').length,1);
    for(const row of face.slice(1)) assert.equal(row.filter(o=>o.pane==='bare').length,2);
    assert.equal(back[0].length,6);
    assert.equal(back[0].filter(o=>o.entryLeaf==='tilting').length,[5,2,6,6][i]);
    for(const row of back.slice(1)) assert.equal(row.length,6);
  }
});

test('Rotunda do Lagar: coloured wall over each entrance and white outer wings',()=>{
  for (const [i,h] of blocks.entries()) {
    const side=plan(h.outline!,[0,2,5,2][i]);
    const kit=new MeshKit(); buildHouse(kit,h,2026,0,ground);
    const mesh=kit.finish();
    const painted=(u:number,material:string)=>{
      const pos=mesh.get(material)?.getAttribute('position');
      if (!pos) return false;
      const [x,z]=side.at(u,-.5);
      const ray=new Ray(new Vector3(x,110,z),new Vector3(side.n[0],0,side.n[1]));
      const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3();
      for (let k=0;k<pos.count;k+=3) {
        if (ray.intersectTriangle(a.fromBufferAttribute(pos,k),b.fromBufferAttribute(pos,k+1),
          c.fromBufferAttribute(pos,k+2),false,hit) && Math.abs(hit.distanceTo(ray.origin)-.5)<.001) return true;
      }
      return false;
    };
    assert.ok(painted([7.65,9.84,10.05,9.82][i],['limeSmoke','blue','green','green'][i]),String(h.seed));
    assert.ok(painted(.34,'white') && painted(side.l-.34,'white'),String(h.seed));
    for (const g of mesh.values()) g.dispose();
  }
});

test('Santa Isabel: six service bays per block, a barred window at 1538 and ten workshop gates',()=>{
  for(const [i,h] of stepped.entries()){
    const walls=openings(new MeshKit(),h,2026,ground);
    const bays=walls.find(w=>w.k===[2,0,0][i])!.floors[0];
    assert.equal(bays.length,6);
    assert.equal(bays.filter(o=>o.entryLeaf==='tilting').length,i===0?5:6);
    if(!i) assert.equal(bays[1].grille,'bars');
    if(i===2) assert.deepEqual(bays.slice(3).map(g=>g.colour),['limeTan','door','terracotta']);
    assert.equal(balbino576House(h).lidar?.compound?.caps?.length,2);
  }
  const doors=openings(new MeshKit(),service,2026,ground).flatMap(w=>w.floors.flat());
  assert.equal(doors.length,10);
  assert.ok(doors.every(o=>o.entryLeaf==='tilting'));
  assert.equal(balbino576House(service).lidar?.compound?.slopes.length,1);
});

test('Santa Isabel: both garage plans keep the roof fixed and the ten bays on the collision line',()=>{
  const original:House={...service,outline:[[-1298.6,997.4],[-1308.2,968.7],...service.outline!.slice(2)]};
  const measured:House={...service,outline:[[-1299.3,997.7],[-1309.3,969.1],...service.outline!.slice(2)]};
  const mixed:House={...service,outline:[original.outline![0],...measured.outline!.slice(1)]};
  assert.equal(balbino576House(mixed),mixed);
  const roof=(h:House)=>{
    const plot=surveyedPlot(h,2026);
    assert.deepEqual(plot.outline,h.outline);
    const doors=openings(new MeshKit(),h,2026,ground)[0].floors.flat();
    assert.equal(doors.length,10);
    const length=plan(h.outline!).l;
    for (const [j,d] of doors.entries()) {
      assert.ok(Math.abs(d.u-(j-4.5)*length/10)<.001);
      assert.ok(Math.abs(h.floor+d.y0-102.86)<.001);
      assert.equal(d.recess,j===3?1.55:.24);
    }
    const [a,b,c]=plot.lidar!.compound!.slopes[0];
    return measured.outline!.map(([x,z])=>c+a*(x-h.outline![0][0])+b*(z-h.outline![0][1]));
  };
  const old=roof(original),now=roof(measured);
  assert.ok(now.every((y,i)=>Math.abs(y-old[i])<1e-8));
});

test('Santa Isabel: the common corner with 1538 keeps both roof planes and stacks of 1594 fixed',()=>{
  const h=stepped[1];
  const before:House={...h,outline:[[-1302.3,952],...h.outline!.slice(1)]};
  const after:House={...h,outline:[[-1302.3,951.9],...h.outline!.slice(1)]};
  const old=surveyedPlot(before,2026).lidar!.compound!,now=surveyedPlot(after,2026).lidar!.compound!;
  assert.equal(now.slopes.length,2);
  assert.equal(now.caps?.length,2);
  assert.deepEqual(now.caps,old.caps);
  for(const [i,[a,b,c]] of now.slopes.entries()){
    const [u,v,w]=old.slopes[i];
    for (const [x,z] of after.outline!) {
      const y=c+a*(x-after.outline![0][0])+b*(z-after.outline![0][1]);
      assert.ok(Math.abs(y-(w+u*(x-before.outline![0][0])+v*(z-before.outline![0][1])))<1e-8);
    }
  }
});

test('Santa Isabel: double utility entrance, tiled hip, garden roof break',()=>{
  const [shed,hall,garden]=yard.map(balbino576House);
  assert.equal(shed.lidar?.parts?.length,2);
  assert.equal(hall.lidar?.compound?.slopes.length,3);
  assert.ok(hall.lidar?.compound?.caps?.some(c=>c.chimney));
  assert.deepEqual(garden.lidar?.parts?.map(p=>p.finish),['gravel',undefined]);
  assert.equal(openings(new MeshKit(),yard[2],2026,ground).flatMap(w=>w.floors.flat()).length,4);
  const doors=yard.slice(0,2).map(h=>openings(new MeshKit(),h,2026,ground)
    .flatMap(w=>w.floors.flat()).filter(o=>o.pane==='door').length);
  assert.deepEqual(doors,[2,1]);
  const front=openings(new MeshKit(),yard[1],2026,ground)[0].floors[0];
  assert.deepEqual(front.map(o=>o.pane),['casement','door','casement']);
  assert.equal(front[2].grille,'bars');
  const hidden=bySeed(1200258680);
  assert.equal(balbino576House(hidden),hidden);
});

test('Balbino: solar collector, garden stack and garage below the entrance',()=>{
  const [hall,garden,villa]=slope.map(balbino576House);
  assert.equal(hall.floors,1);
  assert.equal(hall.lidar!.parts![0].panels![0].kind,'solar');
  assert.equal(garden.lidar!.compound!.caps![0].chimney,true);
  assert.deepEqual(villa.open,[7,5]);
  const [main,wing,porch]=villa.lidar!.parts!;
  assert.equal(main.finish,'slate');
  assert.equal(main.caps!.length,1);
  assert.equal(wing.finish,undefined);
  assert.equal(porch.finish,'white');
  assert.equal(porch.covers![0].finish,'tile');
  const [a,b,c]=wing.planes![0];
  for(const [x,z,height] of porch.covers![0].corners){
    assert.ok(Math.abs(height-(c+a*(x-wing.ring[0][0])+b*(z-wing.ring[0][1])))<1e-8);
  }
  const width=plan(slope[2].outline!,4).l,shorter=plan(wing.ring,1).l;
  const walls=openings(new MeshKit(),slope[2],2026,ground);
  assert.equal(walls.flatMap(w=>w.floors.flat()).length,19);
  const bays=walls.find(w=>w.k===1 && Math.abs(w.l-shorter)<1e-6)!.floors;
  assert.deepEqual(bays.map(row=>row.length),[3,3]);
  for(const row of bays) for(const [i,o] of row.entries()) assert.ok(Math.abs(o.u+shorter/2-(i+.5)*width/3)<1e-6);
  const hidden=bySeed(315656227);
  assert.equal(balbino576House(hidden),hidden);
});

test('Balbino bend: three lights, two blind walls and three adjoining roofs',()=>{
  const counts=bend.map(h=>openings(new MeshKit(),h,2026,ground).flatMap(w=>w.floors.flat()));
  assert.equal(counts[0].length,3);
  assert.equal(counts[1].length+counts[3].length,0);
  assert.equal(counts[2].filter(o=>o.pane==='door').length,3);
  assert.equal(counts[2].filter(o=>o.pane==='shutter' && o.colour==='doorGreen').length,2);
  assert.equal(balbino576House(bend[2]).lidar!.parts!.length,3);
});

test('Balbino: yard wall finishes can be queried before the measured roof is applied',()=>{
  for(const h of [...bend,...north]){
    const raw={...h,lidar:undefined};
    const wall=facadeMaterials(balbino576House(raw),2026).wall;
    for (const delta of [0,-.03,.03]) assert.equal(facadeMaterials({...raw,floor:raw.floor+delta},2026).wall,wall);
  }
});

test('Balbino north: two tiled sheds and the flat roof at the car park',()=>{
  const [shed,lower,hall]=north.map(balbino576House);
  for(const h of [shed,lower]){
    assert.equal(h.lidar!.compound!.finish,'tile');
    assert.equal(h.lidar!.compound!.slopes.length,1);
  }
  assert.equal(shed.lidar!.compound!.caps!.length,2);
  assert.equal(hall.lidar!.eaves,hall.lidar!.ridge);
  assert.equal(hall.lidar!.compound!.finish,'slate');
  const holes=openings(new MeshKit(),north[2],2026,ground).flatMap(w=>w.floors.flat());
  assert.equal(holes.length,12);
  assert.equal(holes.filter(o=>o.pane==='door').length,2);
});

test('Balbino 701: unequal glazing, corner canopy and the open strip of the pergola',()=>{
  const h=north[2],kit=new MeshKit(); buildHouse(kit,h,2026,0,ground);
  const mesh=kit.finish();
  const first=(k:number,u:number,y:number,d=.5,up=false)=>{
    const side=plan(h.outline!,k),[x,z]=side.at(u,-d);
    const ray=new Ray(new Vector3(x,y,z),up ? new Vector3(0,1,0) : new Vector3(side.n[0],0,side.n[1]));
    const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3();
    let nearest=2,found='';
    for (const [material,g] of mesh) {
      const pos=g.getAttribute('position');
      for (let i=0;i<pos.count;i+=3) {
        if(!ray.intersectTriangle(a.fromBufferAttribute(pos,i),b.fromBufferAttribute(pos,i+1),
          c.fromBufferAttribute(pos,i+2),false,hit)) continue;
        const distance=hit.distanceTo(ray.origin);
        if(distance<nearest) {nearest=distance;found=material;}
      }
    }
    return found;
  };
  for(const [k,post,pane] of [[0,3.16,3.92],[0,8.37,8.55],[0,14.55,12.99],[7,11.77,11.98]]){
    assert.equal(first(k,post,88.6),'iron');
    assert.equal(first(k,pane,88.6),'glass');
  }
  assert.equal(first(0,8.5,90,.5,true),'limeCrimson');
  assert.equal(first(0,14.5,90,.5,true),'yellow');
  assert.equal(first(1,1.3,90,.5,true),'yellow');
  assert.equal(first(1,10,90,.5,true),'');
  assert.equal(first(1,10,90,2,true),'limeGrey');
  for (const g of mesh.values()) g.dispose();
});

test('Balbino: four lower panels and two separate wickets at nº 59 follow both sloping pavements',()=>{
  const kit=new MeshKit(); buildHouse(kit,bend[2],2026,0,ground);
  const mesh=kit.finish();
  const first=(x:number,z:number,y:number,nx:number,nz:number)=>{
    const ray=new Ray(new Vector3(x+nx*.8,y,z+nz*.8),new Vector3(-nx,0,-nz));
    const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3();
    let nearest=1.1,found='';
    for (const [material,g] of mesh) {
      const p=g.getAttribute('position');
      for (let i=0;i<p.count;i+=3) {
        if(!ray.intersectTriangle(a.fromBufferAttribute(p,i),b.fromBufferAttribute(p,i+1),
          c.fromBufferAttribute(p,i+2),false,hit)) continue;
        const distance=hit.distanceTo(ray.origin);
        if(distance<nearest) {nearest=distance;found=material;}
      }
    }
    return found;
  };
  const l=Math.hypot(5.3,8),u=5.3/l,v=8/l;
  const lower=(q:number,y:number)=>first(-1318.8+q*u,866.7+q*v,y,-v,u);
  for(let i=0;i<4;i++) {
    const x=.4+i*.76;
    assert.equal(lower(x+.2,98.33),'ironGreen');
    assert.equal(lower(x+.2,98.83),'');
    assert.equal(lower(x+.38,98.83),'ironGreen');
  }
  assert.equal(lower(.8,97.57),'ironGreen');
  assert.equal(lower(3.96,97.57),'limeGrey');
  assert.equal(lower(3.96,98.33),'ironGreen');
  assert.equal(lower(4.95,98.33),'rubbleGrey');
  assert.equal(first(-1298.12,885.7,102.35,0,1),'ironGreen');
  assert.equal(first(-1298.12,885.7,103.34,0,1),'gold');
  for(const g of mesh.values())g.dispose();
});

test('Balbino: finite meshes on real terrain at all three distances',()=>{
  for(const h of group) for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();buildHouse(kit,h,2026,detail,ground);
    const mesh=kit.finish();
    assert.ok(mesh.size>0);
    for(const g of mesh.values()){
      assert.ok(g.getAttribute('position').array.every(Number.isFinite));
      g.dispose();
    }
  }
});
