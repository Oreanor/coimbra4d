import type { Builder } from '../build.ts';
import { railing, sheet } from './eastParts.ts';
import { facade, footOf, v3, type Box, type Detail, type Ground, type MeshKit } from './modernParts.ts';

/**
 * Teatro da Cerca de São Bernardo, 2008 (Luís Durão): a blind white box, open at the end towards the Pátio da Inquisição like a frame round a
 * box of wood; a deck on posts before it, a ramp down to a smaller box of wood. Plan and heights: the laser survey and the air photograph of 2024.
 * The front: photographs in Almeida 2016, pp. 104 and 108, and in the city's sheet of 2024; the long wall: Street View 2026 (dossiers/today/cerca-theatre.md).
 * Heights are over its deck, 31.9 m. What stands on its technical terrace is one plain body; how deep the way under the deck goes is a guess.
 */
const BODY: Box = [-8.95, -48.6, 8.4, 0.6], TOP = 9.15, WALL = 'limeAsh', STREET = -3.15, BACK = -2.6;
const TERRACE: Box = [-8.55, -13, 8, BACK], ANNEX: Box = [-19, -4.75, -13.2, 0.5], ANNEX_TOP = 5.1;

/** A closed body: four faces and a top. */
function body(kit: MeshKit, [x0, z0, x1, z1]: Box, y0: number, y1: number, matter: string, top = matter) {
  kit.material = matter; kit.box((x0 + x1) / 2, (z0 + z1) / 2, y0, y1, (x1 - x0) / 2, (z1 - z0) / 2);
  if (top !== matter) { kit.material = top; sheet(kit, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y1 + 0.01); }
}

function hall(kit: MeshKit, foot: number, detail: Detail) {
  const [x0, z0, x1, z1] = BODY, w = facade(kit, x0, 0, -1, 0), e = facade(kit, x1, 0, 1, 0), n = facade(kit, 0, z0, 0, -1), up = v3(0, 1, 0);
  kit.material = WALL; w.panel(z0, z1, foot, TOP, 0); e.panel(-z1, -z0, foot, TOP, 0); n.panel(-x1, -x0, foot, TOP, 0);
  // the upstand round the roof and the terrace, and what one sees of it from within
  const [a, c, b, d] = TERRACE, rim = 0.4, y = 8.85, flat = (p: Box, h: number) => sheet(kit, [[p[0], p[1]], [p[2], p[1]], [p[2], p[3]], [p[0], p[3]]], h), inside: Box = [a, z0 + rim, b, c - rim];
  for (const p of [[x0, z0, x1, z0 + rim], [x0, z0 + rim, a, d], [b, z0 + rim, x1, d], [a, c - rim, b, c], [x0, d, x1, z1]] as Box[]) flat(p, TOP);
  for (const [[p, q, r, s], low] of [[inside, y], [TERRACE, 6.7]] as const) {
    kit.quad(v3(p, low, q), v3(r, low, q), v3(r, TOP, q), v3(p, TOP, q), v3(0, 0, 1)); kit.quad(v3(p, low, s), v3(r, low, s), v3(r, TOP, s), v3(p, TOP, s), v3(0, 0, -1));
    kit.quad(v3(p, low, q), v3(p, low, s), v3(p, TOP, s), v3(p, TOP, q), v3(1, 0, 0)); kit.quad(v3(r, low, q), v3(r, low, s), v3(r, TOP, s), v3(r, TOP, q), v3(-1, 0, 0));
  }
  kit.material = 'lead'; flat(inside, y); kit.material = 'concrete'; flat(TERRACE, 6.7);
  for (const z of [-20.5, -30.7, -41]) { body(kit, [-1.9, z - 0.75, 1.2, z + 0.75], y, 9.55, 'concrete', 'glassRoof'); if (detail === 0) { kit.material = 'iron'; for (const x of [-0.9, 0.2]) kit.quad(v3(x - 0.04, 9.58, z - 0.75), v3(x + 0.04, 9.58, z - 0.75), v3(x + 0.04, 9.58, z + 0.75), v3(x - 0.04, 9.58, z + 0.75), up); } }
  body(kit, [1.8, -11.8, 6, -4.6], 6.7, 9.75, 'lead'); if (detail < 2) body(kit, [-3.4, -9.4, -0.2, -6.8], 6.7, 9.2, 'concrete');
  // the dark joint down the long wall, and where the wood shows at its end
  kit.material = 'dark'; e.panel(21.4, 22.5, foot, TOP - 0.05, 0.02);
  kit.material = 'gold'; e.panel(1.2, 2.6, 3.2, 7.4, 0.02);
}

/** The end like a frame, and the box of wood in it. */
function end(kit: MeshKit, foot: number, detail: Detail) {
  const [x0, , x1, z1] = BODY, s = facade(kit, 0, z1, 0, 1), l = x0 + 0.5, r = x1 - 0.5, head = 8.3;
  kit.material = WALL; s.panel(x0, l, foot, TOP, 0); s.panel(r, x1, foot, TOP, 0); s.panel(l, r, head, TOP, 0); s.panel(l, r, foot, STREET, 0); s.panel(l, r, -0.35, 0, 0);
  for (const [y0, y1] of [[0, head], [STREET, -0.35]]) {
    kit.quad(v3(l, y0, z1), v3(l, y1, z1), v3(l, y1, BACK), v3(l, y0, BACK), v3(1, 0, 0)); kit.quad(v3(r, y0, z1), v3(r, y1, z1), v3(r, y1, BACK), v3(r, y0, BACK), v3(-1, 0, 0));
    kit.quad(v3(l, y1, z1), v3(r, y1, z1), v3(r, y1, BACK), v3(l, y1, BACK), v3(0, -1, 0));
  }
  kit.material = 'dark'; s.panel(l, r, 0, head, BACK - z1); kit.material = 'glass'; s.panel(l, r, STREET, -0.35, BACK - z1);
  kit.material = 'paving'; for (const y of [0, STREET + 0.02]) sheet(kit, [[l, BACK], [r, BACK], [r, z1], [l, z1]], y);
  const wood: Box = [-6.9, BACK + 0.05, 5.4, 0.45]; body(kit, wood, 0.05, 7.1, 'gold');
  if (detail === 0) {
    kit.material = 'timberPale'; const f = facade(kit, 0, wood[3], 0, 1);
    for (const y of [1.45, 2.85, 4.25, 5.65]) f.panel(wood[0], wood[2], y - 0.02, y + 0.02, 0.01);
    for (const u of [-3.8, -0.75, 2.3]) f.panel(u - 0.02, u + 0.02, 0.05, 7.1, 0.01);
    kit.material = 'iron'; for (const u of [-3, 2.8]) s.panel(u - 0.05, u + 0.05, STREET, -0.35, BACK - z1 + 0.04);
  }
}

/** The deck, its posts, the ramp, and the smaller box of wood it leads to. */
function deck(kit: MeshKit, ground: Ground, detail: Detail) {
  body(kit, [-4, 0.6, 11, 4.2], -0.35, 0, 'concrete', 'paving');
  // the street goes on under it: the relief has a pit here, the ground of the building
  kit.material = 'cobbles'; sheet(kit, [[-13.2, -4.7], [-8.95, -4.7], [-8.95, 0.6], [9.2, 0.6], [9.2, 12], [-19, 12], [-19, 0.5], [-13.2, 0.5]], STREET);
  for (const x of [-2.6, 1.9, 6.4]) { kit.material = 'iron'; if (detail < 2) kit.box(x, 3.3, STREET - 0.2, -0.35, 0.24, 0.24); }
  const low = -0.8, z0 = 1.1, z1 = 2.8, a = -4, b = -14.2; kit.material = 'lead';
  kit.quad(v3(a, 0, z0), v3(a, 0, z1), v3(b, low, z1), v3(b, low, z0), v3(0, 1, 0)); kit.quad(v3(a, -0.22, z0), v3(a, -0.22, z1), v3(b, low - 0.22, z1), v3(b, low - 0.22, z0), v3(0, -1, 0));
  for (const [z, n] of [[z0, -1], [z1, 1]]) kit.quad(v3(a, -0.22, z), v3(a, 0, z), v3(b, low, z), v3(b, low - 0.22, z), v3(0, 0, n)); kit.quad(v3(b, low - 0.22, z0), v3(b, low - 0.22, z1), v3(b, low, z1), v3(b, low, z0), v3(-1, 0, 0));
  kit.material = 'concrete'; body(kit, [-16.2, 0.5, b, 3.2], STREET - 0.3, low, 'concrete', 'paving');
  railing(kit, [v3(11, 0, 4.1), v3(a, 0, 4.1), v3(a, 0, z1), v3(b, low, z1)], detail, { matter: 'iron', rails: 2 }); railing(kit, [v3(a, 0, z0), v3(b + 1, low + 0.08, z0)], detail, { matter: 'iron', rails: 2 });
  body(kit, ANNEX, Math.min(STREET - 0.5, footOf(ground, ANNEX)), ANNEX_TOP, 'plywood', 'lead');
  if (detail) return;
  const [x0, back, x1, z] = ANNEX, f = facade(kit, 0, z, 0, 1), e = facade(kit, x1, 0, 1, 0);
  kit.material = 'timberDark'; for (let y = 0.4; y < 5; y += 1.45) { f.panel(x0, x1, y - 0.02, y + 0.02, 0.012); e.panel(-z, -back, y - 0.02, y + 0.02, 0.012); }
  for (const u of [-17.05, -15.1]) f.panel(u - 0.02, u + 0.02, low, ANNEX_TOP, 0.012); for (const u of [1.3, 3]) e.panel(u - 0.02, u + 0.02, STREET, ANNEX_TOP, 0.012);
  for (const u of [-14.95, -14.05]) f.panel(u - 0.02, u + 0.02, low, 1.3, 0.014);
}

export const cercaTheatre: Builder = (kit, _it, ground, detail) => {
  const foot = Math.min(STREET - 0.5, footOf(ground, BODY));
  hall(kit, foot, detail); end(kit, foot, detail); deck(kit, ground, detail);
};
