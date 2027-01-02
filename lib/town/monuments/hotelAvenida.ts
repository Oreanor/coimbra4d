import { archCurve, turned, type Opening } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import type { P } from '../city.ts';
import { faceOf } from './estrela.ts';
import { archAt } from '../glazing.ts';
import { navarroRoof } from './navarroRoof.ts';
import { balcony, ledge, pilaster, round, shaped, type Detail, type Facade } from './modernParts.ts';

// Hotel Avenida, Avenida Emídio Navarro 37 (№442): three floors of five axes with pointed heads, a round one over the middle door, an iron balcony the whole length of the first floor and a small one over it.
// KNOWN: the front off the photograph of 2018 (Silva, fig. 33), the three sides off the street views of July 2014, January 2023 and June 2026, solved on today's outline: axes good to 0.3 m in front, 0.4 on the
// north, 1 on the south; heights to 0.3; the eave and the roof by the laser of 2024. The cards delcampe-1735469206 and 440890852 (about 1910) and 2523472364 (after 1954) show the same walls, glazed heads and no tower.
// GUESSED: the door of the yard passage (the ground plan has it, no picture does), the two eastern axes of the north side, the wall to the upper street, the roof, chimney and statues of 1934.
// The name on its walls is left out. Dossier: sites/coimbra-timeline/dossiers/year-1960/hotel-avenida.md. Metres over the pavement, and along a wall from its left end.
type Hole = { u: number; half: number; y: number; spring: number; tip: number; door?: boolean };
const PAVEMENT = 22.35, SLAB = 4.6, BELT = 9.6, EAVE = 14.6, FRAME = .28;
const row = (us: readonly number[], half: number, y: number, spring: number, tip: number, more: Partial<Hole> = {}): Hole[] => us.map((u) => ({ u, half, y, spring, tip, ...more }));
const FRONT = [3.25, 7, 10.8, 14.55, 18.05], NORTH = [2.35, 5.15, 8.3, 11.4, 14.5], SOUTH = [5.9, 10.35, 14.9, 19.5, 23.8, 27.2];

/** The stone round an opening, flat on the wall. */
function trim(f: Facade, o: Opening, w: number, d: number, n: number, sill: boolean) {
  const inner = archCurve(o.half, o.rise, n), outer = archCurve(o.half + w, o.rise + w, n), at = ([a, b]: readonly [number, number]) => f.at(o.u + a, o.spring + b, d);
  for (const s of [-1, 1]) f.panel(Math.min(o.u + s * o.half, o.u + s * (o.half + w)), Math.max(o.u + s * o.half, o.u + s * (o.half + w)), o.y0, o.spring, d);
  for (let i = 0; i + 1 < inner.length; i++) f.kit.quad(at(inner[i]), at(inner[i + 1]), at(outer[i + 1]), at(outer[i]), f.out);
  if (sill) f.panel(o.u - o.half - w, o.u + o.half + w, o.y0 - w * .8, o.y0, d);
}

/** One wall: its three storeys with their openings, the two belts, the corner strips and the cornice. */
function wall(f: Facade, half: number, foot: number, storeys: readonly Hole[][], paint: string, detail: Detail, corners: readonly number[], frame = FRAME) {
  const { kit } = f, edge = [foot, SLAB, BELT, EAVE];
  storeys.forEach((list, k) => {
    const holes = [...list].sort((a, b) => a.u - b.u).map((h) => ({ h, o: { u: h.u - half, half: h.half, y0: h.y, spring: h.spring, rise: h.tip - h.spring } }));
    kit.material = paint;
    if (detail > 0) f.panel(-half, half, edge[k], edge[k + 1], 0);
    else f.wall(-half, half, edge[k], edge[k + 1], holes.map(({ o }) => o), 6, { depth: .24, reveal: 'white', back: 'glass' });
    if (detail === 2) { if (k) for (const { o } of holes.filter((_, i) => i % 2 === 0)) { kit.material = 'glass'; f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring + .5, .12); } return; }
    for (const { h, o } of holes) {
      const n = detail ? 2 : 6, d = detail ? .08 : -.2;
      kit.material = 'white';
      if (detail) { f.fill({ ...o, half: o.half + frame, rise: o.rise + frame }, .04, n); kit.material = 'glass'; f.fill(o, .08, n); } else trim(f, o, frame, .04, n, !h.door && h.y !== SLAB && h.y !== BELT + .1);
      if (h.door) {
        // two leaves of dark wood with a strip of glass in each, under a glazed head
        kit.material = 'doorMaroon'; f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, d + .02);
        if (!detail) { kit.material = 'glass'; for (const s of [-1, 1]) f.panel(o.u + s * o.half * .5 - o.half * .26, o.u + s * o.half * .5 + o.half * .26, o.y0 + .85, o.spring - .2, d + .04); }
      }
      if (detail) continue;
      // the bar under the head, the upright and its two branches; cross bars below
      const bar = h.door ? 'doorMaroon' : 'white', branches = o.rise > o.half + .05, fork = o.spring + o.rise * (branches ? .36 : 1);
      kit.material = bar; f.panel(o.u - o.half, o.u + o.half, o.spring - .05, o.spring + .05, d + .04);
      f.panel(o.u - .03, o.u + .03, h.door ? o.spring : o.y0, fork, d + .03);
      if (branches) for (const s of [-1, 1]) { const a = o.u, b = o.u + s * o.half * .55, y = o.spring + o.rise * .68; f.kit.quad(f.at(a, fork - .04, d + .03), f.at(b, y - .04, d + .03), f.at(b, y + .04, d + .03), f.at(a, fork + .04, d + .03), f.out); }
      if (!h.door) for (const t of [.36, .68]) f.panel(o.u - o.half, o.u + o.half, o.y0 + (o.spring - o.y0) * t - .025, o.y0 + (o.spring - o.y0) * t + .025, d + .03);
    }
  });
  if (detail === 2) return;
  kit.material = 'white';
  ledge(f, -half, half, SLAB - .28, SLAB - .08, .07, detail); ledge(f, -half, half, BELT - .12, BELT + .08, .07, detail);
  ledge(f, -half, half, EAVE - .32, EAVE, .22, detail);
  for (const s of corners) pilaster(f, s * (half - .32), .32, foot, EAVE - .32, .08, detail);
}

/** A woman in a long robe, her weight on one leg, one hand at her breast and a mantle over her hair: `h` tall, facing out of the wall. */
function maiden(f: Facade, u: number, y: number, d: number, h: number, mirror: number, detail: Detail) {
  const { kit } = f, N = detail ? 6 : 12;
  // up the body: height, half its width, half its depth, how far it leans aside and out, how deep the folds are
  const body: number[][] = [[0, .15, .13, 0, 0, .1], [.12, .135, .115, 0, 0, .12], [.3, .125, .105, .012, .01, .1], [.48, .125, .1, .025, .015, .06], [.58, .095, .08, .018, .005, .03], [.7, .12, .085, 0, .005, 0], [.79, .115, .07, -.008, 0, 0], [.83, .045, .045, -.008, .005, 0], [.87, .055, .06, -.006, .012, 0], [.93, .062, .068, -.004, .012, 0], [.98, .04, .045, -.002, .006, 0], [1, .005, .005, 0, 0, 0]];
  const spot = (k: number, i: number) => { const [t, a, b, su, sd, fold] = body[k], q = i / N * Math.PI * 2, m = 1 + fold * Math.cos(q * 5 + k * .3); return f.at(u + mirror * (su + Math.cos(q) * a * m) * h, y + t * h, d + (sd + Math.sin(q) * b * m) * h); };
  for (let k = 0; k + 1 < body.length; k++) for (let i = 0; i < N; i++) { const q = (i + .5) / N * Math.PI * 2; kit.quad(spot(k, i), spot(k, i + 1), spot(k + 1, i + 1), spot(k + 1, i), f.at(mirror * Math.cos(q), 0, Math.sin(q)).sub(f.at(0, 0, 0))); }
  if (detail) return;
  // the arms: from the shoulder to the elbow and on to the hand, four-sided
  const limb = (a: number[], b: number[], r0: number, r1: number) => {
    const [p, q] = [a, b].map(([s, t, o]) => f.at(u + mirror * s * h, y + t * h, d + o * h)), way = q.clone().sub(p).normalize(), side = f.out.clone().cross(way).normalize(), up = way.clone().cross(side);
    for (let i = 0; i < 4; i++) { const e = (k: number) => side.clone().multiplyScalar(Math.cos(k * Math.PI / 2)).add(up.clone().multiplyScalar(Math.sin(k * Math.PI / 2))), m = e(i), n = e(i + 1); kit.quad(p.clone().addScaledVector(m, r0 * h), p.clone().addScaledVector(n, r0 * h), q.clone().addScaledVector(n, r1 * h), q.clone().addScaledVector(m, r1 * h), m.clone().add(n)); }
  };
  limb([.11, .77, 0], [.135, .6, .03], .038, .034); limb([.135, .6, .03], [-.01, .73, .1], .034, .022);
  limb([-.115, .77, 0], [-.14, .59, .02], .038, .034); limb([-.14, .59, .02], [-.06, .47, .1], .034, .022);
}

/** The low front to Couraça da Estrela, off the street view of June 2026 and the photographs commons/couraca-da-estrela 10 and 11 of August 2025: a triple window under a flat arch, then a door between two slim round-headed lights with a curved gable over it, a double light at the end. */
function upperFront(f: Facade, half: number, detail: Detail) {
  const { kit } = f, at = (u: number) => u - half, n = detail ? 2 : 6;
  kit.material = 'teotonioCream'; f.panel(-half, half, 11.5, 18.45, .02);
  // the dark foot follows the street down
  kit.material = 'limeDark'; kit.quad(f.at(-half, 11.5, .03), f.at(half, 11.5, .03), f.at(half, 13.2, .03), f.at(-half, 15.5, .03), f.out);
  // The cornice stands above the tiles along this whole edge, exposed on the roof side too.
  kit.material = 'white'; f.block(-half, half, 18.45, 19.25, 0, .3);
  kit.quad(f.at(-half, 18.45, 0), f.at(half, 18.45, 0), f.at(half, 19.25, 0), f.at(-half, 19.25, 0), f.out.clone().negate());
  for (const u of [.3, 6.5, 13.66, half * 2 - .3]) f.block(at(u) - .28, at(u) + .28, 11.5, 18.45, 0, .07);
  const light = (u: number, w: number, y: number, spring: number, rise: number, matter: string, frame: number) => {
    kit.material = 'white'; f.fill({ u: at(u), half: w + frame, y0: y - frame * .6, spring, rise: rise + frame }, .04, n);
    kit.material = matter; f.fill({ u: at(u), half: w, y0: y, spring, rise }, .06, n);
  };
  light(3.3, 1.5, 15.55, 17.05, .28, 'glass', .24);
  light(8.33, .28, 14.9, 16.6, .28, 'glass', .2); light(12.25, .28, 14.5, 16.4, .28, 'glass', .2);
  light(10.4, .5, 13.2, 16.2, .3, 'doorMaroon', .22); light(15.7, .55, 14.3, 15.9, .2, 'glass', .2);
  if (detail) return;
  kit.material = 'white'; for (const u of [2.78, 3.82]) f.panel(at(u) - .11, at(u) + .11, 15.55, 17.3, .07); f.panel(at(15.7) - .09, at(15.7) + .09, 14.3, 16.1, .07);
  kit.material = 'timberWorn'; for (const u of [2.28, 3.3, 4.32]) { f.panel(at(u) - .025, at(u) + .025, 15.55, archAt({ u: 3.3, half: 1.5, spring: 17.05, rise: .28 }, n, u), .075); f.panel(at(u) - .41, at(u) + .41, 16.3, 16.35, .075); }
  // the gable: a round head on a low wall, a stone point at either side of it
  kit.material = 'white'; shaped(f, at(10.4), [[1.35, 19.2], [1.35, 19.75], ...round(1, 19.75, .85, 4)], -.3, .1);
  for (const s of [-1, 1]) { const p = f.at(at(10.4) + s * 1.16, 0, -.1); turned(kit, p.x, p.z, [[.18, 19.75], [.18, 19.95], [.1, 20.05], [.15, 20.25], [0, 21.1]], 4, Math.PI / 4); }
}

export const hotelAvenida: Builder = (kit, it, ground, detail, year) => {
  const ring = it.outline!.map(([x, z]): P => [x - it.at[0], z - it.at[1]]), foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1;
  // under the net of June 2026 the walls are newly ochre; before that, and on the old cards, they are a pale yellow
  const now = year >= 2026, paint = now ? 'ochre' : 'teotonioCream', slab = 'stone';
  const face = (i: number) => faceOf(kit, ring[i], ring[(i + 1) % 4]), a = face(0), s = face(1), b = face(2), n = face(3);
  const walk = (half: number, [from, to]: readonly [number, number], f: Facade, out: number) => { if (detail === 0) balcony(f, (from + to) / 2 - half, (to - from) / 2, SLAB, slab, out, 1.12); else if (detail === 1) { kit.material = slab; f.block(from - half, to - half, SLAB - .16, SLAB, 0, out); } };
  const small = (half: number, u: number, f: Facade) => { if (detail === 0) balcony(f, u - half, 1.3, BELT + .1, slab, .6, 1.02); else if (detail === 1) { kit.material = slab; f.block(u - half - 1.3, u - half + 1.3, BELT - .06, BELT + .1, 0, .6); } };

  // the avenue
  const halves = [.78, .58, .84, .56, .7], doors = FRONT.map((u, i): Hole => ({ u, half: halves[i], y: 0, spring: 2.38, tip: i === 2 ? 3.22 : 3.3, door: true }));
  const upper = (us: readonly number[]) => [row(us, .66, SLAB, 7.4, 8.6), us.map((u, i): Hole => ({ u, half: .6, y: i === 2 ? BELT + .1 : 10.6, spring: 12.2, tip: 13.35 }))];
  wall(a.f, a.half, foot, [doors, ...upper(FRONT)], paint, detail, [-1, 1]);
  walk(a.half, [1.7, 19.6], a.f, .8); small(a.half, FRONT[2], a.f);

  // the lane to the north: the same five axes from the corner, then the plain wall with the door of the yard passage
  const L = n.half * 2, north = NORTH.map((u) => L - u);
  const low = north.map((u, i): Hole => ({ u, half: i % 2 ? .58 : .74, y: 0, spring: 2.38, tip: 3.3, door: true }));
  wall(n.f, n.half, foot, [low, ...upper(north)], paint, detail, [1]);
  if (detail < 2) { kit.material = 'doorMaroon'; n.f.panel(L - 19.5 - n.half, L - 17.9 - n.half, 0, 2.4, .04); }
  walk(n.half, [L - 15.8, L - 1.2], n.f, .8); small(n.half, north[2], n.f);

  // the yard to the south: nothing below, narrower windows above, a balcony before the second and third
  const first = SOUTH.map((u, i): Hole => ({ u, half: .52, y: i === 1 || i === 2 ? SLAB : 5.75, spring: 7.4, tip: 8.6 })), second = SOUTH.map((u, i): Hole => ({ u, half: .52, y: i === 2 ? BELT + .1 : 10.6, spring: 12.2, tip: 13.35 }));
  wall(s.f, s.half, foot, [[], first, second], paint, detail, [-1], .16);
  walk(s.half, [8.9, 17.2], s.f, .7);

  // the wall into the hill, and over it a low front of its own to the upper street
  kit.material = paint; b.f.panel(-b.half, b.half, foot, EAVE, 0);
  navarroRoof(kit, ring, EAVE, detail, { floor: PAVEMENT, wall: paint, out: .6 });
  if (detail === 2) return;
  upperFront(b.f, b.half, detail);
  // the white cove under the tiles
  kit.material = 'white';
  for (const [w, from, to] of [[a, 0, a.half * 2], [n, 4, L], [s, 0, s.half * 2]] as const) ledge(w.f, from - w.half, to - w.half, EAVE, 14.79, .4, detail);

  // the chimney in the front slope; a pedestal with a statue at either end of the eave
  const at = (u: number, d: number) => a.f.at(u - a.half, 0, d), c = at(15.1, -1.1), q = Math.PI / 4 + Math.atan2(a.f.out.x, a.f.out.z);
  kit.material = 'limeOld'; a.f.block(15.1 - .42 - a.half, 15.1 + .42 - a.half, EAVE, 16.6, -1.45, -.85); turned(kit, c.x, c.z, [[.72, 16.6], [.72, 16.72], [0, 16.76]], 4, q);
  for (const u of [.75, a.half * 2 - .75]) {
    const p = at(u, -.75);
    kit.material = 'white'; turned(kit, p.x, p.z, [[.68, 15], [.68, 15.5], [.58, 15.6], [.58, 16.15], [.74, 16.25], [.74, 16.38], [.34, 16.42], [.34, 16.55]], 4, q);
    kit.material = 'stone'; maiden(a.f, u - a.half, 16.5, -.75, 1.45, u < a.half ? 1 : -1, detail);
  }
};
