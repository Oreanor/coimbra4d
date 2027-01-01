import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House, Town } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';

function mesh(h: House, year: number, detail: 0 | 1 | 2 = 0) {
  const kit = new MeshKit();
  buildHouse(kit,h,year,detail);
  return kit.finish();
}

const shop: House = {at:[0,0],turn:180,w:14.56,d:3.6,seed:826238331,floor:10,foot:9,floors:2,kind:'taberna'};
test('later infill follows the width and level of each former shop on a slope', () => {
  // (on the decumanus, where a shop opens)
  const front = (year: number) => openings(new MeshKit(),{...shop,at:[-165,19]},year,(x)=>10.18+(x+165)*.023)[0].floors[0];
  const old = front(100), now = front(650);
  const patches = now.filter(o=>o.infill);
  assert.ok(patches.length>=2);
  for (const o of patches) {
    const bay = old.find(b=>b.u===o.u)!;
    assert.equal(bay.pane,'taberna');
    assert.ok(o.half<bay.half);
    assert.deepEqual(o.infill,{half:bay.half,y0:bay.y0,y1:bay.y1,seed:bay.seed});
  }
  for (const level of [0,1,2] as const) {
    assert.equal(mesh({...shop,at:[-165,19]},650,level).has('rubbleDark'),level<2);
    assert.equal(mesh({...shop,front:{ground:'d'}},650,level).has('rubbleDark'),false);
  }
});

test('early houses on the published plots have finite geometry, with distinct uses by period', () => {
  for (const [id,year] of [['aeminium',100],['y650',650],['qulumriya',1000]] as const) {
    const town: Town = JSON.parse(gunzipSync(readFileSync(new URL('../public/'+id+'/town.json.gz',import.meta.url))).toString());
    const courts = town.houses.filter(h=>h.kind==='court' || h.kind==='domus');
    let wet=0, planted=0, jars=0;
    for (const h of town.houses) {
      const parts = mesh(h,year);
      assert.ok(!parts.has('glass'));
      for (const [mat,g] of parts) {
        assert.ok(mat in PALETTE && Number.isFinite(g.boundingSphere?.radius),id+' / '+h.seed+' / '+mat);
        g.dispose();
      }
      if (!courts.includes(h)) continue;
      if (parts.has('water')) wet++;
      if (parts.has('leaf')) planted++;
      if (parts.has('clay') || parts.has('clayPale')) jars++;
    }
    if (year===100) assert.ok(wet>0 && planted>0 && planted<wet);
    if (year===650) assert.ok(wet>0 && wet<courts.length && !planted);
    if (year===1000) assert.ok(!wet && planted>0 && planted<courts.length && jars>0 && jars<courts.length);
    else assert.equal(jars,0);
  }
});

// Each wall of the plot, party walls and backs included, carries the foot of the house up to the same height.
test('the base of a Roman house goes round it at one level', () => {
  for (const [id,year,paints] of [['aeminium',100,['red','rubbleGrey','rough']],['y650',650,['rough','stoneOld']]] as const) {
    const town: Town = JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`,import.meta.url))).toString());
    for (const h of town.houses) {
      const faces: number[][] = [];
      for (const [name,g] of mesh(h,year)) if ((paints as readonly string[]).includes(name)) {
        const p = g.getAttribute('position');
        for (let i=0;i<p.count;i+=3) faces.push([0,1,2].flatMap(k=>[p.getX(i+k),p.getY(i+k),p.getZ(i+k)]));
      }
      const a = h.turn*Math.PI/180, ox = Math.sin(a), oz = -Math.cos(a);
      const ring = h.outline ?? [[-h.w/2,0],[h.w/2,0],[h.w/2,h.d],[-h.w/2,h.d]].map(([u,v])=>[h.at[0]+oz*u-ox*v,h.at[1]-ox*u-oz*v]);
      const crowns = ring.flatMap((p,i)=>{
        const q = ring[(i+1)%ring.length], dx = q[0]-p[0], dz = q[1]-p[1], l = Math.hypot(dx,dz);
        if (l<.8) return [];
        const tops = faces.filter(f=>[0,3,6].every(k=>{
          const x = f[k]-p[0], z = f[k+2]-p[1], out = (z*dx-x*dz)/l, along = (x*dx+z*dz)/l;
          return out>-.004 && out<.034 && along>-.05 && along<l+.05;
        })).map(f=>Math.max(f[1],f[4],f[7])-h.floor).filter(y=>y<1.3);
        return [Math.max(-9,...tops)];
      });
      assert.ok(Math.min(...crowns)>.3 && Math.max(...crowns)-Math.min(...crowns)<.01,`${year}, ${h.seed}: ${crowns.map(y=>y.toFixed(2))}`);
    }
  }
});

test('later houses have a base too, on every wall that no source describes', () => {
  // (the share of generated houses with a base: none before 1570 but the rough ones)
  for (const [id,year,share] of [['qulumriya',1000,.5],['kingdom',1185,.05],['y1570',1570,.08],['y1777',1777,.25],['y1873',1873,.3],['y1934',1934,.5],['today',2026,.4]] as const) {
    const town: Town = JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`,import.meta.url))).toString());
    const made = town.houses.filter(h=>!h.front && !h.streetWalls?.length && (year===2026 || (!h.lidar && !h.outline)))
      .map((h): House=>year===2026 ? {...h,seed:h.seed^1,outline:undefined,lidar:undefined,land:undefined,open:undefined} : h).filter((_,i,all)=>i%Math.ceil(all.length/250)===0);
    let based = 0;
    for (const h of made) {
      const a = h.turn*Math.PI/180, ox = Math.sin(a), oz = -Math.cos(a), sides = [0,0,0,0];
      for (const [,g] of mesh(h,year)) {
        const p = g.getAttribute('position');
        for (let i=0;i<p.count;i+=3) {
          const q = [0,1,2].map(k=>{ const x = p.getX(i+k)-h.at[0], z = p.getZ(i+k)-h.at[1]; return [x*oz-z*ox,-(x*ox+z*oz),p.getY(i+k)]; });
          if (Math.min(...q.map(v=>v[2]))>h.foot-.9 || Math.max(...q.map(v=>v[2]))>h.floor+1.9) continue;
          for (const [k,off] of [(v: number[])=>-v[1],(v: number[])=>v[0]-h.w/2,(v: number[])=>v[1]-h.d,(v: number[])=>-v[0]-h.w/2].entries())
            if (q.every(v=>Math.abs(off(v)-.03)<.004)) sides[k] = 1;
        }
      }
      if (!sides[0]) continue;
      based++; assert.deepEqual(sides,[1,1,1,1],`${year}, ${h.seed}`);
    }
    assert.ok(based>made.length*share,`${year}: ${based} of ${made.length} houses have a base`);
  }
});
