import { v3, type MeshKit } from './meshKit.ts';
import { swept, type Detail, type Facade, type Plan } from './parts.ts';
import { edge } from './palaceParts.ts';

// For palaces with kilometres of front (the Louvre, Schönbrunn, Windsor): walls on any four corners
// with ways cut through, rows of windows and piers that cost a few triangles a bay, roofs that run
// on from one wing to the next. palaceParts has the richer pieces for what stands in the middle.

type P = [number, number];
export type Quad = readonly [P, P, P, P];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** The four corners of a box in the order of a Quad: from −x,−z along −z, then +x, +z, −x. */
export const quadOf = (x0: number, z0: number, x1: number, z1: number): Quad => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const middleOf = (q: Quad): P => [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4];
/** Its four faces: 0 along −z, 1 to +x, 2 along +z, 3 to −x; each with half its length. */
export const facesOf = (kit: MeshKit, q: Quad) => [0, 1, 2, 3].map((i) => edge(kit, q[i], q[(i + 1) % 4], middleOf(q)));

/** A row of windows: sill and head, half a width, the arch over it; `cross`: glazing bars; `far`: keeps its frame at the middle detail;
 * `leaves`: an old window without glass, its wooden shutters of this matter. */
export type Row = { y: number; t: number; half: number; rise?: number; cross?: boolean; far?: boolean; bare?: boolean; leaves?: string };
/** How a front is dressed: the bay, its rows of windows, the piers between bays [foot, head, half width, depth], the mouldings [foot, head, depth]. */
export type Dress = { step: number; rows: readonly Row[]; piers?: readonly (readonly [number, number, number, number])[]; bands?: readonly (readonly [number, number, number])[]; ends?: boolean };

/** One window at u. */
export function pane(f: Facade, u: number, r: Row, detail: Detail, frame = 'trim') {
  const { kit, panel, fill } = f, rise = r.rise ?? 0;
  if (detail === 0 && !r.bare || detail === 1 && r.far) {
    kit.material = frame;
    if (rise) fill({ u, half: r.half + 0.24, y0: r.y - 0.2, spring: r.t, rise: rise + 0.24 }, 0.05, detail === 0 ? 5 : 3);
    else panel(u - r.half - 0.24, u + r.half + 0.24, r.y - 0.2, r.t + 0.26, 0.05);
  }
  kit.material = r.leaves ? 'dark' : 'glass';
  if (rise && (detail === 0 || detail === 1 && r.far)) fill({ u, half: r.half, y0: r.y, spring: r.t, rise }, 0.1, detail === 0 ? 5 : 3);
  else panel(u - r.half, u + r.half, r.y, r.t + rise * 0.7, 0.1);
  if (detail === 0 && r.leaves) {
    // one leaf shut, or both of them, or the lower halves only: by the window's place
    const way = Math.abs(Math.round(u * 7 + r.y * 13)) % 4, top = way === 2 ? r.y + (r.t - r.y) * 0.55 : r.t;
    kit.material = r.leaves;
    if (way !== 1) panel(u - r.half, u - 0.03, r.y, top, 0.13);
    if (way > 1) panel(u + 0.03, u + r.half, r.y, top, 0.13);
    return;
  }
  if (detail > 0 || !r.cross) return;
  kit.material = frame;
  panel(u - 0.05, u + 0.05, r.y, r.t + rise * 0.9, 0.14);
  panel(u - r.half, u + r.half, r.y + (r.t - r.y) * 0.66, r.y + (r.t - r.y) * 0.66 + 0.1, 0.14);
}
/** A flat pier on a wall: its face and two sides. */
export function strip3(f: Facade, u: number, w: number, y0: number, y1: number, d: number, detail: Detail) {
  if (detail === 2) return;
  f.panel(u - w, u + w, y0, y1, d);
  if (detail === 1) return;
  for (const s of [-1, 1]) f.kit.quad(f.at(u + s * w, y0, 0), f.at(u + s * w, y0, d), f.at(u + s * w, y1, d), f.at(u + s * w, y1, 0), v3(f.out.z * s, 0, -f.out.x * s));
}
/** A moulding along a face: front, top and underside, and its ends near by. */
export function ledge(f: Facade, u0: number, u1: number, y0: number, y1: number, d: number, detail: Detail, ends = true) {
  const { kit, at, panel } = f;
  panel(u0, u1, y0, y1, d);
  kit.quad(at(u0, y1, 0), at(u1, y1, 0), at(u1, y1, d), at(u0, y1, d), UP);
  if (detail === 2 || detail === 1 && d < 0.7) return;
  kit.quad(at(u0, y0, 0), at(u1, y0, 0), at(u1, y0, d), at(u0, y0, d), DOWN);
  if (ends && detail === 0) for (const [u, s] of [[u0, -1], [u1, 1]]) kit.quad(at(u, y0, 0), at(u, y0, d), at(u, y1, d), at(u, y1, 0), v3(f.out.z * s, 0, -f.out.x * s));
}

/** A front dressed bay by bay from u0 to u1; `leave`: stretches of the lowest row left out (a way through) — [from, to, up to which row]. */
export function dress(f: Facade, u0: number, u1: number, d: Dress, detail: Detail, leave: readonly (readonly [number, number])[] = [], trim = 'trim', hidden?: (u: number, y: number) => boolean) {
  const n = Math.max(1, Math.round((u1 - u0) / d.step)), w = (u1 - u0) / n, { kit, panel } = f;
  const gone = (u: number, by: number) => leave.some(([a, b]) => u > a - by - 0.55 && u < b + by + 0.55);
  for (const [k, r] of d.rows.entries()) {
    if (detail === 1 && k > 1 && r.bare) continue;
    if (detail === 2) {
      // far off: three bays to a pane, the top row left out
      if (k > 1 || r.bare) break;
      kit.material = r.leaves ? 'dark' : 'glass';
      for (let i = 0; i < n; i += 3) {
        const a = u0 + (i + 0.5) * w - r.half, b = Math.min(u1 - 0.5, u0 + (Math.min(n, i + 3) - 0.5) * w + r.half);
        if (!(k === 0 && leave.length) && !hidden?.((a + b) / 2, r.y)) panel(a, b, r.y + 0.6, r.t + (r.rise ?? 0) * 0.4, 0.08);
      }
      continue;
    }
    for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * w; if (!(k === 0 && gone(u, r.half)) && !hidden?.(u, r.y)) pane(f, u, r, detail, trim); }
  }
  kit.material = trim;
  if (detail < 2) for (const [y0, y1, half, out] of d.piers ?? []) if (detail === 0 || y0 > 4) for (let i = d.ends ? 0 : 1; i <= n - (d.ends ? 0 : 1); i++) {
    const u = Math.min(u1 - half, Math.max(u0 + half, u0 + i * w));
    if (y0 < 4 && gone(u, half - 0.4)) continue;
    strip3(f, u, half, y0, y1, out, detail);
  }
  const bands = d.bands ?? [];
  for (const [i, [y0, y1, out]] of bands.entries()) if (detail === 0 || i === bands.length - 1 || detail === 1 && y1 - y0 > 0.55) ledge(f, u0, u1, y0, y1, out, detail);
}

/** An arched way straight through a building between its faces 0 and 2: where on each face, half its width, where the arch springs. */
export type Way = { a: number; b: number; half: number; spring: number };
/**
 * The bare walls of a building on four corners from `foot` to `top`, with ways cut through between
 * faces 0 and 2: up to `head` they are walls with openings, plain above. In the material set; the ways' insides in `reveal`.
 */
export function shell(kit: MeshKit, q: Quad, foot: number, top: number, detail: Detail, o: { ways?: readonly Way[]; head?: number; reveal?: string; skip?: string } = {}) {
  const wall = kit.material, faces = facesOf(kit, q), n = [10, 6, 4][detail], { ways = [], head = top, reveal = 'trim', skip = '' } = o;
  for (const [i, { f, half }] of faces.entries()) {
    if (skip.includes(String(i))) continue;
    kit.material = wall;
    if (!ways.length || i % 2) { f.panel(-half, half, foot, top, 0); continue; }
    const holes = ways.map((w) => ({ u: i === 0 ? w.a : w.b, half: w.half, y0: foot, spring: w.spring, rise: w.half })).sort((a, b) => a.u - b.u);
    f.wall(-half, half, foot, head, holes, n, {});
    if (top > head) f.panel(-half, half, head, top, 0);
  }
  if (ways.length) kit.material = reveal;
  for (const w of ways) {
    const line = [[w.half, foot], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [Math.cos(a) * w.half, w.spring + Math.sin(a) * w.half]; }), [-w.half, foot]];
    const near = line.map(([u, y]) => faces[0].f.at(w.a - u, y, 0)), far = line.map(([u, y]) => faces[2].f.at(w.b + u, y, 0)), axis = near[0].clone().add(near[near.length - 1]).add(far[0]).add(far[far.length - 1]).divideScalar(4).setY(w.spring);
    for (let i = 0; i < line.length - 1; i++) {
      const m = near[i].clone().add(near[i + 1]).add(far[i]).add(far[i + 1]).divideScalar(4);
      kit.quad(near[i], near[i + 1], far[i + 1], far[i], i === 0 || i === line.length - 2 ? axis.clone().sub(m).setY(0) : axis.clone().sub(m));
    }
  }
  kit.material = wall;
}
/** Small dormers along a steep roof that starts `in0` behind the face at `eaves` and draws in by `lean` a metre. */
export function lucarnes(f: Facade, us: readonly number[], eaves: number, in0: number, lean: number, w: number, h: number, detail: Detail, wall = 'trim', roof = 'slate') {
  if (detail === 2) return;
  const { kit, at, panel, out } = f, y = eaves + 0.75, front = -in0 - 0.35, back = (v: number) => -in0 - (v - eaves) * lean, top = y + h, peak = top + w * 0.75;
  for (const u of us) {
    kit.material = wall;
    panel(u - w - 0.22, u + w + 0.22, y - 0.3, top, front); kit.tri(at(u - w - 0.22, top, front), at(u + w + 0.22, top, front), at(u, peak, front), out);
    if (detail === 0) for (const s of [-1, 1]) { const e = u + s * (w + 0.22); kit.tri(at(e, y - 0.3, front), at(e, top, front), at(e, top, back(top)), v3(out.z * s, 0, -out.x * s)); }
    kit.material = roof;
    for (const s of [-1, 1]) kit.quad(at(u + s * (w + 0.36), top - 0.1, front + 0.14), at(u, peak + 0.08, front + 0.14), at(u, peak + 0.08, back(peak)), at(u + s * (w + 0.36), top - 0.1, back(top)), v3(out.z * s, 1.2, -out.x * s));
    kit.material = 'glass';
    panel(u - w, u + w, y, top - 0.12, front + 0.05);
  }
}

/**
 * A roof along faces 0 and 2 of a building: [in from the wall, height] from the eaves to the ridge, the same on
 * both sides, its ends closed upright so that it runs on into the next one; `flat`: the inset is a share of half the depth.
 */
export function longRoof(kit: MeshKit, q: Quad, profile: readonly (readonly [number, number])[], ends: readonly [boolean, boolean] = [true, true], gable?: string) {
  const roof = kit.material, [a, b, c, d] = q;
  // across at the two ends: d→a at −x, c→b at +x
  const at = (p: P, r: P, inset: number, y: number) => { const l = Math.hypot(r[0] - p[0], r[1] - p[1]), k = inset / l; return v3(p[0] + (r[0] - p[0]) * k, y, p[1] + (r[1] - p[1]) * k); };
  const sides: [P, P, P, P][] = [[a, d, b, c], [d, a, c, b]];
  for (const [p, pr, s, sr] of sides) {
    const out = v3(p[0] - pr[0], 0, p[1] - pr[1]).normalize();
    for (let i = 0; i < profile.length - 1; i++) {
      const [i0, y0] = profile[i], [i1, y1] = profile[i + 1];
      kit.quad(at(p, pr, i0, y0), at(s, sr, i0, y0), at(s, sr, i1, y1), at(p, pr, i1, y1), out.clone().multiplyScalar(y1 - y0).add(v3(0, i1 - i0, 0)));
    }
  }
  const [li, ly] = profile[profile.length - 1];
  kit.quad(at(a, d, li, ly), at(b, c, li, ly), at(c, b, li, ly), at(d, a, li, ly), UP);
  if (gable) kit.material = gable;
  for (const [i, [p, r, away]] of ([[a, d, [a[0] - b[0], a[1] - b[1]]], [b, c, [b[0] - a[0], b[1] - a[1]]]] as [P, P, P][]).entries()) {
    if (!ends[i]) continue;
    const inner = profile.filter(([o]) => o >= 0), ring = [...inner.map(([o, y]) => at(p, r, o, y)), ...[...inner].reverse().map(([o, y]) => at(r, p, o, y))];
    kit.fan(ring, v3(away[0], 0, away[1]));
  }
  kit.material = roof;
}

/** The roof of a pavilion: four slopes swelling like a square dome (`swell` > 0) or straight, a flat on top with a moulding round it. */
export function squareDome(kit: MeshKit, q: Quad, eaves: number, top: number, inset: number, swell: number, detail: Detail, crest = 'lead') {
  const n = detail === 0 ? 5 : detail === 1 ? 4 : 2, plan = q.map(([x, z]): P => [x, z]) as Plan;
  const at = (t: number): [number, number] => [0.5 - (inset + 0.5) * (swell > 0 ? 1 - Math.pow(1 - Math.pow(t, 1.9), 1 / (1 + swell)) : t), eaves + (top - eaves) * t];
  swept(kit, plan, [[0.55, eaves - 0.02], ...Array.from({ length: n }, (_, i) => at((i + 1) / n))]);
  if (detail === 2) return;
  const roof = kit.material;
  kit.material = crest;
  if (detail === 0) {
    // lead over the corners
    const [cx, cz] = middleOf(q), line = [[0.55, eaves] as [number, number], ...Array.from({ length: n }, (_, i) => at((i + 1) / n))];
    const size = Math.min(...facesOf(kit, q).map((e) => e.half));
    for (const [x, z] of q) {
      const p = ([o, y]: [number, number]) => { const k = 1 + o / size; return v3(cx + (x - cx) * k, y, cz + (z - cz) * k); };
      for (let i = 0; i < line.length - 1; i++) {
        const a = p(line[i]), b = p(line[i + 1]), out = v3(x - cx, 0, z - cz).normalize(), up = out.clone().multiplyScalar(0.16).add(v3(0, 0.06, 0));
        for (const s of [-1, 1]) { const e = v3(-out.z * s * 0.34 - out.x * 0.2, 0, out.x * s * 0.34 - out.z * 0.2); kit.quad(a.clone().add(up), b.clone().add(up), b.clone().add(e), a.clone().add(e), v3(out.x - out.z * s, 0.4, out.z + out.x * s)); }
      }
    }
  }
  swept(kit, plan, [[-inset + 0.25, top - 0.25], [-inset + 0.35, top], [-inset + 0.35, top + 0.3], [-inset - 0.1, top + 0.45], [-inset - 0.5, top + 0.1]]);
  kit.material = roof;
}
