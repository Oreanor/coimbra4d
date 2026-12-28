// How each old plan lies on the ground: pairs of a point on the picture (pixels, y down) and the same corner today, in metres from the
// forum (x east, z SOUTH). A similarity (one scale, one turn) laid through them; `off` says how far the pairs miss it, m.
// The pairs are those of sites/coimbra-timeline/fit (baed3.py, alarcao.py) and of magne2.py, measured there against points left out.
const P = (list) => list.map(([a, b, x, z]) => ({ from: [a, b], to: [x, z] }));
export const SHEETS = {
  // J. C. Magne, "Mapa da Alta de Coimbra", after 1777 (Museu Nacional Machado de Castro): the corners of 8 buildings, 3–4 m off
  magne: P([[463, 598, 274.2, -18], [540, 650, 178.9, -1.1], [498, 723, 163, -71.6], [421, 680, 240, -88.5], [527, 711, 155.2, -46.6], [463, 826, 131.9, -155.3], [625, 767, 61.7, -26.1], [506, 784, 125.1, -109.9], [539, 800, 98.2, -103.9], [574, 819, 63.1, -94.8], [553, 852, 57.2, -122.1],
    [597, 332, 331.2, 237.3], [690, 337, 272.4, 286], [689, 411, 226.4, 231.8], [594, 400, 288.4, 185], [840, 799, -88.8, 74.4], [857, 814, -110.2, 76.2], [846, 832, -111.6, 56.2], [826, 817, -90.6, 54.4], [815, 682, -6.7, 132.6], [706, 819, -17.6, -15.7], [731, 781, -11.7, 23.9], [779, 823, -66.4, 23.9], [819, 788, -73.7, 70.8],
    [963, 654, -85.6, 231.8], [928, 634, -50.5, 224.1], [999, 765, -170, 184.5], [968, 595, -59.6, 275.5], [1029, 832, -229.7, 164.9]]),
  // Baedeker's plan of 1901 (Wagner & Debes, 1:9000): 5 m off in the upper town, 10–20 at Santa Cruz and S. Bento, worse at the edges
  baedeker: P([[549.5, 521.25, -112.3, 129.7], [639.5, 512.5, 2.7, 113.2], [653.75, 597.5, 27.1, 226.6], [631.75, 527.5, -6.2, 133.1], [590, 534.5, -69.3, 141.9], [676.75, 321.25, 36.6, -134.5], [747.5, 308, 131.8, -154.9], [763.75, 388, 154.8, -46.8], [774.5, 375.5, 162.7, -71.2],
    [832.5, 363.25, 239.3, -88.5], [768.25, 308.75, 159.3, -146.2], [803.75, 368, 202.9, -99.2], [838.75, 571.25, 287.7, 185], [887.5, 612.5, 330.8, 236.1], [845, 649.5, 271.8, 285.3], [799.5, 598.75, 225.7, 231.7], [426.25, 272, -272.9, -193.3], [428.75, 222.5, -281.8, -257.1]]),
  // Alarcão 2021, Portvgalia 42, fig. 5 (the picture brought to 2332 px across): 8 m off
  alarcao: P([[1319, 778, -110.2, 35.8], [1043, 293, -258, -204.4], [937, 616, -301.8, -45.8], [869, 890, -330.4, 92.2], [1602, 610, 28, -49.8], [1621, 714, 45.3, -2.4], [1024, 768, -271.7, 21.2], [1994, 967, 221.9, 124.4], [2068, 978, 258.5, 139.9]]),
  // Mantas, 1CHI vol. 2, fig. 6: the Almedina gate, the keep, the five-sided tower
  mantas: P([[356, 376, -272.3, 16.7], [966, 497, 221.9, 124.4], [1011, 515, 258.5, 139.9]]),
  // the plots of the Alta that was pulled down, 1942 (Rosmaninho 2006, fig. 110), at 1746 px across
  plots: P([[1204, 690, 178.9, -1.1], [1100, 337, 163, -71.6], [1493, 220, 240, -88.5], [1056, 453, 155.2, -46.6], [512, 1920, 27.1, 226.6]]),
  // the whole town with its houses, about 1875-1885: it has the iron bridge and the market, not yet the avenida (Centro Português de Fotografia, negative by
  // Alvão, CC BY-SA 4.0; images/portugal/c1870-1930-plan-of-coimbra-photographed-portugal-591.jpg, upside down as it is kept): 3 m off, worst 8
  alvao: P([[493.5, 632, 36.6, -135.2], [401.5, 656.5, 131.9, -155.7], [372.5, 550.5, 155.2, -46.7], [467, 526.5, 61.7, -26.2], [364, 576, 163, -71.8], [633.5, 365, -112.5, 130.2], [517, 386, 2.9, 113.8], [192, 281, 331, 236.7], [247.5, 229, 272.1, 285.7], [814, 746, -283.1, -257.9], [145.5, 141.5, 364, 367]]),
  // the same sheet laid by the lower town alone, where the first fit is 5–8 m off: 2.5 m, worst 5
  alvaoLow: P([[940.7, 889, -396.2, -405.6], [936.5, 883.2, -393.4, -401.1], [809.3, 882.8, -266.6, -397], [839.4, 395, -314, 89], [857.2, 502.1, -330.5, -18], [855.1, 473.9, -329, 10], [814, 746, -283.1, -257.9], [895.4, 324.4, -381, 158], [709, 579.5, -183.2, -89.1], [753.8, 581.9, -225.1, -94.6]]),
  // J. Cecílio da Costa's plan of the town, 1893, at 2576 px across
  costa: P([[1707, 285, 288.4, 185], [1808, 283, 331.2, 237.3], [1812, 385, 272.4, 286], [1718, 388, 226.4, 231.8], [950, 580, -272.9, -193.3], [868, 553, -281.8, -257.1]]),
  // J. Baptista Lopes, town plan of 1934, 1:1000, sheet 11 (Praça da República, the Lyceum, Celas), at 885 px across: street crossings, 4 m off, worst 8
  y1934: P([[262.5, 1032.5, 663, 107], [431, 1030, 824, 111], [709.2, 424.8, 1133, -446], [696.8, 432, 1121, -452], [713.4, 283.8, 1146, -588], [725.8, 154.3, 1172, -708], [235, 702.5, 657, -225], [103, 888, 512, -47], [619, 410, 1052, -473]]),
  // I. E. Baptista's plan of 1845 (redrawn), 830 px across: the sheet is out of shape
  baptista: P([[600, 852, 230, 185], [648, 893, 300, 290], [437, 440, -277, -225], [582, 578, 61.7, -120], [672, 600, 200, -100], [490, 712, -6.7, 132.6], [465, 795, -10, 236]]),
};
/** The least-squares similarity: `there` from the picture to the ground, `back` from the ground to the picture. */
export function laid(pairs) {
  const n = pairs.length, mean = (k, i) => pairs.reduce((s, p) => s + p[k][i], 0) / n, a = [mean('from', 0), mean('from', 1)], b = [mean('to', 0), mean('to', 1)];
  let re = 0, im = 0, all = 0;
  for (const { from, to } of pairs) { const x = from[0] - a[0], y = from[1] - a[1], u = to[0] - b[0], v = to[1] - b[1]; re += u * x + v * y; im += v * x - u * y; all += x * x + y * y; }
  re /= all; im /= all;
  const there = ([x, y]) => [b[0] + re * (x - a[0]) - im * (y - a[1]), b[1] + im * (x - a[0]) + re * (y - a[1])], q = re * re + im * im;
  const back = ([x, z]) => [a[0] + (re * (x - b[0]) + im * (z - b[1])) / q, a[1] + (re * (z - b[1]) - im * (x - b[0])) / q];
  const off = pairs.map((p) => { const [x, z] = there(p.from); return Math.hypot(x - p.to[0], z - p.to[1]); });
  return { there, back, scale: Math.sqrt(q), off: { mean: off.reduce((s, v) => s + v, 0) / n, worst: Math.max(...off) } };
}
