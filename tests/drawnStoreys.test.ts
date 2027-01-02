import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openingWatch, type Look } from '../lib/town/houses.ts';
import { almeida549, almeida549Seeds } from '../lib/town/almeida549.ts';
import { almeida566, almeida566Seeds } from '../lib/town/almeida566.ts';
import { almeida604, almeida604Seeds } from '../lib/town/almeida604.ts';
import { bandeira540, bandeira540Seeds } from '../lib/town/bandeira540.ts';
import { bandeira544, bandeira544Seeds } from '../lib/town/bandeira544.ts';
import { figueiraFoz538, figueiraFoz538Seeds } from '../lib/town/figueiraFoz538.ts';
import { azevedo601, azevedo601Seeds } from '../lib/town/azevedo601.ts';
import { herculano560, herculano560Seeds } from '../lib/town/herculano560.ts';
import { urbano574, urbano574House, urbano574Seeds } from '../lib/town/urbano574.ts';
import { henriques621, henriques621Seeds } from '../lib/town/henriques621.ts';
import { lane552, lane552House, lane552Seeds } from '../lib/town/milagreLane552.ts';
import { campos559, campos559House, campos559Seeds } from '../lib/town/camposContente559.ts';
import { lousa553, lousa553House, lousa553Seeds } from '../lib/town/lousa553.ts';
import { camilo651, camilo651House, camilo651Seeds } from '../lib/town/camilo651.ts';
import { marnoco662, marnoco662House, marnoco662Seeds } from '../lib/town/marnoco662.ts';
import { machado613, machado613House, machado613Seeds } from '../lib/town/machado613.ts';
import { afonso584House } from '../lib/town/afonso584.ts';
import { afonso584, afonsoFronts584Seeds } from '../lib/town/afonsoFronts584.ts';
import { nicolau569House } from '../lib/town/nicolau569.ts';
import { nicolau569, nicolauFronts569Seeds } from '../lib/town/nicolauFronts569.ts';
import { castilho606House } from '../lib/town/castilho606.ts';
import { castilho606, castilhoFronts606Seeds } from '../lib/town/castilhoFronts606.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
// The openings move with the storeys, the balconies, belts and tiles of the drawing stand at measured heights.
// Without `measuredStoreys` a storey under 2.45 m is pulled up and the two come apart by up to .6 m.
test('the storeys of a measured front are built where its drawing expects them', () => {
  for (const [look, seeds] of [[almeida549, almeida549Seeds], [almeida566, almeida566Seeds], [almeida604, almeida604Seeds], [bandeira540, bandeira540Seeds], [bandeira544, bandeira544Seeds], [figueiraFoz538, figueiraFoz538Seeds], [azevedo601, azevedo601Seeds], [herculano560, herculano560Seeds], [urbano574, urbano574Seeds], [henriques621, henriques621Seeds], [lane552, lane552Seeds], [campos559, campos559Seeds], [lousa553, lousa553Seeds], [machado613, machado613Seeds], [camilo651, camilo651Seeds], [marnoco662, marnoco662Seeds], [afonso584, afonsoFronts584Seeds], [nicolau569, nicolauFronts569Seeds], [castilho606, castilhoFronts606Seeds]] as const) for (const seed of seeds) {
    const found = town.find(q => q.seed === seed), h = found && urbano574House(castilho606House(nicolau569House(afonso584House(marnoco662House(camilo651House(machado613House(lousa553House(campos559House(lane552House(found)))))))))); if (!h?.outline) continue; // (the lane and the square also set their floors)
    const given = look(h, { floors: [], roof: {}, holes: () => [] } as unknown as Look).floors, [a, b] = h.outline, l = Math.hypot(b[0] - a[0], b[1] - a[1]), built: number[] = [], kit = new MeshKit();
    openingWatch.set(kit, (f, y) => {
      const p = f.at(0, 0, 0), q = f.at(1, 0, 0).sub(p);
      if (Math.abs(q.x * (b[0] - a[0]) + q.z * (b[1] - a[1])) / l > .99 && Math.abs((p.x - a[0]) * (b[1] - a[1]) - (p.z - a[1]) * (b[0] - a[0])) / l < .3) built.push(y - h.floor);
    });
    buildHouse(kit, h, 2026, 0); if (!built.length) continue;
    given.reduce((y, high) => { assert.ok(built.some(v => Math.abs(v - y) < .15), `${seed}: storey at ${y.toFixed(2)}, built ${built.map(v => v.toFixed(2)).join(' ')}`); return y + high; }, 0);
  }
});
