import type { P } from '../city.ts';
import type { Builder } from '../build.ts';
import { facade, v3, type MeshKit, type Detail, type Ground } from './modernParts.ts';

// Figure 5.50 in Constantino, placed by the five corners of the union building,
// theatre and kitchen. Only the long pond was built. Narrow the uphill end
// by about four metres to meet the coarse bank without lowering the road.
export const AAC_WATER = 67.3;
export const AAC_POND: P[] = [
  [374.3,17.4], [374.2,18.3], [373.5,18.95], [372.4,19.1], [371,18.4],
  [368,16.57], [366,15.07], [363.9,14.2], [362.5,13.65], [361.56,12.97],
  [360.97,12.12], [360.74,11.24], [360.9,10.08], [361.43,8.89], [362.37,7.94],
  [363.45,7.4], [364.69,7.33], [365.93,7.78], [367.3,8.97], [369.1,11.7],
  [371.4,14.25], [373.3,15.98],
];

const UP = v3(0, 1, 0);

// Curbs, paths and benches are surveyed in the town's east/south axes.
// Keep the water level even while the paths climb towards Oliveira Matos.
function pond(kit: MeshKit, ground: Ground, x0: number, z0: number, level: number, detail: Detail) {
  const rim = AAC_POND.map(([x, z]) => [x - x0, z - z0] as const);
  const mid = v3(365 - x0, level, 12.1 - z0);
  const at = (i: number, off = 0, dh = 0) => {
    const [x, z] = rim[i % rim.length];
    const [a, b] = rim[(i + rim.length - 1) % rim.length], [c, d] = rim[(i + 1) % rim.length];
    const l = Math.hypot(d - b, c - a);
    return v3(x + off * (d - b) / l, level + dh, z - off * (c - a) / l);
  };
  for (let i = 0; i < rim.length; i++) {
    kit.material = 'water';
    kit.tri(mid, at(i), at(i + 1), UP);
    const p = at(i, 0.25, 0.1), q = at(i + 1, 0.25, 0.1);
    kit.material = 'kerb';
    kit.quad(at(i), at(i + 1), at(i + 1, 0, 0.1), at(i, 0, 0.1), mid.clone().sub(p));
    kit.quad(at(i, 0, 0.1), at(i + 1, 0, 0.1), q, p, UP);
    const park = (j: number) => {
      const paved = j >= 14 && j < rim.length;
      const v = at(j, paved ? 3.6 : 2.1);
      v.y = ground(v.x, v.z) + (paved ? 0.14 : -0.02);
      return v;
    };
    kit.material = i >= 14 ? 'setts' : 'lawn';
    kit.quad(p, q, park(i + 1), park(i), UP);
  }
  if (detail === 2) return;
  // Small stepping surfaces. Repairs are documented by RUC in 2026,
  // but the exact shapes of the new islands are not recorded.
  for (const [x, z, r] of [[363.55, 11.6, 0.86], [365.6, 12.35, 0.71]]) {
    const island = (h: number) => Array.from({ length: 8 }, (_, j) => v3(x - x0 + r * Math.cos(j * Math.PI / 4), level + h, z - z0 + r * 0.8 * Math.sin(j * Math.PI / 4)));
    kit.material = 'limeGrey';
    kit.loft(island(-0.15), island(0.13), [false, true]);
  }
}

export const academicGarden: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at;
  const here = ([x, z]: P, dh = 0) => v3(x - x0, ground(x - x0, z - z0) + dh, z - z0);
  const lerp = ([x, z]: P, [u, v]: P, t: number): P => [x + t * (u - x), z + t * (v - z)];
  const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // Use short strips in both directions. A single fan cuts through the
  // slopes along the terrace and at the bottom of the TAGV service stair.
  const patch = (key: string, a: P, b: P, c: P, d: P, h: number) => {
    const step = [2.4, 4.5, 8][detail];
    const nx = Math.ceil(Math.max(dist(a, b), dist(c, d)) / step);
    const nz = Math.ceil(Math.max(dist(a, d), dist(b, c)) / step);
    const vertex = (i: number, j: number) => here(lerp(lerp(a, b, i / nx), lerp(d, c, i / nx), j / nz), h);
    kit.material = key;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      kit.quad(vertex(i, j), vertex(i + 1, j), vertex(i + 1, j + 1), vertex(i, j + 1), UP);
    }
  };
  const walk = (path: P[], width: number, h: number, key = 'setts') => {
    const edges = path.map(([x, z], i) => {
      const [x0, z0] = path[Math.max(0, i - 1)], [x1, z1] = path[Math.min(i + 1, path.length - 1)];
      const k = width / (2 * Math.hypot(x1 - x0, z1 - z0));
      return [-1, 1].map(s => [x + s * (z1 - z0) * k, z - s * (x1 - x0) * k] as const);
    });
    for (let i = 1; i < edges.length; i++) patch(key, edges[i - 1][0], edges[i][0], edges[i][1], edges[i - 1][1], h);
  };
  const rail = (path: P[], spacing: number, height: number, chain = false) => {
    for (let j = 1; j < path.length; j++) {
      const a = path[j - 1], b = path[j], n = Math.ceil(dist(a, b) / spacing);
      const at = (i: number, dh: number) => here(lerp(a, b, i / n), dh);
      for (let i = 0; i < n; i++) {
        const post = at(i, 0), next = at(i + 1, 0);
        const middle = at(i + 0.5, height - (chain ? 0.32 : 0.09));
        kit.material = chain ? 'iron' : 'timber';
        kit.box(post.x, post.z, post.y - 0.24, post.y + height + 0.11, 0.054, 0.054);
        if (j === path.length - 1 && i === n - 1) kit.box(next.x, next.z, next.y - 0.2, next.y + height + 0.11, 0.054, 0.054);
        kit.material = chain ? 'iron' : 'timberPale';
        kit.beam(at(i, height), middle, 0.034, 0.034, UP);
        kit.beam(middle, at(i + 1, height), 0.034, 0.034, UP);
      }
    }
  };

  // The garden in 2026 retains the lawn. Calçada now occupies the bar
  // forecourt, including the former path under the long rehearsal pergola.
  const lift = [0.092, 0.14, 0.2][detail];
  patch('lawn', [376,-14.5], [405.6,-14], [396,16.9], [374.7,15.8], lift);
  patch('lawn', [374.7,15.8], [396,16.9], [380,34.8], [372.8,25], lift);
  patch('lawn', [405.6,-14], [418.4,-3.3], [396,16.9], [396,16.9], lift);
  patch('lawn', [376,-14.5], [374.7,15.8], [362.4,2.1], [365.3,-4.8], lift);
  patch('setts', [372,-25.5], [389.6,-50.5], [418.4,-32.1], [407.2,-13.6], lift + 0.043);
  patch('setts', [371.3,-25.4], [407.2,-13.6], [386.4,-14.3], [375.4,-16.3], lift + 0.043);
  const path = lift + 0.085;
  walk([[368.8,-26.4],[374,-23],[388,-17.5],[403,-14],[411.9,-12.1]], 1.86, path);
  walk([[385.8,-15.7],[383.6,-8.7],[381.5,-1.2],[377.7,9.3],[374.4,16.5],[381.5,22.9],[386.5,26.8]], 1.6, path + 0.02);
  walk([[384.2,-16.6],[377.6,-10.9],[371.5,-4],[365.1,-1.5],[357.6,1.8]], 1.88, path);
  walk([[417.5,-5.7],[412.4,2.2],[401.7,12.2],[390.3,22.3],[386.5,26.8],[382.1,34.4],[383.75,37.65]], 2.4, path, 'paving');
  walk([[412,-14.1],[414,-9.6],[419.5,-3.6],[426.4,2.5],[431.6,8.5]], 2.7, path + 0.012);
  // Paved seating at the head of the pond. The retaining wall is separate
  // from the buildings. Only the colour fields of the clubs panel are shown.
  patch('setts', [353.1,7.8], [355.5,-6.6], [366.7,-1.6], [362.1,6.8], lift + 0.05);
  walk([[360.5,4.2],[366.2,6.6],[371.4,12.4],[374.8,17.1]], 2.6, path + 0.012);
  pond(kit, ground, x0, z0, AAC_WATER - (it.floor ?? 68), detail);
  const wall = here([354.6, 0.2]);
  const mural = facade(kit, wall.x, wall.z, 0.98744, 0.158);
  kit.material = 'concrete';
  mural.block(-6.48, 6.48, wall.y - 2, wall.y + 3.9, -0.46, 0.05);
  kit.material = 'limeGrey';
  kit.quad(mural.at(6.48, wall.y - 2, -0.46), mural.at(-6.48, wall.y - 2, -0.46),
    mural.at(-6.48, wall.y + 3.9, -0.46), mural.at(6.48, wall.y + 3.9, -0.46), mural.out.clone().negate());
  kit.material = 'azulejo';
  mural.panel(-6.21, 6.21, wall.y + 0.38, wall.y + 3.62, 0.075);
  if (detail === 2) return;
  for (let i = 0; i < 12; i++) {
    const x = -6.21 + i * 1.035;
    kit.material = ['azulejoWhite', 'limeSmoke', 'azulejoBlue', 'iron'][i % 4];
    mural.panel(x + 0.02, x + 1, wall.y + (i % 2 ? 0.47 : 1.95), wall.y + (i % 2 ? 1.4 : 3.5), 0.093);
  }
  // The small benches stand along the paved bank, clear of the walk.
  const bench = (x: number, z: number, nx: number, nz: number) => {
    const p = here([x, z], 0.15), b = facade(kit, p.x, p.z, nx, nz);
    kit.material = 'stone';
    for (const u of [-0.82, 0.82]) b.block(u - 0.09, u + 0.09, p.y - 0.5, p.y + 0.38, -0.25, 0.25);
    kit.material = 'limeGrey';
    b.block(-1.22, 1.22, p.y + 0.38, p.y + 0.48, -0.27, 0.28);
    b.block(-1.22, 1.22, p.y + 0.5, p.y + 0.89, -0.28, -0.19);
  };
  bench(356.1, 3.65, 0.94, 0.341);
  bench(357.1, -0.24, 0.94, 0.341);
  bench(361.3, 0.78, -0.26, 0.966);
  bench(365.12, 3.11, -0.6, 0.8);
  if (!detail) {
    rail([[378.2,-13.6],[382.1,-13.9]], 2.5, 0.56);
    rail([[387,-13.1],[394.3,-12.9],[401.1,-12.5],[407.1,-9.3],[411.65,-4.4]], 3.05, 0.56);
    rail([[410.35,-1.65],[399,7.8],[385.4,20.9],[382.7,20.65],[376.3,16.06],[380,7.6],[384.5,-6.7]], 3.3, 0.56);
    rail([[427.7,2.04],[424.9,4.3]], 4, 0.89, true);
  }
};
