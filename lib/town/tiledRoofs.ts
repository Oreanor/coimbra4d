import type { MeshKit, V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { MeshKit as Kit, v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { drawRoofCaps, joined, passes, roofSeams, seen, type Seam } from './roofCaps.ts';
import { layTiles, partsOf, upOf } from './roofTiles.ts';

/**
 * The tiles of what is not built by the common roof of a house: monuments and the houses with a model of their own. Each draws its roof
 * in its own way, so it is done after them: the faces under tiles are gathered into slopes, the rows laid from the top of each
 * (roofTiles.ts), and the joints between them closed (roofCaps.ts). Near the eye only.
 */
export type Held = { material: string; face: [V3, V3, V3] };

/** Under this a slope has too few tiles for rows of its own; under that it gets no rows over its edges, m². */
const LEAST = 0.4, ROOF = 3;
/** Two slopes that face ways nearer than this are facets of one round roof, as a cone. */
const ROUND = 35 * Math.PI / 180;

/** Whether a flat face with this normal is a slope under tiles that nobody has laid. */
export const isHeld = (material: string, n: V3) => n.y >= 0.4 && n.y <= 0.998 && /^tile(Old|Pale|Limed|Sheen)?$/.test(material) && n.lengthSq() > 0.92;

/** Whether a flat face could belong to a plain bar of clay that stands for the row over a ridge: level or upright. */
export const isBar = (material: string, n: V3) => (Math.abs(n.y) > 0.998 || Math.abs(n.y) < 0.02) && /^tile(Old|Pale|Limed|Sheen)?$/.test(material);

/** The bars of clay that a monument was given for its ridges before there were rows of tiles; the rest of `faces` is not one. */
function barsOf(faces: readonly Held[]) {
  const root = faces.map((_, i) => i), find = (i: number): number => root[i] === i ? i : root[i] = find(root[i]), at = new Map<string, number>();
  for (const [i, { face }] of faces.entries()) for (const p of face) {
    const key = p.toArray().map((v) => Math.round(v * 200)).join(), other = at.get(key);
    if (other == null) at.set(key, i); else root[find(i)] = find(other);
  }
  const groups = new Map<number, Held[]>(), bars: { faces: Held[]; from: V3; to: V3 }[] = [], rest: Held[] = [];
  for (const [i, f] of faces.entries()) { const own = groups.get(find(i)); if (own) own.push(f); else groups.set(find(i), [f]); }
  for (const own of groups.values()) {
    const points = own.flatMap((f) => f.face), tops = own.filter((f) => upOf(f.face).normalize().y > 0.998), low = Math.min(...points.map((p) => p.y)), high = Math.max(...points.map((p) => p.y));
    let along: V3 | null = null;
    for (const { face } of tops) for (let k = 0; k < 3; k++) { const e = face[(k + 1) % 3].clone().sub(face[k]); if (!along || e.length() > along.length()) along = e; }
    // (the longest line of a top can be its diagonal: the longest but one edge of the bar is its side)
    if (along && own.length <= 14 && high - low < 0.6) {
      const edges = tops.flatMap(({ face }) => face.map((p, k) => face[(k + 1) % 3].clone().sub(p))).sort((a, b) => b.length() - a.length());
      along = edges.find((e) => e.length() < edges[0].length() - 1e-4 && e.length() > edges[0].length() * 0.9) ?? edges[0];
      const way = along.clone().setY(0).normalize(), s = points.map((p) => p.x * way.x + p.z * way.z), t = points.map((p) => p.z * way.x - p.x * way.z);
      const [s0, s1, t0, t1] = [Math.min(...s), Math.max(...s), Math.min(...t), Math.max(...t)], place = (v: number) => { const m = (t0 + t1) / 2; return v3(way.x * v - way.z * m, high, way.z * v + way.x * m); };
      if (s1 - s0 > 1 && t1 - t0 < 0.8 && s1 - s0 > 2 * (t1 - t0)) { bars.push({ faces: own, from: place(s0), to: place(s1) }); continue; }
    }
    rest.push(...own);
  }
  return { bars, rest };
}

/** Whether rows of tiles run where a bar lies, over most of its length. */
function replaced({ from, to }: { from: V3; to: V3 }, seams: readonly Seam[]) {
  let n = 0;
  for (let i = 0; i < 8; i++) {
    const p = from.clone().lerp(to, (i + 0.5) / 8);
    if (seams.some((s) => {
      const d = s.to.clone().sub(s.from), k = Math.min(1, Math.max(0, ((p.x - s.from.x) * d.x + (p.z - s.from.z) * d.z) / (d.x * d.x + d.z * d.z))), q = s.from.clone().addScaledVector(d, k);
      return Math.hypot(p.x - q.x, p.z - q.z) < 0.35 && Math.abs(p.y - q.y) < 0.5;
    })) n++;
  }
  return n >= 6;
}

type Slope = { material: string; faces: V3[][]; n: V3; at: V3; box: number[]; size: number };
const boxOf = (face: readonly V3[]) => [Math.min(...face.map((p) => p.x)), Math.min(...face.map((p) => p.z)), Math.max(...face.map((p) => p.x)), Math.max(...face.map((p) => p.z)), Math.min(...face.map((p) => p.y)), Math.max(...face.map((p) => p.y))];
const touch = (a: readonly number[], b: readonly number[]) => a[0] <= b[2] + 0.02 && b[0] <= a[2] + 0.02 && a[1] <= b[3] + 0.02 && b[1] <= a[3] + 0.02 && a[4] <= b[5] + 0.02 && b[4] <= a[5] + 0.02;

/** The faces that lie in one plane and touch, together. */
function slopesOf(held: readonly Held[]): Slope[] {
  const all = held.map(({ material, face }) => { const n = upOf(face), size = n.length() / 2; return { material, faces: [face as V3[]], n: n.normalize(), at: face[0], box: boxOf(face), size }; })
    .filter((s) => s.size > 1e-5);
  const root = all.map((_, i) => i), find = (i: number): number => root[i] === i ? i : root[i] = find(root[i]);
  for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) {
    const a = all[i], b = all[j];
    if (a.n.x * b.n.x + a.n.y * b.n.y + a.n.z * b.n.z < 0.99995 || a.material !== b.material || !touch(a.box, b.box)) continue;
    if (Math.abs((b.at.x - a.at.x) * a.n.x + (b.at.y - a.at.y) * a.n.y + (b.at.z - a.at.z) * a.n.z) < 0.01) root[find(i)] = find(j);
  }
  const out = new Map<number, Slope>();
  for (const [i, s] of all.entries()) {
    const own = out.get(find(i));
    if (own) { own.faces.push(...s.faces); own.size += s.size; } else out.set(find(i), s);
  }
  return [...out.values()];
}

/** Two slopes that fall away from each other, and not the break of one slope or the facets of a round one. */
function isRidge({ from, to, a, b }: Seam) {
  if (a.y > 0.02 || b.y > 0.02) return false;
  const along = to.clone().sub(from), [n, m] = [a, b].map((way) => { const c = along.clone().cross(way); return c.y < 0 ? c.negate() : c; });
  const turn = Math.atan2(n.z, n.x) - Math.atan2(m.z, m.x);
  return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) > ROUND;
}

/** Lays the tiles of `held` into `kit`; `rows`: with rows of tiles over the joints and the sloping edges.
 * `plain`: level and upright faces of clay, drawn as they are, but for the bars where a row now lies. */
export function layRoofs(kit: MeshKit, held: readonly Held[], rows: boolean, plain: readonly Held[] = []) {
  const { bars, rest } = barsOf(plain), all: Seam[] = [];
  const draw = (faces: readonly Held[]) => { for (const { material, face: [a, b, c] } of faces) { kit.material = material; kit.tri(a, b, c, b.clone().sub(a).cross(c.clone().sub(a))); } };
  draw(rest);
  if (!held.length || !rows) for (const bar of bars) draw(bar.faces);
  if (!held.length) return;
  const slopes = slopesOf(held);
  for (const { material, faces, size } of slopes) {
    kit.material = material;
    if (size < LEAST) for (const [a, b, c] of faces) kit.tri(a, b, c, v3(0, 1, 0)); else layTiles(kit, faces);
  }
  if (!rows) return;
  const wide = slopes.filter((s) => s.size >= ROOF);
  for (const material of new Set(wide.map((s) => s.material))) {
    const own = wide.filter((s) => s.material === material);
    // an edge with a slope on both its sides is where one roof runs into another
    const free = (p: V3, q: V3) => {
      const d = q.clone().sub(p).setY(0).normalize(), m = p.clone().add(q).multiplyScalar(0.5);
      return ![-0.12, 0.12].every((out) => passes(slopes, v3(m.x - d.z * out, m.y, m.z + d.x * out), -0.35, 0.35));
    };
    const seams = roofSeams(own.flatMap((s) => partsOf(s.faces)), free).filter((s) => s.kind === 'verge' || isRidge(s));
    const lines = joined(seams.flatMap((s) => seen(s, slopes)));
    drawRoofCaps(kit, lines, material); all.push(...lines);
  }
  for (const bar of bars) if (!replaced(bar, all)) draw(bar.faces);
}

/** The same for a finished kit: `to` the town's own metres, where its tiles are counted. Returns a kit of its own, for tools and tests. */
export function withTiles(kit: MeshKit, rows: boolean | ((held: readonly Held[]) => boolean), move: (p: V3) => V3 = (p) => p, turn: (n: V3) => V3 = (n) => n): MeshKit {
  const out = new Kit(), held: Held[] = [], plain: Held[] = [];
  for (const [material, list] of kit.parts) {
    const own: number[] = []; out.parts.set(material, own);
    for (let i = 0; i < list.length; i += 18) {
      const p = [0, 6, 12].map((k) => move(v3(list[i + k], list[i + k + 1], list[i + k + 2]))) as [V3, V3, V3], n = [3, 9, 15].map((k) => turn(v3(list[i + k], list[i + k + 1], list[i + k + 2])));
      if (n[0].distanceToSquared(n[1]) + n[0].distanceToSquared(n[2]) < 1e-12) {
        if (isHeld(material, n[0])) { held.push({ material, face: p }); continue; }
        if (rows === true && isBar(material, n[0])) { plain.push({ material, face: p }); continue; }
      }
      for (let k = 0; k < 3; k++) own.push(p[k].x, p[k].y, p[k].z, n[k].x, n[k].y, n[k].z);
    }
  }
  layRoofs(out, held, typeof rows === 'boolean' ? rows : rows(held), plain);
  for (const [material, list] of out.parts) if (!list.length) out.parts.delete(material);
  return out;
}

/** Whether a house whose tiles were left to be laid here gets rows as well: one with a roof of its own, and not one that has them, with a dormer or two beside. */
export const wantsRows = (held: readonly Held[], has: boolean) => !has && held.reduce((sum, { face }) => sum + upOf(face).length() / 2, 0) > 20;
