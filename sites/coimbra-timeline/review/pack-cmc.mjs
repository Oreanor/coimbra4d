// Copy approved proposals only. This is a local QA step, not a way to
// enable unreviewed features automatically after a change of source data.
import { readFileSync as read, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const cache='node_modules/.cache/coimbra-lidar/';
const source=JSON.parse(gunzipSync(read(cache+'cmc/proposals.json.gz')));
const town=JSON.parse(gunzipSync(read(process.argv[2]??cache+'before-cmc.json.gz')));
const houses=new Map(town.houses.map(h=>[h.seed,h]));
const decisions=JSON.parse(read(new URL('./cmc-reviewed.json',import.meta.url)));
const proposals=new Map(source.roofs.map(r=>[r[0],r])), roofs=[];
const checks=new Map(JSON.parse(gunzipSync(read(cache+'cmc/checks.json.gz'))).map(([id,,notes,rings])=>[id,{notes,rings}]));
const picked=new Map();
const initial=[];
for(const [id,kind,index,x,z,finish] of decisions){
  const h=houses.get(id);
  assert.ok(h?.lidar && !h.front && !h.courts && !h.lidar.parts,String(id));
  // A new run can reorder proposals. Require a matching position as well.
  const same=([a,b])=>assert.ok(Math.hypot(a-x,b-z)<.08,'Review position '+id);
  if(kind==='plain') {
    // At 10 cm the object is part of a larger continuous structure.
    // Keep the LiDAR volume but withdraw the inference of glazing.
    const compound=structuredClone(h.lidar.compound);
    assert.ok(compound.caps[index].dormer);
    same(compound.caps[index].ring[0]);
    delete compound.caps[index].dormer;
    roofs.push([id,h.outline,h.lidar,{compound}]);
    continue;
  }
  const row=proposals.get(id);
  assert.ok(row,'Revisit '+id);
  const [seed,ring,old,patch]=row;
  assert.deepEqual(h.outline,ring);
  assert.deepEqual(h.lidar,old);
  if(kind==='terrace'){
    assert.equal(patch.parapets.length,1);
    same(ring[patch.parapets[0][0]]);
    roofs.push(row);
    continue;
  }
  const n=old.compound?.caps?.length??0;
  let pair=picked.get(id);
  if(!pair){
    const base={...patch.compound,caps:patch.compound.caps.slice(0,n)};
    pair=[base,structuredClone(base)];
    picked.set(id,pair);
    roofs.push([seed,ring,old,{compound:pair[0]}]);
    initial.push([seed,pair[1]]);
  }
  const cap=structuredClone(patch.compound.caps[n+index]);
  same(cap.ring[0]);
  const {notes,rings}=checks.get(id);
  if(kind==='cap'){
    delete cap.chimney;
    delete cap.dormer;
  } else if (kind==='dormer' && cap.chimney) {
    // The second member of a repeated row of tiled dormers has
    // a nearly level top, which is also a feature of a chimney.
    assert.ok(pair[0].caps.some(c=>c.dormer) && notes[index][1][0]>=4);
    delete cap.chimney;
    cap.dormer=true;
  } else {
    assert.ok(cap[kind],String(id));
  }
  if(kind==='dormer' && finish==='tile')cap.tiled=true;
  assert.ok(rings[index],'Laser return inside '+id);
  assert.ok(!pair[1].caps.some(c=>JSON.stringify(c.ring)===JSON.stringify(cap.ring)));
  pair[1].caps.push(cap);
  pair[0].caps.push({...cap,ring:rings[index]});
}
assert.equal(roofs.length,new Set(roofs.map(r=>r[0])).size);
writeFileSync(cache+'cmc/initial.json.gz',gzipSync(JSON.stringify(initial)));
writeFileSync('data/roof-cmc.json.gz',gzipSync(JSON.stringify({...source,roofs}),{level:9}));
console.log(roofs.length,'reviewed roofs');
