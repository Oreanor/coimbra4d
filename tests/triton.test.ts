import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Matrix4, Triangle, Vector3 } from 'three';
import { MeshKit, frameOf, type Detail } from '../lib/town/build.ts';
import { stands, type Monument } from '../lib/town/city.ts';
import { collectFlows, jetPoint, type Flow } from '../lib/town/flow.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { YEARS } from '../lib/town/years.ts';

const monuments:Monument[]=JSON.parse(readFileSync(new URL('../data/monuments.json',import.meta.url),'utf8'));
const stair=monuments.find(m=>m.id==='sereia-stair')!;
const wall=-27*Math.SQRT2-4.6;
function draw(year:number,detail:Detail,grade=0) {
  const kit=new MeshKit(), flows:Flow[]=[];
  collectFlows(kit,flows,new Matrix4());
  MONUMENTS[stair.kind](kit,stair,()=>grade,detail,year);
  return {parts:kit.finish(),flows};
}

test('the Fonte da Nogueira is at the head of the final stair in all garden scenes',()=>{
  assert.deepEqual(YEARS.filter(t=>stands(stair,t.year)).map(t=>t.year),[1777,1873,1934,2026]);
  const centre=new Vector3(0,0,wall+4.6).applyMatrix4(frameOf(stair.at,stair.turn,0));
  assert.ok(Math.hypot(centre.x-724,centre.z-34)<.01);
  for(const grade of [-1.25,4.7]) {
    const {parts,flows}=draw(1934,0,grade);
    const y=grade+.05;
    const spouts=flows.filter(t=>t.from[2]<wall+2);
    assert.equal(spouts.length,1);
    const {from,to,spread,lift}=spouts[0];
    const a=new Vector3(...from), b=new Vector3(...to);
    const near=(key:string,p:Vector3)=>{
      const pos=parts.get(key)!.getAttribute('position');
      let d=Infinity;
      for(let i=0;i<pos.count;i++) d=Math.min(d,p.distanceTo(new Vector3().fromBufferAttribute(pos,i)));
      return d;
    };
    assert.ok(near('dark',a)<.001,'spring comes from the palate');
    assert.ok(near('stoneDark',a)<.095,'mouth around the spring');
    assert.ok(Math.abs(b.y-y-.43)<.001);
    assert.ok(b.z+spread<wall+1.40 && b.z>wall+1,'ripples inside shell');
    assert.ok(near('water',new Vector3(0,b.y,wall+.70))<.001);
    assert.ok(jetPoint(a,b,lift,.42).z>wall+1.02,'jet clears the lower lip');
    assert.equal(flows.length,13);
  }
});

test('the forehead rises above the muzzle and the two tail crests overlap at different heights',()=>{
  const {parts}=draw(1934,0);
  // Sample the outline in separate depth bands. Exclude the two thin
  // ornaments above the crests and the small fin behind the dolphin.
  function top(material:string,left:number,right:number,back:number,front:number) {
    const pos=parts.get(material)!.getAttribute('position');
    let height=-Infinity;
    for(let i=0;i<pos.count;i++) {
      const x=pos.getX(i), y=pos.getY(i)-.05, z=pos.getZ(i)-wall;
      if(x>left&&x<right&&z>back&&z<front&&y<1.2) height=Math.max(height,y);
    }
    assert.ok(height>.9,'missing part of the silhouette');
    return height;
  }
  const brow=top('stoneDark',-.29,-.16,.76,1.08);
  const bridge=top('stoneDark',-.08,-.06,.76,1.08);
  const nose=top('stoneDark',.01,.07,.94,1.11);
  assert.ok(brow>bridge+.05 && nose>bridge+.03,'the snout dips between forehead and nose');
  const rear=top('stone',.33,.42,.36,.55);
  const near=top('stone',.48,.59,.59,.75);
  assert.ok(rear>near+.07 && near>1,'the crest by the arm rises behind the lower curl');
});

test('one hand grips each jaw and the stream passes between them',()=>{
  const {parts,flows}=draw(1934,0);
  const jet=flows.find(f=>f.from[2]<wall+2)!;
  const a=new Vector3(...jet.from),b=new Vector3(...jet.to);
  const points=(key:string)=>{
    const pos=parts.get(key)!.getAttribute('position');
    const vertices=[];
    for(let i=0;i<pos.count;i++) vertices.push(new Vector3().fromBufferAttribute(pos,i));
    return vertices;
  };
  const jaws=points('stoneDark'), hands=points('stone');
  // Only the two jaws and the fingers project into this slice in front
  // of the throat. The recess must stay open in a head-on view.
  const atMouth=(p:Vector3)=>p.z>wall+1.055 && Math.abs(p.x)<.18 && p.y>.67 && p.y<1.17;
  for(const onSide of [(p:Vector3)=>p.y>a.y,(p:Vector3)=>p.y<a.y]){
    const jaw=jaws.filter(p=>atMouth(p)&&onSide(p));
    const fingers=hands.filter(p=>atMouth(p)&&onSide(p));
    assert.ok(jaw.some(p=>fingers.some(q=>p.distanceToSquared(q)<.012**2)));
  }
  assert.ok(!jaws.some(p=>atMouth(p)&&Math.hypot(p.x-a.x,p.y-a.y)<jet.width),
    'front of the mouth leaves one stream width clear around the centre');
  const tri=new Triangle(),nearest=new Vector3();
  const path=Array.from({length:25},(_,j)=>jetPoint(a,b,jet.lift,j/24));
  for(const mesh of [jaws,hands]){
    for(let i=0;i<mesh.length;i+=3){
      tri.set(mesh[i],mesh[i+1],mesh[i+2]);
      if(Math.max(tri.a.z,tri.b.z,tri.c.z)<a.z-jet.width)continue;
      for(const p of path){
        tri.closestPointToPoint(p,nearest);
        assert.ok(p.distanceTo(nearest)>jet.width/2,'water intersects the stone');
      }
    }
  }
});

test('the losses photographed separately in 2007–2015 leave the hands, dolphin and stream in place',()=>{
  const past=draw(1934,0), middle=draw(2009,0), now=draw(2026,0);
  assert.deepEqual(now.flows,past.flows);
  const count=(view:ReturnType<typeof draw>,name:string)=>view.parts.get(name)!.getAttribute('position').count;
  assert.equal(count(middle,'stone'),count(now,'stone'));
  assert.equal(count(middle,'marble'),count(past,'marble'));
  assert.ok(count(past,'stone')>count(now,'stone')+12000);
  assert.ok(count(past,'marble')>count(now,'marble')+8000);
  assert.equal(count(past,'stoneOld'),count(now,'stoneOld'));
  assert.equal(count(past,'stoneDark'),count(now,'stoneDark'));
  assert.equal(count(past,'stone'),count(draw(1777,0),'stone'));
});

test('the upper fountain remains visible at distance with valid normals and no distant jets',()=>{
  let last=Infinity;
  for(const detail of [0,1,2] as const) {
    const {parts,flows}=draw(1873,detail);
    if(detail)assert.deepEqual(flows,[]);
    let count=0,top=0;
    for(const [key,geom] of parts) {
      assert.ok(key in PALETTE,key);
      const points=geom.getAttribute('position'),normals=geom.getAttribute('normal'),v=new Vector3();
      count+=points.count/3;
      for(let i=0;i<points.count;i++) {
        assert.ok(Number.isFinite(points.getX(i)+points.getZ(i)+points.getY(i)));
        assert.ok(Math.abs(v.fromBufferAttribute(normals,i).length()-1)<.001);
        if(points.getZ(i)<wall+2)top=Math.max(top,points.getY(i));
      }
    }
    assert.ok(top>6.25 && top<6.45);
    assert.ok(count<last);
    last=count;
  }
});
