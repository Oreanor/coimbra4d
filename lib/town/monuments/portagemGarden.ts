import type { Builder, Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { bedOf, drape, drapedTop } from '../draped.ts';
import { liftOf } from '../paving.ts';
import { pavement, within } from './maioSquare.ts';
import { v3, type MeshKit } from './modernParts.ts';
import { navarroMarks } from './navarroMarks.ts';
import { behind, WALK } from './quay1955.ts';
import { beforeBank, pastBank, squareLand, toMouth } from './santaClaraHeads.ts';
import { tallLamp } from './tallLamp.ts';

// The Largo da Portagem after the new bridge of 1954: a three-cornered garden round Aguiar with lawns, three round beds under tall lamps and a shelter at the tram stop, and the two
// islands between it and the river. All outlines are off the town plan of 1960, 1:1000 (coimbra-46), laid on the statue; its heights are off the postcard delcampe-2279678815, made
// plane by its corners, its camera worked out from twelve points of that plan, good to 16 px of 1480, or about half a metre. The shelter also: commons-127 (1962), commons-147 (1965).
// The carriageway round it was asphalt (portugal-719, 1958), the pavements pale.
// The lawns are plain as on the card used in 1957 (delcampe-636929281); only the northern one has its line of flowers, as in 1962. Boards with advertisements are left out.
// Dossier: sites/coimbra-timeline/dossiers/year-1960.md. In the town's metres, the entries' frames are turned to its axes.

/** All rings go round clockwise on the map. */
export const GARDEN: P[] = [[-350.5, 202.7], [-349, 199.1], [-343.5, 195], [-334.2, 188.6], [-324.7, 181.6], [-319.3, 177.7], [-316.3, 176.7], [-313.2, 177.1], [-310.9, 179.3], [-310.2, 182.9], [-310.6, 191], [-311.1, 199.7], [-311.6, 210.2], [-312.3, 219.8], [-312.9, 223.4], [-314.6, 225.6], [-317.1, 226.4], [-319.6, 225.4], [-325.4, 221.1], [-333.1, 215.4], [-340.9, 209.7], [-347.8, 204.8]];
export const WEST: P[] = [[-341.7, 197.7], [-339.1, 195.9], [-335.7, 193.8], [-333.1, 191.8], [-334.1, 195.3], [-334.4, 198.9], [-334, 202.6], [-332.7, 205.6], [-334, 207.4], [-335.3, 209.5], [-338.5, 207.6], [-341.7, 205.3], [-340.6, 202.6], [-340.8, 200.1]];
export const NORTH: P[] = [[-329.7, 190.3], [-326.2, 187.5], [-322.7, 185.2], [-320.6, 184.2], [-318.3, 185.5], [-315.8, 186.5], [-313.9, 187], [-314, 191.1], [-314.4, 194.9], [-314.9, 197.8], [-316.8, 196.8], [-318.4, 194.2], [-320.5, 191.7], [-323, 190.2], [-326.1, 189.5]];
export const SOUTH: P[] = [[-330.4, 206.8], [-325.9, 207.1], [-322.5, 206.3], [-320.2, 204.5], [-318.9, 202.4], [-317.2, 201.6], [-314.7, 201.6], [-315, 209.3], [-315.3, 214.1], [-319, 214.7], [-321.6, 216.3], [-323.7, 218.6], [-326.8, 216.3], [-330.3, 213.8], [-333.2, 211.6], [-331.7, 209.1]];
/** The round beds in its corners, 2.05 m from the lamp in the middle to the kerb. */
export const ROUNDS: P[] = [[-315.1, 181.7], [-345.5, 200.5], [-317.2, 220.6]];
const ROUND = 2.05;
/** The island at the head of the bridge, and the long one along the quay with its two beds. */
export const BRIDGE: P[] = [[-347.5, 233.6], [-347.2, 231.2], [-346, 230.5], [-340.2, 235.1], [-334.4, 240], [-329.6, 244], [-326.4, 246.8], [-327.6, 247.3], [-332.8, 248.3], [-340.5, 250.6], [-343.5, 251.2], [-345.5, 250], [-346.7, 243.2]];
export const QUAY: P[] = [[-396.4, 200.5], [-395.6, 196.8], [-392.8, 195.2], [-387.8, 195.6], [-386.3, 197], [-382.8, 200.1], [-378.4, 203.9], [-374.2, 206.9], [-370.1, 210.4], [-366.6, 213.1], [-360.7, 218.6], [-357.6, 223.1], [-355.2, 228.4], [-354.3, 232.7], [-356.4, 236.1], [-360.7, 236.4], [-365.6, 233.7], [-371.4, 229.5], [-376.2, 224.3], [-379.3, 219.5], [-381.1, 213.8], [-385.9, 208.1], [-392.7, 204.3]];
/** The pavements before the houses and along the river: their kerbs, what closes them behind (a little inside the fronts, or along the quay wall), and on which hand they lie.
 *  Those along the river take their height from the top of the wall (`wall`: quay1955.ts), or up the river from the bridge from halfway to the kerb: at the wall the laser already has the slope of the bank. */
const PAVED: [kerb: P[], back: P[], side: number, flat?: true | 'wall'][] = [
  [[[-358.9, 186.7], [-356.7, 187.8], [-352.2, 187.8], [-347.8, 186.7], [-343.9, 184.4], [-342.2, 181.1], [-341.7, 178.9], [-332.2, 172.2], [-318.9, 167.8], [-310, 162.2], [-305.6, 158.8], [-303.4, 157], [-302.5, 155.4]], [[-304.6, 153.6], [-312.7, 158.3], [-317, 161.1], [-342, 176.7], [-354.6, 183.9], [-357.6, 180.6]], -1],
  [[[-299.1, 155.4], [-299.6, 160], [-300.9, 167.5], [-302.9, 176], [-304.6, 186], [-304.6, 200], [-305.4, 228], [-305.6, 235.6], [-296, 245.6], [-284, 257]], [[-282.6, 255.2], [-295.4, 243.2], [-297, 236], [-300.1, 218.5], [-299.7, 197], [-299.2, 184], [-298, 172], [-297.6, 162], [-297.2, 153]], -1],
  [[[-416.2, 210.9], [-406.2, 219.3], [-397.5, 225.9], [-385, 229], [-378, 231], [-362, 242.2], [-355.9, 247.6], [-354.3, 250.9], [-354.7, 254.5], [-357.3, 259.1]], [[-359.8, 257.3], [-360.9, 258.1], [-361.6, 256.7], [-367.7, 252.6], [-387.3, 238.5], [-408.6, 222.3], [-418.7, 213.9]], 1, 'wall'],
  [[[-347.4, 266.1], [-345.3, 263.5], [-342.8, 261.6], [-339.8, 260.7], [-332, 264], [-309, 285], [-306, 288]], [[-310.3, 289], [-327.5, 274.2], [-336.3, 266.4], [-337.3, 265.5], [-338.2, 265], [-339.5, 264.6], [-340.7, 264.7], [-342, 265.4], [-344.3, 268.3]], 1, true],
];
/** And along the quay as far as the station. The kerb before the hotels is straight on the postcard Hilda 241 for all its 130 m (delcampe-1265799188, within 5 cm); the town plan has it 0.4 m to and fro. */
const PAVED_QUAY: typeof PAVED = [
  [[[-496, 88.5], [-489.01, 95.38], [-383.2, 180.34], [-371.7, 187.3], [-366.7, 188], [-358.9, 186.7]],
    [[-358.5, 185.9], [-367.2, 186.9], [-370.4, 181.8], [-384.4, 170.3], [-399.9, 158], [-413.4, 147.1], [-429.8, 134.1], [-445.9, 121.3], [-448.9, 118.3], [-459.4, 109.9], [-469.4, 101.8], [-483.9, 90.6], [-494.5, 82.4]], -1],
  [[[-570, 58.2], [-561.3, 69], [-551.7, 79.7], [-537.6, 95.3], [-524.1, 110.8], [-510, 125.5], [-498.1, 139], [-481.1, 155.2], [-457.1, 173.7], [-437, 194.3], [-416.2, 210.9]],
    [[-418.7, 213.9], [-439.6, 197.2], [-459.6, 176.6], [-483.6, 158.1], [-500.9, 141.7], [-512.8, 128.1], [-526.9, 113.4], [-540.5, 97.8], [-554.6, 82.2], [-564.3, 71.4], [-573, 60.6]], 1, 'wall'],
];
/** The edges of the car park: a kerb along the railway, and towards the river a line in the paving, with no step: the cars of the cards stand across it under the trees. */
export const PARK_KERBS: P[][] = [
  [[-485.2, 118.9], [-479.2, 123.7], [-466.7, 133.7], [-450.2, 147], [-431.2, 162], [-422.7, 168.7], [-404.5, 183.7]],
  [[-489, 134.5], [-479, 144], [-470, 151.5], [-459, 160.5], [-451, 166.5], [-441, 175], [-430, 185], [-420, 193.5], [-413.5, 198.3]],
];
const QUAY_STRIPS: P[][] = [[[-375.5, 241], [-373, 240.2], [-361.3, 248.6], [-360, 252.5], [-361.5, 254], [-376, 244.4]]];
/** The narrow refuge in the carriageway south-west of the garden. */
export const REFUGE: P[] = [[-335.5, 223.6], [-333.6, 223], [-321.6, 232.5], [-322.9, 233.9], [-334.6, 225]];
const BRIDGE_LAWN: P[] = [[-343.9, 233.5], [-337.7, 238.3], [-330.2, 244], [-333.8, 246.3], [-342.4, 248.4], [-343.3, 241.2]];
const QUAY_LAWNS: P[][] = [[[-393.5, 198], [-390.9, 196.8], [-386, 201.2], [-379, 208], [-380, 210.1], [-386.9, 205.2]], [[-377.5, 210.1], [-374.9, 209.4], [-370.6, 210.8], [-364.8, 215.5], [-360.4, 221.2], [-357.9, 229.8], [-358.7, 233.7], [-361.7, 232.3], [-367.5, 227.1], [-372.4, 222.8], [-375.1, 218.5], [-375.1, 214.7]]];
/** Lamps of the bridge island: near its two points on the town's side, by the card and by the photograph delcampe-2315698021 together, good to a metre and a half. */
export const BRIDGE_LAMPS: P[] = [[-332.4, 245], [-342.6, 236]];
/** The height of a lamp, with the lid, and of the light in it. */
export const LAMP = 10.4, LIGHT = 9.8;
/** The shelter: the foot of its front at the end by the first lamp, its length along the kerb and its depth towards the lawn. */
export const SHELTER = { at: [-321.5, 181.05] as P, along: [-0.8215, 0.5702] as P, long: 11.9, deep: 2.3, front: 2.75, back: 2.2 };

const SQUARE = { id: 'largo-da-portagem', kind: 'square', width: 0, line: [], from: 1954, trust: 'known', source: '' } as Parameters<typeof liftOf>[0];
const UP = v3(0, 1, 0), round = ([x, z]: P, r: number, n: number): P[] => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [x + r * Math.cos(a), z + r * Math.sin(a)]; });

type Y = (x: number, z: number) => number;
/** The height halfway to the nearest point of a line. */
const halfway = (line: readonly P[], y: Y): Y => (x, z) => {
  let best = Infinity, h = 0;
  for (let i = 0; i + 1 < line.length; i++) { const [[a, b], [c, d]] = [line[i], line[i + 1]], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))), p: P = [a + (c - a) * t, b + (d - b) * t], r = Math.hypot(x - p[0], z - p[1]); if (r < best) { best = r; h = y((x + p[0]) / 2, (z + p[1]) / 2); } }
  return h;
};
/** As far behind the wall by the river as its walk goes, level with the top of it, then over to the land. (The land is asked for no nearer than eleven metres: by the wall its mesh falls away.) From afar
 *  the asphalt lies higher, and the walk with it. */
const fromWall = (y: Y, x0: number, z0: number, floor: number, detail: Detail): Y => (x, z) => {
  const { far, top, inland: [u, w] } = behind(x + x0, z + z0), t = Math.max(0, Math.min(1, (far - WALK - 0.1) / 6.5)), s = t * t * (3 - 2 * t), on = Math.max(0, 11 - far);
  return (top - floor - 0.13 + liftOf(SQUARE, detail) - liftOf(SQUARE, 0)) * (1 - s) + (s && y(x + u * on, z + w * on) * s);
};
/** A kerb with the same asphalt on both sides of it. */
function kerb(kit: MeshKit, line: readonly P[], y: Y, detail: Detail, flush = false) {
  const back = within(line, flush ? 0.14 : 0.3, 1, false), h = flush ? 0.03 : 0.13; kit.material = 'kerb';
  for (let i = 0; i + 1 < line.length; i++) {
    const m = Math.max(1, Math.ceil(Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]) / [2, 8, 40][detail])), on = (q: readonly P[], k: number, e: number) => { const [x, z]: P = [q[i][0] + (q[i + 1][0] - q[i][0]) * k / m, q[i][1] + (q[i + 1][1] - q[i][1]) * k / m]; return v3(x, y(x, z) + e, z); };
    const out = v3(line[i + 1][1] - line[i][1], 0, line[i][0] - line[i + 1][0]), side = Math.sign((back[i][0] - line[i][0]) * out.x + (back[i][1] - line[i][1]) * out.z) || 1, [far, near] = [v3(out.x * side, 0, out.z * side), v3(-out.x * side, 0, -out.z * side)];
    for (let k = 0; k < m; k++) {
      kit.quad(on(line, k, h), on(line, k + 1, h), on(back, k + 1, h), on(back, k, h), UP);
      if (detail < 2 && !flush) { kit.quad(on(line, k, -0.2), on(line, k + 1, -0.2), on(line, k + 1, h), on(line, k, h), near); kit.quad(on(back, k, -0.2), on(back, k + 1, -0.2), on(back, k + 1, h), on(back, k, h), far); }
    }
  }
}
/** Grass behind a low kerb of its own. */
export function lawn(kit: MeshKit, ring: readonly P[], y: Y, detail: Detail, x0: number, z0: number) {
  const inner = detail ? ring : within(ring, 0.12, 1, true), n = ring.length, top: Y = (x, z) => y(x, z) + 0.1;
  kit.material = 'lawn'; drape(kit, inner, (x, z) => y(x, z) + (detail === 2 ? 0.1 : 0.08), [4, 8, 20][detail], x0, z0);
  if (detail === 2) return;
  kit.material = 'kerb';
  for (let i = 0; i < n; i++) {
    const [p, q, r, s] = [ring[i], ring[(i + 1) % n], inner[(i + 1) % n], inner[i]], v = ([x, z]: P, e = 0) => v3(x, top(x, z) + e, z);
    kit.quad(v(p, -0.25), v(q, -0.25), v(q), v(p), v3(q[1] - p[1], 0, p[0] - q[0])); if (!detail) kit.quad(v(p), v(q), v(r), v(s), UP);
  }
}
/** A line of low red flowers, `w` wide, whose middle runs along a ring, or along a line that stays open. */
function flowers(kit: MeshKit, ring: readonly P[], w: number, y: Y, detail: Detail, closed = true) {
  const a = within(ring, -w / 2, 1, closed), b = within(ring, w / 2, 1, closed), n = ring.length, v = ([x, z]: P, e: number) => v3(x, y(x, z) + e, z);
  for (let i = 0; i + (closed ? 0 : 1) < n; i++) {
    const j = (i + 1) % n, [p, q, r, s] = [a[i], a[j], b[j], b[i]], out = v3(q[1] - p[1], 0.3, p[0] - q[0]);
    kit.material = 'red'; kit.quad(v(p, 0), v(q, 0), v(q, H), v(p, H), out); kit.quad(v(r, 0), v(s, 0), v(s, H), v(r, H), v3(-out.x, 0.3, -out.z)); kit.quad(v(p, H), v(q, H), v(r, H), v(s, H), UP);
    if (detail) continue;
    kit.material = 'leaf'; const long = Math.hypot(ring[j][0] - ring[i][0], ring[j][1] - ring[i][1]), m = Math.max(1, Math.round(long / 0.3));
    for (let k = 0; k < m; k++) {
      const t = (k + 0.5) / m, e = (k % 3 - 1) * w * 0.26, d = 0.07, l = long || 1, ux = (ring[j][0] - ring[i][0]) / l, uz = (ring[j][1] - ring[i][1]) / l, x = ring[i][0] + ux * long * t - uz * e, z = ring[i][1] + uz * long * t + ux * e;
      kit.quad(v([x - d, z], H + 0.02), v([x, z - d], H + 0.02), v([x + d, z], H + 0.02), v([x, z + d], H + 0.02), UP);
    }
  }
}
/** How high the flowers stand over the grass. */
const H = 0.14;
/** The roof of the tram stop on thin white posts, higher towards the rails; glass down its back, a bench before it, a glazed box for tickets at the far end. */
function shelter(kit: MeshKit, y: Y, own: (p: P) => P, detail: Detail) {
  const { at, along: [ax, az], long, deep, front, back } = SHELTER, spot = (u: number, w: number): P => own([at[0] + ax * u + az * w, at[1] + az * u - ax * w]), foot = (u: number, w: number) => y(...spot(u, w));
  const v = (u: number, w: number, h: number) => { const [x, z] = spot(u, w); return v3(x, h, z); }, N = { u: v3(ax, 0, az), w: v3(az, 0, -ax) }, neg = (q: typeof UP) => v3(-q.x, -q.y, -q.z);
  const box = (u0: number, u1: number, w0: number, w1: number, h0: number, h1: number) => {
    kit.quad(v(u0, w0, h0), v(u1, w0, h0), v(u1, w0, h1), v(u0, w0, h1), neg(N.w)); kit.quad(v(u0, w1, h0), v(u1, w1, h0), v(u1, w1, h1), v(u0, w1, h1), N.w);
    kit.quad(v(u0, w0, h0), v(u0, w1, h0), v(u0, w1, h1), v(u0, w0, h1), neg(N.u)); kit.quad(v(u1, w0, h0), v(u1, w1, h0), v(u1, w1, h1), v(u1, w0, h1), N.u); kit.quad(v(u0, w0, h1), v(u1, w0, h1), v(u1, w1, h1), v(u0, w1, h1), UP);
  };
  // two slabs, each level along the kerb, the second a step lower or higher with the ground
  const slabs: [number, number][] = [[-0.15, 6.05], [5.95, long + 0.1]], tall = (u: number, w: number) => { const [a, b] = slabs[u < 6 ? 0 : 1]; return foot((a + b) / 2, deep / 2) + front + (back - front) * w / deep; };
  for (const [i, [a, b]] of slabs.entries()) {
    const m = (a + b) / 2, h = (w: number) => tall(m, w) + i * 0.015, [f, g] = [-0.45, deep + 0.2], T = 0.1;
    kit.material = 'lead'; kit.quad(v(a, f, h(f) + T), v(b, f, h(f) + T), v(b, g, h(g) + T), v(a, g, h(g) + T), UP);
    kit.material = 'ironWhite'; kit.quad(v(a, f, h(f)), v(b, f, h(f)), v(b, g, h(g)), v(a, g, h(g)), neg(UP));
    kit.quad(v(a, f, h(f)), v(b, f, h(f)), v(b, f, h(f) + T), v(a, f, h(f) + T), neg(N.w)); kit.quad(v(a, g, h(g)), v(b, g, h(g)), v(b, g, h(g) + T), v(a, g, h(g) + T), N.w);
    for (const [u, n] of [[a, neg(N.u)], [b, N.u]] as const) kit.quad(v(u, f, h(f)), v(u, g, h(g)), v(u, g, h(g) + T), v(u, f, h(f) + T), n);
  }
  if (detail === 2) return;
  kit.material = 'ironWhite'; const post = (u: number, w: number) => box(u - 0.03, u + 0.03, w - 0.03, w + 0.03, foot(u, w) - 0.05, tall(u, w) + 0.02);
  for (const u of [0.3, 1.5, 4.65, 7.8, 10.95, 11.7]) post(u, 0.03);
  const rear = [0.3, 1.9, 3.5, 5.1, 6.7, 8.3, 9.9, 11.7]; for (const u of rear) post(u, deep - 0.03);
  for (let i = 0; i + 1 < rear.length; i++) {
    const [a, b] = [rear[i] + 0.03, rear[i + 1] - 0.03], low = Math.max(foot(a, deep), foot(b, deep)), h = tall((a + b) / 2, deep) - 0.03;
    kit.material = 'ironWhite'; box(a, b, deep - 0.05, deep - 0.01, low + 0.12, low + 0.17); box(a, b, deep - 0.05, deep - 0.01, h - 0.05, h);
    kit.material = 'glassClear'; for (const n of [N.w, neg(N.w)]) kit.quad(v(a, deep - 0.03, low + 0.17), v(b, deep - 0.03, low + 0.17), v(b, deep - 0.03, h - 0.05), v(a, deep - 0.03, h - 0.05), n);
  }
  const seat = Math.max(foot(0.6, deep - 0.4), foot(9.7, deep - 0.4)) + 0.43; kit.material = 'timber'; box(0.6, 9.7, deep - 0.55, deep - 0.15, seat - 0.05, seat);
  // the box: a white base, glass over it, white corners
  const [b0, b1, w0] = [10.1, 11.64, 0.85], low = Math.max(foot(b0, w0), foot(b1, w0)), h = tall(b1, deep); kit.material = 'ironWhite'; box(b0, b1, w0, deep - 0.06, low - 0.1, low + 0.62);
  for (const u of [b0 + 0.03, b1 - 0.03]) box(u - 0.03, u + 0.03, w0, w0 + 0.06, low + 0.6, tall(u, w0)); box(b0, b1, w0, w0 + 0.05, h - 0.06, h); box(b0, b1, w0, w0 + 0.05, low + 1.05, low + 1.1);
  kit.material = 'glassClear'; for (const n of [neg(N.w), N.w]) kit.quad(v(b0, w0 + 0.03, low + 0.62), v(b1, w0 + 0.03, low + 0.62), v(b1, w0 + 0.03, h), v(b0, w0 + 0.03, h), n);
  for (const u of [b0 + 0.02, b1 - 0.02]) for (const n of [N.u, neg(N.u)]) kit.quad(v(u, w0, low + 0.62), v(u, deep - 0.06, low + 0.62), v(u, deep - 0.06, h), v(u, w0, h), n);
}

const gardenPortagem1954: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at, floor = it.floor ?? 24.9, own = ([x, z]: P): P => [x - x0, z - z0], town: Ground = squareLand((x, z) => ground(x - x0, z - z0) + floor);
  // (not under the facets of the asphalt, which are flat from corner to corner of the grid)
  const bed = drapedTop(bedOf(town, liftOf(SQUARE, detail), [4, 8, 20][detail], undefined, beforeBank), [4, 8, 20][detail]), y = (x: number, z: number) => bed(x + x0, z + z0) - floor, top: Y = (x, z) => y(x, z) + [0.13, 0.16, 0.3][detail];
  const thick = [0.13, 0.16, 0.3][detail], island = (ring: P[]) => pavement(kit, ring.map(own), [], y, 1, detail, x0, z0), grass = (ring: P[], on = top) => lawn(kit, ring.map(own), on, detail, x0, z0), light = (p: P) => { const q = own(p); tallLamp(kit, q, top(...q) + 0.06, detail, LAMP); };
  if (it.look?.part === 'islands') {
    for (const ring of [BRIDGE, QUAY, REFUGE]) island(ring);
    const river: Y[] = [];
    for (const [kerb, back, side, flat] of PAVED) { const line = kerb.map(own), level = flat === 'wall' ? fromWall(y, x0, z0, floor, detail) : flat ? halfway(line, y) : y, on: Y = flat ? (x, z) => Math.max(toMouth([x + x0, z + z0], level(x, z) + floor, town(x + x0, z + z0) + liftOf(SQUARE, detail) + 0.01) - floor, y(x, z) + 0.01 - Math.max(0, pastBank(x + x0, z + z0) - 1.5) * 0.4) : level; if (flat) river.push((x, z) => on(x, z) + thick); pavement(kit, line, back.map(own), on, side, detail, x0, z0); }
    for (const ring of [BRIDGE_LAWN, ...QUAY_LAWNS]) grass(ring);
    for (const [i, ring] of QUAY_STRIPS.entries()) grass(ring, river[i]);
    if (detail < 2) for (const p of BRIDGE_LAMPS) light(p);
    return;
  }
  if (it.look?.part === 'quay') {
    for (const [kerb, back, side, flat] of PAVED_QUAY) { const line = kerb.map(own); pavement(kit, line, back.map(own), flat ? fromWall(y, x0, z0, floor, detail) : y, side, detail, x0, z0); }
    for (const [i, line] of PARK_KERBS.entries()) if (!i || detail < 2) kerb(kit, line.map(own), y, detail, i > 0);
    navarroMarks(kit, own, y, thick, detail);
    return;
  }
  island(GARDEN); for (const ring of [WEST, NORTH, SOUTH]) grass(ring);
  for (const p of ROUNDS) grass(round(p, ROUND, [28, 14, 8][detail]));
  // the darker strip under and before the shelter
  const { at, along: [ax, az], long, deep } = SHELTER, spot = (u: number, w: number): P => own([at[0] + ax * u + az * w, at[1] + az * u - ax * w]);
  kit.material = 'settsDark'; if (detail < 2) drape(kit, [spot(-3.2, -0.55), spot(long, -0.55), spot(long, deep), spot(-1.2, deep)], (x, z) => top(x, z) + 0.012, [4, 8][detail], x0, z0);
  shelter(kit, top, own, detail);
  if (detail === 2) return;
  for (const p of ROUNDS) { light(p); flowers(kit, round(own(p), 1.3, [20, 10][detail]), 0.35, (x, z) => top(x, z) + 0.06, detail); }
  // from its eastern corner down the east side and back along the circle
  flowers(kit, within(NORTH.map(own), 0.95, 1, true).slice(6), 0.3, (x, z) => top(x, z) + 0.06, detail, false);
};
export const PORTAGEM_GARDEN_KINDS: Record<string, Builder> = { gardenPortagem1954 };
