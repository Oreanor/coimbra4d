import type { Builder } from '../build.ts';
import { body, course, mould } from './cruzCarving.ts';
import { facade, UP, v3, type Detail } from './medievalKit.ts';
import { footOf, shaped } from './modernParts.ts';

// The look-out of the Abreus (Mirante dos Abreus, Mirante do Fidalgo) at the head of the old bridge, 1837 to 1874.
//   KNOWN: a high blank wall with a gabled storey over it, a balustraded terrace on either hand, and in the gabled storey the stone of 1513 from the tower of the bridge,
//   set there when that was pulled down in 1836-37: A. F. de Seabra's photograph of about 1860 off the bridge (Alarcão 2022, fig. 29) and the view from Santa Clara
//   of 1855-56 (commons-54), both straight at it. Campos 1877, p. 26: the stone "passed to the wall of the look-out of the house of the Abreus, also before the bridge".
//   RESTORED: its measures, off the storeys of the house beside it (9 m to the eaves), good to some 15 %; that it looks west, to the bridge: the right end is the nearer one.
//   GUESSED: how deep it goes; what the stone shows, which is not to be read (its shield is left plain).
// Before 1837 the look-out was the terrace on the tower itself: bridgeGate. Everything: sites/coimbra-timeline/dossiers/mirante-abreus.md

/** Along the wall, from the middle of it: the terraces end and the storey between them, m; to the right is the square. */
const L = -5.75, A = -3.25, B = 2.55, R = 5.75, DEEP = 3;
/** Over the floor: the terrace, its rail, the cornice, the top of the gable. */
const DECK = 4.9, RAIL = 6.1, EAVES = 7.5, TOP = 9.3;

const abreuMirante: Builder = (kit, _it, ground, detail: Detail) => {
  const f = facade(kit, 0, 0, 0, 1), low = footOf(ground, [L, -DEEP, R, 0]), m = (A + B) / 2, half = (B - A) / 2, { at, block, panel } = f;
  // the blank walls, rough under the terraces; the middle one is the darkest thing on the photograph of 1860, pale only at its two edges
  kit.material = 'wallRough'; block(L, A, low, DECK, -DEEP, -0.12); block(B, R, low, DECK, -DEEP, -0.12);
  kit.material = 'rubbleDark'; block(A, B, low, EAVES, -DEEP, 0);
  // the gable over the storey, before and behind
  for (const [z, s] of [[0, 1], [-DEEP, -1]]) kit.tri(at(A, EAVES, z), at(B, EAVES, z), at(m, TOP, z), v3(0, 0, s));
  // two slopes of tiles, a hand beyond the walls
  const over = 0.22, fall = (TOP - EAVES) / half;
  for (const s of [-1, 1]) {
    const u = m + s * (half + over), y = EAVES - over * fall, n = v3(s * fall, 1, 0);
    kit.material = 'tile'; kit.quad(at(m, TOP + 0.12, 0.2), at(u, y + 0.12, 0.2), at(u, y + 0.12, -DEEP), at(m, TOP + 0.12, -DEEP), n);
    // the edge of the slope, seen from the bridge as a light line, and its underside
    kit.material = 'white'; kit.quad(at(m, TOP - 0.02, 0.2), at(u, y - 0.02, 0.2), at(u, y + 0.12, 0.2), at(m, TOP + 0.12, 0.2), f.out);
    kit.quad(at(m, TOP - 0.02, 0.2), at(u, y - 0.02, 0.2), at(u, y - 0.02, -DEEP), at(m, TOP - 0.02, -DEEP), n.clone().negate());
    kit.quad(at(u, y - 0.02, 0.2), at(u, y - 0.02, -DEEP), at(u, y + 0.12, -DEEP), at(u, y + 0.12, 0.2), v3(s, 0, 0));
  }
  // white strips at the corners and the cornice
  kit.material = 'white'; block(A, A + 0.62, low, EAVES - 0.28, 0, 0.1); block(B - 0.5, B, low, EAVES - 0.28, 0, 0.1);
  course(f, A - 0.1, B + 0.1, EAVES - 0.28, detail ? [[0.1, 0], [0.2, 0.14], [0.2, 0.26], [0, 0.26]] : [[0.1, 0], [0.13, 0.05], [0.13, 0.1], [0.2, 0.16], [0.24, 0.18], [0.24, 0.26], [0, 0.26]]);
  // the small light in the gable
  if (detail < 2) { kit.material = 'dark'; panel(m - 0.24, m + 0.24, EAVES + 0.62, EAVES + 1.02, 0.015); }
  // the terraces: a floor, a string, the rail on its balusters
  for (const [a, b] of [[L, A], [B, R]]) {
    kit.material = 'paving'; kit.quad(at(a, DECK + 0.02, -DEEP), at(b, DECK + 0.02, -DEEP), at(b, DECK + 0.02, -0.12), at(a, DECK + 0.02, -0.12), UP);
    kit.material = 'white'; block(a, b, DECK, DECK + 0.14, -0.4, 0.02); block(a, b, RAIL - 0.16, RAIL, -0.38, 0);
    const end = a === L ? a : b, s = a === L ? 1 : -1, q = Math.min(end, end + s * 0.55), p = q + 0.55; block(q, p, DECK + 0.14, RAIL - 0.16, -0.36, -0.02);
    const u0 = a === L ? p : a, u1 = a === L ? b : q, n = Math.round((u1 - u0) / 0.3), h = RAIL - DECK - 0.3;
    if (detail === 2) { kit.material = 'limeOld'; block(u0, u1, DECK + 0.14, RAIL - 0.16, -0.26, -0.12); continue; }
    for (let i = 0; i < n; i++) body(kit, u0 + (u1 - u0) * (i + 0.5) / n, -0.19, DECK + 0.14, detail ? [[0, 0.07, 0.07], [h * 0.35, 0.095, 0.095], [h, 0.05, 0.05]] : [[0, 0.08, 0.08], [0.06, 0.08, 0.08], [0.1, 0.05, 0.05], [h * 0.36, 0.1, 0.1], [h * 0.72, 0.045, 0.045], [h - 0.06, 0.075, 0.075], [h, 0.075, 0.075]], detail ? 4 : 8);
  }
  // the open end of the left terrace, over the lower house beside it
  kit.material = 'white'; block(L, L + 0.24, DECK + 0.14, RAIL, -DEEP, -0.38);
  // the stone of 1513: a tall slab with a pointed head in a moulded frame, a plain shield on it, a sill under it
  const u = m - 0.1, y = 4.55, w = 0.98, h = 2.35;
  kit.material = 'stone'; block(u - w, u + w, y, y + h, 0, 0.09); block(u - w - 0.12, u + w + 0.12, y - 0.16, y, 0, 0.2);
  if (detail < 2) {
    mould(f, { u, half: w - 0.16, y0: y + 0.12, spring: y + 1.5, rise: 0.66 }, [[0, 0.09], [0.02, 0.17], [0.09, 0.17], [0.12, 0.09]], detail ? 6 : 10);
    shaped(f, u, [[0.02, y + 1.02], [0.24, y + 1.24], [0.3, y + 1.5], [0.3, y + 1.86]], 0.09, 0.16);
    block(u - 0.56, u + 0.56, y + 0.26, y + 0.84, 0.09, 0.12);
  }
};

export const ABREU_KINDS: Record<string, Builder> = { abreuMirante };
