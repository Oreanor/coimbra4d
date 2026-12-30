import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cityIn } from '../lib/town/city.ts';
import { groundOf } from '../scripts/town/ground.mjs';
import { joined } from '../scripts/town/ends.mjs';
import { setHouses } from '../scripts/town/plots.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { fitted } from '../scripts/town/widths.mjs';

test('São Marcos 8085 fits between the garden and the stair without blocking the path',async()=>{
  const city=Object.fromEntries(['streets','quarters','walls','monuments','sites'].map(name=>
    [name,JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)))]));
  const now=cityIn(city,2026),near=([x,z])=>Math.hypot(x+152,z+130);
  const local={...now,streets:joined(now.streets,2026).filter(s=>s.line.some(p=>near(p)<45)),
    quarters:now.quarters.filter(q=>q.outline.some(p=>near(p)<110))};
  const lots=todayOutlines().filter(o=>near(o.m)<34);
  const placed=setHouses(local,2026,await groundOf('public/today/dem/14',450),lots);
  const roof=placed.find(h=>h.seed===687345073);
  assert.equal(roof.front.profile.eaves,70.99);
  assert.equal(roof.front.roof,'flat');
  assert.ok(placed.some(h=>h.seed===1761514847));
  const street=fitted(local.streets,placed,2026).find(s=>s.id==='beco-de-sao-marcos');
  const widths=street.room.flatMap((x,i,r)=>i%3===0 && x>=24 && x<=31?[r[i+2]-r[i+1]]:[]);
  assert.ok(widths.length && Math.min(...widths)>=2);
});
