import { area, inside } from './outlines.mjs';

// The quarter of Marechal Carmona (now Norton de Matos) as it was built, 1948 to 1955: pairs and rows of four alike, two storeys each, a row under one hipped roof (ticket 1193,
// sites/coimbra-timeline/dossiers/year-1960/bairro-marechal-carmona.md). By the air photograph of about 1959 whose camera was found from 22 crossings of its streets.
// Today's outlines have the extensions behind; here a house is cut to the oblong its row had.

const AREA = [1322, 984, 1664, 1284]; // west, north, east, south: the streets run along the axes of the plan
/** In the north-east the photograph has other buildings than today's outlines. */
const OTHERS = [1500, 1060];
/** Metres of wall in common for two houses to be of one row; how deep a row is, where nothing was built on to it, and from which depth something was. */
const SHARED = 3.5, DEEP = 8.6, MORE = 9.6;

const extent = (ring, k) => [Math.min(...ring.map((p) => p[k])), Math.max(...ring.map((p) => p[k]))];
const within = ([x, z]) => x > AREA[0] && z > AREA[1] && x < AREA[2] && z < AREA[3];
const middle = (v) => v.slice().sort((a, b) => a - b)[v.length >> 1], spread = (v) => Math.max(...v) - Math.min(...v);

/** Is it a house of the quarter, not a garage or something built on behind, nor a block put up since? `o`: an outline of today. */
export function ofQuarter(o) {
  const size = Math.abs(area(o.ring));
  return within(o.m) && !(o.m[0] > OTHERS[0] && o.m[1] < OTHERS[1]) && o.floors >= 2 && o.floors <= 3 && size > 27 && size < 215;
}

/** Wall to wall along one of the two ways the streets run. */
function touch(a, b) {
  const common = (k) => { const [p, q] = extent(a.ring, k), [r, s] = extent(b.ring, k); return Math.min(q, s) - Math.max(p, r); }, x = common(0), z = common(1);
  return Math.abs(x) < 0.9 && z > SHARED ? 0 : Math.abs(z) < 0.9 && x > SHARED ? 1 : -1;
}
const uneven = (way, a, b) => { const p = extent(a.ring, 1 - way), q = extent(b.ring, 1 - way); return Math.abs(p[0] - q[0]) > 0.25 || Math.abs(p[1] - q[1]) > 0.25; };
/** Runs of two to four houses side by side (`even`: all as deep and in line), `way` the axis they stand along; a house by itself lies along its longer side, a narrow slice of a row across it. */
export function rowsOf(list, even = false) {
  const row = new Map(list.map((o) => [o, { way: -1, list: [o] }])), links = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const way = touch(list[i], list[j]); if (way >= 0 && !(even && uneven(way, list[i], list[j]))) links.push([way, list[i], list[j]]); }
  // those that fit best go together first: houses of the same depth, in line
  const miss = ([way, a, b]) => { const p = extent(a.ring, 1 - way), q = extent(b.ring, 1 - way); return Math.min(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])); };
  for (const [way, a, b] of links.map((l) => [miss(l), l]).sort((p, q) => p[0] - q[0]).map((l) => l[1])) {
    const A = row.get(a), B = row.get(b); if (A === B || A.way >= 0 && A.way !== way || B.way >= 0 && B.way !== way || A.list.length + B.list.length > 4) continue;
    A.list.push(...B.list); A.way = way; for (const o of B.list) row.set(o, A);
  }
  return [...new Set(row.values())].map((r) => { if (r.way >= 0) return r; const [w, d] = [0, 1].map((k) => spread(extent(r.list[0].ring, k))), long = w > d ? 0 : 1; return { ...r, way: Math.min(w, d) < 7.5 ? 1 - long : long }; });
}

/** Across a house, along axis `k`, the stretch that six tenths of its width reach: what was built on to a part of it is left out. */
function body(ring, k) {
  const [a, b] = extent(ring, k), [c, d] = extent(ring, 1 - k), N = 40, M = 20, full = [];
  for (let i = 0; i < N; i++) {
    const u = a + (b - a) * (i + 0.5) / N; let hit = 0;
    for (let j = 0; j < M; j++) { const v = c + (d - c) * (j + 0.5) / M; if (inside(ring, ...(k ? [v, u] : [u, v]))) hit++; }
    if (hit >= 0.6 * M) full.push(i);
  }
  return full.length ? [a + (b - a) * full[0] / N, a + (b - a) * (full.at(-1) + 1) / N] : [a, b];
}
/** How far a row reached across: the side all its houses have in line is the old one; what goes deeper than the rest of the quarter was built on at the other. */
function across({ way, list }) {
  const k = 1 - way, e = list.map((o) => body(o.ring, k)), from = e.map((v) => v[0]), to = e.map((v) => v[1]), a = middle(from), b = middle(to);
  if (b - a <= MORE) return [a, b];
  return spread(from) < spread(to) || spread(from) === spread(to) && list[0].front !== 1 ? [a, a + DEEP] : [b - DEEP, b];
}

/** The outlines of today with those of the quarter as they were: in oblongs, of two storeys, the houses put up anew since among them. `drawn`: outlines the plan of 1960 has for houses gone since. */
export function quarter1960(outlines, drawn = []) {
  const taken = (o) => drawn.some((d) => within(d.outline[0]) && inside(d.outline, ...o.m)), mine = outlines.filter((o) => ofQuarter(o) && !(o.built > 1960 && taken(o))), put = new Map();
  for (const row of rowsOf(mine)) {
    const [a, b] = across(row), { way } = row, list = row.list.slice().sort((p, q) => extent(p.ring, way)[0] - extent(q.ring, way)[0]), ends = list.map((o) => extent(o.ring, way));
    for (let i = 1; i < ends.length; i++) ends[i - 1][1] = ends[i][0] = Math.round((ends[i - 1][1] + ends[i][0]) * 5) / 10;
    list.forEach((o, i) => {
      const [c, d] = ends[i], r = (v) => Math.round(v * 10) / 10, [w, e, n, s] = (way ? [a, b, c, d] : [c, d, a, b]).map(r), ring = [[w, n], [e, n], [e, s], [w, s]];
      if (Math.sign(area(ring)) !== Math.sign(area(o.ring))) ring.reverse();
      const { since, stood, then, edge, part, plot, seen, ...bare } = o; // (`seen`: storeys counted in the street of today, extensions and all)
      put.set(o, { ...bare, since: 0, floors: 2, built: Math.min(o.built, 1955), age: [1948, 1955, 'B'], ring, size: Math.abs(area(ring)), asBuilt: true });
    });
  }
  apart([...put.values()]);
  return outlines.map((o) => put.has(o) ? { ...put.get(o), then: { year: 1960, ring: put.get(o).ring } } : o);
}
/** At the corners of a block two rows can run into each other: the one that is longer that way gives up what is common. */
function apart(list) {
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const e = [list[i], list[j]].map((o) => [0, 1].map((k) => extent(o.ring, k))), over = [0, 1].map((k) => Math.min(e[0][k][1], e[1][k][1]) - Math.max(e[0][k][0], e[1][k][0])); if (over[0] < 0.05 || over[1] < 0.05) continue;
    const k = over[0] < over[1] ? 0 : 1, n = spread(e[0][k]) > spread(e[1][k]) ? 0 : 1, o = n ? list[j] : list[i], [a, b] = e[n][k], low = e[n][k][0] >= e[1 - n][k][0], at = low ? e[1 - n][k][1] : e[1 - n][k][0];
    o.ring = o.ring.map((p) => { const q = p.slice(); if (q[k] === (low ? a : b)) q[k] = at; return q; }); o.size = Math.abs(area(o.ring));
  }
}

/** The houses of a built town, each with the oblong of its row, which one roof goes over, and one floor for them all. */
export function hoods1960(houses) {
  const heart = (h) => [0, 1].map((k) => { const [a, b] = extent(h.outline, k); return (a + b) / 2; }); // (`at` is the middle of its front, which may lie over the edge of the quarter)
  const mine = houses.filter((h) => h.outline && (h.asBuilt || within(heart(h)) && !(heart(h)[0] > OTHERS[0] && heart(h)[1] < OTHERS[1])) && h.floors === 2 && h.outline?.length === 4 && !h.front && h.w * h.d < 215), by = new Map();
  for (const { list } of rowsOf(mine.map((h) => ({ h, ring: h.outline })), true)) {
    const box = [0, 1].map((k) => { const e = list.map((o) => extent(o.ring, k)); return [Math.min(...e.map((v) => v[0])), Math.max(...e.map((v) => v[1]))]; }), floor = middle(list.map((o) => o.h.floor));
    for (const { h } of list) { const { tops, asBuilt, ...bare } = h; by.set(h, { ...bare, floor, hood: [box[0][0], box[1][0], box[0][1], box[1][1]] }); }
  }
  return houses.map((h) => { const { asBuilt, ...bare } = by.get(h) ?? h; return bare; });
}
