// Ruined houses and empty plots of 1395, ticket 1141. The crown's list of its houses of that year
// (Trindade 2002, appendix 1, PDF pp. 149-153) counts in the old Jewry, today's Rua do Corpo de Deus, 24 entries.
// 21 of them are thrown down, or bare ground; one ruin is named at the church of Corpo de Deus. The dig of 2010 beside
// that chapel found two rooms given up in the 14th century. On Rua da Moeda three of six entries are ruins and one is burnt ground,
// on Rua dos Caldeireiros there are ruins to be built up in three years, on Rua dos Tanoeiros one is ground that was a house.
// The list tells how many and in which street. Which plots they were is a guess, but for those round the chapel.
const CHAPEL = [-223.8, -173.1];
export const FALLEN = [
  { street: 'rua-do-corpo-de-deus', about: CHAPEL, ruins: 10, bare: 11, source: 'Judiaria Velha: 21 of 24 entries thrown down or bare.' },
  { street: 'rua-da-moeda', about: [-385, -186], ruins: 3, bare: 1, source: 'Rua da Moeda: three ruins and a burnt plot among six entries.' },
  { street: 'rua-direita', about: [-335, -220], ruins: 1, bare: 0, source: 'Rua dos Caldeireiros, the south end of Rua Direita: ruins, to be built up in three years.' },
  { street: 'rua-adelino-veiga', about: [-352, -60], ruins: 0, bare: 1, source: 'Rua dos Tanoeiros: ground that was a house.' },
];
const LIST = 'The crown’s list of 1395, Trindade 2002, appendix 1. ';
const round = x => Math.round(x * 100) / 100;

function away([x, z], line) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], dx = b[0] - a[0], dz = b[1] - a[1];
    const k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - a[0] - k * dx, z - a[1] - k * dz));
  }
  return best;
}

/** The outline of a house: as it is given, or the rectangle behind its front. */
function ringOf(h) {
  if (h.outline?.length >= 3) return h.outline;
  const a = h.turn * Math.PI / 180, dx = Math.sin(a), dz = -Math.cos(a), point = (side, back) => [h.at[0] - dz * side * h.w / 2 - dx * back, h.at[1] + dx * side * h.w / 2 - dz * back];
  return [point(1, 0), point(-1, 0), point(-1, h.d), point(1, h.d)];
}
/** What is left of a house: its four walls, half a metre thick, inside its outline, with a gap where the door was. */
export function remains(h, note) {
  const ring = ringOf(h), n = ring.length, t = .5, area = ring.reduce((sum, p, i) => sum + p[0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * p[1], 0), hand = Math.sign(area);
  const inner = ring.map((p, i) => {
    const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]], unit = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[0] - q[0]) / l, (r[1] - q[1]) / l]; };
    const u = unit(a, p), v = unit(p, b), turn = Math.max(.35, 1 + u[0] * v[0] + u[1] * v[1]), s = hand * t / 2 / turn;
    return [p[0] + s * (-u[1] - v[1]), p[1] + s * (u[0] + v[0])];
  });
  const [p, q] = inner, l = Math.hypot(q[0] - p[0], q[1] - p[1]), at = d => [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l];
  return { id: 'ruin-1395-' + h.seed, kind: 'garden', from: 1395, to: 1396, trust: 'guess', broken: true,
    line: [at(l / 2 + .5), ...inner.slice(1), p, at(l / 2 - .5)].map(c => c.map(round)), height: 2.3, thick: t, teeth: false, face: 'rough', towers: [], gates: [],
    source: LIST + note + ' The plot and the height of what stands are guesses.' };
}

/** Takes the fallen houses out of the town of 1395 and sets what was left of them. */
export function withRuins1395(town) {
  const gone = new Set(), walls = [];
  for (const { street, about, ruins, bare, source } of FALLEN) {
    const lines = town.streets.filter(s => s.id === street || s.id.startsWith(street + '-')).map(s => s.line);
    const row = town.houses.filter(h => !gone.has(h.seed) && ['house', 'shop'].includes(h.kind) && lines.some(l => away(h.at, l) < 12))
      .sort((a, b) => Math.hypot(a.at[0] - about[0], a.at[1] - about[1]) - Math.hypot(b.at[0] - about[0], b.at[1] - about[1])).slice(0, ruins + bare);
    if (row.length < ruins + bare) throw new Error(`1395: ${street} has ${row.length} houses, ${ruins + bare} are fallen`);
    let left = ruins;
    row.forEach((h, i) => { gone.add(h.seed); if (left && (i % 2 === 0 || row.length - i <= left)) { walls.push(remains(h, source)); left--; } });
  }
  return { ...town, houses: town.houses.filter(h => !gone.has(h.seed)), walls: [...town.walls, ...walls] };
}
