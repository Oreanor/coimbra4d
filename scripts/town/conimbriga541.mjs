// The school between Avenida de Conímbriga and Rua Luís António Verney, the halls by the tennis courts and the sheds round them, 2026 only (ticket 541).
// Plans of the survey, heights by the laser of 2024 (DGT). Openings and relief are in lib/town/conimbriga541Fronts.ts, off Street View of August 2025, June and September 2026.
// Dossier: dossiers/today/avenida-de-conimbriga/541
const PLAIN = { frame: 'white', pane: 'casement', bare: true, ground: 'w', roof: 'flat', plinthHeight: .3 };
const cent = v => Math.round(v * 1000) / 1000, tenth = v => Math.round(v * 10) / 10;
const local = (ring, origin = ring[0]) => { const [p, q] = ring, l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l;
  return { l, to: (u, d) => [p[0] + ux * u + uz * d, p[1] + uz * u - ux * d],
    /** A plane `h` high at (u, d) that climbs `su` and `sd` a metre along the front and back from it, for a roof that starts at `origin`. */
    plane: (h, u, d, su, sd) => { const a = su * ux + sd * uz, b = su * uz - sd * ux, o = [p[0] + ux * u + uz * d, p[1] + uz * u - ux * d]; return [cent(a), cent(b), cent(h + a * (origin[0] - o[0]) + b * (origin[1] - o[1]))]; } }; };
/** A convex plan with every wall `by` metres further in: the survey drew these roofs, the walls stand back under them. */
const within = (ring, by) => { const walls = ring.map((p, i) => { const q = ring[(i + 1) % ring.length], f = local([p, q]); return [f.to(0, by), f.to(f.l, by)]; });
  return walls.map(([p, q], i) => { const [a, b] = walls.at(i - 1), dx = b[0] - a[0], dz = b[1] - a[1], ex = q[0] - p[0], ez = q[1] - p[1], t = ((p[0] - a[0]) * ez - (p[1] - a[1]) * ex) / (dx * ez - dz * ex); return [a[0] + dx * t, a[1] + dz * t].map(tenth); }); };
/** A low pyramid of sheets with a level top. */
const tent = (ring, eave, slope, top) => ({ outline: ring, roof: { finish: 'white', slopes: [...ring.map((p, i) => local([p, ring[(i + 1) % ring.length]], ring[0]).plane(eave, 0, 0, 0, slope)), [0, 0, top]], groups: [[...ring.keys(), ring.length]] } });

/** Two storeys under an orange edge that stands out all round, a white tent of a roof. */
const orange = (first, turn, more = {}) => ({ first, turn, back: 1.2, floors: 2, eaves: 28, weights: [3.6, 3.6], wall: 'white', roof: r => tent(r, 28, .08, 28.75), ...more });
/** Two storeys with a grey band over flush walls and a raised square in the middle. */
const grey = (first, turn) => ({ first, turn, floors: 2, eaves: 28.1, weights: [3.6, 3.7], wall: 'white', roof: r => tent(r, 28.1, .05, 28.35) });
const flat = (first, turn, eaves, wall, more = {}) => ({ first, turn, floors: 1, eaves, weights: [1], wall, ...more });
const HOUSES = {
  // the left end of the wall towards the avenue
  469: grey([-904.7, 52.7], 1), 490: grey([-919.7, 24.9], 1),
  341: orange([-950.7, 37.2], 1), 345: orange([-983.6, 46.3], 1), 337: orange([-930.2, 75], 1), 344: orange([-954.8, 96.9], 1),
  342: orange([-990.9, 83.7], 1, { floors: 1, eaves: 24.3, weights: [1], roof: r => tent(r, 24.3, .08, 25) }),
  // covered ways between them, no walls
  185: flat([-979, 53.1], 0, 24.3, 'limeSmoke'),
  // a stand of twelve rows that goes down to the playing field, its back to the street
  597: flat([-942.1, 121.1], 3, 23.9, 'white', { roof: r => ({ outline: r, roof: { finish: 'gravel', slopes: [[0, 0, 23.9], local(r).plane(23.9, 0, 5, 0, -.214)], groups: [[0, 1]] } }) }),
  3650: flat([-780.2, 236], 2, 23.1, 'white', { ridge: 23.75, roof: r => ({ outline: r, roof: { finish: 'white', slopes: [local(r).plane(23.1, 0, 0, 0, .25), local(r).plane(23, 0, 5.5, 0, -.25)], groups: [[0, 1]] } }) }),
  7925: flat([-873.6, 42.2], 2, 23.4, 'white'),
  2602: flat([-987.2, -131.1], 11, 23.15, 'white'),
  7995: flat([-1002.3, 168.1], 0, 22.6, 'white', { ridge: 23.2, roof: r => ({ outline: r, roof: { slopes: [local(r).plane(22.6, 0, 0, .2, 0), local(r).plane(22.6, 4.6, 0, -.2, 0)], groups: [[0, 1]] } }) }),
  7734: flat([-1004.1, 164.4], 2, 24.2, 'white'),
};
/** 155: two halls side by side, lower rooms to the avenue and a flat end to the car park. Points of the plan beside its own corners; rings by number of the corner. */
const HALLS = (v) => {
  const f = local([v[3], [v[3][0] + 6.8, v[3][1] + 12.8]]), p = (s, d) => f.to(s, -d).map(tenth), at = (o, h, s, d, ss, sd) => local([v[3], [v[3][0] + 6.8, v[3][1] + 12.8]], o).plane(h, s, -d, ss, -sd);
  const n = p(0, 16), m = p(29.2, 16), e = p(29.2, 0);
  const part = (ring, edges, eaves, ridge, planes, finish) => ({ ring, edges, eaves, ridge, ...(edges[0] && { base: 20.9, storeys: [cent(eaves - 20.9)] }), planes: planes.map(([h, s, d, ss, sd]) => at(ring[0], h, s, d, ss, sd)), ...(finish && { finish }) });
  return [
    part([v[3], n, m, e, v[2]], [3, -1, -1, -1, 2], 24.6, 26.6, [[24.65, 0, 0, 0, .27], [26.6, 0, 7.4, 0, -.28]]),
    part([n, v[4], v[5], v[6], v[7], m], [3, 4, 5, 6, -1, -1], 24.1, 25.35, [[24.05, 0, 16, 0, .2], [25.35, 0, 22.5, 0, -.19]], 'gravel'),
    part([v[0], v[1], v[2], e, v[11]], [0, 1, -1, -1, 11], 23.2, 23.9, [[23.85, 0, 0, 0, .085]]),
    part([e, m, v[7], v[8], v[9], v[10], v[11]], [-1, -1, 7, 8, 9, 10, -1], 24.2, 24.2, [[24.2, 0, 0, 0, 0]], 'gravel'),
  ];
};

export function conimbriga541(plots) {
  const same = (o, first) => o && !o.front && !o.seen && !o.cleared && o.ring[0][0] === first[0] && o.ring[0][1] === first[1];
  if (![...Object.entries(HOUSES).map(([no, h]) => [no, h.first]), [155, [-831.7, 132.5]]].every(([no, first]) => same(plots[no], first))) return;
  for (const [no, h] of Object.entries(HOUSES)) {
    const was = plots[no], turned = [...was.ring.slice(h.turn), ...was.ring.slice(0, h.turn)].map(p => [...p]), ring = h.back ? within(turned, h.back) : turned;
    plots[no] = { ...was, ring, edge: 0, floors: h.floors, sure: true, seen: { up: h.floors }, front: { from: 2026, ...PLAIN, wall: h.wall, plinth: h.wall, ...(h.roof && { roof: 'eaves' }), storeyWeights: h.weights,
      profile: { eaves: h.eaves, ridge: h.ridge ?? h.eaves + (h.roof && h.floors ? .6 : 0), fullDepth: true, ...(h.roof && { measured: h.roof(ring) }) } } };
  }
  const was = plots[155], ring = [...was.ring.slice(8), ...was.ring.slice(0, 8)].map(p => [...p]);
  plots[155] = { ...was, ring, edge: 0, floors: 1, sure: true, seen: { up: 1 }, front: { from: 2026, ...PLAIN, wall: 'ochre', plinth: 'ochre', roof: 'eaves', storeyWeights: [1], profile: { eaves: 23.2, ridge: 26.6, fullDepth: true, parts: HALLS(ring) } } };
}
