import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground, P, Street } from '../city.ts';
import { eased } from '../paving.ts';
import { clamp, pathOf } from '../walls.ts';

// Estação Nova – Universidade, line 1 of the electric tramway. See gaps1-381
// for the route, alta-102, 144, 216 and 339 for the last climb. Metres east
// and south of the forum. The junction radii and points are reconstructed.
type Section = { line: P[]; double?: boolean; single?: 'start' | 'end'; loop?: boolean };
export function tramSection({ id, line }: Street): Section | undefined {
  switch (id) {
    case 'largo-das-ameias':
      return { line: [[-525, 36], [-525.7, 48.41], [-523.7, 51.9]] };
    case 'avenida-emidio-navarro-oeste':
      return { line: [...line].reverse() };
    case 'largo-da-portagem-1875': // around the river side of Aguiar's plinth
      return { line: [[-352.9, 207.8], [-345, 213.96], [-333.3, 218.45], [-317.5, 219.7], [-307.5, 213], [-306, 200]] };
    case 'rua-ferreira-borges':
      return { line: [...line.slice(2)].reverse().concat([[-282.9, -23], [-282.95, -30]]), double: true, single: 'start' };
    case 'rua-visconde-da-luz':
      return { line: [[-282.95, -30], [-283, -35], [-284.4, -41], ...line.slice(2)], double: true };
    case 'praca-8-de-maio':
      return { line: [[-290.4, -187.2], [-290.8, -197.2], [-288.8, -220], [-293, -236], [-297, -247], [-299, -258], [-298, -264.59], [-294, -265.2]], double: true };
    case 'rua-olimpio-nicolau-rui-fernandes-1889':
      return { line: line.slice(3, -1).reverse(), double: true };
    case 'avenida-sa-da-bandeira-head':
      return { line: [[27.1, -289.8], [35.3, -288.79], [49, -278], ...line.slice(1, -2).reverse(), [101.4, -253.7], line[0]], double: true };
    case 'avenida-sa-da-bandeira-sul':
      return { line: line.slice(1), double: true };
    case 'praca-da-republica':
      return { line: [[464.4, -36.2], [487.4, -19], [495, -15.5], [513.33, -18.9], [512.3, -5.2]], double: true };
    case 'rua-alexandre-herculano':
      // Round the small island of houses at the Arcos do Jardim. One track
      // continues up São Bento, the other route turned under the aqueduct.
      return { line: [...line.slice(1).reverse(), [499.6, 241.7], [498.4, 254.8], [492, 263.7], [480, 260.4], [469, 255.65], [463.5, 256.5]], double: true, single: 'end' };
    case 'rua-de-sao-bento':
      return { line, loop: true };
    case 'largo-do-castelo':
      return { line: [[189, 101], [198.5, 96.92], [205.3, 88.4], [211.1, 85.44], [216.5, 89]] };
    case 'rua-larga-velha':
      return { line: [[25, 141.65], ...line.slice(1)] };
  }
}

const UP = v3(0, 1, 0), HALF_GAUGE = 0.5;
const ease = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

/** A metre between the inside edges of the heads. A black flangeway is cut
 * into the paving beside each rail. Follow the actual street surface, including
 * junctions, rather than a constant gradient between stops. */
export function tramRails(kit: MeshKit, section: Section, ground: Ground, surface: Ground, detail: Detail) {
  if (detail === 2) return;
  const path = pathOf(eased(section.line, 10)), length = path.length;
  const ss = path.cuts(0, length, detail ? 3.75 : 1.4);
  const gap = (s: number) => {
    if (section.loop) return ease((s - 5) / 15) * ease((76 - s) / 16);
    if (!section.single) return 1;
    // The lower end is single up to Almedina. At the other end the line
    // converges at the turn from Alexandre Herculano towards São Bento.
    return section.single === 'start' ? ease((s - 178) / 21) : ease((length - 35 - s) / 24);
  };
  const tracks = section.double || section.loop ? [-1, 1] : [0];
  // Match the rails at the edge of a square even where the square and the street
  // are drawn at different heights. A short cobbled link closes the unpaved
  // gap in the 1934 street survey at the east end of Estrada de Santana.
  const level = (s: number, x: number, z: number) => {
    const apron = section.single === 'end' ? ease((length - s - 5) / 8) * ease((s - length + 57) / 7) : 0;
    const nearEnd = Math.min(s, length - s);
    const lift = (detail ? 0.23 : 0.082) + (detail ? 0.127 : 0.077) * ease((26 - nearEnd) / 12);
    return Math.max(surface(x, z), ground(x, z) + lift + apron * 0.15);
  };
  const rows = ss.map((s) => ({ s, p: path.spot(s), half: gap(s) * 1.23 }));
  if (section.single === 'end') {
    kit.material = 'cobbles';
    const cross = ({ p, s }: typeof rows[number], u: number) => {
      const x = p.x + p.nx * u, z = p.z + p.nz * u;
      return v3(x, level(s, x, z) - 0.01, z);
    };
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1], b = rows[i];
      if (b.s < length - 56 || a.s > length - 5) continue;
      for (const u of [-2, -1, 0, 1]) kit.quad(cross(a, u), cross(b, u), cross(b, u + 1), cross(a, u + 1), UP);
    }
  }
  for (const track of tracks) for (const sign of [-1, 1]) {
    const rail = rows.map(({ p, half, s }) => {
      const centre = track * half + sign * (HALF_GAUGE + 0.03);
      const h = level(s, p.x + p.nx * centre, p.z + p.nz * centre);
      const edge = (d: number) => {
        const u = centre + sign * d;
        return v3(p.x + p.nx * u, h + (detail ? 0.05 : 0.038), p.z + p.nz * u);
      };
      return [edge(-0.085), edge(-0.03), edge(0.03)];
    });
    // A ridge between samples can stick through the metal on the steep climb.
    for (let i = 1; i < ss.length; i++) {
      const a = rail[i - 1][1], b = rail[i][1];
      const rise = level((ss[i - 1] + ss[i]) / 2, (a.x + b.x) / 2, (a.z + b.z) / 2) + 0.014 - (a.y + b.y) / 2;
      if (rise > 0) for (const k of [i - 1, i]) for (const p of rail[k]) p.y += rise;
    }
    for (let i = 1; i < ss.length; i++) {
      if (track === 1 && !rows[i - 1].half && !rows[i].half) continue;
      const a = rail[i - 1], b = rail[i];
      kit.material = 'iron';
      kit.quad(a[0], b[0], b[detail ? 2 : 1], a[detail ? 2 : 1], UP);
      if (!detail) {
        kit.material = 'lead';
        kit.quad(a[1], b[1], b[2], a[2], UP);
      }
    }
  }
}
