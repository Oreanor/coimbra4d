// Rua de Aveiro, 2026: nineteen houses from the terrace nº 239 to the two towers at the top of the street.
// Roofs off the laser of 2024, fronts set back to where the laser has the wall, the map stands 1-2 m too far into the street.
// See dossiers/today/rua-de-aveiro/README.md. A plane is [rise east, rise south, height at the first corner of the volume].

/** Outline as the map gives it, so that a later survey is never overwritten; `plan`: clear of the streets, from the corner the measures are counted from. */
const mapped = {
  5155: [[-809.3,-814.7],[-805.2,-818.8],[-806.2,-819.3],[-805.2,-821.6],[-809.8,-823.8],[-810.3,-822.5],[-813,-823.8],[-813,-826.6],[-816.6,-827],[-818.9,-826.1]],
  2288: [[-796.1,-801.5],[-787.9,-811.1],[-795.2,-816.1],[-805.2,-821.6],[-806.2,-819.3],[-805.2,-818.8],[-808,-815.6]],
  2891: [[-787.9,-811.1],[-792.9,-804.7],[-779.2,-793.7],[-774.2,-801.5]],
  2479: [[-780.6,-792.4],[-767.4,-783.7],[-761.5,-793.3],[-774.2,-801.5],[-779.2,-793.7]],
  3154: [[-759.2,-790.6],[-762.8,-783.3],[-748.7,-776],[-745,-784.6]],
  7771: [[-748.7,-768.2],[-745.5,-775.5],[-748.2,-776.4],[-751.4,-769.1]],
  2092: [[-747.3,-772.3],[-731.8,-766.4],[-727.3,-777.8],[-742.3,-783.3]],
  3032: [[-711.3,-773.2],[-712.7,-763.6],[-699.4,-761.4],[-698.1,-765.9],[-696.7,-765.9],[-695.8,-770.5]],
  4801: [[-709,-761.8],[-705.8,-760.9],[-706.7,-756.3],[-694.9,-752.2],[-693.1,-757.3],[-699.9,-759.1],[-699.4,-761.4],[-709,-762.7]],
  6995: [[-690.8,-749],[-687.1,-757.3],[-691.2,-758.6],[-694.4,-750]],
  2853: [[-678.9,-768.7],[-684.4,-752.2],[-679.4,-750],[-678.5,-752.2],[-675.3,-751.3],[-671.2,-760.9],[-673.9,-761.4],[-671.6,-767.7]],
  4241: [[-671.6,-767.7],[-673.9,-761.4],[-659.3,-759.1],[-659.3,-766.4]],
  7691: [[-507.4,-671.1],[-504.7,-674.3],[-508.8,-678.4],[-511.5,-675.2]],
  6580: [[-451.8,-701.6],[-454.5,-703.9],[-462.7,-694.3],[-460.5,-692]],
  2114: [[-467.8,-672.9],[-463.2,-668.8],[-465.9,-665.6],[-452.3,-653.3],[-446.3,-660.1],[-464.6,-676.5]],
  979: [[-455.9,-596.3],[-478.3,-635.5],[-485.1,-630.5],[-467.3,-602.2],[-459.6,-594]],
  314: [[-442.7,-636.4],[-401.2,-589.4],[-393.4,-596.3],[-434.9,-643.2]],
  636: [[-322.7,-615.9],[-320.5,-630.5],[-323.6,-631.4],[-323.2,-633.2],[-330.5,-634.1],[-330.5,-632.3],[-335.1,-633.2],[-335.1,-635],[-341.9,-635.9],[-341.9,-634.1],[-345.5,-634.6],[-347.8,-619.5]],
  666: [[-346.9,-625],[-344.6,-640.5],[-346.5,-640.5],[-346,-642.8],[-352.8,-644.2],[-353.3,-641.9],[-357.9,-642.3],[-357.9,-644.6],[-364.7,-646],[-365.2,-643.7],[-367.9,-644.2],[-370.2,-628.7]],
};
const plan = {
  5155: [[-812.8,-828.1],[-816.4,-828.5],[-818.9,-826.1],[-809.3,-814.7],[-805.2,-818.8],[-806.2,-819.3],[-805.2,-821.6],[-809.8,-823.8],[-810.3,-822.5],[-813,-823.8]],
  2288: [[-786.9,-812.5],[-794.2,-817.5],[-805.2,-821.6],[-806.2,-819.3],[-805.2,-818.8],[-808,-815.6],[-796.1,-801.5]],
  2891: [[-773.3,-802.7],[-787,-812.3],[-792.9,-804.7],[-779.2,-793.7]],
  2479: [[-760.8,-794.4],[-773.5,-802.6],[-779.2,-793.7],[-780.6,-792.4],[-767.4,-783.7]],
  3154: [[-744.1,-786.7],[-758.3,-792.7],[-762.8,-783.3],[-748.7,-776]],
  7771: [[-748.7,-768.2],[-745.5,-775.5],[-748.2,-776.4],[-751.4,-769.1]],
  2092: [[-726.7,-779.4],[-741.7,-784.9],[-747.3,-772.3],[-731.8,-766.4]],
  3032: [[-695.5,-772],[-711,-774.7],[-712.7,-763.6],[-699.4,-761.4],[-698.1,-765.9],[-696.7,-765.9]],
  4801: [[-693.1,-757.3],[-699.9,-759.1],[-699.4,-761.4],[-709,-762.7],[-709,-761.8],[-705.8,-760.9],[-706.7,-756.3],[-694.9,-752.2]],
  6995: [[-690.8,-749],[-687.1,-757.3],[-691.2,-758.6],[-694.4,-750]],
  2853: [[-671.4,-769.4],[-678.7,-770.4],[-684.4,-752.2],[-679.4,-750],[-678.5,-752.2],[-675.3,-751.3],[-671.2,-760.9],[-673.9,-761.4]],
  4241: [[-659.1,-767.9],[-671.4,-769.2],[-673.9,-761.4],[-659.3,-759.1]],
  7691: [[-504.7,-674.3],[-508.8,-678.4],[-511.5,-675.2],[-507.4,-671.1]],
  6580: [[-462.7,-694.3],[-460.5,-692],[-451.8,-701.6],[-454.5,-703.9]],
  2114: [[-446.3,-660.1],[-464.6,-676.5],[-467.8,-672.9],[-463.2,-668.8],[-465.9,-665.6],[-452.3,-653.3]],
  979: [[-455.9,-596.3],[-478.3,-635.5],[-485.1,-630.5],[-467.3,-602.2],[-459.6,-594]],
  314: [[-442.7,-636.4],[-401.2,-589.4],[-393.4,-596.3],[-434.9,-643.2]],
  636: [[-347.8,-619.5],[-322.7,-615.9],[-320.5,-630.5],[-323.6,-631.4],[-323.2,-633.2],[-330.5,-634.1],[-330.5,-632.3],[-335.1,-633.2],[-335.1,-635],[-341.9,-635.9],[-341.9,-634.1],[-345.5,-634.6]],
  666: [[-370.2,-628.7],[-346.9,-625],[-344.6,-640.5],[-346.5,-640.5],[-346,-642.8],[-352.8,-644.2],[-353.3,-641.9],[-357.9,-642.3],[-357.9,-644.6],[-364.7,-646],[-365.2,-643.7],[-367.9,-644.2]],
};

/** Metres along the first wall and into the house. */
export const frame = ring => {
  const [a, b] = ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], c = [0, 1].map(j => ring.reduce((s, p) => s + p[j], 0) / ring.length);
  let m = [t[1], -t[0]]; if ((c[0] - a[0]) * m[0] + (c[1] - a[1]) * m[1] < 0) m = m.map(v => -v);
  const p = (u, v) => [0, 1].map(j => +(a[j] + t[j] * u + m[j] * v).toFixed(2));
  /** A plane given by its height at u = 0, v = 0 and its rise along both, as seen from the corner `at`. */
  p.tilt = (h, alongU, alongV, at) => { const e = [0, 1].map(j => alongU * t[j] + alongV * m[j]); return [+e[0].toFixed(4), +e[1].toFixed(4), +(h + e[0] * (at[0] - a[0]) + e[1] * (at[1] - a[1])).toFixed(3)]; };
  /** A plane fitted to the laser, its height told at the corner of the plan. */
  p.from = (plane, at) => [plane[0], plane[1], +(plane[2] + plane[0] * (at[0] - a[0]) + plane[1] * (at[1] - a[1])).toFixed(3)];
  return p;
};
/** The town keeps outlines to a tenth of a metre: a survey that differs from its outline is not taken. */
export const tenth = ring => ring.map(q => q.map(v => +v.toFixed(1)));
export const flat = h => [0, 0, h];

/** Sets the surveyed plan and roof of a house of one street into the plots, unless somebody has surveyed it since. */
export const fitting = (plots, mapped, plan) =>
  /** `make`: from the frame of the plan to the corrected ring and either `parts` or a single roof; slopes and caps may wait for the first corner of the ring. */
  (no, floors, eaves, ridge, make) => {
    const o = plots[no], was = mapped[no];
    if (!o || o.front || o.seen || o.cleared || o.edge != null || JSON.stringify(o.ring) !== JSON.stringify(was)) return;
    const p = frame(plan[no]), { ring: own = plan[no], parts, slopes, groups, blindEdges, caps, ...detail } = make(p, plan[no]), ring = tenth(own), profile = { eaves, ridge, fullDepth: true };
    const placed = list => list.map(s => typeof s === 'function' ? s(ring[0]) : s);
    if (parts) profile.parts = parts;
    else profile.measured = { outline: ring, roof: { slopes: placed(slopes), groups: groups ?? [slopes.map((_, i) => i)], ...(caps ? { caps: placed(caps) } : {}), ...detail } };
    plots[no] = { ...o, ring, edge: 0, floors, front: { from: 2026, profile, blindEdges } };
  };

export function aveiro546Roofs(plots) {
  const fit = fitting(plots, mapped, plan);
  /** A volume over the roof, flat or under a slope of its own; the slope is told at the first corner of the whole roof, which stands at u = 0, v = 2.2 on both houses that have one. */
  const box = (p, u0, u1, v0, v1, h, finish) => { const ring = [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)]; return { ring, plane: typeof h === 'number' ? flat(h) : p.tilt(...h, tenth([p(0, 2.2)])[0]), ...(finish ? { finish } : {}) }; };
  const tilt = (p, ...h) => at => p.tilt(...h, at), laser = (p, ...plane) => at => p.from(plane, at);

  // A paved terrace beside the street, no house on it.
  fit(5155, 1, 33.2, 33.2, () => ({ slopes: [flat(33.2)], finish: 'gravel' }));
  fit(2288, 2, 40.55, 42.1, p => ({ ring: [p(0, 2.2), p(17.4, 2.2), p(18.1, 9.7), p(1.2, 14.1)], slopes: [tilt(p, 39.76, 0, .335), tilt(p, 43.79, 0, -.24)], finish: 'tile', blindEdges: [3] }));
  // The eaves are a strip of tiles round the front and the back; the roof proper starts higher, a metre and a half behind them.
  fit(2891, 4, 45.45, 48.9, p => ({ ring: [p(0, 2.2), p(16.6, 2.2), p(16.9, 10.1), p(0, 11.3)], slopes: [tilt(p, 44.67, 0, .35), tilt(p, 49.1, 0, -.35)], finish: 'tile', blindEdges: [3],
    caps: [box(p, .1, 3.9, 3.6, 10.4, 48.1, 'gravel'), box(p, 3.9, 16.3, 3.6, 7.1, [47.05, 0, .26], 'tile'), box(p, 3.9, 16.3, 7.1, 8.7, [50.8, 0, -.27], 'tile')] }));
  fit(2479, 3, 46.2, 49.8, p => ({ ring: [p(0, 2.2), p(15.1, 2.2), p(15.3, 12.4), p(-.2, 12.5)], slopes: [tilt(p, 45.4, 0, .36), tilt(p, 50.6, 0, -.35)], finish: 'tile', blindEdges: [1],
    caps: [box(p, .1, 15, 3.6, 7.2, [47.35, 0, .33], 'tile'), box(p, .1, 15, 7.2, 11.6, [52.12, 0, -.33], 'tile')] }));
  // Five garages, the two uphill half a metre higher.
  fit(3154, 1, 42.05, 42.05, p => {
    const a = p(0, 2.3), b = p(15.4, 2.3), c = p(15.6, 10.6), d = p(.1, 11.5), m = p(5.3, 2.3), n = p(5.35, 11.2);
    return { ring: [a, b, c, d], parts: [
      { ring: [a, m, n, d], edges: [0, -1, 2, 3], eaves: 42.05, ridge: 42.05, planes: [flat(42.05)], finish: 'gravel' },
      { ring: [m, b, c, n], edges: [0, 1, 2, -1], eaves: 41.45, ridge: 41.45, planes: [flat(41.45)], finish: 'gravel', storeys: [2.95] } ] };
  });
  fit(7771, 1, 42.1, 42.4, p => ({ slopes: [tilt(p, 42.42, -.055, 0)], finish: 'gravel' }));
  fit(2092, 4, 53, 55.05, p => ({ ring: [p(.1, 2.4), p(15.8, 2.4), p(16.2, 13.9), p(.3, 14)], slopes: [laser(p, -.1296, .3489, 52.0057), laser(p, .1326, -.3604, 58.1906)], finish: 'tile',
    caps: [box(p, 5.6, 8.6, 9.8, 13.2, 55.1, 'white')] }));
  fit(3032, 3, 53.6, 55.85, p => ({ ring: [p(0, 1.2), p(15.6, 1.2), p(15.5, 11.2), p(2, 11.1), p(1.5, 6.5), p(.1, 6.2)], slopes: [laser(p, -.0729, .3947, 52.9), laser(p, .0965, -.4957, 59.7007)], finish: 'tile' }));
  fit(4801, 2, 47.2, 47.2, p => ({ ring: [p(0, 0), p(7, 0), p(7.1, -.9), p(12.9, -.6), p(12.9, 4.4), p(.4, 5)], slopes: [flat(47.2)], finish: 'gravel' }));
  fit(6995, 2, 43.3, 44.25, p => ({ slopes: [laser(p, .1039, -.168, 43.3956), laser(p, -.0714, .2392, 45.3553)], finish: 'tile' }));
  // Two gables one behind the other, a valley between them; a low strip along the east of the rear one.
  fit(2853, 4, 56.1, 57.1, p => {
    const left = v => p(1.3 + (v - 1.4) * .16, v), a = left(1.4), b = p(7.4, 1.4), c = p(9.4, 18.6), d = left(18.6), e = p(1.4, 18.6), f = p(-1.2, 8.5), g = left(8.5);
    const main = [a, b, c, d, g];
    return { ring: [a, b, c, d, e, f, g], blindEdges: [1], parts: [
      { ring: main, edges: [0, 1, 2, -1, 6], eaves: 56, ridge: 57.1, finish: 'tile', groups: [[0, 1], [2, 3]],
        planes: [[-.0602, .3248, 55.4262], [.1308, -.3765, 59.4883], [-.094, .3029, 51.5308], [.1337, -.3659, 62.7436]].map(q => p.from(q, a)) },
      { ring: [d, e, f, g], edges: [3, 4, 5, -1], eaves: 45.4, ridge: 45.4, planes: [flat(45.4)], finish: 'gravel', storeys: [2.6] } ] };
  });
  // The body, a sunk terrace behind a white screen to the west and a narrow terrace under a pergola to the east.
  fit(4241, 2, 54.45, 54.45, p => {
    const a = p(-.5, 1.7), b = p(.8, 1.7), c = p(9.7, 1.7), d = p(13.6, 1.7), e = p(14.6, 8.2), f = p(9.7, 8.5), g = p(.8, 8.7), h = p(-.6, 8.8);
    return { ring: [a, d, e, h], blindEdges: [1], parts: [
      { ring: [b, c, f, g], edges: [0, -1, 2, -1], eaves: 54.45, ridge: 54.45, planes: [flat(54.45)], finish: 'gravel' },
      { ring: [c, d, e, f], edges: [0, 1, 2, -1], eaves: 50, ridge: 50, planes: [flat(50)], finish: 'gravel', storeys: [3] },
      { ring: [a, b, g, h], edges: [0, -1, 2, 3], eaves: 51, ridge: 51, planes: [flat(51)], finish: 'gravel', storeys: [4] } ] };
  });
  fit(7691, 1, 43.35, 44.05, p => ({ slopes: [tilt(p, 43.35, 0, .26), tilt(p, 44.6, 0, -.29)], finish: 'tile' }));
  // Out of the laser's sight under a tree: the height is off the view of July 2026.
  fit(6580, 1, 66.6, 66.6, () => ({ slopes: [flat(66.6)], finish: 'gravel' }));
  fit(2114, 1, 61.5, 62.65, p => ({ slopes: [tilt(p, 61.4, 0, .26), tilt(p, 63.6, 0, -.25)], finish: 'tile' }));
  fit(979, 1, 43.9, 45.6, p => ({ slopes: [tilt(p, 45.22, .013, -.155)], finish: 'slate' }));
  fit(314, 1, 61.2, 63.4, p => ({ slopes: [laser(p, -.3177, .2753, 65.1446), laser(p, .3211, -.2778, 61.2742)], finish: 'tile' }));
  // The towers: the stairs and the lifts break the northern slope.
  fit(636, 11, 115.3, 118.6, p => ({ slopes: [laser(p, .0648, -.4032, 115.2599), laser(p, -.064, .3964, 121.0033)], finish: 'tile', caps: [box(p, 3.2, 7.3, 8.6, 14.4, 118.4, 'tile'), box(p, 9.7, 12.6, 8.4, 13.4, 118.5, 'tile')] }));
  fit(666, 11, 112, 115.2, p => ({ slopes: [laser(p, .0688, -.4136, 111.9028), laser(p, -.0589, .3898, 118.0548)], finish: 'tile', caps: [box(p, 8.7, 12.8, 7.2, 13.3, 115.4, 'white')] }));
}
