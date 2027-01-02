// Sets the ordinary houses of a snapshot: House[] of lib/town/city.ts.
// Along both sides of every street (and round every square) of a quarter goes plot after plot, its front on the street's edge, its party
// walls square to the street and shared with the next. What is taken already (streets, squares, town walls with their walk, named
// buildings, water, other houses) lies in a grid of small cells; a plot goes back from the street only as far as the grid is free, so
// blocks fill up, corners turn and nothing overlaps. From 1600 on two things known come first (data/outlines.json.gz): the plots of today's
// old houses, for a house was rebuilt on the plot of the one before it, and the plan of about 1880, where the made-up plots keep to its black.
//
// A town does not lay its houses out anew every century: who builds again does so on the plot of the house before. So a year is set out from the next later one (`after`), which more is
// known of: every house of that year keeps its place here, with its looks, as long as its street and its quarter are there already and nothing else stands on it, and
// only what is left free gets plots of its own. Before 1100 there were houses of another sort, round courts. A few reuse earlier plots.
import { asSurveyed, isSame, sameFront } from './sameFronts.mjs';
import { STEPS, TROD } from '../../lib/town/closes1185.ts';
import { doorOf } from '../../lib/town/houses.ts';
import { deckOf } from '../../lib/town/ways.ts';
import { ROUND } from '../../lib/reach.ts';
import { beiraBed, WAY as BEIRA } from '../../lib/town/beiraRoad.ts';
import { drawnGround } from './ground.mjs';
import { candidates1500, frontageGap, halvesOf, inheritedPlots, kingdomPlots, overlapsPlot } from './earlyPlots.mjs';
import { footOf } from './widths.mjs';
import { acrossWall, endAtWall, housedIn } from './onWall.mjs';
import { area, inside, middle, readBlocks } from './outlines.mjs';
import { seenOutlines, storeysSeen, streetKey, todayOutlines } from './seen.mjs';
import { outlineSeed, seedAt } from './outlineSeed.mjs';
import { stoodIn } from './laterHouses.mjs';
import { measuredPlan, measuredPlans } from './surveys.mjs';
import { frontWall } from './frontWalls.mjs';

const FREE = 0, STREET = 1, WALL = 2, BUILDING = 3, WATER = 4, HOUSE = 5, FAR = 6, PLAN = 7, MIDWAY = 8, LOW = 9;
const onStreet = (c) => c === STREET || c === MIDWAY;
/** Between the samples along a street, and the shallowest and narrowest house, m. */
const STEP = 0.5, SHALLOW = 3.6, NARROW = 2.6;
const throwOf = (seed, n) => { let h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32; };
/** Houses whose storeys were written down from a known floor, on land that was measured anew since and now stands higher before their front: they keep it, from which year on.
 * 7195, in the corner under the yard of the old bell tower, is entered from below, but the land is drawn in wide cells and the yard's edge comes over its door; 397 and 168 have a storey
 * under that yard and under the lawn behind Santa Rita; 304 lies past the end of the measured street (tickets 493, 1051, 1060) */
const HELD = {
  1006544851: [51.49, 1912], // the house of the merchants: its carving, dormers and vases were measured over this floor (ticket 1131)
  1331377533: [125.93, 2026], // its front and roof were measured over this floor (ticket 618)
  964289401: [82.08, 2026], 1837637521: [18.96, 2026], 470282213: [108.28, 2026], 1893511818: [18.87, 2026], // the same (tickets 603, 574, 671 and Rua da Nogueira 107)
  // Rua Mendes dos Remédios: the street lies by the laser now, 0.4 to 1.9 m over the land of old, but these blocks begin with the storeys behind their sunken front yards (ticket 518);
  // the last stands by the steps, its door at 75.2 m in the laser (ticket 1383)
  1572645769: [71.05, 2026], 567262540: [66.87, 2026], 535631701: [65.51, 2026], 1147756097: [76.36, 2026], 278276220: [66.92, 2026], 1165796623: [84.41, 2026], 896236859: [75.95, 2026],
  // nearer to the laser than the land drawn before them: Rua Olímpio Nicolau Rui Fernandes, Rua da Sota, Praça da República, the Calçada, the yards of the Travessa do Milagre das Rosas
  147811557: [33.92, 2026], 492993911: [34.32, 2026], 551954765: [20.31, 2026], 388271513: [20.34, 2026], 1071607843: [20.06, 2026], 1995605483: [80.16, 2026], 724762912: [83.48, 2026], 56506615: [93.97, 2026], 794575132: [94.28, 2026], 2136430832: [77.3, 2026], 1672944845: [77.11, 2026], 837466341: [81.15, 2026],
  // Estrada da Beira under the rock: the road is laid by the laser there (beiraRoad.ts), 0.7 to 1.5 m over the land these floors were taken from (ticket 1356)
  299612849: [40.8, 2026], 419530669: [39.1, 2026], 1337949431: [37.6, 2026],
  237898124: [71.85, 1775], 1848802801: [88.72, 2026], 818182258: [86.64, 2026], 1833170678: [75.92, 2026],
  // round Rua Antero de Quental, whose ground was lowered to the laser; the last is the shed in the garden over the garages of 4122 (ticket 1105)
  1418930131: [73.65, 2026], 2019577055: [71.98, 2026], 903328623: [82.98, 2026], 456909716: [69.84, 2026], 2140891050: [80.9, 2026], 1949219083: [92.96, 2026], 226512723: [89.59, 2026], 118127145: [85.3, 2026], 190296615: [80.1, 2026], 1272833451: [80.5, 2026],
  // the same under Rua Frei Tomé de Jesus (ticket 591)
  339002629: [78.72, 2026], 307012010: [75.45, 2026], 519239545: [76.06, 2026], 414539515: [77.45, 2026], 1889165414: [79.44, 2026], 724367566: [80.2, 2026], 483313297: [78.59, 2026], 237694932: [78.43, 2026], 242829784: [81.67, 2026], 1263718849: [79.99, 2026], 1495957333: [81.03, 2026], 1896370022: [77.21, 2026], 2116475275: [83.14, 2026], 907012077: [82.17, 2026], 1309067221: [79.06, 2026], 152690822: [78.63, 2026], 1711692563: [75.84, 2026],
  // the same round Rua Diogo Castilho, whose yards were laid by the laser (ticket 1288)
  188407939: [117.77, 2026], 2053739965: [116.82, 2026], 1844490144: [112.62, 2026], 1359023813: [115.49, 2026], 1310243352: [113.55, 2026], 186242478: [105.42, 2026], 1081736125: [104.67, 2026], 166270771: [118.24, 2026],
  800002080: [109.42, 2026], 1994814959: [118.03, 2026], 2120835548: [116.65, 2026], 580099763: [116.54, 2026], 2106530732: [116.29, 2026], 1395804361: [112.34, 2026], 1228848498: [112.57, 2026], 42520042: [114.87, 2026],
  28351789: [117.41, 2026], 533853595: [117.43, 2026], 724181927: [116.93, 2026], 1272063883: [118.18, 2026], 70589713: [110.27, 2026], 1722649674: [117.06, 2026], 1001274217: [117.07, 2026], 1413219171: [113.24, 2026],
  512841242: [118.17, 2026], 1288778456: [117.62, 2026], 672988429: [109.91, 2026], 1386792122: [118.3, 2026], 1088984141: [119.31, 2026], 1092992572: [112.16, 2026], 1933892539: [114.21, 2026], 728185012: [110.35, 2026],
  2101019789: [117.23, 2026], 633797619: [115.61, 2026], 42249840: [115.68, 2026], 1379961783: [117.99, 2026], 746033661: [118.29, 2026], 996663755: [107.56, 2026], 460682435: [119.41, 2026], 571758710: [110.32, 2026],
  1312176894: [117.25, 2026], 2112327111: [118.39, 2026], 1644633850: [118.06, 2026], 1665853509: [118.27, 2026], 1274241484: [107.2, 2026], 141613676: [111.07, 2026], 41820563: [109.14, 2026], 856779248: [117.57, 2026],
  1903282570: [117.52, 2026],
  // the same under Rua António José de Almeida and the Travessa Nova (tickets 1152, 1256): heights in these fronts go from the floors the houses had
  693161859: [84.13, 2026], 974337430: [82.93, 2026],
  1752893477: [85.79, 2026], 1225983078: [83.4, 2026], 517408527: [83.55, 2026], 570684770: [99.92, 2026], 1744824528: [84.7, 2026], 1530620801: [87.29, 2026], 1432058410: [99.88, 2026], 1783175971: [97.61, 2026], 1655100017: [111.85, 2026], 995445037: [107.62, 2026], 838475416: [110.67, 2026], 1078364945: [91.52, 2026], 89911325: [91.07, 2026], 1074954928: [89.87, 2026],
  828133057: [109.01, 2026], 220769942: [105.04, 2026], 120220934: [103.4, 2026], 1478714514: [103.74, 2026], 1571262299: [97.52, 2026], 1672836561: [106.67, 2026], 1113858292: [98.13, 2026], 569671954: [109.62, 2026],
  1697506290: [104.41, 2026], 58196674: [102.07, 2026], 18735325: [97.96, 2026], 186414531: [111.13, 2026], 1628683101: [101.09, 2026], 78457780: [110.67, 2026], 1124770674: [101.49, 2026], 2139030638: [103.7, 2026],
  723254871: [109.06, 2026], 1067546447: [97.54, 2026], 1466364096: [97.72, 2026], 1579647357: [107.42, 2026], 935627327: [99.12, 2026], 1312788068: [110.72, 2026], 2039054743: [100.14, 2026], 1122261766: [98.04, 2026],
  1944232389: [108.74, 2026], 2138085395: [108.61, 2026], 325218193: [99.28, 2026], 2071938637: [98.32, 2026], 1199964701: [101.65, 2026], 657719360: [103.28, 2026], 291847896: [99.75, 2026], 642058395: [99.49, 2026],
  1028324986: [108.42, 2026], 46155675: [100.99, 2026], 1053475974: [104.45, 2026], 837832365: [106.01, 2026], 1351172924: [99.48, 2026], 618373826: [104.44, 2026], 1811062062: [104.18, 2026], 804685473: [104.45, 2026],
  1845519577: [104.62, 2026], 754872450: [105.39, 2026], 115999256: [104.52, 2026], 1943256914: [104.19, 2026], 982855059: [104.48, 2026], 1654086675: [103.89, 2026], 651142827: [104.58, 2026], 441334657: [103.63, 2026],
  1476336641: [109.5, 2026], 799228548: [103.95, 2026], 1755513840: [90.15, 2026], 766470777: [108.58, 2026], 1669988171: [96.38, 2026], 365344981: [104.9, 2026], 1335094043: [110.53, 2026], 1141700984: [107.93, 2026],
  712295297: [90.11, 2026], 763698691: [106.56, 2026],
  // neighbours of Rua da Figueira da Foz, whose pavement was laid by the laser (ticket 1273): they keep the floors they had
  500738100: [21.98, 2026], 179317891: [34.34, 2026], 142546695: [27.89, 2026], 1455915348: [27.97, 2026], 1745418821: [29.73, 2026], 757086575: [29.65, 2026], 2114754111: [29.66, 2026], 753042249: [36.18, 2026],
  // the pavement of Rua Guerra Junqueiro was laid by the laser (ticket 1249); the openings of these fronts were written down from the floors they had, and only from those do their storeys end at the measured eaves; the plinth of 4900 shows its floor at 84.28 in Street View
  545478427: [83.51, 2026], 352416398: [88.88, 2026], 1319244187: [88.12, 2026], 276965058: [81.47, 2026], 1589038525: [82.41, 2026], 1282874785: [81.46, 2026], 1289216679: [81.24, 2026],
  1366669671: [81.61, 2026], 1955635780: [82.37, 2026], 693757757: [81.24, 2026], 101112181: [83.05, 2026], 1800658007: [82.36, 2026], 997818029: [86.26, 2026], 999654415: [84.28, 2026],
  // by Rua Pedro Monteiro beside the prison the road was laid by the laser (ticket 1265): these fronts are measured from the floors they had
  645212705: [105.39, 2026], 774721455: [101.51, 2026], 249687527: [101.15, 2026], 219309805: [105.42, 2026], 1302040772: [103.05, 2026], 1458640426: [105.05, 2026], 210767994: [104.29, 2026], 94844112: [104.58, 2026], 1911061644: [98.98, 2026],
  // on the slope over Montarroio the yards were laid by the laser (ticket 1058); the fronts of these were measured from the floor they had
  703368354: [60.84, 2026], 1119207289: [57.07, 2026], 333394208: [59.88, 2026], 206827313: [61.84, 2026], 395872951: [56.18, 2026], 1141650410: [54.3, 2026],
  1807950498: [62.67, 2026], 2068451009: [56.31, 2026], 349907003: [62.18, 2026], 932144393: [60.05, 2026],
  // hemmed in by their neighbours, no ground to be seen before their fronts: the storeys were counted from these floors, and the lanes the laser does show lie higher still (ticket 1066)
  1277384519: [31.51, 2026], 430664093: [32.08, 2026], 1512334548: [21.66, 2026],
  // the garage gate and the door of the western stair of no. 300 stand level on their forecourt; the laser meets the fence before them (ticket 513)
  2115031993: [29.4, 2026], 1336359618: [27.7, 2026], 1471534793: [33.28, 2026], 1259061788: [34.69, 2026],
  // steep lanes: the floors of these fronts come from the heights of their doors and windows in Street View, the laser meets cars, steps and walls before them (ticket 516)
  1058252975: [47.09, 2026], 205712070: [43.72, 2026], 2061997660: [61.65, 2026], 418012539: [48.8, 2026], 1791215056: [59.5, 2026], 1312243911: [60.32, 2026], 1632656205: [52.73, 2026], 1173721807: [52.15, 2026],
  // the middle of its long wall looks into a yard; the shops at its end stand on the pavement of the avenue, as at the two blocks beside it (ticket 532)
  219832259: [21.2, 2026],
  // the corner house is entered from the lower street; the villa stands in a walled garden four metres over the pavement (ticket 605)
  1100056119: [100.7, 2026], 834385867: [108.8, 2026],
  // the flats stand on the pavement of a steep street, the row of garages on its upper end (ticket 608)
  1652419975: [114.1, 2026], 1957447936: [116.7, 2026], 1040666960: [119.5, 2026],
  // the city's cards gave these houses of the Alta another century (ticket 1144), and a door of another manner looks for its ground elsewhere: their storeys and roofs were measured from the floors they had
  92465087: [67.38, 2026], 2065856830: [58.62, 2026], 1250306158: [49.48, 2026], 497751054: [75.99, 2026], 364133668: [45.15, 2026], 797348563: [69.06, 2026], 868588419: [33.89, 2026], 1753356569: [66.8, 2026], 426341932: [46.81, 2026], 1210229718: [87.57, 2026],
  1969196658: [48.41, 2026], 958074699: [42.44, 2026], 856931118: [56.53, 2026], 1564747922: [62.75, 2026], 316351106: [46.81, 2026], 2078187001: [46.57, 2026], 1660822130: [48.98, 2026], 869596687: [67.5, 2026], 818214877: [50.77, 2026], 1145120561: [48.09, 2026],
  307964067: [91.74, 2026], 1761720097: [35.22, 2026], 788601148: [56.94, 2026],
  // the block over the garages of Rua Ruben A. is entered from the street above; the yard dug out behind it draws the wide cells down (ticket 1084)
  850718023: [40.26, 2026] };

export { outlineSeed };
const TERESA = [1311064360, 385644018, 1405411424];
// The house by the tower of Almedina (1820) has its doors on the passage of the gate (the town's card, pp. 11-12), not on the short end against the tower: the corner its front begins at.
const PASSAGE = { 1496646616: [-259.3, 7.1] };
/** Houses never cut back from a named building they run into. Couraça da Estrela 7070 laps 0.6 m over the corner house: that is 2 % of its plan, by the threshold, and the cut along the box round that house
 * took two metres off in some bakes and nothing in others. On the photographs of 2025 and on the air photo of the same year it ends at the neighbour's wall (ticket 1261). */
const WHOLE = [640699463];
const round = (v, k = 100) => Math.round(v * k) / k, mix = (a, b, t) => a + (b - a) * t;
/** How far a point is off the stretch from a to b, m. */
const offLine = ([x, z], a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); };
const degrees = (x, z) => (Math.atan2(x, -z) * 180 / Math.PI + 360) % 360;

/** The land beyond the round town, east and south (lib/reach.ts): there are no quarters there and no plots are made up, only the houses of today's map stand there, each from its year on. */
const beyond = (m) => Math.hypot(...m) > ROUND, COUNTRY = { kind: 'loose', floors: [1, 3], outline: [] };
/** Small cells over the town: what lies on each, and which house. `far`: places the grid goes on to, its cells staying where they are without them (so by whole paces: cells of 0.5 and 0.75 m and the squares of 8 m of the land all fit in one). */
const PACE = 24;
function gridOver(x0, z0, x1, z1, far = []) {
  const cell = (x1 - x0) * (z1 - z0) > 5e6 ? 0.75 : 0.5; for (const [x, z] of far) { x0 -= Math.max(0, Math.ceil((x0 - x + 20) / PACE)) * PACE; z0 -= Math.max(0, Math.ceil((z0 - z + 20) / PACE)) * PACE; x1 = Math.max(x1, x + 20); z1 = Math.max(z1, z + 20); }
  const w = Math.ceil((x1 - x0) / cell), h = Math.ceil((z1 - z0) / cell), what = new Uint8Array(w * h), who = new Uint16Array(w * h);
  const index = (x, z) => { const i = Math.floor((x - x0) / cell), j = Math.floor((z - z0) / cell); return i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i; };
  /** calls `set(cell)` for the cells whose middles are in a ring */
  const each = (ring, set) => {
    let lo = Infinity, hi = -Infinity; for (const p of ring) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    const xs = [];
    for (let j = Math.max(0, Math.floor((lo - z0) / cell)); j <= Math.min(h - 1, Math.floor((hi - z0) / cell)); j++) {
      const z = z0 + (j + 0.5) * cell; xs.length = 0;
      for (let i = 0, k = ring.length - 1; i < ring.length; k = i++) { const a = ring[i], b = ring[k]; if ((a[1] > z) !== (b[1] > z)) xs.push((b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]); }
      xs.sort((p, q) => p - q);
      for (let n = 0; n + 1 < xs.length; n += 2) for (let i = Math.max(0, Math.ceil((xs[n] - x0) / cell - 0.5)), e = Math.min(w - 1, Math.floor((xs[n + 1] - x0) / cell - 0.5)); i <= e; i++) set(j * w + i);
    }
  };
  const fill = (ring, value) => each(ring, (k) => { if (!what[k]) what[k] = value; });
  /** a line `half` thick to either side, round at its joints */
  const stroke = (line, half, value, closed = false) => {
    const n = line.length;
    for (let i = 0; i < n; i++) {
      const a = line[i], b = line[i + 1] ?? (closed ? line[0] : null);
      if (i > 0 || closed || n === 1) fill(Array.from({ length: 12 }, (_, k) => [a[0] + Math.cos(k * Math.PI / 6) * half, a[1] + Math.sin(k * Math.PI / 6) * half]), value);
      if (!b) continue;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.01) continue;
      const nx = -(b[1] - a[1]) / l * half, nz = (b[0] - a[0]) / l * half;
      fill([[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], value);
    }
  };
  return { cell, w, h, x0, z0, what, who, index, each, fill, stroke, at: (x, z) => { const k = index(x, z); return k < 0 ? FAR : what[k]; }, whose: (x, z) => { const k = index(x, z); return k < 0 ? 0 : who[k]; } };
}

/** The lines houses stand on: of a street both its edges, of a square its outline; each as points, with the way back from it at each. */
function fronts(street) {
  const out = [], half = street.width / 2;
  const run = (line, shift, closed) => {
    // line: with the houses on its right hand
    const n = line.length, dirs = [];
    for (let i = 0; i < n - (closed ? 0 : 1); i++) { const a = line[i], b = line[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; dirs.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l]); }
    let piece = [];
    const cut = () => { if (piece.length > 1) out.push(piece); piece = []; };
    for (let i = 0; i < n + (closed ? 1 : 0); i++) {
      const p = line[i % n], before = closed ? dirs[(i + n - 1) % n] : dirs[i - 1], after = closed ? dirs[i % n] : dirs[i], put = (nx, nz, k = 1) => piece.push([p[0] + nx * shift * k, p[1] + nz * shift * k, nx, nz]);
      if (!before) { put(...after); continue; } if (!after) { put(...before); continue; }
      const dot = before[0] * after[0] + before[1] * after[1];
      if (dot < 0.35) { put(...before); cut(); put(...after); continue; } // a corner: another row begins
      const l = Math.hypot(before[0] + after[0], before[1] + after[1]); put((before[0] + after[0]) / l, (before[1] + after[1]) / l, 2 / l);
    }
    cut();
  };
  if (street.kind === 'square') { const ring = area(street.line) > 0 ? [...street.line].reverse() : street.line; run(ring, 0, true); } else { run(street.line, half, false); run([...street.line].reverse(), half, false); }
  return out;
}
/** Points along such a line every STEP, the way back turning evenly near its bends; `bend`: a corner not to be crossed by one house. */
function samples(line) {
  const out = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az, anx, anz] = line[i], [bx, bz, bnx, bnz] = line[i + 1], l = Math.hypot(bx - ax, bz - az); if (l < 0.05) continue;
    const nx = -(bz - az) / l, nz = (bx - ax) / l, n = Math.max(1, Math.round(l / STEP));
    for (let k = 0; k < n; k++) {
      const s = k / n * l, near = s < l / 2 ? Math.max(0, 1 - s / 7) : Math.max(0, 1 - (l - s) / 7), [ex, ez] = s < l / 2 ? [anx, anz] : [bnx, bnz], x = mix(nx, ex, near), z = mix(nz, ez, near), m = Math.hypot(x, z);
      out.push({ x: ax + (bx - ax) * k / n, z: az + (bz - az) * k / n, nx: x / m, nz: z / m, bend: k === 0 && i > 0 && nx * anx + nz * anz < 0.996 });
    }
    if (i + 2 === line.length) out.push({ x: bx, z: bz, nx: bnx, nz: bnz, bend: false });
  }
  return out;
}
/** Of what sort a house of its time, size and street is (the names lib/town/houses.ts knows). */
function sortOf(year, w, d, quarter, busy, t) {
  if (quarter.kind === 'farms') return year < 1100 && Math.min(w, d) >= 9 && t < 0.6 ? (year < 600 ? 'domus' : 'court') : 'farm';
  if (year < 600 || year === 650) return Math.min(w, d) >= 9 && t < 0.75 ? 'domus' : 'taberna';
  if (year < 1100) return Math.min(w, d) >= 7.5 && t < 0.85 ? 'court' : 'room';
  if (year < 1560) return t < 0.03 && d > 5 ? 'tower' : busy && t < 0.6 ? 'shop' : 'house';
  return w >= 12.5 && w * d > 130 && t < 0.8 ? 'palace' : busy && t < 0.75 ? 'shop' : t < 0.15 ? 'shop' : 'house';
}

/** Storeys for a plot out of shares of houses (of one storey, of two …): the same in every year. */
export function storeysBy(shares, seed) {
  let left = throwOf(seed, 66) * shares.reduce((a, b) => a + b, 0), n = 0;
  while (n < shares.length - 1 && (left -= shares[n]) >= 0) n++;
  return n + 1;
}
/** Twice the area of a ring, below zero where the ground outside lies to the left of its walls, as in every traced outline. */
const turning = (ring) => ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
/** What to multiply a side's left hand by to look out of the house, whichever way its corners go round. */
const outwards = (ring) => turning(ring) > 0 ? -1 : 1;
/** An outline that a plan gives, its front first, with its corners going round the way the builder wants them: one written down the other way would have its walls and roof look inwards. */
export const frontFirst = (ring) => turning(ring) > 0 ? [ring[1], ring[0], ...ring.slice(2).reverse()] : ring;
/**
 * The corners of a house in the order lib/town/houses.ts has them, for what is kept by the number of a side or a corner (`open`, `land`). While the town is laid out a house
 * without an outline of its own is walked the other way round (ringOf): its front is side 0 in both, but its right and its left change places.
 */
export const sidesAsDrawn = (h, ring) => !h.outline && ring.length === 4 && turning(ring) > 0 ? [ring[1], ring[0], ring[3], ring[2]] : ring;

/** How far off a street may run from a wall that is still said to stand on it, how near something before a wall shuts it, and how long a face is at least, m. */
const NEXT_TO = 9, SHUTS = 1.3, FACE = 2.4;
/**
 * The sides of a house besides its front that stand free on a street or a square: [number in its plan], or [number, from, to] where a neighbour stands against a part of
 * it, m along the side. A side is one if most of what is free of it has the street before it and nothing between. Those that look the way the front does are fronts anyway.
 */
export function openSides(ring, turn, grid, id) {
  const a = turn * Math.PI / 180, fx = Math.sin(a), fz = -Math.cos(a), out = [], hand = outwards(ring);
  ring.forEach((p, k) => {
    const q = ring[(k + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!k || l < FACE) return;
    const nx = -hand * (q[1] - p[1]) / l, nz = hand * (q[0] - p[0]) / l; if (nx * fx + nz * fz > 0.75) return;
    // along the side, every half metre: 0 shut, 1 free, 2 free with a street before it
    const n = Math.max(4, Math.round(l / 0.5)), seen = Array.from({ length: n }, (_, m) => {
      const t = (m + 0.5) / n, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t;
      for (let d = 0.4; d <= NEXT_TO; d += 0.4) { const c = grid.at(x + nx * d, z + nz * d); if (onStreet(c)) return 2; if (c === FREE || c === LOW || (c === HOUSE && grid.whose(x + nx * d, z + nz * d) === id)) continue; return d < SHUTS ? 0 : 1; }
      return 1;
    });
    let best = [0, 0]; for (let m = 0; m < n;) { if (!seen[m]) { m++; continue; } let e = m; while (e < n && seen[e]) e++; if (e - m > best[1] - best[0]) best = [m, e]; m = e; }
    const [from, to] = best, long = (to - from) * l / n; if (long < FACE || seen.slice(from, to).filter((v) => v === 2).length < (to - from) * 0.6) return;
    out.push(from || to < n ? [k, Math.round(from * l / n * 10) / 10, Math.round(to * l / n * 10) / 10] : k);
  });
  return out;
}

const CHURCH = /^(carmoChapel|celas|collegeChurch|dominicanHead|friarsChurch|saoJoaoCruz|sofiaChurch|jeronimoChurch|misericordia|monastery|parishChurch|santaClaraVelha|santaCruz|saoBartolomeu|saoBartolomeuOld|saoFrancisco|saoJose|saoJoseFirst|saoMiguel|saoTiago|seNova|seVelha|seminaryChurch|vitoriaChapel)$/;
/** nine steps, m: more a door never has before it */
const ROOM = 2.6;
/** From when on a face that is known today is kept with its house (lib/town/fronts.ts: none is older than the iron balconies). */
const FACED = 1860;
/** The first year whose houses stand on the plots of the later ones. */
export const PLOTS_LAST = 1100;
/** The storeys of the houses whose number the map gives, and of the low ones, by the seed each keeps through the years. */
let storeysOf = null;
const storeysGiven = () => storeysOf ??= new Map(seenOutlines().filter((o) => o.sure || o.floors === 1).map((o) => [seedAt(...o.m, 7), o.floors]));
/**
 * A house of 1934 or 1960 that has not been rebuilt since, with the storeys counted or measured on it today, and no fewer than the inventory of 1947 gives it, whatever is usual in its quarter (ticket 1281).
 * @param h as the year lays it out @param today the same house in 2026 @param said what scripts/town/storeysToday.mjs says of it
 */
export function asToday(h, today, { floors: all, least = 1, eaves, ridge, settled = true, own = false }) {
  if (own) return h; // (pictures of that very year go before the measurement of today)
  const higher = h.floor - today.floor;
  // the same side to the street as today: all its storeys. From another street, up the slope, the lowest of them is not seen
  const turned = Math.abs((h.turn - today.turn + 540) % 360 - 180) > 20 || Math.hypot(h.at[0] - today.at[0], h.at[1] - today.at[1]) > 2;
  const floors = Math.max(least, turned && higher > 1 && settled ? Math.max(1, Math.round(all - higher / (eaves ? Math.max(2.45, (eaves - today.floor) / all) : 3))) : all); if (floors === h.floors) return h;
  // where the ground is the same in both years, so is the threshold: today's is measured or seen, that of the year only reckoned
  const lie = (it) => it.land.reduce((sum, v) => sum + (Array.isArray(v) ? v.reduce((a, b) => a + b, 0) / v.length : v), 0) / it.land.length + it.floor, drop = !turned && settled && higher > 1 && h.land?.length && today.land?.length && Math.abs(lie(h) - lie(today)) < 0.7 ? higher : 0;
  if (drop) h = { ...h, floor: today.floor, foot: Math.min(h.foot, today.floor), land: h.land.map((v) => Array.isArray(v) ? v.map((y) => round(y + drop)) : round(v + drop)), reckoned: [h.floor, h.foot] };
  // with other storeys it goes up to the eaves and the ridge measured on it, not to so many storeys of a usual height. Far from any height known in that year its ground is rough, metres off today's: there the whole house goes with its floor
  const by = settled ? 0 : higher, tops = [round(eaves + by), round(ridge + by)];
  return { ...h, floors, guessed: h.floors, ...(tops[0] - h.floor > floors * 2.1 && ridge >= eaves ? { tops } : {}) };
}

/** `outlines`, `blocks`: seenOutlines() and readBlocks() for the years they serve.
 * @param {Pick<import('../../lib/town/city.ts').Town, 'year' | 'houses' | 'streets'> | null} after The next later town, or 650 for Qulumriya.
 * @returns {import('../../lib/town/city.ts').House[]}
 */
export function setHouses(now, year, ground, outlines = year === 2026 ? todayOutlines() : year >= 1600 ? seenOutlines() : [], blocks = year >= 1600 && year < 1945 ? readBlocks() : null, after = null) {
  if (!after || year < PLOTS_LAST) return layOut(now, year, ground, outlines, blocks, after).houses;
  // The storeys of the houses that still stand (asToday) are laid on last of all: the town itself is set out from the earlier estimate, and the slices before 1934 go on from that (`guessed`).
  // (not where today's house is later than the plan that draws one in its place, or was wholly rebuilt since: there the plan means the house before it)
  const zones = after.year === 2026 && year >= 1934 ? new Map(outlines.map((o) => [outlineSeed(o.m), o.zone])) : null, counted = zones && new Map(after.houses.filter((h) => stoodIn(h, year, zones.get(h.seed))).map((h) => [h.seed, h]));
  const standing = (houses) => houses.map(({ stands, ...h }) => { const today = stands && counted?.get(h.seed); return today ? asToday(h, today, now.storeysToday?.(today, year, h) ?? { ...today.lidar, floors: today.floors }) : h; });
  if (after.year === 1934) after = { ...after, houses: after.houses.map(({ guessed, tops, reckoned, ...h }) => guessed ? { ...h, floors: guessed, ...(reckoned && { floor: reckoned[0], foot: reckoned[1] }) } : h) };
  // The present roof cannot date the house that preceded it. Restore the
  // original estimate before any of the historical layout passes see it.
  if (after.year === 2026) after = { ...after, houses: after.houses.map(h => {
    if (!h.lidar) return h;
    const { lidar, ...prior } = h;
    return { ...prior, floors: lidar.previous ?? h.floors };
  }) };
  // each quarter with as many houses as it would have if it were set out by itself: how many those are, how many it keeps, how many there would be with every gap filled
  // Estimate demand independently of both neighbours. Counting 1000 here would let a reused
  // frontage raise the quota in 1185 and then take a place in it a second time.
  const own = layOut({ ...now, previous: undefined }, year, ground, outlines, blocks).all;
  // (a plot that was built on later goes before a new one: only where a quarter had fewer houses than there are such plots do some of them stay gardens)
  const every = layOut(now, year, ground, outlines, blocks, after, own.map(() => 0)), share = own.map((n, i) => every.kept[i] ? Math.min(1, n / every.kept[i]) : 1), most = layOut(now, year, ground, outlines, blocks, after, null, share);
  return standing(layOut(now, year, ground, outlines, blocks, after, most.all.map((n, i) => n > most.kept[i] ? Math.min(1, Math.max(0, (own[i] - most.kept[i]) / (n - most.kept[i]))) : 1), share).houses);
}
/** `fill`: of the plots still free, the share that is built on, quarter by quarter; `keep`: of the plots made up for the later year, the share that has its house already. */
function layOut(now, year, ground, outlines, blocks, after = null, fill = null, keep = null) {
  const { quarters, walls, monuments } = now, houses = [], rings = [], drawn = beiraBed(drawnGround(ground), year, BEIRA); // (the land as drawn, and under the rock of Estrada da Beira the road laid over it)
  // The short dogleg through the portal is paving inside the gate reserve.
  // Retain the frontage between the foot of the Couraça and the ramp for
  // lot subdivision. The same plots are carried back into the 1500 study.
  const streets = now.streets.map(s => s.id === 'couraca-da-estrela-1517'
    ? { ...s, line: [s.line[0], [-254.9, 241], ...s.line.slice(4)] } : s);
  /** The land to stand on, m: as it is, but no more than a step off the land that is drawn. */
  const stands = (x, z) => { const h = ground(x, z), d = drawn(x, z); return Math.min(d + 0.3, Math.max(d - 0.3, h)); };
  if (!quarters.length) return { houses, kept: [], all: [] };
  const measured = year === 2026 ? measuredPlans() : new Map();
  // the grid and what is on it
  const all = quarters.flatMap((q) => q.outline), side = (f, i) => f(...all.map((p) => p[i])), grid = gridOver(Math.max(-1900, Math.min(-720, side(Math.min, 0) - 40)), Math.max(-1900, Math.min(-40, side(Math.min, 1) - 40)), Math.min(1900, side(Math.max, 0) + 40), Math.min(1900, side(Math.max, 1) + 40), outlines.filter((o) => (beyond(o.m) || (year >= 1873 && o.size <= 6000)) && (o.built <= year || (o.since && o.since <= year + 7) || o.stood <= year)).flatMap((o) => o.ring)), { what, who, cell } = grid;
  for (const s of streets) if (s.kind !== 'square' && s.kind !== 'bridge') grid.stroke(s.line, 0.5, MIDWAY);
  for (const s of streets) {
    if (s.kind === 'square') { grid.fill(s.line, STREET); continue; }
    // At Manutenção Militar the 19 m approach narrows between two rows.
    // Reserve only the surveyed stretch here. The final paving is fitted
    // to the houses, including 5610 and 7570, on the original street line.
    if (year===2026 && s.id==='rua-da-manutencao-militar' && s.width===19 &&
        JSON.stringify(s.line.slice(0,3))==='[[18.8,-355.9],[58.5,-346.8],[103.2,-330.4]]') {
      const start=[45,-349.9];
      grid.stroke([s.line[0],start],s.width/2,STREET);
      grid.stroke([start,s.line[1],s.line[2]],6,STREET);
      grid.stroke(s.line.slice(2),s.width/2,STREET);
    } else if (year===2026 && s.id==='rua-carlos-alberto-pinto-de-abreu' && s.width===13 &&
      JSON.stringify(s.line.slice(2,4))==='[[-837.2,709.4],[-853.1,830.3]]') {
      // The short frontage of 8180 is 4 m off the centre line by the crossing.
      // Only limit the initial allowance. fitted() still fits the final edges.
      const onLine=z=>[-837.2-(z-709.4)*15.9/120.9,z];
      grid.stroke([...s.line.slice(0,3),onLine(771)],s.width/2,STREET);
      grid.stroke([onLine(771),onLine(791)],4,STREET);
      grid.stroke([onLine(791),...s.line.slice(3)],s.width/2,STREET);
    } else if (year===2026 && s.id==='calcada-de-santa-isabel' && s.width===14 &&
        JSON.stringify(s.line.slice(9,14))==='[[-939.8,669.7],[-877.8,744.1],[-872.7,751.8],[-849,696.2],[-844.5,689.3]]') {
      // The 14 m allowance by the roundabout erases both Passos and
      // three neighbouring roofs higher up. Leave room for fitted().
      grid.stroke(s.line.slice(0,10),7,STREET);
      grid.stroke(s.line.slice(9,14),3.7,STREET);
      grid.stroke(s.line.slice(13),7,STREET);
    } else grid.stroke(s.line, s.width / 2, STREET);
    // Preserve the upper court beyond the narrow approach (see ends.mjs).
    if (year===2026 && s.id==='rua-particular-a-travessa-de-montarroio' && s.width===3.2)
      grid.stroke(s.line.slice(-2),6.5,STREET);
  }
  // (a bridge goes on over the land at its ends on a causeway: no house stands in that)
  for (const s of streets) if (s.kind === 'bridge') { const deck = deckOf(s, ground, streets, year), [p, q] = [s.line[0], s.line.at(-1)]; for (const [wide, as] of [[1.6, STREET], [0.8, MIDWAY]]) for (const [x, z] of [p, q]) for (let i = -95; i <= 95; i += 1) for (let j = -95; j <= 95; j += 1) { const h = deck(x + i, z + j); if (h !== null && h > ground(x + i, z + j) + 0.45) grid.stroke([[x + i, z + j]], wide, as); } }
  for (const w of walls) {
    // At the Calçada houses already stood against the barbican in 1496.
    // Both returns of the toll yard meet the rear corners of these same
    // plots. An extra strip of unbuilt land would erase the whole row.
    // Garden partitions follow the plots, so they cannot reserve a buffer around them.
    if (w.id.startsWith('calcada-yard-')) continue;
    // In 1395 it was new, and the ground before it was still kept free (Alarcão 2022, PDF pp. 37 and 42).
    if ((w.id.startsWith('barbican-') && year !== 1395) || w.id === 'portagem-west' || w.id === 'portagem-east') continue;
    // Houses stand on it by then: nothing is kept free along it (onWall.mjs).
    if (w.housed && year >= w.housed) continue;
    if (w.shut) grid.fill(w.shut === true ? w.line : w.shut, BUILDING); // (what stands in a prison's or a convent's walls is its own)
    // (what is left of the town's wall from 1873 on holds up streets, and houses stand on it: only no plot is made up there)
    // At Belcouce the reviewed early parcels follow the edge of the approach.
    // The short returns of the portal are inside this reserve. Using their
    // corners as a street frontage would move the house facing the gate.
    const belcouce = w.id === 'porta-de-belcouce';
    const frontage = belcouce ? [w.line[0], [-255, 241], ...w.line.slice(-3)] : w.line;
    grid.stroke(frontage, w.thick / 2 + { town: 2.6, castle: 2.6, aqueduct: 1, quay: 1.5, garden: 0.2 }[w.kind], w.kind === 'town' && year >= 1873 ? LOW : WALL, w.closed);
    for (const t of w.towers) grid.stroke([t.at], t.size / 2 + 1.2, WALL);
    for (const g of w.gates) {
      if (belcouce) grid.stroke([[-254.9, 241]], 3.5, WALL);
      else grid.stroke([g.at], g.width / 2 + (g.towers ?? 0) + 2, WALL);
    }
  }
  for (const m of monuments) {
    // The early Calçada arch spans a street already reserved above.
    // The piers abut the houses. Do not clear the neighbouring lots.
    if (m.id === 'portagem-door') continue;
    // Reserve the stairs and the path, including the landings. The display
    // rectangle also covers four reviewed plots on Sobre Ribas (1081).
    if (m.id === 'garden-1185-ribas-steps') {
      for (const [line, half] of [[[STEPS.from, STEPS.to], STEPS.wide / 2 + 0.12], [TROD, 0.75 + 0.12]]) {
        grid.stroke([line[0]], half, BUILDING);
        grid.stroke(line, half, BUILDING);
      }
      continue;
    }
    if (m.look?.snug && m.outline) { grid.fill(m.outline, BUILDING); continue; } // (look.snug: wedged in between its neighbours, whose walls it leans on: nothing more than its own plot is kept free)
    const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), [w, d] = m.size, at = (u, v) => [m.at[0] + oz * u - ox * v, m.at[1] - ox * u - oz * v], e = Number(m.look?.yard ?? 1.2), free = Number(m.look?.clear ?? 2.5); // (look.yard: how far none may stand on its other sides; look.clear: how far no house may stand before its front, m)
    grid.fill([at(-w / 2 - e, -free), at(w / 2 + e, -free), at(w / 2 + e, d + e), at(-w / 2 - e, d + e)], BUILDING);
  }
  // the land in larger squares; the river: where the relief lies no higher than its surface
  const big = 8, gw = Math.ceil(grid.w * cell / big) + 2, gh = Math.ceil(grid.h * cell / big) + 2, land = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) land[j * gw + i] = ground(grid.x0 + i * big, grid.z0 + j * big);
  const height = (x, z) => { const u = (x - grid.x0) / big, v = (z - grid.z0) / big, i = Math.min(gw - 2, Math.max(0, Math.floor(u))), j = Math.min(gh - 2, Math.max(0, Math.floor(v))), a = u - i, b = v - j, k = j * gw + i; return (land[k] * (1 - a) + land[k + 1] * a) * (1 - b) + (land[k + gw] * (1 - a) + land[k + gw + 1] * a) * b; };
  // the river is where the relief is as flat as water, grown from its middle before the town
  const wet = new Uint8Array(gw * gh), queue = [], across = Array.from({ length: 26 }, (_, i) => -900 + i * 20).filter((x) => x > grid.x0 + big), level = Math.min(...across.map((x) => ground(x, 0)));
  for (const x of across) { const i = Math.round((x - grid.x0) / big), j = Math.round(-grid.z0 / big); if (i >= 0 && j >= 0 && i < gw && j < gh && land[j * gw + i] < level + 0.05 && !wet[j * gw + i]) { wet[j * gw + i] = 1; queue.push(j * gw + i); } }
  for (let n = 0; n < queue.length; n++) { const k = queue[n], i = k % gw; for (const [ok, m] of [[i > 0, k - 1], [i < gw - 1, k + 1], [k >= gw, k - gw], [k < gw * (gh - 1), k + gw]]) if (ok && !wet[m] && Math.abs(land[m] - land[k]) < 0.03) { wet[m] = 1; queue.push(m); } }
  // and its bank, which a flood of every winter covers: no house stands there
  if (year < 1600) for (let i = 0, bank = queue; i < 6; i++) bank = bank.flatMap((k) => [k - 1, k + 1, k - gw, k + gw].filter((m) => land[m] < level + 0.9 && !wet[m] && (wet[m] = 1)));
  for (let j = 0; j < gh - 1; j++) for (let i = 0; i < gw - 1; i++) {
    const k = j * gw + i, [p, q, r, s] = [wet[k], wet[k + 1], wet[k + gw], wet[k + gw + 1]], n = Math.round(big / cell); if (!(p + q + r + s)) continue;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const u = (a + 0.5) / n, v = (b + 0.5) / n, c = grid.index(grid.x0 + (i + u) * big, grid.z0 + (j + v) * big); if (c >= 0 && !what[c] && (p * (1 - u) + q * u) * (1 - v) + (r * (1 - u) + s * u) * v > 0.2) what[c] = WATER; }
  }
  // which quarter: 1 …, the later in the list over the earlier
  const quarterOf = (x, z, reach = blocks?.(x, z) === 1 ? 45 : 0) => {
    for (let i = quarters.length - 1; i >= 0; i--) if (inside(quarters[i].outline, x, z)) return i;
    // built over by the plan, or a house of today's map, but between the quarters: of the nearest
    let best = reach, q = -1; if (reach) for (const [i, { outline }] of quarters.entries()) for (const [k, a] of outline.entries()) { const b = outline[(k + 1) % outline.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), l = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); if (l < best) { best = l; q = i; } }
    return q;
  };

  const given = storeysGiven();
  function mark(ring) { rings.push(ring); const id = rings.length; grid.each(ring, (k) => { what[k] = HOUSE; who[k] = id; }); }
  /** Its floor at the street's level by the door, its foot under the lowest ground; more floors where the hill behind would bury it. */
  function settle(h, ring, most) { const { floor, foot, good } = seat(h, ring, most); Object.assign(h, { floor, foot }); return good; }
  /** The same without setting it down; with no `most` its storeys stay as they are. */
  function seat(h, ring, most = 0) {
    // (its front is the first side of its outline, wherever its middle is said to be)
    const [p, q] = ring, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, rx = (q[0] - p[0]) / l, rz = (q[1] - p[1]) / l, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, by = (u, d) => stands(mx + rx * u - rz * d, mz + rz * u + rx * d), step = [0.12, 0.2, 0.05, 0.12][h.seed % 4]; let floor = by(doorOf(h, year, h.outline ? l : h.w), 0.6) + step;
    const under = ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length]; const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return [ground(...p), ground(...m), drawn(...p), drawn(...m)]; }), high = Math.max(...under), foot = Math.min(...under, floor);
    // (where the map gives its storeys, or it is one of the low ones, it has no more in any year: the hill then covers its back wall)
    const cap = Math.max(h.floors, Math.min(most, given.get(h.seed) ?? most));
    while (h.floors < cap && high > floor + h.floors * 2.7 - 0.9) h.floors++;
    // where the street climbs by more than a storey before one house none was built; one the map does have there stands higher
    const before = [-0.45, -0.2, 0, 0.2, 0.45].map((t) => by(l * t, 0.8)), front = Math.max(...before), climbs = front - floor > 2.4;
    // (half way between its two ends, but never so low that the street comes over its eaves)
    if (climbs) floor = Math.max(floor, (front + Math.min(...before)) / 2, front - Math.max(2.4, h.floors * 2.7 - 0.6));
    const held = HELD[h.seed]; if (held && year >= held[1]) floor = held[0];
    return { floor: round(floor), foot: round(foot), good: !climbs && high <= floor + h.floors * 2.7 - 0.6 };
  }

  // ---- the houses of the next later year, as far as they can have stood already ----
  const ringOf = (h) => { if (h.outline) return h.outline.map((p) => [...p]); const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), at = (u, v) => [h.at[0] - oz * u - ox * v, h.at[1] + ox * u - oz * v]; return [at(-h.w / 2, 0), at(h.w / 2, 0), at(h.w / 2, h.d), at(-h.w / 2, h.d)]; };
  const builtTowers = walls.filter(w => w.id === 'wall-chimico' || w.id === 'wall-couraca').flatMap(w => w.towers);
  const later = year >= PLOTS_LAST && after ? after.houses : [], byOutline = new Map(later.map((h) => [h.seed, h])), known = new Set(outlines.map((o) => seedAt(...o.m, 7)));
  /** Whether nothing else lies on a house's ground (`most`: the share that may be taken), and a street runs before it as it did. */
  function stillFree(h, ring, most = 0.04) {
    let cells = 0, taken = 0, across = 0; const [mx, mz] = middle(ring), small = ring.map((p) => { const l = Math.hypot(p[0] - mx, p[1] - mz), g = Math.max(0, 1 - 0.5 / l); return [mx + (p[0] - mx) * g, mz + (p[1] - mz) * g]; });
    grid.each(small, (k) => { cells++; if (what[k] !== FREE && what[k] !== LOW) taken++; if (what[k] === MIDWAY) across++; });
    return cells > 0 && taken <= cells * most && !across;
  }
  const facing = (h, far) => { const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); for (let d = 0.4; d <= far; d += 0.4) for (const t of [0, -0.3, 0.3]) if (onStreet(grid.at(h.at[0] - oz * h.w * t + ox * d, h.at[1] + ox * h.w * t + oz * d))) return true; return false; };
  /** The same house in this year: its place, its looks and its door; no more floors than it had later, and of a sort that was there. */
  /** How many storeys houses had here: what is written of a street goes before what is taken for its quarter. */
  const written = streets.map((s) => ({ ...s, floors: quarters.find((q) => q.along?.[s.id])?.along[s.id] })).filter((s) => s.floors), storeys = ([x, z], quarter) => {
    for (const s of written) for (let i = 1; i < s.line.length; i++) { const [a, b] = [s.line[i - 1], s.line[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < s.width / 2 + 5) return s.floors; }
    return quarter.floors;
  };
  /** The fewest storeys the town ordered for the houses of a street (`ordered` of a quarter), 0 elsewhere: a house on its building line has them, whatever it had later; with `orderedUnlessLater` one that is lower in the slice after stays so. */
  const orders = streets.map((s) => { const q = quarters.find((q) => q.ordered?.[s.id]); return { ...s, least: q?.ordered[s.id], yields: q?.orderedUnlessLater }; }).filter((s) => s.least), ordered = ([x, z], seed) => Math.max(0, ...orders.map((s) => !(s.yields && byOutline.get(seed)?.floors < s.least) && s.line.slice(1).some((b, i) => {
    const a = s.line[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < s.width / 2 + 1;
  }) ? s.least : 0));
  /** A house through to a second street behind counts its storeys by the busier of the two: the row between the square and the Calçada has its shops on both. */
  const storeysOf = (h, quarter) => {
    const front = storeys(h.at, quarter), a = h.turn * Math.PI / 180, back = storeys([h.at[0] - Math.sin(a) * h.d, h.at[1] + Math.cos(a) * h.d], quarter);
    return back !== quarter.floors && (front === quarter.floors || back[0] > front[0]) ? back : front;
  };
  // A house of the study of 1185 that still stands loses no storey by the shares of a later quarter.
  const stood = new Map(year > 1185 && year < 1560 ? [...(now.reference1500?.houses ?? []), ...(now.previous?.houses ?? [])].map((h) => [h.seed, h.floors])
    // (about 1570 and 1660 the town of 1500 is not laid out yet: what had an upper floor in 1185 has one still)
    : year >= 1560 && year < 1700 ? (now.reference1500?.houses ?? []).map((h) => [h.seed, Math.min(2, h.floors)]) : []);
  /** One storey count for a plot out of the quarter's `shares` (of one storey, of two …), the same in every year. Null: no shares are given, or a street of its own rule runs here that gives none (`alongShares`). */
  const papered = new Map(quarters.flatMap((q) => Object.entries(q.atLeast ?? {}).flatMap(([n, seeds]) => seeds.map((seed) => [seed, Number(n)])))); // houses a paper gives so many storeys at least
  const sharesAlong = new Map(quarters.flatMap((q) => Object.entries(q.alongShares ?? {}).map(([id, shares]) => [q.along[id], shares]))); // by the very pair of numbers that storeys() gives for the street
  const shared = (at, quarter, seed, own = storeys(at, quarter)) => {
    const shares = own === quarter.floors ? quarter.shares : sharesAlong.get(own); if (!shares) return null;
    if (quarter.id === 'alta-nascente-1300' && stood.has(seed)) return stood.get(seed); // towards the castle storeyed houses were rare to the end of the 14th century (Trindade 2002, p. 127): the old ones do not grow
    return Math.max(storeysBy(shares, seed), stood.get(seed) ?? 0, papered.get(seed) ?? 0);
  };
  /** A farmhouse from the 16th century on: rooms over the stable on three of four. */
  const farmFloors = (seed) => throwOf(seed, 64) < 0.75 ? 2 : 1;
  // A front measured again in 2026 says nothing of 1873, but the bays and the wall noted on the same surviving house before still hold there.
  const noted = new Map(outlines.filter((o) => o.front).map(({ m, front: { today, ...front } }) => [seedAt(...m, 7), front]).filter(([, front]) => Object.keys(front).length && year >= (front.from ?? FACED)));
  function carry(h, quarter) {
    const own = storeysOf(h, quarter), [lo, hi] = own, over = year < 1560 || h.kind === 'tower' || h.kind === 'farm', t = throwOf(h.seed, 60), kind = over ? sortOf(year, h.w, h.d, quarter, h.kind === 'shop', h.floors < 3 && h.kind !== 'tower' ? Math.max(0.03, t) : t) : h.kind; // (no tower on the plot of a low house)
    const share = shared(h.at, quarter, h.seed, own); let floors = share ? Math.min(share, h.floors) : Math.max(Math.min(lo, h.floors), Math.min(hi, h.floors)); if (kind === 'tower') floors = Math.max(3, floors); if (kind === 'palace') floors = Math.max(2, Math.min(3, floors));
    // (of what the papers give for a street, most is the lower end)
    if (!share && hi > quarter.floors[1] + 1 && !h.outline) floors = throwOf(h.seed, 65) < 0.1 ? 1 : lo + Math.floor((hi - lo + 1) * throwOf(h.seed, 61) ** 2.2);
    if (h.kind === 'farm' && year >= 1560 && year < 1950) floors = farmFloors(h.seed);
    if (h.seed === 1584936231 && year >= 1880) floors = 4; // the Costa Lobo palace has its top floor since about 1880
    const { joined, floor, foot, land: _, room: __, open: ___, courts, onWall: ____, front: latest, manner, ...same } = h, front = !latest || year >= (latest.from ?? FACED) ? latest : sameFront(h.seed, year, latest) ?? noted.get(h.seed);
    return { ...same, floors, kind, ...asSurveyed(h.seed, year), ...(front ? { front } : {}), ...(year >= manner ? { manner } : {}) };
  }
  const areaOf = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  /** An outline cut off along the wall of each named building that it runs into; null: too little of it is left, or it is no plain plan any more. */
  // Survey edges refer to the uncut outline. Trimming a different corner
  // can change every following index. Keep the surviving directed segment,
  // even if one of its endpoints is new. Never assign its index to a cut face.
  function surveyedEdge(ring, cut, index) {
    const p=ring[index], q=ring[(index+1)%ring.length];
    if (!p || !q) return undefined;
    const dx=q[0]-p[0], dz=q[1]-p[1], len=Math.hypot(dx,dz);
    if(!len) return undefined;
    const along=([x,z])=>((x-p[0])*dx+(z-p[1])*dz)/len;
    const across=([x,z])=>Math.abs((x-p[0])*dz-(z-p[1])*dx)/len;
    let found, longest=0;
    for(const [i,a] of cut.entries()){
      const b=cut[(i+1)%cut.length];
      if(across(a)>1e-5 || across(b)>1e-5) continue;
      const overlap=Math.min(len,along(b))-Math.max(0,along(a));
      if(overlap>longest){found=i;longest=overlap;}
    }
    return found;
  }
  function trimmed(ring) {
    let left = ring;
    for (const m of monuments) {
      if (/^garden|^sereia/.test(m.kind)) continue; const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), [w, d] = m.size, own = left.map(([x, z]) => { const dx = x - m.at[0], dz = z - m.at[1]; return [dx * oz - dz * ox, -(dx * ox + dz * oz)]; }); // (to its right, behind its front)
      const xs = own.map((p) => p[0]), zs = own.map((p) => p[1]); if (Math.max(...xs) < -w / 2 || Math.min(...xs) > w / 2 || Math.max(...zs) < 0 || Math.min(...zs) > d) continue;
      let best = null, most = 0;
      for (const [axis, at, side] of [[0, -w / 2 - 0.1, -1], [0, w / 2 + 0.1, 1], [1, -0.1, -1], [1, d + 0.1, 1]]) {
        const cut = own.flatMap((p, i) => { const q = own[(i + 1) % own.length], f = (p[axis] - at) * side, g = (q[axis] - at) * side, out = f >= 0 ? [i] : [], t = f / (f - g); return (f > 0 && g < 0) || (f < 0 && g > 0) ? [...out, [left[i][0] + (left[(i + 1) % own.length][0] - left[i][0]) * t, left[i][1] + (left[(i + 1) % own.length][1] - left[i][1]) * t]] : out; }).map((p) => typeof p === 'number' ? left[p] : p);
        const size = cut.length > 2 ? areaOf(cut) : 0; if (size > most) { most = size; best = cut; }
      }
      if (!best || most < areaOf(ring) * 0.6) return null; left = best;
    }
    // (corners that came to lie on one another)
    const clean = left.filter((p, i) => { const q = left[(i + 1) % left.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.3; });
    return clean.length > 2 && left !== ring ? clean : null;
  }
  /** How many cells of an outline lie in a named building itself, not only in the strip that is kept free round it. */
  const boxes = monuments.map((m) => {
    if (m.outline) return m.outline;
    const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), [w, d] = m.size;
    const at = (u, v) => [m.at[0] + oz * u - ox * v, m.at[1] - ox * u - oz * v];
    // The open strip outside the court's south wall contains plot 7208.
    // The enclosing wings stay on both sides. See inquisition.ts.
    if (year === 2026 && m.id === 'inquisition-court' && w === 23.8 && d === 44.7) {
      return [at(-w/2,0),at(-10.9,0),at(-10.9,3.8),at(6.4,3.8),at(6.4,0),
        at(w/2,0),at(w/2,d),at(-w/2,d)];
    }
    return [at(-w / 2, 0), at(w / 2, 0), at(w / 2, d), at(-w / 2, d)];
  });
  // Sofia 1790 is a separate house. Its neighbour's rectangular reserve
  // extends 9 m across it, but the measured edge of plot 63 stops at its wall.
  const college = year === 2026 ? monuments.findIndex(m => m.id === 'espirito-santo' && !m.outline) : -1;
  const housed = housedIn(walls, year), boundary = college < 0 ? undefined : outlines.find(o => outlineSeed(o.m) === 715747374);
  const sofiaBoxes = !boundary ? boxes : boxes.map((b,i) => i === college ? boundary.ring : b);
  const inNamed = (ring, footprints) => { const [mx, mz] = middle(ring), near = footprints.filter((b) => b.some(([x, z]) => Math.hypot(x - mx, z - mz) < 160)); let n = 0; if (near.length) grid.each(ring, (k) => { if (what[k] !== BUILDING) return; const x = grid.x0 + (k % grid.w + 0.5) * cell, z = grid.z0 + (Math.floor(k / grid.w) + 0.5) * cell; if (near.some((b) => inside(b, x, z))) n++; }); return n; };
  /** On the hill, where the ground is the same in all years, its floor is too, unless its door would hang; in the low town it goes up with the street. */
  const stayed = new WeakSet(), stay = (h, was) => { if (h.floor - was.floor < 0.75 && was.floor - h.floor < 0.45) { h.floor = was.floor; h.foot = Math.min(h.foot, h.floor); stayed.add(h); } };

  // ---- today's outlines, where the old town still stands ----
  const taken = quarters.map(() => 0), countBy = (list) => { const all = quarters.map(() => 0); for (const h of list) { const a = h.turn * Math.PI / 180, q = quarterOf(h.at[0] - Math.sin(a) * h.d / 2, h.at[1] + Math.cos(a) * h.d / 2); if (q >= 0) all[q]++; } return all; };
  // ---- houses pulled down that a plan of their time has, on their own outlines (data/gone-houses.json; the first side is the front); `yard`: ground it shows open ----
  for (const { from, to, floors, kind, outline: given, yard, front } of now.gone ?? []) {
    if (year < from || year >= to) continue;
    const outline = frontFirst(given);
    if (yard) { grid.each(outline, (k) => { if (what[k] === FREE) what[k] = FAR; }); continue; }
    const [a, b] = outline, w = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / w, nz = (b[0] - a[0]) / w, d = Math.max(...outline.map((p) => (a[0] - p[0]) * nx + (a[1] - p[1]) * nz)), q = quarterOf(...middle(outline));
    // (a storey was put on many a house in the 18th century)
    const h = { at: [round((a[0] + b[0]) / 2), round((a[1] + b[1]) / 2)], turn: round(degrees(nx, nz), 10), w: round(w), d: round(d), floor: 0, foot: 0, floors: year < 1700 ? Math.max(2, floors - 1) : floors, seed: seedAt(...middle(outline), 7), kind, outline, ...(front && { front }) };
    settle(h, outline, h.floors); mark(outline); houses.push(h); if (q >= 0) taken[q]++;
  }
  for (let o of outlines) {
    if (year === 2026 && o.cleared) continue;
    // The second cloister's three walks are already drawn by the college.
    // Its monuments use a common survey frame rather than the two boxes.
    if (year === 2026 && outlineSeed(o.m) === 1268090971 &&
        monuments.some(m => m.id === 'colegio-novo' && m.kind === 'colegioNovo') &&
        monuments.some(m => m.id === 'colegio-novo-south' && m.kind === 'colegioNovo')) continue;
    // The two service houses and the south-west wing of Santa Teresa are drawn by the convent (santaTeresa.ts).
    if (TERESA.includes(outlineSeed(o.m)) && monuments.some(m => m.id === 'santa-teresa')) continue;
    // The chapel of the counts of Ameal is drawn with the burial ground (conchada.ts, AMEAL).
    if (year === 2026 && outlineSeed(o.m) === 1270931452 && monuments.some(m => m.id === 'conchada')) continue;
    const q = year < 1873 ? quarterOf(...o.m) : quarterOf(...o.m, 400), out = beyond(o.m), quarter = quarters[q] ?? (out || year >= 1873 ? COUNTRY : null); // (from 1873 also what stands between the quarters and the end of the round town: a plan or the map has it there)
    if (!quarter || (o.size > 6000 && !out)) continue;
    // A photograph or a plan of the time shows bare ground here (data/gone-houses.json, `bare`): the guessed age of today's house gives way.
    if ((now.gone ?? []).some((g) => g.bare && year >= g.from && year < g.to && inside(g.outline, ...o.m))) continue;
    // a card or a document tells its century, and it stood by this year: no guess from today's map then, so it may stand in a yard, or with an edge on the old wall (1144)
    const known = year >= 1500 && year < 1873 && o.built <= year && o.age?.[1] - o.age?.[0] <= 200;
    // A large house whose building is dated by documents took the place of several plots: before it those plots had houses of their own (1154, 2116).
    const laterByDeed = o.age?.[2] === 'A' && o.age[0] > year && o.size > 150;
    // before 1873: a younger house stands on a plot of the old town, if the plan has it built over (but not in the outline of one that is surely later than that plan: it had another shape; `plot`: the plot is narrow, like the old ones beside it, and goes on, 1144)
    const plot = o.built > year && year < 1873 && o.old && (o.plot || (o.built <= 1873 || (o.since && o.since <= 1880)) && !(o.age?.[0] > 1880)) && !laterByDeed && blocks && blocks(...o.m) >= 0;
    // from 1873: a plan or a photo of the time has a house here, today's was built later in its place (the oldest plan of 'about 1880' is good for 1873)
    const before = o.built > year && year >= 1873 && o.since > 0 && o.since <= year + 7 && !(o.age?.[0] > year) || o.built > year && year >= o.stood, other = plot || before;
    // on the outskirts a house that was replaced since had no more than three storeys: the quarters laid out in the 1950s are high with the blocks of today
    const low = other && quarter.kind === 'loose' && quarter.from > 1934 ? 3 : Infinity;
    // The palace of the Coutinhos (Rua dos Coutinhos 16-24): its long front with two like portals is of the 17th and 18th centuries (register of the state),
    // one block on the plan of 1873-74. Before 1777 the date of the front is open, and the plots keep houses of their own.
    const coutinhos = outlineSeed(o.m) === 1584936231 && year >= 1777;
    if ((o.built > year && !other) || (year < 1873 && o.size > 420 && !coutinhos)) continue;
    // The two projections behind the laboratory and the Mirante also occur in the building inventory.
    if (builtTowers.some(t => t.outline && inside(t.outline, ...o.m))) continue;
    // a plan of this very year draws the house without what was built on later: that ring, not today's (`asBuilt`: also where the house itself still stands, built on to since)
    const asItWas = (other || o.asBuilt) && o.then?.year === year; if (asItWas) o = { ...o, ring: o.then.ring, edge: undefined };
    const cut = housed.length ? endAtWall(o.ring, housed) : null; if (!cut && housed.length && acrossWall(o.ring, housed)) continue; if (cut) o = { ...o, edge: o.edge == null ? undefined : surveyedEdge(o.ring, cut, o.edge), ring: cut };
    const was = asItWas || cut ? undefined : byOutline.get(seedAt(...o.m, 7));
    // (two houses whose survey of today divides their plots otherwise: an earlier year that keeps the survey, data/same-fronts.json, keeps its plots too, ticket 1314)
    if (was && !other && was.outline && was.outline.length !== o.ring.length && isSame(was.seed, year)) o = { ...o, ring: ringOf(was), edge: 0 };
    if (was && (year >= 1873 || was.w * was.d < 520)) {
      const ring = ringOf(was);
      if (stillFree(was, ring, 0.12) && (year >= 1873 || out || known || facing(was, 2.6))) { const h = carry(was, quarter); if (other) { delete h.built; delete h.age; delete h.manner; delete h.front; } else if (h.built > year && o.built <= year) { h.built = o.built; if (o.age) h.age = o.age; /* (a plan of this year has it: the later guess came along from the town of 2026) */ } else if (after?.year === 2026 && year >= 1934) h.stands = true; h.floors = Math.min(low, h.floors); settle(h, ring, Math.min(low, Math.max(h.floors, was.floors))); stay(h, was); mark(ring); houses.push(h); if (inside(quarter.outline, ...o.m)) taken[q]++; continue; }
    }
    // from 1873 the outline of a house that stands is surer than the strip kept free round a building, or a street's line and width
    let cells = 0; const on = new Array(10).fill(0), sure = year >= 1873 && (o.built <= year || o.plot), count = () => { cells = 0; on.fill(0); grid.each(o.ring, (k) => { cells++; on[what[k]]++; }); if (sure && on[BUILDING]) { const least = inNamed(o.ring, outlineSeed(o.m) === 1363148558 ? sofiaBoxes : boxes); on[FREE] += on[BUILDING] - least; on[BUILDING] = least; } }; count();
    // it ends at the wall of a named building it runs into by a little
    if (on[BUILDING] > cells * 0.015 && on[BUILDING] <= cells * 0.25 && !WHOLE.includes(outlineSeed(o.m))) {
      const less = trimmed(o.ring);
      if (less) {
        const edge = year>=2026 && o.front?.from===2026 && o.edge!=null
          ? surveyedEdge(o.ring,less,o.edge) : o.edge;
        o = { ...o, ring: less, edge };
        count();
      }
    }
    const named = on[BUILDING] + on[WATER], wall = on[WALL];
    // (in later times houses did stand on the old wall; while it was a wall they kept clear of it)
    // Santa Justa's surviving east end lies inside the paving polygon (Rua Moreno, 5324).
    const santaJusta = year === 2026 && outlineSeed(o.m) === 597480991 && cells === on[STREET]
      && streets.some(s => s.id === 'terreiro-da-erva' && s.kind === 'square' && inside(s.line, ...o.m));
    // São Marcos 8085: CMC and the 71 m flat roof confirm this footprint
    // inside the nominal 7 m paving band, clear of the actual stair axis.
    const marcos = year === 2026 && outlineSeed(o.m) === 687345073 && o.floors === 1 &&
      JSON.stringify(o.ring) === '[[-149.9,-129.3],[-151.7,-132.5],[-155.8,-129.7],[-154,-126.5]]' &&
      cells === on[FREE] + on[LOW] + on[STREET] && streets.some(s => s.id === 'beco-de-sao-marcos');
    // Nogueira 13881 (1369). All 15 cells of the surviving street wall fall
    // inside the nominal 7 m street band, clear of the actual road axis.
    const nogueira = year === 2026 && o.front?.retained === 'level' && outlineSeed(o.m) === 1802486806 &&
      JSON.stringify(o.ring) === '[[-475.2,-264.1],[-483.4,-253.1],[-483,-252.8],[-474.8,-263.8]]' &&
      cells === on[FREE] + on[LOW] + on[STREET] && streets.some(s => s.id === 'rua-da-nogueira');
    // Rua das Flores 21-23 (7876), 3.7 m wide: it shares both long walls exactly, only the grid lays them over each other.
    const flores = year >= 1873 && outlineSeed(o.m) === 78996869;
    // The low house at the end of the Marianos (2279): the hospital is kept free as a rectangle, wider there than its walls.
    const mariano = year === 2026 && Math.hypot(o.m[0] - 332.05, o.m[1] - 652.44) < 0.1;
    // Rua de Dom João (2671, ticket 692): the street goes through the ground floor of this house.
    // The café of Praça da República (2344) stands on the paving laid round it (`praca-da-republica-garden-end`).
    const over = year === 2026 && [1689169890, 1749045585].includes(outlineSeed(o.m));
    if (!cells || named > cells * (mariano ? 0.35 : 0.25) || (!santaJusta && !marcos && !nogueira && !over && cells - on[FREE] - on[LOW] > cells * (sure ? 0.6 : 0.4)) || wall > cells * (year < 1873 && !known ? 0 : 0.25)) continue;
    if (marcos && !o.front) o = { ...o, edge: 3, front: { from: 2026, wall: 'white', ground: 'd', roof: 'flat',
      sides: Object.fromEntries([1, 2, 3].map(i => [i, { ground: '-', rows: [] }])),
      profile: { eaves: 70.99, ridge: 70.99, fullDepth: true } } };
    if (santaJusta) o = { ...o, edge: 5, front: { from: 2026, wall: 'white', ground: '-', roof: 'gable',
      sides: Object.fromEntries([1, 2, 3, 4, 5].map(i => [i, { ground: '-', rows: [] }])) } };
    // the streets' widths are not as true as the houses, but none may shut a street or stand in another house
    if ((!over && on[MIDWAY] * cell * cell > (sure ? Math.max(2, cells * cell * cell * 0.1) : 2)) || on[HOUSE] > cells * (flores ? 0.2 : 0.12)) continue;
    // its front: the side on a street, the nearer and the longer the better; where a face was seen from a street, the side on that one
    const its = o.on ? streets.filter((s) => streetKey(s.id) === o.on) : [], looks = (x, z, nx, nz) => { for (let d = 0.6; its.length && d < 12; d += 0.6) { const u = x + nx * d, v = z + nz * d; if (its.some((s) => s.kind === 'square' ? inside(s.line, u, v) : s.line.some((b, k) => k && offLine([u, v], s.line[k - 1], b) < s.width / 2 + 0.6))) return true; if (grid.at(u, v) === HOUSE) return false; } return false; };
    let best = -Infinity, first = 0, lane = false;
    // an earlier year that has the front of today (data/same-fronts.json) keeps its wall and its outline too
    const surveyed = year === 2026 || isSame(outlineSeed(o.m), year);
    o.ring.forEach((p, i) => {
      const r = o.ring[(i + 1) % o.ring.length], l = Math.hypot(r[0] - p[0], r[1] - p[1]), nx = -(r[1] - p[1]) / l, nz = (r[0] - p[0]) / l, x = (p[0] + r[0]) / 2, z = (p[1] + r[1]) / 2;
      // (the wall appointed for the front of today stands for it however narrow: two gateposts, a cut corner with the door, ticket 1327)
      if (l < 2 && !(surveyed && i === o.edge)) return;
      let score = Math.min(l, 14) * 0.25, street = false; for (const [k, d] of [0.6, 1.5, 2.5, 4, 6].entries()) { const c = grid.at(x + nx * d, z + nz * d); if (onStreet(c)) { score += 12 - k * 2; street = true; break; } if (c === HOUSE || c === BUILDING) { score -= 3; break; } }
      if (looks(x, z, nx, nz)) { score += 20; street = true; }
      // A long return can also look across its lane towards the named square.
      // Prefer the wall on that square itself for an observed present-day front.
      if (surveyed && o.front && o.edge == null && its.some(s => s.kind === 'square' && inside(s.line, x + nx * 0.6, z + nz * 0.6))) score += 12;
      if (i === o.edge || (known && PASSAGE[outlineSeed(o.m)]?.every((v, k) => v === p[k]))) { score += 60; street = true; }
      if (score > best) { best = score; first = i; lane = street; }
    });
    if (year < 1873 && !lane && !out && !known) continue; // what stands in a yard today says nothing of then
    // a front drawn for one wall of the house stays on it, whatever width its street is given (frontWalls.mjs)
    // (a module that appoints the wall itself came after that list)
    const held = surveyed && o.edge == null ? frontWall(outlineSeed(o.m), o.ring) : null; if (held) { first = held.first; lane = true; }
    // a house measured by hand stays on the outline of its survey, the same wall in front (surveys.mjs)
    let kept = surveyed ? measuredPlan(measured.get(outlineSeed(o.m)), o.ring) : null;
    // (but a module that appoints another wall came after that survey: the same outline, its own wall first, ticket 1327)
    if (kept && o.edge != null && o.front?.from === 2026) { const far = (k) => Math.hypot(kept[k][0] - o.ring[o.edge][0], kept[k][1] - o.ring[o.edge][1]), k = kept.reduce((n, _, i) => far(i) < far(n) ? i : n, 0); kept = [...kept.slice(k), ...kept.slice(0, k)]; }
    const ring = kept ?? [...o.ring.slice(first), ...o.ring.slice(0, first)].map((p) => [...p]), [a, b] = ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
    // Keep both generations of surveyed fronts on their measured outlines
    // today. Pushing just the older records into the pavement opens spurious
    // side windows where two party walls should meet. Leave earlier years alone.
    // A row set out as it was built (carmona1960.mjs) had front gardens: it keeps its line.
    if (lane && !kept && !o.asBuilt && !(year === 2026 && o.front) && o.front?.from !== 2026) {
      const gap = (t) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; for (let g = 0; g <= 3; g += 0.25) { const c = grid.at(x + nx * (g + 0.1), z + nz * (g + 0.1)); if (onStreet(c)) return g; if (c !== FREE) return 0; } return 0; }, g = held?.out ?? Math.min(gap(0.1), gap(0.5), gap(0.9));
      if (g > 0) for (const p of [a, b]) { p[0] += nx * g; p[1] += nz * g; }
    }
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), d = Math.max(...ring.map((p) => (a[0] - p[0]) * nx + (a[1] - p[1]) * nz)), seed = seedAt(...o.m, 7), t = throwOf(seed, 60), [lo, hi] = quarter.floors;
    // what was seen in the street goes before the map; a front on the lower street has the storeys of that side
    // after 1934 a house that stands keeps the storeys counted on it since, also where a street of that year cuts its plot and it is laid out anew
    if (was && !other && !o.asBuilt && year > 1934 && o.built <= year) { const floors = carry(was, quarter).floors; if (floors !== o.floors) o = { ...o, floors, seen: undefined }; }
    if (o.seen && o.built <= year) { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, floors = o.front?.reverse ? o.seen.down : storeysSeen(o.seen, ground(x - nx * d, z - nz * d) - ground(x, z)); if (floors !== o.floors) o = { ...o, floors }; }
    const share = year < 1873 ? shared(o.m, quarter, seed) : null, floors = share ? Math.min(share, o.floors) : year < 1873 ? Math.max(o.built <= year ? Math.min(lo, o.floors) : lo, Math.min(hi, o.floors - (plot && throwOf(seed, 62) < 0.6 ? 1 : 0))) : o.stood && other ? Math.min(o.floors, low, Math.max(3, hi)) : year < 1950 ? Math.min(o.floors, 5) : o.floors;
    // (a house that is laid out anew here keeps its front of today as well, if data/same-fronts.json has it)
    // (the front counts the walls of today's plot: on a plot of other corners it has no place)
    const again = was && !other && was.outline?.length === ring.length && isSame(seed, year), faced = (again ? sameFront(seed, year, was.front) : undefined) ?? (o.front?.today ? noted.get(seed) : o.front);
    const h = { at: [round((a[0] + b[0]) / 2), round((a[1] + b[1]) / 2)], turn: round(degrees(nx, nz), 10), w: round(w), d: round(d), floor: 0, foot: 0, floors: coutinhos ? year < 1880 ? 3 : 4 : floors, seed, kind: o.use && year >= 1900 ? o.use : o.size > 230 && (floors < 4 || coutinhos) && (year >= o.manner ? o.manner : o.built) < 1874 ? 'palace' : lane && quarter.kind === 'town' && floors > 1 && t < 0.62 ? 'shop' : 'house', outline: ring.map((p) => p.map((v) => round(v, 10))), ...(!other && !o.asBuilt && after?.year === 2026 && year >= 1934 ? { stands: true } : {}), ...(o.asBuilt ? { asBuilt: true } : {}), ...(again ? asSurveyed(seed, year) : {}), ...(other ? {} : { built: o.built, ...(o.age ? { age: o.age } : {}), ...(year >= o.manner ? { manner: o.manner } : {}), ...(faced && year >= FACED ? { front: faced } : {}) }) };
    // (no floor more than it is said to have: a high hill behind covers its back wall)
    settle(h, ring, Math.max(h.floors, o.floors)); mark(ring); houses.push(h); if (inside(quarter.outline, ...o.m)) taken[q]++;
  }
  /** How far back from its front a new plot may go here, m: as the black of the plan does; where that does not reach, today's outlines are all there is, if there are any. */
  function openTo(s, most) {
    if (quarters[s.q].surveyed) return Infinity; // (drawn after a better plan than that one, which lies some metres off here)
    if (blocks && blocks(s.x + s.nx * 2, s.z + s.nz * 2) >= 0) {
      let first = 0, last = 0;
      for (let d = 0.5; d < most; d++) {
        const x = s.x + s.nx * d, z = s.z + s.nz * d;
        // black that goes on into a named building is that building's own, a few metres off its place
        if (first && d - first < 14 && grid.at(x, z) === BUILDING) return 0;
        if (blocks(x, z) === 1) { first ||= d; last = d; } else if (first ? d - last > 2.5 : d > 5) break;
      }
      return first && last - first > 1.5 ? last + 1.5 : 0;
    }
    return year < 1873 || (year < 1945 && taken[s.q] < 5) ? Infinity : 0;
  }
  // (before a church's door the way is clear, but for the houses of the map: whoever comes up sees it)
  for (const m of monuments) if (CHURCH.test(m.kind)) { const a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), h = Math.min(6, m.size[0] / 2), far = /^se[NV]/.test(m.kind) ? 22 : 14, at = (u, v) => [m.at[0] + oz * u + ox * v, m.at[1] - ox * u + oz * v]; grid.each([at(-h, 0), at(h, 0), at(h, far), at(-h, far)], (k) => { if (what[k] === FREE) what[k] = BUILDING; }); }
  const earlyRings = [];
  const crossesPlot = ring => earlyRings.some(early => overlapsPlot(ring, early));
  // From each side of the door the way to the new street must be clear of walls and buildings.
  function clearFront(was) {
    const a = was.turn * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a);
    const clear = t => {
      for (let d = 0.3; d < 4; d += 0.25) {
        const c = grid.at(was.at[0] - nz * t * was.w + nx * d, was.at[1] + nx * t * was.w + nz * d);
        if (onStreet(c)) return true;
        if (c !== FREE) return false;
      }
      return false;
    };
    return [-0.4, 0, 0.4].every(clear);
  }
  // Keep the earlier boundary only. Fit a new house, its door, floors and neighbours to the new town.
  if (year === 1000 && after?.year === 650) for (const { h: was, plot650 } of inheritedPlots(after, streets)) {
    const ring = footOf(was), quarter = quarters[quarterOf(...middle(ring))];
    if (!quarter?.built || quarter.kind === 'farms' || !stillFree(was, ring, 0) || crossesPlot(ring) || !clearFront(was)) continue;
    const { at, turn, w, d, seed, outline } = was;
    const kind = sortOf(year, w, d, quarter, false, throwOf(seed, 60));
    const h = { at, turn, w, d, seed, kind, plot650, floors: 1, ...(outline ? { outline } : {}) };
    if (!settle(h, ring, 3) || Math.abs(h.floor - was.floor) > 1.5 || h.floor - h.foot > 4) continue;
    earlyRings.push(ring);
    mark(ring);
    houses.push(h);
  }
  // the plots that were made up for the later year; where the town was built less closely then (`keep`), some of them were gardens still, and stay free of houses
  const assumedGardens = [];
  // A footprint shared by both bounding models is a better candidate for
  // 1395 than a random garden or a speculative subdivision. Still check
  // street access, clearance and grade on the actual 1395 terrain.
  const earlier = year === 1395 && now.previous ? new Map(now.previous.houses.map(h => [h.seed, h])) : null;
  // In 1500 the plots reviewed against 1185, and the lots of the Tombo of 1532, stand first (data/plots-1500.json).
  const reviewed = [], firm = new Set();
  if (year === 1500 && after) for (const was of now.reviewed1500 ?? []) {
    const ring = ringOf(was), quarter = quarters[quarterOf(...middle(ring))];
    // (the way to its door was looked at in the review; a street drawn anew may take a strip of the plot: its paving is fitted to the houses afterwards)
    if (!quarter?.built || !stillFree(was, ring, 0.2)) continue;
    const h = carry(was, quarter); if (!settle(h, ring, Math.max(quarter.floors[1], 2, was.floors - 1) + 1)) continue;
    stay(h, was); if (was.plot1185 && (Math.abs(h.floor - was.floor) > 1.5 || h.floor - h.foot > 4)) continue;
    mark(ring); houses.push(h); reviewed.push(ring); firm.add(h.seed);
  }
  for (const was of later) {
    if (known.has(was.seed) || firm.has(was.seed) || (was.built && was.built > year)) continue;
    const ring = ringOf(was), m = middle(ring), q = quarterOf(...m), quarter = quarters[q]; if (!quarter || !quarter.built) continue;
    // The town's register of 1532 has fronts of 3.85 m in the middle: the broader ones of later years stand on two or three of the old narrow plots.
    const old = earlier?.get(was.seed);
    const shared = old && old.at[0] === was.at[0] && old.at[1] === was.at[1] && old.w === was.w && old.d === was.d && old.turn === was.turn;
    const parts = !shared && year < 1560 && quarter.kind === 'town' && ring.length === 4 ? Math.max(1, Math.round(was.w / (quarter.plot[0] * 1.08))) : 1, along = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const farm = quarter.kind === 'farms', size = Math.abs(area(ring)) / parts; if ((farm && was.kind !== 'farm') || size > quarter.plot[0] * quarter.plot[1] * 3.2 || !stillFree(was, ring) || !facing(was, farm ? 12 : 5)) continue;
    if (reviewed.length && reviewed.some((r) => overlapsPlot(r, ring))) continue;
    if (!shared && throwOf(was.seed, 63) > (keep?.[q] ?? 1)) {
      grid.each(ring, k => {
        if (what[k] !== FREE) return;
        if (year === 1500) assumedGardens.push(k);
        what[k] = FAR;
      });
      continue;
    }
    for (let j = 0; j < parts; j++) {
      const own = parts < 2 ? ring : [along(ring[0], ring[1], j / parts), along(ring[0], ring[1], (j + 1) / parts), along(ring[3], ring[2], (j + 1) / parts), along(ring[3], ring[2], j / parts)], front = parts < 2 ? was.at : along(own[0], own[1], 0.5).map((v) => round(v));
      const it = parts < 2 ? was : { ...was, at: front, w: round(was.w / parts), seed: j ? seedAt(...own[0], 71) : was.seed, ...(was.outline ? { outline: own.map((v) => v.map((c) => round(c))) } : {}) };
      const h = carry(it, quarter); if (!settle(h, own, Math.max(quarter.floors[1], 2, was.floors - 1) + 1)) continue;
      stay(h, was); mark(own); houses.push(h);
    }
  }
  // In 1185 the lots taken from 1500 already stand. Only reuse clear ground on a surviving street.
  // Leave the baseline counts and the 1500 retention pass alone. Count these lots in both infill passes.
  if (year === 1185 && now.previous?.year === 1000 && (keep || !after)) {
    const occupied = houses.map(footOf), seeds = new Set(houses.map(h => h.seed));
    for (const { was, before, street } of kingdomPlots(now.previous, streets)) {
      const original = footOf(was);
      const parts = was.w >= 10.8 ? halvesOf(original) : [original];
      for (const [j, ring] of parts.entries()) {
        const quarter = quarters[quarterOf(...middle(ring))];
        if (!quarter?.built || quarter.kind === 'farms' || !stillFree(was, ring, 0)) continue;
        if (occupied.some(other => overlapsPlot(other, ring))) continue;
        const split = parts.length === 2, [p, q, r, s] = ring;
        const at = split ? p.map((v, i) => round((v + q[i]) / 2)) : was.at;
        const w = split ? round(Math.hypot(p[0] - q[0], p[1] - q[1])) : was.w;
        if (Math.hypot(s[0] - r[0], s[1] - r[1]) < NARROW) continue;
        const seed = split ? seedAt(...at, 1185 + j + 1) : was.seed;
        if (seeds.has(seed)) continue;
        const court = !split && was.kind === 'court';
        const plot1000 = { seed: was.seed, street: before.id, part: split ? j + 1 : 0,
          ...(was.plot650 ? { from650: true } : {}) };
        const floors = Math.min(quarter.floors[1], was.floors);
        const shop = !court && floors > 1 && quarter.kind === 'town' && street.kind === 'street' && throwOf(seed, 60) < 0.6;
        const h = { at, turn: was.turn, w, d: was.d, seed, floors, kind: court ? 'court' : shop ? 'shop' : 'house', plot1000,
          ...(split ? { outline: ring } : was.outline ? { outline: was.outline } : {}) };
        if (frontageGap(h, street) > 3 || !clearFront(h) || !settle(h, ring, 3)) continue;
        if (Math.abs(h.floor - was.floor) > 1.5 || h.floor - h.foot > 4) continue;
        seeds.add(seed);
        occupied.push(ring);
        earlyRings.push(ring);
        mark(ring);
        houses.push(h);
      }
    }
  }
  const kept = countBy(houses);
  // how much higher and lower than the street the ground behind may be, m: a low house has no cellars under it
  const [rise, drop] = year < 1300 ? [2.6, 3.2] : year < 1600 ? [2.8, 3.7] : year < 1850 ? [4.2, 5.4] : [4.6, 6.5];

  // ---- plot by plot along the streets: the squares first, then the broad streets ----
  // The 650 study follows the same sequence of plots as 100, allowing for changes in contours and reserved land.
  // Leave some plots unoccupied after sizing them, without moving the following frontages to fill each gap.
  const layoutYear = year === 650 ? 100 : year;
  const rank = (s) => (s.kind === 'square' ? 100 : { road: 6, street: 4, lane: 1, steps: 0, bridge: -99 }[s.kind]) + s.width, order = streets.filter((s) => s.kind !== 'bridge' && s.id !== 'couraca-water-path').map((s, i) => [s, i]).sort((p, q) => rank(q[0]) - rank(p[0]) || p[1] - q[1]);
  for (const [street] of order) for (const line of fronts(street)) {
    const row = samples(line), n = row.length;
    // how far back it is free at every sample, and what ends it
    for (const s of row) {
      s.q = -1; s.free = 0;
      const x = s.x + s.nx * 0.5, z = s.z + s.nz * 0.5; s.on = grid.at(x, z); if (s.on !== FREE) continue;
      s.q = quarterOf(x + s.nx * 2, z + s.nz * 2); if (s.q < 0) continue;
      const here = height(s.x, s.z), most = quarters[s.q].plot[1] * 2.2 + 12, open = openTo(s, most); let d = 0.5, c = FREE;
      for (; d < most; d += 0.5) { c = grid.at(s.x + s.nx * d, s.z + s.nz * d); if (c !== FREE) break; const up = height(s.x + s.nx * d, s.z + s.nz * d) - here; if (up > rise || up < -drop) { c = FAR; break; } if (d > open) { c = PLAN; break; } }
      s.free = d - 0.25; s.end = d >= most ? FREE : c === MIDWAY ? STREET : c;
    }
    // a gap between two named buildings is a court or a passage of theirs
    for (let i = 0; i < n; i++) if (row[i].on === FREE && row[i - 1]?.on === BUILDING) { let e = i; while (e < n && row[e].on === FREE) e++; if (row[e]?.on === BUILDING && (e - i) * STEP < 16) for (let k = i; k < e; k++) row[k].q = -1; }
    let last = -1;
    for (let i = 0; i < n;) {
      const start = row[i]; if (start.q < 0 || start.free < SHALLOW) { i++; continue; }
      let e = i; while (e + 1 < n && row[e + 1].q === start.q && row[e + 1].free >= SHALLOW && !(e > i && row[e].bend)) e++;
      const quarter = quarters[start.q], room = (e - i) * STEP, seed0 = seedAt(start.x, start.z, layoutYear), r = (k) => throwOf(seed0, k);
      if (room < NARROW) { i = e + 1; continue; }
      const farm = quarter.kind === 'farms', loose = quarter.kind === 'loose';
      if (r(0) > (farm || loose ? 1 : quarter.built) * (fill?.[start.q] ?? 1)) { i += Math.max(2, Math.round(quarter.plot[0] * mix(0.8, 1.6, r(1)) / STEP)); last = -1; continue; }
      let w = quarter.plot[0] * mix(0.74, 1.36, r(2)); if (r(3) < 0.05 && year > 1500 && !farm) w *= 1.9;
      if (room - w < quarter.plot[0] * 0.62) w = room <= quarter.plot[0] * 1.7 ? room : room / 2;
      const k = Math.min(e, i + Math.max(Math.round(NARROW / STEP), Math.round(w / STEP))), slice = row.slice(i, k + 1), free = Math.min(...slice.map((s) => s.free)), ends = slice.reduce((p, s) => s.free < p.free ? s : p).end, back = farm ? mix(2, 9, r(4)) : loose && r(5) < 0.3 && free > quarter.plot[1] + 6 ? mix(1, 3.5, r(4)) : 0;
      let d = quarter.plot[1] * mix(0.76, 1.22, r(6));
      const deep = free - back;
      if (ends === HOUSE) d = Math.min(d, deep > SHALLOW + 2.5 ? deep - mix(1.2, 2.4, r(7)) : deep - 0.1);
      else if (ends === STREET) d = deep <= d * 1.35 && r(8) < 0.75 ? deep - 0.2 : Math.min(d, deep * 0.52);
      else if (ends === PLAN) d = Math.min(deep, quarter.plot[1] * 1.8);
      else d = Math.min(d, deep - 0.4);
      if (d < SHALLOW && deep >= SHALLOW) d = Math.min(deep, SHALLOW);
      const a = row[i], b = row[k], tries = [1, 0.85, 0.7, 0.55, 0.42].flatMap((f) => [[f, false], [f, true]]); let set = null;
      for (const [f, straight] of tries) {
        const D = d * f; if (D < SHALLOW - 0.05) break;
        // its sides as the street turns, or straight back, where they would meet
        const cx = a.nx + b.nx, cz = a.nz + b.nz, m = Math.hypot(cx, cz), lean = (s) => 1 / Math.max(0.75, (s.nx * cx + s.nz * cz) / m), out = (s, v) => straight ? [s.x + cx / m * v, s.z + cz / m * v] : [s.x + s.nx * v * lean(s), s.z + s.nz * v * lean(s)];
        // seen from the street: the houses are on the line's right hand, so its left end is the far one
        const ring = [out(b, back), out(a, back), out(a, back + D), out(b, back + D)], across = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), narrow = across(ring[2], ring[3]) / across(ring[0], ring[1]);
        if (!straight && (narrow < 0.6 || narrow > 1.7)) continue;
        let bad = 0; const small = ring.map((p) => { const [mx, mz] = middle(ring), l = Math.hypot(p[0] - mx, p[1] - mz), g = Math.max(0, 1 - 0.55 / l); return [mx + (p[0] - mx) * g, mz + (p[1] - mz) * g]; });
        grid.each(small, (c) => { if (what[c] !== FREE) bad++; });
        if (bad || Math.abs(area(ring)) < 11 || (earlyRings.length && crossesPlot(ring)) || (housed.length && acrossWall(ring, housed))) continue;
        set = { ring, D }; break;
      }
      if (!set) { i += Math.max(1, Math.round(1 / STEP)); last = -1; continue; }
      const [p, q, s, u] = set.ring, W = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / W, nz = (q[0] - p[0]) / W, square = Math.max(...[[p, u], [q, s]].map(([f, g]) => Math.abs((g[0] - f[0]) * nz - (g[1] - f[1]) * nx))) < 0.12;
      let seed = seedAt(p[0], p[1], layoutYear); while (last >= 0 && seed % 10 === last % 10) seed++;
      const busy = quarter.kind === 'town' && (street.kind === 'square' || street.kind === 'street' || street.kind === 'road'), [lo, hi] = storeys([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], quarter), bias = hi > quarter.floors[1] + 1 ? 2.2 : busy ? 0.72 : 1.35, kind = sortOf(year, W, set.D, quarter, busy, throwOf(seed, 60));
      let floors = shared([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], quarter, seed) ?? Math.min(hi, lo + Math.floor((hi - lo + 1) * throwOf(seed, 61) ** bias)); if (kind === 'tower') floors = Math.max(3, floors); if (kind === 'domus' || kind === 'court') floors = 1; if (kind === 'palace') floors = Math.max(2, Math.min(3, floors)); if (farm && kind === 'farm' && year >= 1560 && year < 1950) floors = farmFloors(seed);
      if (year === 650 && floors === 2 && throwOf(seed, 81) < 0.55) floors = 1;
      const h = { at: [round((p[0] + q[0]) / 2), round((p[1] + q[1]) / 2)], turn: round(degrees(nx, nz), 10), w: round(W), d: round(set.D), floor: 0, foot: 0, floors, seed, kind, ...(square ? {} : { outline: set.ring.map((v) => v.map((c) => round(c))) }) };
      const fits = settle(h, set.ring, Math.max(hi, 2) + 1);
      if (fits && !((kind === 'domus' || kind === 'court') && h.floor - h.foot > 4)) {
        const vacancy = quarter.id === 'aeminium-road' ? 0.36 : loose ? 0.25 : 0.13;
        if (year === 650 && throwOf(seed, 82) < vacancy) {
          grid.each(set.ring, c => { if (what[c] === FREE) what[c] = FAR; });
        } else { mark(set.ring); houses.push(h); }
        last = seed;
      }
      i = k;
      if (farm || (loose && r(9) > 0.45)) { const share = Math.max(0.06, quarter.built); i += Math.round(w * (1 - share) / share * (farm ? 1 : 1.8) * mix(0.5, 1.5, r(10)) / STEP); last = -1; }
    }
  }

  // In 1500 the later evidence has priority. Recover only free ground that has a
  // frontage on the same street in 1185. Test both halves before accepting either.
  if (year === 1500 && now.previous?.year === 1185 && ((fill && keep) || !after)) {
    const seeds = new Set(houses.map(h => h.seed)), used = houses.map(footOf);
    const prior = new Map(now.reference1500.houses.map(h => [h.seed, h]));
    // A documented open yard is never available. The density pass also sets
    // aside hypothetical gardens on later lots. Only a previously recorded
    // 1185–1500 match may reclaim these, after the new proposals are settled.
    const options = [...candidates1500(now.previous, streets)];
    for (const recovering of [false, true]) {
      if (recovering) for (const k of assumedGardens) if (what[k] === FAR) what[k] = FREE;
      for (const { was, street, before } of options) {
        if (prior.has(was.seed) !== recovering) continue;
        if (seeds.has(was.seed)) continue;
        const original = footOf(was), q = quarterOf(...middle(original)), quarter = quarters[q];
        if (!quarter?.built || quarter.kind === 'farms' || !stillFree(was, original, 0) || !clearFront(was)) continue;
        if (used.some(r => overlapsPlot(r, original))) continue;
        const restore = prior.get(was.seed);
        if (restore && (restore.w !== was.w || restore.d !== was.d)) continue;
        if (!restore && original.length !== 4) continue;
        const split = !restore && quarter.kind === 'town' && was.w >= 2 * quarter.plot[0];
        const parts = split ? halvesOf(original) : [original], proposed = [];
        for (const [j, ring] of parts.entries()) {
          const [p, r, u, v] = ring, at = split ? p.map((c, i) => round((c + r[i]) / 2)) : was.at;
          const w = split ? round(Math.hypot(p[0] - r[0], p[1] - r[1])) : was.w;
          if (w < NARROW || Math.hypot(u[0] - v[0], u[1] - v[1]) < NARROW || quarterOf(...middle(ring)) !== q) break;
          const seed = split ? seedAt(...at, 1501 + j) : was.seed;
          const floors = Math.max(was.floors, restore?.floors ?? quarter.floors[0]);
          const h = { at, turn: was.turn, w, d: was.d, seed, floors, kind: split ? 'house' : was.kind,
            plot1185: { seed: was.seed, street: before.id, part: split ? j + 1 : 0, ...(restore ? { restored: true } : {}) },
            ...(split ? { outline: ring } : was.outline ? { outline: was.outline } : {}) };
          if (seeds.has(seed) || frontageGap(h, street) > 3 || !clearFront(h) || !settle(h, ring, 3)) break;
          if (Math.abs(h.floor - was.floor) > 1.5 || h.floor - h.foot > 4) break;
          proposed.push(h);
        }
        if (proposed.length !== parts.length) continue;
        for (const [i, h] of proposed.entries()) {
          mark(parts[i]);
          seeds.add(h.seed);
          used.push(parts[i]);
          houses.push(h);
        }
      }
    }
    for (const k of assumedGardens) if (what[k] === FREE) what[k] = FAR;
  }

  /** A square laid as a monument (Praça da República in 2026): no house is put on it, but it lies flat and hides no wall. */
  const pavings = monuments.filter((m) => m.paving && m.look?.snug && m.outline && m.size[2] <= 0.7).map((m) => m.outline), built = pavings.length ? boxes.filter((b) => !pavings.includes(b)) : boxes;
  const onPaving = (x, z) => pavings.some((b) => inside(b, x, z)) && !built.some((b) => inside(b, x, z));
  /** The grid as a house there sees it: what is only kept free round a named building, or before a church, is open ground; the building itself is not. */
  const seenFrom = ([x0, z0]) => { const near = built.filter((b) => b.some(([x, z]) => Math.hypot(x - x0, z - z0) < 160)); return { whose: grid.whose, at: (x, z) => { const c = grid.at(x, z); return c === BUILDING && !near.some((b) => inside(b, x, z)) ? FREE : c; } }; };
  // who stands wall to wall with whom
  for (const [i, h] of houses.entries()) {
    const ring = sidesAsDrawn(h, rings[i]), hand = outwards(ring), a = h.turn * Math.PI / 180, fx = Math.sin(a), fz = -Math.cos(a), seen = [[0, 0], [0, 0]], hard = [0, 0], view = seenFrom(h.at);
    // settle() measured a house walked the other way behind its front wall: its floor goes by the street before its door (one that keeps the floor of a later year, only where that is as far off as stay() allows)
    if (ring !== rings[i]) { const { floor, foot } = seat(h, ring); if (!stayed.has(h) || floor - h.floor >= 0.75 || h.floor - floor >= 0.45) Object.assign(h, { floor, foot }); }
    ring.forEach((p, k) => {
      const q = ring[(k + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (k === 0 || l < 0.5) return;
      const nx = -hand * (q[1] - p[1]) / l, nz = hand * (q[0] - p[0]) / l, out = nx * fx + nz * fz; if (out > 0.75 || out < -0.6) return;
      const to = seen[nx * fz - nz * fx > 0 ? 1 : 0];
      for (const t of [0.12, 0.3, 0.5, 0.7]) { const x = p[0] + (q[0] - p[0]) * t + nx * 0.7, z = p[1] + (q[1] - p[1]) * t + nz * 0.7, c = grid.at(x, z); to[1] += l; if (c === BUILDING || (c === HOUSE && grid.whose(x, z) !== i + 1)) to[0] += l; if (c === HOUSE ? grid.whose(x, z) !== i + 1 : view.at(x, z) === BUILDING || view.at(x + nx * 0.6, z + nz * 0.6) === BUILDING) hard[to === seen[1] ? 1 : 0] += l; }
    });
    h.joined = seen.map(([on, of]) => of > 0 && on / of >= 0.5);
    // a narrow house alone is a low one, unless a hill behind it has raised it
    const least = ordered(h.at, h.seed); h.floors = Math.max(least, h.floors);
    if (year > 1100 && !h.built && h.floors > Math.max(2, least) && h.w < 9 && h.kind !== 'tower' && !h.joined[0] && !h.joined[1]) { const low = Math.max(2, least, h.floors - 2); if (Math.max(...ring.map((p) => ground(...p))) < h.floor + low * 2.7 - 0.9) h.floors = low; }
    // (beside the strip kept free round a church no wall leans on it: that side is seen)
    h.joined = seen.map(([, of], k) => of > 0 && hard[k] / of >= 0.5);
    // A lower neighbour or terrace need not cover the upper part of a gable.
    if (h.front?.end && year >= h.front.from) h.joined[h.front.end === 'right' ? 1 : 0] = false;
  }
  // which of its other sides stand on a street or a square too: those are fronts as well (lib/town/houses.ts)
  for (const [i, h] of houses.entries()) {
    const open = openSides(sidesAsDrawn(h, rings[i]), h.turn, seenFrom(h.at), i + 1);
    // Narrow alleys can be lost on the street grid. Keep any known limits of the exposed span.
    if ((h.front?.sides || h.front?.reverse?.edge != null) && year >= (h.front.from ?? 2026)) {
      const observed = Object.keys(h.front.sides ?? {}).map(Number);
      if (h.front.reverse?.edge != null) observed.push(h.front.reverse.edge);
      for (const k of observed) {
        if (k > 0 && k < rings[i].length && !open.some(o => (typeof o === 'number' ? o : o[0]) === k)) open.push(k);
      }
    }
    if (open.length) h.open = open;
  }
  // how the land meets its walls: what the slope covers has no window there, and a door over it has steps (lib/town/houses.ts)
  const tenth = (v) => Math.round(v * 10) / 10;
  // a town is not rebuilt at once: some houses of the quarters that stood in 1500 (`before`) keep their old fronts. How many is a guess: a third in 1660; hardly any
  // in 1777, when neither the profile of the Couraca de Lisboa (24 houses) nor the drawing of the Praca de Sansao (5) has one. Whoever has it in 1777 had it in 1660.
  const old = (now.before ?? []).filter((q) => q.kind !== 'farms'); if (old.length) for (const h of houses) if (!h.built && (h.kind === 'house' || h.kind === 'shop') && throwOf(h.seed, 97) < (year < 1600 ? 0.7 : year < 1700 ? 0.35 : 0.05) && old.some((q) => inside(q.outline, ...h.at))) h.old = true;
  for (const [i, h] of houses.entries()) {
    const ring = sidesAsDrawn(h, rings[i]), hand = outwards(ring), other = (x, z) => { const c = grid.at(x, z); return (c === BUILDING && !onPaving(x, z)) || c === WALL || (c === HOUSE && grid.whose(x, z) !== i + 1); };
    // at each corner; and where the land between two of them does not run straight, every two metres, half a metre before the wall
    const over = ring.map((p, k) => {
      const q = ring[(k + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -hand * (q[1] - p[1]) / l, nz = hand * (q[0] - p[0]) / l, n = Math.max(1, Math.round(l / 2)), at = (t, out) => tenth(drawn(p[0] + (q[0] - p[0]) * t + nx * out, p[1] + (q[1] - p[1]) * t + nz * out) - h.floor);
      const a = at(0, 0), b = at(1, 0); if (n < 2 || other((p[0] + q[0]) / 2 + nx * 0.7, (p[1] + q[1]) / 2 + nz * 0.7)) return a;
      const all = [a, ...Array.from({ length: n - 1 }, (_, m) => at((m + 1) / n, 0.5))]; return all.every((v, m) => Math.abs(v - a - (b - a) * m / n) < 0.25) ? a : all;
    });
    if (!over.some((v) => typeof v !== 'number' || Math.abs(v + 0.1) > 0.25)) continue;
    h.land = over;
    // how far the steps before its door may come out: over what lies before the street, and a third of the street
    const [p, q] = ring, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -hand * (q[1] - p[1]) / l, nz = hand * (q[0] - p[0]) / l, front = [].concat(over[0], over[1]).slice(0, Array.isArray(over[0]) ? over[0].length + 1 : 2); if (Math.min(...front) > -0.3) continue;
    let room = ROOM; const door = doorOf(h, year, h.outline ? l : h.w) / l + 0.5; for (const t of [door - 0.9 / l, door, door + 0.9 / l]) {
      let from = -1, to = 0, end = 0; for (let d = 0.3; d < 14; d += 0.2) { const x = p[0] + (q[0] - p[0]) * t + nx * d, z = p[1] + (q[1] - p[1]) * t + nz * d; if (other(x, z)) break; end = d; const on = onStreet(grid.at(x, z)); if (on && from < 0) from = d; if (on) to = d; else if (from >= 0) break; }
      room = Math.min(room, from < 0 ? end / 3 : (from > 0.4 ? from : 0) + (to - (from > 0.4 ? from : 0)) / 3);
    }
    if (room < ROOM) h.room = tenth(room);
  }
  // the shops nearest to the baths sell hot food (at Conimbriga the two eating houses that were dug up are both next to baths)
  if (year < 600) for (const m of monuments) if (m.kind === 'romanBaths') for (const h of houses.filter((it) => it.kind === 'taberna').map((it) => ({ it, away: Math.hypot(it.at[0] - m.at[0], it.at[1] - m.at[1]) })).filter(({ away }) => away < 130).sort((a, b) => a.away - b.away).slice(0, 5)) h.it.kind = 'popina';
  return { houses, kept, all: countBy(houses) };
}
