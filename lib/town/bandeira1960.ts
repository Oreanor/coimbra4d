import type { CompoundRoof, House, P } from './city.ts';
import type { Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { seated } from './bandeiraFeet.ts';
import { arched, balusters, bow, crest, dormer, door3, front, front540, G21, G23, hood, poly, shop } from './bandeira540.ts';
import { caps, front544, light } from './bandeira544.ts';
import { boards, d, w } from './flores483.ts';
import { glazed, line, out, within } from './saragoca510.ts';

// Avenida Sá da Bandeira in 1960. Most of its houses have the fronts they have today (data/same-fronts.json sends them by the survey of 2026); here is what was otherwise, and two houses
// that are gone. Off the slides of about 1962 by Ernst Kers, the cards Passaporte delcampe-301352413 (about 1937–1947) and Hilda 6 delcampe-517156529 (after 1947), and delcampe-1011866360
// of the 1970s. Dossier: sites/coimbra-timeline/dossiers/year-1960/avenida-sa-da-bandeira-houses.md. Metres along the front from its left end, heights over the floor of the house.

/** The gabled house where the offices of nº 45 stand now, and the white house on the place of the tower nº 115. */
const GABLED = 1529678451, WHITE = 369492029;
const EAVES: Record<number, { eaves: number; rise: number }> = { [GABLED]: { eaves: 10.7, rise: 3.1 }, [WHITE]: { eaves: 11.2, rise: 2.6 } };

const gone = new Map<number, Front>([
  // nº 45: seven openings in a row, windows by turns with French windows, over them one balcony from end to end and a broad gable under deep dark eaves. Trees hide the ground floor
  // on every view: its doors stand under the windows by guess.
  [GABLED, front({ length: 15.6, floors: [4.3, 3.52, 2.88],
    rows: [[1.5, 3.55, 5.65, 7.9, 10.2, 12.2, 14.1].map((u, i) => i % 2 ? boards(u, .58, 3, 'timberDark', { fanlight: true }) : shop(u, .6, .5, 3)),
      [1.5, 3.55, 5.65, 7.42, 8.38, 10.2, 12.2, 14.1].map((u) => [3.55, 7.42, 8.38, 12.2].includes(u) ? within(u, .36, 4.36, 6.85, { rise: .14, ...G23 }) : arched(u, .4, 5.25, 6.85, .14, G23)),
      [4.1, 6, 7, 8.9, 12.8].map((u) => w(u, .38, 7.88, 10.3, { balcony: 'iron', rail: [.1, 15.5], ...G23 }))],
    look: { wall: 'limeCream', band: 'limeAsh', wide: .15, frame: 'limeOld' },
    draw: ({ kit, f, side, y, detail }) => {
      line(kit, f, 'limeAsh', y + 3.95, y + 4.15, .08); kit.material = 'limeAsh'; f.slab(0, 15.6, y + 7.62, y + 7.84, 0, .75);
      const top = (u: number, over = 0) => y + 10.7 + 3.1 * (1 - Math.abs(u - 7.8) / 7.8) + over;
      light(kit, f, 6.7, .45, y + 10.75, y + 12.2, 0, detail, { frame: 'limeOld', band: 'limeAsh' });
      // the boards under the deep eaves of the gable
      kit.material = 'timberDark'; for (const [a, b] of [[-.55, 7.8], [7.8, 16.15]] as const) poly(kit, f, [[a, top(a, -.24)], [b, top(b, -.24)], [b, top(b, .02)], [a, top(a, .02)]], -.05, .62);
      kit.material = 'tile'; for (const [a, b] of [[-.55, 7.8], [7.8, 16.15]] as const) poly(kit, f, [[a, top(a, .02)], [b, top(b, .02)], [b, top(b, .1)], [a, top(a, .1)]], -.3, .68);
      // two slits high in the gable over the theatre's yard
      const s = side(3), m = s.l / 2 - .1; for (const u of [m - .35, m + .35]) { kit.material = 'limeAsh'; s.block(u - .27, u + .27, y + 11.25, y + 12.65, 0, .03); kit.material = 'glass'; s.panel(u - .17, u + .17, y + 11.35, y + 12.55, .04); }
    } })],
  // on the place of nº 115: white, five axes and a closed bay of glass at the right end, carved gables over the cornice. Seen from the air only: the storeys and the axes are sure, the carving is a guess.
  [WHITE, front({ length: 11.3, floors: [4, 3.7, 3.5],
    rows: [[shop(1, .5, .5, 2.9), boards(2.75, .55, 3, 'timberDark', { fanlight: true }), shop(4.5, .5, .5, 2.9), shop(6.25, .5, .5, 2.9), boards(8, .5, 3, 'timberDark', { fanlight: true })],
      [1, 2.75, 4.5, 6.25, 8].map((u) => u === 4.5 ? out(u, .48, 4.1, 6.6, 3.4, 5.6, G23) : w(u, .46, 4.95, 6.6, G23)), [1, 2.75, 4.5, 6.25, 8].map((u) => w(u, .46, 8.6, 10.2, G23))],
    look: { wall: 'white', band: 'limeSand', wide: .17, frame: 'white' },
    draw: ({ kit, f, y, detail }) => {
      line(kit, f, 'limeSand', y + 3.75, y + 3.95, .1); line(kit, f, 'limeSand', y + 7.5, y + 7.65, .07); kit.material = 'limeSand'; f.slab(0, 9, y + 10.75, y + 11, 0, .2); f.slab(0, 9, y + 11, y + 11.2, -.1, .4);
      for (const at of [.6, 4.4, 8.1]) { kit.material = 'white'; f.slab(9.15, 11.15, y + at, y + at + 2.6, -.1, .5); kit.material = 'glass'; f.panel(9.3, 11, y + at + .9, y + at + 2.35, .52); if (detail < 1) { kit.material = 'white'; for (let i = 1; i < 4; i++) f.slab(9.3 + 1.7 * i / 4 - .025, 9.3 + 1.7 * i / 4 + .025, y + at + .9, y + at + 2.35, .5, .55); } }
      kit.material = 'white'; for (const [u, k] of [[2.75, 1.5], [6.7, 1.2]] as const) { poly(kit, f, [[u - k, y + 11.2], ...bow(u, k * .8, y + 12.1, k * .75), [u + k, y + 11.2]], -.3, 0); light(kit, f, u, .42, y + 11.45, y + 12.5, 0, detail, { rise: .2 }); }
      if (detail < 2) { kit.material = 'limeSand'; for (const [u, k] of [[2.75, 1.5], [6.7, 1.2]] as const) hood(kit, f, u, k * .8, y + 12.1, k * .75, .16, .1); }
    } })],
]);

/** Fronts of today with what the views of those years show otherwise. */
const then = new Map<number, () => Front>([
  // nº 5–7: a white balustrade over the cornice where the flat dormers are, no tiles on the wall
  [1484034153, () => { const now = front544(1484034153)!; const R = [2.1, 4.85, 7.4, 10.05, 12.7];
    return { ...front({ length: 14.7, floors: [4.3, 5.15], rows: [R.map((u, i) => i === 2 ? arched(u, 1.05, .1, 2.62, .4, { pane: 'shop', own: true }) : i === 4 ? door3(u, .72, 2.62, .35, 'timberDark') : arched(u, .72, .1, 2.62, .35, { pane: 'shop', own: true })),
      R.map((u, i) => i === 2 ? out(u, .5, 4.52, 6.15, 6.1, 8.8, G23) : within(u, .48, 4.58, 6.15, G23))], more: { 5: [[], []] }, look: { wall: 'limeDove', band: 'limeSand', wide: .2, frame: 'white' },
      draw: ({ kit, f, y, detail }) => {
        kit.material = 'limeSand'; for (const [a, b] of [[0, 1.38], [2.82, 4.13], [5.57, 6.35], [8.45, 9.33], [10.77, 11.98], [13.42, 14.7]]) f.block(a, b, y - 1, y + .15, 0, .06);
        line(kit, f, 'limeSand', y + 4.03, y + 4.28, .12); line(kit, f, 'limeSand', y + 7.4, y + 7.61, .08); line(kit, f, 'limeSand', y + 8.75, y + 9.08, .2); line(kit, f, 'limeSand', y + 9.08, y + 9.4, .42); kit.material = 'limeSand'; for (const u of [.02, 14.3]) f.block(u, u + .38, y + .15, y + 8.75, 0, .08);
        for (const u of R) { const k = u === 7.4 ? 1.05 : .72; hood(kit, f, u, k + .02, y + 2.64, k > 1 ? .42 : .37, .28, .09, 8); for (const s of [-1, 1]) f.block(Math.min(u + s * k, u + s * (k + .3)), Math.max(u + s * k, u + s * (k + .3)), y - .6, y + 2.66, 0, .09); f.block(u - k - .3, u + k + .3, y + 3.3, y + 4.03, 0, .05); if (detail < 2) f.block(u - .72, u + .72, y + 6.42, y + 6.56, 0, .14); }
        f.slab(6, 8.9, y + 3.92, y + 4.47, -.02, .5);
        kit.material = 'white'; const posts = [0, 3.5, 6.1, 8.7, 11.3, 14.28]; for (const u of posts) f.slab(u, u + .42, y + 9.4, y + 10.5, -.05, .36); for (let i = 1; i < posts.length; i++) balusters(f, posts[i - 1] + .42, posts[i], y + 9.4, .16, detail, .98, .26);
      } }), parts: now.parts }; }],
  // nº 17–19: whole, a shop of two openings where the boards are
  [921333939, () => front({ length: 7.8, floors: [3.27, 5.35],
    rows: [[boards(1.7, .45, 2.42, 'timberDark'), shop(3.6, .8, .35, 2.5), boards(5.95, .75, 2.5, 'timberDark', { fanlight: true })], [...[1.15, 3.3].map((u) => within(u, .44, 4.33, 6.55, G23)), out(5.8, .52, 3.74, 6.61, 4.85, 7, G21)]],
    look: { wall: 'limeIce', low: 'limeAsh', band: 'limeTan', wide: .17, frame: 'white' },
    draw: ({ kit, f, y, detail }) => {
      line(kit, f, 'limeAsh', y + 2.79, y + 3.16, .14); line(kit, f, 'limeTan', y + 3.32, y + 3.5, .08); line(kit, f, 'limeTan', y + 7.4, y + 7.53, .06); line(kit, f, 'limeTan', y + 8.09, y + 8.33, .18); line(kit, f, 'limeTan', y + 8.33, y + 8.57, .36);
      kit.material = 'limeTan'; if (detail < 2) { for (const u of [1.15, 3.3]) { f.block(u - .62, u + .62, y + 6.76, y + 6.9, 0, .13); crest(f, u, y + 6.82, .18, .1); } caps(f, [1.15, 3.3], .7, y + 4.09, .12); }
      for (const u of [1.2, 5.75]) dormer(kit, f, u, .5, y + 8.67, y + 9.63, -.5, detail, { wall: 'limeOld', peak: .45 });
    } })],
  // nº 21–27: two dormers with tiled gables where four of zinc are
  [1339042419, () => front({ length: 15.2, floors: [4.77, 6.48],
    rows: [[boards(1.1, .55, 3.8, 'timberPale'), arched(3, .52, 2, 3.8, .16, G23), arched(4.9, .52, 2, 3.8, .16, G23), d(7.05, .72, 3.69, { rise: .2, colour: 'dark', blind: true }), arched(9.6, .52, 2, 3.8, .16, G23), arched(11.7, .5, 2, 3.8, .16, G23), boards(13.65, .52, 3.9, 'timberDark', { fanlight: true })],
      [1.1, 3, 4.9, 7.3, 9.65, 11.7, 13.7].map((u, i) => i === 2 || i === 4 ? out(u, .52, 5.15, 8.17, u - .98, u + .98, { ...G23, rise: .16 }) : arched(u, .52, 5.9, 8.17, .16, G23))],
    look: { wall: 'limeCream', band: 'limeSand', wide: .17, frame: 'white' },
    draw: ({ kit, f, y, around, detail }) => {
      kit.material = 'limeGrey'; around(0, 15.2, -1, 1.1, .05); line(kit, f, 'limeSand', y + 4.5, y + 4.66, .06); line(kit, f, 'limeTan', y + 9.63, y + 9.82, .09); line(kit, f, 'limeSand', y + 10.55, y + 10.82, .2); line(kit, f, 'limeSand', y + 10.82, y + 11.09, .42); kit.material = 'limeSand'; f.block(14.8, 15.2, y + 1.1, y + 10.49, 0, .06);
      if (detail < 2) { caps(f, [1.1, 3, 7.3, 11.7, 13.7], .76, y + 5.59, .13); caps(f, [3, 4.9, 9.6, 11.7], .76, y + 1.72, .13); }
      for (const u of [4.2, 10.9]) dormer(kit, f, u, .75, y + 11.25, y + 12.55, -.7, detail, { wall: 'limeCream', frame: 'white', peak: .6 });
    } })],
  // nº 53: lived in, its shops open
  [1275177901, () => { const now = front544(1275177901)!; return { ...now, look: { ...now.look, wall: 'limeOld', frame: 'white' }, rows: { ...now.rows, 0: [[boards(1.35, .62, 2.3, 'timberDark'), shop(3.5, .8, .4, 2.3), boards(5.2, .6, 2.3, 'timberDark'), boards(7.35, .42, 2.2, 'timberDark'), shop(9.45, .7, .4, 2.3), boards(11.15, .65, 2.3, 'timberDark'), boards(13.1, .7, 2.3, 'timberDark')], ...now.rows[0]!.slice(1)] } }; }],
  // nº 70–72: the three arches of stone its twin nº 74–76 has kept
  [1546334709, () => { const now = front540(1546334709)!, { draw } = now; return { ...now, look: { ...now.look, low: 'limeTan' },
    rows: { ...now.rows, 0: [[door3(1.4, .5, 2.55, .48, 'timberDark'), arched(4.6, .88, .1, 2.4, .85, { pane: 'shop', own: true }), door3(7.7, .5, 2.55, .48, 'timberDark')], ...now.rows[0]!.slice(1)] },
    draw: (x) => { draw?.(x); const f = x.side(0), { kit, y } = x; kit.material = 'limeTan'; for (const u of [1.4, 7.7]) hood(kit, f, u, .67, y + 2.55, .65, .3, .12); hood(kit, f, 4.6, 1.05, y + 2.4, 1.02, .35, .14); line(kit, f, 'limeTan', y + 4.05, y + 4.3, .14); } }; }],
  // nº 104, a garage then: blank walls under the arched lights, a wide doorway between slender posts under the bowed window. The tower at the left end is on no view: as today, without the poles.
  [484510057, () => { const now = front544(484510057)!, C = [8.3, 12.2, 23.9, 27.9]; return { ...front({ length: 30, floors: [4.2, 4.1, 4.2],
    rows: [[w(1.8, .36, 1.1, 3.4, G23), glazed(3.25, .44, 3.4, 'dark'), glazed(4.75, .36, 3.4, 'dark'), w(15.05, .42, 1, 3.5, { grid: [2, 4] }), d(17.95, 1.55, 3.6, { colour: 'dark', blind: true }), w(20.85, .42, 1, 3.5, { grid: [2, 4] })],
      [arched(3.1, .8, 5.45, 6.75, .78, { grid: [3, 2] }), ...C.map((u) => arched(u, .68, 4.4, 5.65, .66, { grid: [3, 2] })), w(14.9, .55, 4.4, 6.5, { grid: [4, 2] }), arched(17.95, 1.85, 4.4, 6.35, .45, { grid: [8, 3] }), w(20.95, .48, 4.4, 6.5, { grid: [4, 2] })].sort((p, q) => p.u - q.u),
      [w(2.03, .23, 9.2, 10.45, { grid: [1, 2] }), arched(3.15, .45, 8.4, 10.6, .42, { grid: [2, 3] }), w(4.27, .23, 9.2, 10.45, { grid: [1, 2] })]],
    look: { wall: 'limeRose', band: 'limeCream', wide: .2, frame: 'timberDark' },
    draw: ({ kit, f, y, around, detail }) => {
      kit.material = 'limeCream'; around(0, 30, -1, .45, .06); for (const [a, b] of [[0, 14], [21.9, 30]]) f.block(a, b, y + 3.95, y + 4.15, 0, .07); f.block(14, 21.9, y + 3.9, y + 4.3, 0, .16);
      for (const u of [6.1, 13.75, 21.6, 29.5]) f.block(u, u + .5, y + .45, y + 8.3, 0, .1); for (const [a, b] of [[15.55, 16], [19.9, 20.35]]) { f.block(a, b, y - .6, y + 3.9, 0, .14); f.block(a, b, y + 4.3, y + 6.4, 0, .12); }
      hood(kit, f, 17.95, 2, y + 6.4, .65, .3, .16); for (const u of [3.1, ...C]) f.slab(u - .12, u + .12, y + (u === 3.1 ? 7.45 : 6.25), y + (u === 3.1 ? 7.85 : 6.6), 0, .14);
      for (const [a, b] of [[6.1, 13.75], [22.1, 30]]) f.block(a, b, y + 7, y + 7.18, 0, .06); for (const [a, b] of [[6.1, 14.2], [21.7, 30]]) f.slab(a, b, y + 8.2, y + 8.42, -.3, .16);
      // the gable over the doorway, a block in steps on its top
      kit.material = 'limeRose'; poly(kit, f, [[14, y + 8.2], [21.9, y + 8.2], [21.9, y + 8.35], [17.95, y + 9.2], [14, y + 8.35]], -.5, .04);
      kit.material = 'limeCream'; for (const [p, q] of [[13.8, 17.95], [22.1, 17.95]]) for (const [k, o] of [[0, .18], [-.45, .08]]) { const a = [p, y + 8.3 + k] as const, b = [q, y + 9.2 + k] as const; poly(kit, f, p < q ? [a, b, [b[0], b[1] + .17], [a[0], a[1] + .17]] : [b, a, [a[0], a[1] + .17], [b[0], b[1] + .17]], k ? 0 : -.5, o); }
      f.slab(16.8, 19.1, y + 9, y + 9.45, -.5, .12); f.slab(16.65, 19.25, y + 9.45, y + 9.65, -.55, .22); if (detail < 2) poly(kit, f, [[17.65, y + 8.75], [17.95, y + 8.3], [18.25, y + 8.75]], 0, .12);
      for (const u of [0, 5.7]) f.block(u, u + .5, y + .45, y + 12.3, 0, .09); f.block(0, 6.2, y + 8.05, y + 8.25, 0, .12); f.slab(-.02, 6.25, y + 12.3, y + 12.55, -.3, .2); f.slab(-.02, 6.25, y + 12.55, y + 12.72, -.3, .32);
    } }), parts: now.parts }; }],
]);
/** Paint alone. Nº 11–15 was pale grey-blue and nº 63 a pale pink about 1962; on the air view after 1947 the others are all pale, nº 81–87 and 121–125 near white: the dark red, the deep blue
 *  and the olive of today are later. Which pale paint each had is a guess. */
const painted: Record<number, string> = { 1996703973: 'limeIce', 751300676: 'limeBlush', 742133898: 'limeIce', 364499035: 'limeDove', 1877440001: 'limeCream', 37962306: 'limeRose', 1345066673: 'limeOld', 382535953: 'white' };
/** The front of today in another paint: what the drawing adds in the colour of the wall changes with it. */
const repainted = (now: Front, to: string): Front => {
  const { draw } = now, from = now.look.wall;
  return { ...now, look: { ...now.look, wall: to }, draw: draw && ((x) => draw({ ...x, kit: new Proxy(x.kit, { set: (kit, key, value) => Reflect.set(kit, key, key === 'material' && value === from ? to : value, kit), get: (kit, key) => { const v = Reflect.get(kit, key, kit); return typeof v === 'function' ? v.bind(kit) : v; } }) })) };
};

export const bandeira1960Seeds = [...gone.keys(), ...then.keys(), ...Object.keys(painted).map(Number)];

/** A ridge along the street and, over the gabled front, another across it, at one height. Planes are told from the first corner. */
function roofOf(h: House): CompoundRoof {
  const [a, b, , q] = h.outline!, { eaves, rise } = EAVES[h.seed], on = h.floor + eaves, L = Math.hypot(b[0] - a[0], b[1] - a[1]), e: P = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  let n: P = [-e[1], e[0]]; if ((q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1] < 0) n = [-n[0], -n[1]];
  const D = (q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1], t = 2 * rise / L, s = 2 * rise / D, up = ([x, z]: P, k: number, c: number): [number, number, number] => [x * k, z * k, on + c];
  const long = [up(n, s, 0), up(n, -s, s * D)];
  return h.seed === GABLED ? { slopes: [up(e, t, 0), up(e, -t, t * L), ...long], groups: [[0, 1], [2, 3]] } : { slopes: long, groups: [[0, 1]] };
}
/** The plot of a vanished house: its storeys and its eaves. */
export const bandeira1960Plot = (h: House): House => gone.has(h.seed) && !h.front && !h.drawnAs && h.outline?.length === 4 ? { ...h, floors: 3, front: { from: 1960, whole: true, frame: 'white', wall: 'white', roof: 'eaves', profile: { eaves: h.floor + EAVES[h.seed].eaves, ridge: h.floor + EAVES[h.seed].eaves + EAVES[h.seed].rise } } } : h;
export const bandeira1960 = (h: House, look: Look): Look => {
  const own = h.drawnAs ? undefined : gone.get(h.seed);
  if (own && h.outline?.length === 4) return { ...dress(h, look, seated(h, own)), seam: undefined, parapet: undefined, measuredStoreys: true, chimneys: 1, roof: { ...look.roof, form: 'gable', tile: 'tile', over: .3, compound: roofOf(h) } };
  if (!h.drawnAs) return look;
  const now = painted[h.seed] && (front540(h.seed) ?? front544(h.seed)), was = now ? repainted(now, painted[h.seed]) : then.get(h.seed)?.();
  return was ? { ...dress(h, look, seated(h, was)), seam: undefined, parapet: undefined, measuredStoreys: true, roof: look.roof } : look;
};
