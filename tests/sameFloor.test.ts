import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { FLOOR_SLACK, ROUNDED, onFloor } from '../lib/town/sameFloor.ts';
import type { House } from '../lib/town/city.ts';
import { buildHouse, facadeMaterials, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Every bake fits the ground anew, and the floors of most houses come out some centimetres off. What is written of a house has to hold all the same (ticket 500).
const files = readdirSync(new URL('../lib/town/', import.meta.url)).filter((f) => f.endsWith('.ts')).map((f) => [f, readFileSync(new URL(`../lib/town/${f}`, import.meta.url), 'utf8')] as const);

test('no house is asked for by its floor to the centimetre', () => {
  assert.ok(onFloor({ floor: 20.03 }, 20) && onFloor({ floor: 19.97 }, 20) && !onFloor({ floor: 20 + FLOOR_SLACK + 0.01 }, 20) && !onFloor({ floor: 20 }, undefined));
  // The scripts that put the houses on the ground count as well: on 31.12.2026 one of them lost 82 photographed fronts over 2 cm.
  // Those of 1185 and 1500 undo and redo their own corrections and hold the value they wrote themselves.
  const own = new Set(['details1500.mjs', 'medievalWalls.mjs', 'review1500.mjs']), scripts = readdirSync(new URL('../scripts/town/', import.meta.url)).filter((f) => f.endsWith('.mjs') && !own.has(f))
    .map((f) => [f, readFileSync(new URL(`../scripts/town/${f}`, import.meta.url), 'utf8')] as const);
  const exact = [...files, ...scripts].flatMap(([f, text]) => text.split('\n').flatMap((line, i) => /\b(h|house)\.floor\s*(===|!==)\s*(-?\d|[A-Z][A-Z_0-9]+\b|floor\b|[a-z]\w*(\??\.?\[|\.floor|\.before))/.test(line) ? [`${f}:${i + 1}`] : []));
  assert.deepEqual(exact, [], 'use onFloor (lib/town/sameFloor.ts)');
});
test('a floor that moves by 3 cm changes neither the storeys nor the walls of a house that has a record of its own', () => {
  const known = new Set(files.flatMap(([, text]) => [...text.matchAll(/\b\d{6,10}\b/g)].map((m) => +m[0]))), lost: string[] = []; let asked = 0;
  for (const [id, year] of [['y1777', 1777], ['y1873', 1873], ['y1934', 1934], ['today', 2026]] as const) {
    const { houses } = JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as { houses: House[] };
    for (const h of houses) if (known.has(h.seed)) {
      // its materials, and on every side how high each storey begins and how many openings of what kind it has
      const says = (floor: number) => { const at = { ...h, floor }; return { walls: JSON.stringify(facadeMaterials(at, year)), sides: openings(new MeshKit(), at, year).map((s) => ({ levels: s.levels, holes: s.floors.map((row) => row.map((o) => o.pane).join()).join('/') })) }; };
      const now = says(h.floor), same = (to: number) => { const then = says(h.floor + to); return then.walls === now.walls && then.sides.length === now.sides.length && then.sides.every((s, i) => s.holes === now.sides[i].holes && s.levels.length === now.sides[i].levels.length && s.levels.every((y, k) => Math.abs(y - now.sides[i].levels[k]) < 0.05)); };
      asked++; if (!same(0.03) || !same(-0.03)) lost.push(`${id} ${h.seed}`);
    }
  }
  assert.ok(asked > 2000, `${asked}`);
  // (it was 169 when the floors were asked for to the centimetre. A few are left where a window stands just at the edge of the neighbour's roof, and a storey of 4.72 m that is one or two)
  assert.ok(lost.length < 15, `${lost.length}: ${lost.slice(0, 30).join(', ')} (one that is right as it stands goes into SETTLED, lib/town/sameFloor.ts, with the floor it has now)`);
});

test('no measured roof is dropped because a corner of the plot was rounded', () => {
  // On 31.12.2026 the first corner had to agree to the centimetre: six houses silently got the roof of the common rule instead of the measured one.
  // The attics that stand back from the street are measured on their own outline, metres off this one.
  const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as { houses: House[] };
  const measured = town.houses.filter((h) => h.outline && h.front?.profile?.measured?.outline.length === h.outline.length);
  assert.ok(measured.length > 800, `${measured.length} measured`);
  const lost = measured.flatMap((h) => { const [a, b] = [h.front!.profile!.measured!.outline[0], h.outline![0]], off = Math.hypot(a[0] - b[0], a[1] - b[1]); return off >= ROUNDED && off < 0.3 ? [`${h.seed}: ${off.toFixed(3)} m`] : []; });
  assert.deepEqual(lost, []);
  // and the roof that is drawn is that one: the slopes start at the first corner of the plot
  const near = measured.find((h) => { const [a, b] = [h.front!.profile!.measured!.outline[0], h.outline![0]], off = Math.hypot(a[0] - b[0], a[1] - b[1]); return off > 0.02 && off < ROUNDED && !h.lidar; });
  if (!near) return;
  const top = (h: House) => { const kit = new MeshKit(); buildHouse(kit, h, 2026, 0, () => h.floor); let y = -Infinity; for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); } return y; };
  const exact = { ...near, front: { ...near.front!, profile: { ...near.front!.profile!, measured: { ...near.front!.profile!.measured!, outline: near.outline! } } } } as House;
  assert.ok(Math.abs(top(near) - top(exact)) < 1e-6, `${near.seed}: ${top(near)} against ${top(exact)}`);
});
