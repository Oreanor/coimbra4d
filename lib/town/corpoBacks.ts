import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { wallOf } from './castro479.ts';

// The backs of four houses of Rua do Corpo de Deus that stand over the garden of the Manga and close every picture of its fountain.
// Off the photograph of 2024 (commons-santa-cruz/manga-front-morettini-2024), each wall laid flat by its two corners and its eaves on the laser survey, good to some 0.2 m.
// The same windows are on the cards delcampe-301103488 (before 1957) and delcampe-1503863827 (colour, about 1970); nothing earlier shows them near.
// What the fountain hides is left blank. Dossier: sites/coimbra-timeline/dossiers/year-1960/jardim-da-manga.md.

/** A window: its middle from the left end of the wall, half its breadth, its sill and head over the sea; `door` opens on a balcony, `bare` has no stone round it. */
type Light = { u: number; half: number; y0: number; y1: number; door?: true; bare?: true };
type Back = { edge: number; /** its paint about 1960 and, where it is another, today */ wall: string; now?: string; top: number; low?: number; lights: readonly Light[]; tiled?: true; balcony?: readonly [number, number, number] };
const lit = (us: readonly number[], half: number, y0: number, y1: number, more: Partial<Light> = {}): Light[] => us.map((u) => ({ u, half, y0, y1, ...more }));
export const BACKS: Readonly<Record<number, readonly Back[]>> = {
  // the tall tiled one: a strip of stair windows half a storey off the rest, pilasters, belts, a balcony before two doors; beside it a narrow white wing
  1676114001: [
    { edge: 2, wall: 'limeSlate', now: 'slate', top: 57.5, tiled: true, balcony: [3.2, 8.35, 49.05], lights: [
      ...lit([1.45], 0.5, 54.85, 56.65), ...lit([1.45], 0.5, 51, 52.75), ...lit([1.45], 0.5, 47.95, 49.6), ...lit([4.25, 7.4, 10.35], 0.52, 53.35, 55.15), ...lit([4.25, 7.4], 0.52, 49.1, 51.6, { door: true }), ...lit([10.35], 0.52, 49.85, 51.6),
      ...lit([4.25, 7.4, 10.35], 0.52, 46.3, 48), ...lit([4.25, 7.4, 10.35], 0.48, 56.75, 57.15, { bare: true }), ...lit([4.2, 7.35, 10.4], 0.5, 43.9, 44.7)] },
    { edge: 4, wall: 'white', top: 55.6, low: 45.6, lights: [...lit([1.1], 0.48, 53.1, 55), ...lit([0.95], 0.42, 46.6, 47.6)] }],
  // the long white wall, in two houses
  469918691: [{ edge: 2, wall: 'white', top: 55.8, lights: [...lit([2.3, 8.35, 12.7], 0.55, 53.7, 55, { bare: true }), ...lit([6.6, 10.05], 0.33, 50.85, 52.1, { bare: true }), ...lit([3.75], 0.33, 48.1, 48.8), ...lit([8.85], 0.2, 48.5, 49, { bare: true }), ...lit([3.4, 7.5], 0.57, 44, 45.7, { bare: true }), ...lit([9.5], 0.3, 45.45, 45.95, { bare: true })] }],
  364133668: [{ edge: 2, wall: 'white', top: 55.45, lights: [...lit([2, 5.2, 11.2, 14.3], 0.45, 53.45, 54.5), ...lit([7.45, 8.6], 0.4, 53.45, 54.35), ...lit([2.4, 14.5], 0.45, 50, 51.15), ...lit([5.7, 12.4], 0.3, 50.2, 51), ...lit([2.7], 0.45, 46.3, 47.85), ...lit([8.1], 0.45, 47.3, 48.05)] }],
};

export const corpoBacks = (h: House, look: Look): Look => {
  const backs = BACKS[h.seed]; if (!backs || !h.outline) return look;
  const own = new Set(backs.map((b) => b.edge));
  return { ...look, lowerStoreys: 0, holes: (s, i, l) => s.edge != null && own.has(s.edge) ? [] : look.holes(s, i, l) };
};

export function corpoBacksTrim(kit: MeshKit, h: House, detail: number) {
  const backs = BACKS[h.seed]; if (!backs || !h.outline) return; const save = kit.material;
  for (const b of backs) {
    const w = wallOf(kit, h.outline, b.edge), foot = (h.foot ?? 38) - 0.6, base = b.tiled ? 45.35 : foot, paint = (m: string) => { kit.material = m; };
    paint(!h.drawnAs && b.now ? b.now : b.wall); w.block(0, w.l, b.low ?? base, b.top, -0.02, 0.1);
    if (b.tiled) {
      paint('limeSmoke'); w.block(0, w.l, foot, base, -0.02, 0.1); if (detail < 2) { paint('limeCream');
        for (const u of [0, 2.58, 9.05, w.l - 0.22]) w.block(u, u + 0.22, u > 1 && u < 11 ? 42.6 : base, b.top, 0.1, 0.15);
        for (const [y, t] of [[base - 0.1, 0.22], [48.8, 0.16], [52.45, 0.16], [56.35, 0.1]] as const) w.block(y > 56 || y < 46 ? 0 : 2.58, w.l, y, y + t, 0.1, 0.16); }
    }
    if (b.balcony) {
      const [a, c, y] = b.balcony; paint('stoneOld'); w.block(a, c, y - 0.14, y, 0, 0.75); paint('iron');
      if (detail === 2) w.panel(a, c, y + 0.85, y + 0.95, 0.72); else {
        w.block(a, c, y + 0.92, y + 0.97, 0.69, 0.73); w.block(a, c, y + 0.08, y + 0.11, 0.69, 0.73); for (const u of [a, c - 0.04]) w.block(u, u + 0.04, y + 0.92, y + 0.97, 0, 0.73);
        const n = Math.round((c - a) / (detail ? 0.4 : 0.13)); for (let i = 0; i <= n; i++) { const u = a + (c - a - 0.02) * i / n; w.block(u, u + 0.02, y, y + 0.93, 0.7, 0.72); }
        if (!detail) for (const u of [a, c - 0.02]) for (let d = 0.12; d < 0.7; d += 0.13) w.block(u, u + 0.02, y, y + 0.93, d, d + 0.02);
      }
    }
    for (const o of b.lights) {
      const [u0, u1] = [o.u - o.half, o.u + o.half], s = o.bare ? 0.07 : 0.15, d = 0.1;
      paint('glass'); w.panel(u0, u1, o.y0, o.y1, d + 0.015); if (detail === 2) continue;
      paint(o.bare ? 'stoneOld' : 'limeCream');
      for (const u of [u0 - s, u1]) w.block(u, u + s, o.y0, o.y1, d, d + 0.06);
      w.block(u0 - s, u1 + s, o.y1, o.y1 + s, d, d + 0.07); if (!o.door) w.block(u0 - s - 0.03, u1 + s + 0.03, o.y0 - 0.1, o.y0, d, d + 0.1);
      paint('white'); const t = 0.05, high = o.y1 - o.y0, r = detail ? [o.u - t / 2] : [u0, o.u - t / 2, u1 - t];
      for (const u of r) w.block(u, u + t, o.y0, o.y1, d + 0.015, d + 0.035);
      if (!detail) for (const y of [o.y0, o.y1 - t, ...(high > 1 ? [o.y0 + high * 0.36, o.y0 + high * 0.72] : [])]) w.block(u0, u1, y, y + t, d + 0.015, d + 0.035);
      if (o.door && !detail) w.block(u0, u1, o.y0, o.y0 + 0.7, d + 0.015, d + 0.03);
    }
  }
  kit.material = save;
}
