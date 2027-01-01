// Rua Infante Dom Henrique, 2026: thirteen houses and the sheds below them. The tower nº 166 keeps its reviewed record, data/reviewed-facades.json n 64.
// Roofs off the laser of 2024, fronts where the views of September 2026 put the tops of the walls at the height of the laser.
// See dossiers/today/rua-infante-dom-henrique/README.md. A plane is [rise east, rise south, height at the first corner of the volume].
import { fitting, flat } from './aveiro546.mjs';

/** Outline as the map gives it, so that a later survey is never overwritten; `plan`: the same from the street front on. */
const mapped = {
  1079: [[-349.6,-555.7],[-336.9,-539.7],[-325,-548.8],[-338.2,-564.8]],
  1144: [[-268,-576.2],[-274.4,-562.5],[-273,-558],[-258,-549.8],[-252.5,-560.7],[-256.2,-562.5],[-257.1,-560.7],[-262.5,-564.3],[-258.9,-570.7]],
  2926: [[-273.5,-530.6],[-270.7,-535.2],[-268.9,-533.8],[-265.3,-539.7],[-277.1,-546.1],[-283.1,-536.1]],
  3371: [[-259.8,-547],[-251.1,-542.5],[-245.7,-553.4],[-251.1,-556.1],[-250.2,-557.5],[-251.1,-558],[-250.2,-559.8],[-252.5,-560.7]],
  1592: [[-270.7,-523.3],[-258.9,-516.5],[-257.1,-519.7],[-256.2,-518.7],[-253,-524.2],[-251.6,-523.8],[-248.9,-528.8],[-263,-537]],
  2655: [[-249.3,-541.5],[-235.6,-534.7],[-231.5,-542.5],[-235.2,-544.3],[-234.3,-545.7],[-236.1,-546.6],[-235.6,-547.9],[-244.3,-551.1]],
  1944: [[-244.8,-529.2],[-249.8,-520.6],[-251.6,-521.5],[-255.2,-515.1],[-244.3,-509.2],[-239.3,-515.1],[-235.2,-523.3]],
  3003: [[-229.2,-535.2],[-229.7,-536.1],[-232.9,-533.3],[-212.8,-522.4],[-211.9,-522.8],[-211.5,-525.6],[-217.8,-536.1],[-220.6,-534.3],[-222.4,-537.4]],
  2715: [[-222,-515.6],[-232.9,-521.9],[-236.1,-516],[-237.5,-517.4],[-242.9,-511],[-237.9,-508.7],[-237,-510.5],[-229.7,-506.9]],
  7893: [[-230.6,-496.4],[-231.5,-495.5],[-229.7,-493.7],[-230.6,-492.7],[-226.5,-488.6],[-224.2,-490.9]],
  2782: [[-232,-504.2],[-226.1,-501],[-223.8,-505.1],[-218.3,-501.9],[-211,-509.6],[-222,-515.6]],
  6144: [[-221,-488.2],[-216,-493.7],[-221,-498.2],[-226.1,-492.7]],
  2732: [[-219.2,-500.5],[-215.6,-498.7],[-214.7,-500],[-207.8,-495.9],[-208.7,-495],[-205.5,-493.2],[-204.2,-495.5],[-202.8,-494.6],[-200.5,-498.2],[-202.8,-499.6],[-200.5,-503.2],[-211,-509.6]],
};
const from = (ring, i) => [...ring.slice(i), ...ring.slice(0, i)];
const plan = { ...mapped, 1144: from(mapped[1144], 2), 2926: from(mapped[2926], 3), 1592: from(mapped[1592], 6), 1944: from(mapped[1944], 6), 3003: from(mapped[3003], 2),
  7893: from(mapped[7893], 5), 2782: from(mapped[2782], 4), 6144: from(mapped[6144], 2), 2732: from(mapped[2732], 10) };

export function infante550Roofs(plots) {
  const fit = fitting(plots, mapped, plan);
  const rect = (p, u0, u1, v0, v1) => [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)];
  /** Planes fitted to the laser, their heights told at the first corner of the plan. */
  const laser = (p, ...planes) => planes.map(q => at => p.from(q, at));
  const cap = (p, u0, u1, v0, v1, plane, finish = 'tile') => at => ({ ring: rect(p, u0, u1, v0, v1), plane: typeof plane === 'number' ? flat(plane) : p.from(plane, at), finish });

  // A long hall down the slope, its ridge across the short walls.
  fit(1079, 1, 63.6, 66.9, p => ({ slopes: laser(p, [-.1943, -.245, 70.0248], [.2016, .2429, 63.5327]), finish: 'tile' }));
  // A gable along the street and another down the yard, hipped where they end.
  fit(1144, 3, 87.4, 90.1, (p, ring) => ({ ring: [ring[0], ring[1], p(16.4, 11.8), p(6.3, 11.8), p(6.4, 18), p(-4.2, 18.4), ring[8]],
    slopes: laser(p, [.2671, -.47, 87.447], [.5104, .2485, 89.199], [-.257, .4647, 92.475], [-.4931, -.2383, 90.894]), groups: [[0, 1, 2], [0, 1, 3]], finish: 'tile' }));
  // Two storeys under a hip behind a parapet, a low entry beside them, a flat strip behind.
  fit(2926, 2, 84.4, 86.6, p => {
    const a = p(.2, 0), b = p(2.8, 0), c = p(13.4, 0), d = p(13.5, 9.6), e = p(13.8, 11.7), f = p(2.9, 11.9), g = p(2.8, 9.6), h = p(2.8, 6.7), i = p(.3, 6.7), k = p(.25, 2.6), m = p(2.8, 2.6);
    return { ring: [a, c, e, f, h, i], parts: [
      { ring: [b, c, d, g, h, m], edges: [0, 1, -1, 3, -1, -1], eaves: 84.4, ridge: 86.6, finish: 'tile', planes: [[-.3817, -.2192, 83.1625], [-.2274, .395, 83.8176], [.3754, .21, 90.2764]].map(q => p.from(q, b)) },
      { ring: [g, d, e, f], edges: [-1, 1, 2, 3], eaves: 83.1, ridge: 83.1, finish: 'gravel', planes: [flat(83.1)], storeys: [3.4, 3.1] },
      { ring: [k, m, h, i], edges: [-1, -1, 4, 5], eaves: 83.7, ridge: 83.7, finish: 'gravel', planes: [flat(83.7)], storeys: [3.4, 3.7] },
      { ring: [a, b, m, k], edges: [0, -1, -1, 5], eaves: 79.6, ridge: 79.6, finish: 'gravel', planes: [flat(79.6)], storeys: [3] } ] };
  });
  // A steep hip, a flat strip behind it, a terrace over the way in.
  fit(3371, 3, 87.1, 90.1, p => {
    const a = p(-.1, 0), b = p(9.8, 0), c = p(11.7, 0), d = p(11.7, 11.2), e = p(9.7, 11.2), f = p(9.7, 9.2), g = p(-.1, 9.2), h = p(-.1, 11.2);
    return { ring: [a, c, d, h], parts: [
      { ring: [a, b, f, g], edges: [0, 1, -1, 3], eaves: 87, ridge: 90.1, finish: 'tile', planes: [[.6741, .312, 86.5696], [-.6643, -.3215, 93.462], [-.3498, .6584, 94.7676], [.3902, -.6455, 86.4025]].map(q => p.from(q, a)) },
      { ring: [g, f, e, h], edges: [-1, 1, 2, 3], eaves: 87.1, ridge: 87.1, finish: 'gravel', planes: [flat(87.1)] },
      { ring: [b, c, d, e], edges: [0, 1, 2, -1], eaves: 80.8, ridge: 80.8, finish: 'gravel', planes: [flat(80.8)], storeys: [4.1] } ] };
  });
  fit(1592, 4, 88.6, 91.35, p => ({ ring: [p(0, 1.3), p(16.3, 1.3), p(16.1, 15.9), p(2.4, 15.9), p(2.4, 13.6), p(0, 13.6)], slopes: laser(p, [-.1763, .3194, 88.1423], [.1775, -.3204, 94.4717]), finish: 'tile' }));
  fit(2655, 3, 89, 91.2, p => {
    const a = p(0, -.2), b = p(15.3, -.2), c = p(15.4, 7.7), d = p(0, 7.7), e = p(15.5, 9.9), f = p(0, 9.9);
    return { ring: [a, b, e, f], parts: [
      { ring: [a, b, c, d], edges: [0, 1, -1, 3], eaves: 89, ridge: 91.2, finish: 'tile', planes: [[-.2504, .4482, 93.277], [.2636, -.4675, 88.8747], [.5295, .2428, 88.8103], [-.5171, -.2295, 97.3214]].map(q => p.from(q, a)) },
      { ring: [d, c, e, f], edges: [-1, 1, 2, 3], eaves: 89.6, ridge: 89.6, finish: 'gravel', planes: [flat(89.6)] } ] };
  });
  fit(1944, 3, 86.2, 89.1, p => ({ ring: [p(0, .8), p(11.2, .8), p(11, 9.9), p(13, 10.1), p(12.7, 17.3), p(.4, 16.8), p(-.8, 9.1)],
    slopes: laser(p, [.1982, -.3264, 92.3187], [.4512, .2436, 92.2459], [-.2368, .4226, 85.9424], [-.4438, -.238, 86.0066]), finish: 'tile' }));
  // The corner house over its yard: two slopes, a round bay to the south-east, a terrace to the east.
  fit(3003, 3, 91.4, 93.2, p => {
    const yard = [p(0, -1.6), p(12.9, -1.6), p(12.6, -.3), p(6.3, .1), p(4.2, 2.6), p(3.2, 3.9), p(1.5, 4)];
    const house = [p(6.3, .1), p(12.6, -.3), p(12.9, -1.6), p(16.3, -1.7), p(17.9, -.4), p(19.3, 4.6), p(11.9, 9.6), p(10.3, 6.7), p(7.3, 8.6), p(3.2, 3.9), p(4.2, 2.6)];
    const deck = [p(16.3, -1.7), p(22.9, -1), p(23.5, .8), p(22.5, 3.4), p(19.3, 4.6), p(17.9, -.4)];
    return { ring: [p(0, -1.6), p(12.9, -1.6), p(16.3, -1.7), p(22.9, -1), p(23.5, .8), p(22.5, 3.4), p(19.3, 4.6), p(11.9, 9.6), p(10.3, 6.7), p(7.3, 8.6), p(3.2, 3.9), p(1.5, 4)], parts: [
      { ring: house, edges: [-1, -1, 1, -1, -1, 6, 7, 8, 9, -1, -1], eaves: 91.4, ridge: 93.2, finish: 'tile', storeys: [2.8, 3.7, 4.7], planes: [[.2158, -.1366, 90.7642], [-.3452, .2297, 97.1647]].map(q => p.from(q, house[0])) },
      { ring: yard, edges: [0, -1, -1, -1, -1, 10, 11], eaves: 81.8, ridge: 81.8, finish: 'gravel', planes: [flat(81.8)], storeys: [1.6] },
      { ring: deck, edges: [2, 3, 4, 5, -1, -1], eaves: 82.9, ridge: 82.9, finish: 'gravel', planes: [flat(82.9)], storeys: [2.7] } ] };
  });
  // Three houses in a row under one gable that stands back from the street and from the yard, flat strips round it.
  const front = [-.2104, .4032, 91.1695], back = [.2077, -.3851, 96.3536];
  fit(2715, 4, 89.1, 93.8, p => ({ slopes: [flat(89.1)], finish: 'gravel', caps: [cap(p, .05, 6.6, 1.7, 5.8, front), cap(p, .05, 6.6, 5.8, 9.5, back)] }));
  fit(2782, 3, 89.1, 93.8, p => ({ slopes: [flat(89.1)], finish: 'gravel', caps: [cap(p, .05, 12.4, 1.7, 5.8, [-.2149, .3849, 91.1215]), cap(p, .05, 12.4, 5.8, 9.5, [.2069, -.3756, 96.3213])] }));
  fit(2732, 3, 89.1, 93.6, p => ({ slopes: [flat(89.1)], finish: 'gravel', caps: [cap(p, 2.4, 12.2, 1.7, 5.8, [-.2172, .3922, 91.3116]), cap(p, 2.4, 12.2, 5.8, 9.5, [.1942, -.3313, 95.9063]), cap(p, .4, 2.4, 3.4, 8.4, [-.3346, -.2056, 91.323])] }));
  // Two sheds in the yards behind them.
  fit(7893, 1, 74.7, 75.5, p => ({ slopes: laser(p, [.0898, .0862, 75.4128]), finish: 'slate' }));
  fit(6144, 1, 76.95, 76.95, () => ({ slopes: [flat(76.95)], finish: 'gravel' }));
}
