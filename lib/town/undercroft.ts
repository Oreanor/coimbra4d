import type { Ground, House, P } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import * as THREE from 'three';

// Streets of 2026 that run under a house: the room is cut out of the finished house and given its walls, ceiling, arches and piers.
// Sizes off Street View of 2022-26 (cameras set by the corners and the laser heights of the houses), about 0.5 to 1 m.
// Dossier: sites/coimbra-timeline/dossiers/streets-under-houses/README.md

type V = THREE.Vector3;
/** The sides 0-1 and 2-3 of the ring are walls, 1-2 and 3-0 the two mouths. `tops`: ceilings along the way, from mouth 3-0 (0) to mouth 1-2 (1). */
export type Undercroft = {
  ring: [P, P, P, P]; tops: [from: number, to: number, y: number][]; wall: string; soffit: string;
  piers?: { at: P; half: number }[];
  /** A stretch of the second mouth's wall that keeps no opening: a rule put one there and the arch cut it in two. From the end of the mouth, metres. */
  blank?: { to: number; low: number; high: number };
  arch?: [first: Arch, last: Arch]; frame?: string;
  /** Arched ribs across the room between the two mouths: where along the way, 0 to 1. */
  ribs?: number[];
  /** A colonnade with a floor of its own over a storey below: the height of that floor. */
  floor?: number;
  /** Side 0-1 is open too, on its piers; side 2-3 is a shop window; a rail closes the second mouth. */
  open?: boolean; glazed?: boolean; rail?: boolean;
  /** A second room under the same house, further along. */
  also?: Undercroft;
};
/** `flat`: the part of the half width that stays level at the crown, the rest a quarter of an ellipse. Without it the arch is one shallow bow with a corner at each springing. */
type Arch = { crown: number; rise: number; flat?: number };
/** The height of an arch's underside across the mouth, t from 0 to 1. */
const archAt = (arch: Arch, t: number) => { const s = Math.abs(t * 2 - 1); if (arch.flat === undefined) return arch.crown - arch.rise * s * s; const w = Math.max(0, s - arch.flat) / (1 - arch.flat); return arch.crown - arch.rise * (1 - Math.sqrt(Math.max(0, 1 - w * w))); };

/** A long house on two parallel faces, crossed at right angles: `a` is the corner the distances run from, `b` the other end of that face. */
function across(a: P, b: P, other: P, from: number, to: number, piers: number[], half = 0.65, middle = true): Pick<Undercroft, 'ring' | 'piers'> {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-e[1], e[0]];
  const deep = (other[0] - a[0]) * n[0] + (other[1] - a[1]) * n[1], at = (u: number, w: number): P => [a[0] + e[0] * u + n[0] * w, a[1] + e[1] * u + n[1] * w];
  const inset = Math.sign(deep) * (half + 0.05);
  return { ring: [at(from, 0), at(from, deep), at(to, deep), at(to, 0)], piers: piers.flatMap((u) => [inset, ...(middle ? [deep / 2] : []), deep - inset].map((w) => ({ at: at(u, w), half }))) };
}

export const UNDERCROFTS: Record<number, Undercroft> = {
  // the two white blocks over the metrobus and Avenida Dom Sesnando Davides
  306475432: { ...across([-505.2, -129.3], [-527.5, -183.5], [-515.6, -188.6], 21, 44.6, [25.6, 32.7, 40.4]), tops: [[0, 1, 26.25]], wall: 'stone', soffit: 'concrete' },
  1903979844: { ...across([-448.6, -162.1], [-461.8, -194.9], [-478.3, -203.6], 12.7, 35.3, [16.5, 24.7, 33]), tops: [[0, 1, 25.62]], wall: 'stone', soffit: 'concrete' },
  // Rua José Pinto Loureiro climbs under the nine storeys through a plastered frame: a shallow arch, and three more behind it on posts (Street View, June 2026, from both ends)
  296193885: { ring: [[694, -580.3], [696.3, -565.7], [702.3, -565.7], [699.8, -580.3]], tops: [[0, 1, 120.85]], wall: 'concrete', soffit: 'concrete', frame: 'limeTan', ribs: [0.25, 0.5, 0.75],
    arch: [{ crown: 120.6, rise: 0.7 }, { crown: 120.8, rise: 0.7 }] },
  // Rua do Loureiro under the west wing: a low boarded room, then a high one behind the eastern arch
  1564685402: { ring: [[-155.1, -81.3], [-142.2, -78.1], [-143.15, -75.4], [-156.6, -78.5]], tops: [[0, 0.62, 74.3], [0.62, 1, 77.15]], wall: 'white', soffit: 'white', blank: { to: 2.2, low: 72.5, high: 76.6 },
    arch: [{ crown: 73.9, rise: 1.3, flat: 0.25 }, { crown: 77, rise: 1.5, flat: 0 }] },
  // Rua Larga under the school at Celas, two bays with a row of posts between them
  308903391: { ...across([940.5, -1270.3], [1034, -1268], [940.1, -1241.1], 24.1, 39.2, [32.2], 0.45), tops: [[0, 1, 92.8]], wall: 'white', soffit: 'concrete' },
  // Rua Quinta da Misericórdia: the way to the car park behind
  2021724171: { ...across([-335.5, -1038.2], [-354.2, -1087.9], [-345.1, -1034.5], 23.2, 30.1, []), tops: [[0, 1, 77.75]], wall: 'white', soffit: 'concrete' },
  // Quinta das Fonsecas: the block goes over its street on two rows of round posts, here square; the last 4 m to the west are the neighbour's
  433807986: { ...across([1050, 1013.1], [1066.4, 1024.5], [1055.4, 1004.9], 0.05, 11.5, [3.7, 8.4], 0.3, false), tops: [[0, 1, 44.5]], wall: 'plaster', soffit: 'plaster' },
  // Rua Mendes dos Remédios, the white block on a colonnade: the first bay and the third with the fourth are open to the view over the river, the hall and the shops close the rest (ticket 1069)
  1147756097: { ...across([-927.9, 1017.7], [-919.3, 1037.3], [-915.6, 1012.2], 0, 3.95, [0.3], 0.25), tops: [[0, 1, 82.6]], wall: 'limeSand', soffit: 'limeAsh', floor: 79.28, open: true, rail: true,
    also: { ...across([-927.9, 1017.7], [-919.3, 1037.3], [-915.6, 1012.2], 7.75, 13.95, [10.75], 0.25), tops: [[0, 1, 82.6]], wall: 'limeSand', soffit: 'limeAsh', floor: 79.28, glazed: true, rail: true } },
  // Rua do Brasil 98: a drive to the garages in the yard; its iron leaves, open on the photograph, are left out
  190608019: { ...across([564.7, 973.5], [553.3, 979.4], [559.7, 992.2], 0.7, 3.45, []), tops: [[0, 1, 42.95]], wall: 'white', soffit: 'white' },
};
/** The east wall of the wing north of its bend, from the arch on. */
const BLANK_LINE: readonly [P, P] = [[-143.1, -76.4], [-134.8, -93.7]];
export const undercroftOf = (h: Pick<House, 'seed' | 'outline'>, year: number) => year === 2026 && h.outline ? UNDERCROFTS[h.seed] : undefined;

const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const area = (r: readonly P[]) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const part = (u: Undercroft, from: number, to: number): P[] => [mix(u.ring[0], u.ring[1], from), mix(u.ring[0], u.ring[1], to), mix(u.ring[3], u.ring[2], to), mix(u.ring[3], u.ring[2], from)];

/** The blank stretch goes on from corner 1 along the house's own wall. */
function blankWall(u: Undercroft) {
  const p = u.ring[1], [a, b] = BLANK_LINE, l = Math.hypot(b[0] - a[0], b[1] - a[1]), e: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q: P = [p[0] + e[0] * u.blank!.to, p[1] + e[1] * u.blank!.to];
  return { p, q, out: [-e[1], e[0]] as P };
}

const roomsOf = (u: Undercroft): Undercroft[] => u.also ? [u, ...roomsOf(u.also)] : [u];
/** The ring with its open side moved out, past the face of the house. */
const reach = (u: Undercroft): Undercroft => {
  if (!u.open) return u;
  const [a, b, c, d] = u.ring, l = Math.hypot(a[0] - d[0], a[1] - d[1]), e = [(a[0] - d[0]) / l * 0.6, (a[1] - d[1]) / l * 0.6];
  return { ...u, ring: [[a[0] + e[0], a[1] + e[1]], [b[0] + e[0], b[1] + e[1]], c, d] };
};

/** From here on every face of the kit loses what lies in the rooms, a little beyond both mouths. */
function cut(kit: MeshKit, u: Undercroft) {
  const raw = kit.tri.bind(kit), wedge = (ring: readonly P[]) => {
    const s = Math.sign(area(ring));
    return ring.map((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l * s, (q[0] - p[0]) / l * s]; return (v: V) => (v.x - p[0]) * n[0] + (v.z - p[1]) * n[1]; });
  }, rooms = roomsOf(u).map(reach).flatMap((u) => u.tops.map(([from, to, top]) => {
    const long = Math.hypot(u.ring[1][0] - u.ring[0][0], u.ring[1][1] - u.ring[0][1]), out = 0.6 / long;
    const ring = part(u, from === 0 ? -out : from, to === 1 ? 1 + out : to);
    return [(v: V) => top - v.y, ...(u.floor === undefined ? [] : [(v: V) => v.y - u.floor!]), ...wedge(ring)];
  }));
  if (u.blank) { const { low, high } = u.blank, { p, q, out } = blankWall(u), o = (r: P, k: number): P => [r[0] + out[0] * k, r[1] + out[1] * k]; rooms.push([(v: V) => high - v.y, (v: V) => v.y - low, ...wedge([o(p, 0.5), o(q, 0.5), o(q, -0.5), o(p, -0.5)])]); }
  kit.tri = (a: V, b: V, c: V, out?: V) => {
    const clip = (poly: V[], room: number): void => {
      if (poly.length < 3) return;
      if (room === rooms.length) { for (let i = 2; i < poly.length; i++) raw(poly[0], poly[i - 1], poly[i], out); return; }
      const planes = rooms[room];
      if (planes.some((far) => poly.every((v) => far(v) <= 1e-6))) return clip(poly, room + 1);
      for (const far of planes) {
        const keep: V[] = [], inside: V[] = [];
        for (let i = 0; i < poly.length; i++) {
          const p = poly[i], q = poly[(i + 1) % poly.length], m = far(p), n = far(q);
          if (m <= 0) keep.push(p); if (m >= 0) inside.push(p);
          if (m * n < 0) { const v = p.clone().lerp(q, m / (m - n)); keep.push(v); inside.push(v); }
        }
        clip(keep, room + 1); poly = inside;
        if (poly.length < 3) return;
      }
    };
    clip([a, b, c], 0);
  };
  return () => { kit.tri = raw; };
}

function rooms(kit: MeshKit, u: Undercroft, detail: Detail, ground: Ground) {
  const v = ([x, z]: P, y: number) => new THREE.Vector3(x, y, z), [a, b, c, d] = u.ring, mid = mix(mix(a, c, 0.5), mix(b, d, 0.5), 0.5);
  const low = u.floor ?? Math.min(...u.ring.map((p) => ground(...p))) - 1, inward = (p: P, q: P) => { const n = new THREE.Vector3(-(q[1] - p[1]), 0, q[0] - p[0]).normalize(), m = mix(p, q, 0.5); return n.x * (mid[0] - m[0]) + n.z * (mid[1] - m[1]) < 0 ? n.negate() : n; };
  const down = new THREE.Vector3(0, -1, 0);
  for (const [i, [from, to, top]] of u.tops.entries()) {
    const [p, q, r, s] = part(u, from, to);
    kit.material = u.wall;
    for (const [m, n] of [...(u.open ? [] : [[p, q]]), ...(u.glazed ? [] : [[r, s]])]) for (const back of [0, 0.02]) { // (and its other side, where the front stands back from the mouth)
      const way = inward(m, n), at = (e: P, y: number) => v(e, y).addScaledVector(way, -back);
      kit.quad(at(m, low), at(n, low), at(n, top), at(m, top), back ? way.negate() : way);
    }
    kit.material = u.soffit; kit.quad(v(p, top), v(q, top), v(r, top), v(s, top), down);
    // where the wall above stands back from the mouth, one looks down on the slab
    kit.quad(v(p, top + 0.02), v(q, top + 0.02), v(r, top + 0.02), v(s, top + 0.02), new THREE.Vector3(0, 1, 0));
    const next = u.tops[i + 1];
    if (next) { kit.material = u.wall; const out = inward(q, r); if (next[2] > top) out.set(q[0] - p[0], 0, q[1] - p[1]).normalize(); else out.set(p[0] - q[0], 0, p[1] - q[1]).normalize(); kit.quad(v(q, Math.min(top, next[2])), v(r, Math.min(top, next[2])), v(r, Math.max(top, next[2])), v(q, Math.max(top, next[2])), out); }
  }
  if (u.floor !== undefined) {
    const floor = u.floor, top = u.tops[0][2], up = new THREE.Vector3(0, 1, 0);
    kit.material = 'limeSand'; kit.quad(v(a, floor), v(b, floor), v(c, floor), v(d, floor), up);
    /** A flat bar along a wall or a mouth, seen from both sides. */
    const bar = (p: P, q: P, y0: number, y1: number, off: number) => {
      const way = inward(p, q), o = way.clone().multiplyScalar(off);
      for (const k of [0, 0.04]) kit.quad(v(p, y0).add(o).addScaledVector(way, k), v(q, y0).add(o).addScaledVector(way, k), v(q, y1).add(o).addScaledVector(way, k), v(p, y1).add(o).addScaledVector(way, k), k ? way : way.clone().negate());
      kit.quad(v(p, y1).add(o), v(q, y1).add(o), v(q, y1).add(o).addScaledVector(way, 0.04), v(p, y1).add(o).addScaledVector(way, 0.04), up);
    };
    if (u.glazed) {
      kit.material = 'glass'; bar(c, d, floor, top, 0);
      kit.material = 'limeAsh'; const n = 6; if (detail < 2) for (let k = 0; k <= n; k++) bar(mix(c, d, Math.max(0, k / n - 0.004)), mix(c, d, Math.min(1, k / n + 0.004)), floor, top, 0.04);
      bar(c, d, floor + 2.2, floor + 2.28, 0.04);
    }
    if (u.rail) { kit.material = 'iron'; for (const y of detail === 2 ? [0.95] : [0.2, 0.45, 0.7, 0.95]) bar(b, c, floor + y, floor + y + 0.04, 0.15); }
  }
  for (const { at, half } of u.piers ?? []) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), e: P = [(b[0] - a[0]) / l * half, (b[1] - a[1]) / l * half], n: P = [-e[1], e[0]], top = u.tops[0][2], foot = u.floor ?? ground(...at) - 0.6;
    const k: P[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [at[0] + e[0] * s + n[0] * t, at[1] + e[1] * s + n[1] * t]);
    kit.material = u.wall; k.forEach((p, i) => { const q = k[(i + 1) % 4]; kit.quad(v(p, foot), v(q, foot), v(q, top), v(p, top), new THREE.Vector3((p[0] + q[0]) / 2 - at[0], 0, (p[1] + q[1]) / 2 - at[1])); });
  }
  if (u.blank) { const { p, q, out } = blankWall(u); kit.material = u.wall; for (const s of [1, -1]) kit.quad(v(p, u.blank.low), v(q, u.blank.low), v(q, u.blank.high), v(p, u.blank.high), new THREE.Vector3(out[0] * s, 0, out[1] * s)); }
  // the wall over each mouth, down to its arch
  for (const [i, arch] of (u.arch ?? []).entries()) {
    const [p, q] = i ? [b, c] : [a, d], top = u.tops[i ? u.tops.length - 1 : 0][2], out = inward(p, q).negate(), thick = 0.45, steps = [12, 8, 4][detail];
    const height = (t: number) => archAt(arch, t);
    const at = (t: number, y: number, back: number) => v(mix(p, q, t), y).addScaledVector(out, -back);
    for (let k = 0; k < steps; k++) {
      const t = k / steps, w = (k + 1) / steps, m = height(t), n = height(w);
      kit.material = u.frame ?? u.wall;
      for (const [back, way] of [[0, 1], [thick, -1]]) kit.quad(at(t, m, back), at(w, n, back), at(w, top, back), at(t, top, back), out.clone().multiplyScalar(way));
      kit.quad(at(t, m, 0), at(w, n, 0), at(w, n, thick), at(t, m, thick), down);
    }
    if (!u.frame || detail === 2) continue;
    kit.material = u.frame; const l = Math.hypot(q[0] - p[0], q[1] - p[1]), wide = 0.75 / l, crest = top + 0.3;
    for (const [s, t, y] of [[-wide, 0, low], [1, 1 + wide, low], [0, 1, top]]) kit.quad(at(s, y, -0.06), at(t, y, -0.06), at(t, crest, -0.06), at(s, crest, -0.06), out);
    kit.quad(at(-wide, crest, -0.06), at(1 + wide, crest, -0.06), at(1 + wide, crest, 0), at(-wide, crest, 0), new THREE.Vector3(0, 1, 0));
  }
  // the ribs: a post at each wall and a beam between them, cut to the same bow a little lower
  if (u.arch && detail < 2) for (const s of u.ribs ?? []) {
    const p = mix(a, b, s), q = mix(d, c, s), l = Math.hypot(q[0] - p[0], q[1] - p[1]), post = 0.22 / l, half = 0.2, top = u.tops.find(([from, to]) => s >= from && s <= to)![2];
    const along = inward(a, d), bow: Arch = { crown: u.arch[0].crown + (u.arch[1].crown - u.arch[0].crown) * s - 0.15, rise: u.arch[0].rise }, steps = detail ? 6 : 12;
    const at = (t: number, y: number, back: number) => v(mix(p, q, t), y).addScaledVector(along, back), side = new THREE.Vector3(q[0] - p[0], 0, q[1] - p[1]).normalize();
    kit.material = u.wall;
    for (const way of [-1, 1]) {
      const out = along.clone().multiplyScalar(way), f = half * way;
      for (const [t, w] of [[0, post], [1 - post, 1]]) kit.quad(at(t, low, f), at(w, low, f), at(w, archAt(bow, w), f), at(t, archAt(bow, t), f), out);
      for (let k = 0; k < steps; k++) kit.quad(at(k / steps, archAt(bow, k / steps), f), at((k + 1) / steps, archAt(bow, (k + 1) / steps), f), at((k + 1) / steps, top, f), at(k / steps, top, f), out);
    }
    for (const [t, out] of [[post, side], [1 - post, side.clone().negate()]] as const) kit.quad(at(t, low, -half), at(t, low, half), at(t, archAt(bow, t), half), at(t, archAt(bow, t), -half), out);
    for (let k = 0; k < steps; k++) kit.quad(at(k / steps, archAt(bow, k / steps), -half), at((k + 1) / steps, archAt(bow, (k + 1) / steps), -half), at((k + 1) / steps, archAt(bow, (k + 1) / steps), half), at(k / steps, archAt(bow, k / steps), half), down);
  }
}

/** Draws the house without the street's room, then the room. */
export function withUndercroft(kit: MeshKit, h: House, year: number, detail: Detail, ground: Ground | undefined, draw: () => void) {
  const u = undercroftOf(h, year);
  if (!u) return draw();
  const back = cut(kit, u);
  try { draw(); } finally { back(); }
  for (const room of roomsOf(u)) rooms(kit, room, detail, ground ?? (() => h.floor));
}

/** The half of a ring on the outer side of the line p-q, away from `inside`. */
function beyond(ring: readonly P[], p: P, q: P, inside: P): P[] {
  const far = ([x, z]: P) => (q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0]), s = -Math.sign(far(inside)), out: P[] = [];
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], m = far(a) * s, n = far(b) * s; if (m >= 0) out.push(a); if (m * n < 0) out.push(mix(a, b, m / (m - n))); });
  return out;
}
/** What stands on the ground beside the street and its piers, and what hangs over it. */
export function undercroftSolids(h: House, u: Undercroft) {
  const all = roomsOf(u), last = all[all.length - 1], ring = h.outline!, mid = (r: Undercroft) => mix(r.ring[0], r.ring[2], 0.5);
  const between = all.slice(1).map((r, i): P[] => [all[i].ring[3], all[i].ring[2], r.ring[1], r.ring[0]]);
  return {
    standing: [...(u.open ? [] : [beyond(ring, u.ring[0], u.ring[1], mid(u))]), ...between, beyond(ring, last.ring[2], last.ring[3], mid(last)), ...all.flatMap((r) => r.piers ?? []).map(({ at: [x, z], half }): P[] => [[x - half, z - half], [x + half, z - half], [x + half, z + half], [x - half, z + half]])].filter((r) => r.length > 2),
    over: ring, floor: u.floor, ceiling: Math.min(...u.tops.map((t) => t[2])),
  };
}

/** The glazed footbridge between two houses of the engineering faculty over Rua Pedro de Alpoim. Its top off the laser, the rest off Street View of June 2026.
 * The road stands about 5 m too high in the model's relief there, so the gallery is 2.1 m high, not 4.2, to leave room to walk under it. */
export const FOOTBRIDGE = { seed: 2066289421, low: 51.9, sill: 52.4, head: 53.5, top: 54 };
export const isFootbridge = (h: Pick<House, 'seed'>, year: number) => year === 2026 && h.seed === FOOTBRIDGE.seed;
export function footbridge(kit: MeshKit, h: House, detail: Detail) {
  const ring = h.outline!, { low, sill, head, top } = FOOTBRIDGE, v = ([x, z]: P, y: number) => new THREE.Vector3(x, y, z), mid = mix(ring[0], ring[2], 0.5);
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = new THREE.Vector3((p[0] + q[0]) / 2 - mid[0], 0, (p[1] + q[1]) / 2 - mid[1]);
    const face = (s: number, t: number, y: number, z: number, out = 0) => { const o = n.clone().normalize().multiplyScalar(out); kit.quad(v(mix(p, q, s), y).add(o), v(mix(p, q, t), y).add(o), v(mix(p, q, t), z).add(o), v(mix(p, q, s), z).add(o), n); };
    kit.material = 'white'; face(0, 1, low, sill); face(0, 1, head, top);
    kit.material = l > 6 ? 'glass' : 'white'; face(0, 1, sill, head);
    if (l > 6 && detail < 2) { kit.material = 'white'; const bays = Math.round(l / 2.2); for (let k = 0; k <= bays; k++) { const w = 0.12 / l, s = Math.min(1 - w, Math.max(w, k / bays)); face(s - w, s + w, sill, head, 0.03); } }
  });
  kit.material = 'concrete'; kit.quad(...ring.slice(0, 4).map((p) => v(p, low)) as [V, V, V, V], new THREE.Vector3(0, -1, 0));
  kit.material = 'gravel'; kit.quad(...ring.slice(0, 4).map((p) => v(p, top)) as [V, V, V, V], new THREE.Vector3(0, 1, 0));
}
