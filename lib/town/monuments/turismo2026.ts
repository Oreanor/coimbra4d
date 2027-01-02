import type { Builder, Detail } from '../build.ts';
import type { P } from '../city.ts';
import { facade, thick, type Facade, type Opening } from '../../../src/world3d/landmarks/parts.ts';
import { deck } from './estrela.ts';
import { v3 } from './modernParts.ts';
import { pinkDeck } from './portagemRoofs.ts';
import { cityArms } from './turismoArms.ts';

// The tourist office at the foot of the Couraça (№3737) as it stands in 2026: a low end with the arms of the city, a high body over a ground floor of cushioned stone, tall glass behind green posts, three window doors on one long balcony.
// Measured off three street views whose cameras were solved on today's outline: 4fVtyCgNMlK7EYRW7bCwEA (June 2026, good to 1-3 points of the picture), 6ZjV81CxLusaWqkiYjoCjw (June) and pKvq9r_wHaWd1LBwGmGgdA (September).
// Along the avenue good to 0.15 m, heights to 0.1; roofs, balcony, pavement and the bed beside the house by the laser of 2024 (DGT).
// GUESSED: the three sides to the Couraça and the yard, which no street view shows. No names of the office, and nothing behind the glass. Dossier: sites/coimbra-timeline/dossiers/today/largo-da-portagem/turismo-1372.md.
// Metres along a wall from its left end and over the floor (24.4 m).
const WALL = 'limeBlush', STONE = 'limeCream', WORN = 'stoneOld', POST = 'gateGreen', STEEL = 'doorGreen', PANE = 'glassFrost';
/** Top of the plinth, of the stone front, of the low end and of the high body; the foot of the band under its coping; how long the low end is. */
export const TURISMO = { plinth: .05, stone: 4.6, low: 5.58, band: 9.58, top: 10.02, end: 3.1 } as const;
/** From, to, sill, head. */
type Hole = readonly [number, number, number, number];
/** Openings on the avenue: the window at the corner, the door, the long glass, the slit, the green door in the strip of stone. */
export const STREET: Record<'corner' | 'door' | 'glass' | 'slit' | 'side', Hole> = { corner: [.92, 2.46, .05, 3.62], door: [3.56, 5.1, -.25, 3.32], glass: [6.34, 13.45, .05, 3.72], slit: [16.85, 17.22, 1.98, 3.8], side: [17.43, 18.24, -.85, 1.3] };
/** The middles of the green posts before the glass and of the doors on the balcony; the balcony itself: from, to, how far out, its floor. */
export const POSTS = [.84, 2.44, 6.35, 8.1, 9.85, 11.6, 13.35], UPPER = [7.93, 9.87, 11.8], BALCONY = [6.1, 14.15, .58, 4.8] as const;

const hole = ([a, b, y0, y1]: Hole): Opening => ({ u: (a + b) / 2, half: (b - a) / 2, y0, spring: y1, rise: 0 });
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** The face of a wall from `a` to `b`, left to right from outside, measured from `a`. */
const faceFrom = (kit: Facade['kit'], a: P, b: P) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return { f: facade(kit, a[0], a[1], -dz / l, dx / l), l }; };

/** Metal bars at the back of an opening: its rim, uprights and rails at the places given. */
function bars(f: Facade, [a, b, y0, y1]: Hole, d: number, matter: string, up: readonly number[], across: readonly number[], detail: Detail, w = .05) {
  if (detail) return; f.kit.material = matter;
  for (const u of [a + w / 2, ...up, b - w / 2]) f.block(u - w / 2, u + w / 2, y0, y1, -d, -d + .05, false, false);
  for (const y of [y0 + w / 2, ...across, y1 - w / 2]) f.block(a, b, y - w / 2, y + w / 2, -d, -d + .045);
}
/** One course of the stone front: its face swells between two joints. */
function course(f: Facade, a: number, b: number, y0: number, y1: number) {
  const { kit, at, out } = f, rows = [[y0 + .006, .03], [y0 + .045, .075], [y1 - .045, .075], [y1 - .006, .03]], side = at(1, 0, 0).sub(at(0, 0, 0));
  rows.slice(1).forEach(([y, d], i) => { const [v, e] = rows[i]; kit.quad(at(a, v, e), at(b, v, e), at(b, y, d), at(a, y, d), out.clone().add(v3(0, [-1, 0, 1][i], 0))); });
  for (const [u, s] of [[a, -1], [b, 1]] as const) kit.quad(at(u, rows[0][0], 0), at(u, rows[1][0], .075), at(u, rows[2][0], .075), at(u, rows[3][0], 0), side.clone().multiplyScalar(s));
}
/** Stone round a tall window of the upper floor, with a flat hat over a plain lintel; the window in it, green. */
function tall(f: Facade, [a, b, y0, y1]: Hole, jamb: number, foot: number, rail: number, detail: Detail) {
  if (detail === 2) return; f.kit.material = STONE; const top = y1 + .42, m = (a + b) / 2;
  f.block(a - jamb, a, foot, top, 0, .1); f.block(b, b + jamb, foot, top, 0, .1); f.block(a, b, y1, top, 0, .1); f.block(a - jamb - .12, b + jamb + .12, top, top + .14, 0, .22);
  bars(f, [a, b, y0, y1], .22, POST, [], [rail, y1 - .28], detail, .055); if (!detail) { f.kit.material = POST; f.block(m - .03, m + .03, y0, rail, -.22, -.17, false, false); }
}

export const turismo2026: Builder = (kit, it, ground, detail) => {
  const ring = it.outline!.map(([x, z]): P => [x - it.at[0], z - it.at[1]]), foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1, { plinth, stone: S, low: LOW, band: BAND, top: TOP, end: END } = TURISMO;
  const [A, B] = ring, D = ring[5], street = faceFrom(kit, A, B), { f, l: L } = street, x = mix(A, B, END / L), z = mix(D, ring[4], .252), high: P[] = [x, B, ring[2], ring[3], ring[4], z], near = detail === 0, fine = detail < 2, pane = (d: number) => fine ? { depth: d, reveal: STONE, back: PANE } : { depth: .05, back: PANE };

  // the front on the avenue
  kit.material = WALL;
  f.wall(0, 3, foot, S, [hole(STREET.corner)], 2, pane(.16)); f.wall(3, 5.7, foot, S, [hole(STREET.door)], 2, { ...pane(.34), back: 'glass' }); f.wall(5.7, 14.9, foot, S, [hole(STREET.glass)], 2, pane(.16)); f.wall(14.9, 17.35, foot, S, [hole(STREET.slit)], 2, { ...pane(.12), back: 'glass' });
  f.panel(0, END, S, LOW, 0);
  f.wall(END, 17.35, S, BAND, UPPER.map((u) => hole([u - .44, u + .44, BALCONY[3] + .05, 8])), 2, { ...pane(.22), back: 'glass' });
  kit.material = STONE; f.wall(17.35, L, foot, S, [hole(STREET.side)], 2, { ...pane(.1), back: POST }); f.panel(17.35, L, S, BAND, 0);
  if (fine) {
    // the plinth of rough stone; a flat frame, the cushioned courses in it cut off at the openings, the cornice
    kit.material = WORN; f.block(0, 3.42, foot, plinth, 0, .13); f.block(5.24, 14.72, foot, plinth, 0, .13); f.block(14.72, 17.35, foot, .1, 0, .07); f.block(3.42, 5.24, foot, STREET.door[2], 0, .3);
    kit.material = STONE; for (const u of [.45, 14.56]) f.block(u, u + .12, plinth, 4.43, 0, .09); f.block(.45, 14.68, 4.19, 4.43, 0, .09); f.block(.4, 14.73, 4.43, 4.52, 0, .14); f.block(.35, 14.78, 4.52, S, 0, .21);
    const H = .3145, // (joints 0.31 m apart by the June view)
       parts = [[.57, .9, 0], [.9, 2.48, 3.64], [2.48, 3.42, 0], [3.42, 5.24, 3.46], [5.24, 6.32, 0], [6.32, 13.47, 3.74], [13.47, 14.56, 0]] as const;
    for (let k = 0; k < 13; k++) {
      const y0 = .1 + k * H, y1 = y0 + H; let run: [number, number, number] | undefined; const lay = () => { if (run) { if (near) course(f, run[0], run[1], run[2], y1); else f.block(run[0], run[1], run[2], y1, 0, .07, false, false); } run = undefined; };
      for (const [a, b, clear] of parts) { const from = Math.max(y0, clear); if (from > y1 - .12) { lay(); continue; } if (run && Math.abs(run[2] - from) < .001) run[1] = b; else { lay(); run = [a, b, from]; } } lay();
    }
    // the door: a flat surround, two leaves of glass with long pulls under a light
    const [a, b, d0, d1] = STREET.door, m = (a + b) / 2; kit.material = STONE; f.block(a - .14, a, d0, d1 + .14, 0, .12); f.block(b, b + .14, d0, d1 + .14, 0, .12); f.block(a, b, d1, d1 + .14, 0, .12);
    bars(f, STREET.door, .34, 'iron', [], [2.14], detail, .05); if (near) f.block(m - .025, m + .025, d0, 2.14, -.34, -.29, false, false); if (near) { kit.material = 'timberHoney'; for (const s of [-1, 1]) { const u = m + s * .12; f.block(u - .025, u + .025, .5, 1.62, -.25, -.21); for (const y of [.62, 1.46]) f.block(u - .015, u + .015, y, y + .04, -.34, -.25); } } // (the pulls stand off the glass on brackets)
    // thin dark steel in the glass; before it the green posts on brackets
    const [g0, g1] = STREET.glass, step = (POSTS[6] - POSTS[2]) / 8; bars(f, STREET.corner, .16, STEEL, [1.68], [1.95], detail); bars(f, STREET.glass, .16, STEEL, Array.from({ length: 7 }, (_, i) => Math.min(g1, Math.max(g0, POSTS[2] + step * (i + 1)))), [1.93], detail); bars(f, STREET.slit, .12, STEEL, [], [], detail, .04);
    kit.material = POST; for (const u of POSTS) { f.block(u - .13, u + .13, -.02, 3.92, .2, .33); f.block(u - .13, u + .13, 3.82, 3.92, 0, .2); if (near) f.block(u - .13, u + .13, -.02, .06, .1, .2); }
    // the green door to the meters: a round grating of iron leaves and a slot
    if (near) { const u = 17.83, c = .98; kit.material = STEEL; kit.fan(Array.from({ length: 12 }, (_, i) => f.at(u + Math.cos(i * Math.PI / 6) * .25, c + Math.sin(i * Math.PI / 6) * .25, -.08)), f.out); f.block(u - .14, u + .14, -.45, -.33, -.1, -.07); kit.material = 'rust'; for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, p = (k: number, r: number, d: number) => f.at(u + Math.cos(t + k) * r, c + Math.sin(t + k) * r, d); kit.tri(p(0, .05, -.06), p(.15, .22, -.065), p(.62, .2, -.065), f.out); } }
  }
  for (const u of UPPER) tall(f, [u - .44, u + .44, BALCONY[3] + .05, 8], .24, BALCONY[3], 6.87, detail);

  // the balcony: a thin slab, a rail of iron with leaves on its uprights
  {
    const [a, b, o, y] = BALCONY; kit.material = STONE; f.block(a, b, y - .14, y, 0, o, true, !fine);
    if (fine) { const p = f.at, low = y - .22, q = [p(a, y - .14, o), p(b, y - .14, o), p(b - .1, low, .1), p(a + .1, low, .1)] as const; kit.quad(...q, v3(0, -1, 0)); for (const [u, e] of [[a, .1], [b, -.1]]) kit.tri(p(u, y - .14, o), p(u, y - .14, 0), p(u + e, low, .1), v3(0, -1, 0)); }
    if (fine) {
      const out = (u: number, d: number): P => { const p = f.at(u, 0, d); return [p.x, p.z]; };
      const runs = [faceFrom(kit, out(a, 0), out(a, o - .05)), faceFrom(kit, out(a, o - .05), out(b, o - .05)), faceFrom(kit, out(b, o - .05), out(b, 0))]; kit.material = 'rust';
      for (const { f: r, l } of runs) {
        for (const [h, w] of [[1.08, .035], [.06, .025]]) thick(r, 0, l, y + h - w / 2, y + h + w / 2, -.02, .02);
        const n = Math.max(2, Math.round(l / .2)); if (near) for (let i = 1; i < n; i++) { const u = l * i / n; r.block(u - .009, u + .009, y + .07, y + 1.07, -.009, .009, false, false); kit.quad(r.at(u + .009, y + .07, -.009), r.at(u - .009, y + .07, -.009), r.at(u - .009, y + 1.07, -.009), r.at(u + .009, y + 1.07, -.009), r.out.clone().negate()); for (const c of [.27, .84]) for (const e of [1, -1]) { const q = (s: number, v: number) => r.at(u + s, y + c + v, .012 * e); kit.quad(q(0, -.17), q(.05, 0), q(0, .17), q(-.05, 0), r.out.clone().multiplyScalar(e)); } }
      }
      for (const u of [a, b]) for (const d of [.03, o - .05]) { f.block(u - .02, u + .02, y, y + 1.16, d - .02, d + .02); if (near) { const p = f.at(u, 0, d); kit.box(p.x, p.z, y + 1.16, y + 1.24, .04, .04); } }
    }
  }

  // the end over the low roof, with one broad window; the sides nobody sees
  const up = faceFrom(kit, z, x), W: Hole = [2.06, 3.78, LOW + .1, 7.96]; kit.material = WALL; up.f.wall(0, up.l, 4.7, BAND, [hole(W)], 2, { ...pane(.22), back: 'glass' }); tall(up.f, W, .24, LOW - .1, 6.83, detail);
  for (const [a, b, y1] of [[B, ring[2], BAND], [ring[2], ring[3], BAND], [ring[3], ring[4], BAND], [ring[4], z, BAND], [z, D, LOW]] as [P, P, number][]) { const w = faceFrom(kit, a, b); kit.material = WALL; w.f.panel(0, w.l, foot, y1, 0); if (fine) { kit.material = WORN; w.f.block(0, w.l, foot, .1, 0, .07); } }
  // the low end: stone at both corners, a ledge, the arms of the city
  const e = faceFrom(kit, D, A); kit.material = WALL; e.f.panel(0, e.l, foot, LOW, 0);
  if (fine) { kit.material = STONE; for (const [a, b] of [[0, .48], [e.l - .62, e.l]]) e.f.block(a, b, foot, LOW - .12, 0, .035); e.f.block(.3, e.l, 1.5, 1.66, 0, .28); }
  cityArms(e.f, 2.44, 4.56, detail);

  // the roofs; a band of pale stone under a weathered coping round both
  const terrace = 4.72, low: P[] = [A, x, z, D];
  deck(kit, low, terrace, 'gravel'); pinkDeck(kit, high, TOP - .15, detail);
  // Inner faces under the coping. The fourth side is the tall wall with the window.
  kit.material = WALL;
  for (const [a, b] of [[x, A], [A, D], [D, z]]) {
    const inside = faceFrom(kit, a, b);
    inside.f.panel(a === x ? -.1 : 0, inside.l + (b === z ? .1 : 0), terrace, LOW - .13, .2);
  }
  const rim = (line: readonly P[], y: number, skip: (i: number) => boolean) => line.forEach((p, i) => {
    if (skip(i)) return; const w = faceFrom(kit, p, line[(i + 1) % line.length]), a = skip((i + line.length - 1) % line.length) ? 0 : -.2, b = w.l + (skip((i + 1) % line.length) ? 0 : .2);
    kit.material = WORN; thick(w.f, a, b, y - .13, y, -.3, .2); kit.material = STONE; if (y > LOW && !fine) w.f.panel(0, w.l, BAND, y - .13, 0); else if (y > LOW) thick(w.f, Math.max(a, -.08), Math.min(b, w.l + .08), BAND, y - .13, -.28, .08); });
  rim(high, TOP, (i) => i === 1); rim(low, LOW, (i) => i === 1);
};

/** tourismBed: the bed of earth between the low end and the street that climbs behind it (2026). On the avenue a pink panel between two posts of rough stone carries on the line of the front; round its corner a plain wall of rough grey stone follows the street; the back wall rises with the street up to the corner of the house. One flat slab of stone on top.
 * Its outline: the corner on the avenue, the far end of the grey wall, the foot of the back wall, both corners of the house. */
export const tourismBed: Builder = (kit, it, ground, detail) => {
  const ring = it.outline!.map(([x, z]): P => [x - it.at[0], z - it.at[1]]), [q, e, r, D, A] = ring, T = 1.4, fine = detail < 2, top = fine ? T - .1 : T, sink = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1;
  const pink = faceFrom(kit, q, A), grey = faceFrom(kit, e, q), turn = faceFrom(kit, r, e), { f } = pink;
  kit.material = WALL; thick(f, 0, pink.l, sink, top, -.3, 0); kit.material = WORN; thick(grey.f, 0, grey.l, sink, top, -.3, 0); thick(turn.f, 0, turn.l, sink, top, -.3, 0);
  if (fine) {
    f.block(0, pink.l, sink, .2, 0, .07); for (const u of [-.04, pink.l - .3]) f.block(u, u + .3, .2, top, 0, .05);
    kit.material = STONE; thick(f, -.06, pink.l, top, T, -.34, .08); thick(grey.f, 0, grey.l + .06, top, T, -.34, .06); thick(turn.f, 0, turn.l, top, T, -.34, .04);
  }
  const back = faceFrom(kit, D, r), at = (u: number, y: number, d: number) => back.f.at(u, y, d), high = 2.3; // (seen from the street that climbs, the house is on the left)
  kit.material = STONE; for (const [d, n] of [[0, back.f.out], [-.3, back.f.out.clone().negate()]] as const) kit.quad(at(0, sink, d), at(back.l, sink, d), at(back.l, T, d), at(0, high, d), n);
  kit.quad(at(0, high, 0), at(back.l, T, 0), at(back.l, T, -.3), at(0, high, -.3), v3(0, 1, 0));
  deck(kit, ring, 1, 'gravel');
};
