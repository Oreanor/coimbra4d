// What the app draws on the ground between the houses, asked at places: `npm run yard -- x,z x,z … [--year=2026] [--town=path]`, m of the model.
// The app colours that ground itself from a chart (lib/town/yards.ts). A view that paints all land green shows grass where the app has stones.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { yardsOf } from '../../lib/town/yards.ts';

const args = process.argv.slice(2), flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const year = flag('year') ?? '2026', path = flag('town') ?? `public/${year === '2026' ? 'today' : year}/town.json.gz`;
const places = args.filter((a) => /^-?[\d.]+,-?[\d.]+$/.test(a)).map((a) => a.split(',').map(Number));
if (!places.length) { console.log('Укажи места: npm run yard -- 696.3,-208'); process.exit(1); }
const yards = yardsOf(JSON.parse(gunzipSync(readFileSync(path))));
for (const [x, z] of places) {
  const i = Math.floor((x - yards.x0) / yards.cell), j = Math.floor((z - yards.z0) / yards.cell);
  if (i < 0 || j < 0 || i >= yards.wide || j >= yards.high) { console.log(`${x},${z}: вне карты дворов, обычная трава`); continue; }
  const k = (j * yards.wide + i) * 4, [bare, kind, edge] = yards.data.slice(k, k + 3);
  const what = edge / 16 - 8 < 0 ? 'дорога или тротуар' : bare < 130 ? 'трава' : kind < 40 ? 'мощение' : kind < 90 ? 'гравий' : kind > 200 ? 'огород' : 'утоптанная земля';
  console.log(`${x},${z}: ${what}, до стены или дороги ${(edge / 16 - 8).toFixed(1)} м`);
}
