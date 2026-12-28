import type { House } from './city.ts';
import type { Hole, Look, Side } from './houses.ts';

// What is no dwelling among the buildings of today's map (`use` of data/outlines.json.gz: the wing to the east and south): a plain volume of the right height and no more.
// hall: shops, sheds, sports halls: high under one roof, a band of glass by the door and a strip of light under the eaves; school: and hospitals, faculties, offices: ribbons of
// windows, a flat roof, no balconies; garages: low, with a gate every three metres; church: one tall room with narrow windows. How each of them looks in truth is not known here.

const dice = (seed: number, n: number) => { let h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const pick = <T,>(list: readonly T[], seed: number) => list[(seed >>> 0) % list.length], clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** `n` openings evenly along a side */
const along = (l: number, n: number, hole: (k: number, u: number) => Hole | null): Hole[] => Array.from({ length: n }, (_, k) => hole(k, ((k + 0.5) / n - 0.5) * l)).filter((o): o is Hole => !!o);

export const isHall = (h: Pick<House, 'kind' | 'built'>, year: number) => year >= 1950 && (h.built ?? 0) >= 1935 && (h.kind === 'hall' || h.kind === 'school' || h.kind === 'garages' || h.kind === 'church');

export function hall(h: House): Look {
  const r = (n: number) => dice(h.seed, n), wide = Math.sqrt(h.w * h.d), flat: Look['roof'] = { form: 'flat', tile: 'gravel', pitch: 0, over: 0.12 };
  if (h.kind === 'garages') return {
    wall: pick(['white', 'plaster', 'concrete', 'white'], h.seed), band: 'concrete', wide: 0, deep: 0.1, floors: Array.from({ length: h.floors }, () => 2.6), roof: flat,
    holes: (s: Side, i: number, l: number) => i > 0 || !s.first || l < 2.4 ? [] : along(l, clamp(Math.round(l / 3), 1, 40), (_, u) => ({ u, half: Math.min(1.2, l / 2 - 0.2), y0: 0, y1: 2.1, pane: 'door', colour: pick(['shutter', 'white', 'iron', 'white'], h.seed >> 4), blind: true })),
  };
  if (h.kind === 'church') return {
    wall: 'white', base: ['stoneOld', 0.6], band: 'stone', wide: 0.12, deep: 0.25, floors: [clamp(4.5 + wide / 5, 5.5, 9)], roof: { form: 'eaves', tile: 'tile', pitch: 0.45, over: 0.3, under: 'white' },
    holes: (s: Side, i: number, l: number) => i > 0 || s.party ? [] : s.first ? [{ u: 0, half: Math.min(0.9, l / 2 - 0.3), y0: 0, y1: 2.9, pane: 'door', colour: 'timber' }] : s.face === 'back' || l < 6 ? [] : along(l, Math.max(1, Math.round(l / 5)), (_, u) => ({ u, half: 0.4, y0: 2.6, y1: 4.6, pane: 'plain' })),
  };
  if (h.kind === 'school') {
    const tiled = (h.built ?? 1960) < 1978 && h.floors < 4 && r(1) < 0.5, bay = 3.4 * clamp((h.w + h.d) * h.floors / 260, 1, 3), wall = pick(['white', 'plaster', 'concrete', 'white', 'brick'], h.seed);
    return {
      wall, base: ['concrete', 0.5], band: 'white', wide: 0, deep: 0.14, floors: Array.from({ length: h.floors }, () => 3.4), belts: r(2) < 0.5 ? 'concrete' : undefined, roof: tiled ? { form: 'hip', tile: 'tile', pitch: 0.4, over: 0.4, under: 'white' } : { ...flat, over: 0.35 },
      holes(s: Side, i: number, l: number): Hole[] {
        if (s.party || l < 3) return [];
        // Half a metre of uninterrupted wall beyond the ordinary half pier.
        const span = l - 1, n = Math.max(1, Math.round(span / bay)), half = clamp(span / n / 2 - 0.3, 0.5, 5), door = s.first && i === 0 ? n >> 1 : -1;
        return along(span, n, (k, u) => k === door ? { u, half: Math.min(half, 1.6), y0: 0, y1: 2.5, pane: 'shop', colour: 'iron' } : { u, half, y0: 0.95, y1: 2.6, pane: 'plain' });
      },
    };
  }
  const high = h.floors > 1 ? 4 : clamp(3.4 + wide / 11, 4.2, 8);
  return {
    wall: pick(['concrete', 'white', 'plaster', 'white', 'concrete'], h.seed), band: 'concrete', wide: 0, deep: 0.12, floors: Array.from({ length: h.floors }, () => high), roof: flat,
    holes(s: Side, i: number, l: number): Hole[] {
      if (s.party || l < 5) return [];
      const count = clamp(Math.round(l / 9), 1, 14);
      const strip = i === h.floors - 1 && s.face !== 'front' && r(3) < 0.7 ? along(l, count, (_, u) => ({ u, half: Math.min(3.6, l / count / 2 - 0.5), y0: high - 1.3, y1: high - 0.5, pane: 'plain' as const })) : [];
      return s.first && i === 0 ? [{ u: (r(4) - 0.5) * l * 0.4, half: Math.min(clamp(l / 9, 1.4, 5), l * 0.28), y0: 0, y1: 2.9, pane: 'shop', colour: 'iron' }] : strip;
    },
  };
}
