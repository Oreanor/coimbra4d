// The yard behind Rua Oliveira Matos 3-9, 2026 (ticket 515). Plans and roofs: laser survey of 2024 (LO-175361) and the
// orthophoto of CMC 2024. The yard is closed, so all openings here are a guess of the general rules.
// Dossier: dossiers/today/rua-oliveira-matos
const same = (o, ring) => o && !o.front && !o.cleared && !o.seen && JSON.stringify(o.ring) === JSON.stringify(ring);

// The map has three scraps of the long building in the middle of the yard: 7204, 7494 and 8244. They give way to its whole plan.
const SCRAPS = {
  7204: [[424.7, 58.6], [422, 60.9], [428.8, 68.2], [431.1, 65.9]],
  7494: [[426.1, 74.6], [426.1, 70.9], [421.1, 70.5], [418.3, 67.3], [416.5, 68.6], [421.1, 73.2], [422.9, 74.1]],
  8244: [[441.1, 51.3], [439.8, 52.7], [445.3, 58.6], [446.6, 57.2]],
};
const LONG = [[441.4, 45.7], [417.4, 68.9], [421.3, 73.9], [424.5, 71], [427, 72.7], [448.4, 52.5]];
// 13885 (ticket 1368). Both slopes step up at 10.55 and 22.26 m from the NE end.
// The two sides of each step share the same cut. Planes start at each part's first vertex.
function courtyardRoof() {
  const [a,b,c,d,e,f] = LONG;
  const p = [433.815,53.032], q = [440.504,59.953], r = [425.395,61.171], s = [431.988,67.991];
  return [
    { ring:[a,p,q,f], edges:[0,-1,4,5], eaves:70.71, ridge:72.35,
      planes:[[.20845,.23011,70.715],[-.21296,-.22911,73.972],[-.3119,.29232,70.938]] },
    { ring:[p,r,s,q], edges:[0,-1,4,-1], eaves:71.14, ridge:72.71,
      planes:[[.21713,.23246,71.145],[-.21302,-.23035,74.260]] },
    { ring:[r,b,c,d,e,s], edges:[0,1,2,3,4,-1], eaves:71.56, ridge:73.06,
      planes:[[.21224,.23003,71.570],[-.21313,-.23155,74.546]] },
  ];
}
const flat = level => ({ eaves: level, ridge: level, fullDepth: true });

// Seen from above only: no opening is invented on them.
const SHED = { ground: '-', rows: [], wall: 'white', roof: 'flat', bare: true, blindSides: true, lowStoreys: true };

const YARD = {
  // A flat roof one to two metres over the sloping yard, not a house of two storeys.
  5962: { ring: [[472.2, 15.3], [464.9, 14.8], [463.9, 19.4], [466.7, 22.6], [471.7, 22.6]], edge: 2, floors: 1,
    front: { ...SHED, profile: flat(69.58) } },
  8396: { ring: [[454.8, 25.8], [458, 29], [460.3, 27.1], [457.1, 24]], edge: 0, floors: 1,
    front: { ...SHED, profile: flat(70.17) } },
  // Its neighbour on the east: a lean-to of red sheet, not a gable. The wall over the roof of 5962 stays blind.
  5994: { ring: [[472.2, 15.3], [471.7, 22.6], [479, 23], [479.5, 15.7]], edge: 2, floors: 1,
    front: { wall: 'white', roof: 'shed', blindEdges: [2], profile: { eaves: 71.07, ridge: 71.9, fullDepth: true, measured: {
      outline: [[479, 23], [479.5, 15.7], [472.2, 15.3], [471.7, 22.6]], roof: { slopes: [[0.105, 0.0129, 71.88]], groups: [[0]], finish: 'red' } } } } },
  // Red sheet, almost level, a ridge at its south end.
  2364: { ring: [[440.7, 63.2], [428.4, 74.6], [422.9, 74.1], [420.2, 77.3], [426.1, 83.7], [439.8, 70.9], [443.4, 74.6], [447.5, 70.5]], edge: 0, floors: 2,
    front: { wall: 'white', roof: 'eaves', profile: { eaves: 75.1, ridge: 75.75, fullDepth: true, measured: {
      outline: [[440.7, 63.2], [428.4, 74.6], [422.9, 74.1], [420.2, 77.3], [426.1, 83.7], [439.8, 70.9], [443.4, 74.6], [447.5, 70.5]],
      roof: { slopes: [[0.0047, 0.0328, 75.15], [-0.0928, -0.0706, 76.24]], groups: [[0, 1]], finish: 'red' } } } } },
};

export function oliveiraMatos(plots) {
  for (const [no, { ring, edge, floors, front }] of Object.entries(YARD)) if (same(plots[no], ring))
    plots[no] = { ...plots[no], edge, floors, sure: true, seen: { up: floors }, front: { from: 2026, ...front } };
  if (!Object.entries(SCRAPS).every(([no, ring]) => same(plots[no], ring))) return;
  const { built, age, zone, since, old } = plots[7204];
  for (const no of Object.keys(SCRAPS)) plots[no] = { ...plots[no], cleared: true };
  const m = [0, 1].map(k => LONG.reduce((s, p) => s + p[k], 0) / LONG.length);
  const size = Math.abs(LONG.reduce((s, p, i) => { const q = LONG[(i + 1) % LONG.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  plots.push({ built, age, zone, since, old, floors: 1, sure: true, ring: LONG, m, size, seen: { up: 1 }, edge: 0,
    front: { from: 2026, wall: 'white', roof: 'eaves', profile: { eaves: 70.71, ridge: 73.06, fullDepth: true, parts: courtyardRoof() } } });
}
