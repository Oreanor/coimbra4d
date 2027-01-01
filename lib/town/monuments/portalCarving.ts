import type { Builder } from '../build.ts';
import { facade, ledge, shaped, v3, type Facade } from './modernParts.ts';
import { carving, curl, flower, leaf, loft, oval, sweep, type Sculpt } from './carvingTools.ts';
import { bronze } from './bronze.ts';
import { portalCast } from './portalCast.ts';
import { atticBend, bent, columnBend, crestBend, entablatureBend, face, friezeBend, nicheBend, type Bend } from './portaFerreaFrame.ts';
import { pedroBase, pedroGrow, pedroStep, pedroUp, portalStatues } from './portalSites.ts';

/** Five-lobed fronds spreading from the central vein. */
function acanthus(c: Sculpt, x: number, y: number, z: number, w: number, h: number, side = 1) {
  for (const i of [-2, -1, 0, 1, 2]) {
    const k = 1 - .19 * Math.abs(i), u = i * w * .5;
    leaf(c, [[x, y, z, .045 * w], [x + u * .37, y + side * h * k * .45, z, w * .16],
      [x + u * .81, y + side * h * k * .81, z + .08 * w, w * .221],
      [x + u, y + side * h * k, z + .16 * w, .021 * w]], .204 * w);
  }
}

/** Oval centre with opposed C-scrolls, florets and a raised rim. */
function cartouche(c: Sculpt, x: number, y: number, z: number, w: number, h: number) {
  oval(c, x, y, z, w * .616, h * .616, h * .098);
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const a = t > 0 ? Math.PI : 0;
    curl(c, x + s * w * .626, y + t * h * .708, z, h * .277, s, a, 9);
    leaf(c, [[x + s * w * .063, y + t * h * .798, z, .03 * h],
      [x + s * w * .367, y + t * h * .713, z, .097 * h],
      [x + s * w * .771, y + t * h * .51, z, .048 * h]], h * .095);
  }
}

/** The central winged heads are reliefs, shallower than the statues. */
function cherub(c: Sculpt, x: number, y: number, z: number, r: number) {
  loft(c, [[y - .78 * r, x, z + .24 * r, .24 * r, .34 * r],
    [y - .592 * r, x, z + .137 * r, .482 * r, .576 * r], [y - .24 * r, x, z, .652 * r, .801 * r],
    [y + .064 * r, x, z, .676 * r, .702 * r], [y + .279 * r, x, z, .646 * r, .813 * r],
    [y + .539 * r, x, z, .604 * r, .668 * r], [y + .84 * r, x, z, .33 * r, .3 * r]], 12);
  for (let i = -2; i <= 2; i++) {
    const h = y + r * (.77 - .059 * i * i);
    curl(c, x + .284 * r * i, h, z + r * (.549 - i * i * .039), .252 * r, i > 0 ? 1 : -1, .61, 8);
  }
  leaf(c, [[x - .221 * r, y - .324 * r, z + .698 * r, .023 * r],
    [x, y - .379 * r, z + .751 * r, .071 * r], [x + .221 * r, y - .324 * r, z + .698 * r, .023 * r]], .099 * r);
  leaf(c, [[x, y + r * .27, z + .762 * r, .078 * r], [x, y - .139 * r, z + .793 * r, .132 * r],
    [x, y - .222 * r, z + .66 * r, .115 * r]], .192 * r);
  for (const s of [-1, 1]) {
    leaf(c, [[x + s * .06 * r, y + .11 * r, z + .71 * r, .064 * r],
      [x + s * .26 * r, y + .165 * r, z + .651 * r, .091 * r],
      [x + s * .42 * r, y + .072 * r, z + .521 * r, .042 * r]], .108 * r);
    leaf(c, [[x + s * .08 * r, y + .002 * r, z + .727 * r, .014 * r],
      [x + s * .24 * r, y - .046 * r, z + .683 * r, .046 * r],
      [x + s * .42 * r, y + .038 * r, z + .514 * r, .016 * r]], .075 * r);
    curl(c, x + s * .598 * r, y + .295 * r, z + .38 * r, .244 * r, s, .2, 9);
    leaf(c, [[x + s * .534 * r, y + .291 * r, z + .2 * r, .041 * r],
      [x + s * 1.048 * r, y + .498 * r, z + .09 * r, .173 * r],
      [x + s * 1.676 * r, y + .673 * r, z, .202 * r],
      [x + s * 2.197 * r, y + .678 * r, z, .041 * r]], .22 * r);
    for (let i = 0; i < 4; i++) leaf(c, [
      [x + .42 * s * r, y - .65 * r, z, .078 * r],
      [x + (1.061 + i * .074) * s * r, y - (.61 - i * .22) * r, z, .207 * r],
      [x + (1.42 + i * .227) * s * r, y - (.37 - i * .375) * r, z, .05 * r],
    ], .301 * r);
  }
}

/** Interrupted waves of leaf carving following the frieze, including
 * the short returns above the two columns at either side. */
function vine(c: Sculpt, x: number, y: number, d: number, w: number, side: number) {
  curl(c, x + side * w * .521, y, d, w * .264, side, .129, 22);
  for (const k of [0, 1]) leaf(c, Array.from({length: 13}, (_, i) => {
    const t = i / 12, v = Math.sin(t * Math.PI);
    return [x + side * t * w, y + .093 - .265 * v + k * .058 * v, d + k * .009,
      (.015 + .021 * v) * (k ? .489 : 1)];
  }), k ? .023 : .044);
  curl(c, x + side * w * .297, y + .102, d + .012, .094, -side, .27, 11);
  curl(c, x + side * w * .803, y - .092, d + .011, .084, side, .739, 11);
  acanthus(c, x + side * w * .198, y - .107, d, .147, .292);
  for (const k of [1, -1]) {
    const u = x + w * .712 * side;
    leaf(c, [[u + side * .12, y - .09 * k, d, .01], [u, y + .091 * k, d + .005, .044],
      [u - .073 * side, y + .141 * k, d + .006, .021], [u - .128 * side, y + .117 * k, d, .006]], .039);
  }
  flower(c, x + side * w * .523, y, d + .006, w * .082, 6);
}

/** Shell fluting converges toward the crown of the recess. */
function shell(c: Sculpt, x: number, y: number, z: number, r: number) {
  for (let i = 1; i < 14; i++) {
    const t = Math.PI * (i - 7) / 14, u = r * Math.sin(t);
    leaf(c, [[x + .181 * u, y + r * .927, z + .033, .018],
      [x + .847 * u, y + r * (.754 - .328 * Math.cos(t)), z, .039],
      [x + u, y + .028, z + .015, .052]], .049);
  }
  leaf(c, [[x - r, y + .03, z, .024], [x, y + .013, z + .02, .032], [x + r, y + .03, z, .024]], .049);
}

/** Oval moulded foot under a standing figure: two tori with a hollow between them. */
function plinth(c: Sculpt, x: number, z: number, y0: number, y1: number, w: number, d: number) {
  const h = y1 - y0;
  loft(c, ([[0, -.01], [.22, .005], [.42, -.012], [.55, -.034], [.8, 0], [1, -.022]] as const).map(([k, e]) => [y0 + k * h, x, z, w + e, d + e]), 14);
}

/** The kings stand on an oval drum of acanthus with a round moulding, the one towards the court is twice as high. */
function drum(f: Facade, c: Sculpt, y0: number, y1: number) {
  const w = .355, d = .245, z = .84, top = y1 - .14, high = top - y0;
  loft(c, [[y0, 0, z, w, d], [top - .006, 0, z, w - .004, d - .004], [top + .018, 0, z, w + .036, d + .036],
    [top + .042, 0, z, w + .004, d + .004], [y1, 0, z, w, d]], 18);
  const round: Sculpt = { ...c, point: (v, y, k) => f.at(Math.sin(v / .3) * (w + k), y, z + Math.cos(v / .3) * (d + k)) };
  // Upright leaves with a rib, their tips bend outwards. The second row shows between those of the first.
  const frond = (v: number, foot: number, h: number) => leaf(round, [[v, foot, .006, .05], [v, foot + h * .45, .014, .058],
    [v, foot + h * .82, .026, .043], [v, foot + h, .046, .012]], .02);
  const two = high > .2;
  if (two) for (let i = -4; i < 4; i++) frond((i + .5) * .125, y0 + high * .4, high * .56);
  for (let i = -4; i <= 4; i++) frond(i * .125, y0 + .004, high * (two ? .55 : .9));
}

function gate(f: Facade, street: boolean) {
  const { half, drawn } = face(street);
  /** One part of the carving, in the frame it was drawn in. */
  const part = (bend: Bend, draw: (g: Facade, c: Sculpt) => void) => bent(f, bend, (g) => { g.kit.material = 'stone'; draw(g, carving(g)); });
  for (const s of [-1, 1]) {
    const u = s * (half + 1.91) / 2;
    part(nicheBend(street, s), (_g, c) => {
      shell(c, u, 4.93, .389, .446);
      if (!street) cartouche(c, u, 5.721, .518, .409, .215);
      plinth(c, u, .633, street ? 3.09 : 3.37, street ? 3.272 : 3.512, street ? .35 : .33, .262);
    });
    for (const n of [0, 1]) part(columnBend(street, n, s), (g, c) => {
      const x = s * drawn[n];
      // The drum wraps around a column. Use developed distance around
      // the shaft rather than projecting the decoration onto a flat slab.
      const shaft: Sculpt = { ...c, point: (v, y, d) => {
        const t = v / .324, r = .326 + d;
        return g.at(x + Math.sin(t) * r, y, .59 + Math.cos(t) * r);
      } };
      cherub(shaft, -.054, 2.709, .013, .114);
      oval(shaft, -.054, 2.703, .011, .231, .203, .018, 24);
      oval(shaft, -.054, 2.691, .011, .266, .226, .012, 24);
      acanthus(shaft, -.054, 2.642, .029, .104, .131, -1);
      acanthus(shaft, 0, 1.911, .005, .183, .267);
      flower(shaft, 0, 2.289, .014, .083, 5);
      for (const j of [-1, 1]) {
        curl(shaft, j * .157, 2.18, .008, .139, j, -.27, 9);
        curl(shaft, j * .203, 2.017, .007, .111, j, 1.971, 8);
        curl(shaft, j * .125, 2.407, .012, .115, j, 1.571, 8);
        leaf(shaft, [[j * .018, 2.21, .001, .012], [j * .117, 2.319, .01, .023],
          [j * .266, 2.468, .011, .022], [j * .293, 2.705, .006, .016],
          [j * .242, 2.846, .006, .021], [j * .181, 2.979, .01, .027], [j * .035, 3.044, .014, .01]], .027);
        acanthus(shaft, j * .312, 2.718, .008, .109, .317);
        curl(shaft, j * .107, 2.909, .011, .082, j, 8);
        for (const i of [0, 1]) {
          curl(shaft, j * (.304 + .029 * i), 2.143 + i * .226, .01, .111, j, .184, 12);
          curl(shaft, j * (.059 + .153 * i), 1.941, .009, .069, -j, .53, 10);
        }
        leaf(shaft, [[j * .069, 1.941, .009, .012], [j * .216, 1.987, .011, .018],
          [j * .27, 2.066, .013, .011], [j * .294, 2.121, .012, .004]], .018);
      }
      for (const v of [-.227, 0, .227]) acanthus(c, x + v, 6.169, .862, .111, .332);
      flower(c, x, 7.41, 1.134, .308);
      for (const j of [-1, 1]) g.block(x + .337 * j - .024, x + .337 * j + .024, 7.085, 7.76, 1.12, 1.18);
    });
    part(entablatureBend(street), (_g, c) => {
      vine(c, 0, 7.423, .966, .886, s);
      vine(c, s * .891, 7.423, .966, .918, s);
      vine(c, s * 2.737, 7.416, .917, half - 3.529, s);
    });
    // A chain of ovals on each pilaster, one leaf under it and a leafed capital (photograph of 2018, portugal-441).
    part({ u: (v) => v, y: (v) => v }, (_g, c) => {
      const x = s * 1.42;
      if (street) acanthus(c, x, 7.62, .761, .13, .5); else leaf(c, [[x, 7.62, .761, .02], [x, 7.86, .775, .11], [x, 8.1, .785, .03]], .05);
      for (let i = 0; i < (street ? 9 : 8); i++) oval(c, x, 8.38 + (street ? .195 : .22) * i, .757, .09, street ? .078 : .088, .02, street ? 11 : 8);
      for (const v of street ? [-.07, .07] : [0]) acanthus(c, x + v, 10.2, .775, street ? .1 : .15, .3);
      for (const j of [-1, 1]) curl(c, x + j * .13, 10.5, .8, .08, j, 0, street ? 7 : 4);
    });
    part(atticBend(street), (_g, c) => flower(c, s * .539, 11.197, .699, .105, 6));
  }
  part(entablatureBend(street), (g, c) => {
    for (let i = -10; i <= 10; i++) g.block(i * .176 - .049, i * .176 + .049, 7.728, 7.807, .941, 1.047);
    cherub(c, 0, 7.446, .975, .184);
  });
  part(friezeBend, (_g, c) => {
    cherub(c, 0, 11.605, .563, .134);
    for (const s of [-1, 1]) vine(c, s * .294, 11.587, .572, .812, s);
  });
  part(atticBend(street), (g, c) => {
    for (const s of [-1, 1]) {
      const x = s * .519;
      g.block(x - .083, x + .083, 11.307, 11.389, .552, .758);
      loft(c, [[11.377, x, .662, .061, .061], [11.458, x, .662, .018, .018],
        [11.501, x, .662, street ? .009 : .041, street ? .009 : .041], [11.543, x, .662, .006, .006]], 8);
      for (let i = 0; i < 4; i++) {
        const k = .077 * i;
        leaf(c, [[s * .167, 11.296, .681, .009], [s * (.33 + k), 11.256, .68, .019],
          [s * (.49 + k * .46), 11.188 - k, .665, .011], [s * .592, 11.007 - k, .664, .005]], .026);
      }
    }
    shell(c, 0, 10.71, .584, .506);
    drum(g, c, 8.788, street ? 9.092 : 9.272);
  });
  part(crestBend, (g, c) => {
    // The figure on the top has a splayed block and an oval foot.
    ledge(g, -.41, .41, 12.66, 12.742, 1.05, 0);
    plinth(c, 0, .765, 12.738, 12.862, .335, .245);
  });
}

/** Crown, shield with a raised border and small shields. The charges
 * are simplified. No inscription has been inferred in the empty panel. */
function arms(f: Facade, c: Sculpt, y: number) {
  const { kit } = f;
  kit.material = 'stoneOld';
  shaped(f, 0, [[.023, y], [.236, y + .17], [.295, y + .625], [.32, y + .709]], .473, .676);
  kit.material = 'stone';
  shaped(f, 0, [[.015, y + .065], [.193, y + .204], [.237, y + .585], [.292, y + .682]], .65, .71);
  for (const [x, v] of [[0, .212], [0, .36], [0, .514], [-.126, .364], [.126, .364]]) {
    shaped(f, x, [[.008, y + v - .062], [.045, y + v - .013], [.045, y + v + .048]], .71, .748);
    for (const k of [-1, 1]) for (const t of [-1, 1])
      flower(c, x + k * .021, y + v + t * .022, .748, .01, 4);
    flower(c, x, y + v, .748, .011, 4);
  }
  for (const s of [-1, 1]) {
    // The thin inner frame follows the taper of the escutcheon.
    leaf(c, [[0, y + .052, .683, .012], [s * .198, y + .193, .698, .016],
      [s * .23, y + .437, .701, .011], [s * .269, y + .613, .701, .013],
      [s * .156, y + .646, .71, .015], [0, y + .687, .717, .011]], .023);
    for (let i = 0; i < 3; i++) {
      const u = s * (.164 + .048 * i), h = y + .148 + .204 * i;
      f.block(u - .021, u + .021, h, h + .037, .673, .713);
      for (let j = -1; j <= 1; j++) f.block(u + j * .019 - .007, u + j * .019 + .007, h + .032, h + (j ? .052 : .066), .677, .719);
    }
    for (let i = 0; i < 3; i++) {
      const q = .039 * i;
      leaf(c, [[s * .046, y - .151, .591, .009], [s * (.061 + q), y - .031, .64, .026],
        [s * (.224 + q), y + .038, .648, .032], [s * (.283 + q), y + .204, .636, .035],
        [s * (.417 + q), y + .336, .599, .013]], .048);
      leaf(c, [[s * (.397 + q), y + .51, .557, .032], [s * (.319 + q), y + .765, .559, .041],
        [s * (.243 + q), y + .928, .557, .031], [s * (.177 + q), y + .987, .553, .014]], .052);
    }
    curl(c, s * .134, y + .774, .718, .112, -s, .209, 19);
    curl(c, s * .423, y + .477, .584, .156, s, -.521, 19);
    curl(c, s * .271, y + .621, .692, .129, s);
    curl(c, s * .153, y - .083, .548, .139, s);
    leaf(c, [[s * .141, y + .069, .538, .052], [s * .349, y + .244, .56, .079],
      [s * .446, y + .59, .528, .088], [s * .396, y + .918, .555, .056], [s * .242, y + 1.058, .55, .017]], .099);
    acanthus(c, s * .359, y + .179, .503, .147, .497);
  }
  acanthus(c, 0, y + .603, .709, .191, .346);
  const a = y + .933;
  loft(c, [[a, 0, .521, .144, .134], [a + .053, 0, .521, .22, .204], [a + .074, 0, .521, .226, .21],
    [a + .091, 0, .521, .204, .202], [a + .164, 0, .521, .217, .21]], 20);
  for (let j = -4; j <= 4; j++) {
    const t = j * .314, u = .219 * Math.sin(t), d = .521 + .21 * Math.cos(t);
    loft(c, [[a + .088, u, d, .012, .012], [a + .121, u, d, .028, .023], [a + .154, u, d, .01, .01]], 8);
  }
  for (let i = -2; i <= 2; i++) {
    const x = .101 * i, z = .728 - .028 * i * i;
    leaf(c, [[x * .88, a + .127, z, .065], [x, a + .252 - .014 * Math.abs(i), z, .013]], .039);
    flower(c, x, a + .229, z + .021, .051, 5);
  }
}

function pedro(f: Facade) {
  const { kit } = f, c = carving(f);
  kit.material = 'stone';
  const at = (k: number) => pedroBase + k * pedroStep, cornice = at(4.79);
  for (const s of [-1, 1]) {
    const a = s * 1.41, b = s * 1.812;
    // A fluted shaft behind each supporting figure, paired plinths.
    loft(c, [[at(1.295), b, .403, .201, .199], [at(1.411), b, .403, .154, .154],
      [at(3.783), b, .403, .141, .141], [at(4.048), b, .403, .208, .213]], 20, .09);
    for (const x of [a, b]) {
      const d = x === a ? .79 : .638;
      f.block(x - .187, x + .187, at(.129), at(1.137), .587, d);
      for (const k of [.043, .162, 1.053, 1.15]) f.block(x - .214, x + .214, at(k), at(k + .079), .59, d + .054);
      // The plinth has shallow oval mouldings and four tight corner
      // scrolls. Its proportions differ from the wide lintel cartouche.
      oval(c, x, at(.641), d + .006, .121, .18, .012, 28);
      oval(c, x, at(.641), d + .013, .108, .165, .009, 28);
      for (const j of [-1, 1]) for (const k of [-1, 1]) {
        curl(c, x + j * .133, at(.641 + k * .177), d + .008, .053, -j, .37, 16);
        curl(c, x + j * .068, at(.641 + k * .287), d + .008, .052, j, k * .946, 17);
        leaf(c, [[x + j * .009, at(.641 + k * .176), d + .01, .006],
          [x + j * .052, at(.641 + k * .197), d + .01, .013],
          [x + j * .096, at(.641 + k * .24), d + .01, .014],
          [x + j * .134, at(.641 + k * .249), d + .01, .009],
          [x + j * .168, at(.641 + k * .238), d + .007, .004]], .015);
      }
      for (const j of [-1, 1]) flower(c, x, at(.641 + .339 * j), d + .017, .033, 8);
      const h = at(x === a ? 3.84 : 3.808);
      loft(c, [[h, x, d - .178, .169, .171], [h + .074, x, d - .178, .172, .173],
        [h + .266, x, d - .178, .224, .226]], 9);
      acanthus(c, x, h, d + .002, .142, .261);
      for (const t of [-1, 1]) curl(c, x + .141 * t, h + .197, d + .051, .071, t, 0, 9);
    }
    ledge(f, a - .236, a + .236, at(1.223), at(1.362), .871, 0);
    cherub(c, a, at(4.439), .702, .108);
    f.block(a - .226, a + .226, at(4.047), at(4.629), .544, .695);
    ledge(f, a - .289, a + .289, at(4.071), at(4.207), .819, 0);
    ledge(f, a - .302, a + .302, at(4.622), cornice + .037, .823, 0);
    // The same course runs on to the end of the cornice: the pediment and the sitter stand on it.
    f.block(s * 1.7, s * 2.21, cornice - .01, cornice + .037, 0, .737);
    acanthus(c, b, at(4.119), .545, .158, .373);
    vine(c, s * .5, at(4.333), .556, .697, s);
    curl(c, s * .442, at(4.388), .586, .186, s, -.479, 14);
    for (let i = 0; i < 4; i++) {
      const q = .047 * i;
      leaf(c, [[s * (.42 + q), at(4.494), .576, .004],
        [s * (.493 + q), at(4.344), .586, .028],
        [s * (.639 + q), at(4.216 + q), .582, .033],
        [s * (.821 + q), at(4.146 + q), .582, .023],
        [s * (1.048 + q), at(4.123 + q), .565, .002]], .036);
      curl(c, s * (.469 + .168 * i), at(4.479), .584, .079, s, .114, 13);
    }
    curl(c, s * .113, at(4.178), .596, .092, s, -.194, 19);
    curl(c, s * .273, at(4.487), .604, .115, -s, .645, 18);
    leaf(c, [[s * .047, at(4.137), .558, .009], [s * .358, at(4.173), .567, .027],
      [s * .504, at(4.284), .566, .039], [s * .695, at(4.495), .562, .02],
      [s * .934, at(4.55), .569, .008]], .042);
    // Each sitter rests on a quarter of the broken pediment, wider than it is high (court photograph of 2015).
    const start = s * 1.226;
    f.block(start - .054, start + .054, cornice - .02, cornice + .54, 0, .588);
    for (let i = 0; i < 10; i++) {
      const p = (k: number, r: number, d: number) => f.at(start + s * r * .8 * Math.cos(k * Math.PI / 20),
        cornice + .02 + r * .74 * Math.sin(k * Math.PI / 20), d);
      kit.tri(f.at(start, cornice, .535), p(i, .787, .535), p(i + 1, .787, .535), c.out);
      kit.quad(p(i, .619, .53), p(i, .619, .74), p(i + 1, .619, .74), p(i + 1, .619, .53), v3(0, -1, 0));
      kit.quad(p(i, .619, .74), p(i, .836, .74), p(i + 1, .836, .74), p(i + 1, .619, .74), c.out);
      kit.quad(p(i, .836, .26), p(i, .836, .74), p(i + 1, .836, .74), p(i + 1, .836, .26), v3(0, 1, 0));
      kit.beam(p(i, .783, .758), p(i + 1, .783, .758), .082, .09, f.out);
    }
    curl(c, s * 1.24, cornice + .52, .762, .12, s);
    curl(c, s * 1.24, cornice + .52, .789, .082, s);
    curl(c, s * .887, cornice + .208, .555, .176, s);
    leaf(c, [[s * .673, cornice + .957, .511, .064], [s * .793, cornice + .596, .549, .083],
      [s * .966, cornice + .363, .563, .047], [s * 1.041, cornice + .227, .587, .009]], .069);
    acanthus(c, s * .663, cornice + .065, .519, .146, .706);
    acanthus(c, s * .663, at(6.271), .524, .146, .653, -1);
    for (const k of [4.858, 5.495, 6.196]) {
      ledge(f, s * .664 - .155, s * .664 + .155, at(k), at(k + .079), .59, 0);
    }
    flower(c, s * .66, at(5.522), .598, .096);
  }
  cartouche(c, 0, at(4.341), .569, .536, .244);
  oval(c, 0, at(4.339), .578, .288, .113, .012, 24);
  for (let i = 0; i < 22; i++) {
    const t = 2 * Math.PI * i / 22;
    flower(c, .312 * Math.cos(t), at(4.34) + .135 * Math.sin(t), .597, .013, 5);
  }
  arms(f, c, at(5.808));
}

const casts: Record<string, ReturnType<typeof bronze>> = {};
export const portalStatue: Builder = (kit, it, _land, detail) => {
  if (detail) return;
  const { y, depth, scale = 1 } = portalStatues[it.id], cast = casts[it.id] ??= bronze([portalCast[it.id.replace(/^\w+-/, '')]]);
  if (scale === 1) { cast(kit, v3(0, y, depth), 0, 'stone'); return; }
  bent(facade(kit, 0, 0, 0, 1), { u: (v) => v * scale, y: (v) => y + v * scale, d: (v) => depth + v * scale }, (f) => cast(f.kit, v3(0, 0, 0), 0, 'stone'));
};

export const portalCarving: Builder = (kit, it, _land, detail) => {
  if (detail) return;
  const f = facade(kit, 0, 0, 0, 1);
  if (it.id === 'sao-pedro-carving') bent(f, { u: (v) => v * pedroGrow, y: pedroUp, d: (v) => v * 1.1 }, pedro);
  else gate(f, it.id === 'ferrea-street-carving');
};
