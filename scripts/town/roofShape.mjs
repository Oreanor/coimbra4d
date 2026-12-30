// The form of a roof from its heights on a metre grid. The survey and the model go through the same rule,
// so that a difference is one of form and not of method.
const STEP = 1.5, FLAT = 8 * Math.PI / 180, deg = a => a * 180 / Math.PI;

/** cells: { i, j, … } whole metres east and south; height: of a cell, m, or NaN. */
export function roofShape(cells, height) {
  const at = new Map();
  for (const c of cells) { const y = height(c); if (Number.isFinite(y)) at.set(c.i * 65536 + c.j, y); }
  if (at.size < 24) return null;
  const y = (i, j) => at.get(i * 65536 + j);
  let steps = 0, level = 0, all = 0, s4 = 0, c4 = 0;
  const falls = [];
  for (const c of cells) {
    const here = y(c.i, c.j);
    if (here === undefined) continue;
    const e = y(c.i + 1, c.j), w = y(c.i - 1, c.j), s = y(c.i, c.j + 1), n = y(c.i, c.j - 1);
    for (const v of [e, s]) if (v !== undefined && Math.abs(v - here) > STEP) steps++;
    if ([e, w, s, n].some(v => v === undefined || Math.abs(v - here) > STEP)) continue;
    const dx = (e - w) / 2, dz = (s - n) / 2, slope = Math.atan(Math.hypot(dx, dz));
    all++;
    if (slope < FLAT) { level++; continue; }
    const a = Math.atan2(-dz, -dx); // the way the water runs
    falls.push([a, slope]); s4 += Math.sin(4 * a); c4 += Math.cos(4 * a);
  }
  if (all < 10) return null;
  // a step has to run half way across the roof: a chimney or a dormer is not a level
  const levels = steps > Math.max(6, 0.6 * Math.sqrt(at.size)), flat = level / all;
  if (flat > 0.6) return { form: 'flat', levels, slope: 0, ridge: null, sure: +flat.toFixed(2) };
  // Four ways at right angles, turned to fit; which of them the slopes take
  const turn = Math.atan2(s4, c4) / 4, share = [0, 0, 0, 0];
  for (const [a] of falls) share[((Math.round((a - turn) / (Math.PI / 2)) % 4) + 4) % 4]++;
  for (let k = 0; k < 4; k++) share[k] /= falls.length;
  const order = Math.hypot(s4, c4) / falls.length, main = share[0] + share[2] >= share[1] + share[3] ? 0 : 1;
  const two = [share[main], share[main + 2]], wide = share.filter(v => v >= 0.12).length;
  const form = order < 0.25 ? 'mixed' : Math.max(...share) >= 0.85 ? 'shed'
    : two[0] + two[1] >= 0.76 && Math.min(...two) >= 0.15 ? 'gable' : wide >= 3 ? 'hip' : 'mixed';
  const slopes = falls.map(f => f[1]).sort((a, b) => a - b), across = turn + main * Math.PI / 2 + Math.PI / 2;
  // bearing of the ridge from the north, 0-179; x is east, z is south
  const ridge = form === 'gable' || form === 'hip' ? Math.round(deg(Math.atan2(Math.cos(across), -Math.sin(across))) + 360) % 180 : null;
  return { form, levels, slope: Math.round(deg(slopes[slopes.length >> 1])), ridge, sure: +order.toFixed(2) };
}

/** Between two ridges, 0-90 degrees. */
export const ridgeTurn = (a, b) => { const d = Math.abs(a - b) % 180; return Math.min(d, 180 - d); };
