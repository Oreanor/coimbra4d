// node scripts/town/staleRules.mjs [--town=path/town.json.gz] : roof rules of lib/town that no longer apply.
// A street rule often names its house by the first corner of the outline or by the eaves of the survey.
// When the outline or the survey is remade, the numbers differ a little and the rule is skipped in silence.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

/** Rules that also apply without the number: say why. */
const FINE = { 'boaVistaRoofs.ts 1797183599': 'takes the two slopes from the survey when it has them',
  'martinsRoofs.ts 1279282259': 'the shared walls are set before the switch, the slopes come from the survey' };

/** Every number a file asks of the first corner (x) or of the surveyed eaves, by the seed above it. */
export function asked(text) {
  const by = new Map(), put = (seed, key, v, line) => {
    const o = by.get(seed) ?? by.set(seed, { line, x: new Set(), eaves: new Set() }).get(seed);
    o[key].add(+v);
  };
  let seed = null, since = 0;
  for (const [i, l] of text.split(/\r?\n/).entries()) {
    // the list of roof details keeps the corner beside the number of the outline
    for (const [, s, x] of l.matchAll(/(\d{6,10}): ?\{no:\d+,at:\[(-?[\d.]+),/g)) put(+s, 'x', x, i + 1);
    for (const [, s, x] of l.matchAll(/\[(\d{7,10}),\s*\[\[(-?[\d.]+),/g)) put(+s, 'x', x, i + 1);
    const seeds = [...l.matchAll(/(?:case |seed\s*===\s*)(\d{7,10})\b/g)];
    // several houses on one line share a rule: their numbers cannot be told apart here
    if (seeds.length > 1) { seed = null; continue; }
    if (seeds.length) { seed = +seeds[0][1]; since = i; }
    if (seed === null || i - since > 12) continue;
    for (const [, x] of l.matchAll(/(?:\ba|\br!?\[0\]|\boutline!?(?:\?\.)?\[0\])\[0\]\s*===\s*(-?\d+(?:\.\d+)?)/g)) put(seed, 'x', x, i + 1);
    for (const [, e] of l.matchAll(/\blidar\??\.eaves\s*===\s*(-?\d+(?:\.\d+)?)/g)) put(seed, 'eaves', e, i + 1);
  }
  return by;
}

/** Rules none of whose numbers fits the house as the town has it now. */
export function stale(files, houses) {
  const by = new Map(houses.map(h => [h.seed, h])), out = [];
  for (const [name, text] of files) for (const [seed, { line, x, eaves }] of asked(text)) {
    const h = by.get(seed), now = h?.outline?.[0]?.[0];
    if (now === undefined || FINE[`${name} ${seed}`]) continue;
    const why = [];
    if (x.size && !x.has(now)) why.push(`угол ${[...x].join(' или ')}, сейчас ${now}`);
    if (eaves.size && h.lidar && !eaves.has(h.lidar.eaves)) why.push(`карниз ${[...eaves].join(' или ')}, сейчас ${h.lidar.eaves}`);
    if (why.length) out.push({ name, line, seed, why: why.join('; ') });
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const town = process.argv.find(a => a.startsWith('--town='))?.slice(7) ?? 'public/today/town.json.gz';
  const files = readdirSync('lib/town').filter(f => f.endsWith('.ts')).map(f => [f, readFileSync('lib/town/' + f, 'utf8')]);
  const found = stale(files, JSON.parse(gunzipSync(readFileSync(town))).houses);
  for (const { name, line, seed, why } of found) console.log(`lib/town/${name}:${line} дом ${seed}: правило ждёт ${why}`);
  console.log(found.length ? `Не срабатывает правил: ${found.length}` : 'Все правила находят свои дома');
}
