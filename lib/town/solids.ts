import type { LngLat } from '../../src/world3d/mercator.ts';
import { FORUM } from '../coimbra.ts';
import { EYE, metresFrom } from '../FreeEye.ts';
import { spansOf } from './aqueduct.ts';
import type { Gate, House, Monument, Town, Wall } from './city.ts';
import { pathOf } from './walls.ts';

// The houses, the buildings of their own and the walls, as volumes the eye cannot enter.

type P = readonly [number, number];
/** one stretch of a wall: its top is known, or so high over the ground */
type Stretch = { a: P; b: P; half: number; clearance: number; top: number | null; tall: number; /** one walks through these */ gates: readonly Gate[]; /** arches on piers: only the channel on them is in the way */ arches: boolean; /** its openings, where they are known: then its piers and its closed lengths are in the way down to the ground */ spans: Span[] | null };
/** an opening of an aqueduct: its middle, the way of the wall there, half its width, how far under the top its crown is, how far it slants for each metre across the wall */
type Span = { at: P; along: P; half: number; crown: number; slant: number };
type Building = { ring: P[]; low: number; high: number; stair?: boolean; surface?: (x: number, z: number) => number; /** up to here it surely hides what is behind it: a tower or a gable may stand higher */ full: number; house?: House };
type Solid = Building | Stretch;

const RAD = Math.PI / 180;
/** how wide the eye is, m */
export const BODY = 0.7;

const inside = (x: number, z: number, ring: readonly P[]) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / ((zj - zi) || 1e-12) + xi) hit = !hit;
  }
  return hit;
};
const fromLine = (x: number, z: number, [x0, z0]: P, [x1, z1]: P) => {
  const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - (x0 + dx * t), z - (z0 + dz * t));
};
const awayFrom = (x: number, z: number, ring: readonly P[]) => {
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) best = Math.min(best, fromLine(x, z, ring[j], ring[i]));
  return best;
};
/** The ground a house stands on. */
export const houseRing = (h: House): P[] => {
  if (h.outline) return h.outline.slice() as P[];
  const a = h.turn * RAD, ox = Math.sin(a), oz = -Math.cos(a);
  const at = (u: number, v: number): P => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v];
  return [at(-h.w / 2, 0), at(h.w / 2, 0), at(h.w / 2, h.d), at(-h.w / 2, h.d)];
};
/** What is in the way: not a low thing, nor a garden or a court one walks about in (look.open), nor a gate that has a way leading up to it (look.way). */
const bars = (m: Monument) => m.size[2] >= 2.2 && !m.look?.way && !(m.look?.open && m.look.pad === false);
const monumentRing = (m: Monument): P[] => {
  if (m.outline) return m.outline.slice() as P[];
  const a = m.turn * RAD, ox = Math.sin(a), oz = -Math.cos(a);
  const world = (x: number, z: number): P => [m.at[0] + oz * x + ox * z, m.at[1] - ox * x + oz * z];
  const [w, d] = m.size;
  return [world(-w / 2, 0), world(w / 2, 0), world(w / 2, -d), world(-w / 2, -d)];
};
const lineOf = (wall: Wall): readonly P[] => {
  const { line } = wall, end = line.at(-1)!;
  return wall.closed && (line[0][0] !== end[0] || line[0][1] !== end[1]) ? [...line, line[0]] : line;
};
const wallAway = (x: number, z: number, wall: Wall) => {
  const line = lineOf(wall);
  let best = Infinity;
  for (let i = 1; i < line.length; i++) best = Math.min(best, fromLine(x, z, line[i - 1], line[i]));
  return best;
};

/** a side of the squares the volumes are kept in, m: a look at a place goes through those of its own square alone, not through the whole town */
const SQUARE = 24;
const squareOf = (i: number, j: number) => (i + 32768) * 65536 + j + 32768;

/** The volumes of one year. */
export class Solids {
  private readonly squares = new Map<number, Solid[]>();
  private readonly terraces: { ring: P[]; height: number }[] = [];

  constructor(town: Pick<Town, 'houses' | 'monuments' | 'walls'>) {
    for (const h of town.houses) {
      if (h.podium != null) {
        this.add({ ring: houseRing(h), low: h.foot - 1, high: h.podium + .35, full: h.podium, house: h });
        for (const t of h.towers ?? []) {
          this.add({ ring: t.ring, low: h.podium - .1, high: t.top + .35, full: t.eaves ?? t.top, house: h });
        }
        continue;
      }
      if (h.lidar?.parts) {
        for (const { ring, ridge, eaves } of h.lidar.parts)
          this.add({ ring, low: h.foot - 1, high: ridge + 1.5, full: eaves, house: h });
        continue;
      }
      const high = h.lidar ? h.lidar.ridge + 1.5 : h.floor + h.floors * 4.2 + 6;
      this.add({ ring: houseRing(h), low: h.foot - 1, high, full: h.lidar?.eaves ?? h.floor + h.floors * 3.3 + 1.5, house: h });
      if (h.courts?.deck != null) for (const ring of h.courts.rings) {
        this.add({ ring, low: h.foot - 1, high: h.courts.deck, full: h.courts.deck });
      }
    }
    for (const m of town.monuments) {
      // madeGround draws an earth lid 2 cm above its datum, not a roof.
      if (m.kind === 'madeGround') this.terraces.push({ ring: monumentRing(m), height: m.floor + 0.02 });
      else if (bars(m)) this.add({ ring: monumentRing(m), low: m.floor - 2, high: m.floor + m.size[2] + 1, full: m.floor + m.size[2] * 0.6, stair: m.kind === 'wallStair', surface: walkableTop(m) });
    }
    for (const w of town.walls) {
      const line = lineOf(w), top = w.level == null ? null : (typeof w.level === 'number' ? w.level : Math.max(...w.level)) + 0.4;
      const arches = w.kind === 'aqueduct', path = arches ? pathOf(w.line) : null, spans = path && (spansOf(w, path)?.map((o): Span => { const m = path.spot((o.a + o.b) / 2); return { at: [m.x, m.z], along: [m.tx, m.tz], half: (o.b - o.a) / 2, crown: o.crown + 0.4, slant: o.slant ?? 0 }; }) ?? null);
      const clearance = w.kind === 'castle' ? 0.35 : BODY;
      for (let i = 1; i < line.length; i++) this.add({ a: line[i - 1], b: line[i], half: w.thick / 2, clearance, top, tall: w.height + 0.4, gates: w.gates, arches, spans });
    }
  }
  private add(solid: Solid) {
    const points = 'ring' in solid ? solid.ring : [solid.a, solid.b], wide = BODY + ('ring' in solid ? 0 : solid.half);
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of points) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const to = (v: number) => Math.floor(v / SQUARE);
    for (let i = to(x0 - wide); i <= to(x1 + wide); i++) for (let j = to(z0 - wide); j <= to(z1 + wide); j++) {
      const key = squareOf(i, j), there = this.squares.get(key);
      if (there) there.push(solid); else this.squares.set(key, [solid]);
    }
  }
  private at(x: number, z: number) { return this.squares.get(squareOf(Math.floor(x / SQUARE), Math.floor(z / SQUARE))) ?? []; }

  /** Raised earth is solid down to the terrain, even when arriving from below. */
  raisedFloor(x: number, z: number, land: number | null) {
    for (const t of this.terraces) {
      if ((land == null || land < t.height) && inside(x, z, t.ring)) land = t.height;
    }
    return land;
  }

  /** A vertical wheel gesture can start and end in air on opposite sides
   * of an arch. Check its full height interval, including slanted openings. */
  verticalStop(at: LngLat, from: number, to: number, ground: (at: LngLat) => number | null) {
    const [x, z] = townAt(at), solids = this.at(x, z);
    let stop = to;
    for (const s of solids) {
      if ('ring' in s || (!s.arches && !s.gates.length) || !touches(x, z, s, solids)) continue;
      const top = topOf(s, at, ground), bottom = passageCeiling(x, z, s, at, top, ground);
      if (!Number.isFinite(bottom) || bottom >= top) continue;
      if (to < from && from >= top && stop < top + EYE) stop = Math.min(from, top + EYE);
      if (to > from && from < bottom && stop > bottom - 0.3) stop = Math.max(from, bottom - 0.3);
    }
    return stop;
  }

  /** Whether a body at this place and height is inside a house, a building or a wall. */
  blocked(at: LngLat, altitude: number, ground: (at: LngLat) => number | null) {
    const [x, z] = townAt(at), solids = this.at(x, z);
    for (const s of solids) {
      if ('ring' in s) { if (altitude > s.low && altitude < s.high && covers(x, z, s, s.stair ? 0 : BODY) && altitude < (s.surface?.(x, z) ?? s.high)) return true; }
      else if (touches(x, z, s, solids)) {
        const top = topOf(s, at, ground);
        if (altitude < top && altitude >= passageCeiling(x, z, s, at, top, ground)) return true;
      }
    }
    return false;
  }
  /** What a look meets at a place `x`, `z` metres from the forum and so high: a house, or anything else (null); undefined where there is only air. Its roof is taken lower than for one who flies over it. */
  met(x: number, z: number, altitude: number): House | null | undefined {
    for (const s of this.at(x, z)) if ('ring' in s && altitude > s.low && altitude < (s.house ? s.full : s.high) && covers(x, z, s)) return s.house ?? null;
    return undefined;
  }
  /** Whether a house or a building stands between the eye and a point, both [east, south, height]; not the one the point is on, nor what stands close by it. */
  hides(eye: readonly [number, number, number], to: readonly [number, number, number]) {
    const [dx, dz, dy] = [to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]], far = Math.hypot(dx, dz), own = this.at(to[0], to[1]).filter((s) => 'ring' in s && covers(to[0], to[1], s));
    for (let d = 2; d < far - 12; d += Math.max(1.5, d * 0.008)) {
      const t = d / far, x = eye[0] + dx * t, z = eye[1] + dz * t, y = eye[2] + dy * t;
      for (const s of this.at(x, z)) if ('ring' in s && y < s.full && y > s.low && !own.includes(s) && covers(x, z, s)) return true;
    }
    return false;
  }
  /** The highest roof or wall over this place, or none: what one can stand under is none. */
  top(at: LngLat, ground: (at: LngLat) => number | null) {
    const [x, z] = townAt(at), solids = this.at(x, z);
    let top: number | null = null;
    for (const s of solids) {
      if ('ring' in s) {
        if (covers(x, z, s, s.stair ? 0 : BODY)) top = Math.max(top ?? -Infinity, s.surface?.(x, z) ?? s.high);
      } else if (touches(x, z, s, solids) && !(s.arches && under(x, z, s) < Infinity) && !gateAt(x, z, s)) {
        top = Math.max(top ?? -Infinity, topOf(s, at, ground));
      }
    }
    return top;
  }
}
/** Inverse of frameOf. Use the close-up surfaces in medievalCastle even
 * while a simpler mesh is on screen, so changing detail never moves the eye. */
function walkableTop(m: Monument & { floor: number }) {
  if (m.kind !== 'wallStair' && m.kind !== 'castleKeep') return;
  const [w, d, h] = m.size, a = m.turn * RAD, ox = Math.sin(a), oz = -Math.cos(a);
  const steps = Math.round(h / 0.25), walk = h - 2.35;
  return (x: number, z: number) => {
    const dx = x - m.at[0], dz = z - m.at[1], u = oz * dx - ox * dz;
    if (m.kind === 'wallStair') {
      const step = Math.max(1, Math.min(steps, 1 + Math.floor((u / w + 0.5) * steps)));
      return m.floor + h * step / steps;
    }
    const r = Math.max(Math.abs(u), Math.abs(ox * dx + oz * dz + d / 2));
    if (r >= w / 2 - 0.5 - BODY) return m.floor + h;
    if (r >= 5.3) return m.floor + walk;
    if (r >= 4.1) return m.floor + walk - 0.45;
    if (r >= 2.9 - BODY) return m.floor + walk - 0.9;
    return m.floor + 12.6;
  };
}
function covers(x: number, z: number, { ring, house }: Building, radius = 0) {
  if (!inside(x, z, ring)) return radius > 0 && awayFrom(x, z, ring) < radius;
  const court = house?.courts?.rings.find(r => inside(x, z, r));
  return !court || (radius > 0 && awayFrom(x, z, court) < radius);
}
const touches = (x: number, z: number, { a, b, half, clearance }: Stretch, solids: Solid[]) => {
  const gap = fromLine(x, z, a, b) - half;
  if (gap >= clearance) return false;
  // The castle stairs are only 0.60–0.75 m wide. Keep the near plane
  // clear of the wall without pushing the eye up onto its parapet.
  return gap < 0.3 || !solids.some(s => 'ring' in s && s.stair && inside(x, z, s.ring));
};
/** how deep an aqueduct's channel is with the crown of the arch under it, m */
const CHANNEL = 2.5;
/** How far under an aqueduct's top there is air at this place, m: under the round of the arch one stands in; none in a pier. */
const under = (x: number, z: number, { spans }: Stretch) => {
  if (!spans) return CHANNEL;
  for (const { at, along, half, crown, slant } of spans) {
    const dx = x - at[0], dz = z - at[1], u = Math.abs(dx * along[0] + dz * along[1] - slant * (dz * along[0] - dx * along[1]));
    if (u < half - BODY / 2 && Math.hypot(dx, dz) < half + 4) return crown + half - Math.sqrt(half * half - u * u);
  }
  return Infinity;
};
const gateAt = (x: number, z: number, { gates }: Stretch) => gates.find(({ at, width }) => Math.hypot(x - at[0], z - at[1]) < width / 2);
function passageCeiling(x: number, z: number, s: Stretch, at: LngLat, top: number, ground: (at: LngLat) => number | null) {
  const gate = gateAt(x, z, s);
  if (gate?.arch === 'open') return Infinity;
  return Math.max(s.arches ? top - under(x, z, s) : -Infinity, gate ? (ground(at) ?? 0) + gate.height : -Infinity);
}
const topOf = (s: Stretch, at: LngLat, ground: (at: LngLat) => number | null) => s.top ?? (ground(at) ?? 0) + s.tall;
const townAt = (at: LngLat): P => { const [east, north] = metresFrom(at, FORUM); return [east, -north]; };

/** How far the nearest house, building or wall is, across every year: below 0 if the place is inside one. */
export function clearanceOf(towns: readonly Town[], at: LngLat) {
  const [x, z] = townAt(at);
  let best = Infinity;
  for (const town of towns) {
    for (const h of town.houses) {
      const ring = houseRing(h), court = h.courts?.rings.find(r => inside(x, z, r));
      if ((!court || h.courts?.deck != null) && inside(x, z, ring)) return -1;
      best = Math.min(best, awayFrom(x, z, court ?? ring));
    }
    for (const m of town.monuments) { if (!bars(m)) continue; const ring = monumentRing(m); if (inside(x, z, ring)) return -1; best = Math.min(best, awayFrom(x, z, ring)); }
    for (const w of town.walls) best = Math.min(best, wallAway(x, z, w) - w.thick / 2);
  }
  return best;
}
