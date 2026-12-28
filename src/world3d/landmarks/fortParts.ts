import { v3, type MeshKit, type V3 } from './meshKit.ts';
import { archCurve, facade, swept, type Detail, type Plan, type Profile } from './parts.ts';
import { stations, towerLift, towerRing, type Curtain, type Gateway, type Ground, type P2, type Station, type Tower, type WallRun } from './fortPlan.ts';

// The fortresses' masonry: curtain walls stepping along with the ground, towers with battlements,
// gateways one can drive through, and the odd stones that keep a long wall from looking like a
// board. Everything is drawn from fortPlan's stations and rings, so it matches the solids.

const UP = v3(0, 1, 0);
const chance = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** The materials of a wall: its face, the darker foot, two odd stones, the battlements, the walk, brick bands, and the dark of an opening. */
export type Masonry = { wall: string; low: string; stones: [string, string]; crest: string; walk: string; band?: string; dark: string };

type Between = { a: Station; b: Station; len: number; out: V3; at: (f: number, y: number, d: number) => V3 };
const between = (a: Station, b: Station): Between => {
  const len = Math.hypot(b.x - a.x, b.z - a.z), out = v3((b.z - a.z) / len, 0, -(b.x - a.x) / len);
  return { a, b, len, out, at: (f, y, d) => v3(a.x + (b.x - a.x) * f + (a.nx + (b.nx - a.nx) * f) * d, y, a.z + (b.z - a.z) * f + (a.nz + (b.nz - a.nz) * f) * d) };
};

/** A row of merlons from p to q (their outer foot), `up` high and `thick` inwards; `lift` at a place along it. */
export function merlonRow(kit: MeshKit, p: P2, q: P2, out: V3, y: (f: number) => number, up: number, w: number, pitch: number, thick: number, lift: ((f: number) => number) | null, round = false, overlap = 0.35) {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(len / pitch)), dx = (q[0] - p[0]) / len, dz = (q[1] - p[1]) / len, wide = Math.min(w, len / n * 0.7);
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n, x = p[0] + (q[0] - p[0]) * f - out.x * thick / 2, z = p[1] + (q[1] - p[1]) * f - out.z * thick / 2, y0 = y(f);
    if (lift) kit.lift = lift(f);
    const ring = (h: number, k = 1) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => v3(x + dx * a * k * wide / 2 + out.x * b * thick / 2, h, z + dz * a * k * wide / 2 + out.z * b * thick / 2));
    if (round) { kit.loft(ring(y0 - overlap), ring(y0 + up * 0.6)); kit.loft(ring(y0 + up * 0.6), ring(y0 + up, 0.45), [false, true]); }
    else kit.loft(ring(y0 - overlap), ring(y0 + up), [false, true]);
  }
}

/** Odd stones on a face: small quads 4 cm proud, always the same ones. `at` gives the face's points: along 0…1, up, out. */
function oddStones(kit: MeshKit, at: (f: number, y: number, d: number) => V3, len: number, y0: number, y1: number, out: V3, density: number, mats: [string, string], seed: number, lift: ((f: number) => number) | null) {
  const n = Math.round(len * (y1 - y0) * density);
  for (let i = 0; i < n; i++) {
    const f = 0.05 + chance(seed + i, 1) * 0.86, y = y0 + chance(seed + i, 2) * (y1 - y0 - 0.9), w = (0.5 + chance(seed + i, 3) * 0.9) / len, h = 0.28 + chance(seed + i, 4) * 0.34;
    if (f + w > 0.98) continue;
    kit.material = mats[chance(seed + i, 5) < 0.55 ? 0 : 1];
    if (lift) kit.lift = lift(f);
    kit.quad(at(f, y, 0.04), at(f + w, y, 0.04), at(f + w, y + h, 0.04), at(f, y + h, 0.04), out);
  }
}

export type CurtainLook = {
  /** how thick the parapet is, its merlons' width and spacing */
  parapet?: number; w?: number; pitch?: number;
  /** odd stones to a square metre of the outer face (the inner gets half) */
  stones?: number;
  /** brick bands at these heights (0…1 of the walk's) */
  bands?: number[];
  /** a slit in every so many metres of the outer face */
  slits?: number;
  /** the length of a piece near by (m): short where the ground bends */
  step?: number;
  /** ends closed: [first, last] */
  ends?: [boolean, boolean];
  /** a ruin: the top goes up and down by so much (m), without battlements */
  ragged?: number;
  /** merlons with rounded heads */
  round?: boolean;
};

export function curtain(kit: MeshKit, c: Curtain, ground: Ground | null, m: Masonry, detail: Detail, look: CurtainLook = {}) {
  const { parapet = 0.7, w = 1.25, pitch = 2.1, stones = 0.06, bands = [], slits = 0, step = 8, ends = [false, false], ragged = 0, round = false } = look;
  const s = stations(c, [step, step * 2, step * 3][detail], ground), foot = c.foot ?? -4, breast = c.mh * 0.45;
  if (ragged) s.forEach((p) => { p.h -= ragged * chance(p.x * 0.31 + 5, p.z * 0.17); });
  for (let i = 0; i + 1 < s.length; i++) {
    const g = between(s[i], s[i + 1]), { a, b, at, out, len } = g, back = out.clone().negate(), seed = Math.round(a.x * 7 + a.z * 13);
    // the corners all stand at one station or the other
    const level = (x: number, z: number) => ((x - a.x) * -out.z + (z - a.z) * out.x) / len < 0.5 ? a.g : b.g;
    const lift = ground ? level : null, high = (f: number) => a.h + (b.h - a.h) * f, lifted = ground ? (f: number) => a.g + (b.g - a.g) * f : null;
    const face = (y0: (h: number) => number, y1: (h: number) => number, d: number, o: V3) => { kit.lift = lift; kit.quad(at(0, y0(a.h), d), at(1, y0(b.h), d), at(1, y1(b.h), d), at(0, y1(a.h), d), o); };
    const flat = (y: (h: number) => number, d0: number, d1: number) => { kit.lift = lift; kit.quad(at(0, y(a.h), d0), at(1, y(b.h), d0), at(1, y(b.h), d1), at(0, y(a.h), d1), UP); };
    const low = (h: number) => h * 0.34, walk = (h: number) => h, crest = (h: number) => h + (detail === 2 ? c.mh * 0.8 : breast);
    kit.material = m.low; face(() => foot, low, 0, out); face(() => foot, low, -c.t, back);
    kit.material = m.wall; face(low, c.mh ? crest : walk, 0, out); face(low, walk, -c.t, back);
    if (c.mh) {
      kit.material = m.walk; flat(walk, -c.t, -parapet);
      // down into the wall: on a slope one looks in under it
      kit.material = m.crest; face((h) => h - 1.5, crest, -parapet, back); flat(crest, -parapet, 0);
      if (detail < 2) {
        const p: P2 = [a.x, a.z], q: P2 = [b.x, b.z];
        merlonRow(kit, p, q, out, (f) => high(f) + breast, c.mh - breast, detail ? w * 1.7 : w, detail ? pitch * 2 : pitch, parapet, lifted, round && detail === 0);
      }
    } else { kit.material = m.crest; flat(walk, -c.t, 0); }
    if (detail < 2) for (const k of bands) { kit.material = m.band ?? m.low; kit.lift = lift; const y = (h: number) => h * k; face(y, (h) => y(h) + 0.32, 0.05, out); face(y, (h) => y(h) + 0.32, -c.t - 0.05, back); }
    if (detail === 0) {
      oddStones(kit, at, len, 0.2, Math.min(a.h, b.h), out, stones, m.stones, seed, lifted);
      oddStones(kit, (f, y, d) => at(1 - f, y, -c.t - d), len, 0.2, Math.min(a.h, b.h), back, stones / 2, m.stones, seed + 77, lifted ? (f) => lifted(1 - f) : null);
      if (slits) {
        const n = Math.round(len / slits);
        kit.material = m.dark;
        for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, e = 0.11 / len, y = high(f) * 0.62; if (lifted) kit.lift = lifted(f); kit.quad(at(f - e, y, 0.05), at(f + e, y, 0.05), at(f + e, y + 1.1, 0.05), at(f - e, y + 1.1, 0.05), out); }
      }
    }
    for (const [k, p, f, o] of [[0, a, 0, v3(a.x - b.x, 0, a.z - b.z)], [1, b, 1, v3(b.x - a.x, 0, b.z - a.z)]] as [number, Station, number, V3][]) {
      if (i !== (k ? s.length - 2 : 0) || !ends[k]) continue;
      kit.lift = ground ? p.g : null; kit.material = m.wall;
      kit.quad(at(f, foot, 0), at(f, foot, -c.t), at(f, p.h, -c.t), at(f, p.h, 0), o);
      if (c.mh) kit.quad(at(f, p.h, 0), at(f, p.h, -parapet), at(f, crest(p.h), -parapet), at(f, crest(p.h), 0), o);
    }
  }
  kit.lift = null;
}

export type TowerLook = {
  parapet?: number; w?: number; pitch?: number; stones?: number;
  bands?: number[];
  /** slits round it: heights, and how many to each */
  slits?: { y: number[]; count: number; w?: number; h?: number; from?: number };
  /** a pointed roof's material, and its eaves' */
  roof?: string; eaves?: string;
  round?: boolean;
};

/** A tower on its ring: a spreading foot, the shaft, its battlements, the drum on the platform and the roof. */
export function tower(kit: MeshKit, t: Tower, ground: Ground | null, m: Masonry, detail: Detail, look: TowerLook = {}) {
  const { parapet = 0.7, w = 1.25, pitch = 2.1, stones = 0.06, bands = [], slits, roof, eaves, round = false } = look;
  kit.lift = ground || t.lift !== undefined ? towerLift(t, ground) : null;
  const foot = t.foot ?? -6, full = towerRing(t) as Plan, ring = detail === 2 && full.length > 14 ? full.filter((_, i) => i % 2 === 0) : full, batter = t.batter ?? 0;
  const shaft = (plan: Plan, y0: number, h: number, spread: number, low: boolean) => {
    const breast = t.mh * 0.45, crest = h + (detail === 2 ? t.mh * 0.8 : breast), bend = y0 + (h - y0) * 0.42;
    if (low) { kit.material = m.low; swept(kit, plan, [[spread, foot], [spread, 0], [spread * 0.35, bend * 0.6]], false); kit.material = m.wall; swept(kit, plan, [[spread * 0.35, bend * 0.6], [0, bend], [0, t.mh ? crest : h]], false); }
    else { kit.material = m.wall; swept(kit, plan, [[0, y0], [0, t.mh ? crest : h]], false); }
    if (t.mh) {
      kit.material = m.crest; swept(kit, plan, [[0, crest], [-parapet, crest], [-parapet, h]], false);
      kit.material = m.walk; swept(kit, plan, [[-parapet, h]] as Profile);
      kit.material = m.crest;
      if (detail < 2) edges(plan, (p, q, out) => merlonRow(kit, p, q, out, () => crest, t.mh - breast, detail ? w * 1.5 : w, detail ? pitch * 1.7 : pitch, parapet, null, round && detail === 0));
    } else { kit.material = m.walk; swept(kit, plan, [[0, h]] as Profile); }
  };
  shaft(ring, 0, t.h, batter, true);
  let top = t.h, plan = ring;
  if (t.drum) {
    plan = ring.map(([x, z]): [number, number] => { const l = Math.hypot(x - t.x, z - t.z); return [t.x + (x - t.x) / l * t.drum!.r, t.z + (z - t.z) / l * t.drum!.r]; });
    shaft(plan, t.h, t.drum.h, 0, false); top = t.drum.h;
  }
  if (t.cone) {
    const y0 = top + t.mh * 0.7, reach = Math.max(...plan.map(([x, z]) => Math.hypot(x - t.x, z - t.z))) * Math.cos(Math.PI / plan.length);
    kit.material = m.wall; swept(kit, plan, [[-parapet * 0.5, top], [-parapet * 0.5, y0]], false);
    kit.material = eaves ?? m.crest; swept(kit, plan, [[-parapet, y0], [t.cone.over, y0], [t.cone.over, y0 + 0.3]], false);
    kit.material = roof ?? m.crest;
    // a little steeper towards its point
    swept(kit, plan, [[t.cone.over, y0 + 0.3], [-reach * 0.42, y0 + t.cone.up * 0.36], [-reach + 0.12, y0 + t.cone.up]]);
  }
  if (detail < 2) for (const y of bands) { kit.material = m.band ?? m.low; swept(kit, ring, [[0, y], [0.06, y], [0.06, y + 0.34], [0, y + 0.34]], false); }
  if (detail === 0 && stones) edges(ring, (p, q, out, i) => oddStones(kit, (f, y, d) => v3(p[0] + (q[0] - p[0]) * f + out.x * d, y, p[1] + (q[1] - p[1]) * f + out.z * d), Math.hypot(q[0] - p[0], q[1] - p[1]), Math.max(t.h * 0.42, 0.3), t.h, out, stones, m.stones, i * 31 + Math.round(t.x * 3 + t.z), null));
  if (slits && detail < 2) for (const [j, y] of slits.y.entries()) for (let k = 0; k < slits.count; k++) {
    // in the middle of a side
    const n = ring.length, i = (Math.round((k + (j % 2) * 0.5) / slits.count * n) + (slits.from ?? 0)) % n, p = ring[i], q = ring[(i + 1) % n];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]), s = ringTurn(ring), out: P2 = [s * (q[1] - p[1]) / len, -s * (q[0] - p[0]) / len];
    const f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, out[0], out[1]), half = slits.w ?? 0.14, h = slits.h ?? 1.2;
    kit.material = m.low; if (detail === 0) f.panel(-half - 0.22, half + 0.22, y - 0.2, y + h + 0.25, 0.04);
    kit.material = m.dark; f.panel(-half, half, y, y + h, 0.09);
  }
  kit.lift = null;
}

const ringTurn = (ring: Plan) => { let s = 0; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; s += a[0] * b[1] - b[0] * a[1]; }); return Math.sign(s); };
/** Each side of a ring with its way out. */
export function edges(ring: Plan, draw: (p: P2, q: P2, out: V3, i: number) => void) {
  const s = ringTurn(ring);
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > 0.05) draw(p, q, v3(s * (q[1] - p[1]) / l, 0, -s * (q[0] - p[0]) / l), i); });
}

/** A gate block set into a wall: an arched way through it (or shut wooden leaves), a dressed arch, battlements on top. */
export function gateway(kit: MeshKit, g: Gateway, ground: Ground | null, m: Masonry, detail: Detail, look: { trim: string; door?: string; parapet?: number; pitch?: number; w?: number; round?: boolean }) {
  const { trim, door, parapet = 0.7, pitch = 2.1, w = 1.25 } = look, foot = g.foot ?? -5, breast = g.mh * 0.45, crest = g.h + (detail === 2 ? g.mh * 0.8 : g.mh ? breast : 0);
  kit.lift = g.lift ?? (ground ? ground(g.x - g.nx * g.t / 2, g.z - g.nz * g.t / 2) : null);
  const front = facade(kit, g.x, g.z, g.nx, g.nz), back = facade(kit, g.x - g.nx * g.t, g.z - g.nz * g.t, -g.nx, -g.nz), n = [10, 6, 3][detail];
  const way = { u: 0, half: g.half, y0: foot, spring: g.spring, rise: g.rise };
  kit.material = m.wall;
  front.wall(-g.w, g.w, foot, crest, [way], n, g.shut ? { depth: 0.6, reveal: trim, back: door ?? m.dark } : {});
  back.wall(-g.w, g.w, foot, g.h, [way], n, g.shut ? { depth: 0.6, reveal: trim, back: door ?? m.dark } : {});
  if (!g.shut) {
    const curve = archCurve(g.half, g.rise, n).map(([u, y]): [number, number] => [u, g.spring + y]);
    kit.material = m.low;
    for (const s of [-1, 1]) kit.quad(front.at(s * g.half, foot, 0), front.at(s * g.half, g.spring, 0), front.at(s * g.half, g.spring, -g.t), front.at(s * g.half, foot, -g.t), v3(-s * g.nz, 0, s * g.nx));
    for (let i = 0; i + 1 < curve.length; i++) {
      const [a, b] = [curve[i], curve[i + 1]];
      kit.quad(front.at(a[0], a[1], 0), front.at(b[0], b[1], 0), front.at(b[0], b[1], -g.t), front.at(a[0], a[1], -g.t), front.at(0, g.spring - 1, 0).sub(front.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0)));
    }
  }
  kit.material = m.wall;
  for (const s of [-1, 1]) {
    const o = v3(s * g.nz, 0, -s * g.nx);
    kit.quad(front.at(s * g.w, foot, 0), front.at(s * g.w, foot, -g.t), front.at(s * g.w, g.h, -g.t), front.at(s * g.w, g.h, 0), o);
    if (g.mh) kit.quad(front.at(s * g.w, g.h, 0), front.at(s * g.w, g.h, -parapet), front.at(s * g.w, crest, -parapet), front.at(s * g.w, crest, 0), o);
  }
  const flat = (y: number, d0: number, d1: number) => kit.quad(front.at(-g.w, y, d0), front.at(g.w, y, d0), front.at(g.w, y, d1), front.at(-g.w, y, d1), UP);
  kit.material = m.walk; flat(g.h, -g.t, g.mh ? -parapet : 0);
  if (g.mh) {
    kit.material = m.crest; flat(crest, -parapet, 0);
    kit.quad(front.at(-g.w, g.h, -parapet), front.at(g.w, g.h, -parapet), front.at(g.w, crest, -parapet), front.at(-g.w, crest, -parapet), front.out.clone().negate());
    const p = front.at(-g.w, 0, 0), q = front.at(g.w, 0, 0);
    if (detail < 2) merlonRow(kit, [p.x, p.z], [q.x, q.z], front.out, () => crest, g.mh - breast, detail ? w * 1.7 : w, detail ? pitch * 2 : pitch, parapet, null, look.round && detail === 0);
  }
  if (detail < 2) { kit.material = trim; for (const f of [front, back]) f.surround({ ...way, y0: 0 }, 0.45, 0.1, n); }
  kit.lift = null;
}

/** A long wall with its towers, gates and breaches. */
export function drawRun(kit: MeshKit, run: WallRun, ground: Ground | null, m: Masonry, detail: Detail, look: CurtainLook & { trim: string; tower?: TowerLook; ends?: [boolean, boolean] }) {
  const { trim, tower: towerLook, ...wall } = look, common = { parapet: wall.parapet, w: wall.w, pitch: wall.pitch, round: wall.round };
  for (const c of run.curtains) curtain(kit, c, ground, m, detail, { ...wall, ends: [true, true] });
  for (const c of run.stubs) curtain(kit, c, ground, m, detail, { ...wall, step: 2.4, slits: 0, bands: [], ragged: 1.3, ends: [true, true] });
  for (const t of run.towers) tower(kit, t, ground, m, detail, { ...common, stones: wall.stones, ...towerLook });
  for (const g of run.gates) gateway(kit, g, ground, m, detail, { ...common, trim });
}
