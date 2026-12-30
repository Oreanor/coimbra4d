import test from 'node:test';
import assert from 'node:assert/strict';
import {readOutlines} from '../scripts/town/outlines.mjs';
import {manutencaoRoofs} from '../scripts/town/manutencao.mjs';
import {outlineSeed,setHouses} from '../scripts/town/plots.mjs';
import {fitted} from '../scripts/town/widths.mjs';
import {waysOf,onRoads} from '../scripts/town/wayChecks.mjs';

test('the approach to Manutenção Militar keeps both ends of the north row',()=>{
  const street={id:'rua-da-manutencao-militar',kind:'street',from:1900,width:19,
    line:[[18.8,-355.9],[58.5,-346.8],[103.2,-330.4],[111.4,-319],[120.5,-283],[124.6,-278.9]]};
  const quarters=[{kind:'town',outline:[[0,-400],[140,-400],[140,-270],[0,-270]],plot:[8,14],floors:[3,5],built:0}];
  const town={quarters,streets:[street],monuments:[],walls:[]};
  const plots=readOutlines().slice();
  manutencaoRoofs(plots);
  const sample=[1571,2816,3296,3527,3959,4288,4572,5610,6586,7570].map(id=>plots[id]);
  const houses=setHouses(town,2026,()=>50,sample);
  for (const id of [5610,7570]) {
    const house=houses.find(h=>h.seed===outlineSeed(plots[id].m));
    assert.ok(house,String(id));
    assert.deepEqual(house.outline,house.front.profile.measured.outline);
  }
  const [road]=fitted([street],houses,2026);
  assert.deepEqual(onRoads(houses,waysOf([road],2026),.1),[]);
  assert.deepEqual([road.line[0],road.line.at(-1)],[street.line[0],street.line.at(-1)]);
});
