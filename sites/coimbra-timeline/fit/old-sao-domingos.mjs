// The dig plan of the old São Domingos (Almeida and others 2013, fig. 4, PDF p. 4) laid on our metres: the north edge of the pit is the south
// wall of the block beside it on today's map (73.9 m against 73 m drawn). Points are pixels of the page drawn at 6 px a point, cropped as in the dossier.
const A = [30, 368], B = [1522, 36], P = [-673.4, -273.8], Q = [-612.3, -315.3];
const u = [B[0] - A[0], B[1] - A[1]], v = [Q[0] - P[0], Q[1] - P[1]], n = u[0] ** 2 + u[1] ** 2, c = (u[0] * v[0] + u[1] * v[1]) / n, s = (u[0] * v[1] - u[1] * v[0]) / n;
export const world = ([x, y]) => [P[0] + c * (x - A[0]) - s * (y - A[1]), P[1] + s * (x - A[0]) + c * (y - A[1])].map((t) => Math.round(t * 10) / 10);
const LINES = { 'pit east edge': [[1522, 36], [1586, 546]], 'pit south edge': [[128, 887], [1586, 546]], 'west wall [29]': [[710, 745], [905, 180]], 'west wall of the east range [4]': [[1130, 650], [1270, 170]], 'east wall of the east range [1]': [[1322, 608], [1462, 180]],
  'east line of supports [27]': [[1445, 575], [1535, 280]], 'north wall of the cloister': [[860, 315], [1180, 430]], 'wall in the south-west corner [50]': [[735, 690], [840, 720]], 'inner line [47]': [[915, 420], [1112, 490]], 'north range outer wall': [[1200, 115], [1455, 200]] };
console.log('px in a metre', (1 / Math.hypot(c, s)).toFixed(2));
for (const [k, l] of Object.entries(LINES)) { const [a, b] = l.map(world), L = Math.hypot(b[0] - a[0], b[1] - a[1]); console.log(k, a, b, L.toFixed(1) + ' m', 'azimuth', (Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI).toFixed(1)); }
