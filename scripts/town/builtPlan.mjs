// What the buildings drawn one by one cover of the ground, for the paper map (scripts/map.mjs): the ranges with their courts as they are built, not the box round them.
// A square, a garden, a row of benches or a railway yard is such a thing as well, and its box lay over the whole town (ticket 1383).
import { MeshKit } from '../../lib/town/build.ts';

/** m over the land from which something counts as a building: paving, steps, benches, parterres and low walls stay below. */
export const TALL = 2.2;
/** m² of the smallest plan that is shown: a post, a lamp or the arm of a statue is none. */
export const LEAST = 8;
/** Kinds that are land built up: they stand high over the wide cells of the relief, and only what has a roof on them is a building. */
const BUILT_UP = /quay|ramp|terrace|yard|garden|^mainLine/i;
/** What lies on such land. Elsewhere it may lie on a roof: the walks of the cloister of Sé Velha are covered with earth. */
const LAND = new Set(['earth', 'bedEarth', 'pathEarth', 'pathSand', 'lawn', 'litter', 'leaf', 'hedge', 'cobbles', 'setts', 'gravel']);

/** Fills one triangle of the sheet, its corners in samples, into the mask: every sample whose middle lies inside. */
export function fill(mask, w, h, [[ax, ay], [bx, by], [cx, cy]]) {
  const turn = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (!turn) return;
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy))), s = Math.sign(turn);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5, Y = y + 0.5;
    if (s * ((bx - ax) * (Y - ay) - (by - ay) * (X - ax)) >= 0 && s * ((cx - bx) * (Y - by) - (cy - by) * (X - bx)) >= 0 && s * ((ax - cx) * (Y - cy) - (ay - cy) * (X - cx)) >= 0) mask[y * w + x] = 1;
  }
}
/** Takes every piece of fewer than `least` samples out of the mask. */
export function sweep(mask, w, least) {
  const seen = new Uint8Array(mask.length), stack = [], piece = [];
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || seen[i]) continue;
    piece.length = 0; stack.push(i); seen[i] = 1;
    while (stack.length) { const k = stack.pop(), x = k % w; piece.push(k); for (const [q, ok] of [[k - 1, x > 0], [k + 1, x < w - 1], [k - w, k >= w], [k + w, k + w < mask.length]]) if (ok && mask[q] && !seen[q]) { seen[q] = 1; stack.push(q); } }
    if (piece.length < least) for (const k of piece) mask[k] = 0;
  }
}
/** The mask of the sheet: `spot` takes metres to its samples, `ground` is the height of the land there. */
export function builtPlan(monuments, year, { builders, ground, spot, w, h, samples }) {
  const mask = new Uint8Array(w * h);
  for (const m of monuments) {
    // (the terraces of the Botanical Garden and the two long quays are land, however high they stand over the wide cells of the relief)
    const build = builders[m.kind]; if (!build || /^garden[A-Z]|^stationQuay$|^riverRamp$/.test(m.kind)) continue;
    const kit = new MeshKit(), a = m.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), place = (x, z) => [m.at[0] - c * x + s * z, m.at[1] - s * x - c * z];
    build(kit, m, (x, z) => ground(...place(x, z)) - m.floor, 1, year);
    for (const [material, geo] of kit.finish()) {
      if (LAND.has(material) && BUILT_UP.test(m.kind)) { geo.dispose(); continue; }
      const p = geo.getAttribute('position'), n = geo.getAttribute('normal');
      for (let i = 0; i < p.count; i += 3) {
        if (n.getY(i) <= 0.1) continue;
        const tri = [i, i + 1, i + 2].map((j) => place(p.getX(j), p.getZ(j))), high = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 + m.floor;
        if (high - ground((tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3) >= TALL) fill(mask, w, h, tri.map(spot));
      }
      geo.dispose();
    }
  }
  sweep(mask, w, LEAST * samples);
  return mask;
}
