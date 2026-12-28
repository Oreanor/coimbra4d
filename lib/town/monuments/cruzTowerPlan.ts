// J. L. Madeira after Alarcão, reproduced by F. Almeida (2023), figs 39, 43–44.
// u east, v north from the SW corner of the south range. Dates are working phases.
export const TOWER_SITE = { at: [-195.15, -283.4], turn: 186.6, level: 25 } as const;
type P4 = readonly [number, number, number, number];
/** u0, v0, u1, v1 of each body, and the year it is there from (data/monuments.json has the same) */
export const BODIES = {
  first: { box: [4, 8.5, 12.5, 20], from: 1160 }, east: { box: [12.5, 8.5, 17.3, 15.5], from: 1300 },
  south: { box: [0, 0, 17.5, 8.5], from: 1300 }, corner: { box: [12.5, 15.5, 17.5, 20], from: 1300 }, north: { box: [-2.5, 13.5, 4, 20], from: 1300 },
  west: { box: [-2.5, 8.5, 4, 13.5], from: 1640 },
} as const satisfies Record<string, { box: P4; from: number }>;
export type Body = keyof typeof BODIES;
export const ALL = Object.keys(BODIES) as Body[], CASTLE = ALL.filter((name) => name !== 'west');

export const X = (u: number) => u - 8.75, Z = (v: number) => -v;
export const SKEW = .8;

export function towerPoint(u: number, v: number): [number, number] {
  const a = TOWER_SITE.turn * Math.PI / 180, c = -Math.cos(a), s = Math.sin(a);
  return [TOWER_SITE.at[0] + X(u) * c + Z(v) * s, TOWER_SITE.at[1] - X(u) * s + Z(v) * c];
}
// The infill of the western recess has its own dated volume.
export const castleRings = CASTLE.map(name => {
  const [u, v, r, t] = BODIES[name].box;
  return [towerPoint(u,v), towerPoint(r,v), towerPoint(r,t), towerPoint(u,name === 'north' ? t - SKEW : t)];
});
