import type { Detail, MeshKit } from './build.ts';
import type { Ground, House, P } from './city.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

/**
 * The water tower on Rua Flávio Rodrigues, 2026: a round tank with a coned foot on an open frame of six concrete posts, no dwelling.
 * Its roof is by the laser of 2024 (192.95 m). All else is measured on three Street View panoramas of September 2026, whose sight lines
 * meet on its axis within 0.4°; the levels agree within 0.5 m. The company's lettering and the telephone aerials are left out.
 * The land drawn here lies some 2.5 m under the real knoll: the posts run on down to it.
 * Dossier: sites/coimbra-timeline/dossiers/today/rua-flavio-rodrigues/README.md
 */
const SEED = 1803496863;
export const isWaterTower = (h: House, year: number) => year === 2026 && h.seed === SEED && h.outline?.length === 14 && h.outline[0][0] === 1691.9;

const AXIS: P = [1687.1, -963.1], RAD = Math.PI / 180;
/** One post looks south-east, to 115.7° of the compass; the others follow by sixths. */
const FIRST = 115.7;
const TOP = 192.95, COPING = 191.85, WHITE = 188.35, BOWL = 187.75, NECK = 186.85, RING = 185.9, DECK = 184.4, SOFFIT = 183.8;
/** Tops of the three belts of ties. */
const BELTS = [180, 175.8, 171.65], TIE = .57;
const TANK = 5.45, NECK_OUT = 4.3, NECK_IN = 3.45, DOWN = v3(0, -1, 0), UP = v3(0, 1, 0);
/** Middle of a post, its half width along the ring and half depth: a little stouter and wider apart at the foot. */
const post = (y: number) => { const t = Math.max(0, Math.min(1, (RING - y) / 20)); return { r: 3.76 + .12 * t, half: .29 + .09 * t, deep: .24 + .06 * t }; };

type V = ReturnType<typeof v3>;
/** `out` metres from the axis towards a bearing, `side` metres clockwise of it. */
const spot = (bearing: number, out: number, side: number, y: number): V => {
  const s = Math.sin(bearing * RAD), c = Math.cos(bearing * RAD);
  return v3(AXIS[0] + s * out + c * side, y, AXIS[1] - c * out + s * side);
};
const slab = (bearing: number, a: number, b: number, l: number, r: number, y: number) => [spot(bearing, a, l, y), spot(bearing, b, l, y), spot(bearing, b, r, y), spot(bearing, a, r, y)];
const bearings = [0, 1, 2, 3, 4, 5].map((k) => FIRST + 60 * k);

/** For the walk: one passes between the posts, under the deck. */
export function waterTowerSolids() {
  const flat = (ring: V[]): P[] => ring.map((p) => [p.x, p.z]);
  return { posts: bearings.map((b) => { const { r, half, deep } = post(166); return flat(slab(b, r - deep, r + deep, -half, half, 0)); }),
    deck: flat(bearings.map((b) => spot(b, 4, 0, 0))), soffit: SOFFIT, top: TOP };
}

export function waterTower(kit: MeshKit, h: House, detail: Detail, ground?: Ground) {
  const saved = kit.material, n = [48, 24, 12][detail];
  const circle = (r: number, y: number) => Array.from({ length: n }, (_, i) => spot(i * 360 / n, r, 0, y));
  /** A turned face between two circles, rounded in the light; `inward`: it looks to the axis. */
  const turned = (r0: number, y0: number, r1: number, y1: number, inward = false) => {
    const a = circle(r0, y0), b = circle(r1, y1), index: number[] = [];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; index.push(...(inward ? [i, j, n + i, j, n + j, n + i] : [i, n + i, j, j, n + i, n + j])); }
    kit.smoothSurface([...a, ...b], new Uint16Array(index));
  };
  const level = (r0: number, r1: number, y: number, up: boolean) => { const a = circle(r0, y), b = circle(r1, y); for (let i = 0; i < n; i++) { const j = (i + 1) % n; kit.quad(a[i], a[j], b[j], b[i], up ? UP : DOWN); } };
  const block = (bearing: number, a: number, b: number, l: number, r: number, y0: number, y1: number) => kit.loft(slab(bearing, a, b, l, r, y0), slab(bearing, a, b, l, r, y1), [true, true]);

  // the tank: a white drum between a grey coping and a grey belt, then the cone to the neck
  kit.material = 'ironWhite'; turned(TANK - .06, WHITE, TANK - .06, COPING);
  kit.material = 'limeSmoke'; turned(TANK, COPING, TANK, TOP); level(TANK - .06, TANK, COPING, false); level(TANK - .3, TANK, TOP, true);
  turned(TANK - .3, TOP - .2, TANK - .3, TOP, true);
  kit.material = 'concrete'; kit.fan(circle(TANK - .3, TOP - .2), UP);
  turned(TANK, BOWL, TANK, WHITE); level(TANK - .06, TANK, WHITE, true); turned(NECK_OUT, NECK, TANK, BOWL);
  turned(NECK_OUT, RING, NECK_OUT, NECK); turned(NECK_IN, RING, NECK_IN, NECK - .1, true); level(NECK_IN, NECK_OUT, RING, false); kit.fan(circle(NECK_IN, NECK - .1), DOWN);
  // the low hut over its hatch, off the axis to the north-west (laser: 194.8 m); the parapet hides it from the street
  kit.material = 'limeSmoke';
  const hut = (y: number) => Array.from({ length: 8 }, (_, i) => { const p = spot(i * 45 + 22.5, 1.65, 0, y); p.x -= .5; p.z += .2; return p; });
  kit.loft(hut(TOP - .2), hut(194.8), [false, true]);
  if (detail < 2) { kit.material = 'iron'; kit.box(AXIS[0] - .5, AXIS[1] + .2, 194.8, 199.8, .045, .045); }

  // posts
  kit.material = 'concrete';
  for (const b of bearings) {
    const at = spot(b, post(166).r, 0, 0), foot = Math.min(h.foot, ground?.(at.x, at.z) ?? h.foot) - 1;
    const cut = (y: number) => { const { r, half, deep } = post(y); return slab(b, r - deep, r + deep, -half, half, y); };
    kit.loft(cut(foot), cut(166)); kit.loft(cut(166), cut(RING));
  }
  // ties: three belts and the edge of the deck, stiffened by haunches over and under at the posts
  const apothem = Math.cos(30 * RAD), tie = (bearing: number, top: number, high: number, over: boolean) => {
    const { r, half } = post(top), mid = r * apothem, end = r / 2 - .12, thick = .17, reach = half + .42;
    block(bearing, mid - thick, mid + thick, -end, end, top - high, top);
    if (detail === 2) return;
    for (const s of [-1, 1]) for (const up of over ? [1, -1] : [-1]) {
      const y = up > 0 ? top : top - high, corner = [[end, y], [end - reach, y], [end, y + up * .5]] as const;
      const face = (d: number) => corner.map(([u, v]) => spot(bearing, mid + d, s * u, v));
      kit.loft(face(-thick), face(thick), [true, true]);
    }
  };
  for (const b of bearings) { for (const y of BELTS) tie(b + 30, y, TIE, true); tie(b + 30, DECK, DECK - SOFFIT, false); }
  // the deck of the valves under the tank, and the shaft of the pipes in its middle
  const hexagon = (y: number) => bearings.map((b) => spot(b, 3.72, 0, y));
  kit.loft(hexagon(SOFFIT + .3), hexagon(DECK - .02), [true, true]);
  kit.material = 'dark'; { const ring = (y: number) => Array.from({ length: detail === 2 ? 6 : 12 }, (_, i, a: unknown[] = Array(detail === 2 ? 6 : 12)) => spot(i * 360 / a.length, .75, 0, y)); kit.loft(ring(DECK - .02), ring(NECK - .1)); }
  if (detail === 2) { kit.material = saved; return; }

  const low = (bearing: number, out: number) => { const p = spot(bearing, out, 0, 0); return (ground?.(p.x, p.z) ?? h.foot) - .3; };
  // the mains
  kit.material = 'iron';
  for (const b of [65, 211]) { const ring = (y: number) => [0, 1, 2, 3, 4, 5].map((i) => { const p = spot(b, 3, 0, y); p.x += Math.cos(i * 60 * RAD) * .11; p.z += Math.sin(i * 60 * RAD) * .11; return p; }); kit.loft(ring(low(b, 3)), ring(SOFFIT + .3)); }
  if (detail) { kit.material = saved; return; }
  // the rail of the deck
  kit.material = 'lead';
  for (const b of bearings) { const mid = 3.72 * apothem + .1, end = 3.72 / 2 - .3; for (const y of [.5, 1]) block(b + 30, mid - .025, mid + .025, -end, end, DECK + y - .05, DECK + y); for (const u of [-.75, 0, .75]) block(b + 30, mid - .02, mid + .02, u - .02, u + .02, DECK, DECK + .95); }
  // the ladder on the north-west side, broken by a landing at every belt; its flights stand by turns left and right
  const L = 325.7, landings = [low(L, 2.6), BELTS[2], BELTS[1], BELTS[0], DECK];
  for (let i = 0; i < 4; i++) {
    const y0 = landings[i], y1 = landings[i + 1], u = i % 2 ? .3 : -.3, rise = Math.min(y1 + 1, y1 === DECK ? SOFFIT + .3 : y1 + 1);
    for (const s of [-.22, .22]) block(L, 2.5, 2.56, u + s - .025, u + s + .025, y0, rise);
    for (let y = y0 + .3; y < rise - .1; y += .3) block(L, 2.515, 2.545, u - .2, u + .2, y - .015, y + .015);
    // hoops of the cage
    for (let y = y0 + 2.2; y < y1; y += .8) { block(L, 1.8, 1.84, u - .34, u + .34, y - .025, y + .025); for (const s of [-.34, .34]) block(L, 1.8, 2.5, u + s - .02, u + s + .02, y - .025, y + .025); }
    for (const s of [-.3, 0, .3]) block(L, 1.8, 1.83, u + s - .02, u + s + .02, y0 + 2.2, y1);
    if (i < 3) { block(L, 1.75, 2.95, -.7, .7, y1 - .08, y1); for (const r of [.5, 1]) for (const s of [-.7, .7]) block(L, 1.75, 2.95, s - .02, s + .02, y1 + r - .04, y1 + r); }
  }
  kit.material = saved;
}
