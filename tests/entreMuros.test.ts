import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Town, Wall } from '../lib/town/city.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { streetGrade } from '../lib/town/streetGrade.ts';
import { courseOf } from '../lib/town/paving.ts';

const boundary = (w:Wall) => /^(quinta-ribela-|mata-jesuitas-entre-muros)/.test(w.id);

for (const year of [1570,1660,1777,1873,1934]) {
  test('Entre-Muros '+year+' keeps the road and Celas fork clear', () => {
    const town:Town = JSON.parse(gunzipSync(readFileSync('public/y'+year+'/town.json.gz')).toString());
    const walls = town.walls.filter(boundary);
    if (year<1600 || year>=1889) return assert.equal(walls.length,0);
    assert.equal(walls.length,3);
    assert.ok(walls.every(w=>w.kind==='garden' && w.trust==='guess' && !w.teeth && !w.towers.length));
    const solids = new Solids({...town, walls, houses:[], monuments:[]});
    const roads = town.streets.filter(s=>['estrada-de-entre-muros-1600-alem','estrada-de-entre-muros','caminho-de-celas-baixo-alem'].includes(s.id));
    assert.equal(roads.length,2);
    const ground = (x:number,z:number) => 70 + .2*z - .12*x;
    for (const road of roads) {
      const curve = courseOf(road), grade = streetGrade(road,ground,road.width/2);
      for (let d=0; d<curve.length; d+=.4) {
        const p = curve.spot(d);
        for (const u of [-road.width/2,0,road.width/2]) {
          const x = p.x + p.nx*u, z = p.z + p.nz*u;
          if (x<115 || z>105) continue;
          assert.ok(!solids.blocked(toLngLat(x,z),ground(x,z)+1.65,()=>ground(x,z)),[road.id,x,z].join(' '));
          if (road.id.startsWith('estrada')) {
            const rise = grade(d,u)-ground(x,z);
            assert.ok(rise>-.001 && rise<.056);
          }
        }
      }
    }
  });
}

// The southern edge of the Mata meets the former garden of São Jerónimo.
// The 1845 outline turns west here, well before the corner at São Bento.
for(const year of [1660,1777,1873]) {
  test('the south end of Entre-Muros and the routes to São Bento stay open in '+year,()=>{
    const town:Town = JSON.parse(gunzipSync(readFileSync('public/y'+year+'/town.json.gz')).toString());
    const north=town.walls.find(w=>w.id==='mata-jesuitas-entre-muros')!;
    const turn=town.walls.find(w=>w.id===(year<1860?'mata-jeronimos':'mata-liceu'))!;
    assert.deepEqual(turn.line[0],north.line.at(-1));
    if(year<1840) assert.deepEqual(turn.line.at(-1),town.walls.find(w=>w.id==='castle-jeronimos-wall')!.line.at(-1));
    assert.ok(town.walls.filter(w=>w.id.startsWith('mata-')).every(w=>w.line.every(([x,z])=>x<360 && z<147)));
    const home=town.walls.find(w=>w.id==='quinta-santana-casa')!;
    const south=town.walls.find(w=>w.id==='quinta-santana-tomar')!;
    assert.deepEqual(home.line[0],town.walls.find(w=>w.id==='quinta-ribela-alto')!.line.at(-1));
    const walls=[north,turn,home,south];
    assert.ok(walls.every(w=>w.kind==='garden' && w.trust==='guess' && !w.teeth && !w.towers.length));
    const solids=new Solids({...town,walls,houses:[],monuments:[]});
    const roads=town.streets.filter(s=>/^(estrada-de-entre-muros(-1600-alem)?$|rua-de-sao-bento|bairro-sousa-pinto|escadas-do-liceu|quinta-entrada|estrada-de-santana)/.test(s.id));
    const main=roads.find(s=>s.id.startsWith('estrada-de-entre'))!;
    const entry=roads.find(s=>s.id.startsWith('quinta-entrada'))!;
    assert.equal(roads.length,year===1873?6:4);
    assert.deepEqual(main.line.at(-1),[456.3,257.6]);
    assert.ok(courseOf(main).nearest(entry.line[0]).away<.25);
    for(const p of [home.line.at(-1)!,south.line[0]]) {
      const gap=courseOf(entry).nearest(p).away;
      assert.ok(gap>=entry.width/2+.5 && gap<=4);
    }
    assert.ok(year<1736 ? entry.line.at(-1)![0]<400 : entry.line.at(-1)![0]>550);
    const ground=(x:number,z:number)=>70+.2*z-.12*x;
    for(const road of roads) {
      const curve=courseOf(road), grade=streetGrade(road,ground,road.width/2);
      for(let d=0; d<curve.length; d+=.35) {
        const p=curve.spot(d);
        if(road!==entry && p.z< -30) continue;
        for(const u of [-road.width/2,0,road.width/2]) {
          const x=p.x+p.nx*u, z=p.z+p.nz*u;
          assert.ok(!solids.blocked(toLngLat(x,z),ground(x,z)+1.65,()=>ground(x,z)),[road.id,x,z].join(' '));
          if(road===main || road===entry) {
            const rise=grade(d,u)-ground(x,z);
            assert.ok(rise>-.001 && rise<.056);
          }
        }
      }
    }
  });
}
