import { gardenSteps, portal, routes, threshold } from './cruzAccess.ts';
import { gateWalks, mangaWalks, onWalk, WALK_DEPTH } from './cruzArcades.ts';

// Metres from the forum, then the common Santa Cruz frame (medievalVolumes).
const a = 261.25 * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a);
export function cruzLocal(east: number, south: number) {
  const dx = east + 277.1, dz = south + 201.8;
  return [dx * oz - dz * ox, dx * ox + dz * oz] as const;
}

// Clip only the terrain inside the masonry, where a coarse DEM triangle
// can otherwise intersect a gallery. The renderer and camera use the same
// bounds. Never lower the street on the other side of a retaining wall.
const courts = [
  ...routes.map(([from,to,[l,t,r,b],h]) => [from,to,l,t,r,b,h]),
  // first year, end (exclusive), local west/north bounds, opposite corner, paving
  [1160, 1517, -35, -64.5, -7.2, -37.2, 20.23],
  [1517, 3000, -43.2, -70.1, -5.8, -37.2, 20.22],
  [1530, 1876, -38.5, -26.4, -21.2, -10.2, 20.45],
  [1535, 1888, -43, -118.9, -4.1, -83.5, 24.075],
  [1888, 1935, -38.85, -118.9, -4.1, -83.5, 24.075],
  [1888, 1935, -40.55, -118.9, -38.85, -116.8, 24.075],
  ...[...gateWalks, ...mangaWalks].map(a => {
    const b = a.edge + a.outward * WALK_DEPTH;
    const u = Math.min(a.edge, b), v = Math.max(a.edge, b);
    const gate = gateWalks.includes(a);
    return [gate ? 1530 : 1535, gate ? 1876 : a === mangaWalks[0] ? 1888 : 1935,
      ...(a.axis === 'x' ? [u, a.start, v, a.end] : [a.start, u, a.end, v]), gate ? 20.45 : 24.075];
  }),
];
export function cruzInterior(east: number, south: number, year: number) {
  if (year < 1160 || east < -282 || east > -145 || south < -282 || south > -188) return false;
  const [x,z] = cruzLocal(east,south);
  return courts.some(([from,to,l,t,r,b]) => year >= from && year < to && x >= l && x <= r && z >= t && z <= b);
}
export const cruzGroundClip = `
  if (uCourtYear >= 1160.0 && vWorld.y > 19.2) {
    vec2 deltaCruz = place - FORUM_AT + vec2(277.1, 201.8);
    if (abs(deltaCruz.x - 64.0) < 70.0 && abs(deltaCruz.y + 32.0) < 42.0) {
      vec2 c = vec2(dot(deltaCruz, vec2(${oz}, ${-ox})), dot(deltaCruz, vec2(${ox}, ${oz})));
      ${courts.map(([from,to,l,t,r,b,h]) => `if (uCourtYear >= ${from}.0 && uCourtYear < ${to}.0 && vWorld.y >= ${(h-.02).toFixed(3)}
        && c.x >= ${(l-.12).toFixed(3)} && c.x <= ${(r+.12).toFixed(3)} && c.y >= ${(t-.12).toFixed(3)} && c.y <= ${(b+.12).toFixed(3)}) discard;`).join('\n')}
    }
  }`;

/** Local cut below the fine masonry. Blend into the existing DEM at the
 * edges. Never raise a street or change the ground beyond the precinct. */
export function cruzSubsoil(east: number, south: number, year: number, height: number) {
  const [x, z] = cruzLocal(east, south);
  let y = height;
  const cut = (distance: number, bed: number, falloff: number) => {
    if (distance < falloff && y > bed) y = bed + (y - bed) * Math.max(0, distance / falloff);
  };
  if (year >= 1533) {
    const u = Math.abs(x + 23.6), v = Math.abs(z + 101.3);
    const [w, d] = year < 1957 ? [15.25, 16.5] : [11.3, 13.5];
    cut(Math.min(Math.max(u - 5, v - d), Math.max(v - 5, u - w)), year >= 1957 ? 22.05 : 23.1, 8);
  }
  if (year >= 1517) cut(Math.max(Math.abs(x + 24.71), Math.abs(z + 53.875)) - 12.5, 19.9, 4);
  if (year >= 1507 && z > -20) {
    // On the south and west a coarse cell also supports Martins de Carvalho
    // and Visconde da Luz. Fade the excavation before reaching either road.
    cut(Math.hypot((x - 0.49) * 0.98, z + 1.2) - 6, year >= 1858 ? 17.15 : 18.1, 4.1);
    const weight = Math.max(0, Math.min(1, (6 - x) / 7, (7 - z) / 5));
    return height + weight * (y - height);
  }
  return y;
}

/** The same x,z has two floors. The stair itself has only one. */
export function cruzGallery(east:number,south:number,year:number,from:number|null) {
  if (year<1522 || from==null || from<25.1 || east< -255 || east> -180 || south< -269 || south> -200) return null;
  const [x,z]=cruzLocal(east,south);
  return x>=-43.2 && x<=-8.75 && z>=-70.1 && z<=-37.2 &&
    Math.max(Math.abs(x+24.71),Math.abs(z+53.875))>13 ? 25.55 : null;
}

/** Walking levels on the raised courts. The caller retains higher terrain. */
export function cruzLevel(east: number, south: number, year: number): number | null {
  if (year < 1160 || east < -294 || east > -148 || south < -282 || south > -188) return null;
  const [x, z] = cruzLocal(east, south);
  for (const [from,to,c,h] of routes) {
    if (year >= from && year < to && x >= c[0] && z >= c[1] && x <= c[2] && z <= c[3])
      return year >= 1876 && year < 1993 && c === portal
        ? 19.34 + Math.max(0,Math.ceil((z+.75)/.4))*.14 : threshold(c,x,z,h);
  }
  if (year < 1517 && Math.abs(x+13.41)<.91 && z >= -34.96 && z < -33.21)
    return 20.32 - .16 * Math.floor((z+34.96)/.35);
  if (year>=1888 && Math.abs(z+101.3)<1.02 && x>=-57.05 && x<-34.8)
    for (const [a,b,h] of gardenSteps(year)) if(x>=a && x<b) return h;
  if (year>=1530 && year<1860 && z>=-5.05) {
    const radius = Math.hypot(x+23.25,z+5.2);
    if (radius<=1.95) return 20.62;
    if (radius<=2.25) return 20.45;
    if (radius<=2.55) return 20.28;
  }
  // MONASTERY.gate floor plus the 5 cm flagstones in santaCruzRanges.
  if (year >= 1530 && year < 1876 && ((x >= -38.5 && x <= -21.2 && z >= -26.4 && z <= -10.2) ||
      gateWalks.some(a => onWalk(x, z, a)))) return 20.45;
  if (year >= 1507 && z >= 0 && z < 6.32 && Math.abs(x) < 8) {
    if (year >= 1858 && year < 1993 && Math.abs(x - 0.29) < 2.1 && z > 3.8)
      return 19.2 + Math.min(8, Math.floor((z - 3.8) / 0.35 + 1)) * 1.09 / 8;
    return 19.2;
  }
  if (year < 1517) {
    if (x < -35 || x > -7.2 || z < -64.5 || z > -37.2) return null;
    return x < -31.8 || x > -10.4 || z < -61.3 || z > -40.4 ? 20.32 : 20.23;
  }
  if (x > -43.2 && x < -5.8 && z > -70.1 && z < -37.2) {
    const u = x + 24.71, v = z + 53.875;
    const edge = Math.max(Math.abs(u), Math.abs(v));
    if (edge >= 12.5 && edge <= 13.05 && u - v <= 19.8) return 20.49;
    if (edge >= 12.16 && edge < 12.5 && u - v <= 19.8) return 20.355;
    return Math.max(Math.abs(u), Math.abs(v)) > 12.5 || u - v > 19.8 ? 20.3 : 20.22;
  }
  if (year < 1533) return null;
  if (year >= 1888 && year < 1935 && x >= -40.55 && x <= -38.85 && z >= -118.9 && z <= -116.8) return 24.075;
  if (year >= 1535 && year < 1935 && mangaWalks.some((a,i) => (i || year < 1888) && onWalk(x,z,a))) return 24.075;
  const u = Math.abs(x + 23.6), v = Math.abs(z + 101.3);
  if (year >= 1935 && u <= (year < 1957 ? 15.25 : 11.3) && z >= (year < 1957 ? -84.8 : -87.8) && z <= -83.5) return 24.1;
  if (year >= 1535 && year < 1935 && x > (year < 1888 ? -43 : -38.85) && x < -4.1 &&
      z > -118.9 && z < -83.5 && (u > 15.25 || v > 16.5)) return 24.075;
  if (u > (year < 1957 ? 15.25 : 11.3) || v > (year < 1957 ? 16.5 : 13.5)) return null;
  const r = Math.hypot(u, v), d = Math.max(u, v);
  if (r <= 3.08 || (Math.abs(u - v) < 0.77 && r < 5.3)) return 25.17;
  if (Math.min(u, v) <= 1.1) return d >= 5 ? 24.16 : 24.1 + Math.min(7, Math.ceil((5 - d) / 0.3)) * 1.07 / 7;
  return 24.1;
}
