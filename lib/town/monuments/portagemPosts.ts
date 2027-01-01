import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drapedTop } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { v3, type MeshKit } from './modernParts.ts';
import { beforeBank, squareLand } from './santaClaraHeads.ts';

// What guided the traffic on the Portagem after the bridge of 1954: three lit bollards, six-sided, white with thin black edges, dark panes in white frames and a low dark cap, at the two ends of the narrow refuge, each before a mast of the trolleybus (tram1960.ts), and at the kerb of the bridge island, and
// on that island's lawn a thick pale mast with a round arrow sign for those who come off the bridge. Photograph delcampe-2315698021: its camera, worked out from five corners of the houses and three
// lamps, is good to 1.5 m. The ends of the refuge come from the town plan of 1960 and fit the bearing; the card delcampe-2279678815 shows the masts and bollards there too, and the back of the sign. Sizes off the lamp heads beside them, good to 15 %; the mast leaves the
// picture at the top, its height is a guess. The disc is a little darker than the white wall on the photograph, its arrow white: the grey-blue is a guess. Dossier: sites/coimbra-timeline/dossiers/year-1960/stops.md.

export const BOLLARDS: readonly P[] = [[-334.7, 224.3], [-323.1, 233.2], [-342.2, 250.1]];
export const DISC: { at: P; to: P; high: number; r: number; mast: number } = { at: [-339.1, 246.3], to: [-0.77, 0.638], high: 1.75, r: 0.58, mast: 9.5 };
export const BOLLARD = 1.3;
const SQUARE = { id: 'largo-da-portagem', kind: 'square', width: 0, line: [], from: 1954, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];

/** Six-sided, a side of it to who comes off the bridge: radius at the edges and height, m. The body spreads to its foot in an even curve. */
const TURN = 145 / 180 * Math.PI, BODY: readonly [number, number][] = [[0.222, 0.25], [0.19, 0.38], [0.167, 0.57], [0.151, 0.79], [0.142, 1.02]];
function bollard(kit: MeshKit, [x, z]: P, y: number, detail: Detail) {
  const n = 6, side = Math.PI / n, turn = (rows: readonly (readonly [number, number])[]) => turned(kit, x, z, rows.map(([r, h]): [number, number] => [r, y + h]), n, TURN - side);
  kit.material = 'iron'; turn([[0.263, -0.1], [0.263, 0.16], [0.2, 0.16]]);
  kit.material = 'white'; turn([[0.248, 0.16], [0.24, 0.25], [0.2, 0.25]]); turn(detail ? [BODY[0], BODY[2], BODY[4]] : BODY);
  turn([[0.12, 1.02], [0.172, 1.03], [0.19, 1.22], [0.1, 1.22]]);
  kit.material = 'settsDark'; turn([[0.1, 1.212], [0.203, 1.212], [0.203, 1.222], [0, BOLLARD]]);
  if (detail) return;
  for (let i = 0; i < n; i++) {
    // the dark pane in its white frame, in the middle of each side
    const a = TURN + i * 2 * side, [c, s] = [Math.cos(a), Math.sin(a)], on = (r: number, h: number, e: number) => v3(x + c * r - s * e, y + h, z + s * r + c * e), out = v3(c, -0.08, s), flat = (r: number) => r * Math.cos(side) + 0.003;
    kit.material = 'glass'; kit.quad(on(flat(0.1755), 1.06, -0.058), on(flat(0.1755), 1.06, 0.058), on(flat(0.187), 1.19, 0.064), on(flat(0.187), 1.19, -0.064), out);
    // the thin black line down each edge, and between the frames
    kit.material = 'iron';
    const b = a + side, [d, t] = [Math.cos(b), Math.sin(b)], v = (r: number, h: number, e: number) => v3(x + d * r - t * e, y + h, z + t * r + d * e);
    for (const [[r, h], [q, g]] of [...BODY.slice(1).map((to, k) => [BODY[k], to]), [[0.172, 1.03], [0.19, 1.212]]]) { kit.quad(v(r + 0.004, h, -0.008), v(r + 0.004, h, 0.008), v(q + 0.004, g, 0.008), v(q + 0.004, g, -0.008), v3(d, 0.1, t)); }
  }
}

function disc(kit: MeshKit, own: (p: P) => P, top: Ground, detail: Detail) {
  const [x, z] = own(DISC.at), y = top(x, z), [nx, nz] = DISC.to, n = detail ? 10 : 24;
  kit.material = 'concrete'; turned(kit, x, z, [[0.34, y - 0.1], [0.3, y + 0.12], [0.2, y + 0.34], [0.14, y + 0.36]], detail ? 6 : 12);
  kit.material = 'white'; turned(kit, x, z, [[0.14, y + 0.3], [0.09, y + DISC.mast], [0, y + DISC.mast + 0.04]], detail ? 5 : 10);
  // `a` to the right of who looks at the sign, `h` from its middle, `d` before the mast
  const v = (a: number, h: number, d: number) => v3(x + nx * d + nz * a, y + DISC.high + h, z + nz * d - nx * a), rim = (i: number, d: number, r = DISC.r) => { const t = i / n * Math.PI * 2; return v(Math.cos(t) * r, Math.sin(t) * r, d); };
  const face = v3(nx, 0, nz), back = v3(-nx, 0, -nz);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n * Math.PI * 2;
    kit.material = 'limeDove'; kit.quad(v(0, 0, 0.19), rim(i, 0.19), rim(i + 1, 0.19), v(0, 0, 0.19), face);
    kit.material = 'ironWhite'; kit.quad(v(0, 0, 0.15), rim(i, 0.15), rim(i + 1, 0.15), v(0, 0, 0.15), back); kit.quad(rim(i, 0.15), rim(i + 1, 0.15), rim(i + 1, 0.19), rim(i, 0.19), v3(nz * Math.cos(t), Math.sin(t), -nx * Math.cos(t)));
  }
  if (detail) return;
  kit.material = 'white'; kit.quad(v(-0.38, -0.045, 0.2), v(0.2, -0.045, 0.2), v(0.2, 0.045, 0.2), v(-0.38, 0.045, 0.2), face); kit.quad(v(0.2, -0.14, 0.2), v(0.4, 0, 0.2), v(0.4, 0, 0.2), v(0.2, 0.14, 0.2), face);
}

const portagemPosts: Builder = (kit, it, ground, detail) => {
  if (detail === 2) return;
  const [x0, z0] = it.at, floor = it.floor ?? 24.9, own = ([x, z]: P): P => [x - x0, z - z0], town = squareLand((x, z) => ground(x - x0, z - z0) + floor), c = [4, 8, 20][detail];
  const bed = drapedTop(bedOf(town, liftOf(SQUARE, detail), c, undefined, beforeBank), c), top: Ground = (x, z) => bed(x + x0, z + z0) - floor + [0.13, 0.16, 0.3][detail];
  for (const at of BOLLARDS) { const p = own(at); bollard(kit, p, top(...p), detail); }
  disc(kit, own, top, detail);
};
export const PORTAGEM_POSTS_KINDS: Record<string, Builder> = { portagemPosts };
