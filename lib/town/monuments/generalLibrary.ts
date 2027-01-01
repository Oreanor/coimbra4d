import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import type { Facade } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { libraryRoof } from './altaRoofs.ts';
import { groups, relief } from './libraryCarving.ts';
import { facade, front, ledge, steps, v3, type Detail, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The General Library of the University (Alberto Pessoa, 1956), as it stands. Plan and roofs: DGT's laser survey of July 2024, its floor taken as 0: the front is square to the
// square, the western wall and the back are not, by some 3 degrees. x runs from its eastern side, on the left of who looks at the front, to the western. The front: the project of 1949 (images gaps1-555), scaled by its width in the survey. The sides: Novais, about
// 1956 (makers-93, coimbra-111). The back: an air view of about 1957 (alta-376). What the roofs are covered with: the
// town's air photograph of 2024. Dossier: sites/coimbra-timeline/dossiers/general-library.md.
const PALE: Skin = { wall: 'marble', trim: 'stone', roof: 'tile' }, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type P = readonly [number, number];
/** The corners of its walls. The front block ends at `CUT`, the high part at `REAR`; the low wings go on along the same lines. */
const HALF = 24.8, CUT = -10.4, REAR = -43, LEFT = -24.7, TOP = 20.3, EAVES = 17.6, LOW = 7.7;
const right = (z: number) => 24.5 + (z - CUT) * 0.0556, back = (x: number) => -60.9 - (x - LEFT) * 0.0675;
const BR: P = [21.5, back(21.5)], BL: P = [LEFT, back(LEFT)];
/** The flat stack room between the wings: its front to the narrow court, its back above the low roof. */
const BASE = 1.35, STACK = 10.15, WX = -16.9, EX = 16.4, court = (x: number) => -48 - (x - WX) * 0.076;

/** The face from `a` to `b`, seen from outside with `a` on the left. */
function face(kit: MeshKit, a: P, b: P): { f: Facade; half: number } {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
  return { f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -dz / l, dx / l), half: l / 2 };
}
const footAt = (ground: Ground, a: P, b: P) => Math.min(0, ground(...a), ground(...b), ground((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) - 1;

/** The front of 1949: nine bays between piers, doors in the middle three, a band over them and nine small windows. */
function principal(kit: MeshKit, ground: Ground, detail: Detail, statues: boolean, year: number) {
  const f = facade(kit, 0, 0, 0, 1), foot = footAt(ground, [-HALF, 0], [HALF, 0]), pitch = 3.51, bay = 1.12, A = 19.75, M = 4.5 * pitch + 0.6, out = 0.5, T = detail === 2;
  const us = Array.from({ length: 9 }, (_, i) => (i - 4) * pitch), door = (u: number) => Math.abs(u) < pitch * 1.5;
  if (statues) groups(kit, Math.min(-0.5, foot + 1), detail, year);
  kit.material = 'marble';
  f.panel(-HALF, HALF, 14.7, TOP - 0.6, 0);
  for (const s of [-1, 1]) f.panel(Math.min(s * HALF, s * A), Math.max(s * HALF, s * A), foot, 14.7, 0);
  if (T) { f.panel(-A, A, foot, 14.7, 0); kit.material = 'glass'; for (const u of us) f.panel(u - bay, u + bay, 5.1, 13.9, 0.08); f.panel(-M, M, 16.4, 17.6, 0.08); return; }
  // the raised field and its band
  for (const s of [-1, 1]) f.block(Math.min(s * A, s * M), Math.max(s * A, s * M), foot, 14.7, 0, out, false);
  f.panel(-M, M, 14.2, 14.7, out); f.panel(-M, M, foot, 0.9, out);
  kit.material = 'stone'; f.block(-A - 0.15, A + 0.15, 14.7, 15.2, 0, out + 0.6);
  // the dark base on both sides of the steps, a seat high
  kit.material = 'stoneDark'; for (const s of [-1, 1]) f.block(Math.min(s * 5.95, s * (A + 0.1)), Math.max(s * 5.95, s * (A + 0.1)), foot, BASE, out, out + 0.4);
  // the piers, and what stands back between them
  for (let i = 0; i <= 9; i++) { const u = (i - 4.5) * pitch, a = i ? u - pitch / 2 + bay : -M, b = i < 9 ? u + pitch / 2 - bay : M; kit.material = 'marble'; f.block(a, b, 0.9, 14.2, -0.35, out, false, false); }
  for (const [i, u] of us.entries()) {
    const [a, b] = [u - bay, u + bay], gate = door(u), d = -0.35;
    kit.material = 'marble'; if (!detail) kit.quad(f.at(a, 14.2, d), f.at(b, 14.2, d), f.at(b, 14.2, out), f.at(a, 14.2, out), DOWN);
    for (const [y0, y1] of [[gate ? 4 : 4.1, 5.1], [7.95, 9.45], [13.95, 14.2]]) f.panel(a, b, y0, y1, d);
    kit.material = 'stone';
    if (gate) { f.block(a - 0.35, b + 0.35, 4, 4.45, d, out + 0.45); kit.material = 'door'; f.panel(a, b, 0.9, 4, d - 0.25 + 0.27); }
    else relief(f, kit, i < 3 ? i : i - 3, u, bay, 0.9, 4.1, d, d + 0.17, detail === 0 ? 0 : 1, year);
    for (const [y0, y1] of [[5.1, 7.95], [9.45, 13.95]]) {
      kit.material = 'glass'; f.panel(a, b, y0, y1, d);
      if (detail) continue;
      kit.material = 'stone'; f.block(a, b, y0 - 0.12, y0, d, d + 0.3);
      kit.material = 'white'; for (const s of [-1, 1]) f.panel(u + s * bay / 3 - 0.05, u + s * bay / 3 + 0.05, y0, y1, d + 0.05);
      const n = Math.round((y1 - y0) / 1.1); for (let i = 1; i < n; i++) { const y = y0 + (y1 - y0) * i / n; f.panel(a, b, y - 0.03, y + 0.03, d + 0.05); }
    }
    kit.material = 'stone'; f.panel(u - 0.95, u + 0.95, 15.8, 18.2, 0.05); kit.material = 'glass'; f.panel(u - 0.75, u + 0.75, 16, 18, 0.09);
    if (!detail) { kit.material = 'white'; f.panel(u - 0.04, u + 0.04, 16, 18, 0.12); f.panel(u - 0.75, u + 0.75, 16.97, 17.03, 0.12); }
  }
  kit.material = 'paving'; steps(facade(kit, 0, out, 0, 1), 0, pitch * 1.6, 0.9, ground, detail, { landing: 2.2, run: 0.4 });
}

/** One side of the high part: a tall window of the stairs in the front block, then eight bays of two windows and a small one, and a plain end with one bay. */
function side(kit: MeshKit, left: boolean, ground: Ground, detail: Detail) {
  const x = left ? -HALF : HALF, a: P = [x, 0], b: P = [x, CUT], first = left ? face(kit, b, a) : face(kit, a, b), s = left ? -1 : 1, T = detail === 2;
  const tall: Row = { y: 1.2, t: 14, w: 1.2, frame: 0.3, bars: [4, 10], deep: true };
  front(first.f, -first.half, first.half, footAt(ground, a, b), TOP - 0.6, [tall], PALE, detail, { n: 1, cellar: false, land: ground });
  const c: P = [left ? LEFT : right(CUT), CUT], d: P = [left ? LEFT : right(REAR), REAR], main = left ? face(kit, d, c) : face(kit, c, d), { f, half } = main, foot = footAt(ground, c, d);
  const at = (z: number) => s * half - s * (CUT - z) * half * 2 / (CUT - REAR);
  // (`near`: where the eight bays begin, `far`: where the plain end does)
  const near = at(CUT - 2), far = at(REAR + 5.2), low: Row = { y: 4.6, t: 7.6, w: 0.75, frame: 0.22, bars: [3, 3], deep: true }, high: Row = { y: 9.2, t: 13.8, w: 0.75, frame: 0.22, bars: [3, 5], deep: true }, small: Row = { y: 15.7, t: 17, w: 0.62, frame: 0.16, bars: [2, 2], deep: false }, under: Row = { y: 1, t: 2.2, w: 0.7, frame: 0, bars: [2, 1], deep: false, minor: true };
  const strip = (p: number, q: number, rows: Row[], n: number) => front(f, Math.min(p, q), Math.max(p, q), foot, EAVES, rows, PALE, detail, { n, cellar: false, land: ground, far: 3 });
  strip(at(CUT), near, [], 1); strip(near, far, [under, low, high, small], 8); strip(far, at(REAR), [low, high], 1);
  if (T) return;
  kit.material = 'stone';
  ledge(f, -half, half, 14.7, 15.05, 0.45, detail); ledge(f, -half, half, EAVES - 0.4, EAVES, 0.5, detail);
  // the thickness of the front block over the side of the high part
  ledge(first.f, -first.half, first.half, 14.7, 15.05, 0.45, detail);
}

export const generalLibrary: Builder = (kit, it, ground, detail, year) => {
  const T = detail === 2, quad = (a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[], out = UP) => kit.quad(v3(a[0], a[1], a[2]), v3(b[0], b[1], b[2]), v3(c[0], c[1], c[2]), v3(d[0], d[1], d[2]), out);
  principal(kit, ground, detail, it.look?.statues !== false, year); side(kit, true, ground, detail); side(kit, false, ground, detail);
  // the front block: its back over the lower roofs, the slab of the cornice, a low hipped roof behind it
  const rearFace = facade(kit, 0, CUT, 0, -1); kit.material = 'marble'; rearFace.panel(-HALF, HALF, EAVES - 0.6, TOP - 0.6, 0);
  for (const [x0, x1] of [[-HALF, LEFT], [right(CUT), HALF]]) quad([x0, -2, CUT], [x1, -2, CUT], [x1, EAVES, CUT], [x0, EAVES, CUT], v3(0, 0, -1));
  const o = T ? 0 : 0.65; kit.material = 'stone';
  for (const { f, half } of [face(kit, [-HALF, 0], [HALF, 0]), face(kit, [HALF, 0], [HALF, CUT]), face(kit, [HALF, CUT], [-HALF, CUT]), face(kit, [-HALF, CUT], [-HALF, 0])]) {
    f.panel(-half - o, half + o, TOP - 0.6, TOP, o); if (!T) kit.quad(f.at(-half - o, TOP - 0.6, o), f.at(half + o, TOP - 0.6, o), f.at(half, TOP - 0.6, 0), f.at(-half, TOP - 0.6, 0), DOWN);
  }
  quad([-HALF - o, TOP, CUT - o], [HALF + o, TOP, CUT - o], [HALF + o, TOP, o], [-HALF - o, TOP, o]);
  kit.material = 'tile'; steepRoof(kit, -HALF + 1.2, CUT + 1, HALF - 1.2, -1.2, TOP + 0.02, TOP + 0.6, 'x', [3.8, 3.8]);
  // the high part: tiled slopes on three sides of a flat covering, which rises a little to the lantern
  const over = 0.5, y1 = 20.4, z0 = CUT, zr = REAR + 8.7, W0 = LEFT - over, E0 = (z: number) => right(z) + over, W1 = -16.5, E1 = (z: number) => right(z) - 8.4;
  kit.material = 'tile';
  quad([W0, EAVES, REAR - over], [W1, y1, zr], [W1, y1, z0], [W0, EAVES, z0]); quad([E0(z0), EAVES, z0], [E1(z0), y1, z0], [E1(zr), y1, zr], [E0(REAR), EAVES, REAR - over]);
  quad([E0(REAR), EAVES, REAR - over], [E1(zr), y1, zr], [W1, y1, zr], [W0, EAVES, REAR - over]);
  kit.material = 'iron'; quad([W1, y1, z0], [W1, y1, zr], [E1(zr), y1, zr], [E1(z0), y1, z0]);
  libraryRoof(kit, detail);
  // the back of the high part, over the low roofs and down into the court
  const b = face(kit, [right(REAR), REAR], [LEFT, REAR]), rows: Row[] = [{ y: 9.6, t: 13.8, w: 0.8, frame: 0.22, bars: [3, 5], deep: true }, { y: 15.4, t: 16.6, w: 0.62, frame: 0.16, bars: [2, 2], deep: false }];
  front(b.f, -b.half, b.half, Math.min(-2, ...[-14, 0, 14].map((x) => ground(x, REAR - 2.5) - 1)), EAVES, rows, PALE, detail, { step: 3.4, cellar: false, far: 4 });
  if (!T) { kit.material = 'stone'; ledge(b.f, -b.half, b.half, EAVES - 0.4, EAVES, 0.5, detail); if (!detail) { kit.material = 'stone'; for (const [p, q] of [[[LEFT, REAR], [LEFT, z0]], [[right(z0), z0], [right(REAR), REAR]]] as const) { const e = p[0] < 0 ? -over : over; quad([p[0] + e, EAVES, p[1]], [q[0] + e, EAVES, q[1]], [q[0], EAVES, q[1]], [p[0], EAVES, p[1]], DOWN); } quad([LEFT, EAVES, REAR - over], [right(REAR), EAVES, REAR - over], [right(REAR), EAVES, REAR], [LEFT, EAVES, REAR], DOWN); } }
  // the low wings round the court, and the flat stack room between them
  const lowRows: Row[] = [{ y: 1.3, t: 3.1, w: 0.75, frame: 0.2, bars: [2, 2], deep: true }, { y: 4.7, t: 6.6, w: 0.75, frame: 0.2, bars: [2, 2], deep: true }];
  for (const [p, q] of [[[right(REAR), REAR], BR], [BR, BL], [BL, [LEFT, REAR]]] as [P, P][]) {
    const { f, half } = face(kit, p, q); front(f, -half, half, footAt(ground, p, q), LOW, lowRows, PALE, detail, { step: 3.5, cellar: false, land: ground, far: 3 });
    if (!T) { kit.material = 'stone'; ledge(f, -half, half, LOW - 0.35, LOW, 0.4, detail); }
  }
  const wr = -20, er = 19.2, high = 8.75, in_ = 2.9, floor = Math.max(...[-14, 0, 14].map((x) => ground(x, REAR - 2.5))), wi = -15.1, ei = 16.1, inner = 7.8, e = 0.4, gate = (x: number) => back(x) + in_;
  kit.material = 'tile';
  // left, back, right: out and up to the ridge, and down again to the court
  quad([LEFT - e, LOW, REAR], [wr, high, REAR], [wr, high, gate(wr)], [BL[0] - e, LOW, BL[1] - e]); quad([BR[0] + e, LOW, BR[1] - e], [er, high, gate(er)], [er, high, REAR], [right(REAR) + e, LOW, REAR]);
  quad([BL[0] - e, LOW, BL[1] - e], [wr, high, gate(wr)], [er, high, gate(er)], [BR[0] + e, LOW, BR[1] - e]);
  const wy = high - (WX - wr) * (high - inner) / (wi - wr), ey = high - (er - EX) * (high - inner) / (er - ei);
  quad([wr, high, REAR], [wi, inner, REAR], [wi, inner, court(wi)], [wr, high, court(wi)]); quad([wr, high, court(wi)], [WX, wy, court(wi)], [WX, wy, gate(WX)], [wr, high, gate(wr)]);
  quad([er, high, REAR], [ei, inner, REAR], [ei, inner, court(ei)], [er, high, court(ei)]); quad([er, high, court(ei)], [EX, ey, court(ei)], [EX, ey, gate(EX)], [er, high, gate(er)]);
  // the back slope ends above the slopes to the court
  kit.material = 'marble'; for (const [r, x, y] of [[wr, WX, wy], [er, EX, ey]]) kit.tri(v3(r, high, gate(r)), v3(x, high, gate(x)), v3(x, y, gate(x)), v3(0, 0, 1));
  // walls to the court
  const cw = face(kit, [wi, court(wi)], [wi, REAR]), ce = face(kit, [ei, REAR], [ei, court(ei)]);
  // (both look into the court, so each is seen from the other's side)
  for (const [q, s] of [[cw, wi], [ce, ei]] as const) { const n = s < 0 ? 1 : -1, zs = [REAR, court(s)], f = facade(kit, s, (zs[0] + zs[1]) / 2, n, 0); front(f, -q.half, q.half, floor - 1, inner, T ? [] : lowRows, PALE, detail, { step: 3, cellar: false, far: 1 }); }
  const fr = face(kit, [WX, court(WX)], [EX, court(EX)]), stackRows: Row[] = [...lowRows, { y: 7.9, t: 9.2, w: 0.75, frame: 0.2, bars: [2, 1], deep: false }];
  front(fr.f, -fr.half, fr.half, floor - 1, STACK, T ? [] : stackRows, PALE, detail, { step: 3.4, cellar: false, far: 3 });
  kit.material = 'marble';
  const bk = face(kit, [EX, gate(EX)], [WX, gate(WX)]); bk.f.panel(-bk.half, bk.half, high - 0.3, STACK, 0);
  for (const [x, n] of [[WX, -1], [EX, 1]] as const) quad([x, inner - 0.2, court(x)], [x, inner - 0.2, gate(x)], [x, STACK, gate(x)], [x, STACK, court(x)], v3(n, 0, 0));
  kit.material = 'tile'; quad([WX, STACK, court(WX)], [EX, STACK, court(EX)], [EX, STACK, gate(EX)], [WX, STACK, gate(WX)]);
  kit.material = 'lawn'; quad([wi, floor + 0.04, REAR], [ei, floor + 0.04, REAR], [ei, floor + 0.04, court(ei)], [wi, floor + 0.04, court(wi)]);
};
