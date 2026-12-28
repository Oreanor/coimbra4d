import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Town, Wall } from '../lib/town/city.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { MeshKit, groundFrom } from '../lib/town/build.ts';
import { towerPoint } from '../lib/town/monuments/cruzTowerPlan.ts';
import { santaCruzTower } from '../lib/town/monuments/cruzTower.ts';
import { Solids } from '../lib/town/solids.ts';
import { plotsOf } from '../lib/town/plots.ts';
import { stairProfile, streetFloor } from '../lib/town/streetGrade.ts';
import { courseOf } from '../lib/town/paving.ts';

const scene = (year: number): Town => JSON.parse(gunzipSync(readFileSync('public/y'+year+'/town.json.gz')).toString());
const early = scene(1500), rebuilt = scene(1570);
const garden = (w: Wall) => w.kind === 'garden' && w.site === 'santa-cruz' && w.from === 1451;

test('The medieval enclosure turns into the service yard and is gone at Manga', () => {
  const expected: Wall[] = JSON.parse(readFileSync('data/walls.json','utf8')).filter(garden);
  const ids = (walls: Wall[]) => walls.map(w => w.id).sort();
  assert.deepEqual(ids(expected), ['cerca-figueirinhas','horta-da-ribela-primeira','horta-velha-santa-cruz','portao-da-horta-velha']);
  for (const w of expected) assert.deepEqual(early.walls.find(v => v.id === w.id),w);
  assert.deepEqual(ids(early.walls.filter(garden)),ids(expected));
  assert.ok(expected.every(w => !w.teeth && !w.towers.length && w.trust === 'guess'));
  assert.ok(!rebuilt.walls.some(garden));
  const service = expected.find(w => w.id === 'portao-da-horta-velha')!;
  const solids = new Solids(early);
  assert.equal(solids.blocked(toLngLat(...service.gates[0].at),24,()=>22.4),false);
  assert.equal(solids.blocked(toLngLat(-197,-270.04),24,()=>22.4),true);
});

test('The open west recess belongs to the seventeenth-century infill only', () => {
  for (const t of [early, rebuilt, scene(1660)]) {
    const solids = new Solids(t);
    const blocked = (u: number,v: number) => solids.blocked(toLngLat(...towerPoint(u,v)),31,()=>29.35);
    assert.equal(blocked(1,11),t.year>=1640);
    for (const [u,v] of [[6,13],[15,18],[1,16],[8,6]]) assert.ok(blocked(u,v));
    const m=t.monuments.find(m=>m.kind==='santaCruzTower' && m.look?.body==='castle')!;
    const kit = new MeshKit();
    santaCruzTower(kit,m,groundFrom(m.at,m.turn,m.floor!,()=>22.6),0,t.year);
    const facets=kit.finish();
    assert.equal(facets.has('tileOld'),t.year===1500);
    assert.ok(!facets.has('brick'));
    assert.ok(facets.has('wallDressed') && facets.has('wallRough'));
    const steps=facets.get('wallQuoin')!.getAttribute('position');
    let low=Infinity;
    for(let i=0;i<steps.count;i++) low=Math.min(low, steps.getY(i));
    assert.ok(Math.abs(low+2.4)<.22, 'bottom tread at exterior grade');
    for (const mesh of facets.values()) mesh.dispose();
  }
});

test('Both approaches meet the openings, with a footpath before widening', () => {
  for (const t of [early,rebuilt]) {
    const way = (id: string) => t.streets.find(s=>s.id===id)!;
    const track = way('carreirinho-das-figueirinhas');
    assert.equal(!!track,t.year===1500);
    if (track) {
      assert.ok(track.width<1.3);
      assert.deepEqual(track.line[0],way('rua-martins-de-carvalho-1400').line.at(-1));
    }
    const west=way('rua-da-porta-nova');
    assert.deepEqual(west.line.at(-1),way('escadas-das-figueirinhas').line.at(-1));
    const solids = new Solids(t);
    for(const s of [west,way('acesso-porta-nova')]) {
      const id=s===west ? 'porta-dos-cruzios' : t.year===1500 ? 'porta-nova' : 'porta-nova-gap';
      const gate=t.walls.flatMap(w=>w.gates).find(g=>g.id===id)!;
      const path=courseOf(s), n=path.nearest(gate.at);
      assert.ok(n.away<.18);
      for(let d=-3;d<=3;d+=.1) {
        const {x,z}=path.spot(n.s+d);
        assert.equal(solids.blocked(toLngLat(x,z),1.65,()=>0),false,id);
      }
    }
  }
});

test('Figueirinhas has level returns, a consistent climb and walkable treads', () => {
  const way=early.streets.find(w=>w.id==='escadas-das-figueirinhas')!;
  assert.equal(way.trust,'guess');
  const g=(x:number,z:number)=>34.4+(z+200)*.79+(x+179)*.12;
  const town={...early,walls:[],streets:[way],houses:[],monuments:[]};
  const floor=streetFloor(town,g,plotsOf(town));
  const {path,runs}=stairProfile(way,g,0,[way]);
  assert.ok(runs.filter(r=>r.b-r.a>=1.6).length>=2);
  for(const [i,r] of runs.entries()){
    if(i)assert.ok(Math.abs(r.y-runs[i-1].y-.17)<.001 && r.a===runs[i-1].b);
    const p=path.spot((r.a+r.b)*.5);
    assert.equal(floor(p.x,p.z),r.y);
  }
});
