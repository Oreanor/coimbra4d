import type { House } from './city.ts';
import type { Look } from './houses.ts';

// A house with a walled yard behind it (scripts/town/cortinhais.mjs, ticket 1142) has a door to it: its yard is walled on the other three sides, and one went in through the house (Trindade 2002, pp. 71 and 76).
// The land behind such a house is about level with one of its floors, on a slope with an upper one: the door is there. Of a storey under the street houses.ts puts it (`Look.yard`). Plain boards, no step; its place along the wall is a guess.
/** A plain door over its threshold `y0`, `top` at most. */
export const yardLeaf = (u: number, y0: number, top = Infinity) => ({ u, half: 0.42, y0, y1: Math.min(y0 + 1.92, top), pane: 'door' as const, raisedEntry: y0 > 0.05 || undefined });
export function yardDoor(h: House, look: Look): Look {
  if (!h.yard) return look;
  const holes = look.holes;
  return { ...look, yard: true, holes(s, i, l) {
    const row = holes(s, i, l), high = look.floors[i]; if (s.face !== 'back' || s.l < 1.6 || !high) return row;
    const under = look.floors.slice(0, i).reduce((sum, f) => sum + f, 0), land = (u: number) => { const p = s.f.at(u, 0, 0.5); return (look.land?.(p.x, p.z) ?? 0) - under; };
    // (the land is level with this floor, else the door is on another)
    if (land(0) < -0.6 || land(0) > Math.min(0.9, high - 1.9)) return row;
    const door = (u: number) => yardLeaf(u, Math.max(0, land(u)), high - 0.16 - look.wide);
    const was = row.filter((o) => o.y0 < 0.3).sort((a, b) => Math.abs(a.u) - Math.abs(b.u))[0]; if (was && land(was.u) > -0.55 && land(was.u) < 0.4) return row;
    // in the place of the window nearest to the middle, else in the middle
    const by = was ?? row.slice().sort((a, b) => Math.abs(a.u) - Math.abs(b.u))[0], u = by && Math.abs(by.u) < s.l / 2 - 0.75 ? by.u : 0;
    return [...row.filter((o) => o !== by && Math.abs(o.u - u) > o.half + 0.42 + 2 * look.wide + 0.1), door(u)].sort((a, b) => a.u - b.u);
  } };
}
