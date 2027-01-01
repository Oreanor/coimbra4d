import { v3, type MeshKit, type Detail, type Ground } from './modernParts.ts';

const UP = v3(0, 1, 0);
const TAU = Math.PI * 2;
type Point = [number, number];

/**
 * The court slopes towards the Mondego. Keep even the curved borders on the
 * survey plane. The palace, the plan of 1873 and the statue use the same frame.
 */
export function escolas(kit: MeshKit, yard: Ground, detail: Detail, year: number) {
  const at = (x: number, z: number, h: number) => v3(x, yard(x, z) + h, z);
  const strip = (x: number, z: number, a: number, b: number, width: number, h: number, material: string) => {
    const k = width / (2 * Math.hypot(a - x, b - z)), u = (b - z) * k, v = (x - a) * k;
    kit.material = material;
    kit.quad(at(x - u, z - v, h), at(x + u, z + v, h), at(a + u, b + v, h), at(a - u, b - v, h), UP);
  };
  const arc = (x: number, z: number, radius: number, thick: number, high: number, matter: string, from = 0, to = TAU, n = detail ? 10 : 24) => {
    const p = (i: number, r: number) => {
      const t = from + (to - from) * i / n;
      return at(x + r * Math.cos(t), z + r * Math.sin(t), high);
    };
    kit.material = matter;
    for (let i = 0; i < n; i++) {
      if (thick === radius) kit.tri(at(x, z, high), p(i, radius), p(i + 1, radius), UP);
      else kit.quad(p(i, radius), p(i + 1, radius), p(i + 1, radius - thick), p(i, radius - thick), UP);
    }
  };

  const modern = year >= 2012;
  strip(2.05, -100.4, 2.05, 2.4, 66.1, 0.05, modern ? 'gravel' : 'sand');
  if (detail === 2) return;
  strip(-26.6, -94, -26.6, 2.4, 4, 0.09, modern ? 'setts' : 'paving');
  // It runs along the wall, which stands a little askew.
  strip(29.3, -88, 32.7, 2.4, 5.2, 0.09, modern ? 'setts' : 'paving');

  if (modern) {
    // The paths of 2012 fan out from particular doors (BB Arquitectos and
    // Gonçalo Byrne, photographs by Fernando Guerra). Their junctions are
    // deliberately off-axis. The broader apron runs under the Via Latina.
    strip(1.9, -94, 1.9, -82, 60.2, 0.1, 'setts');
    strip(0.9, -4.7, 0.9, 2.4, 62.8, 0.105, 'setts');
    const paths = [
      [-26.6, -78.6, 30.5, -81.8], [-26.6, -78.6, 30.5, -70],
      [-26.6, -62, 30.5, -81.8], [-26.6, -33, 30.5, -81.8],
      [-26.6, -62, 30.5, -41.7], [-26.6, -55.4, 30.5, -59],
      [-26.6, -45.4, 30.5, -51.4], [-26.6, -35.6, 30.5, -42.6],
      [-26.6, -34.8, 30.5, -19.3], [-26.6, -25.3, 30.5, -35.5],
      [-26.6, -17.3, 30.5, -8.7], [-26.6, -9.5, 30.5, -28],
      [-26.6, -6.8, 30.5, -5.8],
    ];
    for (const [i, [x, z, a, b]] of paths.entries()) {
      // The stone bands run through the gravel, without a kerb.
      strip(x, z, a, b, 2.05, 0.064 + i * 0.002, 'setts');
    }
    if (!detail) for (const x of [-24.68, 28.6]) strip(x, -82, x, -4.7, 0.16, 0.11, 'kerb');
    return;
  }

  if (year < 1870 || year >= 1945) return;
  // Planta do Pátio, 1873 (coimbra-335). The beds of 1934 have the same axes.
  // Box and individual trees follow these beds in data/greens.json.
  const cx = 1.5, cz = -48;
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const q = (x: number, z: number, y: number) => at(cx + a * x, cz + b * z, y);
    const start = Math.asin(3 / 10.5), n = detail ? 3 : 6;
    const edge: Point[] = [];
    for (let i = 0; i <= n; i++) {
      const t = start + (Math.PI / 2 - 2 * start) * i / n;
      edge.push([10.5 * Math.cos(t), 10.5 * Math.sin(t)]);
    }
    edge.push([3, 34.4], [19, 34.4], [20, 33.4], [20, 3]);
    for (const [i, [x, z]] of edge.entries()) {
      const [u, v] = edge[(i + 1) % edge.length];
      kit.material = year < 1925 ? 'lawn' : 'pathSand';
      kit.tri(q(14, 23, 0.136), q(x, z, 0.136), q(u, v, 0.136), UP);
      if (!detail) strip(cx + x * a, cz + z * b, cx + u * a, cz + v * b, 1.5, 0.142, 'kerb');
    }
    const x = cx + a * 11.5, z = cz + b * 18.6;
    if (year >= 1925) {
      // Scalloped beds edged with dark box, separated by light gravel
      // (alta-279 and alta-380, looking across from the observatory).
      const bed = (u: number, v: number, rx: number, rz: number, lobes: number) => {
        const n = detail ? 6 : lobes ? 24 : 12;
        const p = (i: number, r: number) => {
          const t = TAU * i / n, d = (1 + (lobes ? 0.19 * Math.cos(lobes * t) : 0)) * r;
          return q(u + rx * d * Math.cos(t), v + rz * d * Math.sin(t), 0.186);
        };
        for (let i = 0; i < n; i++) {
          kit.material = lobes ? 'lawn' : 'bedEarth';
          kit.tri(q(u, v, 0.24), p(i, 0.89), p(i + 1, 0.89), UP);
          kit.material = 'hedge';
          kit.quad(p(i, 0.89), p(i + 1, 0.89), p(i + 1, 1), p(i, 1), UP);
        }
      };
      bed(11.5, 18.6, 6, 6.8, 4);
      bed(13.9, 8, 3.8, 2.85, 0);
      bed(11.5, 28.9, 3.38, 3.2, 0);
      if (!detail) for (const u of [6.8, 16.2]) bed(u, 30.9, 1.56, 1.68, 0);
      continue;
    }
    arc(x, z, 5.2, 5.2, 0.15, 'bedEarth');
    arc(x, z, 5.35, 0.55, 0.18, 'hedge');
    if (detail) continue;
    arc(x, z, 4.32, 4.32, 0.16, 'lawn');
    // Quarter-circles at the three free corners of each bed.
    for (const [u, v, dx, dz] of [[20, 3, -a, b], [3, 34.4, a, -b], [20, 34.4, -a, -b]]) {
      const mid = Math.atan2(dz, dx);
      arc(cx + a * u, cz + b * v, 6.42, 0.54, 0.19, 'hedge', mid - TAU / 8, mid + TAU / 8, 7);
    }
  }
  if (year >= 1925) {
    arc(cx, cz, 1.75, 1.75, 0.14, 'bedEarth');
    return;
  }
  arc(cx, cz, 4.35, 4.35, 0.14, 'bedEarth');
  arc(cx, cz, 4.41, 0.24, 0.16, 'kerb');
  arc(cx, cz, 4.08, 0.43, 0.23, 'hedge');
  for (let i = 0; i < 8; i++) {
    const t = i * TAU / 8;
    arc(cx + 2.63 * Math.cos(t), cz + 2.63 * Math.sin(t), 0.86, 0.86, 0.19, 'leaf', 0, TAU, detail ? 5 : 10);
  }
}
