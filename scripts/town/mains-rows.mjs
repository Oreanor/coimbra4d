// Sets out the guessed rows of wooden poles along the country roads of 1960 (data/mains-1960.json, drawn by lib/town/monuments/mains1960.ts): on one side of the road where there is room,
// a metre clear of every house that may have stood by then, off every other road, and no wire over a roof.
// node --experimental-strip-types scripts/town/mains-rows.mjs [town.json.gz]   — with a built town of 1960 its houses are kept clear as well
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { inRing } from '../../src/geometry/planar.ts';
import { houseRing } from '../../lib/town/footprint.ts';
import { pathOf } from '../../lib/town/walls.ts';

export const ROADS = ['caminho-de-celas-norte-1960', 'estrada-do-tovim-1960', 'caminho-de-sao-sebastiao-1960', 'caminho-do-tovim-de-baixo-1960', 'ladeira-do-chao-do-bispo-1960', 'ladeira-do-chao-do-bispo-2',
  'ladeira-do-cidral', 'ladeira-do-seminario', 'estrada-das-lagrimas', 'estrada-das-lagrimas-sul-1960', 'rua-da-feitoria-dos-linhos-1960', 'calcada-de-santa-isabel', 'rua-volta-das-calcadas-1960', 'estrada-do-almegue-1960',
  'rua-da-figueira-da-foz-1960', 'estrada-de-coselhas-1960', 'estrada-do-porto-1960'];
const STEP = 42, LONGEST = 56, CLOSEST = 20, CLEAR = 1, read = (f) => JSON.parse(readFileSync(new URL(`../../data/${f}`, import.meta.url), 'utf8'));
const now = (x) => (x.from ?? -Infinity) <= 1960 && 1960 < (x.to ?? Infinity), list = (x) => Array.isArray(x) ? x : Object.values(x).find(Array.isArray);
/** Every outline a pole keeps clear of: the houses of the survey that are no younger than 1960, and the great buildings. */
export function outlines() {
  const d = JSON.parse(gunzipSync(readFileSync(new URL('../../data/outlines.json.gz', import.meta.url))));
  const houses = d.houses.filter((h, i) => h[0] <= 1960 || (d.ages?.[i]?.[0] ?? 9999) < 1960).map((h) => { const r = []; for (let i = 3; i + 1 < h.length; i += 2) r.push([h[i] / 10, h[i + 1] / 10]); return r; });
  return [...houses, ...list(read('monuments.json')).filter((m) => now(m) && m.outline).map((m) => m.outline)];
}
export const streets = () => list(read('streets.json')).filter(now);
const ways = (all) => all.filter((s) => s.width).map((s) => ({ id: s.id, half: s.width / 2, path: pathOf(s.line) }));

export function setOut(rings, all) {
  const boxes = rings.filter((r) => r.length > 2).map((r) => ({ r, edge: pathOf([...r, r[0]]), x0: Math.min(...r.map((p) => p[0])), x1: Math.max(...r.map((p) => p[0])), z0: Math.min(...r.map((p) => p[1])), z1: Math.max(...r.map((p) => p[1])) }));
  const met = ([x, z], by) => boxes.some((b) => x > b.x0 - by && x < b.x1 + by && z > b.z0 - by && z < b.z1 + by && (inRing(x, z, b.r) || b.edge.nearest([x, z]).away < by));
  const roads = ways(all), out = {};
  for (const id of ROADS) {
    const way = all.find((s) => s.id === id), path = pathOf(way.line), half = way.width / 2, others = roads.filter((o) => o.id !== id);
    const free = (s, k) => {
      if (s < 4 || s > path.length - 4) return null;
      const c = path.spot(s), p = [half + 0.45, half + 1.2].map((u) => [c.x + c.nx * k * u, c.z + c.nz * k * u]).find((q) => !met(q, CLEAR) && path.nearest(q).away > half + 0.3 && !others.some((o) => o.path.nearest(q).away < o.half + 0.6));
      return p ?? null;
    };
    const open = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 1; i < n; i++) if (met([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], 0.3)) return false; return true; };
    const rows = [-1, 1].map((k) => {
      const runs = [[]];
      for (let s = Math.min(14, path.length / 4); s < path.length - 4;) {
        const last = runs.at(-1).at(-1), spots = [0, 4, -4, 8, -8, 12, -12, -16].map((d) => s + d).map((q) => ({ q, p: free(q, k) })).filter(({ p }) => p);
        const next = last ? spots.find(({ p }) => { const l = Math.hypot(p[0] - last[0], p[1] - last[1]); return l > CLOSEST && l < LONGEST && open(last, p); }) : spots[0];
        if (next) { runs.at(-1).push(next.p); s = next.q + STEP; } else { if (runs.at(-1).length) runs.push([]); s += last ? 0 : 6; if (last) continue; }
      }
      return runs.filter((r) => r.length > 1);
    });
    const count = (r) => r.reduce((n, q) => n + q.length, 0);
    out[id] = (count(rows[1]) > count(rows[0]) ? rows[1] : rows[0]).map((r) => r.map((p) => p.map((v) => Math.round(v * 10) / 10)));
  }
  return out;
}
if (process.argv[1]?.replaceAll('\\', '/').endsWith('scripts/town/mains-rows.mjs')) {
  const town = process.argv[2] ? JSON.parse(gunzipSync(readFileSync(process.argv[2]))) : null, rows = setOut([...outlines(), ...(town?.houses ?? []).map(houseRing)], streets());
  writeFileSync(new URL('../../data/mains-1960.json', import.meta.url), `{\n  "note": "A guess: rows of wooden poles along the country roads of 1960, each run joined by wires. Set out by scripts/town/mains-rows.mjs; x east, z south, m.",\n  "rows": {\n${Object.entries(rows).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n  }\n}\n`);
  console.log(Object.entries(rows).map(([k, v]) => `${k}: ${v.map((r) => r.length).join('+') || 'none'}`).join('\n'));
}
