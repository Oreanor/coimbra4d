import type { LandmarkSolid } from './registry.ts';

// The measurements of a timber hall and what a car meets of it, shared by the palaces and temples
// of East Asia. Plain numbers, no three.js: the plans (read by the tile worker) use it, eastRoofs draws it.

type P2 = [number, number];
/** A half size along the front and across it. */
export type Hall = {
  /** the middle; the turn of its front from +x, counter-clockwise from above */
  x: number; z: number; a?: number;
  /** the top of its base, where the columns stand */
  floor: number;
  /** half the outer rows of columns along and across, and the bays between them */
  hu: number; hv: number; bays: P2;
  /** how far the walls stand behind those columns: front, right, back, left (0: between them) */
  inset: [number, number, number, number];
  /** a way through the middle at the ground's height: half its width; the walls and columns then go down to `foot` */
  pass?: number; foot?: number;
  /** the columns' radius, their tops, the depth of the painted beam over them, where the underside of the eaves meets the wall */
  r: number; head: number; beam: number; plate: number;
  /** the lowest roof: its edge, how far it stands out, and (with a second roof over it) where it ends */
  eaves: number; out: number;
  /** the storey over a lower roof: half sizes, foot (the lower roof's top), plate, eaves, how far they stand out */
  upper?: { hu: number; hv: number; foot: number; plate: number; eaves: number; out: number };
  /** the ridge: the slopes' top, half its length (0: a pyramid); `gable`: hipped below, gabled above, from this part of the climb */
  top: number; ridge: number; gable?: number;
  crest: P2; bow?: number; endSize?: number;
  sag: number; lift: number; reach: number; flare: number; thick: number;
  /** bays with doors in the middle of the front and of the back; the rest have windows */
  doors: P2;
};

/** A point of a turned frame: u along, v out of its front. */
export const turnPoint = (x: number, z: number, a: number, u: number, v: number): P2 => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
/** A box in a turned frame. */
export const turnBox = (x: number, z: number, a: number, u0: number, v0: number, u1: number, v1: number): P2[] =>
  [turnPoint(x, z, a, u0, v0), turnPoint(x, z, a, u1, v0), turnPoint(x, z, a, u1, v1), turnPoint(x, z, a, u0, v1)];

/** Where the outer columns stand, in the hall's own frame; those of the walls' corners last. */
export function hallColumns(h: Hall): P2[] {
  const out: P2[] = [], [nu, nv] = h.bays;
  for (let i = 0; i <= nu; i++) for (const s of [-1, 1]) {
    const u = -h.hu + i * 2 * h.hu / nu;
    if (h.pass === undefined || Math.abs(u) > h.pass + h.r) out.push([u, s * h.hv]);
  }
  for (let i = 1; i < nv; i++) for (const s of [-1, 1]) out.push([s * h.hu, -h.hv + i * 2 * h.hv / nv]);
  return out;
}

/** The hall as solids: columns where one can walk between them, the walls, the roofs overhead. */
export function hallSolids(h: Hall, lift?: number): LandmarkSolid[] {
  const a = h.a ?? 0, out: LandmarkSolid[] = [], box = (u0: number, v0: number, u1: number, v1: number) => turnBox(h.x, h.z, a, u0, v0, u1, v1);
  const add = (ring: P2[], base: number, top: number) => out.push(lift === undefined ? { rings: [ring], base, top } : { rings: [ring], base, top, lift });
  const [f, r, b, l] = h.inset, u0 = -h.hu + l, u1 = h.hu - r, v0 = -h.hv + b, v1 = h.hv - f, beam = h.head + h.beam, foot = h.pass === undefined ? h.floor : h.foot ?? 0;
  for (const [w0, w1] of h.pass === undefined ? [[u0, u1]] : [[u0, -h.pass], [h.pass, u1]]) add(box(w0, v0, w1, v1), foot, beam);
  for (const [u, v] of hallColumns(h)) {
    if (u >= u0 - 0.1 && u <= u1 + 0.1 && v >= v0 - 0.1 && v <= v1 + 0.1) continue;
    add(box(u - h.r, v - h.r, u + h.r, v + h.r), foot, beam);
  }
  const roof = (hu: number, hv: number, y0: number, eaves: number, o: number, top: number, last: boolean) => {
    if (!last) { add(box(-hu - o, -hv - o, hu + o, hv + o), y0, (eaves + top) / 2); return; }
    const g = h.gable === undefined ? 0.5 : 0.3, rise = top - eaves, w = hu + o, d = hv + o;
    add(box(-w, -d, w, d), y0, eaves + rise * 0.15);
    add(box(-(w + (h.ridge - w) * g), -d * 0.62, w + (h.ridge - w) * g, d * 0.62), eaves + rise * 0.15, eaves + rise * 0.5);
    add(box(-Math.max(h.ridge, d * 0.25), -d * 0.25, Math.max(h.ridge, d * 0.25), d * 0.25), eaves + rise * 0.5, top);
  };
  const low = Math.min(beam, h.eaves - h.thick), p = h.upper;
  roof(h.hu, h.hv, low, h.eaves, h.out, p ? p.foot : h.top, !p);
  if (p) { add(box(-p.hu, -p.hv, p.hu, p.hv), (h.eaves + p.foot) / 2, p.eaves - h.thick); roof(p.hu, p.hv, p.eaves - h.thick, p.eaves, p.out, h.top, true); }
  return out;
}

/** A flight of steps, from its head at (0, 0) of a turned frame out along +v: half its width, run, its top and foot, how high a step is drawn. */
export type Stairs = { x: number; z: number; a: number; half: number; run: number; y0: number; y1: number; step?: number };
export function stairSolids(s: Stairs, foot: number, lift?: number): LandmarkSolid[] {
  const n = Math.max(2, Math.round((s.y0 - s.y1) / 0.7));
  return Array.from({ length: n }, (_, i) => ({
    rings: [turnBox(s.x, s.z, s.a, -s.half, i * s.run / n, s.half, (i + 1) * s.run / n)], base: foot, top: s.y0 - (i + 0.5) * (s.y0 - s.y1) / n, ...(lift === undefined ? {} : { lift }),
  }));
}
