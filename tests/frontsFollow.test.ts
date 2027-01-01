import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { openings } from '../lib/town/houses.ts';
import { constantino535Seeds } from '../lib/town/constantino535.ts';
import { nova551Seeds } from '../lib/town/novaAlmeida551.ts';
import { venancio545Seeds } from '../lib/town/venancio545.ts';
import { lane552Seeds } from '../lib/town/milagreLane552.ts';
import { campos559Seeds } from '../lib/town/camposContente559.ts';
import { lousa553Seeds } from '../lib/town/lousa553.ts';
import { machado613Seeds } from '../lib/town/machado613.ts';
import { camilo651Seeds } from '../lib/town/camilo651.ts';
import { marnoco662Seeds } from '../lib/town/marnoco662.ts';
import { checkOpeningJoins } from '../sites/coimbra-timeline/review/check-opening-joins.mjs';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const seeds = [...new Set([...constantino535Seeds, ...nova551Seeds, ...venancio545Seeds, ...lane552Seeds, ...campos559Seeds, ...lousa553Seeds, ...machado613Seeds, ...camilo651Seeds, ...marnoco662Seeds])];

// The storeys are stretched to the eaves of the laser and the windows go down on a wall with lower eaves: what is drawn on the wall has to go with them (tickets 535, 545, 551).
// On 01.01.2027 the white bands of nº 121 lay over half of its top windows and the balconies of nº 2331 and 2432 hung up to 0.9 m off their doors.
test('no band, foot or balcony of these fronts lies over an opening of its own house', () => {
  // A post of stone stands in the middle of a pair of lights and hides a fifth of it. The door of nº 121 is one of the common rule in the foot under the yard.
  const found = (checkOpeningJoins(houses, seeds) as { seed: number; covered?: { pane: string; share: number; y: number; by: string[] }[] }[])
    .flatMap(r => (r.covered ?? []).filter(c => c.share > .21 && !(r.seed === 828133057 && c.y < 109)).map(c => `${r.seed} ${c.pane} at ${c.y}: ${c.share} ${c.by}`));
  assert.deepEqual(found, []);
});

// Only a casement or a sash draws the panes of `grid`: a plain light leaves it out without a word, and four lights become two (review of ticket 535).
test('a window written with panes is of a kind that draws them', () => {
  const lost = seeds.flatMap(seed => { const h = houses.find(x => x.seed === seed)!;
    return openings(new MeshKit(), h, 2026).flatMap(side => side.floors.flatMap(row => row.filter(o => o.grid && o.pane !== 'casement' && o.pane !== 'sash' && !(o.pane === 'door' && o.glazed)).map(o => `${seed} side ${side.k}: ${o.pane} ${o.grid}`))); });
  assert.deepEqual([...new Set(lost)], []);
});
