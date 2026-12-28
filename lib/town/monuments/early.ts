// Small things of the years 100 and 1000 that digs or inscriptions speak of (sites/coimbra-timeline/newdocs/antiquity.md, qulumriya.md).
//   romanBlock: the house with a portico along the decumanus west of the forum (R. C. da Silva, Conimbriga 50, 2011, pp. 82-84). DUG UP: a wall 2.36 m
//     from the great drain with four bases of pillars at even steps, and the front of the house, 0.52 m thick, 2.48 m behind it. The rest is a guess.
//   castellum: the house where the aqueduct's water was shared out. Only an opinion (Alarcão 2008, p. 55): nothing of it is known.
//   taipaStore: a store, for grain it may be, in the old south wing of the forum: a wall of stone and rammed earth, others limed (Silva 2015, vol. 1).
//   courtHouse: a house round a small yard, as dug up twice by the gate of Almedina (De Man 2008, pp. 256, 262). Their plans are not published there.
// Frame of each: the middle of its front, looking out along z+; its floor at 0.

import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../../src/world3d/landmarks/parts.ts';
import { crate, door, footOf, gable, ringRoof, sides, slot } from './roman.ts';
import type { Builder } from '../build.ts';

const UP = v3(0, 1, 0);

const romanBlock: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, foot = footOf(ground, -X, X, -d, 0), F = -3, P = 3.5, rise = Math.min(2.2, (d + F) * 0.2), eaves = h - rise;
  kit.material = 'plaster'; crate(kit, -X, X, foot, eaves, -d, F, 'fbrl');
  kit.material = 'tile'; gable(kit, -X, X, -d, F, eaves, h, 'x', 0.45, 'plaster', detail);
  // the portico: its floor, its pillars, its roof against the house
  kit.material = 'stoneOld'; crate(kit, -X, X, foot, 0.12, F, 0, 'frlt');
  kit.material = 'tile'; kit.quad(v3(-X - 0.2, P, 0.3), v3(X + 0.2, P, 0.3), v3(X + 0.2, P + 1.05, F), v3(-X - 0.2, P + 1.05, F), UP);
  if (detail < 2) {
    kit.material = 'timber'; kit.quad(v3(-X - 0.2, P - 0.14, 0.3), v3(X + 0.2, P - 0.14, 0.3), v3(X + 0.2, P + 0.91, F), v3(-X - 0.2, P + 0.91, F), v3(0, -1, 0));
    crate(kit, -X, X, P - 0.34, P - 0.06, -0.5, 0, 'fbrld');
    kit.quad(v3(-X - 0.2, P - 0.14, 0.3), v3(X + 0.2, P - 0.14, 0.3), v3(X + 0.2, P, 0.3), v3(-X - 0.2, P, 0.3), v3(0, 0, 1));
    for (const s of [-1, 1]) { const x = s * (X + 0.2); kit.quad(v3(x, P - 0.14, 0.3), v3(x, P, 0.3), v3(x, P + 1.05, F), v3(x, P + 0.91, F), v3(s, 0, 0)); }
  }
  kit.material = 'stone';
  const n = Math.max(2, Math.round(w / 3)), step = (w - 0.6) / n;
  for (let i = 0; i <= n; i++) {
    const x = -X + 0.3 + step * i;
    crate(kit, x - 0.24, x + 0.24, 0.12, P - 0.34, -0.49, -0.01, 'fbrl');
    if (detail === 0) { crate(kit, x - 0.3, x + 0.3, foot, 0.42, -0.55, 0.05, 'fbrlt'); crate(kit, x - 0.3, x + 0.3, P - 0.56, P - 0.34, -0.55, 0.05, 'fbrld'); }
  }
  if (detail === 2) return;
  // shops and doors of the dwellings in turn behind it, windows over its roof
  const f = facade(kit, 0, F, 0, 1);
  for (let i = 0; i < n; i++) {
    const u = -X + 0.3 + step * (i + 0.5);
    if (i % 3 === 1) door(f, u, 0.55, 0.12, 2.2, detail);
    else { kit.material = 'dark'; f.panel(u - 0.95, u + 0.95, 0.12, 2.6, 0.03); kit.material = 'timber'; f.block(u - 1.1, u + 1.1, 2.6, 2.8, 0, 0.12); }
    if (eaves > P + 2.4) slot(f, u, P + 1.55, 0.35, 0.85, detail);
  }
  for (const { f: g, half } of sides(kit, -X, X, -d, F).slice(1)) for (let u = -half + 2; u < half - 1; u += 4) slot(g, u, Math.min(eaves - 1.4, P + 1.4), 0.3, 0.7, detail);
};

const castellum: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, foot = footOf(ground, -X, X, -d, 0), eaves = h - Math.min(1.1, h * 0.25);
  kit.material = 'rough'; crate(kit, -X, X, foot, eaves, -d, 0, 'fbrl');
  kit.material = 'tile'; gable(kit, -X, X, -d, 0, eaves, h, 'z', 0.3, 'rough', detail);
  if (detail === 2) return;
  const [{ f }] = sides(kit, -X, X, -d, 0);
  door(f, 0, 0.45, 0, 1.8, detail);
  kit.material = 'stone'; for (const { f: g, half } of sides(kit, -X, X, -d, 0)) { g.block(-half - 0.06, half + 0.06, eaves - 0.24, eaves - 0.04, 0, 0.08); for (const s of [-1, 1]) g.block(s * (half - 0.2) - 0.22, s * (half - 0.2) + 0.22, foot, eaves - 0.24, 0, 0.06); }
  for (const { f: g } of sides(kit, -X, X, -d, 0).slice(1)) slot(g, 0, eaves - 1.1, 0.14, 0.6, detail);
};

const taipaStore: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, foot = Math.max(-1.6, footOf(ground, -X, X, -d, 0)), eaves = h - Math.min(1.3, d * 0.22);
  const faces = sides(kit, -X, X, -d, 0);
  // the front of rammed earth on a foot of stone, the other three limed
  for (const [i, { f, half }] of faces.entries()) { kit.material = i ? 'white' : 'earth'; f.panel(-half, half, foot, eaves, 0); if (!i) { kit.material = 'rough'; f.block(-half, half, foot, 0.7, 0, 0.05); } }
  kit.material = 'tileOld'; gable(kit, -X, X, -d, 0, eaves, h, 'x', 0.35, 'white', detail);
  if (detail === 2) return;
  const { f } = faces[0];
  door(f, 0, 0.6, 0, 1.9, detail, 'timber');
  // the lifts in which the earth was rammed
  if (detail === 0) { kit.material = 'stoneDark'; for (let y = 1.5; y < eaves - 0.3; y += 0.8) for (const [a, b] of [[-X, -0.85], [0.85, X]]) f.panel(a, b, y, y + 0.03, 0.01); }
  for (const s of [-1, 1]) slot(f, s * X * 0.6, eaves - 0.8, 0.12, 0.45, detail);
};

const courtHouse: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, foot = footOf(ground, -X, X, -d, 0), a = Math.min(3.6, w * 0.3, d * 0.3), k = 0.36, eaves = h - k * a / 2;
  const ring = (n: number, m = n): [number, number][] => [[-X + n, -d + m], [X - n, -d + m], [X - n, -m], [-X + n, -m]], faces = sides(kit, -X, X, -d, 0), court = sides(kit, -X + a, X - a, -d + a, -a, true);
  kit.material = 'plaster'; for (const { f, half } of faces) f.panel(-half, half, foot, eaves, 0);
  kit.material = 'white'; for (const { f, half } of court) f.panel(-half, half, -0.1, eaves, 0);
  kit.material = 'tileOld'; ringRoof(kit, ring(-0.35), ring(a / 2), ring(a + 0.35), eaves - k * 0.35, h, eaves - k * 0.35, detail);
  kit.material = 'paving'; crate(kit, -X + a, X - a, 0.03, 0.03, -d + a, -a, 't');
  if (detail === 2) return;
  // blank to the street but for its door; the rooms look into the yard
  door(faces[0].f, X * 0.35, 0.52, 0, 2, detail, 'stoneOld');
  if (detail === 0) { kit.material = 'rough'; for (const { f, half } of faces) f.block(-half, half, foot, 0.55, 0, 0.04); }
  for (const { f, half } of court) { kit.material = 'dark'; for (const u of half > 2.6 ? [-half * 0.5, half * 0.5] : [0]) f.panel(u - 0.45, u + 0.45, 0.03, 1.95, 0.02); }
  slot(faces[2].f, 0, 1.8, 0.2, 0.5, detail);
};

export const EARLY: Record<string, Builder> = { romanBlock, castellum, taipaStore, courtHouse };
