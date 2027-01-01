// The street lamps of today that stand on the map, for data/street-lamps.json:
//   node scripts/town/streetLamps.mjs            what would be written
//   node scripts/town/streetLamps.mjs --write
// The map: © OpenStreetMap contributors (ODbL), saved on 25 December 2026. It gives the place, never the looks. A lamp within 3.5 m of a roadway is taken for a mast that leans over it, as on
// every panorama looked at; the three about the garden of the Portagem are the posts with three lanterns: their bearings from the bridge (panorama of September 2026) agree to 0.1 degree.
// Those of Parque Manuel Braga and of the walk before it are white drops on a tube, as the two seen close by on a flight of 2026. A row of them stands by the wall of the river, not on the map.
// The lamps of the bridge are drawn with it. Those of the other parks and squares are only counted: their looks are not known. Dossier: sites/coimbra-timeline/dossiers/era-details-2026.md.
import { readFileSync, writeFileSync } from 'node:fs';

const MAP = 'library/coimbra/data/today26-osm-2026-12-25/11.xml', OUT = 'data/street-lamps.json', LNG = -8.4257, LAT = 40.2091, turn = 40075016.7 / 360;
// (the way the arms of the three stand: two are measured on the panorama of September 2026, the northern one is a guess)
const THREE = [[-313.7, 180.5, 218], [-344.3, 199.2, 91], [-315.3, 219.7, 156]];
// Lanterns on the houses round the Portagem, off the same panorama: where the line of sight meets the wall, the way the wall looks, how high the lamp hangs over the ground.
const WALLS = [[-341.5, 176.9, 148, 6.1], [-329.5, 169.5, 148, 6.2], [-317, 161.8, 148, 6.9], [-298.1, 170.2, 270, 5.5], [-299.9, 195.9, 272, 5.6]];
// The park and the walk to the bridge (way 112266755, drawn a little wider there).
const PARK = [[-330, 284], [-304.9, 268.9], [-13.1, 541.3], [-9.5, 552.9], [-99, 625.7], [-114.4, 619.2], [-243.4, 381.2], [-253, 370], [-268, 340], [-301, 314]];
// By the wall of the river, one in 21 m. The first three are on frame 0177 of the flight YeG-fXj0oyE (its camera by the trees of the walk, the quay, the tower and a block of flats; good to 1 m);
// that the row goes on at the same step to the end of the wall is a guess: frame 0076 shows two or three more.
const DROPS = [[-242.0, 386.4], [-231.7, 404.6], [-221.5, 423.0], [-211.4, 441.4], [-201.6, 460.0], [-191.7, 478.5], [-181.8, 497.0], [-171.9, 515.5], [-162.0, 534.0], [-152.1, 552.6], [-142.3, 571.2], [-132.6, 589.7], [-122.7, 608.3], [-112.8, 626.8]];
// Avenida Navarro, straight posts with a flat lamp: bearings on the panoramas of 2026 by nos. 37, 51 and 66 (eqYpCuWLUEMsmLLY7yyf6g, QUHjFeKY68EQLZVahTBj3A, zFMEYGCauwpryocu8TdQGg) crossed with the bed by the
// park and with the pavement by the houses, good to 2 m. The step is some 30 m, by a crossing 20 m. A guess by that step: the second and the last two of the bed. That of the roundabout has two lamps; which way
// they look is a guess. The map knows one of them, 3 m behind the bed: it is the eleventh here.
const PLATES = [[-280.6, 291, 43], [-260.1, 310.6, 45], [-239.3, 331.2, 45], [-223.9, 346.1, 43], [-201.5, 366.6, 43], [-180.2, 386.2, 43], [-155.9, 408.5, 43], [-141, 422.6, 44], [-117.8, 444.6, 44], [-92.4, 468.8, 44], [-68.3, 491.6, 44], [-52.6, 506, 42], [-30.4, 526.1, 42],
  [-293.1, 248, 218], [-283.1, 257.3, 223], [-263.3, 275.4, 223], [-204.4, 328.2, 223], [-165.5, 364.2, 223], [-347, 207.3, 120], [-347, 207.3, 300]], KNOWN = 14038825510;
// Praça da República, the cast posts with five lanterns at the corners of the middle: bearings and feet on the panoramas of June 2026 (3u6uEJX3MY3ji2n317_Oaw, Tvsg_6oSpCmlcFOuPxxhTw), the two in the east also by
// their shadows on the orthophoto of 2025, the north-western one by the photograph P005; good to 1.5 m, and they make a right-angled field of 30 m about the pattern of the paving. The one globe is on P005 only.
const FIVES = [[497, -31.7], [526.3, -30.4], [527.7, -61.2], [497.5, -62.5]], GLOBES = [[485.1, -66.9]];
// The Metrobus platform by the theatre, a low post before and behind the shelter, the lamps to the buses: one panorama (F_Fzz81p9IruHlDTAMnpfg, June 2026), along the platform good to 0.5 m and to 2 m.
const LOWS = [[455.4, -45.4], [441.7, -55.9]];
const within = ([x, z], ring) => ring.reduce((c, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return (az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax ? !c : c; }, false);
const streets = JSON.parse(readFileSync('data/streets.json', 'utf8')), ways = (streets.streets ?? streets).filter(s => s.from <= 2026 && (s.to ?? 9999) > 2026);
const roads = ways.filter(s => s.kind === 'street' || s.kind === 'road' || s.kind === 'lane'), bridge = ways.find(s => s.id === 'ponte-de-santa-clara');
const nearest = ([x, z], line) => line.slice(1).map(([bx, bz], i) => {
  const [ax, az] = line[i], q = (bx - ax) ** 2 + (bz - az) ** 2 || 1e-9, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / q)), c = [ax + t * (bx - ax), az + t * (bz - az)];
  return { c, away: Math.hypot(x - c[0], z - c[1]) };
}).sort((a, b) => a.away - b.away)[0];

const out = [], aside = [];
for (const [, head, body] of readFileSync(MAP, 'utf8').matchAll(/<node ([^>]*[^/])>([\s\S]*?)<\/node>/g)) {
  if (!/k="highway" v="street_lamp"/.test(body)) continue;
  const of = key => head.match(new RegExp(` ?\\b${key}="([^"]*)"`))[1], at = [(of('lon') - LNG) * turn * Math.cos(LAT * Math.PI / 180), (LAT - of('lat')) * turn].map(v => Math.round(v * 10) / 10), osm = +of('id');
  const facing = ([x, z]) => Math.round((Math.atan2(x - at[0], at[1] - z) * 180 / Math.PI + 360) % 360);
  if (osm === KNOWN) continue;
  const three = THREE.find(([x, z]) => Math.hypot(x - at[0], z - at[1]) < 1);
  if (three) { out.push({ osm, at, turn: three[2], mount: 'three', site: 'largo-da-portagem-2025' }); continue; }
  if (nearest(at, bridge.line).away < bridge.width / 2) continue;
  const near = roads.map(s => ({ s, ...nearest(at, s.line) })).sort((a, b) => a.away - a.s.width / 2 - b.away + b.s.width / 2)[0];
  if (near.away > near.s.width / 2 + 3.5 || near.away < 1) { if (within(at, PARK)) out.push({ osm, at, turn: 0, mount: 'drop', site: 'parque-manuel-braga' }); else aside.push({ osm, at }); continue; }
  out.push({ osm, at, turn: facing(near.c), mount: 'mast', site: near.s.id });
}
for (const at of DROPS) out.push({ osm: 0, at, turn: 0, mount: 'drop', site: 'parque-manuel-braga' });
for (const [x, z, turn] of PLATES) out.push({ osm: 0, at: [x, z], turn, mount: 'plate', site: 'avenida-emidio-navarro-2025' });
for (const at of FIVES) out.push({ osm: 0, at, turn: 3, mount: 'five', site: 'praca-da-republica-hoje' });
for (const at of LOWS) out.push({ osm: 0, at, turn: 37, mount: 'low', site: 'metrobus-1560648623' });
for (const at of GLOBES) out.push({ osm: 0, at, turn: 3, mount: 'tall', site: 'praca-da-republica-hoje' });
for (const [x, z, turn, high] of WALLS) out.push({ osm: 0, at: [x, z], turn, mount: 'wall', site: 'largo-da-portagem-2025', high });
out.sort((a, b) => a.site < b.site ? -1 : a.site > b.site ? 1 : a.osm - b.osm);
const text = `{"source": "© OpenStreetMap contributors (ODbL), saved on 25.12.2026; made by scripts/town/streetLamps.mjs; aside: lamps of other parks and squares, looks not known",\n"lamps": [\n${out.map(l => JSON.stringify(l)).join(',\n')}\n],\n"aside": [\n${aside.map(l => JSON.stringify(l)).join(',\n')}\n]}\n`;
console.log(`мачт ${out.filter(l => l.mount === 'mast').length}, столбов с тремя фонарями ${out.filter(l => l.mount === 'three').length}, капель в парке ${out.filter(l => l.mount === 'drop').length}, прочих в парках и на площадях ${aside.length}`);
if (process.argv.includes('--write')) writeFileSync(OUT, text);
