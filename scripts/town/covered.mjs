// Openings that a plate of their own house lies over: a painted foot of the wall drawn right across the doors, a band over a cellar light.
// Blinds, grilles and the parapets of loggias belong before an opening and are left out.

/** How far before the wall a plate still counts as lying on it, m, and the share of an opening it may hide (a doorstep, the edge of a surround). */
const NEAR = [0.004, 0.09], SHARE = 0.12;
const BEFORE = /^(iron|ironWhite|ironGreen|bronze\w*|leaf|hedge|glass\w*)$/;

/**
 * @param {ReadonlyMap<string, readonly number[]>} parts the faces of the house (MeshKit.parts): x, y, z and a normal for each corner
 * @param {{ f: any, y: number, holes: readonly any[] }[]} rows the openings as the walls draw them (openingWatch)
 * @returns {{ pane: string, x: number, y: number, z: number, share: number, by: string[] }[]}
 */
export function coveredOpenings(parts, rows) {
  const out = [];
  for (const { f, y, holes } of rows) {
    if (!holes.length) continue;
    const a = f.at(0, 0, 0), b = f.at(1, 0, 0).sub(a), n = f.out, plates = [];
    for (const [name, list] of parts) {
      if (BEFORE.test(name)) continue;
      for (let k = 0; k < list.length; k += 18) {
        if (list[k + 3] * n.x + list[k + 5] * n.z < 0.98) continue;
        const p = [0, 6, 12].map((j) => { const x = list[k + j] - a.x, z = list[k + j + 2] - a.z; return [x * b.x + z * b.z, list[k + j + 1], x * n.x + z * n.z]; });
        const d = (p[0][2] + p[1][2] + p[2][2]) / 3;
        if (d > NEAR[0] && d < NEAR[1]) plates.push({ name, p });
      }
    }
    if (plates.length) for (const o of holes) {
      if (o.pane === 'loggia' || o.rollerDrop) continue;
      const by = new Set(); let hit = 0, all = 0;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) {
        const u = o.u + o.half * ((i + 0.5) / 2.5 - 1), v = y + o.y0 + (o.y1 - o.y0) * (j + 0.5) / 8; all++;
        const over = plates.find(({ p }) => { const s = [[0, 1], [1, 2], [2, 0]].map(([q, r]) => (p[r][0] - p[q][0]) * (v - p[q][1]) - (p[r][1] - p[q][1]) * (u - p[q][0])); return s.every((w) => w >= 0) || s.every((w) => w <= 0); });
        if (over) { hit++; by.add(over.name); }
      }
      if (hit / all >= SHARE) { const at = f.at(o.u, y + o.y0, 0); out.push({ pane: o.pane, x: +at.x.toFixed(2), y: +at.y.toFixed(2), z: +at.z.toFixed(2), share: hit / all, by: [...by] }); }
    }
  }
  return out;
}
