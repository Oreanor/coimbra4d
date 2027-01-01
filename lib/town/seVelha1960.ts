import { cabidoPlot } from './cabidoPlots.ts';
import { dress, type Front } from './castro479.ts';
import type { House, HouseFront, P } from './city.ts';
import { d, w } from './flores483.ts';
import type { Hole, Look } from './houses.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { largoSePlot } from './largoSe180.ts';
import { footwayAt, velhaFoot, velhaLevel } from './monuments/velhaTerrace.ts';

// The square of the Old Cathedral in 1960. The north row and the yellow house behind the choir are on the colour slide arquin-33413 (1951–1955), the white house by the
// west door and the yellow one again on the card delcampe-471270880 (1950s or 1960s). Where the cards do not reach, the fronts are those of the town's inventory of December
// 2006: the same stonework, of the 19th century by its notes. Dossier: sites/coimbra-timeline/dossiers/year-1960/largo-da-se-velha-houses.md.
// Nos 9-24 again on the photographs commons-98 and commons-99 (1970s). Their cameras were worked out from the walls, heights good to some 0.3 m.
// Metres along a wall from its left end, heights over the floor of the storey.
const FIVE = 2098528241, FOUR = 215731754, PAIR = 2036896486, SEVEN = 1091680824, MATERNITY = 1094881539, CHAPTER = 913364332, LANE = 1114621251, TALL = 897522796, YELLOW = 35725084, LOW = 1461287261, CORNER = 2065856830, GABLE = 1528653774;
/** the court behind nos 9-12, as today's outlines have it */
const COURT: NonNullable<House['courts']> = { rings: [[[-138.5, -10], [-133.1, -6.4], [-135.4, -3.1], [-140.7, -6.7]]], roof: 'tile', ground: 'unknown', high: 64.9 };
type Seen = HouseFront & { floor?: number; storeys?: number };
const old = { from: 1960, whole: true, frame: 'white' } as const;
const seen = new Map<number, Seen>([
  [FIVE, { ...old, wall: 'white' }],
  [FOUR, { ...old, wall: 'limeOld', roof: 'eaves', profile: { eaves: 72.6, ridge: 75.4 } }],
  [PAIR, { ...old, wall: 'limeOld' }],
  [SEVEN, { ...old, wall: 'limeOld' }],
  // its storeys go by the street before the main door; the lane behind climbs over them
  [MATERNITY, { ...old, floor: 66.9, wall: 'limePrimrose' }],
  [CHAPTER, { ...old, wall: 'white', roof: 'eaves', profile: { eaves: 73.78, ridge: 76.6 } }],
  [LANE, { ...old, wall: 'limeOld', roof: 'hip', profile: { eaves: 68.83, ridge: 70.6 } }],
  [TALL, { ...old, wall: 'limeOld', roof: 'eaves', profile: { eaves: 74.78, ridge: 77.4 } }],
  [YELLOW, { ...old, wall: 'white', roof: 'hip', profile: { eaves: 71.25, ridge: 74.18 } }],
  [LOW, { ...old, wall: 'limeOld', roof: 'hip', profile: { eaves: 65.48, ridge: 68.41 } }],
  // the two houses on either side of the lane to the north-west: on the slide their walls are white
  [CORNER, { from: 1960, whole: true, wall: 'white', roof: 'hip', profile: { eaves: 70.3, ridge: 72.9 } }],
  [GABLE, { from: 1960, whole: true, wall: 'white' }],
]);
/** A tall round stack with a collar under its mouth, `at` metres from the forum. */
function stack(kit: MeshKit, [x, z]: P, r: number, y0: number, y1: number, detail: number, paint = 'white') {
  const n = detail ? 6 : 10, ring = (y: number, k: number) => Array.from({ length: n }, (_, i) => { const a = -i * 2 * Math.PI / n; return v3(x + Math.cos(a) * k, y, z + Math.sin(a) * k); });
  kit.material = paint;
  const at: [number, number][] = [[y0, r], [y1 - 0.5, r], [y1 - 0.5, r * 1.25], [y1 - 0.34, r * 1.25], [y1 - 0.34, r], [y1, r * 0.8]];
  for (let i = 1; i < at.length; i++) kit.loft(ring(...at[i - 1]), ring(...at[i]), [false, i === at.length - 1]);
}

/** The roofs of four houses as they were measured for today: the slide shows the same hips, and the parapets before them. */
export function measured(h: House, now = false): HouseFront['profile'] {
  if (h.seed === FIVE) { // two gabled dormers to the square and a white stack at the end of the ridge, as coutinhos.ts has the roof
    const [[x, z], [a, b]] = h.outline!, l = Math.hypot(a - x, b - z), dx = (a - x) / l, dz = (b - z) / l, p = (u: number, v: number): P => [x + dx * u + dz * v, z + dz * u - dx * v];
    const box = (u: number, v: number, du: number, dv: number) => [p(u + du, v - dv), p(u + du, v + dv), p(u - du, v + dv), p(u - du, v - dv)];
    return { eaves: 71.81, ridge: 75.2, measured: { outline: h.outline!, roof: { slopes: [[0.403, 0.5701, 79.4194], [-0.3939, -0.5625, 71.8157], [0.6595, -0.4369, 72.2051]], groups: [[0, 1, 2]],
      caps: [...[6.88, 11.93].map((u) => ({ ring: box(u, 2.33, 0.93, 1.43), plane: [0, 0, 74.08] as const, dormer: true, tiled: true, gable: 0.43 })), { ring: box(14.85, 5.2, 0.62, 0.45), plane: [0, 0, 77.7] as const, chimney: true }] } } };
  }
  // nos 9-12: the body on the square, and lower wings round a court behind it, as the laser survey has them today
  if (h.seed === FOUR) { const it = largoSePlot({ ...h, courts: h.courts ?? COURT, lidar: undefined, adjoining: undefined }).lidar; return it?.parts && { eaves: it.eaves, ridge: it.ridge, parts: it.parts }; }
  if (h.seed === SEVEN) { const it = largoSePlot({ ...h, lidar: undefined }).front?.profile; return it?.measured && { ...it, measured: { ...it.measured, roof: { ...it.measured.roof, panels: undefined } } }; }
  if (h.seed === PAIR) return cabidoPlot({ ...h, lidar: undefined }).front?.profile;
  // the blind white gable over no 4-8 on the slide, and the roof over nos 27-29 on the card, stand as high as the laser has them today (its points of 2024: a ridge of 75.5 m, only the stacks reach 76.6)
  if (h.seed === GABLE) return { eaves: 75.57, ridge: 79.33, measured: { outline: h.outline!, roof: { slopes: [[-0.4462, 0.3267, 82.54], [0.521, -0.3843, 75.57]], groups: [[0, 1]] } } };
  if (h.seed === CHAPTER && !now) return { eaves: 73.78, ridge: 75.5, measured: { outline: h.outline!, roof: { slopes: [[0.3723, 0.4173, 73.94], [-0.4256, -0.4463, 77.19]], groups: [[0, 1]] } } };
  if (h.seed !== MATERNITY) return;
  const { lidar, adjoining } = largoSePlot({ ...h, adjoining: undefined, lidar: { eaves: 79.8, ridge: 83.3 } });
  if (!lidar?.compound) return;
  // without the glass and the skylights of later years; the gabled dormers behind the parapet are those of the slide and the inventory
  // today the glass over the terrace begins 1.7 m behind that wall: its two dormers end before it. On the slide the slope there is bare; the photograph commons-98 has two gables with spikes there, the card something dark in the same places
  const dormer = (k: number, u: number, top: number, deep: number, from = 0.95) => { const f = (v: number, o: number): P => { const [[x, z], [a, b]] = [h.outline![k], h.outline![(k + 1) % h.outline!.length]], l = Math.hypot(a - x, b - z), dx = (a - x) / l, dz = (b - z) / l; return [x + dx * v + dz * o, z + dz * v - dx * o]; };
    return { ring: [f(u + 0.62, from), f(u + 0.62, deep), f(u - 0.62, deep), f(u - 0.62, from)], plane: [0, 0, top] as const, gable: 0.42, tiled: true, dormer: true, ...(now ? {} : { cheeks: 'white' as const }) }; };
  return { eaves: 80.05, ridge: lidar.ridge, measured: { outline: h.outline!, adjoining,
    roof: { ...lidar.compound, ...(now ? {} : { panels: undefined }), caps: [...lidar.compound.caps!.filter((c) => now || (c.finish !== 'glassRoof' && !c.chimney)), dormer(6, 3.5, 82.35, 3), ...(!now ? [dormer(7, 1.2, 82.6, 2.6), dormer(7, 5.6, 82.6, 2.6)] : []), ...(now ? [dormer(7, 3.1, 82.75, 1.6, 0.45), dormer(7, 6.9, 82.75, 1.6, 0.45)] : [])] } } };
}
export const raise = (h: House, floor: number): House => {
  const up = h.floor - floor;
  return { ...h, floor, ...(h.land && { land: h.land.map((v) => typeof v === 'number' ? v + up : v.map((q) => q + up)) }) };
};
/** The land before the fronts as the square lies now, by the laser survey: the build took it from a coarser ground, up to two metres higher (velhaTerrace.ts). */
export function settled(h: House, year: number): House {
  const o = h.outline; if (!o || !h.land) return h;
  const along = (k: number, n: number) => Array.from({ length: n }, (_, i): P => { const [a, b] = [o[k], o[(k + 1) % o.length]], t = i / (n - 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; });
  // (a wall of `land` has no value for its far corner: that is the first value of the next wall)
  const set = (to: House, walls: Record<number, readonly number[]>, foot: number): House => {
    const by = (y: number) => Math.round((y - to.floor) * 100) / 100, n = to.land!.length;
    return { ...to, foot: Math.min(to.foot ?? foot, foot), land: to.land!.map((v, k) => {
      if (walls[k]) return walls[k].slice(0, -1).map(by);
      const corner = walls[(k + n - 1) % n]?.at(-1); return corner == null ? v : typeof v === 'number' ? by(corner) : [by(corner), ...v.slice(1)];
    }) };
  };
  const level = (k: number, n: number) => along(k, n).map(([x, z]) => velhaLevel(x, z, year));
  if (h.seed === FIVE) return set(raise(h, 59), { 0: level(0, 8), 3: [59.3, 59, 58.75, 58.6, 58.5] }, 57.9);
  if (h.seed === FOUR) return set(h, { 0: along(0, 7).map((_, i) => footwayAt(11.06 * i / 6, year)) }, 59.6);
  if (h.seed === PAIR) return set(h, { 0: along(0, 5).map((_, i) => footwayAt(11.06 + 10.15 * i / 4, year)), 1: level(1, 6) }, 60.3);
  if (h.seed === SEVEN) return set(h, { 0: along(0, 13).map(([x, z]) => velhaFoot(x, z, year)), 8: level(8, 5) }, 61.6);
  if (h.seed === MATERNITY && year < 2026) return set(h, { 6: level(6, 4), 7: level(7, 5) }, 64.2);
  return h;
}
export function seVelha1960Plot(h: House): House {
  const it = seen.get(h.seed);
  if (!it || !h.outline) return h;
  const { floor, storeys, ...front } = it;
  const profile = measured(h); if (profile) front.profile = profile;
  return { ...settled(floor ? raise(h, floor) : h, 1960), ...(h.seed === FOUR && !h.courts ? { courts: COURT } : {}), ...(storeys ? { floors: storeys } : {}), front };
}

const row = (us: readonly number[], half: number, y0: number, y1: number, more: Partial<Hole> = {}) => us.map((u) => w(u, half, y0, y1, { grid: [2, 3], ...more }));
const doors = (us: readonly number[], half: number, y1: number, more: Partial<Hole> = {}) => us.map((u) => d(u, half, y1, { colour: 'timberDark', ...more }));
/** French windows, each with an iron balcony of its own, or all behind one rail `from`–`to` along a wall `l` long. */
const out = (us: readonly number[], half: number, y1: number, more: Partial<Hole> = {}) => row(us, half, 0.05, y1, { balcony: 'iron', sill: false, ...more });
const behind = (us: readonly number[], half: number, y1: number, l: number, from: number, to: number, more: Partial<Hole> = {}) => out(us, half, y1, more).map((o, i) => i ? { ...o, balcony: undefined } : { ...o, rail: [from - l / 2, to - l / 2] as const });
const sash = { pane: 'sash', grid: [4, 4] } as const;

/** The same fronts serve today (seVelha2026.ts), in the paints of June 2026: `now`. */
export const laid = new Map<number, (h: House, now?: boolean) => Front>([
  // №4–8: five bays over five arches; a long balcony to the three in the middle, two short ones above
  [FIVE, (h, now) => {
    const five = [2, 4.95, 7.85, 10.75, 13.7], three = [1.9, 5.1, 8.3];
    // floors, band and balconies by the panorama of June 2026. On the slide five arches alike go down to the pavement, the wall about them is dark up to the band;
    // in 2006 two doors and three windows with sills
    const arch = { rise: 0.6, fanlight: true, colour: 'timberDark', surveyedEntry: true, raisedEntry: true } as const;
    return { floors: [4.4, 3.9, 4.51], look: { wall: 'white', ...(now ? {} : { low: 'plasterDark' }), band: now ? 'stoneOld' : 'ochre', wide: 0.16 },
      rows: {
        0: [five.map((u, i) => now && (i % 2 || i === 0) ? w(u, 0.6, 0.85, 2.4, { pane: 'casement', grid: [2, 3], rise: 0.6, colour: 'timberDark' }) : d(u, 0.62, 2.4, { ...arch, y0: i ? 0.06 : -0.3 })),
          five.map((u, i) => i % 4 ? { ...out([u], 0.55, 2.6, { rise: 0.2 })[0], ...(i === 1 ? { rail: [3.9 - 7.855, 11.8 - 7.855] as const } : { balcony: undefined }) } : row([u], 0.55, 0.85, 2.6, { rise: 0.2 })[0]),
          five.map((u, i) => i % 2 ? out([u], 0.55, 2.55, { rise: 0.2 })[0] : row([u], 0.55, 0.85, 2.55, { rise: 0.2 })[0])],
        3: [doors(three, 0.62, 2.5, { rise: 0.5 }), row(three, 0.55, 0.85, 2.6, { rise: 0.2 }), row(three, 0.55, 0.85, 2.55, { rise: 0.2 })],
      },
      draw: ({ kit, side, levels, detail }) => {
        if (detail > 1 || levels.length < 3) return;
        const top = levels[2] + 4.51;
        for (const k of [0, 3]) {
          const f = side(k);
          kit.material = 'stoneOld'; f.block(0, f.l, levels[1] - 0.42, levels[1] - 0.26, 0, 0.1);
          kit.material = now ? 'stoneOld' : 'ochre'; for (const u of [0.28, f.l - 0.28]) f.block(u - 0.28, u + 0.28, h.foot, top, 0, 0.05);
        }
        if (!detail) { const f = side(0); kit.material = 'stoneOld'; for (let j = 0; j < 6; j++) { const u = 4.1 + j * 1.5; f.block(u - 0.09, u + 0.09, levels[1] - 0.42, levels[1] - 0.1, 0, 0.5); } }
      } };
  }],
  // №9–12: four doors over steps, a balcony to every window above them, plain sashes at the top
  [FOUR, (_, now) => {
    const four = [0.97, 3.81, 6.8, 9.9], half = [0.5, 0.58, 0.58, 0.76], sill = [-0.85, -0.5, now ? -0.42 : -0.45, 0.2], entry = { colour: 'timberDark', surveyedEntry: true, raisedEntry: true }, leaf = now ? 'doorGreen' : 'timberDark'; // (nos 10 and 11 are dark green on the panorama of June 2026)
    return { parts: 'front', floors: [4.05, 3.43, 3.9], look: { wall: 'limeOld', band: 'stoneOld', wide: 0.14, roof: { form: 'eaves', over: 0.45, pitch: 0.4, tile: 'tile' } },
      rows: { 0: [four.map((u, i) => d(u, half[i], i === 3 ? 2.88 : 3.02, { ...entry, ...(i === 1 || i === 2 ? { colour: leaf } : {}), y0: sill[i], rise: i === 3 ? 0.46 : 0.32, fanlight: i === 3 })), out(four, 0.5, 2.25, { rise: 0.2 }), row(four, 0.5, 0.8, 2.2, { ...sash, rise: 0.2 })] },
      draw: ({ side, kit, levels, detail }) => {
        if (levels.length < 3) return;
        const f = side(0), y = levels[0], top = levels[2] + 3.9; kit.material = 'stoneOld';
        for (const i of [1, 2]) f.block(0, f.l, levels[i] - 0.22, levels[i] - 0.1, 0, 0.08);
        // a tall cornice under the tiles: a string, a whitewashed frieze and cavetto, a thin stone lip (commons-99)
        for (const [a, b, o, stuff] of [[-1.15, -1.03, 0.06, 'stoneOld'], [-0.5, -0.3, 0.1, 'limeOld'], [-0.3, -0.14, 0.2, 'limeOld'], [-0.14, -0.05, 0.32, 'stoneOld']] as const) { kit.material = stuff; f.block(0, f.l, top + a, top + b, 0, o); }
        if (detail > 1) return;
        // nos 10 and 11: a straight head, the arch over it walled up and whitewashed inside its stone frame
        for (const i of [1, 2]) {
          const u = four[i], r = half[i], n = 8, arc = Array.from({ length: n + 1 }, (_, k): P => { const t = k / n * 2 - 1; return [u + r * t, y + 3.02 + 0.32 * (1 - t * t)]; }), put = ([v, h]: P) => { const [x, z] = f.point(v, 0.02); return v3(x, h, z); }, out3 = v3(f.n[0], 0, f.n[1]);
          kit.material = 'limeOld'; f.panel(u - r, u + r, y + 2.62, y + 3.02, 0.02);
          for (let k = 0; k < n; k++) kit.quad(put([arc[k][0], y + 3.02]), put([arc[k + 1][0], y + 3.02]), put(arc[k + 1]), put(arc[k]), out3);
          kit.material = leaf; f.block(u - r, u + r, y + 2.52, y + 2.62, -0.1, 0.02);
          if (now && i === 2) { f.block(u - r, u + r, y + 2.2, y + 2.27, -0.12, -0.02); kit.material = 'glass'; f.panel(u - r + 0.05, u + r - 0.05, y + 2.27, y + 2.52, -0.03); }
        }
        kit.material = 'stoneOld'; f.block(four[3] - 1, f.l - 0.05, y - 0.02, y + 0.2, 0, 0.3); for (const i of [0, 1, 2]) f.block(four[i] - 0.75, four[i] + 0.75, y + sill[i] - 0.16, y + sill[i], 0, 0.28);
      } };
  }],
  // №13–14: two bays only, two broad doors below, a terrace behind the parapet
  [PAIR, () => {
    const two = [2.45, 7.55];
    return { floors: [4.35, 3.55, 3.75, 3.69], look: { wall: 'limeOld', band: 'stoneOld', wide: 0.15 },
      rows: { 0: [doors(two, 0.95, 3.35), row(two, 0.68, 0.9, 2.55, sash), out(two, 0.6, 2.6), row(two, 0.62, 0.95, 2.5, sash)] },
      draw: ({ side, kit, levels, detail }) => {
        if (detail > 1 || levels.length < 4) return;
        const f = side(0), top = levels[3] + 3.69;
        kit.material = 'stoneOld';
        for (const i of [1, 2, 3]) f.block(0, f.l, levels[i] - 0.18, levels[i] - 0.06, 0, 0.07);
        f.block(0, f.l, top - 0.2, top, 0, 0.42);
        // on the terrace, in the white wall at its back: a brown door under a tiled hood and a small window in a yellow frame (the slide)
        const back = ([a, da]: P, [b, db]: P) => { const p = f.point(a, -da), q = f.point(b, -db), l = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = v3(-t[1], 0, t[0]);
          const at = (u: number, y: number, o: number) => v3(p[0] + t[0] * u + n.x * o, y, p[1] + t[1] * u + n.z * o); return { n, at, panel: (u0: number, u1: number, y0: number, y1: number, o: number) => kit.quad(at(u0, y0, o), at(u1, y0, o), at(u1, y1, o), at(u0, y1, o), n) }; };
        const door = back([3.8, 6.75], [6.2, 6.3]), pane = back([6.2, 6.3], [10.6, 5.4]), deck = 75.9;
        kit.material = 'timberDark'; door.panel(0.6, 1.4, deck, deck + 1.75, 0.03);
        kit.material = 'tile'; kit.quad(door.at(0, deck + 1.8, 0.65), door.at(2.3, deck + 1.8, 0.65), door.at(2.3, deck + 2.02, 0), door.at(0, deck + 2.02, 0), v3(0, 1, 0)); kit.quad(door.at(0, deck + 1.79, 0.65), door.at(0, deck + 2, 0), door.at(2.3, deck + 2, 0), door.at(2.3, deck + 1.79, 0.65), v3(0, -1, 0));
        kit.material = 'ochre'; pane.panel(1.3, 2.1, deck + 0.55, deck + 1.55, 0.02); kit.material = 'glass'; pane.panel(1.42, 1.98, deck + 0.67, deck + 1.43, 0.035);
      } };
  }],
  // №16–20: seven tall lights under round heads; the three in the middle behind one rail
  [SEVEN, (h, now) => {
    const l = 26, seven = [2.9, 6.6, 10.4, 13.7, 17, 20.7, 24.2], floor = (k: number) => { const land = h.land?.[0]; return Array.isArray(land) ? land[Math.round(k / l * (land.length - 1))] : 0; };
    // the same bay round the corner on Rua do Cabido, its lowest light nearly to the ground behind a low grille. What is further up that wall is hidden on the photograph: a second bay as on the square is a guess
    const lane = [2.6, 6.3], up = (us: readonly number[]) => row(us, 0.52, 1.15, 2.9, { rise: 0.52 }), high = (us: readonly number[]) => row(us, 0.52, 0.87, 2.93, { rise: 0.52 }), low = { pane: 'casement', grid: [2, 4], rise: 0.6, colour: 'timberDark', surveyedEntry: true, raisedEntry: true } as const;
    return { floors: [3.82, 5.1, 4.85], look: { wall: 'limeOld', band: 'limeCream', wide: 0.13 },
      rows: { 0: [
        // (the heads are level, the thresholds go up with the street; today the first and the third are windows over a wall, sills at 64.4 m)
        seven.map((u, i) => i === 0 || i === 2 ? w(u, 0.6, now ? 0 : floor(u) + 0.03, 1.8, now ? { ...low, surveyedEntry: undefined, raisedEntry: undefined, lowSill: true, sill: true } : low) : d(u, 0.65, 1.8, { y0: floor(u) + 0.12, rise: 0.6, colour: 'timberDark', fanlight: true, surveyedEntry: true, raisedEntry: true })),
        seven.map((u, i) => i > 1 && i < 5 ? { ...out([u], 0.52, 2.9, { rise: 0.52 })[0], ...(i === 2 ? { rail: [9.4, 18.3].map((v) => v - l / 2) as [number, number] } : { balcony: undefined }) } : up([u])[0]),
        seven.map((u, i) => i > 1 && i < 5 ? row([u], 0.52, 0.08, 2.93, { rise: 0.52, sill: false })[0] : high([u])[0])],
        8: [[w(6.3, 0.6, -1.05, 1.8, low)], up(lane), high(lane)] },
      draw: ({ side, kit, levels, detail }) => {
        if (levels.length < 3) return;
        const top = levels[2] + 4.85;
        for (const k of [0, 8]) {
          const f = side(k); kit.material = 'limeCream';
          for (const i of [1, 2]) f.block(0, f.l, levels[i] - 0.25, levels[i] - 0.05, 0, 0.09);
          // the cornice under the tiles and a strip up the corner
          f.block(0, f.l, top - 0.95, top - 0.85, 0, 0.06); f.block(0, f.l, top - 0.5, top - 0.25, 0, 0.16); f.block(0, f.l, top - 0.25, top - 0.03, 0, 0.3);
          const [a, b] = k ? [f.l - 0.75, f.l] : [0, 0.75]; f.block(a, b, levels[0] - 2.6, top - 0.5, 0, 0.05);
          if (detail > 1) continue;
          kit.material = now ? 'oxblood' : 'iron'; const grille = (u: number, r: number, y: number) => { f.block(u - r, u + r, y + 0.86, y + 0.92, 0.01, 0.06); if (!detail) for (let j = 1; j < 8; j++) { const v = u - r + 2 * r * j / 8; f.block(v - 0.015, v + 0.015, y, y + 0.9, 0.02, 0.05); } };
          if (k) grille(6.3, 0.56, levels[0] - 1.02); else for (const u of seven.slice(2, 5)) grille(u, 0.5, levels[2] + 0.1);
        }
      } };
  }],
  // №22–24, the town's maternity then: yellow between white strips, a white parapet over a cornice on all its walls to the square
  [MATERNITY, (_, now) => {
    const three = [1.9, 4.8, 7.7], pair = [1.85, 5.15], south = [1.5, 4.1, 6.7], end = [2.2, 4.6];
    const first = (us: readonly number[]) => row(us, 0.55, 0.75, 2.6, { rise: 0.24 }), second = (us: readonly number[]) => row(us, 0.55, 0.8, 2.5);
    return { floors: [4.7, 4.4, 4.05], look: { wall: 'limePrimrose', band: 'white', wide: 0.2, roof: { form: 'hip', over: 0, pitch: 0.4, tile: 'tile' } },
      rows: {
        // (the door of no 21 is left of its window: Street View, June 2026)
        6: [[d(2.5, 0.6, 2.9, { y0: -0.62, colour: 'timberDark', rise: 0.24, fanlight: true }), w(5.15, 0.55, 0.9, 2.7, { grid: [2, 3], rise: 0.24 })], first(pair), second(pair)],
        7: [[d(three[0], 0.62, 2.9, { colour: 'timberDark', rise: 0.24, fanlight: true }), ...row(three.slice(1), 0.62, 0.8, 2.9, { rise: 0.24 })], behind(three, 0.6, 2.6, 9.64, 0.25, 9.39, { rise: 0.24 }), second(three)],
        8: [row(south, 0.55, 1.2, 2.9), first(south), second(south)],
        0: [[d(2.2, 0.9, 3.5, { y0: 1.1, colour: 'timberDark' })], first(end), second(end)],
      },
      draw: ({ kit, side, levels, detail }) => {
        if (levels.length < 3) return;
        const top = levels[2] + 4.05, rail = 1.35;
        // three tall white stacks of the slide: two behind the parapet, one at the west end of the roof
        if (!now) { const south = side(8); stack(kit, south.point(4, -1.1), 0.37, 80.2, 84.5, detail); stack(kit, south.point(7.5, -1.1), 0.37, 80.2, 84.5, detail); stack(kit, [-88.5, 10.2], 0.3, 80.4, 86.6, detail); }
        for (const k of [6, 7, 8, 0]) {
          const f = side(k);
          kit.material = 'white';
          for (const i of [1, 2]) f.block(0, f.l, levels[i] - 0.2, levels[i] - 0.04, 0, 0.09);
          if (k !== 6) f.block(0, 0.5, levels[0], top - 0.3, 0, 0.06); if (k !== 7) f.block(f.l - 0.5, f.l, levels[0], top - 0.3, 0, 0.06);
          f.block(0, f.l, top - 0.34, top - 0.06, 0, 0.3);
          f.slab(0, f.l, top - 0.06, top + rail, -0.24, 0.02); f.slab(0, f.l, top + rail, top + rail + 0.14, -0.28, 0.08);
          if (detail > 1) continue;
          kit.material = 'stoneOld'; // sunk panels in the parapet
          const n = Math.max(2, Math.round(f.l / 3.2)); for (let j = 0; j < n; j++) { const a = f.l * j / n + 0.35, b = f.l * (j + 1) / n - 0.35; for (const y of [top + 0.3, top + rail - 0.3]) f.block(a, b, y, y + 0.05, 0.02, 0.05); for (const u of [a, b - 0.05]) f.block(u, u + 0.05, top + 0.3, top + rail - 0.25, 0.02, 0.05); }
        }
      } };
  }],
  // №27–29, once the chapter's: a grand row of balconies under the eaves, low sashes, broad arched doors. Yellow stonework on the card
  [CHAPTER, (_, now) => {
    // evenly spaced, the first 3.1 m from the corner: the panorama of today straight on, and the view of 1870 (ticket 1144)
    const bays = [3.15, 7.2, 11.2, 15.3];
    return { floors: [4, 3.1, 3.42], look: { wall: 'white', band: now ? 'stoneOld' : 'ochre', wide: 0.17, roof: { form: 'eaves', over: 0.5, pitch: 0.4, tile: 'tile' } },
      rows: { 0: [
        [w(bays[0], 0.7, 1, 2.75, { grid: [4, 4], rise: 0.45 }), d(bays[1], 1.15, 2.6, { colour: 'timberWorn', rise: 0.45 }), d(bays[2], 1.1, 2.6, { colour: 'timberWorn', rise: 0.45 }), d(bays[3], 0.75, 2.6, { colour: 'timberDark', rise: 0.4 })],
        row(bays, 0.6, 0.55, 2.05, sash), out(bays, 0.52, 2.5, { transom: true })] },
      draw: ({ kit, side, levels, detail }) => {
        if (detail > 1 || levels.length < 3) return;
        const f = side(0);
        // the broad stack with two cornices at the cathedral end of the ridge (the card)
        if (!now) for (const [out, y0, y1, paint] of [[0, 74.4, 75.9, 'stoneOld'], [0.12, 75.9, 76.08, 'stone'], [0, 76.08, 76.75, 'white'], [0.12, 76.75, 76.95, 'stone']] as const) { kit.material = paint; f.slab(0.5 - out, 1.7 + out, y0, y1, -3.4 - out, -2.5 + out); }
        kit.material = 'stoneOld'; f.block(0, f.l, levels[1] - 0.05, levels[1] + 0.06, 0, 0.05);
        kit.material = now ? 'stoneOld' : 'ochre';
        // three windows walled up, their stone frames left in the wall
        const ghost = (u: number, half: number, a: number, b: number) => { for (const v of [u - half, u + half - 0.15]) f.block(v, v + 0.15, a, b, 0, 0.05); for (const v of [a, b - 0.15]) f.block(u - half, u + half, v, v + 0.15, 0, 0.05); };
        ghost(9.45, 0.5, levels[1] + 0.5, levels[1] + 2.1); ghost(13.3, 0.72, levels[1] + 0.3, levels[1] + 2.4); ghost(13.3, 0.6, levels[2] + 0.1, levels[2] + 2.75);
        for (const u of bays) { f.block(u - 0.78, u + 0.78, levels[2] + 2.68, levels[2] + 2.8, 0, 0.12); f.block(u - 0.95, u + 0.95, levels[2] + 2.8, levels[2] + 2.95, 0, 0.26);
          if (!detail) for (const s of [-1, 1]) f.block(u + s * 0.6 - 0.1, u + s * 0.6 + 0.1, levels[2] - 0.38, levels[2] - 0.1, 0, 0.42); }
      } };
  }],
  // №31–32 on the corner of the lane: two doors in one frame, two sashes in brown timber over them, two more
  [LANE, (_, now) => {
    const two = [1.75, 3.6], leaf = now ? 'doorMaroon' : 'timberWorn', brown = { ...sash, frame: now ? 'white' : 'timberWorn' } as const;
    return { floors: [3.45, 2.5, 2.27], look: { wall: 'limeOld', band: leaf, wide: 0.13, roof: { form: 'hip', over: 0.35, pitch: 0.4, tile: 'tile' } },
      rows: { 3: [[d(1.1, 0.36, 2.7, { y0: 0.75, colour: leaf, raisedEntry: true }), d(2.22, 0.45, 2.7, { y0: 0.5, colour: leaf, raisedEntry: true })], row(two, 0.48, 0.4, 1.95, brown), row(two, 0.48, 0.35, 1.8, brown)] },
      // both doors in one plain frame of stone
      draw: ({ kit, side, levels, detail }) => { if (detail > 1) return; const f = side(3), y = levels[0]; kit.material = 'stoneOld'; for (const [a, b, low] of [[0.58, 0.74, 0.75], [1.46, 1.77, 0.5], [2.67, 2.83, 0.5]]) f.block(a, b, y + low, y + 2.7, 0, 0.05); f.block(0.58, 2.83, y + 2.7, y + 2.88, 0, 0.05); } };
  }],
  // №30: an oculus by the door, two sashes, two balconies on brackets, and a top storey put on later behind one long rail
  [TALL, (_, now) => {
    const two = [1.75, 5.7], three = [1.9, 4.4, 6.9];
    return { floors: [4.1, 3.3, 3, 2.39], look: { wall: 'limeOld', band: now ? 'stoneOld' : 'ochre', wide: 0.15, roof: { form: 'eaves', over: 0.7, pitch: 0.35, tile: 'tile' } },
      rows: { 0: [
        [w(two[0], 0.68, 1.5, 2.6, { rise: 0.4, grid: [3, 3] }), d(two[1], 0.62, 2.5, { colour: now ? 'doorMaroon' : 'oxblood', rise: 0.3 }), w(8.35, 0.34, 2.75, 3.15, { pane: 'dark', rise: 0.2 })],
        row(two, 0.58, 0.4, 1.95, sash), out(two, 0.55, 2.25), behind(three, 0.5, 1.95, 9.34, 0.15, 9.19, sash)] },
      draw: ({ kit, side, levels, detail }) => {
        if (detail || levels.length < 4) return;
        const f = side(0); kit.material = 'stoneOld';
        for (const u of two) for (const s of [-1, 1]) f.block(u + s * 0.55 - 0.09, u + s * 0.55 + 0.09, levels[2] - 0.36, levels[2] - 0.1, 0, 0.45);
      } };
  }],
  // №33: two bays to the cathedral; an oculus and two bays round the corner. Yellow between white strips in 2006, all white on the slide, where the top storey to the south has two broad windows and a thin line under them
  [YELLOW, (h, now) => {
    const two = [2.5, 5.9], south = [5, 8.1], eye = (y: number) => w(2.2, 0.36, y, y + 0.36, { pane: 'dark', rise: 0.3 });
    return { floors: [4.1, 3.9, 3.32], look: { wall: now ? 'yellow' : 'white', band: now ? 'limeOld' : 'white', wide: now ? 0.24 : 0.12, roof: { form: 'hip', over: 0.5, pitch: 0.4, tile: 'tile' } },
      rows: {
        1: [row(two, 0.58, 1.1, 2.75, { rise: 0.24 }), row(two, 0.58, 0.8, 2.4, { rise: 0.24 }), row(two, 0.58, 0.7, 2.1, { rise: 0.24 })],
        0: [[eye(1.6), w(south[0], 0.55, 1.1, 2.6, { grid: [2, 3] }), d(south[1], 0.6, 2.7, { colour: 'timberDark', fanlight: true })], [eye(1.4), ...row(south, 0.55, 0.8, 2.4)], now ? [eye(1.2), ...row(south, 0.55, 0.7, 2.1, { rise: 0.24 })] : row([1.8, 5.7], 0.8, 0.7, 2.35, { rise: 0.2 })],
      },
      draw: ({ kit, side, levels, detail }) => {
        if (detail > 1 || levels.length < 3) return;
        const top = levels[2] + 3.32;
        if (!now) { kit.material = 'stoneOld'; for (const k of [0, 1]) { const f = side(k); f.block(0, f.l, levels[2] - 0.1, levels[2] - 0.03, 0, 0.04); } return; }
        for (const k of [0, 1]) { const f = side(k); kit.material = 'limeOld'; f.block(0, f.l, levels[2] - 0.5, levels[2] + 0.02, 0, 0.05); f.block(0, f.l, top - 0.45, top, 0, 0.08); for (const u of [0.25, f.l - 0.25]) f.block(u - 0.25, u + 0.25, h.foot, top, 0, 0.05); }
      } };
  }],
  // №1–3 over the steps: three doors, three tall arched windows behind one rail, straight mouldings over them
  [LOW, () => {
    const three = [1.7, 4.5, 7.3];
    return { floors: [3.75, 4.34], look: { wall: 'limeOld', band: 'limeCream', wide: 0.14, roof: { form: 'hip', over: 0.5, pitch: 0.4, tile: 'tile' } },
      rows: { 0: [doors(three, 0.75, 2.6, { rise: 0.28 }), behind(three, 0.68, 2.55, 9, 0.5, 8.5, { rise: 0.26, grid: [2, 4] })] },
      draw: ({ kit, side, levels, detail }) => {
        if (detail > 1 || levels.length < 2) return;
        const f = side(0), top = levels[1] + 4.34; kit.material = 'limeCream';
        for (const u of three) f.block(u - 0.95, u + 0.95, levels[1] + 3.2, levels[1] + 3.34, 0, 0.14);
        f.block(0, f.l, top - 0.35, top - 0.05, 0, 0.16); for (const u of [0.2, f.l - 0.2]) f.block(u - 0.2, u + 0.2, levels[0], top, 0, 0.05);
      } };
  }],
  // 2556, over the roof of no 33 on the slide: two broad windows at the right end with a slit between them, a grille further left, a skylight and two white stacks
  [CORNER, () => ({ floors: [2.92, 2.92, 2.92, 2.92], look: { wall: 'white', band: 'limeCream', wide: 0.16 },
    rows: { 4: [undefined, undefined, undefined, [w(10.3, 0.15, 0.25, 1.6, { pane: 'dark', rise: 0.15 }), w(11.7, 0.6, 0.75, 2.2, { grid: [2, 1] })]] },
    draw: ({ kit, side, levels, detail }) => {
      stack(kit, [-166.2, 8.5], 0.45, 72, 75.1, detail); stack(kit, [-168.8, 10], 0.3, 70.9, 73, detail);
      if (detail > 1 || levels.length < 4) return;
      // (the build takes this half of the wall for a party wall: its window and its grille are drawn here)
      const f = side(4), y = levels[3]; kit.material = 'limeCream'; for (const s of [-1, 1]) f.block(8.4 + s * 0.68 - 0.08, 8.4 + s * 0.68 + 0.08, y + 0.5, y + 2.26, 0, 0.05); for (const v of [0.5, 2.1]) f.block(7.8, 9, y + v, y + v + 0.16, 0, 0.05);
      kit.material = 'glass'; f.panel(7.8, 9, y + 0.66, y + 2.1, 0.02); kit.material = 'white'; if (!detail) for (const u of [7.84, 8.4, 8.96]) f.block(u - 0.04, u + 0.04, y + 0.66, y + 2.1, 0.02, 0.05);
      kit.material = 'dark'; f.panel(3.95, 5.25, y + 0.25, y + 1.75, 0.015); kit.material = 'iron'; if (!detail) for (let i = 0; i < 7; i++) f.block(4.02 + i * 0.19, 4.06 + i * 0.19, levels[3] + 0.2, levels[3] + 1.75, 0, 0.05);
      const up = (u: number, d: number) => { const [x, z] = f.point(u, -d); return v3(x, 70.9 + d * 0.365 + 0.06, z); };
      kit.material = 'glass'; kit.quad(up(4.2, 1.3), up(5.1, 1.3), up(5.1, 2.4), up(4.2, 2.4), v3(0, 1, 0));
    } })],
  // 4097 over no 4–8: a blind white gable to the south, two stacks on its far slope
  [GABLE, () => ({ floors: [4.1, 4.1, 4.1, 4.09], look: { wall: 'white', roof: { form: 'gable', over: 0.3, pitch: 0.55, tile: 'tile' } }, rows: { 1: [[], [], [], []] },
    draw: ({ kit, detail }) => { stack(kit, [-155.6, -5], 0.28, 78.2, 80.7, detail, 'stoneOld'); stack(kit, [-152.3, -6.5], 0.42, 76.2, 79.7, detail, 'stoneOld'); } })],
]);
export const seVelha1960Seeds = [...seen.keys()];
export function seVelha1960(h: House, look: Look): Look {
  const set = laid.get(h.seed);
  return set && h.front?.from === 1960 && h.outline ? dress(h, look, set(h)) : look;
}
