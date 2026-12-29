// Run from the repository root with node --experimental-strip-types.
// A low roof vertex is a reason to look at the building, not a measured storey.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../lib/town/houses.ts';
import { drawnGround, groundOf } from '../../../scripts/town/ground.mjs';
import { outlineSeed } from '../../../scripts/town/plots.mjs';
import { todayOutlines } from '../../../scripts/town/seen.mjs';
import { area } from '../../../scripts/town/outlines.mjs';

const dir = (process.env.PUB ?? 'public') + '/today';
const town = JSON.parse(gunzipSync(readFileSync(dir + '/town.json.gz')));
const ground = drawnGround(await groundOf(dir + '/dem/14'));
const plots = new Map(todayOutlines().map((p, no) => [outlineSeed(p.m), { no, sure: p.sure }]));
const rows = [];
for (const h of town.houses) {
  const kit = new MeshKit();
  buildHouse(kit, h, town.year, 2, ground);
  let min = Infinity;
  for (const [material, mesh] of kit.finish()) {
    if (!/^(tile|tileOld|tilePale|gravel|thatch)$/.test(material)) continue;
    const pos = mesh.getAttribute('position');
    for (let i = 0; i < pos.count; i++) min = Math.min(min, pos.getY(i) - ground(pos.getX(i), pos.getZ(i)));
  }
  rows.push({ ...plots.get(h.seed), seed: h.seed, floors: h.floors, min });
}
const holes = town.houses.flatMap(h => h.courts?.rings ?? []);
console.log({ houses: rows.length, unmatched: rows.filter(h => h.no === undefined).length,
  roofs: rows.filter(h => Number.isFinite(h.min)).length, holes: holes.length,
  openArea: Math.round(holes.reduce((s, r) => s + Math.abs(area(r)), 0)) });
for (const sure of [true, false]) {
  const group = rows.filter(h => h.sure === sure);
  console.log({ sure, houses: group.length, below: group.filter(h => h.min < 0).length,
    belowHalfMetre: group.filter(h => h.min < -0.5).length, belowTwoMetres: group.filter(h => h.min < -2).length });
}
console.table(rows.filter(h => h.min < -0.5).sort((a,b) => a.min - b.min).slice(0, 15)
  .map(h => ({ ...h, min: Math.round(h.min * 100) / 100 })));
