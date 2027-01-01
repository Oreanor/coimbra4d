import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { boxFaces, type MeshKit, v3 } from './modernParts.ts';

// The glass cabin of the car park on the Avenida Navarro and the round building on the island by the bridge, both on the town plan of 1960 (coimbra-46).
// The cabin was measured on the card delcampe-1265799188, its camera worked out from the masts and the trees of the quay; of the round one only its plan
// and some white posts under a tree are seen. What is a guess: sites/coimbra-timeline/dossiers/year-1960/navarro-pavilions.md. No signs, no goods.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type P = readonly [number, number];

/** A raised island: its kerb, and the ground on it. The ring goes round once. */
function island(kit: MeshKit, ring: readonly P[], middle: P, top: string, high: number, wide: number, low: number) {
  const inner = ring.map(([x, z]): P => { const dx = x - middle[0], dz = z - middle[1], l = Math.hypot(dx, dz); return [x - dx / l * wide, z - dz / l * wide]; });
  for (let i = 0; i < ring.length; i++) {
    const k = (i + 1) % ring.length, [a, b, c, d] = [ring[i], ring[k], inner[k], inner[i]], at = ([x, z]: P, y: number) => v3(x, y, z);
    kit.material = 'kerb'; kit.quad(at(a, low), at(b, low), at(b, high), at(a, high), v3((a[0] + b[0]) / 2 - middle[0], 0, (a[1] + b[1]) / 2 - middle[1])); kit.quad(at(a, high), at(b, high), at(c, high), at(d, high), UP);
    kit.material = top; kit.tri(at(d, high), at(c, high), at(middle, high), UP);
  }
}
/** How deep the walls go: under the lowest ground round the place. */
const under = (ground: Ground, ring: readonly P[]) => Math.min(0, ...ring.map(([x, z]) => ground(x, z))) - 0.3;

/** Half the side of the cabin, its sill, the top of the panes, the under side and the top of the slab, how far that comes out, m. */
const H = 1.25, BACK = -2 * H, SILL = 1.28, HEAD = 2.16, SLAB = 2.28, TOP = 2.41, OVER = 0.5;

const quayCabin: Builder = (kit, _it, ground, detail) => {
  // rounded towards the avenue, as its kerb is on the card
  const n = [12, 6, 4][detail], r = 1.75, ring: P[] = [[r, BACK - 0.4], [r, 0.75], ...Array.from({ length: n - 1 }, (_, i): P => { const a = Math.PI * (i + 1) / n; return [Math.cos(a) * r, 0.75 + Math.sin(a) * r]; }), [-r, 0.75], [-r, BACK - 0.4]], low = under(ground, ring), y = 0.13;
  island(kit, ring, [0, -0.6], 'asphalt', y, 0.22, low);
  for (const [i, { f, half }] of boxFaces(kit, -H, BACK, H, 0).entries()) {
    // the lower wall, over it a strip of small panes; the door is at the river's end of the side towards the station
    kit.material = 'white'; f.panel(-half, half, y, SILL, 0);
    if (detail === 2) { kit.material = 'glass'; f.panel(-half, half, SILL, HEAD, 0); kit.material = 'white'; f.panel(-half, half, HEAD, SLAB, 0); continue; }
    kit.material = 'glass'; f.panel(-half + 0.08, half - 0.08, SILL + 0.06, HEAD, -0.06);
    kit.material = 'white'; f.block(-half, half, SILL, SILL + 0.06, -0.1, 0.05); f.block(-half, half, HEAD, SLAB, -0.1, 0.02); for (const s of [-1, 1]) f.block(s * half - (s > 0 ? 0.1 : 0), s * half + (s < 0 ? 0.1 : 0), SILL, HEAD, -0.1, 0.02);
    const bars = detail ? 2 : 6, a = -half + 0.1, b = half - 0.1;
    for (let k = 1; k < bars; k++) { const u = a + (b - a) * k / bars; f.block(u - 0.02, u + 0.02, SILL + 0.06, HEAD, -0.06, 0); }
    if (!detail) f.block(a, b, (SILL + HEAD) / 2 + 0.01, (SILL + HEAD) / 2 + 0.05, -0.06, 0);
    // (on the card the door is a paler leaf of the whole height)
    if (i === 1) { const u = 0.72; kit.material = 'ironWhite'; f.block(u - 0.42, u + 0.42, y + 0.03, SILL - 0.05, 0, 0.03); }
  }
  // the flat slab over it all
  const o = H + OVER, z0 = BACK - OVER, z1 = OVER, q = (x: number, h: number, z: number) => v3(x, h, z);
  kit.material = 'concrete'; kit.quad(q(-o, TOP, z1), q(o, TOP, z1), q(o, TOP, z0), q(-o, TOP, z0), UP);
  kit.material = 'white'; kit.quad(q(-o, SLAB, z1), q(o, SLAB, z1), q(o, SLAB, z0), q(-o, SLAB, z0), DOWN);
  for (const { f, half } of boxFaces(kit, -o, z0, o, z1)) f.panel(-half, half, SLAB, TOP, 0);
};

/** The round building, 4.4 m across its posts, on a round pavement of 7 m; its middle lies MID behind the front. Posts, a drum within and a flat roof are what the white strokes on the card allow. */
const MID = -2.45;
const quayRound: Builder = (kit, _it, ground, detail) => {
  const n = [24, 12, 8][detail], round = (r: number, m = n): P[] => Array.from({ length: m }, (_, i): P => { const a = (i + 0.5) / m * 2 * Math.PI; return [Math.cos(a) * r, MID + Math.sin(a) * r]; }), plate = round(3.5), low = under(ground, plate), y = 0.13, eaves = 3.1, top = 3.26;
  island(kit, plate, [0, MID], 'paving', y, 0.25, low);
  const drum = (r: number, y0: number, y1: number) => { const p = round(r); for (let i = 0; i < n; i++) { const [a, b] = [p[i], p[(i + 1) % n]]; kit.quad(v3(a[0], y0, a[1]), v3(b[0], y0, b[1]), v3(b[0], y1, b[1]), v3(a[0], y1, a[1]), v3(a[0] + b[0], 0, a[1] + b[1] - MID * 2)); } }, disc = (r: number, h: number, up: boolean) => kit.fan(round(r).map(([x, z]) => v3(x, h, z)), up ? UP : DOWN);
  kit.material = 'white'; drum(1.45, y, eaves);
  if (detail < 2) for (const [x, z] of round(2.1, 12)) kit.box(x, z, y, eaves, 0.08, 0.08, [false, false]);
  disc(2.45, eaves, false); drum(2.45, eaves, top); kit.material = 'concrete'; disc(2.45, top, true);
};

export const QUAY_CABIN_KINDS: Record<string, Builder> = { quayCabin, quayRound };
