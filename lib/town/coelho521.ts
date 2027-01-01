import type { House, P } from './city.ts';
import { onFloor } from './sameFloor.ts';

// Rua Coelho da Rocha, ticket 521: sites/coimbra-timeline/dossiers/today/coelho-da-rocha/README.md.
/** Seed: floor taken from the middle of the plot, eaves measured by laser, floor at the door on the street. */
const FLOORS: Record<number, readonly [number, number, number]> = {
  // The blue house stands on a slope: two storeys on the street (June 2026), its old floor was that of the yard behind.
  1921501021: [29.47, 33, 25.9],
  // The pavement in front lies 0.3-0.4 m over the old floor and hid the uphill windows (3811, 3540, 4280).
  28470382: [22.71, 26.9, 23.1],
  1610073513: [23.5, 27.6, 24.05],
  349187693: [24.54, 31.15, 24.95],
  // One low storey on a slope, not two storeys over its upper corner (2968).
  2036072367: [63.61, 65.1, 62.3],
  // A low garage in the yard of 203, its roof 1.4 m over the old floor (6661, ticket 592).
  538541994: [59.93, 61.3, 58.8],
};
/** 174, the hall behind the street: two ridges side by side at 68.8 m with a valley at 66.2 m between them (laser of 2024). */
const HALL: P[] = [[-1039.6,397.9],[-1029.2,440.3],[-1005.4,434.9],[-1015.5,392]];
const VALLEY: readonly [P, P] = [[-1027.55,394.95],[-1017.3,437.6]];
function hall(h: House): House {
  if (h.seed !== 764337722 || !h.lidar || h.lidar.parts || h.lidar.ridge !== 68.9 || JSON.stringify(h.outline) !== JSON.stringify(HALL)) return h;
  const { eaves, ridge } = h.lidar, groups = [[0, 1]];
  return { ...h, lidar: { ...h.lidar, parts: [
    { ring: [HALL[0], HALL[1], VALLEY[1], VALLEY[0]], edges: [0, 1, -1, 3], eaves, ridge, groups, planes: [[-.4758, .1126, 71.61], [.4634, -.1115, 66.3]] },
    { ring: [VALLEY[0], VALLEY[1], HALL[2], HALL[3]], edges: [-1, 1, 2, 3], eaves, ridge, groups, planes: [[-.4759, .1147, 71.19], [.4719, -.1138, 66.62]] },
  ] } };
}

/** Another floor, over the same land: its heights are told from the floor, and one left behind hides windows that stand clear of it. */
export function lift(h: House, was: number, is: number): House {
  // By the difference, not to a fixed height: a bake may set the floor a few centimetres off, and the land is told from it.
  const by = is - was, up = (v: number) => +(v - by).toFixed(2);
  return { ...h, floor: +(h.floor + by).toFixed(2), ...(h.land && { land: h.land.map((v) => Array.isArray(v) ? v.map(up) : up(v)) }) };
}

export function coelhoPlot(h: House): House {
  if (h.seed === 764337722) return hall(h);
  const row = FLOORS[h.seed];
  return row && onFloor(h, row[0]) && h.front?.profile?.eaves === row[1] ? lift(h, row[0], row[2]) : h;
}
