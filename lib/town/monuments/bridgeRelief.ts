import type { Facade, Plan } from '../../../src/world3d/landmarks/parts.ts';
import type { Detail } from '../build.ts';

/**
 * MNMC 827;E59, limestone. RAIZ 157751 gives the full stone, 190 ×
 * 117.5 × 38 cm. The embedded depth is unknown. Use the MNMC views
 * 1521.JPG and 2874.jpg alongside Coimbra 545 and leave the scroll and signature unlettered.
 */
export function bridgeRelief(f: Facade, u: number, y: number, detail: Detail) {
  const { kit, out } = f, w = 1.175 / 2;
  const at = (x: number, h: number, d: number) => f.at(u + x, y + h, d);
  kit.material = 'stoneOld';
  f.block(u - w, u + w, y - 0.95, y + 0.95, -0.07, 0.11);
  if (detail === 2) return;

  // A low bevel around the darker vine bed and the inner field.
  const bevel = (a: number, b: number, h: number, d: number, t: number) => {
    const ring = (r: number, z: number) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => at(i * (a + r), h + j * (b + r), z));
    const base = ring(t, d), edge = ring(0, d + t), inner = ring(-t, d);
    kit.material = 'stone';
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      kit.quad(base[i], base[j], edge[j], edge[i], out);
      kit.quad(edge[i], edge[j], inner[j], inner[i], out);
    }
  };
  kit.material = 'stoneDark'; f.panel(u - 0.55, u + 0.55, y - 0.89, y + 0.77, 0.114);
  bevel(0.555, 0.914, 0, 0.116, 0.03);
  kit.material = 'base'; f.block(u - 0.401, u + 0.401, y - 0.69, y + 0.654, 0.115, 0.14);
  bevel(0.412, 0.685, -0.018, 0.14, 0.027);
  kit.material = 'stone'; f.block(u - 0.54, u + 0.54, y + 0.754, y + 0.87, 0.11, 0.184);

  // Tapered ridges model folds, branching tendrils and limbs.
  type Knot = [number, number, number];
  const ridge = (path: Knot[], depth: number, rise: number) => {
    const rows = path.map(([x, h, r], i) => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(i + 1, path.length - 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], k = r / Math.hypot(dx, dy);
      return [at(x - dy * k, h + dx * k, depth), at(x, h, depth + rise), at(x + dy * k, h - dx * k, depth)];
    });
    for (let i = 1; i < rows.length; i++) for (const j of [0, 1]) {
      kit.quad(rows[i - 1][j], rows[i - 1][j + 1], rows[i][j + 1], rows[i][j], out);
    }
  };
  // Faceted low relief with a sloping perimeter, visible in raking light.
  const relief = (x: number, h: number, d: number, points: Plan, foot = 0.14) => {
    const rim = points.map(([a, b]) => at(x + a, h + b, d));
    kit.fan(rim, out);
    if (detail) return;
    const base = points.map(([a, b]) => at(x + a * 1.09, h + b * 1.09, foot));
    for (let i = 0; i < rim.length; i++) {
      const j = (i + 1) % rim.length;
      kit.quad(base[i], base[j], rim[j], rim[i], out);
    }
  };
  const oval = (x: number, h: number, d: number, r: number, height: number) => {
    const p = (i: number, k: number, z: number) => at(x + r * k * Math.cos(i * Math.PI / 4), h + height * k * Math.sin(i * Math.PI / 4), z);
    for (let i = 0; i < 8; i++) {
      kit.quad(p(i, 1, d - r), p(i + 1, 1, d - r), p(i + 1, 0.68, d), p(i, 0.68, d), out);
      kit.tri(p(i, 0.68, d), p(i + 1, 0.68, d), at(x, h, d + r * 0.24), out);
    }
  };
  for (const k of [-1, 1]) {
    const x = k * 0.241;
    kit.material = 'stone';
    relief(x, 0.135, 0.205, [[-0.083, 0.155], [-0.083, -0.081], [-0.061, -0.134], [0, -0.164], [0.061, -0.134], [0.083, -0.081], [0.083, 0.155]]);
    if (!detail) {
      // The five quinas are inside the border of seven castles.
      kit.material = 'stoneOld';
      for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1]]) {
        const c = u + x + a * 0.036, h = y + 0.118 + b * 0.054;
        f.panel(c - 0.012, c + 0.012, h - 0.018, h + 0.018, 0.21);
      }
      kit.material = 'base';
      for (const [a, b] of [[-1, 1], [0, 1], [1, 1], [-1, 0], [1, 0], [-0.73, -1], [0.73, -1]]) {
        const c = u + x + a * 0.067, h = y + 0.145 + b * 0.114;
        f.panel(c - 0.012, c + 0.012, h - 0.017, h + 0.017, 0.215);
      }
      // In 2874.jpg the foliage turns around hollow centres. Restore
      // the lost curls by rhythm, not the fractures in the museum piece.
      kit.material = 'stone';
      const curl = (x: number, h: number, rx: number, ry: number, sign: number) => {
        const path: Knot[] = [];
        for (let j = 0; j <= 7; j++) {
          const a = j * Math.PI / 3 - 0.6, scale = 1 - 0.095 * j;
          path.push([k * (x + sign * rx * scale * Math.cos(a)), h + ry * scale * Math.sin(a), j === 7 ? 0.006 : 0.015]);
        }
        ridge(path, 0.116, 0.043);
        ridge([[k * x, h - ry, 0.008], [k * (x - sign * rx * 0.63), h - ry * 0.71, 0.031],
          [k * (x - sign * rx), h, 0.002]], 0.126, 0.052);
      };
      for (let i = 0; i < 5; i++) curl(0.495, -0.624 + i * 0.287, 0.052, 0.155, i % 2 ? 1 : -1);
      curl(0.238, -0.799, 0.118, 0.069, 1);
      curl(0.441, -0.794, 0.106, 0.074, -1);

      // Four hanging roundels, much clearer on the plate in O Antiquario
      // Conimbricense, July 1841, than on the surviving upper edge.
      for (const [offset, r] of [[0.073, 0.036], [0.18, 0.049]]) {
        kit.material = 'stone';
        oval(k * offset, 0.591, 0.209, r, r * 1.17);
        kit.material = 'base';
        const rim = Array.from({ length: 8 }, (_, j) => {
          const a = j * Math.PI / 4, radius = r * (j % 2 ? 0.53 : 0.83);
          return at(k * offset + radius * Math.cos(a), 0.591 + radius * Math.sin(a), 0.186);
        });
        for (let j = 0; j < rim.length; j++)
          kit.tri(rim[j], rim[(j + 1) % rim.length], at(k * offset, 0.591, 0.235), out);
      }
      // Wreath over the throne and the two ends of the footrest.
      kit.material = 'stone';
      ridge([[k * 0.038, 0.58, 0.018], [k * 0.135, 0.545, 0.037], [k * 0.271, 0.62, 0.018], [k * 0.36, 0.61, 0.005]], 0.143, 0.054);
      ridge([[k * 0.07, -0.152, 0.01], [k * 0.134, -0.17, 0.027], [k * 0.149, -0.121, 0.01]], 0.211, 0.044);
      for (let j = -1; j <= 1; j++) {
        const x = j * 0.067;
        ridge([[x - k * 0.042, -0.157, 0.005], [x + k * 0.042, -0.1, 0.005]], 0.224, 0.009);
      }
    }
    // Two angels in front of two smaller attendants, holding the scroll.
    kit.material = 'stoneOld'; oval(k * 0.351, -0.088, 0.195, 0.033, 0.042);
    kit.material = 'stone';
    oval(k * 0.301, -0.117, 0.226, 0.039, 0.048);
    ridge([[k * 0.32, -0.15, 0.038], [k * 0.36, -0.285, 0.03], [k * 0.368, -0.56, 0.01]], 0.15, 0.071);
    ridge([[k * 0.33, -0.19, 0.019], [k * 0.319, -0.253, 0.027], [k * 0.303, -0.236, 0.019]], 0.237, 0.043);
  }

  // Carved mask at the centre of the bottom rail (RAIZ 2874.jpg).
  if (!detail) {
    kit.material = 'stone';
    relief(0, -0.806, 0.178, [[-0.085, 0.075], [-0.078, -0.029], [-0.04, -0.083],
      [0.04, -0.083], [0.078, -0.029], [0.085, 0.075]], 0.114);
    for (const k of [-1, 1]) {
      kit.material = 'stoneDark';
      oval(k * 0.037, -0.783, 0.187, 0.018, 0.012);
      kit.material = 'stone';
      ridge([[0, -0.788, 0.009], [k * 0.039, -0.754, 0.015], [k * 0.076, -0.769, 0.004]], 0.179, 0.024);
      ridge([[k * 0.022, -0.849, 0.008], [k * 0.085, -0.853, 0.021], [k * 0.157, -0.77, 0.009]], 0.147, 0.066);
    }
    ridge([[0, -0.773, 0.009], [0, -0.819, 0.021]], 0.181, 0.039);
    kit.material = 'stoneDark';
    ridge([[-0.037, -0.85, 0.004], [0, -0.842, 0.011], [0.037, -0.85, 0.004]], 0.18, 0.012);
  }

  // Seated Virgin on a small ledge, mantle falling either side of the knees.
  kit.material = 'stone'; f.block(u - 0.15, u + 0.15, y - 0.163, y - 0.093, 0.14, 0.223);
  relief(-0.02, 0.19, 0.219, [[-0.094, -0.27], [0.133, -0.27], [0.109, 0.146], [0.046, 0.234], [-0.046, 0.234], [-0.11, 0.105]]);
  oval(-0.032, 0.46, 0.264, 0.052, 0.076);
  for (const k of [-1, 1]) {
    ridge([[-0.032, 0.55, 0.013], [-0.032 + k * 0.062, 0.514, 0.022], [-0.032 + k * 0.067, 0.43, 0.018], [-0.032 + k * 0.088, 0.353, 0.008]], 0.205, 0.058);
    ridge([[k * 0.103, 0.307, 0.027], [k * 0.111, 0.185, 0.043], [k * 0.026, 0.14, 0.017]], 0.22, 0.056);
  }
  kit.material = 'base';
  for (let j = -2; j <= 2; j++) ridge([[j * 0.04, 0.148, 0.018], [j * 0.038, 0.074, 0.025], [j * 0.051, -0.076, 0.014]], 0.22, 0.048);
  kit.material = 'stone';
  oval(0.074, 0.345, 0.265, 0.038, 0.051);
  ridge([[0.074, 0.304, 0.036], [0.087, 0.218, 0.045], [0.026, 0.185, 0.025]], 0.24, 0.052);
  if (!detail) {
    // Folded hem over the knees and the child's two legs, seen in 1521.JPG.
    for (const k of [-1, 1]) {
      kit.material = 'stone';
      ridge([[0, -0.022, 0.009], [k * 0.052, -0.048, 0.016], [k * 0.083, -0.002, 0.012],
        [k * 0.119, -0.069, 0.007]], 0.255, 0.025);
      ridge([[0.075 + k * 0.026, 0.234, 0.016], [0.042 + k * 0.039, 0.213, 0.021],
        [0.02 + k * 0.034, 0.164, 0.01]], 0.265, 0.034);
      kit.material = 'base';
      ridge([[k * 0.109, 0.47, 0.008], [k * 0.139, 0.407, 0.021],
        [k * 0.151, 0.205, 0.014], [k * 0.131, 0.038, 0.007]], 0.144, 0.057);
    }
  }
  // A bowed parchment with turned lips, no reproduction of the inscription.
  kit.material = 'marble';
  for (let j = 0; j < 8; j++) {
    const scroll = (i: number, h: number) => {
      const t = i / 4 - 1;
      return at(0.343 * t + h * 0.019, h * 0.185 - 0.418 + 0.006 * t * t, 0.23 + 0.022 * t * t + (Math.abs(h) > 0.95 ? 0.019 : 0));
    };
    for (const [a, b] of [[-1, -0.91], [-0.91, 0.91], [0.91, 1]]) kit.quad(scroll(j, a), scroll(j + 1, a), scroll(j + 1, b), scroll(j, b), out);
  }
}
