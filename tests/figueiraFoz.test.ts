import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {figueiraFoz} from '../scripts/town/figueiraFoz.mjs';
import {seenOutlines, todayOutlines} from '../scripts/town/seen.mjs';

const ids = [4820, 5783, 6513];
const original = seenOutlines();

test('Figueira da Foz keeps both party walls and the historical plans', () => {
  const saved = ids.map(n => structuredClone(original[n]));
  const now = todayOutlines(original, []);
  const walls = ids.map(n => {
    const o = now[n];
    assert.ok('edge' in o && typeof o.edge === 'number');
    assert.equal(o.front.from, 2026);
    assert.deepEqual(o.m, original[n].m);
    const r = o.front.profile.measured.outline;
    assert.deepEqual([...o.ring.slice(o.edge), ...o.ring.slice(0, o.edge)], r);
    return r;
  });
  assert.deepEqual(walls[0][1], walls[1][0]);
  assert.deepEqual(walls[1][1], walls[2][0]);
  assert.deepEqual(walls[0][2], walls[1][3]);
  assert.deepEqual(ids.map(n => original[n]), saved);
  assert.equal(now[5783].front.profile.measured.roof.panels.length, 3);
  assert.equal(now[4820].front.profile.measured.roof.caps.length, 2);
});

test('a later survey or replacement footprint blocks the coupled adjustment', () => {
  const rows = JSON.parse(readFileSync('sites/coimbra-timeline/data-in/figueira-foz-2026.json', 'utf8'));
  for (const change of [{front:{from:2026}}, {ring:[]}, {cleared:true}]) {
    const plots = Object.fromEntries(rows.map(({no, before}: {no:number, before:number[][]}) => [no, {ring:before}]));
    Object.assign(plots[5783], change);
    const saved = structuredClone(plots);
    figueiraFoz(plots);
    assert.deepEqual(plots, saved);
  }
});
