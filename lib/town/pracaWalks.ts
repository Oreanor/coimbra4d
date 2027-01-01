import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail, MeshKit } from './build.ts';
import type { Ground, P } from './city.ts';

// The paved walks along the houses of the Praça. The rules of the market of about 1525 set the sellers of bread, greens and fruit in rows along the paved walks of the square and keep them
// off the stones (Livro de Regimentos, arts. 255-257, in Trindade 2004, p. 152, n. 104): the middle was not paved. Their breadth, the stones, and that they were there by 1500: a guess.
// Dossier: sites/coimbra-timeline/dossiers/era-details.md, no. 441.
/** The foot of the houses to the east and to the west, north to south; the walk lies on the side of the square. */
export const WALKS: readonly (readonly P[])[] = [
  [[-303.05, 0], [-303.1, 19.4], [-303.6, 33.5], [-304.4, 42], [-304.1, 51.5]],
  [[-330, -18], [-328.1, 9], [-317.4, 75]],
];
export const WALK = 1.9;
const UP = v3(0, 1, 0);

/** `bed`: the top of the square as it is drawn. */
export function pracaWalks(kit: MeshKit, bed: Ground, detail: Detail) {
  if (detail > 1) return;
  const piece = detail ? 2.5 : 1, keep = kit.material;
  for (const [k, line] of WALKS.entries()) {
    const side = k ? -1 : 1, rows = line.slice(1).flatMap((b, i) => { const a = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / piece); return Array.from({ length: i + 2 < line.length ? n : n + 1 }, (_, j): P => [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); });
    const across = rows.map((p, i) => {
      const a = rows[Math.max(0, i - 1)], b = rows[Math.min(rows.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), out: P = [-(b[1] - a[1]) / l * side, (b[0] - a[0]) / l * side];
      return [0, WALK / 2, WALK - 0.22, WALK].map((d) => { const x = p[0] + out[0] * d, z = p[1] + out[1] * d; return v3(x, bed(x, z) + 0.03, z); });
    });
    for (let i = 1; i < across.length; i++) for (const s of [0, 1, 2]) { kit.material = s < 2 ? 'cobbles' : 'paving'; kit.quad(across[i - 1][s], across[i][s], across[i][s + 1], across[i - 1][s + 1], UP); }
  }
  kit.material = keep;
}
