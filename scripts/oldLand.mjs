// The land about Aeminium as it was near AD 100, out of today's heights and what the books say of the old ones
// (sites/coimbra-timeline/plan.md, stage 2). Everything is in metres east and SOUTH of the forum, heights over the sea.
//
// Three things have changed the shape of the land since:
// - The Mondego has laid down some fifteen metres of sand and mud. Its water at Coimbra stood 2–3 m over the sea at the
//   beginning of our era (Loureiro, after Rossa 2001; here 3.5 m, A CHOICE within the 2 to 6 m that the finds allow, for no deposit of
//   the river has a date of its own), 9.9 m in 1513 and 15 m in 1872 (Alarcão 2012, p. 90); the sea came up to about Taveiro.
// - The town has built over its own hill. How that lay without the houses is in Alarcão's plan of the eleventh century (Portvgalia 42,
//   2021, fig. 5: contours every 5 m), taken off by hand into old/hill.bin.gz. Where the ground is known to have stood in each year, by digs,
//   old town surveys and today's laser measurement, is in old/levels.json, and puts it right.
// - Banks, cuttings, houses and trees stand in today's data: it is a picture of the tops of things, a point every 30 m. Round the town a laser survey of the bare ground
//   takes its place (old/levels.json too).
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { plainIn, waterIn } from '../lib/town/years.ts';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const read = (name) => readFileSync(new URL(`old/${name}`, import.meta.url));
const old = JSON.parse(read('old.json').toString()), table = JSON.parse(read('levels.json').toString());

/**
 * Along the river from the sea to the gorge: the place, then its summer water in AD 100, the plain beside it then, and
 * the plain today. The town's figures lean on the books: the water a little over Loureiro's 2 to 3 m, the plain the top of the river's own gravel under the convent of
 * S. Domingos, 8.2 to 10.2 m (Almeida, Silva, Dias, Perpétuo 2013, fig. 5; today's street there is at 20). The sea's are nought; between them, and up to the
 * gorge where the bed is rock, A GUESS of even fall.
 * From the town's weir on, up and down, two more: the summer water about 1934, and since the weir of 1981. At the railway bridge (-1467, -1000) the first is 11.9 m, 3.6 m under the town's: 11 to 11.5 in 1872, 13 in
 * high water about 1925, off photographs on spans of 43 m (dossiers/mondego-level.md); between the two an even fall, though an older weir stood about there by 1942. Below the weir the second is the laser's. Portela, before: 21 m, off two photographs of its two bridges (1912-40), whose decks the
 * laser of 2024 has at 31.3 and 42.9 m; between it and the town an even fall. Since: the weir's pool, by the laser level to within 0.2 m from the weir to past Portela. Further up A GUESS.
 */
export const VALLEY = [
  [-8.8557, 40.1460, 0, 0.6, 1.2], [-8.7962, 40.1181, 0, 0.6, 1.5], [-8.7257, 40.1482, 0, 0.7, 2.4], [-8.6838, 40.1500, 0, 0.8, 3], [-8.6509, 40.1605, 0, 1, 4], [-8.6169, 40.1835, 0.05, 1.3, 4],
  [-8.5880, 40.1912, 0.25, 1.9, 4.8], [-8.5420, 40.2006, 0.8, 3.2, 7], [-8.5120, 40.2126, 1.4, 4.8, 9], [-8.4907, 40.2153, 1.9, 5.8, 10.8], [-8.4648, 40.2198, 2.6, 7, 13, 10.6, 10.2], [-8.4536, 40.2201, 2.8, 7.4, 14.6, 11.2, 10.8],
  [-8.44298, 40.21812, 3, 7.9, 16, 11.9, 12], [-8.4400, 40.2150, 3.2, 8, 16.5, 12.9, 12.4], [-8.4325, 40.2070, 3.5, 8.6, 18.5, 15.5, 18], [-8.4242, 40.1957, 4, 9.2, 19.6, 17.1, 18], [-8.4224, 40.1833, 4.7, 10, 21, 18.6, 18], [-8.4144, 40.1783, 5.3, 10.6, 22, 19.5, 18], [-8.4049, 40.1799, 5.9, 11.2, 23, 20.4, 18], [-8.3930, 40.1869, 6.9, 12.4, 23.6, 21.5, 18],
  [-8.3677, 40.1995, 10.5, 17, 30, 24, 21.5], [-8.3470, 40.2107, 16, 23, 34, 29, 28], [-8.3204, 40.2344, 25, 32, 39], [-8.2795, 40.2552, 31, 37, 39.5], [-8.2747, 40.2689, 34, 40, 40],
];

/**
 * The river's arms below the town, all from where today's weir stands. The southern and the middle one are off Alarcão's map
 * (fig. 1), the northern one is the bed the maps still call Rio Velho, which it follows on his map too. The widths are A GUESS.
 */
const [, , ...southern] = old.arms.south, [, , ...middle] = old.arms.middle, weir = [-1080, -620];
/** The weir of 1981, from bank to bank, and how far below it (over 0) or above it a place lies, m. Under it the water stands at 12.4 m and falls 1.35 m in a kilometre, over it at 18 (laser survey of 2024). */
const DAM = [[-1156, -775], [-1327.5, -642.5]], belowDam = (x, y) => { const [[a, b], [c, d]] = DAM; return ((x - a) * (b - d) + (y - b) * (c - a)) / Math.hypot(c - a, d - b); };
const dammed = (x, y, water) => { const s = belowDam(x, y); return s > 0 ? Math.min(water, 12.4 - 1.35 * Math.min(1, s / 1000)) : Math.max(water, 18); };
/** 0..1: where the river of our time runs under the weir between steep banks, as the survey of 2024 has them for 1.5 km down. */
const walled = (x, y) => { const s = belowDam(x, y); return s > 0 ? 1 - smooth(1500, 2500, s) : 0; };
/** m round a measured height */
const DUG_REACH = 26;
const RIO_VELHO = [[-1637, -1735], [-1779, -1880], [-1931, -2052], [-2145, -2382], [-2298, -2543], [-2447, -2798], [-2561, -2951], [-2733, -3100], [-2971, -3214], [-3323, -3273], [-3640, -3359], [-3824, -3392], [-3940, -3310], [-4092, -3160], [-4280, -2987], [-4434, -2828], [-4704, -2701], [-4933, -2731], [-5187, -2853]];
const ARMS = [
  { width: 150, points: [weir, [-1290, -800], [-1580, -960], ...southern] },
  { width: 110, points: [weir, [-1240, -900], [-1420, -1330], ...RIO_VELHO, ...old.arms.north.slice(6)] },
  { width: 70, points: [[-1674, -986], [-1911, -1401], ...middle] },
];

/** The year most is known of before the works of the 1940s: what is the same in all the years before it is taken from it. */
const FULLEST = 1934;
/** `year`: the river has laid down so much by then, and no more. */
export function oldLand(forum, year = 100) {
  const M = 6_371_008.8 * Math.PI / 180, east = (lng) => (lng - forum[0]) * M * Math.cos(forum[1] * Math.PI / 180), south = (lat) => (forum[1] - lat) * M;
  // (a place every 250 m, so that the nearest ones count together and nothing jumps in the bends)
  const line = [], wetter = (waterIn(year) - 3.5) / (15.5 - 3.5), higher = (plainIn(year) - 8.6) / (18.5 - 8.6);
  VALLEY.forEach(([lng, lat, ...rest], i) => {
    // (how far the water and the plain have come from what they were to what they are goes for all the valley as it goes for the town)
    const [water, plain, now, before = Math.max(water, now - 1), pool] = rest, p = [east(lng), south(lat), pool !== undefined && year > 1981 ? pool : mix(water, before, wetter), plain, now, mix(plain, now, higher)], q = line.at(-1);
    if (q) { const n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 250); for (let k = 1; k < n; k++) line.push(p.map((v, c) => mix(q[c], v, k / n))); }
    line.push(p);
  });
  /** The river's valley at a place: how far off it is, and what was and is there. */
  function valleyAt(x, y) {
    let away = Infinity, sum = 0; const out = [0, 0, 0, 0];
    for (const [px, py, w, p, n, y1] of line) { const d = (x - px) ** 2 + (y - py) ** 2, c = 1 / (d + 90_000) ** 2; away = Math.min(away, d); sum += c; out[0] += w * c; out[1] += p * c; out[2] += n * c; out[3] += y1 * c; }
    return [Math.sqrt(away), out[0] / sum, out[1] / sum, out[2] / sum, out[3] / sum];
  }
  // it is asked for millions of times and changes slowly: worked out every 60 m near by and every 400 m further off, once
  const NEAR = 7200, SIDE = 2 * NEAR / 60 + 2, close = new Float64Array(SIDE * SIDE * 5).fill(NaN), distant = new Map(), five = [0, 0, 0, 0, 0];
  function corner(i, j, near, share) {
    let from = close, k = ((j + NEAR / 60) * SIDE + i + NEAR / 60) * 5;
    if (!near) { const key = (j + 4096) * 8192 + i + 4096; k = 0; from = distant.get(key); if (!from) distant.set(key, from = valleyAt(i * 400, j * 400)); }
    else if (Number.isNaN(close[k])) close.set(valleyAt(i * 60, j * 60), k);
    for (let c = 0; c < 5; c++) five[c] += from[k + c] * share;
  }
  function valley(x, y) {
    const near = Math.max(Math.abs(x), Math.abs(y)) < NEAR, cell = near ? 60 : 400, u = x / cell, v = y / cell, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    five.fill(0); corner(i, j, near, (1 - a) * (1 - b)); corner(i + 1, j, near, a * (1 - b)); corner(i, j + 1, near, (1 - a) * b); corner(i + 1, j + 1, near, a * b);
    const below = year > 1981 && near ? walled(x, y) : 0;
    return { away: five[0], water: year > 1981 && near ? dammed(x, y, five[1]) : five[1], /** the water the land beside is wet from: under the weir the river runs deep between its banks, and they do not go down with it */ damp: below ? mix(five[1], five[4] - 0.66, below) : undefined, first: five[2], today: five[3], plain: five[4] };
  }
  /** How much of today's height the river has laid down since this year: on the plain all it has risen by, on the slopes above it less and less. */
  function since(h, at) {
    const fill = (at.today - at.first) * (1 - smooth(5000, 8000, at.away));
    return fill <= 0 ? 0 : fill * (1 - smooth(0, 1.9 * fill + 6, h - at.today)) * (1 - Math.min(1, (at.plain - at.first) / (at.today - at.first)));
  }
  /** Today's height `h` without that; near the town not `h` but the laser's better one. */
  function unfilled(x, y, h, at = valley(x, y)) {
    const counts = laserCounts(x, y), far = counts < 1 ? risen(h - since(h, at), at) + carried(x, y) : 0;
    return counts > 0 ? mix(far, measured(x, y, at), counts) : far;
  }
  /**
   * Where the laser's survey ends, at its north, east and south edge, the relief of 30 m that goes on from there is up to 30 m off beside it (the spur over the river at 2480, 2420 is 22 m
   * too low in it, and stood cut off like a quarry). So what the two differ by at the edge is carried on outwards, over ever more of the edge, and dies away in `CARRY` m.
   * `coarse(x, y)` is that relief as `unfilled` is given it.
   */
  const CARRY = 320; let carried = () => 0;
  function carry(coarse) {
    const { cell, wide, high } = laser, x0 = laser.x + 2 * cell, y0 = laser.z + 2 * cell, x1 = laser.x + (wide - 4) * cell, y1 = laser.z + (high - 4) * cell, inner = 6 * cell;
    const side = (from, n, place) => { const sum = new Float64Array(n + 1); for (let k = 0; k < n; k++) { const [x, y] = place(from + k * cell), at = valley(x, y), h = coarse(x, y); sum[k + 1] = sum[k] + measured(x, y, at) - risen(h - since(h, at), at); }
      // (the mean of so much of the edge, and no jump where a point more comes in: `half` is never less than two cells)
      const upTo = (t) => { const i = Math.min(n - 1, Math.floor(t)); return sum[i] + (sum[i + 1] - sum[i]) * (t - i); };
      return (v, half) => { const at = (w) => Math.max(0, Math.min(n, (w - from) / cell + 0.5)), a = Math.min(at(v - half), n - 1), b = Math.max(at(v + half), a + 1); return (upTo(b) - upTo(a)) / (b - a); }; };
    const nx = Math.round((x1 - x0) / cell) + 1, ny = Math.round((y1 - y0) / cell) + 1, north = side(x0, nx, (x) => [x, y0]), south = side(x0, nx, (x) => [x, y1]), east = side(y0, ny, (y) => [x1, y]);
    carried = (x, y) => {
      const n = y0 - y, s = y - y1, e = x - x1, far = Math.hypot(Math.max(0, n, s), Math.max(0, e)); if (far >= CARRY || Math.max(n, s, e) <= -inner) return 0;
      const a = Math.max(0, n + inner), b = Math.max(0, s + inner), c = Math.max(0, e + inner), half = 24 + far / 2;
      return ((a && a * north(x, half)) + (b && b * south(x, half)) + (c && c * east(y, half))) / (a + b + c) * (1 - smooth(0, CARRY, far)) * smooth(laser.x, laser.x + CARRY, x);
    };
  }
  /** The first height, or where the river has covered it by this year, its plain. */
  function risen(h, at) {
    if (at.plain - at.first < 0.05 || at.away > 8000 || h > at.plain + 15) return h;
    return mix(h + 1.3 * Math.log1p(Math.exp((at.plain - h) / 1.3)), h, smooth(5000, 8000, at.away));
  }

  // ---- today's bare ground, by laser ----
  // The state's laser survey of 2024 (old/levels.json, `laser`: the mean ground of every 12 m, houses and trees off) is within some 0.2 m where the data of 30 m is
  // 1.4 m off, and by the slopes 5. It is the ground of every year but where the town has made it anew since: of what lay there before it says nothing. Till then that is
  // Alarcão's (`works` whose `before` is "contours"), or it goes evenly from one side of the outline to the other ("rim"), or is the even plain ("plain").
  const { levels: known, works, laser } = table, within = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  // (tenths of a metre more than the one before it, the low bytes of all, then the high ones)
  const tenths = (packed, wide, count) => { const bytes = gunzipSync(Buffer.from(packed, 'base64')), out = new Int32Array(count); for (let k = 0; k < count; k++) out[k] = (k ? out[k % wide ? k - 1 : k - wide] : 0) + ((bytes[k] | bytes[count + k] << 8) << 16 >> 16); return out; };
  const cells = laser.wide * laser.high, spots = Float32Array.from(tenths(laser.heights, laser.wide, cells), (h) => h / 10);
  // Out in the wing (lib/reach.ts) the roads, cuttings, platforms and quarters are all of the time after 1945: what the ground lay higher or lower before them, reckoned from
  // what is still open round each (`laser.before`, sites/coimbra-timeline/fit/before.py): A GUESS.
  const { before } = laser;
  if (before && year < before.until) { const i = (before.x - laser.x) / laser.cell, j = (before.z - laser.z) / laser.cell; tenths(before.more, before.wide, before.wide * before.high).forEach((h, k) => { spots[(j + Math.floor(k / before.wide)) * laser.wide + i + k % before.wide] += h / 10; }); }
  /** m from a place to an outline, 0 inside it */
  const offOutline = (x, y, r) => within(x, y, r) ? 0 : toEdge(x, y, r), toEdge = (x, y, r) => Math.min(...r.map(([ax, ay], i) => { const [bx, by] = r[(i + 1) % r.length], dx = bx - ax, dy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - dx * t, y - ay - dy * t); }));
  const spot = (k) => [laser.x + k % laser.wide * laser.cell, laser.z + Math.floor(k / laser.wide) * laser.cell], tocome = (before) => works.filter((w) => w.before === before && w.years[1] > year);
  for (const { outline } of tocome('rim')) {
    const inner = Array.from(spots.keys()).filter((k) => within(...spot(k), outline));
    for (let go = 0; go < 400; go++) for (const k of inner) spots[k] += 1.7 * ((spots[k - 1] + spots[k + 1] + spots[k - laser.wide] + spots[k + laser.wide]) / 4 - spots[k]);
  }
  const spread = (all) => laidOut((x, y) => all[Math.round((y - laser.z) / laser.cell) * laser.wide + Math.round((x - laser.x) / laser.cell)], laser.x, laser.z, laser.wide, laser.high, laser.cell);
  // The plain without the dykes, the railway, the avenues and the ground of today's blocks, as far as they are not there yet: the lowest within 48 m, then the highest of those, then
  // the mean, first along the rows and then down them. (No higher than 5 m over the plain, so that the foot of a hill is not drawn out over it.)
  {
    const mean = (...all) => all.reduce((a, b) => a + b) / all.length, reach = Math.round(48 / laser.cell), tops = Float32Array.from(spots, (_, k) => valley(...spot(k)).today + 5);
    let low = spots.map((h, k) => Math.min(h, tops[k]));
    for (const pick of [Math.min, Math.max, mean, mean]) for (const down of [false, true]) low = low.map((_, k) => {
      const i = down ? Math.floor(k / laser.wide) : k % laser.wide, last = (down ? laser.high : laser.wide) - 1, go = down ? laser.wide : 1, row = [];
      for (let q = Math.max(0, i - reach); q <= Math.min(last, i + reach); q++) row.push(low[k + (q - i) * go]);
      return pick(...row);
    });
    const unbuilt = 1 - smooth(1800, 1950, year), fields = tocome('plain');
    for (let k = 0; k < cells; k++) spots[k] += (low[k] - spots[k]) * (1 - smooth(-3, -0.5, low[k] - tops[k])) * (1 - smooth(5, 9, spots[k] - low[k])) * (fields.some((w) => within(...spot(k), w.outline)) ? 1 : unbuilt);
  }
  const ground = spread(spots);
  /** over how many cells the laser's word dies away at its west, north, east and south edge */
  const rim = laser.rim ?? [14, 14, 14, 14];
  const shares = spread(Float32Array.from(spots, (_, k) => {
    const i = k % laser.wide, j = Math.floor(k / laser.wide);
    return tocome('contours').reduce((left, w) => left * smooth(0, 26, offOutline(...spot(k), w.outline)), [i, j, laser.wide - 1 - i, laser.high - 1 - j].reduce((least, far, side) => Math.min(least, smooth(1, rim[side], far)), 1));
  }));
  /** 0..1: how much the laser is to be asked here */
  const laserCounts = (x, y) => Math.min(1, Math.max(0, shares(x, y)));
  /** The ground of this year by it. */
  function measured(x, y, at) {
    const h = ground(x, y);
    return year > 1995 ? h : at.plain + 0.5 * Math.log1p(Math.exp(Math.min(400, (h - since(h, at) - at.plain) / 0.5)));
  }

  // ---- the hill of the year ----
  // Alarcão's contours were taken off a small drawing by hand, and they show the hill with the works of the 1940s in it: the yard of the palace comes out 5 m too low, and
  // so does the castle before those works. What is known of the ground in this year (old/levels.json) puts them right, first broadly, then finely round the forum.
  /**
   * The levels that speak for this year: those that hold in it; and where there is none, the nearest later one, trusted the less the longer the time between, unless
   * the ground was made anew in that time (`works`) or the river has raised it since, for then a later level says nothing.
   */
  const levels = known.filter(([, , , , from, to]) => from <= year && to >= year).map(([x, y, h, sure]) => [x, y, h, sure]);
  for (const [x, y, h, sure, from] of known.filter(([x, y, h, , from]) => from > year && !(h < plainIn(from) + 5 && plainIn(from) - plainIn(year) > 0.3) && !works.some((w) => !w.hill && w.years[1] > year && w.years[0] <= from && within(x, y, w.outline))).sort((a, b) => a[4] - b[4]))
    if (!levels.some(([u, v]) => (x - u) ** 2 + (y - v) ** 2 < 225)) levels.push([x, y, h, Math.hypot(sure, 0.3 * Math.sqrt((from - year) / 100))]);
  /**
   * A soft field over the land that comes to what is `missing` at each of the places, m, as near as the place is sure: one part of it reaches far, so that it goes on where
   * levels are sparse, the other a row or two of houses, so that no ridge follows a street with a ditch on both sides. `LOOSE`: what a yard may differ from its street, m.
   */
  const REACH = 180, CLOSE = 40, LOOSE = 0.8, pull = (d2, wide) => d2 > 16 * REACH ** 2 ? 0 : wide * Math.exp(-d2 / (2 * REACH ** 2)) + (d2 > 25 * CLOSE ** 2 ? 0 : 9 * Math.exp(-d2 / (2 * CLOSE ** 2)));
  /** How far off the land may be over a whole quarter, m: 3 by the contours and where the river has laid down much since, little on the high ground the laser has measured, which no level of the plain shall move. */
  const doubt = (x, y) => { const counts = laserCounts(x, y); return counts > 0 ? mix(3, 0.6 + 0.8 * Math.min(3, since(ground(x, y), valley(x, y))), counts) : 3; };
  function field(places, missing) {
    const n = places.length, much = Float64Array.from(missing), unsure = places.map(([x, y]) => doubt(x, y));
    const root = places.map(([x, y, , sure], i) => Float64Array.from({ length: i + 1 }, (_, j) => pull((x - places[j][0]) ** 2 + (y - places[j][1]) ** 2, unsure[i] * unsure[j]) + (i === j ? sure ** 2 + LOOSE ** 2 : 0)));
    // (how the places hang together, as a triangle times itself turned over; then what each has to give)
    for (let i = 0; i < n; i++) {
      const a = root[i];
      for (let j = 0; j <= i; j++) { const b = root[j]; let sum = a[j]; for (let k = 0; k < j; k++) sum -= a[k] * b[k]; a[j] = i === j ? Math.sqrt(sum) : sum / b[j]; }
      for (let k = 0; k < i; k++) much[i] -= a[k] * much[k];
      much[i] /= a[i];
    }
    for (let i = n - 1; i >= 0; i--) { const a = root[i]; much[i] /= a[i]; for (let k = 0; k < i; k++) much[k] -= a[k] * much[i]; }
    return (x, y) => { const here = doubt(x, y); let h = 0; for (let i = 0; i < n; i++) h += much[i] * pull((x - places[i][0]) ** 2 + (y - places[i][1]) ** 2, here * unsure[i]); return h; };
  }
  /** The same at the corners of squares of `cell` m, once, and bent softly through them: it is asked for millions of times. */
  function laidOut(f, x0, y0, wide, high, cell) {
    const all = Float32Array.from({ length: wide * high }, (_, k) => f(x0 + k % wide * cell, y0 + Math.floor(k / wide) * cell));
    const bend = (p, q, r, s, t) => q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
    return (x, y) => {
      const u = (x - x0) / cell, v = (y - y0) / cell, i = Math.floor(u), j = Math.floor(v), a = u - i, row = (k) => bend(all[k - 1], all[k], all[k + 1], all[k + 2], a), m = j * wide + i;
      return i < 1 || j < 1 || i >= wide - 2 || j >= high - 2 ? 0 : bend(row(m - wide), row(m), row(m + wide), row(m + 2 * wide), v - j);
    };
  }
  const { hill } = old, raw = gunzipSync(read('hill.bin.gz')), n = hill.wide * hill.high, drawn = new Uint16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + 2 * n)), kinds = raw.subarray(2 * n, 3 * n), heights = Float32Array.from(drawn, (h) => h / 20);
  const eachPoint = (f) => { for (let k = 0; k < n; k++) f(k, hill.x + k % hill.wide * hill.step, hill.y + Math.floor(k / hill.wide) * hill.step); };
  /** On Alarcão's sheet: the height, how much it counts (1, and less towards the edges), and whether the river is there. */
  function onHill(x, y) {
    const u = (x - hill.x) / hill.step, v = (y - hill.y) / hill.step, i = Math.floor(u), j = Math.floor(v);
    if (i < 0 || j < 0 || i >= hill.wide - 1 || j >= hill.high - 1) return null;
    const a = u - i, b = v - j, m = j * hill.wide + i;
    const kind = kinds[Math.round(v) * hill.wide + Math.round(u)];
    const edge = Math.min(u, v, hill.wide - 1 - u, hill.high - 1 - v) * hill.step;
    return { h: mix(mix(heights[m], heights[m + 1], a), mix(heights[m + hill.wide], heights[m + hill.wide + 1], a), b), counts: kind === 2 ? 0 : smooth(0, 170, edge), river: kind === 1, edge };
  }
  // (what lies under the plain of the year is of no matter to the hill: the river has covered it, `risen`)
  eachPoint((k, x, y) => { heights[k] = Math.max(heights[k], valley(x, y).plain - 1.5); });
  /** `risen` the other way round: how high the hill has to be for the ground to come out at `h`. */
  const sunk = (h, plain) => h > plain + 15 ? h : h + 1.3 * Math.log(1 - Math.exp(-Math.max(0.15, h - plain) / 1.3));
  // Round the forum the digs speak, till the ground there was made anew in the 1940s; since then the levels of today do.
  const digs = year < 1945 ? old.digs.filter(([x, y]) => !known.some(([u, v, , , from, to]) => from > 600 && from <= year && to >= year && (x - u) ** 2 + (y - v) ** 2 < 400)) : levels.filter(([x, y]) => Math.hypot(x - 8, y - 10) < 62);
  {
    const on = [...levels.filter(([x, y]) => onHill(x, y)), ...(year < 1945 ? digs.map(([x, y, h]) => [x, y, h, 0.8]) : [])];
    const right = () => laidOut(field(on, on.map(([x, y, h]) => sunk(h, valley(x, y).plain) - onHill(x, y).h)), hill.x - 24, hill.y - 24, Math.ceil(hill.wide / 4) + 5, Math.ceil(hill.high / 4) + 5, 4 * hill.step);
    // his contours first, for where the works of the 1940s are not there yet; then the laser's ground wherever it speaks; then what of the levels both still miss
    if (tocome('contours').length) { const more = right(); eachPoint((k, x, y) => { heights[k] += more(x, y); }); }
    eachPoint((k, x, y) => { const at = valley(x, y), counts = laserCounts(x, y); if (counts > 0) heights[k] = mix(heights[k], sunk(measured(x, y, at), at.plain), counts); });
    const more = right(); eachPoint((k, x, y) => { heights[k] += more(x, y); });
  }
  /** What was measured in digs pulls the hill to itself, as far as `DUG_REACH`: a sum of soft mounds and hollows, one at each place, that together come to what is missing there. */
  const near = (d2) => Math.exp(-d2 / (2 * (DUG_REACH / 2.2) ** 2));
  /** How much each mound has to be: the places reach into one another, so all at once. A little give (`GIVE`) keeps close neighbours that disagree from fighting. */
  function mounds(places) {
    const n = places.length, GIVE = 0.06, rows = places.map(([x, y, h], i) => [...places.map(([u, v], j) => near((x - u) ** 2 + (y - v) ** 2) + (i === j ? GIVE : 0)), h - onHill(x, y).h]);
    for (let i = 0; i < n; i++) {
      let best = i; for (let j = i + 1; j < n; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[best][i])) best = j;
      [rows[i], rows[best]] = [rows[best], rows[i]];
      for (let j = 0; j < n; j++) if (j !== i) { const f = rows[j][i] / rows[i][i]; for (let k = i; k <= n; k++) rows[j][k] -= f * rows[i][k]; }
    }
    return places.map(([x, y], i) => [x, y, rows[i][n] / rows[i][i]]);
  }
  {
    const all = mounds(digs);
    eachPoint((k, x, y) => { for (const [px, py, much] of all) { const d = (x - px) ** 2 + (y - py) ** 2; if (d < 9 * DUG_REACH ** 2) heights[k] += much * near(d); } });
  }
  // A hill does not rise and sink from one year to the next. Each year has levels of its own, few or many, and the field through them came out up to two metres higher here and
  // lower there with no reason for it. So over the river's reach the ground is that of the year most is known of, but where it was made anew in between (`works`; one that is only `hill` says no more than this).
  if (year < FULLEST) {
    const later = oldLand(forum, FULLEST), anew = works.filter((w) => w.years[1] > year && w.years[0] <= FULLEST);
    eachPoint((k, x, y) => {
      const it = later.onHill(x, y); if (!it) return;
      const h = later.risen(it.h, later.valley(x, y)), at = valley(x, y), same = smooth(6, 14, h - plainIn(FULLEST));
      if (same > 0) heights[k] = mix(heights[k], sunk(Math.max(h, at.plain + 0.2), at.plain), anew.reduce((left, w) => left * smooth(0, 20, offOutline(x, y, w.outline)), same));
    });
  }
  /** Past the sheet the land is today's data, and as wrong as that: what the same levels have to add to it. `bare`: its height at a place without this. */
  const beyond = (bare) => laidOut(field(levels, levels.map(([x, y, h]) => h - bare(x, y))), -2400, -2400, 241, 241, 20);
  /** 0..1: by the water, how surely the ground is higher here than the river's own bank would be: a quay, the way up to the bridge. */
  const raised = known.filter(([x, y, h, , from, to]) => from <= year && to >= year && h > valley(x, y).plain + 1);
  // (and the hill itself, that comes down to the water in a cliff; today all of the bank is measured)
  const hillAt = (x, y, at) => { const it = onHill(x, y); return it ? risen(it.h, at) : measured(x, y, at); };
  const firm = (x, y) => {
    let sum = 0; for (const [u, v] of raised) { const d = (x - u) ** 2 + (y - v) ** 2; if (d < 14000) sum += Math.exp(-d / 2600); }
    const at = valley(x, y); return Math.max(smooth(0.3, 1, sum), laserCounts(x, y) * (year > 1963 ? 1 : smooth(at.plain + 4, at.plain + 12, hillAt(x, y, at))));
  };
  /**
   * 0..1: where the bank has been measured as it is in our time. Since the weir of 1981 the river is held level through the town, and its banks are walls and short slopes: the survey of
   * 2024 has the ground at 19 to 20 m right up to the edge, and no strand before it.
   */
  const banked = (x, y) => year >= 1981 ? Math.max(laserCounts(x, y), walled(x, y)) : 0;
  /** What has been dug out and is kept dry (`works` that are `dry`): its ground by the laser, and how surely one is inside it; nothing elsewhere. */
  function pit(x, y) { for (const w of works) if (w.dry && w.years[1] <= year && within(x, y, w.outline)) return { h: ground(x, y), counts: smooth(0, 12, toEdge(x, y, w.outline)) }; }
  /**
   * The ground at a place where it would be `h`, once what men have `laid` there in this year is on it (old/levels.json): a yard inside its walls, the earth behind a wall that
   * holds up a slope, a road along it. No level can say these, for a level is soft over 40 m and these end at a wall. What comes later in the list lies on what comes before.
   */
  const made = table.laid.filter(({ years }) => years[0] <= year && years[1] >= year).map(({ outline, line, half = 0, soft, heights, fill }) => {
    const all = outline ?? line, [x0, y0, x1, y1] = [Math.min, Math.max].flatMap((most, i) => [0, 1].map((c) => most(...all.map((p) => p[c])) + (i ? 1 : -1) * (half + soft)));
    // (inside an outline the nearer height counts the more; along a line it goes evenly from one to the next)
    const amid = (x, y) => { let sum = 0, h = 0; for (const [u, v, g] of heights) { const c = 1 / ((x - u) ** 2 + (y - v) ** 2 + 1) ** 2; sum += c; h += g * c; } return h / sum; };
    const along = (x, y) => { let off = Infinity, h = 0; for (let i = 1; i < line.length; i++) { const [a, b, g] = line[i - 1], [c, d, e] = line[i], t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))), far = Math.hypot(x - mix(a, c, t), y - mix(b, d, t)); if (far < off) { off = far; h = mix(g, e, t); } } return [Math.max(0, off - half), h]; };
    return (x, y, h) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return h;
      const [off, to] = outline ? [offOutline(x, y, outline), amid(x, y)] : along(x, y);
      return mix(fill ? Math.max(h, to) : to, h, smooth(0, soft, off));
    };
  });
  const laid = (x, y, h) => made.reduce((so, on) => on(x, y, so), h);
  /**
   * What of it is laid once more when the streets are in, from `again` metres off their middles on. A street close by the river can only be held up on the coarse grids
   * by lifting the land on its other side: by Miranda's mill there stood a ridge of 2 m along the houses.
   */
  const now = table.laid.filter(({ years }) => years[0] <= year && years[1] >= year);
  const again = { boxes: now.filter((it) => it.again).map(({ outline, soft }) => [0, 1].map((c) => [Math.min(...outline.map((p) => p[c])) - soft, Math.max(...outline.map((p) => p[c])) + soft])),
    at: (x, y, h, away) => made.reduce((so, on, i) => now[i].again ? so + (on(x, y, so) - so) * smooth(now[i].again, now[i].again + 5, away) : so, h) };
  /** 0..1: ground held up by a wall at the water's edge (`laid` with `quay`), which has no strand before it. */
  const quays = table.laid.filter((it) => it.quay && it.years[0] <= year && it.years[1] >= year), quay = (x, y) => quays.reduce((most, it) => Math.max(most, 1 - smooth(0, it.soft, offOutline(x, y, it.outline))), 0);
  const { estuary } = old, bits = gunzipSync(read('estuary.bin.gz'));
  /** 0..1: the sea's arm that reached up the valley */
  function tide(x, y) {
    const i = Math.floor((x - estuary.x) / estuary.cell), j = Math.floor((y - estuary.y) / estuary.cell), k = j * estuary.wide + i;
    return i < 0 || j < 0 || i >= estuary.wide || j >= estuary.high ? 0 : bits[k >> 3] >> (7 - (k & 7)) & 1;
  }
  return { valley, unfilled, carry, risen, onHill, beyond, pit, laid, again, firm, banked, quay, tide, runa: [...old.runa, [470, -92], [560, -40], [660, 10], [780, 40]], arms: ARMS, water: old.banks.filter((b) => b.years[0] <= year && year < b.years[1]).map((b) => b.water) };
}
