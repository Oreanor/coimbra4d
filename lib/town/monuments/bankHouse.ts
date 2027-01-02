import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { P } from '../city.ts';
import { deck } from './estrela.ts';
import { bankCoat, bankGarland, bankShield, keystone } from './bankCarving.ts';
import { bankRange } from './bankRange.ts';
import { archAt } from '../glazing.ts';
import { facade, footOf, shaped, v3, type Facade, type MeshKit } from './modernParts.ts';

// The Bank of Portugal on the Largo da Portagem (Adães Bermudes, 1907-12): a pavilion with a clock under a hipped mansard, its left corner one quarter round of three bays, the long side to the avenue.
// Measured off portugal-645 (1909-13), scaled by the laser survey (top 40.34 m, decks 33.24 m), and off two street views of September 2026: both agree within 0.3 m. What changed: until the 1960s
// the windows had no grilles and the metal of the roof was grey (portugal-717 of 1958); the walls were as pale as the stone at first and dull pink by 1964 (commons-130); today they are rose, with grilles, and the hips and the lantern are green.
// The back shows over its late range from the avenue and from Rua da Sota (street views of 2026 and 2014): pairs of arches at the ends, three square windows between, the parapet higher in the middle.
// GUESSED: the lower storey of the back (only that it has windows is seen, through the louvres), the sills of its upper windows before the terrace, the roofs before 2024, the paint of 1934, the year of the grilles and of the green metal. The name on the frieze is left out. Dossier: sites/coimbra-timeline/dossiers/today/banco-de-portugal-1335.md.
// Metres from the middle of the front, over the floor of the record (25.2 m over the sea; the pavement is 1.8 m lower).

const W = 7.5, DEEP = 23.7, REAR = 27, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** The corner: a quarter of a round. The pavilion: its middle, half its width, how far it stands out. */
const R = 3.9, CX = -W + R, CZ = -R, MID = 0.45, HALF = 4.05, OUT = 0.35;
/** The top of the plinth, the string at the springing, the one between the floors, the cornice, the parapet, the deck behind it. */
const PLINTH = -0.75, STRING = 1.25, BELT = 3.15, CORNICE = 7.7, TOP = 8.5, DECK = 8.04;
/** The head of the pavilion: its cornice, its attic. */
const HEAD = 9.15, ATTIC = 10.3;
type Hole = { u: number; half: number; y0: number; spring: number; rise: number };
/** Pieces of an arch seen near to. */
const ROUND = 8;
type Look = { wall: string; grille: boolean; hips: string; plain?: boolean };
type Run = { f: Facade; a: number; b: number };
const arched = (u: number, half = 0.58): Hole => ({ u, half, y0: -0.5, spring: 1.45, rise: half }), flat = (u: number, half = 0.55): Hole => ({ u, half, y0: 4.1, spring: 6.1, rise: 0 });
const triple = (u: number, k = 1): Hole[] => [{ u: u - 0.93 * k, half: 0.33 * k, y0: 4.1, spring: 5.75, rise: 0 }, { u, half: 0.5 * k, y0: 4.1, spring: 5.85, rise: 0.5 * k }, { u: u + 0.93 * k, half: 0.33 * k, y0: 4.1, spring: 5.75, rise: 0 }];

/** Mouldings along a row of faces: each from, to, and how far out. */
function band(runs: readonly Run[], list: readonly (readonly [number, number, number])[], matter = 'stone') { for (const { f, a, b } of runs) { f.kit.material = matter; for (const [y0, y1, d] of list) f.block(a, b, y0, y1, -0.05, d); } }
/** The round corner as flat pieces, their outer edges `out` from its wall meeting. */
const arc = (kit: MeshKit, n: number, out = 0): Run[] => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n * Math.PI / 2, h = (R + out) * Math.tan(Math.PI / 4 / n); return { f: facade(kit, CX - Math.sin(t) * R, CZ + Math.cos(t) * R, -Math.sin(t), Math.cos(t)), a: -h, b: h }; });

/** Glazing of a window: white frame, a post, a transom; today a grille before it. */
function glaze(f: Facade, o: Hole, look: Look, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f, { u, half: h, y0, spring } = o, top = spring + o.rise, bar = (a: number, b: number, c: number, d: number, at: number) => f.panel(u + a, u + b, c, d, at);
  kit.material = 'white'; bar(-0.035, 0.035, y0, top - 0.02, -0.19);
  if (detail) { if (look.grille) { kit.material = 'iron'; for (const y of [y0 + 0.2, spring - 0.1]) bar(-h, h, y, y + 0.05, 0.05); } return; }
  const cross = o.rise ? spring - 0.1 : spring - 0.5; bar(-h, h, cross, cross + 0.07, -0.185); bar(-h, h, y0, y0 + 0.08, -0.185); for (const s of [-1, 1]) bar(s > 0 ? h - 0.06 : -h, s > 0 ? h : -h + 0.06, y0, archAt(o, ROUND, u + s * (h - 0.06)), -0.185); // (up to the arch; what is over it lies inside the wall)
  if (o.rise > 0.4 && !look.plain) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const e = (k: number, w: number) => { const q = k / 3 * Math.PI / 2; return f.at(u + s * (Math.sin(q) * h * 0.86 + w), spring - 0.1 + o.rise * 0.62 * (1 - Math.cos(q)) + w, -0.183); }; kit.quad(e(i, 0), e(i + 1, 0), e(i + 1, 0.05), e(i, 0.05), f.out); } // the post parts in two branches
  if (!look.grille) return;
  kit.material = 'iron'; const n = Math.max(2, Math.round(h * 2 / 0.19)), line = 0.014;
  for (let i = 0; i <= n; i++) { const x = -h + 0.03 + (h * 2 - 0.06) * i / n, y = o.rise ? spring + o.rise * Math.sqrt(Math.max(0, 1 - (x / h) ** 2)) : top; bar(x - line, x + line, y0 + 0.05, y - 0.02, 0.06); }
  for (const y of [y0 + 0.07, y0 + 0.3, spring - 0.06]) bar(-h, h, y, y + 0.03, 0.065);
  if (look.plain) return;
  // two scrolls under the head
  const r = Math.min(0.17, h * 0.42), c = 6; for (const s of [-1, 1]) for (let i = 0; i < c; i++) { const [p, q] = [i, i + 1].map((k) => k / c * Math.PI * 1.7 - s * 0.4), e = (t: number, k: number) => f.at(u + s * r * 1.08 + Math.cos(t) * k, spring - 0.28 + Math.sin(t) * k, 0.075); kit.quad(e(p, r), e(q, r), e(q, r - 0.03), e(p, r - 0.03), f.out); }
}
/** A stretch of wall with its windows cut out, each in a stone frame. */
function wall(f: Facade, a: number, b: number, y0: number, y1: number, list: readonly Hole[], look: Look, detail: Detail, matter = look.wall, frame = 0.15) {
  const { kit } = f, n = [ROUND, 6, 2][detail], near = detail === 0; kit.material = matter;
  if (detail === 2) { f.panel(a, b, y0, y1, 0); kit.material = 'glass'; for (const o of list) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring + o.rise * 0.7, 0.04); return; }
  f.wall(a, b, y0, y1, [...list], n, { depth: 0.24, reveal: 'stone', back: 'glass' });
  for (const o of list) { glaze(f, o, look, detail); if (frame) { kit.material = 'stone'; if (near) f.surround(o, frame, 0.07, n); else { f.panel(o.u - o.half - frame, o.u - o.half, o.y0, o.spring, 0.04); f.panel(o.u + o.half, o.u + o.half + frame, o.y0, o.spring, 0.04); if (o.rise <= 0) f.panel(o.u - o.half - frame, o.u + o.half + frame, o.spring, o.spring + frame, 0.04); else f.surround(o, frame, 0.04, n, false); } } }
}
/** What stands under an upper window: a slab with two hooks and holes, balusters, or a plain field. */
function apron(f: Facade, u: number, half: number, kind: 'hooks' | 'posts' | 'field', detail: Detail, d = 0.2) {
  const { kit } = f; if (detail === 2) return;
  kit.material = 'stone'; if (detail) { f.block(u - half, u + half, BELT, 4.1, 0, d); return; } f.block(u - half, u + half, BELT, 4.02, 0, d - 0.05); f.block(u - half - 0.06, u + half + 0.06, 3.96, 4.1, 0, d + 0.06); f.block(u - half - 0.04, u + half + 0.04, BELT, BELT + 0.1, 0, d + 0.02);
  const at = d - 0.04, dot = (x: number, y: number, r: number, m = 'timberDark') => { kit.material = m; for (let i = 0; i < 6; i++) { const [p, q] = [i, i + 1].map((k) => k * Math.PI / 3); kit.tri(f.at(x, y, at), f.at(x + Math.cos(p) * r, y + Math.sin(p) * r, at), f.at(x + Math.cos(q) * r, y + Math.sin(q) * r, at), f.out); } };
  if (kind === 'field') { kit.material = 'stone'; f.block(u - half + 0.14, u + half - 0.14, 3.4, 3.84, 0, d); dot(u, 3.62, 0.11, 'stoneOld'); return; }
  if (kind === 'posts') { kit.material = 'timberDark'; const n = Math.max(4, Math.round(half * 2 / 0.24)); for (let i = 0; i < n; i++) { const x = u - half + (i + 0.5) * half * 2 / n; if (Math.abs(x - u) < 0.3) continue; f.panel(x - 0.055, x + 0.055, 3.35, 3.9, at); } }
  for (const s of [-1, 1]) { const k = kind === 'posts' ? 0.2 : half * 0.55; dot(u + s * k, 3.78, 0.065); dot(u + s * k, 3.44, 0.065); kit.material = 'stone'; f.block(u + s * k * 0.55 - 0.04, u + s * k * 0.55 + 0.04, 3.38, 3.84, 0, d + 0.03); } kit.material = 'stone'; f.block(u - 0.18, u + 0.18, 3.52, 3.7, 0, d + 0.03);
}
/** A flat pier with a leafy head, `w` half its width. */
function pier(f: Facade, u: number, w: number, y0: number, y1: number, detail: Detail, d = 0.1) {
  if (detail === 2) return; f.kit.material = 'stone'; if (detail) { f.panel(u - w, u + w, y0, y1, d); return; }
  f.block(u - w, u + w, y0, y1, 0, d); f.block(u - w - 0.05, u + w + 0.05, y0, y0 + 0.16, 0, d + 0.05);
  f.block(u - w - 0.02, u + w + 0.02, y1 - 0.42, y1 - 0.36, 0, d + 0.04); f.block(u - w - 0.08, u + w + 0.08, y1 - 0.09, y1, 0, d + 0.1); for (const s of [-1, 0, 1]) f.block(u + s * w * 0.72 - 0.05, u + s * w * 0.72 + 0.05, y1 - 0.34, y1 - 0.09, 0, d + 0.09 - Math.abs(s) * 0.02);
}
/** A parapet seen from both sides. */
function parapet(runs: readonly Run[], detail: Detail, y1 = TOP) { for (const { f, a, b } of runs) { f.kit.material = 'stone'; if (detail) { f.panel(a, b, CORNICE, y1, 0); f.kit.quad(f.at(a, y1, 0), f.at(b, y1, 0), f.at(b, y1, -0.25), f.at(a, y1, -0.25), UP); } else { f.panel(a, b, CORNICE, y1 - 0.12, 0); f.block(a, b, y1 - 0.12, y1, -0.3, 0.06); } f.kit.quad(f.at(a, CORNICE, -0.25), f.at(b, CORNICE, -0.25), f.at(b, y1, -0.25), f.at(a, y1, -0.25), f.out.clone().negate()); } }
function urn(kit: MeshKit, [x, z]: P, y: number, h: number, detail: Detail) { if (detail === 2) return; kit.material = 'stone'; const k = h / 1.3; turned(kit, x, z, [[0.24, y], [0.24, y + 0.1], [0.11, y + 0.2], [0.1, y + 0.32], [0.3, y + 0.5], [0.42, y + 0.78], [0.22, y + 0.84], [0.15, y + 1.02], [0, y + 1.3]].filter((_, i) => !detail || i % 2 === 0 || i === 5 || i === 8).map(([r, v]): [number, number] => [r * k, y + (v - y) * k]), detail ? 5 : 7); }
function post(kit: MeshKit, [x, z]: P, y: number, h: number, detail: Detail) { if (detail === 2) return; kit.material = 'stone'; turned(kit, x, z, detail ? [[0.2, y], [0, y + h]] : [[0.24, y], [0.24, y + 0.14], [0.15, y + 0.2], [0.17, y + 0.34], [0.14, y + 0.4], [0.1, y + h - 0.08], [0, y + h]], detail ? 4 : 5, Math.PI / 4); }
/** A low pediment on the cornice. */
function pediment(f: Facade, u: number, half: number, rise: number, detail: Detail) {
  const { kit } = f, y = CORNICE, p = (k: number, h: number, d: number) => f.at(u + k, y + h, d); kit.material = 'stone'; kit.tri(p(-half, 0, 0.08), p(half, 0, 0.08), p(0, rise, 0.08), f.out); if (detail === 2) return;
  for (const s of [-1, 1]) { kit.quad(p(s * half, 0, 0.3), p(0, rise, 0.3), p(0, rise - 0.16, 0.3), p(s * (half - 0.4), 0, 0.3), f.out); kit.quad(p(s * half, 0, 0.3), p(0, rise, 0.3), p(0, rise, -0.25), p(s * half, 0, -0.25), v3(0, 1, 0)); kit.quad(p(s * (half - 0.4), 0, 0.3), p(0, rise - 0.16, 0.3), p(0, rise - 0.16, 0.08), p(s * (half - 0.4), 0, 0.08), DOWN); }
}

export const bankHouse: Builder = (kit, it, ground, detail, year) => {
  const near = detail === 0, late = year > 1965, look: Look = { wall: year > 1945 ? 'rose' : 'plaster', grille: late, hips: late ? 'bronzePatina' : 'lead' };
  const foot = footOf(ground, [-W, -REAR, W, 0]), east = facade(kit, 0, 0, 0, 1), side = facade(kit, -W, 0, -1, 0), bay = facade(kit, -W - 0.15, 0, -1, 0), pav = facade(kit, MID, OUT, 0, 1);
  const turn = arc(kit, 3), from = MID + HALF, N = [9, 5, 3][detail];
  // the walls: the wing on the right, the round corner, the side with a bay forward at each end
  wall(east, from, W, foot, BELT, [arched(5.85)], look, detail); wall(east, from, W, BELT, CORNICE, [flat(5.85)], look, detail);
  for (const [i, { f, a, b }] of turn.entries()) { wall(f, a, b, foot, BELT, [arched(0)], look, detail); wall(f, a, b, BELT, CORNICE, i === 1 ? triple(0, 0.72) : [flat(0, 0.5)], look, detail, look.wall, i === 1 ? 0.06 : 0.15); }
  const A = -20.9, B = -7.3, H = 2.6, mids = [-16.9, -14.1, -11.3], broad = (u: number): Hole => ({ u, half: 0.8, y0: -0.5, spring: 1.8, rise: 0.22 });
  wall(side, A + H, B - H, foot, BELT, mids.map(broad), look, detail); wall(side, A + H, B - H, BELT, CORNICE, mids.map((u) => flat(u, 0.72)), look, detail);
  for (const m of [A, B]) { wall(bay, (m === A ? -DEEP : m - H), m + H, foot, BELT, [arched(m, 0.68)], look, detail); wall(bay, (m === A ? -DEEP : m - H), m + H, BELT, CORNICE, triple(m), look, detail, look.wall, 0.06); }
  kit.material = look.wall; for (const [z, n] of [[A + H, 1], [B - H, -1], [B + H, 1]] as const) kit.quad(v3(-W - 0.15, foot, z), v3(-W + 0.1, foot, z), v3(-W + 0.1, CORNICE, z), v3(-W - 0.15, CORNICE, z), v3(0, 0, n));
  bay.panel(B + H, CZ + 0.005, foot, CORNICE, R / Math.cos(Math.PI / 12) - R - 0.145); // (out to the edge of the round, whose flat pieces stand that far)
  // the back: a pair of arches at each end, three square windows between, which today open on the terrace
  const rear = facade(kit, 0, -DEEP, 0, -1), E0 = -W, E1 = W + 0.15, sill = late ? 3.6 : 4.1, bare = { ...look, plain: true }, upper = [-6.6, -5, -2.06, 0, 2.06, 5, 6.6].map((u): Hole => Math.abs(u) > 4 ? { u, half: 0.47, y0: sill, spring: 6.03, rise: 0.47 } : { u, half: 0.65, y0: sill, spring: 6.5, rise: 0 });
  wall(rear, E0, E1, BELT, CORNICE, upper, bare, detail, look.wall, 0.12); if (!late) wall(rear, E0, E1, foot, BELT, detail === 2 ? [] : upper.map((o): Hole => ({ u: o.u, half: o.half, y0: -0.5, spring: 1.7, rise: 0 })), bare, detail, look.wall, 0.12);
  else {
    // under the range: the wall goes on down to the lane, with a roller shutter in a stone frame
    const gate: Hole = { u: 0.33, half: 2.02, y0: foot, spring: -2.05, rise: 0 }, [g0, g1] = [gate.u - gate.half, gate.u + gate.half]; kit.material = look.wall; rear.panel(E0, E1, -1.7, BELT, 0);
    if (detail === 2) { rear.panel(E0, E1, foot, -1.7, 0); kit.material = 'lead'; rear.panel(g0, g1, foot, -2.05, 0.04); } else { rear.wall(E0, E1, foot, -1.7, [gate], 1, { depth: 0.3, reveal: 'stone', back: 'lead' }); kit.material = 'stone'; rear.block(g0 - 0.35, g0, foot, -1.7, 0, 0.08); rear.block(g1, g1 + 0.35, foot, -1.7, 0, 0.08); rear.panel(g0, g1, -2.05, -1.7, 0.08); kit.quad(rear.at(g0, -2.05, 0), rear.at(g1, -2.05, 0), rear.at(g1, -2.05, 0.08), rear.at(g0, -2.05, 0.08), DOWN); }
    if (near) { kit.material = 'plasterDark'; for (let y = -2.3; y > foot + 0.9; y -= 0.25) rear.panel(g0, g1, y, y + 0.025, -0.29); }
  }
  kit.material = look.wall; const blank = facade(kit, W, 0, 1, 0); blank.panel(0, DEEP, foot, TOP - 0.1, 0); blank.block(0, DEEP, TOP - 0.12, TOP, -0.28, 0.03); kit.quad(blank.at(0, DECK, -0.25), blank.at(DEEP, DECK, -0.25), blank.at(DEEP, TOP, -0.25), blank.at(0, TOP, -0.25), v3(-1, 0, 0));
  kit.material = look.wall; kit.quad(v3(-W - 0.142, foot, CZ + 0.004), v3(-W + 0.3, foot, CZ + 0.004), v3(-W + 0.3, CORNICE, CZ + 0.004), v3(-W - 0.142, CORNICE, CZ + 0.004), v3(0, 0, 1)); // (shuts the joint with the round)
  // the strings, the cornice and the parapet go round all of it
  const runs: Run[] = [{ f: east, a: from, b: W }, { f: side, a: A + H, b: B - H }, { f: bay, a: -DEEP, b: A + H }, { f: bay, a: B - H, b: CZ }], around = (list: readonly (readonly [number, number, number])[]) => { band(runs, list); for (const o of list) band(arc(kit, N, o[2] + 0.1), [[o[0], o[1], o[2] + 0.1]]); };
  if (detail < 2) around([[foot, PLINTH, 0.12]]); around([[CORNICE - 0.2, CORNICE, 0.45]]); if (detail < 2) { around([[BELT - 0.18, BELT, 0.16]]); } if (near) around([[CORNICE - 0.5, CORNICE - 0.2, 0.2]]); if (near) around([[CORNICE - 0.95, CORNICE - 0.85, 0.08]]);
  for (const o of [[CORNICE - 0.2, CORNICE, 0.45], ...(near ? [[CORNICE - 0.5, CORNICE - 0.2, 0.2], [CORNICE - 0.95, CORNICE - 0.85, 0.08], ...(late ? [] : [[BELT - 0.18, BELT, 0.1]])] : [])] as [number, number, number][]) band([{ f: rear, a: E0, b: E1 + o[2] }], [o]);
  parapet([...runs, { f: rear, a: E0, b: -4.05 }, { f: rear, a: 4.05, b: E1 }, ...arc(kit, N, 0.1)], detail); parapet([{ f: rear, a: -4.05, b: 4.05 }], detail, 8.95);
  if (detail < 2) { kit.material = 'stone'; for (const s of [-1, 1]) { rear.block(s * 3.6 - 0.48, s * 3.6 + 0.48, CORNICE, 9.05, -0.32, 0.1); if (near) rear.block(s * 3.6 - 0.3, s * 3.6 + 0.3, 9.05, 9.2, -0.26, 0.05); } post(kit, [W - 0.1, -DEEP + 0.25], TOP, 0.85, detail); }
  if (near) {
    for (const u of [-6.6, -5, 5, 6.6]) rear.block(u - 0.08, u + 0.08, 6.5, 6.74, 0, 0.12); for (const y of [8.12, 8.68]) rear.panel(-2.9, 2.9, y, y + 0.05, 0.02);
    for (let i = 0, y = late ? 3.56 : PLINTH; y < CORNICE - 0.6; i++, y += 0.36) rear.panel(E1 - (i % 2 ? 0.22 : 0.4), E1, y, Math.min(y + 0.36, CORNICE - 0.5), 0.025);
    kit.material = 'timberDark'; for (const c of [-6.1, -4.5, 4.5, 6.1]) for (let i = -2; i <= 2; i++) rear.panel(c + i * 0.16 - 0.035, c + i * 0.16 + 0.035, 8.02, 8.3, 0.012);
    // the ledge over the basement, where the avenue falls away
    const ledge = (list: readonly Run[], d: number) => { band(list, [[-1.9, -1.68, d]]); for (const { f, a, b } of list) kit.quad(f.at(a, -1.9, 0), f.at(b, -1.9, 0), f.at(b, -1.9, d), f.at(a, -1.9, d), DOWN); }; ledge(runs.slice(1), 0.3); ledge(arc(kit, 5, 0.38), 0.38); // (a block below the floor has no underside of its own)
  }
  // the string at the springing, from window to window
  const string = (f: Facade, a: number, b: number, holes: readonly Hole[], y = STRING) => { if (!near) return; kit.material = 'stone'; let u = a; for (const o of holes) { f.block(u, o.u - o.half - 0.15, y, y + 0.12, 0, 0.06); u = o.u + o.half + 0.15; } f.block(u, b, y, y + 0.12, 0, 0.06); };
  string(east, from, W, [arched(5.85)]); for (const { f, a, b } of turn) string(f, a, b, [arched(0)]); string(side, A + H, B - H, mids.map(broad)); string(side, A + H, B - H, mids.map((u) => flat(u, 0.72)), 5.6); for (const m of [A, B]) string(bay, (m === A ? -DEEP : m - H), m + H, [arched(m, 0.68)]);
  // under and over the windows
  apron(east, 5.85, 0.75, 'hooks', detail); for (const u of mids) apron(side, u, 0.82, 'field', detail, 0.12); for (const m of [A, B]) apron(bay, m, 1.3, 'posts', detail);
  turn.forEach(({ f }, i) => { if (i !== 1) apron(f, 0, 0.66, 'hooks', detail); });
  if (near) { for (const [f, u, y] of [[east, 5.85, 2.05], ...turn.map(({ f }) => [f, 0, 2.05] as const), ...mids.map((u) => [side, u, 2.05] as const), [bay, A, 2.15], [bay, B, 2.15]] as const) keystone(f, u, y, 0.62); for (const [f, u] of [[east, 5.85], [turn[0].f, 0], [turn[2].f, 0], ...mids.map((u) => [side, u] as const)] as const) keystone(f, u, 6.25, 0.38); for (const [f, u, k] of [[bay, A, 1], [bay, B, 1], [turn[1].f, 0, 0.72]] as const) { kit.material = 'stone'; f.surround({ u, half: 0.5 * k, y0: 5.85, spring: 5.85, rise: 0.5 * k }, 0.13, 0.1, 12, false); for (const s of [-1, 1]) f.block(u + s * 0.93 * k - 0.36 * k, u + s * 0.93 * k + 0.36 * k, 5.75, 5.87, 0, 0.1); } }
  // piers: two to a bay of the side, one each side of the windows at the corner and in the wing
  for (const m of [A, B]) for (const s of [-1, 1]) { pier(bay, m + s * 1.55, 0.17, BELT, CORNICE - 0.5, detail); pier(bay, m + s * 1.55, 0.2, PLINTH, BELT - 0.18, detail, 0.08); }
  for (const s of [-1, 1]) pier(east, 5.85 + s * 1.15, 0.2, BELT, CORNICE - 0.5, detail, 0.12); const half = turn[0].b; for (const t of [Math.PI / 6, Math.PI / 3]) { const r = half / Math.sin(Math.PI / 12); pier(facade(kit, CX - Math.sin(t) * r, CZ + Math.cos(t) * r, -Math.sin(t), Math.cos(t)), 0, 0.2, BELT, CORNICE - 0.5, detail, 0.1); }
  // toothed stones at the edges of the two bays
  if (near) { kit.material = 'stone'; for (const m of [A, B]) for (const s of [-1, 1]) { const e = (s < 0 && m === A ? -DEEP : m + s * H); for (let i = 0, y = PLINTH; y < CORNICE - 0.6; i++, y += 0.36) { const w = i % 2 ? 0.3 : 0.52, top = Math.min(y + 0.36, CORNICE - 0.5); bay.panel(s > 0 ? e - w : e, s > 0 ? e : e + w, y, top, 0.025); } } }
  // the balcony on the round corner
  const g = turn[1].f; if (detail < 2) {
    kit.material = 'stone'; const r0 = 1.02, m = near ? 8 : 4, q = (i: number, r: number, y: number) => { const t = Math.PI * i / m; return g.at(-Math.cos(t) * r, y, Math.sin(t) * r * 0.62); };
    for (let i = 0; i < m; i++) { const n = q(i, 1, 0).add(q(i + 1, 1, 0)).sub(g.at(0, 0, 0).multiplyScalar(2)), back = n.clone().negate(); for (const [r, y0, y1] of [[r0 + 0.1, BELT - 0.15, BELT + 0.05], [r0, BELT + 0.05, 3.95], [r0 + 0.06, 3.95, 4.1]]) kit.quad(q(i, r, y0), q(i + 1, r, y0), q(i + 1, r, y1), q(i, r, y1), n); kit.quad(q(i, r0 - 0.14, BELT), q(i + 1, r0 - 0.14, BELT), q(i + 1, r0 - 0.14, 4.1), q(i, r0 - 0.14, 4.1), back); kit.quad(q(i, r0 - 0.14, 4.1), q(i + 1, r0 - 0.14, 4.1), q(i + 1, r0 + 0.06, 4.1), q(i, r0 + 0.06, 4.1), UP); kit.tri(q(i, r0 + 0.1, BELT - 0.15), q(i + 1, r0 + 0.1, BELT - 0.15), g.at(0, BELT - 0.15, 0), DOWN); kit.tri(q(i, r0, BELT + 0.05), q(i + 1, r0, BELT + 0.05), g.at(0, BELT + 0.05, 0), UP); if (near) { kit.material = 'timberDark'; const c = (k: number, y: number) => q(i + k, r0 + 0.01, y); kit.quad(c(0.3, 3.38), c(0.7, 3.38), c(0.7, 3.84), c(0.3, 3.84), n); kit.material = 'stone'; } }
    for (const s of [-1, 1]) { g.block(s * 0.62 - 0.13, s * 0.62 + 0.13, 2.45, BELT - 0.15, 0, 0.28); g.block(s * 0.62 - 0.11, s * 0.62 + 0.11, 2.1, 2.45, 0, 0.16); g.block(s * 0.62 - 0.13, s * 0.62 + 0.13, 2.72, BELT - 0.15, 0.28, 0.46); }
  }
  // the parapet's ornaments
  for (const m of [A, B]) { pediment(bay, m, 1.95, 0.95, detail); urn(kit, [-W + 0.02, m], CORNICE + 0.9, 1.15, detail); for (const s of [-1, 1]) post(kit, [-W, Math.max(-DEEP + 0.25, m + s * 2.3)], TOP, 0.85, detail); }
  if (near) for (const u of mids) { kit.material = 'timberDark'; for (let i = 0; i < 7; i++) { const x = u - 0.72 + i * 0.24; side.panel(x - 0.05, x + 0.05, CORNICE + 0.18, TOP - 0.2, 0.012); } }
  const crest = arc(kit, 3, 0.1); for (const [f, w] of [[crest[0].f, 0.95], [crest[1].f, 0.95], [crest[2].f, 0.95], [east, 0.95]] as const) bankShield(f, f === east ? 5.75 : 0, CORNICE, w, detail);
  for (const t of [Math.PI / 6, Math.PI / 3]) urn(kit, [CX - Math.sin(t) * (R - 0.1), CZ + Math.cos(t) * (R - 0.1)], TOP, 0.9, detail); urn(kit, [W - 0.35, -0.12], TOP, 0.95, detail);
  pavilion(kit, pav, ground, foot, look, detail); roofs(kit);
  // the basement shows where the avenue falls away
  if (detail < 2) for (const [z, h, y0] of [[A, 0.5, -3.45], ...mids.map((u) => [u, 0.4, -2.9])]) { const f = z === A ? bay : side; kit.material = 'stoneOld'; f.panel(z - h - 0.09, z + h + 0.09, y0 - 0.09, -2.36, 0.124); kit.material = 'glass'; f.panel(z - h, z + h, y0, -2.45, 0.13); if (near) { kit.material = 'iron'; const n = Math.round(h * 10); for (let j = 0; j <= n; j++) { const x = z - h + 0.02 + (h * 2 - 0.04) * j / n; f.panel(x - 0.013, x + 0.013, y0, -2.45, 0.15); } if (z === A) f.panel(z - h, z + h, -2.95, -2.92, 0.152); } }
  if (late) bankRange(kit, foot, detail);
};

/** The pavilion: door, three tall windows behind two columns, two carved piers, the attic with the clock, the mansard and its lantern. */
function pavilion(kit: MeshKit, f: Facade, ground: (x: number, z: number) => number, foot: number, look: Look, detail: Detail) {
  const near = detail === 0, n = [12, 6, 2][detail], I = 2.72, IN = 0.42, sill = Math.max(-1.64, ground(MID, OUT + 0.5) + 0.16), door: Hole = { u: 0, half: 1, y0: sill, spring: 1.25, rise: 0.92 };
  // below: stone to the springing, then the colour of the house
  const low = (u: number): Hole => ({ u, half: 0.34, y0: -0.3, spring: 0.95, rise: 0 }), eye = (u: number): Hole => ({ u, half: 0.28, y0: 1.72, spring: 1.72, rise: 0.28 });
  kit.material = 'stone';
  if (detail === 2) { f.panel(-I, I, foot, STRING, 0); kit.material = look.wall; f.panel(-I, I, STRING, BELT, 0); kit.material = 'timberDark'; f.fill(door, 0.05, 4); } else {
    const walls: Hole[] = [low(-2), door, low(2)]; f.wall(-I, I, foot, STRING, [low(-2), { ...door, rise: 0 }, low(2)], 1, { depth: 0.3, reveal: 'stone', back: 'glass' });
    kit.material = look.wall; f.wall(-I, I, STRING, BELT, [{ ...door, y0: STRING }], n, { depth: 0.3, reveal: 'stone', back: 'timberDark' });
    for (const o of [walls[0], walls[2]]) { glaze(f, o, look, detail); kit.material = 'stone'; f.surround(o, 0.1, 0.07, 1); }
    // the leaves of the door, its fanlight
    kit.material = 'timberDark'; f.panel(-1, 1, sill, STRING, -0.29); kit.material = 'stone'; f.surround({ ...door, y0: STRING }, 0.34, 0.14, n); for (const s of [-1, 1]) f.block(s * 1.17 - 0.17, s * 1.17 + 0.17, foot, STRING, 0, 0.14); f.block(-I, -1.34, STRING - 0.08, STRING + 0.06, 0, 0.1); f.block(1.34, I, STRING - 0.08, STRING + 0.06, 0, 0.1);
    if (near) {
      kit.material = 'iron'; f.block(-0.03, 0.03, sill, STRING, -0.29, -0.24); for (const y of [sill + 0.25, 0.2, STRING - 0.08]) f.block(-1, 1, y, y + 0.06, -0.29, -0.24); for (let i = 1; i < 8; i++) { const a = i * Math.PI / 8; kit.beam(f.at(0, 1.27, -0.25), f.at(Math.cos(a) * 0.96, 1.25 + Math.sin(a) * 0.88, -0.25), 0.03, 0.03, f.out); }
      for (const s of [-1, 1]) for (const k of [0, 1]) { kit.material = 'glass'; f.panel(s * (0.3 + k * 0.38) - 0.13, s * (0.3 + k * 0.38) + 0.13, 0.35, STRING - 0.2, -0.28); }
      for (const u of [-2, 2]) { const ring = (r0: number, r1: number, d: number, m: string) => { kit.material = m; for (let i = 0; i < 14; i++) { const [p, q] = [i, i + 1].map((k) => k * Math.PI / 7), e = (t: number, r: number) => f.at(u + Math.cos(t) * r, 1.95 + Math.sin(t) * r, d); kit.quad(e(p, r0), e(q, r0), e(q, r1), e(p, r1), f.out); } }; ring(0.28, 0.44, 0.1, 'stone'); ring(0, 0.28, 0.03, 'glass'); kit.material = 'stone'; f.block(u - 0.02, u + 0.02, 1.68, 2.22, 0.03, 0.06); f.block(u - 0.42, u + 0.42, 1.3, 1.55, 0, 0.09); for (let i = 0; i < 14; i++) { const [p, q] = [i, i + 1].map((k) => k * Math.PI / 7), e = (t: number, d: number) => f.at(u + Math.cos(t) * 0.44, 1.95 + Math.sin(t) * 0.44, d); kit.quad(e(p, 0), e(q, 0), e(q, 0.1), e(p, 0.1), e((p + q) / 2, 0).sub(f.at(u, 1.95, 0))); } keystone(f, u, 2.34, 0.4); }
      keystone(f, 0, 2.3, 0.72, 1.5);
      kit.material = 'stoneOld'; const g0 = ground(MID, OUT + 0.5); if (sill > g0 + 0.05) f.block(-1.5, 1.5, g0 - 0.5, sill, 0, 0.55);
    } else { kit.material = 'glass'; for (const u of [-2, 2]) f.panel(u - 0.26, u + 0.26, eye(u).y0, 2.2, 0.03); }
  }
  // the recess with the three windows
  const r = facade(kit, MID, OUT - IN, 0, 1), tall = [-1.95, 0, 1.95].map((u): Hole => ({ u, half: 0.6, y0: 4.1, spring: 6.85, rise: 0 })), E = 7.3;
  wall(r, -I, I, BELT, E, tall, look, detail, 'stone', 0.08);
  kit.material = 'stone'; for (const s of [-1, 1]) kit.quad(f.at(s * I, BELT, 0), f.at(s * I, E, 0), f.at(s * I, E, -IN), f.at(s * I, BELT, -IN), v3(-s, 0, 0)); kit.quad(f.at(-I, E, 0), f.at(I, E, 0), f.at(I, E, -IN), f.at(-I, E, -IN), DOWN); kit.quad(f.at(-I, BELT, 0), f.at(I, BELT, 0), f.at(I, BELT, -IN), f.at(-I, BELT, -IN), UP);
  for (const o of tall) { apron(r, o.u, 0.72, 'hooks', detail, 0.34); if (near) { keystone(r, o.u, 6.95, 0.3); kit.material = 'white'; r.surround({ u: o.u, half: 0.52, y0: 6.05, spring: 6.05, rise: 0.22 }, 0.06, -0.15, 8, false); } }
  for (const u of [-0.98, 0.98]) { kit.material = 'stone'; if (detail === 2) { f.panel(u - 0.2, u + 0.2, BELT, E, -0.1); continue; } const p = f.at(u, 0, -0.2); turned(kit, p.x, p.z, near ? [[0.33, BELT], [0.33, BELT + 0.14], [0.27, BELT + 0.22], [0.3, BELT + 0.3], [0.25, BELT + 0.38], [0.225, 6.78], [0.26, 6.82], [0.24, 6.88], [0.24, 7], [0.33, 7.2], [0.34, 7.3]] : [[0.22, BELT], [0.2, 6.85], [0.33, 7.3]], near ? 10 : 6, 0, 'open'); if (near) for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3 + 0.52, x = p.x + Math.sin(t) * 0.27, z = p.z + Math.cos(t) * 0.27; turned(kit, x, z, [[0.03, 6.9], [0.07, 7.1], [0, 7.22]], 4); } }
  // the entablature, the two piers, the sides above the roofs
  const sides = [facade(kit, MID - HALF, 0, -1, 0), facade(kit, MID + HALF, 0, 1, 0)], back = facade(kit, MID, -5.6, 0, -1), span = (s: number): [number, number] => s ? [-OUT, 5.6] : [-5.6, OUT];
  kit.material = 'stone'; f.panel(-I, I, E, ATTIC, 0); for (const s of [-1, 1]) { const a = s > 0 ? I : -HALF, b = s > 0 ? HALF : -I; if (detail === 2) f.panel(a, b, foot, ATTIC, 0); else { f.block(a, b, foot, 8.55, 0, 0.1); f.panel(a, b, 8.5, ATTIC, 0); } }
  sides.forEach((g, i) => { const [a, b] = span(i); kit.material = 'stone'; g.panel(a, b, DECK, ATTIC, 0); g.panel(i ? -OUT : -0.15, i ? 0.15 : OUT, foot, DECK, 0); }); back.panel(-HALF, HALF, DECK, ATTIC, 0);
  const all: Run[] = [{ f, a: -HALF, b: HALF }, ...sides.map((g, i) => ({ f: g, a: span(i)[0], b: span(i)[1] })), { f: back, a: -HALF, b: HALF }];
  band(all, detail ? [[8.7, HEAD, 0.5]] : [[8.7, HEAD - 0.16, 0.34], [HEAD - 0.16, HEAD, 0.5]]); if (detail < 2) { band(all, [[ATTIC - 0.16, ATTIC, 0.14], ...(near ? [[HEAD, HEAD + 0.16, 0.1] as const] : [])]); band([{ f, a: -I, b: I }], [[E, E + 0.14, 0.06], [E + 0.34, E + 0.48, 0.12]]); for (const s of [-1, 1]) for (const [y0, y1, d] of [[7.66, 7.78, 0.2], [8.5, 8.7, 0.3]]) { kit.material = 'stone'; f.block(s > 0 ? I - 0.04 : -HALF - 0.05, s > 0 ? HALF + 0.05 : -I + 0.04, y0, y1, 0, d); } }
  if (near) { kit.material = 'stone'; for (let i = 0; i < 15; i++) { const u = -3.85 + i * 0.55; f.block(u - 0.09, u + 0.09, 8.5, 8.7, 0, Math.abs(u) > I ? 0.42 : 0.3); } for (const s of [-1, 1]) { const u = s * 3.385; f.block(u - 0.42, u + 0.42, -1, 0.75, 0.1, 0.16); f.block(u - 0.36, u + 0.36, 0.75, 0.9, 0.1, 0.2); f.block(s > 0 ? I - 0.04 : -HALF - 0.05, s > 0 ? HALF + 0.05 : -I + 0.04, STRING - 0.06, STRING + 0.1, 0.1, 0.2); } }
  for (const s of [-1, 1]) bankGarland(f, s * 3.385, 0.1, detail);
  // on the attic: two pedestals with urns, the clock between two tapering piers, a broken pediment and the coat of arms
  deck(kit, [[-HALF, -5.6 - OUT], [HALF, -5.6 - OUT], [HALF, 0], [-HALF, 0]].map(([x, z]): P => [x + MID, z + OUT]), ATTIC, 'stone');
  for (const s of [-1, 1]) { const u = s * 3.42; if (detail === 2) continue; kit.material = 'stone'; f.block(u - 0.62, u + 0.62, HEAD, ATTIC + 0.02, 0, 0.12); f.block(u - 0.7, u + 0.7, ATTIC - 0.12, ATTIC + 0.06, -0.3, 0.2); shaped(f, u, near ? [[0.62, ATTIC + 0.06], [0.56, ATTIC + 0.2], [0.3, ATTIC + 0.38], [0.22, ATTIC + 0.55]] : [[0.62, ATTIC + 0.06], [0.22, ATTIC + 0.55]], -0.45, 0.05); const p = f.at(u, 0, -0.2); urn(kit, [p.x, p.z], ATTIC + 0.5, 1.15, detail); }
  const a0 = ATTIC, C = a0 + 0.95, top = a0 + 2.3; kit.material = 'stone'; f.block(-1.25, 1.25, a0, top, -1.35, -0.08); f.block(-1.5, 1.5, top, top + 0.22, -1.1, 0.24); if (detail === 2) { kit.material = 'white'; f.panel(-0.42, 0.42, C - 0.42, C + 0.42, -0.05); } else {
    f.block(-1.45, 1.45, a0 - 0.02, a0 + 0.1, -0.1, 0.16);
    for (const s of [-1, 1]) { const u = s * 1.08, q = (w: number, y: number, d: number) => [f.at(u - w, y, d), f.at(u + w, y, d)] as const, [b0, b1] = q(0.17, a0 + 0.1, 0.1), [t0, t1] = q(0.27, top - 0.55, 0.14), [c0, c1] = q(0.17, a0 + 0.1, -0.1), [d0, d1] = q(0.27, top - 0.55, -0.1); kit.quad(b0, b1, t1, t0, f.out); kit.quad(b0, t0, d0, c0, v3(-1, 0, 0)); kit.quad(b1, t1, d1, c1, v3(1, 0, 0)); f.block(u - 0.33, u + 0.33, top - 0.55, top - 0.42, -0.1, 0.22); f.block(u - 0.25, u + 0.25, top - 0.42, top, -0.1, 0.16); if (near) { for (const k of [-0.12, 0, 0.12]) f.block(u + k - 0.022, u + k + 0.022, a0 + 0.2, top - 0.62, 0.1, 0.165); f.block(u - 0.19, u + 0.19, a0 - 0.5, a0 - 0.1, 0, 0.18); f.block(u - 0.13, u + 0.13, a0 - 0.72, a0 - 0.5, 0, 0.12); } kit.material = 'stone'; }
    // the broken pediment
    for (const s of [-1, 1]) { const q = (u: number, y: number, d: number) => f.at(s * u, y, d), y = top + 0.22; for (const d of [0.24]) kit.quad(q(1.55, y, d), q(0.5, y + 0.52, d), q(0.5, y + 0.34, d), q(1.2, y, d), f.out); kit.quad(q(1.2, y, 0.24), q(0.5, y + 0.34, 0.24), q(0.5, y + 0.34, 0.08), q(1.2, y, 0.08), DOWN); kit.quad(q(1.55, y, 0.24), q(0.5, y + 0.52, 0.24), q(0.5, y + 0.52, -1), q(1.55, y, -1), UP); kit.quad(q(0.5, y, 0.1), q(0.5, y + 0.52, 0.24), q(0.5, y + 0.52, -1), q(0.5, y, -1), v3(-s, 0, 0)); kit.tri(q(1.3, y, 0.1), q(0.5, y, 0.1), q(0.5, y + 0.4, 0.1), f.out); kit.quad(q(1.55, y, -1), q(0.5, y + 0.52, -1), q(0.5, y, -1), q(0.9, y, -1), f.out.clone().negate()); }
    // the face of the clock
    const m = near ? 22 : 10, disc = (rr: number, d: number, matter: string) => { kit.material = matter; for (let i = 0; i < m; i++) { const [p, q] = [i, i + 1].map((k) => k / m * Math.PI * 2); kit.tri(f.at(0, C, d), f.at(Math.cos(p) * rr, C + Math.sin(p) * rr, d), f.at(Math.cos(q) * rr, C + Math.sin(q) * rr, d), f.out); } }; disc(0.57, 0.1, 'stone'); disc(0.46, 0.11, 'bronze'); disc(0.42, 0.12, 'white');
    if (near) { kit.material = 'stone'; for (let i = 0; i < m; i++) { const [p, q] = [i, i + 1].map((k) => k / m * Math.PI * 2), e = (t: number, rr: number, d: number) => f.at(Math.cos(t) * rr, C + Math.sin(t) * rr, d); kit.quad(e(p, 0.57, 0.1), e(q, 0.57, 0.1), e(q, 0.57, 0), e(p, 0.57, 0), e((p + q) / 2, 1, 0).sub(f.at(0, C, 0))); } kit.material = 'bronze'; const hand = (t: number, a: number, b: number, w: number) => { const e = (k: number) => f.at(Math.sin(t) * k, C + Math.cos(t) * k, 0.14); kit.beam(e(a), e(b), w, 0.02, f.out, [true, true]); }; for (let i = 0; i < 12; i++) hand(i * Math.PI / 6, 0.32, 0.39, 0.03); hand(-1.32, 0, 0.22, 0.045); hand(0.78, 0, 0.33, 0.03); }
    bankCoat(f, top + 0.18, detail);
  }
  mansard(kit, look, detail);
}
/** The roof of the pavilion: four curved slopes of slate, stout hips, a round light to each side, a lantern with a flared cap. */
function mansard(kit: MeshKit, look: Look, detail: Detail) {
  const line: [number, number][] = detail === 2 ? [[1, 0], [0.76, 2], [0.42, 3.35]] : detail ? [[1, 0], [0.91, 1], [0.74, 2.05], [0.42, 3.35]] : [[1, 0], [0.97, 0.5], [0.91, 1], [0.84, 1.5], [0.74, 2.05], [0.6, 2.7], [0.42, 3.35]], cz = -2.72, q = (sx: number, sz: number, k: number) => { const [s, y] = line[k]; return v3(MID + sx * 3.1 * s, ATTIC + y, cz + sz * 2.85 * s); }, S: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  for (let k = 0; k + 1 < line.length; k++) S.forEach(([x, z], i) => { const [a, b] = S[(i + 1) % 4], n = v3(x + a, 0.5, z + b); kit.material = 'slateDark'; kit.quad(q(x, z, k), q(a, b, k), q(a, b, k + 1), q(x, z, k + 1), n);});
  // the hips: one bent bar each, its joints on the mitre
  if (detail < 2) for (const [x, z] of S) {
    kit.material = look.hips; const at = line.map((_, k) => q(x, z, k)), run = at.slice(1).map((p, k) => p.clone().sub(at[k]).normalize()), side = v3(-z * 2.85, 0, x * 3.1).normalize();
    const rings = at.map((p, k) => { const [a, b] = [run[Math.max(0, k - 1)], run[Math.min(run.length - 1, k)]], t = a.clone().add(b).normalize(), o = side.clone().cross(t).multiplyScalar(0.15 / t.dot(a)), s = side.clone().multiplyScalar(0.15); return [p.clone().add(s).add(o), p.clone().sub(s).add(o), p.clone().sub(s).sub(o), p.clone().add(s).sub(o)]; });
    for (let k = 0; k + 1 < rings.length; k++) kit.loft(rings[k], rings[k + 1]);
  }
  const y = ATTIC + 3.35, box = (h: number, d: number, y0: number, y1: number) => kit.box(MID, cz, y0, y1, h, d); kit.material = look.hips; if (detail < 2) box(1.42, 1.32, y - 0.08, y + 0.14); box(1.12, 1.02, y + 0.14, y + 0.62); if (detail < 2) box(1.4, 1.3, y + 0.62, y + 0.7);
  const cap: [number, number][] = detail ? [[1.4, 0.7], [0, 1.5]] : [[1.4, 0.7], [0.8, 1.02], [0, 1.5]]; for (let k = 0; k + 1 < cap.length; k++) S.forEach(([x, z], i) => { const [a, b] = S[(i + 1) % 4], e = (sx: number, sz: number, [r, h]: [number, number]) => v3(MID + sx * r, y + h, cz + sz * r * 0.93), n = v3(x + a, 2, z + b); if (cap[k + 1][0]) kit.quad(e(x, z, cap[k]), e(a, b, cap[k]), e(a, b, cap[k + 1]), e(x, z, cap[k + 1]), n); else kit.tri(e(x, z, cap[k]), e(a, b, cap[k]), v3(MID, y + 1.5, cz), n); });
  if (detail === 2) return; kit.material = 'iron'; kit.beam(v3(MID, y + 1.45, cz), v3(MID, y + 2.5, cz), 0.04, 0.04, v3(0, 0, 1));
  for (const s of [-1, 1]) { const g = facade(kit, MID + s * 2.95, cz, s, 0), n = detail ? 8 : 16, c = ATTIC + 1.15, e = (i: number, r: number, d: number) => g.at(Math.cos(i / n * Math.PI * 2) * r, c + Math.sin(i / n * Math.PI * 2) * r, d); for (let i = 0; i < n; i++) { const o = e(i + 0.5, 1, 0).sub(g.at(0, c, 0)); kit.material = look.hips; kit.quad(e(i, 0.36, 0.14), e(i + 1, 0.36, 0.14), e(i + 1, 0.56, 0.14), e(i, 0.56, 0.14), g.out); kit.quad(e(i, 0.56, 0.14), e(i + 1, 0.56, 0.14), e(i + 1, 0.56, -0.6), e(i, 0.56, -0.6), o); kit.quad(e(i, 0.36, 0.14), e(i + 1, 0.36, 0.14), e(i + 1, 0.36, 0.05), e(i, 0.36, 0.05), o.clone().negate()); kit.material = 'glass'; kit.tri(g.at(0, c, 0.05), e(i, 0.36, 0.05), e(i + 1, 0.36, 0.05), g.out); } }
}
/** Behind the parapets: three tiled runs round two roof lights (laser survey and air photograph of 2021-24). */
function roofs(kit: MeshKit) {
  const E = DECK, M = 5.38, B = -21.58, F = -2.1, ring: P[] = [[-W, -DEEP], [W, -DEEP], [W, 0], [CX, 0], ...[1, 2, 3].map((i): P => [CX - Math.sin(i * Math.PI / 8) * R, CZ + Math.cos(i * Math.PI / 8) * R]), [-W, CZ]]; deck(kit, ring, E, 'stoneOld');
  const I = 3.3, e = W - 0.3, b = -DEEP + 0.3, h = E + 1.16, q = (x: number, y: number, z: number) => v3(x, y, z); kit.material = 'tile';
  for (const s of [-1, 1]) { const f = s < 0 ? -3.9 : F; kit.quad(q(s * e, E, f), q(s * e, E, b), q(s * M, h, B), q(s * M, h, f), v3(s, 2, 0)); kit.quad(q(s * I, E, f), q(s * I, E, b + e - I), q(s * M, h, B), q(s * M, h, f), v3(-s, 2, 0)); kit.tri(q(s * e, E, f), q(s * I, E, f), q(s * M, h, f), v3(0, 0, 1)); }
  kit.quad(q(-e, E, b), q(e, E, b), q(M, h, B), q(-M, h, B), v3(0, 2, -1)); kit.quad(q(-I, E, b + e - I), q(I, E, b + e - I), q(M, h, B), q(-M, h, B), v3(0, 2, 1));
  for (const [z0, z1, y, m] of [[-9.6, -19.3, 1.88, 'white'], [-5.6, -9.6, 2.14, 'lead']] as const) { const c = (z0 + z1) / 2, r = Math.max(0, (z0 - z1) / 2 - I), p0 = q(0, E + y, c + r), p1 = q(0, E + y, c - r); kit.material = m; for (const s of [-1, 1]) { if (r) kit.quad(q(s * I, E, z0), q(s * I, E, z1), p1, p0, v3(s, 1, 0)); else kit.tri(q(s * I, E, z0), q(s * I, E, z1), p0, v3(s, 1, 0)); } kit.tri(q(-I, E, z0), q(I, E, z0), p0, v3(0, 1, 1)); kit.tri(q(-I, E, z1), q(I, E, z1), p1, v3(0, 1, -1)); }
}
