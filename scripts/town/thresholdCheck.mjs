import './turn.mjs';
// node --experimental-strip-types scripts/town/thresholdCheck.mjs 3178 house-867577886 [--json] [--all]
// TOWN = path to a 2026 town.json.gz. DEM = folder with zoom-14 relief tiles.
// --all includes windows. --json emits one record per house, in metres.
// Measure only openings reported by the wall renderer. A negative distance is a
// prompt for inspection: no terrain cuts, steps, ramps or hand-built gates here.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

const args = process.argv.slice(2), json = args.includes('--json'), all = args.includes('--all');
const ids = args.filter(a => a !== '--json' && a !== '--all');
if (!ids.length || ids.some(id => !/^(?:house-)?\d+$/.test(id)))
  throw new Error('Supply house numbers or house-<seed> IDs, optionally --all and --json');
const { todayOutlines } = await import('./seen.mjs');
const { outlineSeed } = await import('./outlineSeed.mjs');
const { drawnGround, groundOf, PUBLIC } = await import('./ground.mjs');
const { MeshKit } = await import('../../src/world3d/landmarks/meshKit.ts');
const { buildHouse, openingWatch } = await import('../../lib/town/houses.ts');
const file = process.env.TOWN ?? PUBLIC + '/today/town.json.gz';
const dem = process.env.DEM ?? PUBLIC + '/today/dem/14';
const bytes = readFileSync(file), sha256 = createHash('sha256').update(bytes).digest('hex');
const { year, houses } = JSON.parse(gunzipSync(bytes));
if (year !== 2026) throw new Error('Expected 2026, got ' + year);
// The original map omits plots added by the surveys, e.g. 13885–13888.
const outlines = ids.every(a => a.startsWith('house-')) ? [] : todayOutlines(), selected = new Map();
for (const id of ids) {
  const seed = id.startsWith('house-') ? Number(id.slice(6)) : outlines[id] && outlineSeed(outlines[id].m);
  const matches = houses.filter(h => h.seed === seed);
  if (!Number.isSafeInteger(seed) || matches.length !== 1)
    throw new Error(`${id} → ${seed}: expected one house, found ${matches.length} in ${file}`);
  selected.set(seed, { id, h: matches[0] });
}
const ground = drawnGround(await groundOf(dem));

// Keep explicit entrances even on raised or split levels. An unmarked opening
// reaching its floor may also be a niche or shop window. Some measured fronts
// raise the bottom of their non-door bays to .31 m (antero617.fronted).
function kind(o) {
  if (o.entryLeaf || o.ventedGate) return 'gate';
  if (o.through || o.walk || (o.pane === 'dark' && o.recess)) return 'portal';
  if (o.pane === 'door' || o.pane === 'halfdoor' || o.pane === 'taberna' ||
      o.raisedEntry || o.surveyedEntry || o.pedestrian || o.shopfront) return 'entry';
  if (!o.lowSill && !o.balcony && !o.rail && o.y1 + (o.rise ?? 0) - o.y0 >= 1.5 &&
      (o.y0 <= .31 || o.recess) && ['dark','plain','loggia','shop','stall','shutter','bare','inner'].includes(o.pane))
    return 'possible';
}

function profile(f, o, sill, out) {
  const n = Math.max(1, Math.ceil(o.half / .1));
  if (!Number.isFinite(sill) || !(o.half > 0) || !Number.isSafeInteger(n))
    throw new Error('Invalid opening ' + JSON.stringify(o));
  let min, max, center, below = 0;
  for (let i = -n; i <= n; i++) {
    const offset = o.half * (i / n);
    const { x, z } = f.at(o.u + offset, sill, out);
    const delta = sill - ground(x, z);
    if (!Number.isFinite(delta)) throw new Error(`Invalid ground or opening at ${x} ${z}`);
    const p = { delta, x, z, offset };
    if (!min || delta < min.delta) min = p;
    if (!max || delta > max.delta) max = p;
    if (!i) center = p;
    if (delta < 0) below++;
  }
  return { out, min, center, max, below, count: 2 * n + 1 };
}
const fixed = v => v.toFixed(3);
function describe(p) {
  const flag = p.below ? (p.below === p.count ? 'вся ширина' : p.center.delta >= 0 ? 'центр выше или вровень' : 'часть ширины') : '';
  return `${fixed(p.out)} м  min/центр/max ${[p.min, p.center, p.max].map(q => fixed(q.delta)).join(' / ')}  min(x,z) ${fixed(p.min.x)} ${fixed(p.min.z)}  ниже ${p.below}/${p.count} ${flag}`.trim();
}

console.error(`2026 · ${file} · ${sha256.slice(0,12)} · DEM ${dem}\nПорог минус drawnGround, м. Минус требует осмотра. Только проёмы openingWatch. Ручные створки, ступени и вырезы грунта проверяй отдельно.`);
for (const { id, h } of selected.values()) {
  const kit = new MeshKit(), openings = [];
  let watched = 0;
  openingWatch.set(kit, (f, y, holes) => {
    for (const o of holes) {
      watched++;
      const type = kind(o);
      if (!type && !all) continue;
      const sill = y + o.y0;
      const wall = profile(f, o, sill, 0), approach = profile(f, o, sill, .5);
      openings.push({ index: watched, type: type ?? 'other', pane: o.pane, width: 2 * o.half, sill,
        height: o.y1 + (o.rise ?? 0) - o.y0, y0: o.y0, recess: o.recess,
        wall, approach, inspect: wall.below > 0 || approach.below > 0 });
    }
  });
  buildHouse(kit, h, 2026, 0, ground);
  const inspect = openings.filter(o => o.inspect).map(o => o.index);
  if (json) console.log(JSON.stringify({ id, seed: h.seed, year, file, sha256, dem, watched, inspect, openings }));
  else {
    const label = id.startsWith('house-') ? id : `№${id} · house-${h.seed}`;
    console.log(`${label} · проёмов ${watched}, замерено ${openings.length}, проверить ${inspect.join(', ') || '—'}`);
    for (const o of openings) console.log(` ${o.inspect ? '?' : ' '} ${o.index} ${o.type}/${o.pane}  ширина ${fixed(o.width)}  порог ${fixed(o.sill)}\n    ${describe(o.wall)}\n    ${describe(o.approach)}`);
  }
}
