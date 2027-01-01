import type { Box } from './modernParts.ts';

// São Pedro dos Terceiros on Rua da Sofia: metres along the street front (x towards the church) and out into the street (z).
// Its measured plans, west front and section: Universidade de Coimbra, Alta e Sofia, planos directores 5 (2012), pp. 416-422; laid on the
// orthophoto and the laser of 2024 to about 0.5 m. The wing along the street is on Goullart's survey of 1873-74 already, as long as the
// 14 braças allowed in 1697. Dossier: sites/coimbra-timeline/dossiers/terceiros-college/README.md
export const AT = [-524.99, -592.72] as const, TURN = 235.6, FLOOR = 22.7;

export const STREET: Box = [-7, -8.6, 30, 0], WING: Box = [-31.4, -8.6, -7, 0];
/** The kitchen's range north of the cloister, what joins it to the refectory, and the refectory's range at the back. */
export const NORTH: Box = [-7, -27.5, 6.7, -8.6], LINK: Box = [1, -40.5, 6.7, -27.5], REAR: Box = [6.7, -40.5, 27.2, -31.5];
export const SACRISTY: Box = [27.2, -38.8, 31.5, -31.5], CHANCEL: Box = [31.5, -38.8, 39, -28.6];
/** The arches of the cloister, and the walls behind its galleries. */
export const COURT: Box = [9.7, -28.2, 26.5, -12.2], WALKS: Box = [6.7, -31.5, 30.2, -8.6];

/** What the clinic built and raised in the 20th century, off the laser of 2024. */
export const TODAY = {
  wing: [-35.2, -8.8, -7, 0], north: [-7.6, -40.8, 4.6, -8.6], link: [4.6, -40.8, 7.6, -31.5], strip: [4.6, -31.5, 6.7, -8.6], rear: [7.6, -41.4, 27.2, -31.5],
  ward: [-17.4, -22.8, -7.6, -8.6], low: [-23.2, -32.2, -7.6, -22.8], lift: [-23.4, -38.2, -16.6, -31.6], stack: [-12.4, -13.2, -8.2, -8.8], back: [27.2, -42, 37.8, -31.5],
} satisfies Record<string, Box>;
/** The ward over the garden stands skew to the street, in a frame of its own whose z is its own front. */
export const UPPER: Box = [-22.8, -11.3, 20, 0], UPPER_AT = { u: -41.15, v: -29.16, nx: 0.167, nz: 0.986 };
export const GARDEN_ROOF: Box = [-65.2, -9.6, -62.7, -7.2];

const point = ([x, z]: readonly [number, number]) => { const a = TURN * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a); return [AT[0] + x * oz + z * ox, AT[1] - x * ox + z * oz]; };
export { point as terceirosPoint };
export const upperPoint = (x: number, z: number): [number, number] => { const { u, v, nx, nz } = UPPER_AT; return [u + x * nz + z * nx, v - x * nx + z * nz]; };

/** The outline of the whole on the ground in a year, in the college's own metres. */
export function terceirosOutline(year: number): [number, number][] {
  if (year >= 1936) {
    const { wing: w, back: k, rear: r, north: n } = TODAY, [l, b, e] = UPPER;
    return [[w[0], 0], [30, 0], [30, -28.6], [k[2], -31.5], [k[2], k[1]], [r[0], r[1]], [n[0], n[1]], [-7.6, -32.2], [-16.6, -32.2], [-16.6, -38.2], upperPoint(e, b), upperPoint(l, b), upperPoint(l, 0), upperPoint(e, 0), [-23.2, -31.6], [-23.2, -22.8], [-17.4, -22.8], [-17.4, w[1]], [w[0], w[1]]];
  }
  const front: [number, number][] = year >= 1710 ? [[WING[0], WING[1]], [WING[0], 0]] : [[-7, 0]];
  return [...front, [30, 0], [30, -28.6], [39, -28.6], [39, -38.8], [27.2, -38.8], [27.2, -40.5], [1, -40.5], [1, -27.5], [-7, -27.5], ...(year >= 1710 ? [[-7, -8.6] as [number, number]] : [])];
}
