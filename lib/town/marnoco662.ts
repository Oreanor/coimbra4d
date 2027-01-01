import { dress } from './castro479.ts';
import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { landAlong } from './machado613.ts';
import { east, eastRoofs } from './marnocoEast.ts';
import { slopesIn } from './marnocoParts.ts';
import { west, westRoofs } from './marnocoWest.ts';
import { onFloor } from './sameFloor.ts';

// Avenida Marnoco e Sousa, 2026 (ticket 662): 34 houses, each off the Street View of September 2026 and the laser of 2024. nº 10–12 (237) has its own module, bastosPina.ts.
const fronts = new Map([...east, ...west]), roofs = new Map([...eastRoofs, ...westRoofs]);

export const marnoco662House = (h: House): House => {
  const r = roofs.get(h.seed);
  if (!r || !h.outline || h.front || !onFloor(h, r.was)) return h;
  const ring = r.ring ?? [...h.outline], floor = r.floor ?? h.floor, moved = ring.length !== h.outline.length || ring.some((p, i) => p[0] !== h.outline![i][0] || p[1] !== h.outline![i][1]);
  return { ...h, streetWalls: undefined, courts: undefined, outline: ring, floors: r.floors, floor, ...(moved && { open: undefined }), ...(h.land && (moved || floor !== h.floor) && { land: landAlong(h, ring, h.floor - floor) }), lidar: { eaves: r.eaves, ridge: r.ridge, compound: { slopes: slopesIn(h, ring, r.from, r.slopes), groups: r.groups, finish: r.finish } } };
};
export const marnoco662 = (h: House, look: Look): Look => {
  const f = fronts.get(h.seed), r = roofs.get(h.seed);
  if (!r || !f || !h.outline || !(onFloor(h, r.was) || r.floor !== undefined && onFloor(h, r.floor))) return look;
  return dress(r.ring ? { ...h, outline: r.ring } : h, look, { ...f, look: { ...f.look, measuredStoreys: true }, follow: true });
};

export const marnoco662Seeds = [...roofs.keys()];
