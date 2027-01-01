import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { faceAt, LAID, RAMP_WAY, rampAt } from './almeidaYard.ts';
import type { Detail } from './build.ts';
import type { P, Street } from './city.ts';
import { courseOf, liftOf } from './paving.ts';

// The stone wall right of house 2375 on Rua Doutor António José de Almeida, 2026 (ticket 1269). It holds the ramp of Rua Adolfo Coelho up to 6 m above the street and comes
// down with it in steps of 0.4 m, each with a band of stone on top. Steps and band off the panorama of June 2026 at 40.2123377, -8.4175359 (+-0.2 m), face and tops checked by
// the laser of 2024: dossiers/today/rua-antonio-jose-de-almeida/facades-618.md. How old it is no source says, so it is drawn for today only.
const STREET = 'rua-antonio-jose-de-almeida-2';
/** From where to where, and the height of the top. */
export const STEPS: readonly (readonly [from: number, to: number, top: number])[] = [[680.95, 682.3, 131.2], [682.3, 686, 130.65], [686, 689.4, 130.2], [689.4, 693.4, 129.85], [693.4, 697, 129.45], [697, 700.5, 129.05], [700.5, 704, 128.65], [704, 707.5, 128.25], [707.5, 711, 127.85], [711, 714.5, 127.45], [714.5, 716.7, 127.05]];
/** Its end is broken off and slopes down to the setts (panorama of June 2026 at 40.2123708, -8.4171774); the ramp is asphalt, and setts only from here on. */
const END = [716.7, 718.3, 126.95, 126.1] as const, SETTS = 717;
type P3 = readonly [x: number, z: number, y: number];
const THICK = 0.5, BAND = 0.38, OUT = 0.08;

export function almeidaWall(kit: MeshKit, way: Street, detail: Detail, year: number) {
  if (year !== 2026 || (way.id !== STREET && way.id !== RAMP_WAY)) return;
  const save = kit.material, up = liftOf(way, detail) - LAID, sky = v3(0, 1, 0), at = (x: number, into: number, y: number) => v3(x, y, faceAt(x)[1] - into);
  if (way.id === STREET) {
    const slab = (a: number, b: number, d0: number, d1: number, y0: number, y1: number) => kit.loft([at(a, d0, y0), at(b, d0, y0), at(b, d1, y0), at(a, d1, y0)], [at(a, d0, y1), at(b, d0, y1), at(b, d1, y1), at(a, d1, y1)], [true, true]);
    STEPS.forEach(([a, b, top], i) => {
      kit.material = 'stoneOld'; slab(a, b, 0, THICK, faceAt(a)[2] - 0.6, top - BAND);
      kit.material = 'limeSmoke'; slab(a - (i ? OUT : 0), b, -OUT, THICK + OUT, top - BAND, top);
      if (detail) return;
      // the holes that let the water out, in three rows
      kit.material = 'dark'; for (const [down, shift] of [[1.05, 0], [2.3, 1.1], [3.5, 0.3]]) for (let x = a + 0.5 + shift; x < b - 0.2; x += 2.2) { const y = top - BAND - down; if (y > faceAt(x)[2] + 0.4) slab(x, x + 0.1, -0.01, 0.02, y, y + 0.22); }
    });
    { const [a, b, y0, y1] = END, foot = faceAt(a)[2] - 0.6; kit.material = 'stoneOld'; kit.loft([at(a, 0, foot), at(b, 0, foot), at(b, THICK, foot), at(a, THICK, foot)], [at(a, 0, y0), at(b, 0, y1), at(b, THICK, y1), at(a, THICK, y0)], [true, true]); }
    // the pavement from the edge of the drawn street to the wall
    const path = courseOf(way), half = way.width / 2, xs = [681, ...STEPS.map((s) => s[1]), END[1]];
    const edge = xs.map((x) => { const f = faceAt(x), n = path.nearest([x, f[1]]), c = path.spot(n.s), t = Math.min(1, (half - 0.05) / (n.away || 1)); return v3(c.x + (x - c.x) * t, f[2] + up + 0.142, c.z + (f[1] - c.z) * t); });
    kit.material = 'marble'; for (let i = 1; i < xs.length; i++) kit.quad(at(xs[i - 1], 0, edge[i - 1].y), at(xs[i], 0, edge[i].y), edge[i], edge[i - 1], sky);
  } else {
    // the roadway of the ramp from the wall to the walls of the gardens, wider than the way that is drawn on it
    const xs = [684, 687, 690, 694, 697, 703, 709, SETTS, 721.5, 727], y = (x: number) => rampAt(x) + up - 0.04, wide = (x: number) => x < 690 ? 5 : x > 720 ? 5.9 : 6.2;
    for (let i = 1; i < xs.length; i++) { const [a, b] = [xs[i - 1], xs[i]]; kit.material = b > SETTS ? 'cobbles' : 'asphalt'; kit.quad(at(a, THICK - 0.05, y(a)), at(b, THICK - 0.05, y(b)), at(b, wide(b), y(b)), at(a, wide(a), y(a)), sky); }
    // the first setts past the asphalt: the ramp is drawn 0.2 m over its mouth, and past the end of the wall they come down to the street as well
    const join = ([[SETTS, 126.62, 0.45, 126.5], [END[1], 126.5, 0, 125.86], [719.8, 126.385, 0, 125.83]] as const).map(([x, y3, d, y0]) => [at(x, d, y0 + up), at(x, 3, y3 + up), at(x, 6.2, y3 + up)]);
    kit.material = 'cobbles'; for (let i = 1; i < join.length; i++) for (const k of [0, 1]) kit.quad(join[i - 1][k], join[i][k], join[i][k + 1], join[i - 1][k + 1], sky);
    // the drive up to the garages, beside it: heights of the laser at its west and its east side
    const drive: readonly (readonly [west: P3, east: P3])[] = [[[712, -374, 126.95], [727, -376.5, 126.05]], [[711.6, -377.5, 127.25], [726, -378.5, 126.6]], [[711.6, -380, 127.4], [726, -380.5, 127.2]], [[711.6, -383, 127.7], [726, -383, 127.85]], [[711.6, -386, 128], [725, -386, 128.35]], [[711.6, -393.6, 128.4], [723.5, -393.6, 128.5]]], spot = ([x, z, y]: P3, over = -0.04 + up) => v3(x, y + over, z);
    drive.slice(1).forEach(([w, e], i) => kit.quad(spot(drive[i][0]), spot(drive[i][1]), spot(e), spot(w), sky));
    kit.quad(spot(drive[0][0], -0.5 + up), spot(drive[0][1], -0.5 + up), spot(drive[0][1]), spot(drive[0][0]), v3(0, 0, 1)); // its edge, a little over the ramp
    // level cobbles from there to the stone wall of house 1150880328 (126.0 m by the laser of 2024, panorama of June 2026)
    const flat = (x: number, z: number) => v3(x, rampAt(x) + up - 0.045, z); kit.quad(flat(725.6, -369.8), flat(734, -370.8), flat(733.7, -371.75), flat(726.9, -375.95), sky);
    const rim = (z: number, y: number) => v3(728.7, y + up, z); kit.quad(rim(-370.25, 126.1), flat(734, -370.8), flat(733.7, -371.75), rim(-374.6, 126.2), sky); // (they rise to the setts of the mouth)
    // the wall of rough white stone beside its entrance (panorama of June 2026), and the walls that hold the gardens round it; what those are of is not seen
    const wall = (finish: string, p: P, q: P, thick: number, foot: number, top: number) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(q[1] - p[1]) / d * thick, (p[0] - q[0]) / d * thick], ring = (y: number) => [v3(p[0], y, p[1]), v3(q[0], y, q[1]), v3(q[0] + n[0], y, q[1] + n[1]), v3(p[0] + n[0], y, p[1] + n[1])]; kit.material = finish; kit.loft(ring(foot), ring(top), [true, true]); };
    // (rough stones as on the podium of the flats beyond, coelho622Fronts.ts)
    const A: P = [712.2, -374.1], B: P = [718.4, -374.9], on = (u: number): P => [A[0] + (B[0] - A[0]) * u / 6.25, A[1] + (B[1] - A[1]) * u / 6.25];
    wall('rubbleGrey', A, B, 1.8, 126, 132.05); if (detail < 2) for (let y = 126.6, r = 0; y < 131.5; y += 0.5, r++) for (let u = (r % 2) * 0.5; u < 5.3; u += detail ? 3.4 : 1.7) wall(r % 3 ? 'rubbleDark' : 'limeWarm', on(u), on(u + 0.85), -0.05, y, y + 0.42);
    wall('limeSmoke', [712.3, -375.5], [711.6, -378.3], -0.4, 126.5, 132.05); wall('limeSmoke', [711.6, -378.3], [711.6, -393.9], -0.4, 126.8, 134.3); wall('limeSmoke', [711.3, -393.5], [723.4, -393.5], 0.4, 127.5, 135.2);
  }
  kit.material = save;
}
