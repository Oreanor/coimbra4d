import type { Builder } from '../build.ts';
import { v3, type MeshKit } from './modernParts.ts';

// The Coliseu of Santa Clara, a bullring of timber: opened on 26 July 1925, burnt on 4 April 1935.
// Plan: De Gröer's plan of 1932-38, a ring 66 m across with a roofed belt 6 m deep, tiers
// under the sky inside it and a gap in them to the north-north-west. Height, roof, dark
// boards and the pale box over the eastern tiers: a photograph from the hill (França 2015,
// fig. 43), good to about a metre. Rows, posts, rails and the gate are guesses.
//
// Frame: centre 0, z out through the gap in the tiers, floor 21.7.

export const RING = { out: 33.3, roof: 27.4, tiers: 20.3, barrier: 18.3, wall: 10.5, eaves: 11 } as const;
const N = 48, UP = v3(0, 1, 0), STEP = Math.PI * 2 / N;
/** The tiers leave these bays open: the way in. */
const open = (k: number) => k <= 1 || k === N - 1;
const LOW = 1.7, HIGH = 5.6;

function box(kit: MeshKit, a: number, r0: number, r1: number, half: number, y0: number, y1: number) {
  const o = v3(Math.sin(a), 0, Math.cos(a)), s = v3(o.z, 0, -o.x), p = (r: number, u: number, y: number) => v3(o.x * r + s.x * u, y, o.z * r + s.z * u);
  kit.quad(p(r1, -half, y0), p(r1, half, y0), p(r1, half, y1), p(r1, -half, y1), o);
  kit.quad(p(r0, half, y0), p(r0, -half, y0), p(r0, -half, y1), p(r0, half, y1), o.clone().negate());
  kit.quad(p(r1, half, y0), p(r0, half, y0), p(r0, half, y1), p(r1, half, y1), s);
  kit.quad(p(r0, -half, y0), p(r1, -half, y0), p(r1, -half, y1), p(r0, -half, y1), s.clone().negate());
  kit.quad(p(r0, -half, y1), p(r1, -half, y1), p(r1, half, y1), p(r0, half, y1), UP);
}

export const bullring: Builder = (kit, it, ground, detail) => {
  const { out, roof, tiers, barrier, wall, eaves } = RING, skip = [1, 1, 2][detail];
  // bay k is centred on k·STEP
  const p = (k: number, r: number, y: number) => v3(Math.sin((k - 0.5) * STEP) * r, y, Math.cos((k - 0.5) * STEP) * r);
  const mid = (k: number) => v3(Math.sin((k + (skip - 1) / 2) * STEP), 0, Math.cos((k + (skip - 1) / 2) * STEP));
  let foot = 0;
  for (let k = 0; k < N; k++) { const q = p(k, out, 0); foot = Math.min(foot, ground(q.x, q.z)); }
  foot -= 0.6;
  const ring = (k: number, r0: number, y0: number, r1: number, y1: number, n: ReturnType<typeof v3>) => kit.quad(p(k, r0, y0), p(k + skip, r0, y0), p(k + skip, r1, y1), p(k, r1, y1), n);
  for (let k = 0; k < N; k += skip) {
    const o = mid(k), i = o.clone().negate(), way = open(k);
    kit.material = 'timberWorn'; ring(k, out, foot, out, wall - 0.06, o); // ends under the roof's slope
    kit.material = 'timber'; ring(k, out - 0.15, way ? 0 : HIGH, out - 0.15, wall - 0.06, i);
    // the roof falls outwards a little; its underside
    kit.material = 'limeGrey'; ring(k, out + 0.35, wall - 0.05, roof - 0.35, eaves + 0.1, v3(o.x * 0.08, 1, o.z * 0.08));
    kit.material = 'timberDark'; ring(k, out - 0.15, wall - 0.15, roof - 0.35, eaves, v3(0, -1, 0));
    kit.material = 'timberPale'; ring(k, roof - 0.35, eaves - 0.35, roof - 0.35, eaves + 0.1, i); ring(k, out + 0.35, wall - 0.3, out + 0.35, wall - 0.05, o);
    // sand, and the fence round it
    kit.material = 'sand'; kit.tri(v3(0, 0.08, 0), p(k, barrier, 0.08), p(k + skip, barrier, 0.08), UP); ring(k, barrier, 0.06, way ? out - 0.15 : tiers, 0.06, UP);
    kit.material = 'oxblood'; ring(k, barrier, 0, barrier, 1.4, i); ring(k, barrier + 0.12, 0, barrier + 0.12, 1.4, o);
    ring(k, barrier, 1.4, barrier + 0.12, 1.4, UP);
    if (way) continue;
    kit.material = 'timber'; ring(k, tiers, 0, tiers, LOW, i);
    if (detail === 0) {
      const rows = 9, dr = (roof - tiers) / rows, dy = (HIGH - LOW) / rows;
      for (let j = 0; j < rows; j++) {
        kit.material = 'timberPale'; ring(k, tiers + dr * j, LOW + dy * j, tiers + dr * (j + 1), LOW + dy * j, UP);
        kit.material = 'timber'; ring(k, tiers + dr * (j + 1), LOW + dy * j, tiers + dr * (j + 1), LOW + dy * (j + 1), i);
      }
    } else { kit.material = 'timberPale'; ring(k, tiers, LOW, roof, HIGH, v3(i.x * 0.5, 1, i.z * 0.5)); }
    kit.material = 'timberPale'; ring(k, roof, HIGH, out - 0.15, HIGH, UP);
    if (detail < 2) { kit.material = 'timberPale'; ring(k, roof, HIGH, roof, HIGH + 0.95, i); ring(k, roof + 0.08, HIGH, roof + 0.08, HIGH + 0.95, o); ring(k, roof, HIGH + 0.95, roof + 0.08, HIGH + 0.95, UP); }
  }
  // the two sides of the way in
  kit.material = 'timber';
  for (const [k, s] of [[2, -1], [detail === 2 ? N : N - 1, 1]] as const) { // far off the bays go in twos, and the last pair is closed
    const a = (k - 0.5) * STEP, n = v3(Math.cos(a) * s, 0, -Math.sin(a) * s);
    kit.quad(p(k, tiers, 0), p(k, roof, 0), p(k, roof, HIGH), p(k, tiers, LOW), n);
    kit.quad(p(k, roof, 0), p(k, out - 0.15, 0), p(k, out - 0.15, HIGH), p(k, roof, HIGH), n);
  }
  if (detail < 2) {
    // posts under the roof's inner edge, uprights on the boards outside
    for (let k = 0; k < N; k++) {
      const a = (k - 0.5) * STEP;
      kit.material = 'timberPale'; box(kit, a, roof - 0.12, roof + 0.12, 0.12, k > 1 && k < N ? HIGH : 0, eaves);
      if (detail === 0) { kit.material = 'timberDark'; for (const b of [a, a + STEP / 2]) box(kit, b, out - 0.1, out + (b === a ? 0.16 : 0.05), 0.09, foot, wall - 0.3); }
    }
    kit.material = 'door'; box(kit, 0, out - 0.05, out + 0.1, 1.9, 0, 3.6);
    kit.material = 'timberPale'; box(kit, 0, out - 0.05, out + 0.18, 2.1, 3.6, 3.85);
    // the dark opening under the eaves to the south-south-west
    kit.material = 'dark'; box(kit, 2.318, out - 0.1, out + 0.06, 1.6, wall - 2.9, wall - 0.9);
  }
  // the pale flat-roofed box over the eastern tiers: perhaps the projector's cabin, the one part of concrete
  kit.material = 'concrete'; box(kit, -1.48, 22.6, 26.6, 4.4, 2, 7);
  if (detail < 2) { kit.material = 'dark'; box(kit, -1.48, 22.54, 22.7, 0.5, 5.3, 6); }
  // the wall of the plot to the south
  if (detail < 2) {
    const t = it.turn * Math.PI / 180, ox = Math.sin(t), oz = -Math.cos(t), at = ([x, z]: readonly [number, number]) => { const dx = x - it.at[0], dz = z - it.at[1]; return [dx * oz - dz * ox, dx * ox + dz * oz] as const; };
    const run = ([[-675.5, 862], [-665.5, 881], [-711, 897.6]] as const).map(at);
    kit.material = 'limeAsh';
    for (let j = 0; j < 2; j++) {
      const [a, b] = [run[j], run[j + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = v3((b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l), g = Math.min(ground(...a), ground(...b)) - 0.3, h = 2.1;
      const c = (q: readonly [number, number] | readonly number[], s: number, y: number) => v3(q[0] + n.x * 0.15 * s, y, q[1] + n.z * 0.15 * s);
      kit.quad(c(a, 1, g), c(b, 1, g), c(b, 1, h), c(a, 1, h), n); kit.quad(c(b, -1, g), c(a, -1, g), c(a, -1, h), c(b, -1, h), n.clone().negate());
      kit.quad(c(a, -1, h), c(b, -1, h), c(b, 1, h), c(a, 1, h), UP);
      const e = v3(b[0] - a[0], 0, b[1] - a[1]).normalize(); kit.quad(c(b, 1, g), c(b, -1, g), c(b, -1, h), c(b, 1, h), e); kit.quad(c(a, 1, g), c(a, -1, g), c(a, -1, h), c(a, 1, h), e.clone().negate());
    }
  }
};

export const BULLRING_KINDS: Record<string, Builder> = { bullring };
