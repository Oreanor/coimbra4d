import type { Builder } from '../build.ts';
import { facade, footOf, front, steps, v3, window, wing, type Box, type Detail, type Facade, type Ground, type Skin } from './modernParts.ts';

// Largo de D. Dinis and Calçada Martim de Freitas. The tile roof belongs
// to the raised part of the slab. The ledge around it is a flat terrace.
const limestone: Skin = { wall: 'marble', trim: 'concrete', roof: 'gravel' };

function entrance(f: Facade, land: Ground, detail: Detail) {
  const { kit } = f;
  const y = Math.max(.22, land(0, 1.5) + .16);
  kit.material = 'concrete';
  f.panel(-7, 7, y - 2, 11.85, .01);
  kit.material = 'glass';
  f.panel(-3.4, 3.4, y, 10.77, .54);
  kit.material = 'marble';
  for (const s of [-1, 1]) f.block(s * 5.2 - 1.8, s * 5.2 + 1.8, y - 1.8, 11.8, 0, 1.38);
  f.block(-3.4, 3.4, 10.77, 11.8, 0, 1.38);
  if (detail === 2) return;
  kit.material = 'iron';
  f.block(-7.12, 7.12, 11.78, 11.94, .36, 1.55);
  for (const s of [-1, 1]) f.panel(s * 6.96 - .07, s * 6.96 + .07, y, 11.8, 1.4);
  for (let i = -3; i <= 3; i++) f.block(i * 1.1 - .055, i * 1.1 + .055, y, 10.8, .55, .72);
  for (let i = 1; i < 5; i++) {
    const h = y + (10.77 - y) * i / 5;
    f.block(-3.4, 3.4, h - .06, h + .06, .55, .74);
  }
  kit.material = 'stone';
  steps(f, 0, 3.5, y, land, detail, { landing: 1.5 });
}

export const mathematics: Builder = (kit, it, land, detail) => {
  // Outlines of the roofs by the laser survey of 2024: dossiers/faculty-mathematics.md.
  const [w, depth] = it.size, box: Box = [-w / 2, -depth, w / 2, 0];
  const wide = [3.8, 8.15, 12.5, 16.85, 21.2].map(y => window(y, 2.45, 1.24, { frame: .1, bars: [3, 2] }));
  if (it.id === 'mathematics-low') {
    // alta-381, the blind end above the retaining wall and the two flanks. The site plan gaps1-226 stands the wing on three rows
    // of piers, with the last bay hung out beyond them. That bay ends a storey lower, in a terrace
    // under an open grid of beams: the laser of 2024 meets now the beams, now the floor.
    const [x0, , x1] = box, end = -18.1, back = -depth, soffit = 6.9;
    /** Four broad windows to a storey and a narrow one by the slab. The bays run the other way on the other flank. */
    const flank = (near: (i: number, n: number) => boolean) => wide.slice(1).flatMap(r => [{ ...r, only: (i: number, n: number) => !near(i, n) }, { ...r, w: 1.1, bars: [2, 2] as [number, number], only: near }]);
    wing(kit, { box: [x0, end, x1, 0], foot: soffit, eaves: 25.2, parapet: 1.05, rise: 0, roof: 'flat', skin: limestone, step: 3.8,
      cellar: false, hide: 'f', faces: { r: flank(i => i === 0), l: flank((i, n) => i === n - 1), b: [] }, far: 2 }, land, detail);
    wing(kit, { box: [x0, back, x1, end], foot: soffit, eaves: 20.9, parapet: 1.05, rise: 0, roof: 'flat', skin: limestone, step: 3.8,
      cellar: false, hide: 'f', faces: { r: wide.slice(1, 4), l: wide.slice(1, 4), b: [] }, far: 2 }, land, detail);
    kit.material = 'concrete';
    kit.quad(v3(x0, soffit, back), v3(x1, soffit, back), v3(x1, soffit, 0), v3(x0, soffit, 0), v3(0, -1, 0));
    const beam = (a: number, b: number, c: number, d: number) => kit.box((a + c) / 2, (b + d) / 2, 24.85, 25.2, (c - a) / 2, (d - b) / 2);
    kit.material = 'marble';
    beam(x0, back, x1, back + .5); beam(x0, back + .5, x0 + .4, end); beam(x1 - .4, back + .5, x1, end);
    const beams = [13, 7, 0][detail], pitch = (x1 - x0 - .8) / (beams + 1);
    for (let i = 1; i <= beams; i++) beam(x0 + .4 + i * pitch - .2, back + .5, x0 + .4 + i * pitch + .2, end);
    // The rooms between the piers are set back. How far is a guess.
    const core: Box = [x0 + 1.5, -19.2, x1 - 1.5, 0];
    wing(kit, { box: core, eaves: soffit, rise: 0, roof: 'none', skin: limestone, step: 3.8, cellar: false, hide: 'f',
      faces: { r: wide.slice(0, 1), l: wide.slice(0, 1), b: [] } }, land, detail);
    kit.material = 'marble';
    const low = footOf(land, box);
    for (const z of detail === 2 ? [-19.2] : [-4.4, -8.1, -11.9, -15.4, -19.2]) for (const x of [x0 + .6, x1 - .6]) kit.box(x, z, low, soffit, .6, .35);
    wing(kit, { box: [-6.7, -3.9, 6.5, .1], foot: 24.8, eaves: 29, parapet: .2, rise: 0, roof: 'flat', skin: limestone, cellar: false }, land, detail);
    return;
  }
  const low = footOf(land, box), top = 25.8;
  wing(kit, { box, eaves: top - .65, parapet: .65, rise: 0, roof: 'flat', skin: limestone,
    hide: 'flr', faces: { b: wide }, step: 3.5, cellar: false, far: 4,
    leave: (_, u) => Math.abs(u + .05) < 10.7 }, land, detail);
  wing(kit, { box: [-28.2, -17.95, 27.9, -7.65], foot: 25.15, eaves: 28.35, rise: .95, over: .17,
    skin: { ...limestone, roof: 'tile' }, cellar: false }, land, detail);
  wing(kit, { box: [-5.7, -21.5, 5.5, -16.2], foot: 25.2, eaves: 30.95, rise: 0, parapet: .35, roof: 'flat', skin: limestone, cellar: false }, land, detail);

  const f = facade(kit, 0, 0, 0, 1), middle = facade(kit, 0, .35, 0, 1);
  const slit = (y: number, height: number, w = .52) => window(y, height, w, { frame: 0, bars: [1, 3], deep: true });
  const ends = (i: number) => i < 12 || i >= 20;
  const band = { n: 32, cellar: false, inset: .28, far: 6 };
  const lower = [{ ...slit(.87, 1.06, .46), only: ends, minor: true }, { ...slit(4, 2.18), only: ends }];
  front(f, -28, 28, low, 7.5, lower, limestone, detail, { ...band, land });
  front(middle, -28, 28, 7.5, 21, [{ ...slit(8.65, 2.26), only: ends }, slit(13.13, 2.26), slit(17.6, 2.26)], limestone, detail, band);
  front(f, -28, 28, 21, top, [slit(22.2, 2.12)], limestone, detail, band);
  for (const s of [-1, 1]) {
    kit.material = 'marble';
    f.panel(Math.min(s * 28, s * w / 2), Math.max(s * 28, s * w / 2), low, top, 0);
    const g = facade(kit, s * w / 2, -depth / 2, s, 0);
    // A group of three, only on the Calçada end. Keep the margins plain.
    if (s > 0) g.panel(-depth / 2, depth / 2, low, top, 0);
    else {
      for (const side of [-1, 1]) g.panel(Math.min(side * depth / 2, side * 2.2), Math.max(side * depth / 2, side * 2.2), low, top, 0);
      front(g, -2.2, 2.2, low, top, [slit(.75, 4.85, .29), ...[8.65, 13.13, 17.6, 22.2].map(y => slit(y, 2.2, .29))],
        limestone, detail, { n: 3, cellar: false, land, far: 1 });
    }
    kit.material = 'stoneDark';
    f.block(s * 28 - .08, s * 28 + .08, 7.5, 21, 0, .44);
  }
  kit.material = 'stoneDark';
  for (const y of [7.49, 20.94]) f.block(-28.1, 28.1, y, y + .13, 0, .5);
  entrance(f, land, detail);
};
