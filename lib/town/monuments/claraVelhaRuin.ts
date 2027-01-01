import { archCurve, facade, latin, v3, type Detail, type Facade, type MeshKit } from './medievalKit.ts';
import { corbels, flat, hole, hood, pierced, props, string, tiled } from './medievalParts.ts';
import { northPortal, wheel } from './claraVelhaToday.ts';

// Santa Clara-a-Velha as a farm, from the photographs of 1863-1928 to the works of 1934-35: a barn on the raised floor of the 17th century, a
// dwelling in the west bays, a threshing floor over the chapels. Dossier: sites/coimbra-timeline/dossiers/santa-clara-velha-ruin.md.
//   MEASURED: the walls, the axes, the lights (Macedo 2006, as in claraVelhaToday). SEEN: what is broken, walled up or added (portugal-595, 783, 784;
//   gaps1-474 to 479; books-177). ESTIMATED: the depth of what was added, the north lights, how the terrace by the bells was laid.
const LENGTH = 49.5, HALF = 9.62, EAVES = 13.72, BAY = LENGTH / 7, WEST = 19.06, EAST = 18.47;
const LIGHT = { y0: 7.23, top: 12.79, rise: 1.58 };

/** What closes a light: how high it is walled up, a window or a door in the wall. */
type Filled = { i: number; to: number; m: string; hole?: [w: number, y0: number, y1: number, m: string][] };
/** The south: the two lights of the dwelling, limed; the barn's three, walled up nearly to the crown in 1872 (portugal-783), with doors to the field. */
const dwelling = (year: number): Filled[] => [
  { i: 0, to: 12.79, m: 'limeOld', hole: [[1.15, 10.1, 11.7, 'glass'], [1, 7.35, 8.4, 'dark']] },
  { i: 1, to: 12.79, m: 'limeOld', hole: [[1.05, 9.15, 11.5, 'glass']] },
  // in 1928 the walls inside came down and the barn's lights were opened (gaps1-478)
  ...(year < 1928 ? [{ i: 4, to: 12.79, m: 'limeOld', hole: [[.9, 7.25, 8.9, 'door']] }, { i: 5, to: 12.1, m: 'limeOld', hole: [[.9, 7.25, 8.9, 'door'], [.75, 11.05, 12.1, 'dark']] }, { i: 6, to: 12.2, m: 'limeOld' }] as Filled[]
    : [{ i: 4, to: 8.4, m: 'rubbleGrey' }, { i: 5, to: 9.1, m: 'rubbleGrey' }, { i: 6, to: 8.7, m: 'rubbleGrey' }]),
];
/** The north, all of the barn; the great door is in the second bay from the altar. */
const barn: Filled[] = [0, 1, 2, 3, 4, 6].map(i => ({ i, to: i % 2 ? 9.4 : 10.3, m: 'rubbleGrey' }));

function side(kit: MeshKit, s: number, foot: number, silt: number, detail: Detail, year: number) {
  const f = facade(kit, s * HALF, -LENGTH / 2, s, 0), south = s > 0, fills = south ? dwelling(year) : barn;
  const at = (i: number) => (south ? i - 3 : 3 - i) * BAY;
  kit.material = 'stoneOld';
  pierced(f, -LENGTH / 2, LENGTH / 2, foot, EAVES, [fills.map(q => hole(at(q.i), 2, LIGHT.y0, LIGHT.top, LIGHT.rise))], detail, { trim: 'stone', w: .16, depth: .63 });
  const d = detail ? .08 : -.24;
  for (const q of fills) {
    const u = at(q.i), spring = LIGHT.top - LIGHT.rise;
    kit.material = q.m;
    if (q.to > spring) f.fill(hole(u, 2, LIGHT.y0, LIGHT.top, LIGHT.rise), d, detail ? 4 : 10);
    else f.panel(u - 1, u + 1, LIGHT.y0, q.to, d);
    // the crown left open over a wall that goes up past the spring
    if (q.to > spring && q.to < LIGHT.top && detail < 2) {
      const line = archCurve(1, LIGHT.rise, detail ? 4 : 10).map(([x, y]): [number, number] => [u + x, spring + y]), crown: [number, number][] = [];
      for (let k = 1; k < line.length; k++) {
        const [a, b] = [line[k - 1], line[k]];
        if ((a[1] > q.to) !== (b[1] > q.to)) crown.push([a[0] + (b[0] - a[0]) * (q.to - a[1]) / (b[1] - a[1]), q.to]);
        if (b[1] > q.to) crown.push(b);
      }
      kit.material = 'dark';
      for (let k = 2; k < crown.length; k++) kit.tri(f.at(...crown[0], d + .03), f.at(...crown[k - 1], d + .03), f.at(...crown[k], d + .03), f.out);
    }
    if (detail < 2) for (const [w, y0, y1, m] of q.hole ?? []) {
      kit.material = m; f.panel(u - w / 2, u + w / 2, y0, y1, d + .03);
      if (m !== 'glass' || detail) continue;
      kit.material = 'iron';
      for (const k of [-1, 0, 1]) f.panel(u + k * w / 4 - .025, u + k * w / 4 + .025, y0, y1, d + .06);
      for (const k of [1, 2, 3]) { const y = y0 + (y1 - y0) * k / 4; f.panel(u - w / 2, u + w / 2, y - .025, y + .025, d + .06); }
    }
  }
  if (south) {
    wheel(f, 0, 10.84, 1.22, 8, detail);
    // the buttresses of the south are torn off: only their rubble shows on the wall
    if (detail < 2) for (const [u, w, h] of [[-2.55, 1.5, 12.3], [-.35, 1.2, 12.9], [.55, 1.4, 12.2], [1.5, 1.3, 12.7], [2.5, 1.3, 12.4]] as const) {
      kit.material = 'rubbleGrey'; f.block(u * BAY - w / 2, u * BAY + w / 2, foot, h, 0, .22);
    }
    porch(kit, f, at(1), foot, silt, detail);
  } else {
    northPortal(kit, f.at(at(5), 0, 0).z, foot, detail);
    kit.material = 'stoneOld';
    props(f, Array.from({ length: 8 }, (_, i) => Math.max(-LENGTH / 2 + .58, Math.min(LENGTH / 2 - .58, (i - 3.5) * BAY))), 1.16, 1.08, foot, 13.2, detail);
  }
  corbels(f, -LENGTH / 2, LENGTH / 2, EAVES - .45, detail, { step: .7, d: .28, h: .33 });
}

/** A balcony on a flat arch between two walls, before the second light of the south. */
function porch(kit: MeshKit, f: Facade, u: number, foot: number, silt: number, detail: Detail) {
  const [a, b] = [u - 2.75, u + 2.2], out = 1.5, top = 9.05, g = facade(kit, HALF + out, f.at(u, 0, 0).z, 1, 0), m = (a + b) / 2 - u, w = (b - a) / 2;
  kit.material = 'stoneOld';
  pierced(g, m - w, m + w, foot, top, [[hole(m, w * 2 - 1, silt - .6, top - .45, 1.5)]], detail, { depth: 1.1, back: 'dark' });
  for (const e of [-1, 1]) { const p = f.at(e < 0 ? a : b, 0, out / 2); facade(kit, p.x, p.z, 0, -e).panel(-out / 2, out / 2, foot, top, 0); }
  if (detail === 2) return;
  kit.material = 'stone';
  f.block(a - .1, b + .1, top, top + .14, 0, out + .12);
  if (detail) return;
  kit.material = 'iron';
  g.panel(m - w, m + w, top + .98, top + 1.04, .02);
  for (let k = 0; k <= 22; k++) { const x = m - w + 2 * w * k / 22; g.panel(x - .02, x + .02, top + .14, top + 1, .02); }
}

function westWall(kit: MeshKit, foot: number, silt: number, detail: Detail) {
  const f = facade(kit, 0, 0, 0, 1), y = 11.27, r = 2.08, floor = 8.4;
  kit.material = 'stoneOld';
  // the lower half of the round light is cut away for a door to the balcony, the rest limed
  const cut = { u: 0, half: r, y0: floor, spring: y, rise: r };
  pierced(f, -HALF, HALF, foot, EAVES, [[cut]], detail, { depth: .4, back: 'limeOld', reveal: 'stone' });
  if (detail) { kit.material = 'limeOld'; f.fill(cut, .07, 6); }
  if (detail < 2) {
    kit.material = 'stone';
    const turns = detail ? 6 : 16, ring = Array.from({ length: turns + 1 }, (_, i) => i / turns * Math.PI);
    for (const [p, q, h] of [[r, r + .18, .12], [r + .24, r + .48, .2]]) for (let i = 1; i < ring.length; i++) {
      const c = (t: number, k: number) => f.at(Math.cos(t) * k, y + Math.sin(t) * k, h);
      kit.quad(c(ring[i - 1], p), c(ring[i], p), c(ring[i], q), c(ring[i - 1], q), f.out);
    }
    const d = detail ? .1 : -.36;
    kit.material = 'stone'; f.panel(-.85, .85, floor, 12.55, d);
    kit.material = 'door'; f.panel(-.66, .66, floor, 10.6, d + .03);
    kit.material = 'glass'; f.panel(-.66, .66, 10.7, 12.4, d + .03);
  }
  // the balcony on its flat arch between the two buttresses, a stair down to the south
  const g = facade(kit, 0, 1.7, 0, 1), w = 4.4, low = floor - .16;
  kit.material = 'stoneOld';
  pierced(g, -w, w, foot, low, [[hole(.4, 6.4, silt - .6, low - .3, 1.7)]], detail, { depth: 1.3, back: 'dark' });
  for (const s of [-1, 1]) facade(kit, s * w, .85, s, 0).panel(-.85, .85, foot, low, 0);
  kit.material = 'stone'; f.block(-w - .1, w + .1, low, floor, 0, 1.85);
  const base = Math.min(silt, floor - 1) - .3, n = detail ? 1 : 8, run = 3.6;
  for (let k = 0; k < n; k++) { kit.material = 'stoneOld'; f.block(w + k * run / n, w + (k + 1) * run / n, base, floor - (floor - base) * (k + (detail ? .5 : 1)) / (n + 1), 0, 1.3); }
  if (detail === 0) {
    kit.material = 'iron';
    g.panel(-w, w, floor + .98, floor + 1.04, .1); g.panel(-w, w, floor + .1, floor + .15, .1);
    for (let k = 0; k <= 36; k++) { const u = -w + 2 * w * k / 36; g.panel(u - .025, u + .025, floor, floor + 1, .1); }
  }
  gable(kit, f, 0, WEST, foot, detail);
}

function gable(kit: MeshKit, f: Facade, z: number, top: number, foot: number, detail: Detail) {
  kit.material = 'stoneOld';
  kit.tri(f.at(-HALF, EAVES, 0), f.at(HALF, EAVES, 0), f.at(0, top, 0), f.out);
  kit.tri(f.at(-HALF, EAVES, -.84), f.at(HALF, EAVES, -.84), f.at(0, top, -.84), f.out.clone().negate());
  kit.material = 'stone';
  for (const s of [-1, 1]) {
    const outer = f.at(s * (HALF + .3), EAVES, .1), peak = f.at(0, top, .1);
    if (detail < 2) kit.beam(outer, peak, .28, .3, f.out);
    kit.quad(outer, peak, f.at(0, top, -.84), f.at(s * (HALF + .3), EAVES, -.84), v3(0, 1, 0));
  }
  latin(kit, 0, z, top, z ? 2.23 : 2.07, detail);
}

/** The east: the middle chapel is cut off behind its first vault, the two low ones lie under the threshing floor. */
function eastWall(kit: MeshKit, foot: number, silt: number, detail: Detail, year: number) {
  const f = facade(kit, 0, -LENGTH, 0, -1), out = 3.04;
  kit.material = 'stoneOld';
  f.panel(-HALF, HALF, foot, EAVES, 0);
  // its round light has lost the wheel; an iron grating
  if (detail < 2) {
    const disc = (r: number, d: number, m: string) => { kit.material = m; kit.fan(Array.from({ length: detail ? 10 : 24 }, (_, i) => { const t = i / (detail ? 5 : 12) * Math.PI; return f.at(r * Math.cos(t), 13.12 + r * Math.sin(t), d); }), f.out); };
    disc(1.4, .06, 'stone'); disc(1.06, .1, 'dark');
    kit.material = 'iron';
    if (!detail) for (let k = -3; k <= 3; k++) { const h = Math.sqrt(1.06 ** 2 - (k * .28) ** 2); f.panel(k * .28 - .025, k * .28 + .025, 13.12 - h, 13.12 + h, .13); }
  }
  kit.material = 'dark';
  for (const s of [-1, 1]) f.fill(hole(s * 3.59, .66, 12.61, 14.68, .37), detail ? .1 : .05, 7);
  gable(kit, f, -LENGTH, EAST, foot, detail);
  // the stump: a wide pointed arch in broken rubble, a door in its back
  const g = facade(kit, 0, -LENGTH - out, 0, -1), w = 4.15, top = 11.3;
  kit.material = 'rubbleGrey';
  pierced(g, -w, w, foot, top, [[hole(0, 5.9, silt - .5, 10.2, 2.9)]], detail, { trim: 'stone', w: .34, depth: 2.6, back: 'plaster', reveal: 'stoneOld' });
  kit.tri(g.at(-w, top, 0), g.at(w, top, 0), g.at(-.8, top + .85, 0), g.out);
  for (const s of [-1, 1]) facade(kit, s * w, -LENGTH - out / 2, s, 0).panel(-out / 2, out / 2, foot, top, 0);
  if (detail === 0) { kit.material = 'door'; g.panel(-1.5, .5, silt - .2, silt + 2.3, -2.55); }
  const roofed = year >= 1880, x = .8, y = top + .85;
  for (const s of [-1, 1]) {
    kit.material = roofed ? 'tileOld' : 'rubbleGrey';
    const e = roofed ? .2 : 0;
    kit.quad(v3(x, y, -LENGTH), v3(x, y, -LENGTH - out - e), v3(s * (w + e), top - e * .2, -LENGTH - out - e), v3(s * (w + e), top - e * .2, -LENGTH), v3(0, 1, 0));
  }
  // sheds on both sides of it, first drawn about 1900; the south one stands open on posts
  if (roofed) for (const s of [-1, 1]) {
    const far = s * 9.3, a = s * w, [hi, lo] = s > 0 ? [10, 8.5] : [10.9, 8.3];
    kit.material = 'tileOld';
    for (const up of detail < 2 ? [1, -1] : [1]) {
      const d = up > 0 ? 0 : -.1; kit.material = up > 0 ? 'tileOld' : 'timber';
      kit.quad(v3(a, hi + d, -LENGTH), v3(a, hi + d, -LENGTH - out - .2), v3(far + s * .3, lo + d, -LENGTH - out - .2), v3(far + s * .3, lo + d, -LENGTH), v3(0, up, 0));
    }
    if (detail < 2) { kit.material = 'timber'; kit.quad(v3(a, hi, -LENGTH - out - .2), v3(far + s * .3, lo, -LENGTH - out - .2), v3(far + s * .3, lo - .16, -LENGTH - out - .2), v3(a, hi - .16, -LENGTH - out - .2), v3(0, 0, -1)); }
    const h = facade(kit, (a + far) / 2, -LENGTH - out + .1, 0, -1), half = Math.abs(far - a) / 2, up = s > 0 ? -1 : 1;
    kit.material = s > 0 ? 'timber' : 'rubbleGrey';
    if (s > 0) { h.block(-half, -half + .22, silt - .4, lo - .1, -.22, 0); h.block(-.1, .12, silt - .4, (hi + lo) / 2 - .1, -.22, 0); }
    else {
      h.panel(-half, half, foot, lo - .1, 0);
      kit.tri(h.at(-half, lo - .1, 0), h.at(half, lo - .1, 0), h.at(-up * half, hi - .1, 0), h.out);
      facade(kit, far, -LENGTH - out / 2 + .05, s, 0).panel(-out / 2 + .05, out / 2 - .05, foot, lo - .1, 0);
      if (detail < 2) { kit.material = 'dark'; h.panel(.4, 1.1, silt + .5, silt + 1.5, .03); }
    }
  }
  // the threshing floor over the side chapels and what is left of the choir
  const floor = Math.max(6.5, silt + .35), yard: [number, number, number, number] = [-9.3, -LENGTH - 9, 9.3, -LENGTH];
  kit.material = 'stoneOld';
  facade(kit, 0, yard[1], 0, -1).panel(-9.3, 9.3, foot, floor, 0);
  for (const s of [-1, 1]) facade(kit, s * 9.3, -LENGTH - 4.5, s, 0).panel(-4.5, 4.5, foot, floor, 0);
  kit.material = 'slabWorn'; flat(kit, yard, floor);
}

/** The bell wall with its top fallen, and the terrace of the dwelling behind it on the roof. */
function bells(kit: MeshKit, foot: number, detail: Detail, year: number) {
  const z = -17.31, top = 20.58, w = 3.14, arch = hole(0, 2.1, 17.51, 21.14, 1.48);
  // the slopes keep the pitch of the gable, 5.3 m on 3.14; above 23.5 m it is broken
  const rim: [number, number][] = [[w, top + .15], [1.62, 23.2], [1.05, 23.75], [.3, 24.2], [-.55, 24.05], [-1.2, 23.75], [-1.68, 23.1], [-w, top + .15]];
  const line: [number, number][] = [[w, arch.spring], ...rim, [-w, arch.spring]], steps = detail ? 8 : 18;
  const long = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i][0], q[1] - line[i][1])), whole = long.reduce((a, b) => a + b, 0);
  const along = (t: number): [number, number] => {
    let left = t * whole;
    for (const [i, l] of long.entries()) { if (left <= l + 1e-6) return [line[i][0] + (line[i + 1][0] - line[i][0]) * left / l, line[i][1] + (line[i + 1][1] - line[i][1]) * left / l]; left -= l; }
    return line[line.length - 1];
  };
  const stops = [0, ...long.map((_, i) => long.slice(0, i + 1).reduce((a, b) => a + b, 0) / whole), ...Array.from({ length: steps - 1 }, (_, i) => (i + 1) / steps)].sort((a, b) => a - b).filter((t, i, l) => !i || t - l[i - 1] > 1e-4);
  const outer = stops.map(along), inner = stops.map((t): [number, number] => [arch.half * Math.cos(t * Math.PI), arch.spring + arch.rise * Math.sin(t * Math.PI)]);
  for (const sign of [-1, 1]) {
    const f = facade(kit, sign > 0 ? 11.68 : 9.02, z, sign, 0);
    kit.material = 'stoneOld';
    for (const e of [-1, 1]) f.panel(e < 0 ? -w : arch.half, e < 0 ? -arch.half : w, foot, arch.spring, 0);
    f.panel(-arch.half, arch.half, foot, arch.y0, 0);
    // from the spring of the arch up: a band between its curve and the broken outline
    for (let k = 1; k < outer.length; k++) {
      const [a, b, c, d] = [outer[k - 1], outer[k], inner[k], inner[k - 1]];
      kit.quad(f.at(a[0], a[1], 0), f.at(b[0], b[1], 0), f.at(c[0], c[1], 0), f.at(d[0], d[1], 0), f.out);
    }
    if (sign > 0) { // (on every level: without it one looks from far into the hollow tower)
      kit.material = 'stoneDark';
      const under = [[arch.half, arch.y0], ...inner, [-arch.half, arch.y0]];
      for (let k = 1; k < under.length; k++) {
        const [a, b] = [under[k - 1], under[k]];
        kit.quad(f.at(a[0], a[1], 0), f.at(b[0], b[1], 0), f.at(b[0], b[1], -2.66), f.at(a[0], a[1], -2.66), f.at(0, 19, 0).sub(f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0)));
      }
      kit.quad(f.at(-arch.half, arch.y0, 0), f.at(arch.half, arch.y0, 0), f.at(arch.half, arch.y0, -2.66), f.at(-arch.half, arch.y0, -2.66), v3(0, 1, 0));
    }
    // boarded up on the photographs of the 20th century, open in 1872
    if (sign > 0 && (year >= 1900 || detail === 2)) { kit.material = year >= 1900 ? 'timberWorn' : 'dark'; f.fill(arch, detail ? .03 : -.3, detail ? 5 : 10); }
    if (sign < 0 && detail === 2) { kit.material = 'dark'; f.fill(arch, -.3, 5); }
    hood(f, arch, .35, .13, detail, 'stone', true);
    string(f, -w, w, 17.24, detail);
    if (detail === 0) string(f, -w - .1, w + .1, top, detail);
    if (sign > 0 && detail < 2) { kit.material = 'dark'; f.panel(-.19, .19, 8.74, 9.98, .025); f.panel(.95, 1.55, 10.9, 11.75, .025); }
  }
  for (const s of [-1, 1]) { kit.material = 'stoneOld'; facade(kit, 10.35, z + s * w, 0, s).panel(-1.33, 1.33, foot, top + .15, 0); }
  kit.material = 'rubbleGrey';
  for (let i = 1; i < rim.length; i++) {
    const [[a, p], [b, q]] = [rim[i - 1], rim[i]];
    kit.quad(v3(9.02, p, z - a), v3(11.68, p, z - a), v3(11.68, q, z - b), v3(9.02, q, z - b), v3(0, 1, -(a + b)));
  }
  // the terrace: limed walls on the north slope of the roof side of the bells, a parapet with posts, a tiled shelter against the tower
  const [x0, x1, z0, z1] = [.6, 9, -20.1, -14.3], deck = 17.3;
  for (const [cx, cz, nx, nz, half] of [[x0, (z0 + z1) / 2, -1, 0, (z1 - z0) / 2], [(x0 + x1) / 2, z1, 0, 1, (x1 - x0) / 2], [(x0 + x1) / 2, z0, 0, -1, (x1 - x0) / 2]]) {
    const f = facade(kit, cx, cz, nx, nz);
    kit.material = 'limeGrey'; f.panel(-half, half, EAVES - .4, deck + .35, 0);
    // the parapet has a thickness: its inner face and its top are seen over the far side
    const p = f.at(0, 0, -.24), inner = facade(kit, p.x, p.z, -nx, -nz);
    f.block(-half, half, deck, deck + .35, -.24, 0); inner.panel(-half, half, deck, deck + .35, 0);
    if (detail) continue;
    kit.material = 'stoneOld';
    const n = Math.round(half * 2 / 1.1);
    for (let k = 0; k <= n; k++) { const u = -half + .12 + (half * 2 - .24) * k / n; f.block(u - .12, u + .12, deck + .35, deck + .75, -.24, 0); inner.panel(-u - .12, -u + .12, deck + .35, deck + .75, 0); }
  }
  kit.material = 'slabWorn'; flat(kit, [x0, z0, x1, z1], deck + .02);
  if (detail === 2) return;
  const [a, b, c] = [5.9, 9, 19.4];
  kit.material = 'timberWorn';
  for (const [x, q] of [[a + .1, z0 + .5], [a + .1, z1 - .5], [a + .1, (z0 + z1) / 2]]) kit.beam(v3(x, deck, q), v3(x, c, q), .16, .16, v3(1, 0, 0));
  kit.material = 'tileOld';
  kit.quad(v3(a - .4, c, z0 + .1), v3(a - .4, c, z1 - .1), v3(b, c + 1, z1 - .9), v3(b, c + 1, z0 + .9), v3(-1, 2, 0));
  kit.material = 'timberWorn';
  kit.quad(v3(a - .4, c - .02, z0 + .1), v3(a - .4, c - .02, z1 - .1), v3(b, c - .02, z1 - .1), v3(b, c - .02, z0 + .1), v3(0, -1, 0));
  kit.material = 'tileOld';
  kit.tri(v3(a - .4, c, z0 + .1), v3(b, c, z0 + .1), v3(b, c + 1, z0 + .9), v3(0, 1, -1));
  kit.tri(v3(a - .4, c, z1 - .1), v3(b, c, z1 - .1), v3(b, c + 1, z1 - .9), v3(0, 1, 1));
}

/** The church between about 1840 and the works of 1934-35. `silt`: the ground before its west wall. */
export function claraVelhaRuin(kit: MeshKit, foot: number, silt: number, detail: Detail, year: number) {
  for (const s of [-1, 1]) side(kit, s, foot, silt, detail, year);
  westWall(kit, foot, silt, detail);
  eastWall(kit, foot, silt, detail, year);
  tiled(kit, [-HALF, -LENGTH + .5, HALF, -.5], EAVES, 17, 'z', detail, { ends: ['open', 'open'], over: .42, tile: 'tileOld' });
  bells(kit, foot, detail, year);
}
