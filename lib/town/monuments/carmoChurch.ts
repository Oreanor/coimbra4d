import type { MeshKit } from '../build.ts';
import type { Ground } from '../city.ts';
import { turned } from './medievalKit.ts';
import { flat, hole, pierced, under, type Hole } from './medievalParts.ts';
import { crossOn, facade, finial, shaped, boxFaces, v3, type Detail, type Facade } from './modernParts.ts';
import { CARMO, carmoNiche } from './sofiaNiches.ts';

// The church of Carmo in Rua da Sofia. Widths and heights by the measured west front, south side and section in Universidade de Coimbra, Alta e Sofia,
// Planos Directores 5 (2012), p. 390 (PDF p. 149), 7.55 dots to a metre by its own scale; the place, the roof and the towers' tops by the laser survey of 2024;
// mouldings, ironwork, arms and the side to the lane by photographs of 2025 (commons/igreja-do-carmo 01-03). See dossiers/today/rua-da-sofia/carmo-1338.md.
// Metres over the pavement at the door.
// Its stone is almost white: on the photographs 01 and 03 the front is 0.95 to 1.02 of the painted wall of the college in the same light, the plinth 0.8 and yellow.
const STONE = 'limeFaint', OLD = 'stoneOld', WALL = 'white', IRON = 'iron', UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** The stairs in the middle, the gates and the railings came in 1854 (SIPA 4245). */
export const STAIRS = 1854;
/** Half the front, a tower's side, its axis; the porch: its floor, the back wall, the thickness of the front. */
export const H = 9.75, T = 4.83, TOWER = H - T / 2;
export const FLOOR = 1.6, PORCH = -3.7, THICK = 1.2;
/** How deep a step is: nine of them over two metres on the section. */
const TREAD = .235;
const C = H - T, CAP = 2.05, STRING = 8.8, LINE = 15.15, RAKE = 17.65, APEX = 21.24, TOP = 19.6, RIDGE = 20.5, FALL = .46, EAVES = 15.7, NAVE = -29.4, BACK = -42.4;
/** Half the middle arch and the outer edge of the pier beside it: the photograph of 2025, its camera set by fifteen points of the survey. */
const ARCH = 1.8, PIER = 2.62;
/** The openings of the porch, and the edges of its piers on the pedestal. */
const MIDDLE = hole(0, 2 * ARCH, CAP, 8.3), SIDES = [-3.77, 3.77].map(u => hole(u, 2.14, CAP, 6.4, 0)), ENDS = [-TOWER, TOWER].map(u => hole(u, 2.04, CAP, 7.5));
const roof = (x: number) => RIDGE - FALL * Math.abs(x);

/** Panes: bars standing and lying across a flat window, set in its depth. */
function lights(f: Facade, u: number, half: number, y0: number, y1: number, cols: number, rows: number, d: number) {
  f.kit.material = WALL;
  const bar = (a: number, b: number, c: number, e: number) => f.block(a, b, c, e, d, d + .05);
  bar(u - half, u - half + .06, y0, y1); bar(u + half - .06, u + half, y0, y1); bar(u - half, u + half, y0, y0 + .06); bar(u - half, u + half, y1 - .06, y1);
  for (let i = 1; i < cols; i++) { const x = u - half + 2 * half * i / cols, t = i * 2 === cols ? .035 : .015; bar(x - t, x + t, y0, y1); }
  for (let i = 1; i < rows; i++) { const y = y0 + (y1 - y0) * i / rows; bar(u - half, u + half, y - .015, y + .015); }
}
/** A frame of two steps round a flat opening; from afar (`fine` false) of one. */
function framed(f: Facade, a: number, b: number, c: number, e: number, w: number, d: number, sill = true, fine = true) {
  const s = (x0: number, x1: number, y0: number, y1: number, k: number) => f.block(x0, x1, y0, y1, 0, k);
  s(a - w, a, c, e, d); s(b, b + w, c, e, d); s(a - w, b + w, e, e + w, d); if (sill) s(a - w, b + w, c - w, c, d); if (!fine) return;
  s(a - w, a - w + .07, c, e, d + .04); s(b + w - .07, b + w, c, e, d + .04); s(a - w, b + w, e + w - .07, e + w, d + .04);
}
/** Upright iron bars with their rails; `spear` gives them points, `baluster` a turned belly. */
function bars(f: Facade, u: number, half: number, y0: number, y1: number, n: number, d: number, detail: Detail, spear: boolean) {
  const { kit } = f; kit.material = IRON;
  const top = spear ? y1 - .22 : y1;
  f.block(u - half, u + half, top - .05, top, d - .025, d + .025); f.block(u - half, u + half, y0, y0 + .05, d - .025, d + .025);
  for (let i = 0; i < (detail ? Math.ceil(n / 2) : n); i++) {
    const x = u - half + 2 * half * (i + .5) / (detail ? Math.ceil(n / 2) : n), p = f.at(x, 0, d);
    if (detail) { f.block(x - .025, x + .025, y0, y1, d - .01, d + .01); continue; }
    const h = top - y0;
    turned(kit, p.x, p.z, [[.016, y0], [.016, y0 + h * .36], [.034, y0 + h * .4], [.02, y0 + h * .5], [.034, y0 + h * .6], [.016, y0 + h * .64], [.016, top], ...(spear ? [[.014, top + .05], [.03, top + .1], [0, y1]] as [number, number][] : [])], 5);
  }
}
/** The gate of the middle arch: four fields, a mesh of waves below, spears above, its two leaves rising to the middle in a scroll. */
function gate(f: Facade, y0: number, detail: Detail, d: number) {
  const { kit } = f, half = ARCH, mesh = y0 + .7, rail = y0 + .88, top = y0 + 1.95, crown = y0 + 2.75; kit.material = IRON;
  const line = (u: number) => { const t = Math.min(1, Math.abs(u) / 1.25); return top + (crown - top) * (1 - t * t * (3 - 2 * t)); };
  for (const y of [y0, mesh, rail, top]) f.block(-half, half, y - .02, y + .02, d - .02, d + .02);
  for (const u of [-half + .03, -half / 2, 0, half / 2, half - .03]) f.block(u - .03, u + .03, y0 - .05, line(u) + (u ? .1 : .05), d - .03, d + .03);
  const n = detail ? 8 : 24, arc = Array.from({ length: n + 1 }, (_, i) => -1.25 + 2.5 * i / n);
  for (let i = 0; i < n; i++) kit.beam(f.at(arc[i], line(arc[i]), d), f.at(arc[i + 1], line(arc[i + 1]), d), .04, .04, UP);
  const many = detail ? 14 : 30;
  for (let i = 0; i < many; i++) { const u = -half + 2 * half * (i + .5) / many, t = Math.abs(u) > 1.25 ? top + .2 : top; f.block(u - .01, u + .01, rail, t, d - .01, d + .01); }
  if (detail) { for (let i = 0; i < 16; i++) { const u = -half + 2 * half * (i + .5) / 16; f.block(u - .015, u + .015, y0, mesh, d - .008, d + .008); } return; }
  // the mesh: pairs of bars bowing to and from each other
  const pairs = 20, step = 2 * half / pairs, levels = 6;
  for (let i = 0; i <= pairs; i++) for (let k = 0; k < levels; k++) {
    const sway = (q: number) => Math.max(-half, Math.min(half, -half + i * step + (q % 2 ? 1 : -1) * (i % 2 ? 1 : -1) * step * .42)), y = (q: number) => y0 + (mesh - y0) * q / levels;
    kit.beam(f.at(sway(k), y(k), d), f.at(sway(k + 1), y(k + 1), d), .018, .018, f.out);
  }
  // scrolls in the crest, a pair to each leaf
  for (const s of [-1, 1]) for (const [c, y, r] of [[.3, top + .33, .24], [.68, top + .2, .15]] as const) {
    const q = (k: number) => { const a = k / 14 * Math.PI * 3.4, l = r * (1 - k / 14 * .78); return f.at(s * (c + Math.cos(a) * l), y + Math.sin(a) * l, d); };
    for (let k = 0; k < 14; k++) kit.beam(q(k), q(k + 1), .022, .022, f.out);
  }
}
/** A coat of arms under a window of the front: the shield on its slab beneath a bishop's hat with cords, between two carved strips, a tablet below. */
function arms(f: Facade, u: number, detail: Detail) {
  const { kit, at } = f, y = 9.85, top = 10.95; kit.material = STONE;
  f.block(u - .68, u + .68, y, top, 0, .05); if (detail) return;
  for (const s of [-1, 1]) { f.block(u + s * .56 - .11, u + s * .56 + .11, y + .06, top - .04, .05, .08); for (let k = 0; k < 4; k++) knob(f, u + s * .56, y + .2 + k * .24, .075, .095, .045); }
  kit.material = STONE;
  f.block(u - .3, u + .3, y + .04, y + .2, .05, .09);
  // the shield, rounded below and swelling a little
  const mid = y + .52, n = 14, rim = Array.from({ length: n }, (_, i): [number, number] => { const a = -Math.PI * i / (n - 1); return [Math.cos(a) * .24, mid + Math.sin(a) * .27]; }), edge: [number, number][] = [[.24, mid + .17], ...rim, [-.24, mid + .17]];
  const ring = (k: number, d: number) => edge.map(([a, b]) => at(u + a * k, mid + (b - mid) * k, d)), outer = ring(1, .05), lip = ring(1, .1), inn = ring(.82, .1), low = ring(.8, .08), heart = at(u, mid, .125);
  for (let i = 0; i < edge.length; i++) {
    const j = (i + 1) % edge.length, [a, b] = [edge[i], edge[j]], side = at(a[1] - b[1], b[0] - a[0], 0).sub(at(0, 0, 0)).multiplyScalar(-1);
    kit.quad(outer[i], outer[j], lip[j], lip[i], side); kit.quad(lip[i], lip[j], inn[j], inn[i], f.out); kit.quad(inn[i], inn[j], low[j], low[i], f.out); kit.tri(low[i], low[j], heart, f.out);
  }
  // the hat: a wide brim and a low crown, its cords falling in knots on both sides
  knob(f, u, mid + .3, .33, .055, .11); knob(f, u, mid + .37, .15, .09, .1);
  for (const s of [-1, 1]) for (const [a, b] of [[.33, .17], [.3, .03], [.37, .03], [.33, -.12]]) knob(f, u + s * a, mid + b, .038, .05, .035);
}
/** Half an egg on a wall: its middle, half its width and height, and how far it stands out. */
function knob(f: Facade, u: number, y: number, a: number, b: number, d: number) {
  const n = 8, base = .05, ring = (k: number) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return f.at(u + Math.cos(t) * a * k, y + Math.sin(t) * b * k, base + d * Math.sqrt(1 - k * k)); }), [p, q] = [ring(1), ring(.68)], top = f.at(u, y, base + d), c = f.at(u, y, 0);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.kit.quad(p[i], p[j], q[j], q[i], p[i].clone().add(p[j]).multiplyScalar(.5).sub(c)); f.kit.tri(q[i], q[j], top, f.out); }
}
/** The pedestal under a stretch of the front with its cap, and the foot of the pier on it. */
function pedestal(f: Facade, a: number, b: number, foot: number, piers: readonly (readonly [number, number])[], detail: Detail) {
  f.kit.material = OLD; f.block(a, b, foot, 1.8, 0, .2); f.kit.material = STONE; f.block(a - .06, b + .06, 1.8, 1.9, 0, .27); f.block(a - .1, b + .1, 1.9, CAP, 0, .34);
  if (!detail) f.block(a - .03, b + .03, foot, .18, 0, .26);
  for (const [p, q] of piers) { f.block(p - .1, q + .1, CAP, CAP + .15, 0, .28); f.block(p - .05, q + .05, CAP + .15, CAP + .3, 0, .22); }
}
/** One of the two towers over the cornice: four bell openings, corner piers, a cornice, pinnacles and a small dome with its lantern. */
function belfry(kit: MeshKit, u: number, detail: Detail) {
  const r = T / 2 - .05, bell = hole(0, .96, 16.1, 18.5), mid = -T / 2;
  for (const { f, half } of boxFaces(kit, u - r, mid - r, u + r, mid + r)) {
    kit.material = STONE;
    if (detail === 2) { f.panel(-half, half, LINE - .5, TOP, 0); continue; }
    pierced(f, -half, half, LINE - .5, TOP, [[bell]], detail, { back: 'dark', reveal: STONE, depth: .9 });
    kit.material = STONE; for (const s of [-1, 1]) f.block(Math.min(s * half, s * (half - 1.05)), Math.max(s * half, s * (half - 1.05)), LINE, TOP - .5, 0, .1);
    f.block(-half - .12, half + .12, TOP - .5, TOP - .36, 0, .14); f.block(-half - .24, half + .24, TOP - .18, TOP, 0, .26); f.block(-half - .17, half + .17, TOP - .36, TOP - .18, 0, .19);
    if (detail) continue;
    f.block(-.95, .95, 15.85, 16.05, 0, .14); f.surround({ ...bell, y0: bell.spring }, .2, .07, 8, false);
    for (const s of [-1, 1]) { f.block(Math.min(s * .48, s * .74), Math.max(s * .48, s * .74), 16.05, bell.spring - .12, 0, .07); f.block(Math.min(s * .46, s * .8), Math.max(s * .46, s * .8), bell.spring - .12, bell.spring + .04, 0, .13); }
    const p = f.at(0, 0, -.42); kit.material = IRON; turned(kit, p.x, p.z, [[.36, 16.45], [.31, 16.62], [.22, 17.05], [.17, 17.2], [0, 17.28]], 10); kit.material = 'timber'; f.block(-.48, .48, 17.28, 17.48, -.52, -.32);
  }
  kit.material = STONE; flat(kit, [u - r - .24, mid - r - .24, u + r + .24, mid + r + .24], TOP);
  if (detail === 2) { turned(kit, u, mid, [[1.8, TOP], [1.2, 21.1], [0, 21.9]], 6); return; }
  turned(kit, u, mid, detail ? [[1.78, TOP], [1.78, 20.05], [1.3, 21.1], [.34, 21.8], [.3, 22.45], [0, 23.05]] : [[1.78, TOP], [1.78, 20.05], [1.62, 20.6], [1.3, 21.1], [.85, 21.52], [.34, 21.8], [.3, 21.85], [.3, 22.45], [.36, 22.5], [.2, 22.8], [0, 23.05]], detail ? 8 : 16);
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const x = u + a * (r - .32), z = mid + b * (r - .32); kit.box(x, z, TOP, TOP + .75, .3, .3); kit.box(x, z, TOP + .75, TOP + .95, .39, .39); flat(kit, [x - .39, z - .39, x + .39, z + .39], TOP + .95);
    finial(kit, x, z, TOP + .95, 1.15, detail);
  }
}
/** The porch behind the arches: the middle bay under a cross vault, a lower bay on each side, one more under each tower; three doors in its back wall. */
function porch(kit: MeshKit, stairs: boolean) {
  const plain = (f: Facade, a: number, b: number, c: number, e: number) => { kit.material = WALL; f.panel(a, b, c, e, 0); }, back = facade(kit, 0, PORCH, 0, 1), mid = (PORCH - THICK) / 2, deep = (-THICK - PORCH) / 2;
  plain(back, -ARCH, ARCH, FLOOR, 8.4); for (const s of [-1, 1]) { plain(back, s > 0 ? ARCH : -C, s > 0 ? C : -ARCH, FLOOR, 7.5); plain(back, s * TOWER - 1.25, s * TOWER + 1.25, FLOOR, 7.7); }
  // the cross vault over the middle
  const rise = ARCH, spring = 8.3 - ARCH, n = 12, m = 8, h = (x: number, z: number) => spring + rise * Math.max(Math.sqrt(Math.max(0, 1 - (x / ARCH) ** 2)), Math.sqrt(Math.max(0, 1 - ((z - mid) / deep) ** 2)));
  const X = (i: number) => -ARCH * Math.cos(Math.PI * i / n), Z = (k: number) => mid - deep * Math.cos(Math.PI * k / m), p = (i: number, k: number) => v3(X(i), h(X(i), Z(k)), Z(k)); kit.material = WALL;
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const c = v3(0, 4, mid).sub(p(i, k)); kit.tri(p(i, k), p(i + 1, k), p(i + 1, k + 1), c); kit.tri(p(i, k), p(i + 1, k + 1), p(i, k + 1), c); }
  const pass = hole(0, 1.9, FLOOR, 7.4);
  for (const s of [-1, 1]) {
    // the cross walls with their arches, the outer bays
    const f = facade(kit, s * ARCH, mid, -s, 0), g = facade(kit, s * PIER, mid, s, 0), o = facade(kit, s * C, mid, -s, 0), t = s * TOWER;
    kit.material = WALL; f.wall(-deep, deep, FLOOR, 8.4, [pass], 10, { depth: PIER - ARCH, reveal: STONE }); kit.material = WALL; g.wall(-deep, deep, FLOOR, 7.5, [pass], 10); 
    // the way on into the bay under the tower: the side door is seen through it from the lane
    const way = hole(0, 1.9, FLOOR, 6.35), e0 = facade(kit, t - s * 1.25, mid, s, 0); kit.material = WALL; o.wall(-deep, deep, FLOOR, 7.5, [way], 8, { depth: TOWER - 1.25 - C, reveal: STONE }); kit.material = WALL; e0.wall(-deep, deep, FLOOR, 7.7, [way], 8); for (const q of [o, e0]) { kit.material = STONE; q.surround(way, .2, .05, 8); }
    kit.material = OLD; flat(kit, [Math.min(s * C, t - s * 1.25), mid - .95, Math.max(s * C, t - s * 1.25), mid + .95], FLOOR);
    for (const q of [f, g]) { kit.material = STONE; q.surround(pass, .24, .05, 10); for (const e of [-1, 1]) q.block(Math.min(e * .9, e * 1.24), Math.max(e * .9, e * 1.24), 6.27, 6.5, 0, .11); }
    const lid = (a: number, b: number, y: number) => { kit.material = WALL; kit.quad(v3(a, y, PORCH), v3(b, y, PORCH), v3(b, y, -THICK), v3(a, y, -THICK), DOWN); };
    lid(Math.min(s * PIER, s * C), Math.max(s * PIER, s * C), 7.5);
    plain(facade(kit, t + s * 1.25, mid, -s, 0), -deep, deep, FLOOR, 7.7); lid(t - 1.25, t + 1.25, 7.7);
    // a side door: a plain frame under a cornice
    const u = s * 3.85; kit.material = 'timberDark'; back.panel(u - .62, u + .62, 2, 4.75, .03); for (const e of [-1, 1]) for (const [a, b] of [[2.2, 3.1], [3.25, 4.55]]) back.block(u + e * .31 - .22, u + e * .31 + .22, a, b, .03, .07);
    kit.material = STONE; framed(back, u - .62, u + .62, 2, 4.75, .24, .1, false); back.block(u - .98, u + .98, 5.02, 5.14, 0, .18); back.block(u - 1.06, u + 1.06, 5.14, 5.3, 0, .28); back.block(u - .9, u + .9, FLOOR, 2, 0, .3);
  }
  // the great door under its gable
  kit.material = 'timberDark'; back.panel(-1.02, 1.02, 2, 5.6, .03); for (const e of [-1, 1]) for (const [a, b] of [[2.2, 3.2], [3.35, 4.3], [4.45, 5.4]]) back.block(e * .51 - .38, e * .51 + .38, a, b, .03, .08);
  kit.material = STONE; framed(back, -1.02, 1.02, 2, 5.6, .3, .14, false); back.block(-1.36, 1.36, 5.9, 6.12, 0, .18); back.block(-1.6, 1.6, 6.12, 6.34, 0, .32);
  for (const s of [-1, 1]) back.block(Math.min(s * 1.38, s * 1.62), Math.max(s * 1.38, s * 1.62), 5.6, 6.12, 0, .2);
  shaped(back, 0, [[1.5, 6.34], [0, 7.05]], 0, .1); for (const s of [-1, 1]) kit.beam(back.at(s * 1.7, 6.38, .17), back.at(0, 7.18, .17), .34, .12, UP);
  // the floor, a step before the threshold
  kit.material = OLD; const top = .15 - 8 * TREAD, pave = (a: number, b: number, z: number) => flat(kit, [a, PORCH, b, z], FLOOR); pave(-ARCH, ARCH, stairs ? top : 0);
  for (const s of [-1, 1]) { pave(s > 0 ? ARCH : -C, s > 0 ? C : -ARCH, -THICK); pave(s * TOWER - 1.02, s * TOWER + 1.02, top); for (const e of [-1, 1]) pave(s * TOWER + Math.min(e * 1.02, e * 1.25), s * TOWER + Math.max(e * 1.02, e * 1.25), -THICK); }
  // the inner face of the front over and beside the arches
  const inner = facade(kit, 0, -THICK, 0, -1), turn = (o: Hole): Hole => ({ ...o, u: -o.u, y0: FLOOR }); kit.material = WALL; inner.wall(-H + 1, H - 1, FLOOR, 8.4, [ENDS[1], SIDES[1], MIDDLE, SIDES[0], ENDS[0]].map(turn), 14);
  back.block(-1.75, 1.75, FLOOR, 1.8, 0, .6); back.block(-1.5, 1.5, 1.8, 2, 0, .3);
}
/** Steps rising inwards through an opening from the pavement to the porch. */
function stair(f: Facade, u: number, half: number, foot: number, detail: Detail) {
  const n = detail ? 3 : 9, rise = FLOOR / n, run = TREAD * 9 / n; f.kit.material = STONE;
  for (let i = 0; i < n; i++) f.block(u - half, u + half, i ? rise * i - .02 : foot, rise * (i + 1), -2, .15 - run * i);
  // behind the jambs the last steps lie between the edges of the floor
  for (const s of [-1, 1]) f.kit.quad(f.at(u + s * half, 0, -THICK), f.at(u + s * half, FLOOR, -THICK), f.at(u + s * half, FLOOR, -2), f.at(u + s * half, 0, -2), v3(-s, 0, 0));
}

/** The gallery under the eaves: a low wall, twelve posts and a beam, the dark loft behind. */
function gallery(f: Facade, a: number, b: number, detail: Detail) {
  const { kit } = f, y0 = 14.1, y1 = 15.35; kit.material = WALL; f.panel(a, b, y1, EAVES + .35, 0);
  if (detail === 2) { kit.material = 'dark'; f.panel(a, b, y0, y1, 0); return; }
  kit.material = 'dark'; f.panel(a, b, y0, y1, -.9); kit.material = OLD; kit.quad(f.at(a, y0, 0), f.at(b, y0, 0), f.at(b, y0, -.9), f.at(a, y0, -.9), UP);
  f.block(a, b, y0 - .1, y0, 0, .06); kit.material = 'timber'; f.block(a, b, y1, y1 + .2, -.1, .05); kit.material = OLD;
  for (let i = 0; i < 12; i++) {
    const u = a + (b - a) * i / 11 + (i ? i === 11 ? -.12 : 0 : .12), p = f.at(u, 0, -.14); if (detail) { f.block(u - .1, u + .1, y0, y1, -.24, -.04); continue; }
    turned(kit, p.x, p.z, [[.14, y0], [.14, y0 + .1], [.09, y0 + .16], [.09, y1 - .16], [.15, y1]], 6);
  }
}
/** The bay of five sides on the lane with its barred windows, under a small roof of its own. */
function bay(kit: MeshKit, foot: number, detail: Detail) {
  const eaves = 8.4, plan = [[H, -10.5], [H + 1.55, -11.8], [H + 1.55, -14.1], [H, -15.4]] as const, over = [[H, -10.1], [H + 1.95, -11.6], [H + 1.95, -14.3], [H, -15.8]] as const, peak = v3(H, 9.3, -12.95);
  for (let i = 0; i < 3; i++) {
    const [a, b] = [plan[i], plan[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -dz / l, dx / l), w = i === 1 ? .58 : .42; kit.material = WALL;
    pierced(f, -l / 2, l / 2, foot, eaves, [[hole(0, 2 * w, 5.8, 8, 0)]], detail, { back: 'glass', reveal: STONE, depth: .3, trim: STONE, w: .12 });
    if (!detail) { kit.material = IRON; for (let k = 1; k < 6; k++) { const u = -w + 2 * w * k / 6; f.block(u - .012, u + .012, 5.8, 8, -.12, -.09); } for (let k = 1; k < 8; k++) { const y = 5.8 + 2.2 * k / 8; f.block(-w, w, y - .012, y + .012, -.12, -.09); } }
    const [c, e] = [over[i], over[i + 1]]; kit.material = 'tile'; kit.tri(v3(c[0], eaves - .05, c[1]), v3(e[0], eaves - .05, e[1]), peak, v3(-dz, 3, dx));
    kit.material = WALL; kit.quad(v3(c[0], eaves - .05, c[1]), v3(e[0], eaves - .05, e[1]), v3(b[0], eaves - .02, b[1]), v3(a[0], eaves - .02, a[1]), DOWN);
  }
  // the raking buttress before it
  const x = H + 1.25, z0 = -9.5, z1 = -10.25; kit.material = WALL;
  for (const [z, s] of [[z0, 1], [z1, -1]]) kit.tri(v3(H, foot, z), v3(x + .9, foot, z), v3(H, 8.9, z), v3(0, 0, s)); kit.quad(v3(x + .9, foot, z0), v3(x + .9, foot, z1), v3(H, 8.9, z1), v3(H, 8.9, z0), v3(1, .2, 0));
}
/** The nave behind: one roof over nave, chapels and chancel, its galleries, the bay on the lane, the sacristy beside the chancel. */
function body(kit: MeshKit, foot: number, detail: Detail) {
  const near = detail === 0, SACRISTY = 12, LEFT = -7.4, EDGE = -30.6, strip = (x: number) => 15.4 - .36 * (LEFT - x);
  const plane = (x0: number, x1: number, z0: number, z1: number) => { kit.material = 'tile'; kit.quad(v3(x0, roof(x0), z0), v3(x1, roof(x1), z0), v3(x1, roof(x1), z1), v3(x0, roof(x0), z1), v3(Math.sign(x0 + x1) * FALL, 1, 0)); };
  for (const s of [-1, 1]) plane(...(s > 0 ? [0, C] : [-C, 0]) as [number, number], -T, -.75);
  plane(0, H + .45, NAVE, -T); plane(-H - .45, 0, EDGE, -T); plane(0, SACRISTY + .45, BACK - .2, NAVE); plane(LEFT - .2, 0, BACK - .2, EDGE);
  kit.material = 'tile'; kit.quad(v3(-H, strip(-H), EDGE), v3(LEFT, 15.4, EDGE), v3(LEFT, 15.4, BACK), v3(-H, strip(-H), BACK), v3(-.36, 1, 0));
  const eave = (x: number, z0: number, z1: number) => { kit.material = WALL; const s = Math.sign(x), y = roof(x + s * .45); kit.quad(v3(x, y - .1, z0), v3(x + s * .45, y - .03, z0), v3(x + s * .45, y - .03, z1), v3(x, y - .1, z1), DOWN); };
  eave(H, NAVE, -T); eave(-H, EDGE, -T); eave(SACRISTY, BACK, NAVE);
  // the side to the lane: small windows of the nave, the door to the roof of the chapels
  const R = facade(kit, H, 0, 1, 0), L = facade(kit, -H, 0, -1, 0), panes = { back: 'glass', reveal: STONE, depth: .35, trim: STONE, w: .16 }; kit.material = WALL;
  const row = [hole(8.3, .9, 11.15, 12.2, 0), hole(13, 1.45, 10.3, 12.2, 0), hole(19.65, 1.45, 10.3, 12.2, 0), hole(22.8, 1.15, 9.7, 12, 0)];
  pierced(R, T, -NAVE, foot, 14.1, [row], detail, panes); gallery(R, T, -NAVE, detail); kit.material = WALL; L.panel(EDGE, -T, foot, 14.1, 0); gallery(L, EDGE, -T, detail);
  if (near) for (const o of row) { kit.material = IRON; for (let k = 1; k < 6; k++) { const u = o.u - o.half + 2 * o.half * k / 6; R.block(u - .012, u + .012, o.y0, o.spring, -.14, -.11); } for (let k = 1; k < 6; k++) { const y = o.y0 + (o.spring - o.y0) * k / 6; R.block(o.u - o.half, o.u + o.half, y - .012, y + .012, -.14, -.11); } }
  const S = facade(kit, SACRISTY, 0, 1, 0), top = roof(SACRISTY); kit.material = WALL;
  pierced(S, -NAVE, -BACK, foot, top, [[hole(36, 1.05, 9.5, 12.2, 0)], [hole(33.6, 1.5, 13.35, 15, 0), hole(38, 1.3, 13.35, 15, 0)]], detail, panes);
  kit.material = WALL;
  kit.quad(v3(H, foot, NAVE), v3(SACRISTY, foot, NAVE), v3(SACRISTY, top, NAVE), v3(H, roof(H), NAVE), v3(0, 0, 1));
  kit.quad(v3(LEFT, 15, EDGE), v3(LEFT, roof(LEFT), EDGE), v3(LEFT, roof(LEFT), BACK), v3(LEFT, 15, BACK), v3(-1, 0, 0)); kit.quad(v3(-H, 13, EDGE), v3(LEFT, 13, EDGE), v3(LEFT, roof(LEFT), EDGE), v3(-H, roof(-H), EDGE), v3(0, 0, -1));
  kit.quad(v3(-H, foot, EDGE), v3(-H, strip(-H), EDGE), v3(-H, strip(-H), BACK), v3(-H, foot, BACK), v3(-1, 0, 0));
  // the back wall
  kit.quad(v3(-H, foot, BACK), v3(SACRISTY, foot, BACK), v3(SACRISTY, 14.3, BACK), v3(-H, strip(-H), BACK), v3(0, 0, -1));
  for (const [a, b, h, k] of [[-H, LEFT, strip(-H), 15.4], [LEFT, 0, roof(LEFT), RIDGE], [0, SACRISTY, RIDGE, top]]) kit.quad(v3(a, 14, BACK), v3(b, 14, BACK), v3(b, k, BACK), v3(a, h, BACK), v3(0, 0, -1));
  // (what is left of the two long walls between the towers and the nave stands inside)
  for (const s of [-1, 1]) kit.quad(v3(s * C, 14, -T), v3(s * H, 14, -T), v3(s * H, roof(H), -T), v3(s * C, roof(C), -T), v3(0, 0, 1));
}

export function carmoChurch(kit: MeshKit, _W: number, _long: number, ground: Ground, detail: Detail, year = 2026) {
  const near = detail === 0, far = detail === 2, foot = under(ground, [-H, BACK, 12, .4]), f = facade(kit, 0, 0, 0, 1), stairs = year >= STAIRS;
  body(kit, foot, detail); if (!far) bay(kit, foot, detail); for (const s of [-1, 1]) belfry(kit, s * TOWER, detail);
  // the towers' sides under the cornice, white between piers of stone
  for (const s of [-1, 1]) {
    const q = facade(kit, s * H, -T / 2, s, 0), h = T / 2, strips = s > 0 ? [[-h, -h + 1.25], [h - 1.08, h]] : [[h - 1.25, h], [-h, -h + 1.08]]; kit.material = WALL; q.panel(-h, h, foot, LINE, 0);
    if (!far) for (const [a, b] of strips) { kit.material = STONE; q.block(a, b, foot, 14.1, 0, .15); pedestal(q, a, b, foot, [[a, b]], detail); }
  }
  const windows = [hole(-TOWER, .42, 12.5, 13.3, 0), hole(-3.87, 1.24, 11.05, 12.2, 0), hole(0, 1.78, 9.9, 12.9, 0), hole(3.87, 1.24, 11.05, 12.2, 0), hole(TOWER, .42, 12.5, 13.3, 0)];
  const open = (o: Hole): Hole => ({ ...o, y0: o.u && Math.abs(o.u) < C || !o.u && !stairs ? CAP : foot }), row = [ENDS[0], SIDES[0], MIDDLE, SIDES[1], ENDS[1]].map(open); kit.material = STONE;
  if (near) { f.wall(-H, H, foot, STRING, row, 14, { depth: THICK, reveal: STONE }); porch(kit, stairs); kit.material = STONE; f.wall(-H, H, STRING, 14.1, windows, 1, { depth: .4, reveal: STONE, back: 'glass' }); }
  else pierced(f, -H, H, foot, 14.1, [row.map(o => ({ ...o, y0: FLOOR })), windows], detail, { back: 'dark' });
  kit.material = STONE; f.panel(-H, H, 14.1, LINE, 0);
  // the gable between the towers: two cut windows, a tall one in the middle, the niche over it
  const slope = C / (APEX - RAKE), w = (y: number) => (APEX - y) * slope, lunes = [-1, 1].map(s => hole(s * 3.7, 1.2, 15.45, 17.25, 0)), great = hole(0, 1.64, 15.4, 18.05, 0), o = { depth: .4, reveal: STONE, back: 'glass' };
  const sloped = (y0: number, y1: number, a: number) => { for (const s of [-1, 1]) kit.quad(f.at(s * a, y0, 0), f.at(s * w(y0), y0, 0), f.at(s * w(y1), y1, 0), f.at(s * a, y1, 0), f.out); };
  kit.material = STONE;
  if (near) {
    f.wall(-C, C, LINE, RAKE, [lunes[0], { ...great, spring: RAKE }, lunes[1]], 1, { ...o }); kit.material = STONE; sloped(RAKE, 18.05, .82); sloped(18.05, CARMO.sole, 0); sloped(CARMO.sole, CARMO.top, CARMO.half); sloped(CARMO.top, APEX, 0);
    for (const s of [-1, 1]) kit.quad(f.at(s * .82, RAKE, 0), f.at(s * .82, 18.05, 0), f.at(s * .82, 18.05, -.4), f.at(s * .82, RAKE, -.4), v3(-s, 0, 0)); kit.quad(f.at(-.82, 18.05, 0), f.at(.82, 18.05, 0), f.at(.82, 18.05, -.4), f.at(-.82, 18.05, -.4), DOWN);
    kit.material = 'glass'; f.panel(-.82, .82, RAKE - .01, 18.05, -.4);
  } else { f.panel(-C, C, LINE, RAKE, 0); shaped(f, 0, [[C, RAKE], [0, APEX]], 0, 0); kit.material = 'glass'; if (!far) for (const q of [...lunes, great]) f.fill(q, .05, 1); }
  kit.material = STONE; kit.quad(f.at(-C, LINE, -.8), f.at(C, LINE, -.8), f.at(C, RAKE, -.8), f.at(-C, RAKE, -.8), v3(0, 0, -1)); kit.tri(f.at(-C, RAKE, -.8), f.at(C, RAKE, -.8), f.at(0, APEX, -.8), v3(0, 0, -1));
  for (const s of [-1, 1]) kit.quad(f.at(s * C, RAKE, 0), f.at(0, APEX, 0), f.at(0, APEX, -.8), f.at(s * C, RAKE, -.8), v3(s, slope, 0));
  if (far) { kit.material = OLD; f.block(-H, H, 14.6, LINE, 0, .5); return; }
  for (const s of [-1, 1]) { kit.beam(f.at(s * (C - .02), RAKE + .12, -.3), f.at(0, APEX + .1, -.3), 1.15, .24, UP); }
  crossOn(f, 0, APEX + .2, 1.75, -.3, detail);
  // the orders of the front: pedestals, piers of the towers and of the porch, strings and the cornice, which breaks forward over each
  const piers = [[-H, -8.45], [-6.1, -C], [C, 6.1], [8.45, H]] as const, inner = [[-PIER, -ARCH], [ARCH, PIER]] as const;
  for (const [a, b] of piers) { kit.material = STONE; f.block(a, b, CAP, 14.1, 0, .15); }
  pedestal(f, -H, -8.4, foot, [piers[0]], detail); pedestal(f, 8.4, H, foot, [piers[3]], detail);
  if (stairs) { pedestal(f, -6.2, -ARCH, foot, [piers[1], inner[0]], detail); pedestal(f, ARCH, 6.2, foot, [inner[1], piers[2]], detail); } else pedestal(f, -6.2, 6.2, foot, [piers[1], ...inner, piers[2]], detail);
  kit.material = STONE;
  for (const [a, b] of inner) { const m = (a + b) / 2; f.block(a, b, CAP, 6.2, 0, .08); f.block(a - .05, b + .05, 6.14, 6.28, 0, .14); f.block(a - .1, b + .1, 6.28, 6.45, 0, .22); f.block(m - .3, m + .3, 6.45, STRING, 0, .06); f.block(m - .28, m + .28, 9.3, 14.1, 0, .1); f.block(m - .36, m + .36, 9.3, 9.62, 0, .16); }
  f.block(-C, C, STRING, 8.94, 0, .12); f.block(-C, C, 8.94, 9.12, 0, .22); f.block(-C, C, 9.12, 9.3, 0, .36);
  for (const s of [-1, 1]) { f.block(Math.min(s * PIER, s * C), Math.max(s * PIER, s * C), 6.45, 6.75, 0, .07); const u = s * 3.9; for (const [a, b, c, e] of [[u - .77, u - .71, 7.05, 8.45], [u + .71, u + .77, 7.05, 8.45], [u - .77, u + .77, 6.99, 7.05], [u - .77, u + .77, 8.45, 8.51]]) f.block(a, b, c, e, 0, .03); }
  const ledge = (q: Facade, a: number, b: number) => { q.block(a, b, 14.1, 14.22, 0, .18); q.block(a, b, 14.22, 14.62, 0, .12); q.block(a, b, 14.62, 14.76, 0, .24); q.block(a, b, 14.76, 14.92, 0, .38); q.block(a, b, 14.92, LINE, 0, .5); };
  ledge(f, -H - .5, H + .5); for (const [a, b] of piers) { f.block(a - .05, b + .05, 14.1, 14.62, .1, .26); f.block(a - .12, b + .12, 14.62, LINE, .2, .6); }
  for (const s of [-1, 1]) ledge(facade(kit, s * H, -T / 2, s, 0), -T / 2 - .2, T / 2 + .02);
  // frames of arches and windows
  f.surround({ ...MIDDLE, y0: MIDDLE.spring }, .3, .1, near ? 14 : 5, false); for (const q of ENDS) { f.surround({ ...q, y0: q.spring }, .2, .08, near ? 12 : 5, false); for (const s of [-1, 1]) f.block(Math.min(q.u + s * 1, q.u + s * 1.22), Math.max(q.u + s * 1, q.u + s * 1.22), q.spring - .22, q.spring, 0, .17); }
  framed(f, -.89, .89, 9.9, 12.9, .24, .07, true, near); framed(f, -.82, .82, 15.4, 18.05, .22, .07, false, near);
  for (const s of [-1, 1]) {
    const u = s * 3.87; kit.material = STONE; framed(f, u - .68, u + .68, 9.8, 12.2, .18, .06, true, near); f.block(u - .74, u + .74, 10.95, 11.05, 0, .16); arms(f, u, detail); framed(f, s * TOWER - .21, s * TOWER + .21, 12.5, 13.3, .2, .05, true, near); framed(f, s * 3.7 - .6, s * 3.7 + .6, 15.45, 17.25, .2, .06, false, near);
    if (near) { lights(f, u, .62, 11.05, 12.2, 4, 3, -.34); lights(f, s * TOWER, .21, 12.5, 13.3, 2, 2, -.34); lune(f, s); }
  }
  if (near) { lights(f, 0, .89, 9.9, 12.9, 6, 8, -.34); lights(f, 0, .82, 15.4, 18.05, 6, 6, -.34); }
  carmoNiche(f, detail, STONE);
  // the ways in
  for (const q of ENDS) stair(f, q.u, q.half, foot, detail); if (!stairs) return;
  stair(f, 0, ARCH, foot, detail); gate(f, .78, detail, -.62); for (const q of ENDS) bars(f, q.u, q.half, .78, 2.95, 11, -.62, detail, true); for (const q of SIDES) bars(f, q.u, q.half, CAP + .04, CAP + .95, 13, -.3, detail, false);
}
/** A window of the gable: a quarter of a round light, high towards the middle; the corner over its arch is of stone. */
function lune(f: Facade, s: number) {
  const { kit } = f, a = s * 3.1, b = s * 4.3, y0 = 15.45, top = 17.25, n = 8, arc = Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = i / n * Math.PI / 2; return [a + (b - a) * Math.sin(t), y0 + .25 + 1.4 * Math.cos(t)]; }), corner: [number, number] = [b, top]; kit.material = STONE;
  for (let i = 0; i < n; i++) kit.tri(f.at(...arc[i], -.22), f.at(...arc[i + 1], -.22), f.at(...corner, -.22), f.out); kit.tri(f.at(a, top, -.22), f.at(...arc[0], -.22), f.at(...corner, -.22), f.out);
  for (let i = 0; i < n; i++) { const [p, q] = [arc[i], arc[i + 1]]; kit.quad(f.at(...p, -.22), f.at(...q, -.22), f.at(...q, -.4), f.at(...p, -.4), v3(a - b, -1, 0)); }
  kit.material = WALL; for (let i = 0; i < n; i++) kit.beam(f.at(...arc[i], -.34), f.at(...arc[i + 1], -.34), .05, .05, f.out);
  const height = (u: number) => y0 + .25 + 1.4 * Math.sqrt(Math.max(0, 1 - ((u - a) / (b - a)) ** 2));
  for (const t of [.04, .36, .68]) { const u = a + (b - a) * t; f.block(u - .018, u + .018, y0, height(u), -.36, -.31); } for (const y of [y0 + .04, y0 + .55, y0 + 1.1]) { const r = y < y0 + .25 ? 1 : Math.sqrt(1 - ((y - y0 - .25) / 1.4) ** 2), e = a + (b - a) * r; f.block(Math.min(a, e), Math.max(a, e), y - .018, y + .018, -.36, -.31); }
}
