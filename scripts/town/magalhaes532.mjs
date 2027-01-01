// Avenida Fernão de Magalhães from the crossing of Rua Padre Estevão Cabral to the car showroom, 2026 only (ticket 532).
// Plans of the survey, volumes by the laser of 2024 (DGT). Openings and relief are in lib/town/magalhaes532Fronts.ts, off Street View of 2022 to 2026.
// Dossier: dossiers/today/magalhaes-532
// `turn` is the corner of the survey's plan at the left end of the street front. Tiers: metres along that front and back from it, the third number is the wall of the plan below.
const PLAIN = { frame: 'white', pane: 'casement', bare: true, ground: 'w', roof: 'flat' };
const tier = (first, plan) => ({ first, inset: [], plan });
/** The same body from here up, without the lower pieces at its back. The front goes on through it. */
const cut = (first, plan) => ({ ...tier(first, plan), cut: true });
const box = (u0, d0, u1, d1, ids = [0, 1, 2, 3]) => [[u0, d0, ids[0]], [u1, d0, ids[1]], [u1, d1, ids[2]], [u0, d1, ids[3]]];
const core = (box, height) => ({ box, height });

/** The long row of 1970s flats over a gallery of shops: two storeys to the street, four set back over them. `cores`: from, to along the front, the stair heads on the roof. */
const row = (first, turn, l, eaves, deck, cores, more = {}) => ({ first, turn, floors: 6, eaves, ridge: eaves + 1.7, weights: [3.6, deck - 24.6, ...Array(4).fill((eaves - deck) / 4)],
  front: { ...PLAIN, wall: 'limeAsh', low: 'limeGrey', roof: 'eaves' }, tiers: [tier(2)], slab: [11.5, 25.9, 1.45], finish: 'tile', cores, ...more });
const TOWER = { floors: 7, eaves: 44.5, ridge: 44.5, weights: [4.2, ...Array(6).fill(3.17)], front: { ...PLAIN, wall: 'limeTan' } };

const HOUSES = {
  256: { ...row([-748.7, -609], 0, 28.4, 41.5, 28.8, [[7.8, 15.8, 15.3, 24.3]]), tiers: [tier(2, [[-.1, 11.5, 0], [26.9, 11.5, 2], [21.8, 25.6, 3], [-.2, 25.6, 4]])] },
  271: row([-763.3, -628.2], 0, 24.1, 41.4, 28.8, [[9, 15]]),
  273: row([-739.1, -646.4], 2, 23.8, 41.4, 28.7, [[0, 5.6], [12, 18]]),
  354: row([-753.7, -665.6], 2, 20, 41.3, 28.5, [[8, 14]], { finish: 'slate', tiers: [cut(1, [[0, 0, 0], [20.1, 0, 1], [20.19, 26.1, 2], [11.3, 26.1, 2], [11.3, 30.04, 2], [.28, 30.22, 3]]), tier(2)] }),
  829: row([-765.6, -681.6], 2, 12, 41.3, 28.5, [[0, 3.5]], { finish: 'slate' }),
  754: row([-772.9, -691.1], 2, 12.1, 41.4, 28.5, [[3, 9]], { finish: 'white' }),
  // Two arms at an angle: shops, five storeys of flats over them, a taller block where they meet.
  22: { first: [-679.8, -561.6], turn: 6, floors: 10, eaves: 53.3, ridge: 53.3, weights: [4, 3.5, 3.2, 3.2, 3.2, 3.2, 3.2, 2.93, 2.93, 2.93], front: { ...PLAIN, wall: 'white', low: 'limeAsh' },
    tiers: [cut(1, [[0, 0, 0], [80.7, 0, 1], [80.7, 27.4, 2], [63, 84.4, 3], [35.8, 76.2, 4], [50.8, 27, 5], [49.6, 26.1, 6], [44.1, 25.9, 8], [-6.4, 25.9, 9], [-.3, 8.7, 10]]),
      tier(2, [[-.2, 9.7, 0], [74.4, 9.7, 1], [73.7, 26, 2], [57.2, 82.3, 3], [36.4, 75.9, 4], [51.1, 27, 5], [49.6, 25.9, 6], [44, 25.8, 8], [-6.3, 25.8, 9]]),
      tier(7, [[44, 9.8, 0], [74.2, 9.8, 1], [73.5, 26, 2], [68, 33.5, -1], [54, 32.5, -1], [51.3, 27, 5], [49.6, 25.9, 6], [44, 25.75, 9]])] },
  // The health centre: a low wing on columns to the avenue, the blind end of a taller block behind it. The plan of the survey took in the pavement beside it.
  145: { first: [-777, -703.4], corners: 10, turn: 8, plan: [[0, .2], [33.8, .2], [33.8, 11], [37.7, 11], [37.7, 26.8], [-6, 26.8], [-6, 11.2], [0, 11.2]], floors: 5, eaves: 38.5, ridge: 38.5, weights: [4.5, 4.7, 2.75, 2.75, 2.75],
    front: { ...PLAIN, wall: 'limeOld' }, tiers: [tier(2, [[-2.8, 11.5, 0], [11, 11.5, -1], [11, 17.4, -1], [24.2, 17.4, -1], [24.2, 11.5, 0], [37.4, 11.5, 3], [37.4, 25.9, 4], [-5.7, 25.9, 5], [-5.7, 19.6, 6], [-2.8, 19.6, -1]])], steps: [core([24.4, 11.7, 37.2, 25.7], 2.3)] },
  // Offices: eight open parapets one over another along both streets, a set back storey on the roof.
  156: { first: [-847.2, -681.6], turn: 0, floors: 9, eaves: 49.1, ridge: 49.1, weights: [3.9, ...Array(7).fill(2.98), 3.2], front: { ...PLAIN, wall: 'azulejoUmber' },
    tiers: [tier(8, box(4, 10, 18.6, 45.5))], steps: [core([8.5, 24, 16.5, 32.5], 3.1)] },
  412: { first: [-846.3, -682.5], turn: 3, floors: 3, eaves: 31.2, ridge: 31.2, weights: [3.6, 3.2, 3.35], front: { ...PLAIN, wall: 'limeGrey' } },
  725: { first: [-845.4, -638.7], turn: 3, floors: 3, eaves: 31, ridge: 31, weights: [3.6, 3.2, 3.25], front: { ...PLAIN, wall: 'limeOld' } },
  415: { first: [-847.2, -738.6], turn: 5, floors: 8, eaves: 45.7, ridge: 45.7, weights: [3.6, 3.2, 3.15, 3.1, 3.1, 2.85, 2.85, 2.85], front: { ...PLAIN, wall: 'limeSmoke' }, tiers: [tier(5, [[11.3, .1, 0], [36.7, .1, 1], [36.8, 9.9, 2], [34.5, 9.9, 3], [34.5, 14.4, 4], [15, 14.2, 5], [11.3, 8, 5]])] },
  1041: { first: [-831.7, -742.7], turn: 0, floors: 8, eaves: 44.2, ridge: 47.2, weights: [3.7, 3.4, ...Array(6).fill(2.5)], front: { ...PLAIN, wall: 'brickRed', roof: 'eaves' }, hip: [.4, 44.3, 47.2] },
  219: { first: [-855.4, -609.5], turn: 2, ...TOWER }, 212: { first: [-819.8, -560.7], turn: 2, ...TOWER }, 215: { first: [-783.8, -513.3], turn: 2, ...TOWER },
  // The car showroom of the 1940s: a hipped rim round a lower ridge between two valleys; a third valley along the bent street wall.
  33: { first: [-678.5, -378.3], turn: 0, floors: 2, eaves: 34.2, ridge: 36.6, weights: [7.2, 5.6], front: { ...PLAIN, wall: 'limeHotel', roof: 'eaves' }, valleys: true },
  // Two houses with round corners on the square, behind parapets.
  1327: { first: [-666.6, -502.3], turn: 0, floors: 3, eaves: 33.2, ridge: 35.4, weights: [4.3, 3.35, 3.6], front: { ...PLAIN, wall: 'pink', roof: 'eaves' }, hips: { edges: [[1, 33.2], [10, 33.2], [3, 33.2]], slope: .32, top: 35.4 } },
  931: { first: [-655.7, -486.4], turn: 0, floors: 3, eaves: 33.2, ridge: 35.3, weights: [4.3, 3.35, 3.6], front: { ...PLAIN, wall: 'limeButter', roof: 'eaves' }, hips: { edges: [[0, 33.4], [3, 33]], slope: .36, top: 35.6, rear: [33, 11.8] }, tiers: [cut(2, [[0, 0, 0], [16.17, 0, 1], [18.94, 2.45, 2], [19.55, 4.21, 3], [19.06, 12.6, 4], [13.6, 12.6, 4], [13.6, 15.6, 4], [5.8, 15.6, 4], [5.8, 13.2, 4], [0, 13.2, 5]])] },
  494: { first: [-700.8, -487.7], ring: [[-707.4, -483.1], [-721.3, -507.3], [-733.2, -501], [-719.3, -475.6]], floors: 2, eaves: 31.3, ridge: 35.9, weights: [5, 5.2], front: { ...PLAIN, wall: 'limeOld', roof: 'eaves' }, hips: { edges: [[0, 31.5], [1, 31.5], [2, 32.4], [3, 31.5]], slope: .62, top: 36.3 } },
  1279: { first: [-739.1, -485], turn: 0, floors: 2, eaves: 30, ridge: 32.4, weights: [4.5, 4.4], front: { ...PLAIN, wall: 'limeOld', roof: 'eaves' }, hips: { edges: [[1, 30], [3, 30]], slope: .37, top: 32.4 } },
  // Low sheds behind walls, seen only from the air: no openings are drawn.
  2311: { first: [-740.9, -515.6], turn: 0, floors: 1, eaves: 24.4, ridge: 24.4, weights: [3.4], front: { ...PLAIN, wall: 'limeOld' } },
  3334: { first: [-646.1, -506.9], turn: 0, floors: 1, eaves: 24.9, ridge: 24.9, weights: [3.9], front: { ...PLAIN, wall: 'pink' } },
  8463: { first: [-643.8, -494.6], turn: 0, floors: 1, eaves: 24.9, ridge: 24.9, weights: [3.9], front: { ...PLAIN, wall: 'pink' } },
  8487: { first: [-750.9, -490.3], turn: 0, plan: [[0, 0], [7.6, 0], [7.6, 6.2], [0, 6.2]], floors: 1, eaves: 24.2, ridge: 24.2, weights: [3], front: { ...PLAIN, wall: 'limeOld' } },
  390: { first: [-749.1, -538.8], turn: 4, floors: 3, eaves: 32.3, ridge: 32.3, weights: [3.9, 3.6, 3.7], front: { ...PLAIN, wall: 'limeOld' } },
};

/** 3339: the laser finds bare ground there, the pavement and the garden wall before No. 494. */
const NONE = { 3339: [-734.6, -520.1] };
const local = (ring) => { const [p, q] = ring, l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l;
  return { l, to: (u, d) => [p[0] + ux * u + uz * d, p[1] + uz * u - ux * d], grad: s => [uz * s, -ux * s] }; };
const tenth = v => Math.round(v * 10) / 10, cent = v => Math.round(v * 1000) / 1000;
/** A slope that rises `s` per metre back from the front, `h` high at `d`. Heights at the first corner of the roof's outline. */
const pitch = (f, outline, h, s, d) => { const [a, b] = f.grad(s), o = f.to(0, d); return [cent(a), cent(b), cent(h + a * (outline[0][0] - o[0]) + b * (outline[0][1] - o[1]))]; };

export function magalhaes532(plots) {
  const same = (o, h) => o && !o.front && !o.seen && !o.cleared && o.ring[0][0] === h.first[0] && o.ring[0][1] === h.first[1];
  if (![...Object.entries(HOUSES), ...Object.entries(NONE).map(([no, first]) => [no, { first }])].every(([no, h]) => same(plots[no], h))) return;
  for (const no in NONE) plots[no] = { ...plots[no], cleared: true };
  for (const [no, h] of Object.entries(HOUSES)) {
    const was = plots[no], turned0 = h.ring, turned = [...was.ring.slice(h.turn), ...was.ring.slice(0, h.turn)].map(p => [...p]);
    const ring = turned0 ? turned0.map(p => [...p]) : h.plan ? h.plan.map(([u, d]) => local(turned).to(u, d).map(tenth)) : turned, f = local(ring);
    const profile = { eaves: h.eaves, ridge: h.ridge, fullDepth: true }, tiers = h.tiers && [{ first: 0, inset: ring.map(() => 0) }, ...h.tiers.map(t => ({ ...t, inset: ring.map(() => 0) }))];
    if (h.slab && !tiers.at(-1).plan) {
      // from party wall to party wall, which lean a little
      const n = ring.length, at = ([a, b], d) => { const [p, q] = [a, b].map(k => { const [x, z] = ring[k], [s, t] = f.grad(1); return [(x - ring[0][0]) * -t + (z - ring[0][1]) * s, (x - ring[0][0]) * s + (z - ring[0][1]) * t]; }); return p[0] + (q[0] - p[0]) * (d - p[1]) / (q[1] - p[1]); };
      tiers.at(-1).plan = h.slab.slice(0, 2).flatMap((d, k) => { const u = [at([0, n - 1], d) + .02, at([1, 2], d) - .02].map(cent); return k ? [[u[1], d, 2], [u[0], d, 3]] : [[u[0], d, 0], [u[1], d, 1]]; });
    }
    if (h.slab) {
      const [d0, d1, rise] = h.slab, last = tiers.at(-1), outline = last.plan.map(([u, d]) => f.to(u, d)), s = rise / ((d1 - d0) / 2);
      last.measured = { outline, roof: { finish: h.finish, slopes: [pitch(f, outline, h.eaves, s, d0), pitch(f, outline, h.eaves, -s, d1)], groups: [[0, 1]],
        caps: h.cores.map(([a, b, c = 15.2, d = 20.5]) => ({ finish: 'white', ring: [[a, c], [b, c], [b, d], [a, d]].map(([u, d]) => f.to(u, d)), plane: [0, 0, 44] })) } };
    }
    // `inward`: a plane rising from an edge at its eave; with a negative slope, one that falls towards the middle from a ridge
    const plane = (k, height, s, d) => { const q = local([ring[k], ring[(k + 1) % ring.length]]), [a, b] = q.grad(s), o = q.to(0, d); return [cent(a), cent(b), cent(height + a * (ring[0][0] - o[0]) + b * (ring[0][1] - o[1]))]; };
    if (h.hips) {
      const slopes = [...h.hips.edges.map(([k, e]) => plane(k, e, h.hips.slope, 0)), ...(h.hips.rear ? [pitch(f, ring, h.hips.rear[0], -.42, h.hips.rear[1])] : []), [0, 0, h.hips.top]], roof = { slopes, groups: [slopes.map((_, i) => i)] };
      if (tiers) tiers.at(-1).measured = { outline: tiers.at(-1).plan.map(([u, d]) => f.to(u, d)), roof }; else profile.measured = { outline: ring, roof };
    }
    if (h.valleys) {
      // a plane `height` high at (u, d) that climbs `su` and `sd` per metre along the front and back from it
      const at = (height, u, d, su, sd) => { const [p, q] = ring, l = f.l, ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l; return [cent(su * ux + sd * uz), cent(su * uz - sd * ux), cent(height - su * u - sd * d)]; };
      const s = .55, low = 33.5, top = 36.7, end = .081, out = [at(low, 0, 0, s, 0), at(low, 0, .6, 0, s), at(low, 35, 0, -s, 0), at(low, 0, 89.4, -s * end, -s)];
      const inward = [at(top, 5.8, 0, -s, 0), at(top, 0, 6.4, 0, -s), at(top, 29.2, 0, s, 0), at(top, 0, 83.6, s * end, s)];
      profile.measured = { outline: ring, roof: { slopes: [...out, ...inward, at(36.2, 17.5, 0, s, 0), at(36.2, 17.5, 0, -s, 0), at(low, 35, 0, .12, 0)],
        groups: [...[0, 1, 2, 3].map(k => [0, 1, 2, 3, 4 + k]), [0, 1, 2, 3, 8, 9], [1, 3, 10]] } };
    }
    if (h.hip) {
      const [s, e, top] = h.hip, w = local([ring[1], ring[2]]), side = (q, d) => { const [a, b] = q.grad(s), o = q.to(0, d); return [cent(a), cent(b), cent(e + a * (ring[0][0] - o[0]) + b * (ring[0][1] - o[1]))]; };
      profile.measured = { outline: ring, roof: { slopes: [side(f, 0), side(w, 0), side(local([ring[2], ring[3]]), 0), side(local([ring[3], ring[0]]), 0), [0, 0, top]], groups: [[0, 1, 2, 3, 4]] } };
    }
    plots[no] = { ...was, ring, edge: 0, floors: h.floors, sure: true, seen: { up: h.floors },
      front: { from: 2026, ...structuredClone(h.front), storeyWeights: h.weights, profile, ...(tiers && { tiers }), ...(h.steps?.length && { roofSteps: h.steps }) } };
  }
}
