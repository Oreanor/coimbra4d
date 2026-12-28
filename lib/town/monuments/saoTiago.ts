import { plankDoor, roundLight, tiagoOrders } from './pracaPortals.ts';
import type { Builder } from '../build.ts';
import { apse, corbels, flat, hole, hood, leanTo, orders, pierced, rose, string, tiled, under, type Box, type Hole } from './medievalParts.ts';
import { boxFaces, edge, facade, turned, v3, type Detail, type Facade, type MeshKit } from './medievalKit.ts';
import { balcony, finial, front, portal, shaped, wing, window, type Ground, type Row, type Skin } from './modernParts.ts';

/**
 * São Tiago on the Praça do Comércio, and the Misericórdia that stood on top of it from 1549 to 1908.
 *
 * Plan: the survey with a scale bar in the Enciclopédia do Românico, "Coimbra (São Bartolomeu). Igreja de Santiago", p. 777, laid on today's
 * outline (they agree to half a metre). Heights: the measured drawings of about 1935 (SIPA DES.00010580, 10583, 10586). The front with the
 * houses over it: photographs of about 1880 and 1905 (SIPA FOTO.00096277). The Misericórdia: Elsden's plan of 1772, 100 palms to 22 m.
 * Metres from the middle of the west door: `u` to the right (south) as one stands before it, `v` back into the church, `y` over its sill.
 */
const DOOR = [-312.9, -40.8] as const, TURN = 253.3, SILL = 23;
/** its walls: north, south, the east one */ const N = -7.5, S = 7.7, E = 22.7;
/** how far the middle of a volume's front lies from the door: [to the right, back] */
const OFF = { church: [-1.98, 0], alms: [2.9, -1.85] } as const;
/** at, turn, size, floor for data/monuments.json */
export const TIAGO = {
  'sao-tiago': { ...placed(OFF.church), size: [19.8, 26.5, 14.6] },
  misericordia: { ...placed(OFF.alms), size: [21.2, 24.8, 18.5] },
};
function placed([u, v]: readonly [number, number]) {
  const a = TURN * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), r = (n: number) => Math.round(n * 10) / 10;
  return { at: [r(DOOR[0] + oz * u - ox * v), r(DOOR[1] - ox * u - oz * v)], turn: TURN, floor: SILL };
}

const STONE = 'stoneOld', arch = (u: number, half: number, y0: number, spring: number): Hole => ({ u, half, y0, spring, rise: half });
/** Steps straight or on three sides down from the west door: `left`, `right`: how far a step runs out sideways for one forward. */
function westSteps(f: Facade, half: number, ground: Ground, detail: Detail, run: number, landing: number, left: number, right: number, stop: number) {
  const low = ground(f.at(0, 0, 6).x, f.at(0, 0, 6).z), n = detail === 0 ? Math.max(2, Math.round(-low / 0.17)) : 4, go = run * -low / 0.17 / n;
  f.kit.material = STONE;
  for (let i = 0; i < n; i++) f.block(-half - i * go * left, Math.min(stop, half + i * go * right), low - 0.8, low * i / n, 0, landing + i * go);
}

/** saoTiago: nothing in `look`; what stands of it goes by the year. */
export const saoTiago: Builder = (kit, _it, ground, detail, year) => {
  const early = year === 1395, bart = early && _it.kind === 'saoBartolomeuOld';
  const X = -OFF.church[0], bare = year < 1546 || year >= 1909, cut = year >= 1861, W = facade(kit, X, 0, 0, 1), foot = under(ground, [X + N, -E, X + S, 0]), low = Math.min(foot, -3.4);
  // ---- the west front: a doorway between two tall recesses, all in one thick wall ----
  const top = bare ? 8.7 : 7.4, door: Hole = arch(0, 2.75, 0, 3.1), deep = 0.75, niches = [-4.7, 4.55].map((u) => arch(u, 0.95, Math.max(low + 0.4, -2.4), 6.35));
  kit.material = STONE;
  if (detail === 2) W.panel(-7.9, 7.9, low, top, 0);
  else {
    const head = detail === 0 ? 10 : 5, base = niches[0].y0;
    W.panel(-7.9, 7.9, low, base, 0);
    W.wall(-7.9, 7.9, base, top, [niches[0], door, niches[1]], head, { depth: deep, reveal: STONE, jambs: true });
    // (the door steps back by itself, farther than the recesses: what the wall has given it there lies behind its rings)
    for (const q of niches) {
      const back = facade(kit, X + q.u, -deep, 0, 1), light = arch(0, 0.45, 4.1, 6.65 - 0.35); kit.material = STONE;
      if (detail === 0) { back.wall(-q.half, q.half, q.y0, q.spring + q.rise, [light], 6, { depth: 0.35, reveal: 'stoneDark', back: 'glass' }); hood(back, light, 0.2, 0.1, detail, 'stone', true); } else { back.panel(-q.half, q.half, q.y0, q.spring + q.rise, 0); kit.material = 'glass'; back.fill(light, 0.03, 3); }
      if (early && !bart && !detail) {
        // Paired colonnettes to the recessed side lights (Botelho & Lencart 785).
        kit.material = 'stone';
        for (const s of [-1,1]) {
          const p = back.at(s*.555,0,.115);
          turned(kit,p.x,p.z,[[.12,4.1],[.12,4.21],[.076,4.27],[.076,6.1],[.13,6.25],[.13,6.3]],8);
        }
        back.block(-.76,.76,4.01,4.12,-.05,.26);
      }
      hood(W, q, 0.18, 0.08, detail);
    }
    // the foot of the wall: a splayed plinth with its moulding
    kit.material = STONE; for (const [a, b] of [[-7.9, -5.65], [-3.75, -2.9], [2.9, 3.6], [5.5, 7.9]]) { W.block(a - 0.12, b + 0.12, low, -1.2, -0.1, 0.16); W.block(a - 0.06, b + 0.06, -1.2, -0.35, -0.1, 0.08); }
  }
  // Alarcão compares the plans, not the carved details of the two churches.
  const rings = bart ? 3 : 4, inset = bart ? .53 : .42;
  orders(W, door, rings, .42, inset, detail, { ring: 'stone', shaft: early && !bart ? null : 'stone', back: 'door' });
  if (early && !detail) {
    if (!bart) tiagoOrders(W,door,true);
    plankDoor(W,door.half-rings*inset,door.spring,-.42*(rings+1)+.022);
  }
  hood(W, door, 0.32, 0.12, detail, 'stone');
  if (detail === 0) string(W, -3.75, -2.75, 2.95, detail, { h: 0.2, d: 0.14, m: 'stone' }), string(W, 2.75, 3.6, 2.95, detail, { h: 0.2, d: 0.14, m: 'stone' });
  // ---- the side walls ----
  const eaves = bare ? 7.5 : 7.2, slit = (u: number): Hole => hole(u, 0.34, 4.6, 5.8), north = facade(kit, X + N, -E / 2, -1, 0), south = facade(kit, X + S, -E / 2, 1, 0), H = E / 2;
  // (seen from the north the front is on the right, from the south on the left)
  const onN = (v: number) => H - v, onS = (v: number) => v - H, side: Hole = arch(0, 2.05, 0, 3.3);
  kit.material = STONE; pierced(north, -H, H, foot, eaves, [[slit(onN(17)), slit(onN(4.6))]], detail, { back: 'glass' });
  // The earlier sacristy and the probable side entrance in the first
  // bay from the east, Alarcão figs. 3–4 and p. 222.
  const sideCentre = bart ? 13.45 : 14.95, bodyHalf = bart ? 2.45 : 2.95;
  // (the wall is open behind the south door, whose rings step back through it)
  kit.material = STONE; pierced(south, -H, onS(sideCentre - bodyHalf), foot, eaves, [[slit(onS(5)), slit(onS(10.3))]], detail, { back: 'glass' });
  kit.material = STONE; south.panel(onS(sideCentre + bodyHalf), H, foot, eaves, 0); if (detail === 2) south.panel(onS(sideCentre - bodyHalf), onS(sideCentre + bodyHalf), foot, eaves, 0); else south.wall(onS(sideCentre - bodyHalf), onS(sideCentre + bodyHalf), foot, eaves, [{ ...side, u: onS(sideCentre) }], detail === 0 ? 10 : 5, {});
  if (bare) for (const f of [north, south]) corbels(f, -H + 1, H, eaves - 0.26, detail, { step: 0.95 });
  if (detail < 2) {
    kit.material = STONE;
    for (const [f, a, b, d] of [[south, onS(0), onS(2.4), 0.2], [south, onS(6.75), onS(7.7), 0.55], [north, onN(2.5), onN(0), 0.4], [north, onN(17.9), onN(17.1), 0.35]] as const) f.block(Math.min(a, b), Math.max(a, b), foot, eaves - 0.5, 0, d);
    // the south door in a shallow body of its own
    const body = facade(kit, X + S + 0.35, -sideCentre, 1, 0); kit.material = STONE;
    body.wall(-bodyHalf, bodyHalf, foot, 6.15, [side], detail === 0 ? 10 : 5, {}); for (const k of [-1, 1]) kit.quad(body.at(k * bodyHalf, foot, 0), body.at(k * bodyHalf, foot, -0.35), body.at(k * bodyHalf, 6.15, -0.35), body.at(k * bodyHalf, 6.15, 0), v3(0, 0, -k));
    flat(kit, [X + S, -sideCentre - bodyHalf, X + S + 0.35, -sideCentre + bodyHalf], 6.15); corbels(body, -bodyHalf, bodyHalf, 5.9, detail, { step: 0.75 });
    orders(body, side, 3, 0.36, 0.4, detail, { ring: 'stone', shaft: early && !bart ? null : 'stone' });
    if (early) {
      if (!detail) {
        if (!bart) tiagoOrders(body,side,false);
        plankDoor(body,.85,side.spring,-1.42);
      }
      // A local stair at the sill, before the modern full-width stairs.
      const down = Math.max(0,-ground(X + S + 1.65,-sideCentre)), n = Math.ceil(down/.18);
      kit.material = 'stone';
      for (let i=0;i<n;i++) body.block(-1.28,1.28,-down-.65,-down*i/n,0,.65+i*.28);
    }
    hood(body, side, 0.28, 0.1, detail, 'stone');
  }
  // ---- the chapel on the north, of the 15th century ----
  if (year >= 1450) {
    const c: Box = [X - 11.85, -13.4, X + N, -7.3], cf = under(ground, c);
    for (const [i, { f, half }] of boxFaces(kit, ...c).entries()) if (i !== 1) { kit.material = STONE; pierced(f, -half, half, cf, 6, i === 3 ? [] : [[hole(0, 0.34, 3, 4.4, 0.3)]], detail, { back: 'glass' }); }
    leanTo(kit, c, 'l', 6, eaves + 0.1, detail, { wall: STONE, tile: 'tileOld', over: 0.4 });
  }
  // ---- the roof, a gable of ashlar before and behind it ----
  if (bare) {
    tiled(kit, [X + N, -E + 0.5, X + S, -1.1], 7.7, 11.7, 'z', detail, { ends: ['gable', 'gable'], wall: STONE, tile: 'tileOld', over: 0.42 });
    kit.material = STONE; shaped(W, 0, [[8.05, 8.7], [0, 12.75]], -1.15, 0, true);
    if (detail < 2) { kit.material = 'stone'; for (const s of [-1, 1]) { const p = (a: number, y: number, d: number) => W.at(s * a, y, d); kit.quad(p(8.25, 8.66, 0.12), p(0, 12.82, 0.12), p(0, 12.82, -1.25), p(8.25, 8.66, -1.25), v3(s, 2, 0)); kit.quad(p(8.25, 8.46, 0.12), p(0, 12.6, 0.12), p(0, 12.82, 0.12), p(8.25, 8.66, 0.12), v3(0, 0, 1)); } }
    // (a gable end a little under the coping closes the front's flanks over the lower side walls)
    kit.material = STONE; for (const s of [-1, 1]) { const f = facade(kit, X + s * 7.9, -0.58, s, 0); f.panel(-0.58, 0.58, eaves - 0.5, 8.7, 0); }
    // (and its back over the lower roof)
    kit.material = STONE; facade(kit, X, -1.15, 0, -1).panel(-7.9, 7.9, eaves - 0.6, 8.7, 0);
    if (early && detail < 2) roundLight(W,8.6,bart ? .92 : 1.36);
    else rose(W, 0, 8.6, 1.52, detail, 'glass');
    if (detail === 0 && !bart) wheelCross(kit, X, -0.5, 12.8);
    const back = facade(kit, X, -E, 0, -1); kit.material = STONE; back.panel(-S, -N, foot, 8.4, 0); shaped(back, -0.1, [[7.7, 8.4], [0, 12.4]], -0.6, 0, true);
    if (detail === 0) { kit.material = 'stone'; finial(kit, X, -E + 0.3, 12.4, 0.9, detail); }
  } else { kit.material = STONE; facade(kit, X, -E, 0, -1).panel(-S, -N, foot, eaves, 0); kit.material = 'tileOld'; flat(kit, [X + N, -E, X + S, 0], eaves); }
  // ---- the east end: three apses, cut off aslant in 1861 for the new street ----
  const buried = !bare; kit.material = STONE;
  const small = (u: number) => { kit.material = STONE; apse(kit, X + u, -E, 1.95, Math.min(foot, ground(X + u, -E - 2) - 1), buried ? 6 : 6.4, detail, { straight: 1.7, peak: buried ? 6.6 : 7.6, sides: 5, rows: [{ y0: 3.4, top: 5, w: 0.4 }], roof: 'tileOld', corbel: bare }); };
  small(-5.4);
  if (!cut) { small(5.3); kit.material = STONE; apse(kit, X, -E, 3.3, Math.min(foot, ground(X, -E - 4) - 1), buried ? 6.6 : 9.2, detail, { straight: 2.6, peak: buried ? 7 : 11, sides: 7, rows: [{ y0: 4.4, top: 6.6, w: 0.5 }], shafts: bare, roof: 'tileOld', corbel: bare }); }
  else {
    // the street's line, from the north apse to the south corner
    const line = (u: number) => 26.55 - (u + 3.5) * 3.35 / 11.4, P = (u: number): [number, number] => [X + u, -line(u)], a = P(-3.4), b = P(3.5), c = P(7.7), f0 = Math.min(foot, ground(a[0], a[1] - 1) - 1);
    const main = edge(kit, a, b, [X, -E]), aisle = edge(kit, b, c, [X + 5, -E]), h = 9.1, ridge = 11.4, tile = 'tileOld';
    kit.material = 'plaster'; main.f.panel(-main.half, main.half, f0, h, 0); shaped(main.f, 0, [[main.half, h], [0, ridge]], -0.5, 0, true); aisle.f.panel(-aisle.half, aisle.half, f0, 7.2, 0);
    kit.material = STONE;
    for (const [u, p] of [[-3.4, a], [3.5, b], [7.7, c]] as const) kit.quad(v3(X + u, f0, p[1]), v3(X + u, f0, -E), v3(X + u, u === 7.7 ? 7.2 : h, -E), v3(X + u, u === 7.7 ? 7.2 : h, p[1]), v3(u < 0 ? -1 : 1, 0, 0));
    // the arches of the lost vaults show in the plaster
    const m = (f: Facade, half: number, spring: number) => { kit.material = STONE; if (detail < 2) f.surround({ u: 0, half, y0: 2.9, spring, rise: half }, 0.32, 0.04, detail === 0 ? 12 : 6, true); }; m(main.f, 2.85, 7.1); m(aisle.f, Math.min(1.7, aisle.half - 0.5), 5.1);
    kit.material = tile; const mid = P(0.05); kit.quad(v3(a[0], h, a[1]), v3(mid[0], ridge - 0.25, mid[1]), v3(mid[0], ridge - 0.25, -E), v3(a[0], h, -E), v3(-1, 2, 0)); kit.quad(v3(b[0], h, b[1]), v3(mid[0], ridge - 0.25, mid[1]), v3(mid[0], ridge - 0.25, -E), v3(b[0], h, -E), v3(1, 2, 0));
    kit.quad(v3(b[0], 7.9, b[1]), v3(c[0] + 0.3, 7.15, c[1]), v3(c[0] + 0.3, 7.15, -E), v3(b[0], 7.9, -E), v3(0.4, 1, 0));
  }
  // ---- the steps ----
  if (early) {
    // Alarcão fig. 4 superposes Santiago's stair on the excavated plan.
    // The width at Bartolomeu is inferred. Fit both to the local slope.
    const run = bart ? .29 : .31, landing = bart ? .76 : 1;
    const rise = (z: number) => -ground(X,z);
    let n=2;
    while (n<36 && .175*n < rise(landing+n*run)) n++;
    const h = Math.max(.05,rise(landing+n*run)/n);
    const count = detail === 0 ? n : Math.min(n,6);
    for (let j=0; j<count; j++) {
      const i = Math.floor(j*n/count), to = Math.floor((j+1)*n/count);
      const half = bart ? 1.72 + Math.min(i,5)*.17 : 2.75 + Math.min(i,10)*.22;
      const end = landing + (to-1)*run, topY = -h*i;
      kit.material=STONE;
      W.block(-half,half, -n*h-1,topY,0,end);
      if (!detail) {
        kit.material='stone';
        W.block(-half-.02,half+.02,topY-.047,topY+.004,end-.12,end+.025);
      }
    }
  } else if (year >= 1909) westSteps(W, 2.92, ground, detail, 0.26, 1.1, 0, 0, 99);
  else westSteps(W, 3.3, ground, detail, 0.34, 1.2, 0.9, 0.9, year >= 1549 ? 5.4 : 99);
};
/** The cross in a ring on the gable's top. */
function wheelCross(kit: MeshKit, x: number, z: number, y: number) {
  const f = facade(kit, x, z, 0, 1), n = 12, r = 0.62, c = y + 0.35 + r, ring = (R: number, k: number) => [Math.cos(k / n * Math.PI * 2) * R, c + Math.sin(k / n * Math.PI * 2) * R] as const;
  kit.material = 'stone'; f.block(-0.16, 0.16, y - 0.1, c - r + 0.1, -0.12, 0.12);
  for (const d of [0.1, -0.1]) for (let k = 0; k < n; k++) kit.quad(f.at(...ring(r * 0.78, k), d), f.at(...ring(r * 0.78, k + 1), d), f.at(...ring(r, k + 1), d), f.at(...ring(r, k), d), v3(0, 0, d));
  for (let k = 0; k < n; k++) { const [a, b] = [ring(r, k), ring(r, k + 1)]; kit.quad(f.at(...a, 0.1), f.at(...b, 0.1), f.at(...b, -0.1), f.at(...a, -0.1), v3(a[0] + b[0], a[1] + b[1] - 2 * c, 0)); }
  f.block(-0.09, 0.09, c - r * 0.8, c + r * 0.8, -0.09, 0.09); f.block(-r * 0.8, r * 0.8, c - 0.09, c + 0.09, -0.09, 0.09);
}

const LIME: Skin = { wall: 'white', trim: STONE, roof: 'tileOld' }, GREY: Skin = { wall: 'plaster', trim: STONE, roof: 'tileOld' };
/**
 * misericordia: two storeys of rooms over the northern half of São Tiago's nave, the almshouse's own church over the southern aisle and beyond it,
 * its head hanging out over the square on brackets; until 1858 a forecourt and a stair house on the Rua do Coruche behind. The bell turret, the
 * balcony and the windows on the square by the photographs; the other sides by the plan of 1772 only, their heights are guesses.
 */
export const misericordia: Builder = (kit, _it, ground, detail, year) => {
  const X = -OFF.alms[0], Z = OFF.alms[1], z = (v: number) => -(v - Z), box = (u0: number, v0: number, u1: number, v1: number): Box => [X + u0, z(v1), X + u1, z(v0)];
  const rooms = box(-7.7, 0.02, 5.6, 22.9), hall = box(5.6, -1.85, 13.5, 22.4), // (sashes came in the 18th century, as in the houses: before it the rooms had shutters of boards, and the church small leaded panes; both are guesses)
    early = year <= 1740, pane = early ? 'timber' : 'glass', sash = (y: number, h: number, w = 0.55): Row => window(y, h, w, early ? { frame: 0.14, back: 'timber' } : { frame: 0.14, bars: [2, 3] });
  // ---- the rooms over the nave ----
  const W = facade(kit, X, z(0.02), 0, 1);
  wing(kit, { box: rooms, eaves: 15.3, rise: 2.4, skin: GREY, roof: 'hip', foot: 7.15, hide: 'fr', rows: [sash(12, 1.5), sash(8, 1.6)].reverse(), step: 4.2, over: 0.4 }, ground, detail);
  kit.material = 'plaster';
  const niche: Hole = arch(0, 1.05, 6.35, 8.9), upper = [[-3, 0.5], [-0.9, 0.5], [0.9, 0.55]].map(([u, w]) => ({ u, half: w, y0: u === 0.9 ? 11.45 : 11.9, spring: 13.3, rise: 0 })), strip = [{ u: 3.6, half: 0.4, y0: 12.6, spring: 13.6, rise: 0 }];
  if (detail === 2) W.panel(-7.7, 5.6, 7.15, 15.3, 0);
  else {
    kit.material = STONE; W.wall(-7.7, 5.6, 7.15, 10.8, [{ ...niche, y0: 7.15 }], detail === 0 ? 10 : 5, { depth: 0.5, reveal: STONE });
    kit.material = 'plaster'; W.wall(-7.7, 5.6, 10.8, 15.3, [...upper, ...strip], 3, { depth: 0.22, reveal: STONE, back: pane });
    kit.material = STONE; for (const q of [...upper, ...strip]) W.surround(q, 0.14, 0.05, 2); W.block(-7.7, 5.6, 14.95, 15.3, 0, 0.22); W.block(-7.8, -3.7, 6.9, 7.2, 0, 0.2);
    const inner = facade(kit, X, z(0.52), 0, 1); kit.material = 'plaster'; inner.panel(-1.05, 1.05, 6.35, 9.95, 0); kit.material = pane; inner.fill({ u: 0, half: 0.55, y0: 6.4, spring: 8.7, rise: 0 }, 0.04, 2);
    if (detail === 0) { kit.material = STONE; for (const u of [-1.6, -0.55, 0.55, 1.6]) W.block(u - 0.14, u + 0.14, 5.85, 6.2, 0, 0.7); balcony(W, 0, 2.1, 6.36, STONE, 0.9); balcony(W, 0.9, 0.8, 11.45, STONE, 0.45); }
    hood(W, niche, 0.25, 0.1, detail);
  }
  // the bell turret on the north corner, with little pinnacles
  const t = box(-7.7, 0, -3.6, 3.6), tw: Row[] = [window(1.0, 1.1, 0.42, { back: 'dark', frame: 0.12 })];
  for (const { f, half } of boxFaces(kit, ...t)) front(f, -half, half, 15.1, 17.2, tw.map((r) => ({ ...r, y: r.y + 15, t: r.t + 14.9 })), GREY, detail, { n: 1 });
  kit.material = STONE; if (detail < 2) for (const { f, half } of boxFaces(kit, ...t)) f.block(-half, half, 17, 17.25, 0, 0.2);
  tiled(kit, t, 17.2, 18.3, 'z', detail, { ends: ['hip', 'hip'], tile: 'tileOld', over: 0.2 });
  if (detail === 0) for (const [x, zz] of [[t[0], t[3]], [t[2], t[3]], [t[0], t[1]]]) { kit.material = STONE; finial(kit, x, zz, 17.2, 1.1, detail); }
  // ---- the church of the almshouse: its head on brackets over the square, a shop under it ----
  const floor = 5.2, over = 7, foot = under(ground, hall), shop = box(5.9, -1.2, 13.2, 22.4), street = Math.max(-3.2, ground(X + 9.5, z(-3))), F = facade(kit, X + 9.55, z(-1.85), 0, 1), G = facade(kit, X + 9.55, z(-1.2), 0, 1);
  const lights: Row[] = [window(floor + 3.6, 2, 0.6, { frame: 0.16, bars: early ? [4, 7] : [2, 3] })];
  wing(kit, { box: hall, eaves: 17, rise: 2.6, skin: LIME, roof: 'hip', foot: over, hide: 'f', faces: { r: lights.map((r) => ({ ...r, y: 10.4, t: 12.6 })), b: [window(9.8, 2, 0.6, { frame: 0.16, bars: early ? [4, 7] : [2, 3] })], l: [] }, step: 5, over: 0.45 }, ground, detail);
  const white = [{ u: -2.2, half: 0.6, y0: 10, spring: 11.7, rise: 0 }, { u: 2, half: 0.6, y0: 10.7, spring: 12.4, rise: 0 }], high = [{ u: 2, half: 0.6, y0: 14.1, spring: 15.8, rise: 0 }];
  kit.material = 'white'; if (detail === 2) F.panel(-3.95, 3.95, over, 17, 0); else { F.wall(-3.95, 3.95, over, 13.2, white, 2, { depth: 0.2, reveal: STONE, back: 'glass' }); F.wall(-3.95, 3.95, 13.2, 17, high, 2, { depth: 0.2, reveal: STONE, back: 'glass' }); kit.material = STONE; for (const q of [...white, ...high]) F.surround(q, 0.14, 0.04, 2); F.block(-3.95, 3.95, 16.7, 17, 0, 0.2); }
  if (detail === 0) { corbels(G, -3.6, 3.6, over - 0.05, detail, { step: 0.9, d: 0.75, h: 0.55, shelf: 0.05 }); kit.material = 'timber'; }
  flat(kit, [hall[0], shop[3], hall[2], hall[3]], over, v3(0, -1, 0));
  for (const [i, { f, half }] of boxFaces(kit, ...shop).entries()) {
    if (i === 3) continue;
    kit.material = i ? STONE : 'white'; const doors = i ? [] : [{ u: 0.4, half: 0.75, y0: street + 0.15, spring: street + 2.5, rise: 0 }], win = i ? [] : [{ u: 0.4, half: 0.7, y0: street + 5.6, spring: street + 7, rise: 0 }];
    if (i || detail === 2) f.panel(-half, half, foot, over, 0);
    else { f.panel(-half, half, foot, street, 0); f.wall(-half, half, street, street + 3.6, doors, 2, { depth: 0.25, reveal: STONE, back: 'door' }); f.wall(-half, half, street + 3.6, over, win, 2, { depth: 0.2, reveal: STONE, back: 'glass' }); kit.material = STONE; for (const q of [...doors, ...win]) f.surround(q, 0.15, 0.05, 2); }
  }
  // ---- on the Rua do Coruche: door, forecourt and stair house, taken down for the wider street in 1858 ----
  const B = facade(kit, X + 9.55, z(22.4), 0, -1), way = { half: 0.95, top: floor + 2.7, y0: floor, beam: floor + 3.7, columns: 1 as const, gable: 'round' as const };
  if (year >= 1768 && detail < 2) portal(B, way, 'stone', detail); else portal(B, { ...way, gable: 'peak' }, STONE, detail);
  if (year < 1858) {
    const yard = box(6.4, 22.4, 13.5, 28.2), house = box(-2.8, 22.9, 6.4, 29.6), yf = under(ground, yard);
    kit.material = STONE; for (const { f, half } of boxFaces(kit, ...yard)) { kit.material = STONE; f.panel(-half, half, yf, floor, 0); } kit.material = 'foot'; flat(kit, yard, floor);
    if (detail < 2) { kit.material = STONE; for (const f of [facade(kit, (yard[0] + yard[2]) / 2, yard[1], 0, -1)]) { f.block(-3.5, 3.5, floor, floor + 0.9, -0.3, 0); } const s = facade(kit, yard[2], (yard[1] + yard[3]) / 2, 1, 0), down = Math.min(...[1, 2.5].map((d) => ground(yard[2] + d, (yard[1] + yard[3]) / 2))), n = Math.max(1, Math.round((floor - down) / 0.17)); for (let i = 0; i < n; i++) s.block(-1.4, 1.4, down - 0.6, floor - (i + 1) * (floor - down) / (n + 1), 0, (i + 1) * 0.3); }
    wing(kit, { box: house, eaves: 8.6, rise: 1.5, skin: LIME, roof: 'hip', rows: [sash(5.6, 1.4, 0.5)], step: 4, over: 0.4 }, ground, detail);
  } else if (detail < 2) { const down = ground(X + 9.55, z(22.4) - 3), n = Math.max(1, Math.round((floor - down) / 0.17)); kit.material = STONE; for (let i = 0; i < n; i++) B.block(-1.6 - (n - i > 4 ? 0 : 0.1), 1.6, down - 0.6, floor - i * (floor - down) / n, 0, 1.2 + i * 0.28); }
};
export const TIAGO_KINDS: Record<string, Builder> = { saoTiago, misericordia };
