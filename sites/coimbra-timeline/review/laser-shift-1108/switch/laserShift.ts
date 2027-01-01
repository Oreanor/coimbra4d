// The one place that carries the roofs measured on the laser before the switch over to its true place (ticket 1108). The laser lay .595 m west and .514 m south
// of the plots; a roof fitted to it lies just as far off. Which roofs those are is written in data/laser-roofs.json, made once by mark.mjs: a print of the numbers
// of each. A roof measured on the laser as it is read now has other numbers, so it is not in the list and stays; and one moved here is not found a second time.
import type { House } from '../../../../../lib/town/city.ts';

export const SHIFT = [.595, -.514] as const; // metres east and south
type Plane = readonly [number, number, number];

/** A print of the planes of one roof of a house, in base 36. */
export function printOf(seed: number, planes: readonly Plane[]) {
  let a = 2166136261 ^ seed;
  for (const p of planes) for (const v of p) { a = Math.imul(a ^ Math.round(v * 1e4), 16777619); a ^= a >>> 13; }
  return (a >>> 0).toString(36);
}
const WAS = new WeakMap<object, number>();
/** The height a plane was written with, for the drawings that know a roof by it. */
export const told = (p: Plane) => WAS.get(p) ?? p[2];
/** The plane as the roof lies once it is moved with the laser; its height is told at the first corner of the ring, which stays. */
export const moved = (p: Plane): [number, number, number] => { const [a, b, c] = p, to: [number, number, number] = [a, b, c - a * SHIFT[0] - b * SHIFT[1]]; WAS.set(to, c); return to; };

/** Every set of planes of a house, each with the ring whose first corner it is told from, and a way to put others in its place. */
export function roofsOf(h: any): { where: string; ring: [number, number][]; planes: Plane[]; groups?: number[][]; caps?: any[] }[] {
  const out: any[] = [], l = h.lidar, f = h.front?.profile, tiers = h.front?.tiers;
  if (l?.planes) out.push({ where: 'lidar.planes', ring: h.outline, planes: l.planes });
  if (l?.compound) out.push({ where: 'lidar.compound', ring: h.outline, planes: l.compound.slopes, groups: l.compound.groups, caps: l.compound.caps });
  for (const p of l?.parts ?? []) if (p.planes) out.push({ where: 'lidar.parts', ring: p.ring, planes: p.planes, groups: p.groups, caps: p.caps });
  for (const p of f?.parts ?? []) if (p.planes) out.push({ where: 'profile.parts', ring: p.ring, planes: p.planes, groups: p.groups, caps: p.caps });
  const m = [f?.measured, ...(tiers ?? []).map((t: any) => t.measured)];
  for (const r of m) if (r?.roof?.slopes) out.push({ where: 'measured', ring: r.outline, planes: r.roof.slopes, groups: r.roof.groups, caps: r.roof.caps });
  return out;
}

/** The house with its old roofs moved. `old` holds the prints of the roofs to move. */
export function laserShift(h: House, old: ReadonlySet<string>): House {
  const H = h as any; if (!H.lidar && !H.front?.profile && !H.front?.tiers) return h;
  let touched = false;
  const list = (planes?: Plane[]) => { if (!planes || !old.has(printOf(H.seed, planes))) return; touched = true; return planes.map(moved); };
  const part = (p: any) => { const planes = list(p.planes); return planes ? { ...p, planes, ...(p.caps && { caps: caps(p.caps) }) } : p; };
  const caps = (c?: any[]) => c?.map((k) => k.plane && (k.plane[0] || k.plane[1]) ? { ...k, plane: moved(k.plane) } : k);
  const roof = (r: any) => { const slopes = list(r?.slopes); return slopes ? { ...r, slopes, ...(r.caps && { caps: caps(r.caps) }) } : r; };
  const measured = (m: any) => m?.roof?.slopes ? { ...m, roof: roof(m.roof) } : m;
  let lidar = H.lidar, front = H.front;
  if (lidar) { const planes = list(lidar.planes); lidar = { ...lidar, ...(planes && { planes }), ...(lidar.compound && { compound: roof(lidar.compound) }), ...(lidar.parts && { parts: lidar.parts.map(part) }) }; }
  if (front?.profile) { const p = front.profile; front = { ...front, profile: { ...p, ...(p.parts && { parts: p.parts.map(part) }), ...(p.measured && { measured: measured(p.measured) }) } }; }
  if (front?.tiers) front = { ...front, tiers: front.tiers.map((t: any) => t.measured ? { ...t, measured: measured(t.measured) } : t) };
  return touched ? { ...h, ...(lidar && { lidar }), ...(front && { front }) } as House : h;
}
