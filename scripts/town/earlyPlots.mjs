// The two sequences meet in 1500. Its later reference and the 1185 plots must both be ready.
export const bakeOrder = years => [
  ...years.filter(y => y.year > 1500).reverse(),
  ...years.filter(y => y.year <= 1500 && y.year !== 1395),
  ...years.filter(y => y.year === 1395), // uses the finished 1500 plots
];

// Working correspondences between short stretches of two reconstructed street networks.
// A nearby crossroads or a similar name alone is not a reason to keep a plot.
const routes = [
  ['via-olisipo-bracara--20', 'via-olisipo-bracara'],
  ['via-olisipo-bracara--20-alem', 'via-olisipo-bracara-alem'],
  ['decumanus-maximus-west', 'rua-borges-carneiro-900'],
  ['decumanus-maximus-west-middle', 'rua-de-quebra-costas-900'],
  ['decumanus-maximus-east', 'travessa-do-paco-do-bispo-900'],
  ['cardo-maximus', 'rua-de-sao-joao-velha-900'],
  ['roman-loureiro', 'rua-do-loureiro-900'],
  ['roman-joaquim-antonio-aguiar', 'rua-joaquim-antonio-de-aguiar-900'],
  ['roman-covas', 'rua-do-cabido-900'],
  ['roman-north-south', 'rua-dos-coutinhos-900'],
  ['roman-south', 'rua-larga-velha-900'],
  ['roman-wall-west', 'rua-fernandes-tomas-900'],
  ['roman-wall-west', 'rua-da-estrela-900'],
  ['roman-fernandes-tomas', 'rua-de-sobre-ribas-900'],
];

const parallel = Math.cos(20 * Math.PI / 180);
// The street must lie in front of three points, on the same side of the house,
// even if its line is drawn in reverse. Allow 12 cm for rounding and curves.
export function frontageGap(h, street) {
  const turn = h.turn * Math.PI / 180, ux = Math.cos(turn), uz = Math.sin(turn);
  const gaps = [Infinity, Infinity, Infinity];
  for (let i = 1; i < street.line.length; i++) {
    const [x, z] = street.line[i - 1], [X, Z] = street.line[i];
    const dx = X - x, dz = Z - z, len = Math.hypot(dx, dz);
    if (!len) continue;
    const dot = (ux * dx + uz * dz) / len;
    if (Math.abs(dot) < parallel) continue;
    for (let j = 0; j < gaps.length; j++) {
      const t = (j - 1) * 0.4 * h.w, px = h.at[0] + ux * t - x, pz = h.at[1] + uz * t - z;
      const along = (px * dx + pz * dz) / len;
      if (along < -0.12 || along > len + 0.12) continue;
      const gap = Math.sign(dot) * (pz * dx - px * dz) / len - street.width / 2;
      if (gap >= -0.12) gaps[j] = Math.min(gaps[j], Math.max(0, gap));
    }
  }
  return Math.max(...gaps);
}

// At the join of the two layouts the ordinary half-metre occupancy grid can miss
// the corner of a rotated plot. Test the actual convex lots, allowing 2 cm of rounding.
export function overlapsPlot(a, b) {
  for (const ring of [a, b]) for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length], nx = q[1] - p[1], nz = p[0] - q[0];
    const tolerance = 0.02 * Math.hypot(nx, nz);
    const project = ([x, z]) => nx * x + nz * z;
    const u = a.map(project), v = b.map(project);
    if (Math.max(...u) <= Math.min(...v) + tolerance || Math.max(...v) <= Math.min(...u) + tolerance) return false;
  }
  return true;
}

export function inheritedPlots(previous, streets) {
  const byId = list => new Map(list.map(s => [s.id, s]));
  const before = byId(previous.streets), now = byId(streets);
  const active = routes.filter(([a, b]) => before.has(a) && now.has(b));
  return previous.houses.flatMap(h => {
    const plot650 = active.find(([a, b]) => frontageGap(h, before.get(a)) <= 3 && frontageGap(h, now.get(b)) <= 3);
    return plot650 ? [{ h, plot650 }] : [];
  });
}

// Concordances of the two reconstructed alignments, not historical street names.
// A change of approach at the river and the castle precludes a blanket match there.
const renamed = new Map([
  ['rua-do-corpo-de-deus-900', 'rua-do-corpo-de-deus-1100'],
  ['couraca-dos-apostolos-900', 'couraca-dos-apostolos-1160'],
  ['couraca-da-estrela-900', 'couraca-da-estrela-1132'],
]);
export const kingdomStreet = id => renamed.get(id) ?? id;

// Split the original quadrilateral along the middle of the front and back edges.
// Adjacent halves share the same two rounded points even on a bend.
export function halvesOf(ring) {
  const [a, b, c, d] = ring;
  const midpoint = (p, q) => p.map((v, i) => Math.round((v + q[i]) * 50) / 100);
  const front = midpoint(a, b), back = midpoint(c, d);
  return [[a, front, back, d], [front, b, c, back]];
}

export function* kingdomPlots(previous, streets) {
  const next = new Map(streets.map(s => [s.id, s]));
  const ways = previous.streets.filter(s => s.kind !== 'bridge' && s.kind !== 'square' && next.has(kingdomStreet(s.id)));
  for (const h of previous.houses) {
    if (h.kind !== 'court' && h.kind !== 'room') continue;
    const ring = h.outline ?? null;
    if (ring && ring.length !== 4) continue;
    const before = ways.find(s => frontageGap(h, s) <= 3 && frontageGap(h, next.get(kingdomStreet(s.id))) <= 3);
    if (before) yield { was: h, before, street: next.get(kingdomStreet(before.id)) };
  }
}

// Phase suffixes differ, e.g. rua-do-loureiro-900 and rua-do-loureiro-1400.
// Keep branch names. Do not equate parallel roads just because they are nearby.
export const medievalRoute = id => id.replace(/-\d{3,4}(?=$|-)/, '');
export function* candidates1500(previous, streets) {
  const way = s => !['square', 'bridge'].includes(s.kind);
  const routes = previous.streets.filter(way).flatMap(before => streets
    .filter(s => way(s) && medievalRoute(s.id) === medievalRoute(before.id))
    .map(street => ({ before, street })));
  for (const was of previous.houses) {
    if (!['house', 'court', 'shop', 'tower'].includes(was.kind)) continue;
    const pair = routes.find(({ before, street }) => frontageGap(was, before) <= 3 && frontageGap(was, street) <= 3);
    if (pair) yield { was, ...pair };
  }
}
