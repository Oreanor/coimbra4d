import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { santaComba567House } from '../lib/town/santaComba567.ts';
import { buildHouse, openingWatch, surveyedPlot } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

const ground=drawnGround(await groundOf('public/today/dem/14',2600));
const houses:House[]=JSON.parse(gunzipSync(readFileSync(process.env.TOWN??'public/today/town.json.gz')).toString()).houses;
const seeds=[1014375901,1663741755,1598278100,1169548225,339023187,285820586,977649671,774064686,1669321136,
  1703578356,2123405364,274521300,732568495,
  726778456,1372940324,1725661073,1035322515,557910038,1522395071,960104897,727948643,89708542];
const group=seeds.map(seed=>houses.find(h=>h.seed===seed)!);

test('Santa Comba II: surveys apply only to their own 2026 plots',()=>{
  for(const [i,h] of group.entries()){
    assert.ok(h,String(seeds[i]));
    const moved={...h,floor:h.floor+.55}, shifted={...h,outline:h.outline!.slice(1).concat([h.outline![0]])};
    assert.notEqual(santaComba567House(moved),moved);
    assert.equal(santaComba567House(shifted),shifted);
    assert.deepEqual(surveyedPlot(h,2026).lidar,santaComba567House(h).lidar);
    assert.notDeepEqual(surveyedPlot(h,1960).lidar,santaComba567House(h).lidar);
  }
});

test('Santa Comba II: set back each front once, retain the rear and the surveyed roofs on both plans',()=>{
  for(const [i,old,front,n] of [
    [0,[[-1043,1226.7],[-1041.6,1222.6]],[[-1044.5,1225.6],[-1043.3,1222.1]],0],
    [1,[[-1032.4,1227.9],[-1033.3,1232]],[[-1031.8,1228.1],[-1032.9,1232.6]],4],
    [3,[[-1041,1223],[-1038.2,1214.7]],[[-1042.4,1222.4],[-1039.7,1214.2]],5],
    [6,[[-1038.4,1214.5],[-1036.2,1206.8]],[[-1039.7,1214.2],[-1037.6,1206.4]],2],
    [7,[[-1036,1206.9],[-1033.7,1199.1]],[[-1037.5,1206.4],[-1035.3,1198.7]],0],
    [12,[[-1033.7,1199.2],[-1031,1191]],[[-1035.3,1198.7],[-1032.5,1190.6]],0],
    [14,[[-1023.8,1169.1],[-1022,1162.8]],[[-1025.5,1168.6],[-1023.7,1162.3]],0],
    [16,[[-1022.5,1162.6],[-1020.2,1154.3]],[[-1023.7,1162.3],[-1021.4,1154]],0],
    [19,[[-1020.2,1154.4],[-1017.5,1146.2]],[[-1021.4,1154],[-1018.7,1145.8]],0],
  ] as const){
    const h=group[i],rear=h.outline!.slice(2);
    const a=surveyedPlot({...h,outline:[...old,...rear]},2026);
    const b=surveyedPlot({...h,outline:[...front,...rear]},2026);
    const mixed={...h,outline:[old[0],front[1],...rear]};
    assert.equal(santaComba567House(mixed),mixed);
    assert.deepEqual(a.outline,[...front,...rear]);
    assert.deepEqual(b.outline,a.outline);
    assert.deepEqual(a.lidar,b.lidar);
    assert.deepEqual(santaComba567House(h).outline,b.outline);
    assert.equal(a.lidar!.compound!.panels?.length??0,n);
    if(i===3) assert.ok(a.lidar!.compound!.caps!.some(c=>c.sunken && c.plane[2]===119.6));
  }
  const porch=santaComba567House(group[2]);
  assert.deepEqual(porch.outline,group[2].outline);
  assert.equal(porch.lidar!.compound!.panels!.length,3);
});

test('Santa Comba II: lean-to, roof windows and three solar banks',()=>{
  const roof=(index:number)=>santaComba567House(group[index]).lidar!.compound!;
  assert.equal(roof(4).slopes.length,1);
  for(const i of [5,6]) assert.equal(roof(i).panels!.filter(p=>p.kind==='skylight').length,2);
  assert.deepEqual(roof(8).panels!.filter(p=>p.kind==='solar').map(p=>p.count),[4,4,4,2,2,2,2,2,2]);
});

test('Santa Comba II: lower rear wing, intersecting hips and the blank return at Alecrim',()=>{
  const [rear,corner,alecrim]=group.slice(9,12).map(h=>santaComba567House(h).lidar!);
  assert.ok(rear.parts![0].eaves-rear.parts![1].ridge>3);
  assert.equal(corner.compound!.groups.length,2);
  assert.equal(corner.compound!.panels?.length,5);
  assert.equal(alecrim.parts!.length,2);
  // The unmeasured and measured neighbours leave different amounts of wall 5 free.
  for(const h of [group[11],{...group[11],open:[[5,.5,9.9]]} as House]) {
    const kit=new MeshKit(),entries:number[]=[];
    openingWatch.set(kit,(_f,_y,row)=>entries.push(...row.map(o=>o.half)));
    buildHouse(kit,h,2026,0,ground);
    assert.deepEqual(entries.sort((a,b)=>a-b),[.37,.38,.44,.53]);
  }
});

test('Santa Comba II: nº 21 and nº 23 share the entire return after the setback',()=>{
  const a=surveyedPlot(group[7],2026),b=surveyedPlot(group[12],2026);
  assert.deepEqual([a.outline![1],a.outline![2]],[b.outline![0],b.outline![3]]);
  assert.deepEqual(santaComba567House(b).outline,b.outline);
  assert.deepEqual(santaComba567House(b).lidar,b.lidar);
});

test('Santa Comba II: cottage junctions and the upper and lower doors of nº 40',()=>{
  const [a,b,c]=[14,16,19].map(i=>surveyedPlot(group[i],2026).outline!);
  assert.deepEqual(a[1],b[0]);
  assert.deepEqual([b[1],b[2]],[c[0],c[5]]);
  const [main,annex]=santaComba567House(group[18]).lidar!.parts!;
  assert.ok(main.ridge-annex.ridge>4);
  assert.equal(main.panels!.length,1);
  assert.equal(annex.caps!.length,1);
  for(const [index,width,level] of [[14,2.6,111.62],[18,3.62,111.31]]){
    const kit=new MeshKit(),entries:number[]=[];
    openingWatch.set(kit,(f,y,row)=>{
      for(const o of row) if(o.pane==='bare') {
        entries.push(o.half*2);
        assert.ok(Math.abs(y+o.y0-level)<.04);
        for(let i=0;i<=40;i++)for(const out of [0,.5,-(o.recess??0)]) {
          const p=f.at(o.u+o.half*(i/20-1),0,out);
          assert.ok(level>ground(p.x,p.z));
        }
      }
    });
    buildHouse(kit,group[index],2026,0,ground);
    assert.deepEqual(entries,[width]);
  }
});

test('Santa Comba II: finite meshes at every detail level',()=>{
  for(const h of group) for(const detail of [0,1,2] as const) {
    const kit=new MeshKit(); buildHouse(kit,h,2026,detail,ground);
    let top=-Infinity;
    for(const g of kit.finish().values()){
      const p=g.getAttribute('position');
      for(let i=0;i<p.count;i++){
        assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)),String(h.seed));
        top=Math.max(top,p.getY(i));
      }
    }
    const ridge=santaComba567House(h).lidar!.ridge;
    assert.ok(top>ridge-.4 && top<ridge+2.1,h.seed+' '+detail+' '+top);
  }
});

test('Santa Comba II: doors and garage jambs clear the slope at the wall and on the approach',()=>{
  for (const [index,count] of [[0,1],[1,2],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[8,1],[9,1],[10,1],[11,1],[12,1],
    [13,1],[14,0],[15,1],[16,1],[17,1],[18,1],[19,1],[20,1],[21,1]]) {
    const h=group[index],kit=new MeshKit();
    let seen=0;
    openingWatch.set(kit,(f,y,row)=>{
      if(index===3 && row.some(o=>o.pane==='door')) assert.equal(row.length,5);
      for(const o of row){
        if(o.pane!=='door') continue;
        for(let i=0;i<=40;i++) for(const out of [0,.5]){
          const q=f.at(o.u+o.half*(i/20-1),0,out);
          assert.ok(y+o.y0>ground(q.x,q.z)+.02,String(h.seed));
        }
        seen++;
      }
    });
    buildHouse(kit,h,2026,0,ground);
    assert.equal(seen,count,String(h.seed));
  }
});
