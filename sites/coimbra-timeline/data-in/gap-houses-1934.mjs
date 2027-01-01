// Puts the houses traced off the plan of 1934 (gap-outlines-<zone>.json, by gap_outlines_1934.py) into data/gone-houses.json as plan34-<no>. Ticket 1063. It can be run again: a zone's own entries are replaced.
//   node --no-warnings sites/coimbra-timeline/data-in/gap-houses-1934.mjs lower [--dry]
// Known: the outer walls, to a metre or so. Guessed: storeys (the neighbours'; two at most over 300 m2, one where no side is open to a street or yard, and for what is under 75 m2 outside the old town), the years from and to.
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
const HERE = new URL('./', import.meta.url), FILE = new URL('../../../data/gone-houses.json', HERE), zone = process.argv[2], raw = readFileSync(FILE, 'utf8'), old = JSON.parse(raw), R = (f) => JSON.parse(readFileSync(new URL(f, HERE), 'utf8'));
const set = R(`gap-outlines-${zone}.json`), seen = new Set(), rows = [];
// 26: the long roof over the platform belongs to the station (ticket 1076)
// 56-575: the pavilions and stalls of the market of D. Pedro V (1076). 296: the south corner of the Colégio Novo (1076). FLOORS: halls, and what stands inside a yard, low
const SKIP = { 26: 'station', 296: 'college', 56: 'market', 114: 'market', 175: 'market', 561: 'market', 575: 'market' }, FLOORS = { 122: 1, 128: 1, 367: 1, 417: 1, 448: 1, 466: 1, 478: 1, 519: 2, 533: 1, 598: 2, 618: 1, 647: 2, 668: 1, 4: 2, 13: 2, 5: 1, 15: 1, 111: 1, 455: 1, 217: 1 };
// A year of leaving set since by a later plan (gone_1960.py) stays, as long as the outline is the same.
const left = new Map(old.filter((g) => g.id.startsWith('plan34-')).map((g) => [JSON.stringify(g.outline), g.to]));
for (const [no, v] of Object.entries(set)) {
  const key = v.outline.map((p) => p.map(Math.round)).sort().join(); if (SKIP[parseInt(no)] || seen.has(key)) continue; seen.add(key);
  const floors = FLOORS[parseInt(no)] ?? (/^(middle|out)$/.test(zone) && v.area < 75 ? 1 : v.front < 4 ? 1 : v.area > 300 ? Math.min(2, v.floors) : v.floors);
  // the bays of one block are one building: one plain wall and even windows (a guess), not a street of different houses
  const [a, b] = v.outline, bays = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3.4)), front = /[a-z]/.test(no) && { bays, ground: Array.from({ length: bays }, (_, i) => i === bays >> 1 ? 'd' : 'w').join(''), rows: Array(floors - 1).fill('w'.repeat(bays)), wall: 'white', from: 1900, whole: true };
  rows.push({ id: `plan34-${no}`, from: 1900, to: left.get(JSON.stringify(v.outline)) ?? 1950, trust: 'restored', source: `Town plan of 1934, 1:1000 (J. Baptista Lopes), in the lines of M. R. Calmeiro (2015, vol. 2, PDF 95)${v.sheet >= 0.5 ? '; on the original sheet too' : ''}: place ${no} of dossiers/1934/gaps-1063. The walls to about a metre. The storeys, the cuts of a large block into bays and the years before and after 1934 are guesses`, floors, kind: 'house', outline: v.outline, ...(front && { front }) });
}
// (every place of the zone, also one that another has taken in since: its old entry goes)
const nos = new Set([...Object.keys(set).map((n) => parseInt(n)), ...R('gaps-1934.json').places.filter((q) => q.zone === zone).map((q) => q.no)]), mine = new Set(old.filter((g) => g.id.startsWith('plan34-') && nos.has(parseInt(g.id.slice(7)))).map((g) => g.id)), kept = old.filter((g) => !mine.has(g.id));
const line = (g) => JSON.stringify(g), lines = raw.split(/\r?\n/).filter((l) => l.startsWith('{')), text = lines.length === old.length ? lines.map((l) => l.replace(/,$/, '')).filter((_, i) => !mine.has(old[i].id)) : kept.map(line);
const next = '[\n' + [...text, ...rows.map(line)].join(',\n') + '\n]\n'; JSON.parse(next); console.log(rows.length, 'houses,', kept.length, 'others kept,', rows.filter((r) => r.to !== 1950).length, 'with a later year of leaving', JSON.stringify(rows.map((r) => [r.id.slice(7), r.floors])));
if (!process.argv.includes('--dry')) { if (readFileSync(FILE, 'utf8') !== raw) throw new Error('gone-houses.json was written meanwhile'); const f = new URL('../../../data/gone-houses.json.new', HERE); writeFileSync(f, next); renameSync(f, FILE); }
