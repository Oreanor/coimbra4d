import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { marketYard } from './marketYard.ts';
import { boxFaces, facade, footOf, front, ledge, rim, steps, v3, walling, wing, type Box, type Detail, type Ground, type MeshKit, type Skin } from './modernParts.ts';

// The market of Dom Pedro V in its three states: the yard of 1867 with its halls, the fish hall of 1908 at its upper end, and the hall of 2001 between them and the street.

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, UP = v3(0, 1, 0);
const ringOf = (x: number, z: number, r: number, n: number, y: number, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return v3(x + Math.cos(a) * r, y, z + Math.sin(a) * r); });

/**
 * The hall of 2001 (Joao Garcia, Teresa Freitas), off photographs of 2020 and an aerial one of 2018 (F. Albuquerque's thesis, pp. 91-95): two floors. Before the lower one runs a loggia of
 * piers along the western two thirds of its front, over it a wall with a strip of windows and a vault of blue-grey sheet with four roof lights; the western end is of concrete, with a
 * bay for lorries; the eastern is a low link with stairs up to the upper floor, on which the fish hall stands too. Behind, a car park lies level with that floor.
 */
function newHall(kit: MeshKit, [w, d, h]: readonly [number, number, number], ground: Ground, detail: Detail) {
  const T = detail === 2, H = w / 2, k = h / 12.6, s = 4.5 * k, e = 9 * k, low = 6.8 * k, x0 = -H + w * 0.11, porch = H - w * 0.57, set = d * 0.23, skin: Skin = { wall: 'marble', trim: 'concrete', roof: 'lead' }, strip = (y: number, half: number) => ({ y, t: y + 0.9 * k, w: half, frame: 0, bars: [2, 1] as const });
  const body: Box = [x0, -d, H, -set], foot = footOf(ground, body), bare: Skin = { ...skin, wall: 'concrete' };
  wing(kit, { box: body, eaves: e, rise: 0, roof: 'none', skin, foot, hide: 'r', step: 6.3, lite: true, cellar: false, far: 5, faces: { f: [strip(low + 0.7 * k, 2.4)], b: [{ y: s, t: s + 2.4, w: 1, back: 'door', frame: 0, only: (i) => i % 5 === 2 }, strip(e - 1.4 * k, 2.4)], l: [] } }, ground, detail);
  // the vault, its ends, its lights
  const n = [10, 6, 3][detail], arc = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [-(d + set) / 2 + Math.cos(a) * ((d - set) / 2 + 0.3), e - 0.02 + Math.sin(a) ** 0.9 * (h - e)] as const; });
  kit.material = 'lead'; for (let i = 0; i < n; i++) { const [a, b] = [arc[i], arc[i + 1]]; kit.quad(v3(x0 - 0.3, a[1], a[0]), v3(H + 0.3, a[1], a[0]), v3(H + 0.3, b[1], b[0]), v3(x0 - 0.3, b[1], b[0]), v3(0, a[0] - b[0], b[1] - a[1])); }
  kit.material = 'concrete'; for (const q of [-1, 1]) kit.fan(arc.map(([z, y]) => v3(q > 0 ? H + 0.3 : x0 - 0.3, y, z)), v3(q, 0, 0));
  for (let i = 0; i < 4; i++) {
    const x = x0 + (H - x0) * (0.18 + i * 0.215), half = 4.6, m = -(d + set) / 2, y = h - 0.5 * k; kit.material = 'glassClear';
    kit.quad(v3(x - half, y + 0.25, m + 3.4), v3(x + half, y + 0.25, m + 3.4), v3(x + half, h + 0.5, m), v3(x - half, h + 0.5, m), v3(0, 3, 1)); kit.quad(v3(x - half, y + 0.25, m - 3.4), v3(x + half, y + 0.25, m - 3.4), v3(x + half, h + 0.5, m), v3(x - half, h + 0.5, m), v3(0, 3, -1));
    if (!T) { kit.material = 'concrete'; for (const q of [-1, 1]) { kit.quad(v3(x - half, y - 0.7, m + q * 3.4), v3(x + half, y - 0.7, m + q * 3.4), v3(x + half, y + 0.25, m + q * 3.4), v3(x - half, y + 0.25, m + q * 3.4), v3(0, 0, q)); kit.fan([v3(x + q * half, y - 0.7, m - 3.4), v3(x + q * half, y - 0.7, m + 3.4), v3(x + q * half, y + 0.25, m + 3.4), v3(x + q * half, h + 0.5, m), v3(x + q * half, y + 0.25, m - 3.4)], v3(q, 0, 0)); } }
  }
  // the western end: the bay, a strip of windows over it, the block of the stairs behind
  const W = facade(kit, H, -(d + set) / 2, 1, 0), wide = (d - set) / 2; front(W, -wide, wide, foot, e, [strip(s + 1.5 * k, 4.2)], bare, detail, { n: 1, cellar: false });
  kit.material = 'dark'; W.panel(-wide * 0.62, wide * 0.68, 0.5, 3.7 * k, 0.05); if (!T) { kit.material = 'concrete'; W.block(-wide * 0.68, -wide * 0.62, 0, 3.9 * k, 0, 0.35); W.block(wide * 0.68, wide * 0.74, 0, 3.9 * k, 0, 0.35); W.block(-wide * 0.68, wide * 0.74, 3.7 * k, 4 * k, 0, 0.35); }
  wing(kit, { box: [H - 9, -d - 0.1, H + 0.1, -d + 5], eaves: h - 0.9, rise: 0, roof: 'flat', parapet: 0.3, skin: bare, foot: e - 1, step: 5, rows: [strip(h - 2.4 * k, 1.4)], cellar: false }, ground, detail);
  // the loggia: piers with panels of rough stone between them, shop windows behind
  const F = facade(kit, (porch + H) / 2, 0, 0, 1), l = (H - porch) / 2, bays = Math.max(3, Math.round(l * 2 / 6.4)), p = l * 2 / bays, open = 3.9 * k, base = footOf(ground, [porch, -set, H, 0]);
  kit.material = 'marble'; kit.quad(v3(porch, 0.02, -set), v3(H, 0.02, -set), v3(H, 0.02, 0), v3(porch, 0.02, 0), UP); F.panel(-l, l, base, 0.02, 0);
  kit.material = 'marble'; F.block(-l, l, low - 0.9 * k, low, -set, 0.05);
  if (T) { kit.material = 'stoneOld'; F.panel(-l, l, open, low - 0.9 * k, 0); kit.material = 'dark'; F.panel(-l, l, 0.02, open, -0.4); kit.material = 'marble'; for (let i = 0; i <= bays; i += 2) F.panel(-l + i * p - (i ? 0.7 : 0), -l + i * p + 0.7, base, low, 0.06); }
  else {
    kit.material = 'stoneOld'; F.block(-l, l, open, low - 0.9 * k, -0.45, -0.12);
    kit.material = 'marble'; for (let i = 0; i <= bays; i++) { const u = Math.max(-l + 0.55, Math.min(l - 0.55, -l + i * p)); F.block(u - 0.55, u + 0.55, base, low - 0.9 * k, -0.9, 0.05); }
    kit.material = 'glass'; for (let i = 0; i < bays; i++) F.panel(-l + i * p + 1, -l + (i + 1) * p - 1, 0.3, 3, -set + 0.06);
    kit.material = 'plaster'; const y = open + 0.02; kit.quad(v3(porch, y, -set), v3(H, y, -set), v3(H, y, -0.45), v3(porch, y, -0.45), v3(0, -1, 0));
  }
  for (const q of [-1, 1]) { const f = facade(kit, q > 0 ? H : porch, -set / 2, q, 0); kit.material = 'stoneOld'; f.panel(-set / 2, set / 2, open, low - 0.9 * k, 0); if (q < 0) { kit.material = 'marble'; f.panel(-set / 2, set / 2, base, open, 0); } }
  // the link: stairs up to the upper floor, under a pyramid of glass
  const link: Box = [-H, -d + 2, x0, -set + 1.5], g = facade(kit, (link[0] + link[2]) / 2, link[3], 0, 1), half = (x0 + H) / 2, roof = s + 3.9 * k;
  wing(kit, { box: link, eaves: roof, rise: 0, roof: 'flat', parapet: 0.35, skin, hide: 'lr', step: half * 2, cellar: false, faces: { f: [{ y: s, t: s + 3 * k, w: 2.4, back: 'door', frame: 0, deep: true }], b: [{ y: s, t: s + 2.4, w: 1.4, back: 'door', frame: 0 }] } }, ground, detail);
  kit.material = 'marble'; steps(g, 0, 2.6, s, ground, detail);
  kit.material = 'glassClear'; turned(kit, (link[0] + link[2]) / 2, (link[1] + link[3]) / 2, [[half * 0.95, roof + 0.02], [half * 0.95, roof + 0.5], [0, roof + 2.4]], 4, Math.PI / 4);
}

/**
 * The fish hall (opened on 8 March 1908), restored with the rest in 2001: eleven bays to a side, a wall between posts, a band of windows round it under the eaves, a hipped roof with a lantern in its
 * middle; an arched door in the front. Off Silva Pinto's elevation of 1905 and photographs of about 1980 and 2020.
 * The roof climbs to a crest 10.6 m from the middle and falls from it inward to the lantern (the survey of 2024, and the same crest on the elevation). The lantern was tiled over an open
 * band, as drawn in 1905 and as it stood when gaps1-596 was taken; on coimbra-561 and -562, of later years, it is pale and lets the light through, and so it is now.
 */
function fishHall(kit: MeshKit, [w, d, h]: readonly [number, number, number], ground: Ground, detail: Detail, year: number) {
  const T = detail === 2, k = h / 12, sill = 4.4 * k, e = 6.7 * k, box: Box = [-w / 2, -d, w / 2, 0], foot = footOf(ground, box), over = 1.2, r = Math.min(w, d) * 0.175, cz = -d / 2, up = 7.95 * k, crest = Math.min(w, d) * 0.31;
  for (const [side, { f, half }] of boxFaces(kit, ...box).entries()) {
    kit.material = 'plaster'; f.panel(-half, half, foot, sill, 0); kit.material = 'glass'; f.panel(-half, half, sill, e - 0.3, T ? 0 : -0.2);
    const n = T ? 3 : 11, p = half * 2 / n; kit.material = 'stone';
    if (!T) { f.block(-half, half, sill - 0.12, sill + 0.08, -0.2, 0.14); f.block(-half, half, e - 0.35, e, -0.2, 0.12); if (detail === 0) f.block(-half, half, foot, 0.45, 0, 0.08); }
    for (let i = 0; i <= n; i++) { const u = Math.max(-half + 0.22, Math.min(half - 0.22, -half + i * p)); if (T) f.panel(u - 0.3, u + 0.3, foot, e, 0.05); else f.block(u - 0.22, u + 0.22, foot, e - 0.3, -0.2, 0.16); }
    if (detail === 0) { kit.material = 'iron'; f.panel(-half, half, sill + 0.95 * k, sill + 1.02 * k, -0.16); for (let i = 0; i < n * 4; i++) if (i % 4) f.panel(-half + i * p / 4 - 0.02, -half + i * p / 4 + 0.02, sill, sill + 0.95 * k, -0.17); }
    if (side) continue;
    if (!T) { kit.material = 'stone'; f.fill({ u: 0, half: 1.35, y0: 0, spring: 2.5 * k, rise: 0.75 }, 0.09, 8); } kit.material = 'door'; f.fill({ u: 0, half: 1.1, y0: 0, spring: 2.5 * k, rise: 0.5 }, 0.12, detail ? 4 : 8);
  }
  const lid = year >= 2001 ? 'red' : 'tileOld', inner: Box = [-r, cz - r, r, cz + r], crown: Box = [-crest, cz - crest, crest, cz + crest]; kit.material = lid;
  rim(kit, [-w / 2 - over, -d - over, w / 2 + over, over], crown, e - 0.05, 9.05 * k); rim(kit, crown, inner, 9.05 * k, up);
  if (!T) { kit.material = 'timber'; rim(kit, [-w / 2 - over, -d - over, w / 2 + over, over], box, e - 0.08, e - 0.08, v3(0, -1, 0)); }
  const q = r * Math.SQRT2; kit.material = year < 1985 ? 'dark' : 'glassClear'; turned(kit, 0, cz, [[q, up - 0.1], [q, up + 1.75 * k]], 4, Math.PI / 4); kit.material = year < 1985 ? 'tileOld' : 'glassClear'; turned(kit, 0, cz, [[q * 1.08, up + 1.7 * k], [0, 11.65 * k]], 4, Math.PI / 4);
  if (!T) { kit.material = 'stone'; for (const { f, half } of boxFaces(kit, ...inner)) { ledge(f, -half, half, up + 1.55 * k, up + 1.75 * k, 0.12, detail); } }
}

/**
 * market: look.state 'old', D. Pedro V's (1867), off the plan of about 1880 and photographs of about 1905: a level yard behind a wall, a round flight of steps in the middle
 * of its western side, four long halls along its two sides, their verandas to the yard, rows of canvas stalls between them; 'fish', its fish hall; 'new', the hall of 2001;
 * 'rows' and 'halls', the market between the works of 1928-30 and 2000: see marketYard.ts.
 */
export const market: Builder = (kit, it, ground, detail, year) => {
  const [w, d, h] = it.size, T = detail === 2, state = it.look?.state ?? (year >= 2001 ? 'new' : 'old');
  if (state === 'new') return newHall(kit, it.size, ground, detail);
  if (state === 'fish') return fishHall(kit, it.size, ground, detail, year);
  if (state === 'rows' || state === 'halls') return marketYard(kit, it, ground, detail, year);
  const H = w / 2, hall = Math.min(4.6, w * 0.12), porch = 2.6, gap = 4, long = (d - 2.4 - gap) / 2, eaves = h * 0.8, low = h * 0.46;
  kit.material = 'earth'; kit.quad(v3(-H, 0.03, -d), v3(H, 0.03, -d), v3(H, 0.03, 0), v3(-H, 0.03, 0), UP);
  for (const [a, b] of [[[-H, -0.2], [-3, -0.2]], [[3, -0.2], [H, -0.2]], [[-H, -d], [-H, -0.2]], [[H, -d], [H, -0.2]], [[-H, -d], [H, -d]]] as const) walling(kit, a, b, 0.4, ground, 'plaster', detail, { top: a[1] === -0.2 && b[1] === -0.2 ? 0.75 : 0.35, cope: 'stone' });
  { const f = facade(kit, 0, 0, 0, 1); let foot = Infinity; for (const x of [-3, 0, 3]) foot = Math.min(foot, ground(x, 3)); foot = Math.min(foot, -0.2); kit.material = 'stone'; f.panel(-3, 3, foot - 1, 0.03, -0.1);
    const n = T ? 1 : Math.max(2, Math.min(14, Math.round(-foot / 0.18))), m = T ? 5 : detail ? 8 : 14; for (let i = 0; i < n; i++) { const y0 = -(-foot) * i / n, r = 3 + (n - i) * 0 + i * 0.36, y1 = foot * (i + 1) / n, a = ringOf(0, -0.1, r + 0.36, m, y0, 0, Math.PI), b = ringOf(0, -0.1, r + 0.36, m, i === n - 1 ? foot - 1 : y1, 0, Math.PI); kit.fan([v3(0, y0, -0.1), ...a], UP); for (let k = 0; k < m; k++) kit.quad(b[k], b[k + 1], a[k + 1], a[k], v3(a[k].x + a[k + 1].x, 0, a[k].z + a[k + 1].z + 0.2)); } }
  for (const s of [-1, 1]) for (const z1 of [-1.6, -1.6 - long - gap]) {
    const x0 = s < 0 ? -H + 0.5 : H - 0.5 - hall, x1 = x0 + hall, inner = s < 0 ? x1 : x0, out = inner - s * porch;
    wing(kit, { box: [x0, z1 - long, x1, z1], eaves, rise: hall * 0.24, along: 'z', roof: 'gable', skin: WHITE, step: 2.9, cellar: false, faces: { f: [], b: [], [s < 0 ? 'l' : 'r']: [], [s < 0 ? 'r' : 'l']: [{ y: 0.1, t: low * 0.86, w: 0.8, back: 'door', frame: 0.1 }, { y: low + h * 0.16, t: eaves - 0.35, w: 0.5, frame: 0.08 }] } }, ground, detail);
    kit.material = 'tile'; const hi = low + h * 0.12, dir = v3(-s * (hi - low), porch, 0); for (const k of T ? [1] : [1, -1]) kit.quad(v3(inner, hi, z1 + 0.3), v3(inner, hi, z1 - long - 0.3), v3(out - s * 0.3, low - 0.1, z1 - long - 0.3), v3(out - s * 0.3, low - 0.1, z1 + 0.3), v3(dir.x * k, dir.y * k, 0));
    if (!T) { kit.material = 'timber'; const n = Math.round(long / (detail ? 5.6 : 2.8)); for (let i = 0; i <= n; i++) kit.box(out, z1 - 0.2 - (long - 0.4) * i / n, 0, low, 0.09, 0.09, [false, false]); }
  }
  // (their number after the photographs, four rows with a way between; on what days they stood is another matter)
  const free = H - 0.5 - hall - porch, wide = Math.min(3.6, free * 0.36);
  for (const s of [-1, 1]) for (const u of [free * 0.3, free * 0.75]) for (const [z0, z1] of [[-3.5, -3.5 - long * 0.86], [-5 - long, -5 - long - long * 0.86]]) {
    const x = s * u, k = wide / 2; kit.material = 'plaster'; for (const c of [-1, 1]) for (const v of T ? [1] : [1, -1]) kit.quad(v3(x, 3.5, z0), v3(x, 3.5, z1), v3(x + c * (k + 0.3), 2.5, z1), v3(x + c * (k + 0.3), 2.5, z0), v3(c * v, 2 * v, 0));
    if (T) continue;
    kit.material = 'timber'; const n = detail ? 2 : Math.round((z0 - z1) / 3.4); for (let i = 0; i <= n; i++) for (const c of [-1, 1]) kit.box(x + c * k, z0 + (z1 - z0) * i / n, 0, 2.6, 0.06, 0.06, [false, false]); kit.box(x, (z0 + z1) / 2, 0, 0.85, k * 0.6, (z0 - z1) / 2 - 0.6);
  }
};
