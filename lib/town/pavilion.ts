import type { House } from './city.ts';
import type { Hole, Look, Side } from './houses.ts';

// Low buildings that stand by themselves: pavilions, kiosks, sheds of our own time. The model is the pavilion on the quay by the
// bridge of Santa Clara (Street View, June 2026): one floor, a flat roof with hardly an eave, smooth pale panels with joints between
// them, and one stretch of glass from the ground up with the door in it. Which of the others look so is a guess by their plan:
// narrow, free on all sides, one floor high, built since 1935.

const dice = (seed: number, n: number) => { let h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function isPavilion(h: Pick<House, 'floors' | 'built' | 'joined' | 'w' | 'd' | 'kind' | 'outline'>, year: number): boolean {
  if (year < 1950 || h.floors !== 1 || (h.built ?? 0) < 1935 || h.joined?.[0] || h.joined?.[1] || h.kind === 'farm') return false;
  return Math.min(h.w, h.d) < 6.5;
}

export function pavilion(h: House): Look {
  const r = (n: number) => dice(h.seed, n), wall = ['concrete', 'white', 'concrete', 'plaster', 'white'][h.seed % 5], long = Math.max(h.w, h.d) > 9;
  return {
    wall, band: 'concrete', wide: 0, deep: 0.12, floors: [long ? 3.1 : 2.7], roof: { form: 'flat', tile: 'gravel', pitch: 0, over: long ? 0.12 : 0.35 },
    holes(s: Side, i: number, l: number): Hole[] {
      if (i > 0 || l < 2) return [];
      // the front: glass over a third of it, not in the middle; a small one has its hatch and its door
      if (s.first) {
        if (l < 6) return [{ u: 0, half: Math.min(0.8, l / 2 - 0.35), y0: 0, y1: 2.15, pane: 'shop', colour: 'iron' }];
        const n = Math.max(2, Math.round(l / 9)), each = 1.15, from = (r(1) - 0.5) * (l - n * each * 2 - 2) * 0.6;
        return Array.from({ length: n }, (_, k) => ({ u: from + (k - (n - 1) / 2) * each * 2.05, half: each - 0.04, y0: 0, y1: 2.45, pane: 'shop' as const, colour: 'iron' }));
      }
      return s.face === 'back' && l > 6 ? Array.from({ length: Math.round(l / 6) }, (_, k, n = Math.round(l / 6)) => ({ u: ((k + 0.5) / n - 0.5) * l, half: 0.8, y0: 1.5, y1: 2.2, pane: 'plain' as const })) : [];
    },
  };
}
