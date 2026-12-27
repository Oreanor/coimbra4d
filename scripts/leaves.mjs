// The leaves and the bark of the plants (lib/plantShapes.ts), drawn, not photographed: one sheet, a cell for each.
// Red says where there is leaf at all, green how light it is, blue where a flower stands (its colour is the plant's own).
// Of every kind of leaf there are two sprays: a branch's end as one sees it from outside, and the same from its side.
// Writes public/plants/leaves.webp. Run: node --experimental-strip-types coimbra/scripts/leaves.mjs [folder]
import { mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { BARK_CELLS, FROM_SIDE, LEAF_CELLS, LEAF_SHEET } from '../lib/species.ts';

const out = process.argv[2] ?? fileURLToPath(new URL('../public/plants', import.meta.url)), { cell: C, across, down } = LEAF_SHEET, R = C / 2 - 12;
let seed = 7; const rnd = () => { seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; const t = Math.imul(seed ^ (seed >>> 12), 0x297a2d39); return ((t ^ (t >>> 15)) >>> 0) / 4294967296; };
const between = (a, b) => a + (b - a) * rnd(), f = (n) => n.toFixed(1), clamp = (v) => Math.max(0, Math.min(1, v)), grey = (v) => { const g = Math.round(clamp(v) * 255); return `rgb(${g},${g},${g})`; };

/** A leaf along +x from its stalk at nought, `l` long and `w` wide. */
const OUTLINES = {
  oval: (l, w) => `M0 0C${f(l * 0.2)} ${f(-w * 0.62)} ${f(l * 0.75)} ${f(-w * 0.6)} ${f(l)} 0C${f(l * 0.75)} ${f(w * 0.6)} ${f(l * 0.2)} ${f(w * 0.62)} 0 0Z`,
  lance: (l, w) => `M0 0Q${f(l * 0.4)} ${f(-w * 0.95)} ${f(l)} 0Q${f(l * 0.4)} ${f(w * 0.95)} 0 0Z`,
  // an oak's: narrow at the stalk, widest past the middle, four round lobes to a side
  oak: (l, w) => {
    const side = [[0.12, 0.1], [0.24, 0.3], [0.32, 0.17], [0.44, 0.44], [0.53, 0.26], [0.66, 0.52], [0.75, 0.32], [0.87, 0.36]];
    const run = (list, s) => list.map(([x, y], i) => { const [px] = i ? list[i - 1] : [s < 0 ? 0 : 1]; return `Q${f((px + x) / 2 * l)} ${f(s * y * w * 1.12)} ${f(x * l)} ${f(s * y * w)}`; }).join('');
    return `M0 0${run(side, -1)}Q${f(l * 0.97)} ${f(-w * 0.3)} ${f(l)} 0${run([...side].reverse(), 1)}Q${f(l * 0.05)} 0 0 0Z`;
  },
};
/** each list holds the shapes of one channel, in the order they are laid over one another */
const sheet = { mask: [], tone: [], flower: [] };
function leaf(shape, x, y, turn, l, w, light) {
  const at = `transform="translate(${f(x)} ${f(y)}) rotate(${f(turn)})"`, d = OUTLINES[shape](l, w), turned = between(0.05, 0.13);
  sheet.mask.push(`<path ${at} d="${d}"/>`);
  // one half catches the light, and a paler rib between
  sheet.tone.push(`<g ${at}><path d="${d}" fill="${grey(light)}"/><path d="M0 0Q${f(l * 0.5)} ${f(-w * 0.75)} ${f(l)} 0Z" fill="${grey(light + turned)}"/><path d="M0 0L${f(l * 0.92)} 0" stroke="${grey(light + 0.17)}" stroke-width="${f(Math.max(0.7, w * 0.07))}"/></g>`);
}
function twig(points, width, light = 0.3) {
  const d = `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}`;
  sheet.mask.push(`<path d="${d}" fill="none" stroke="#fff" stroke-width="${f(width)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  sheet.tone.push(`<path d="${d}" fill="none" stroke="${grey(light)}" stroke-width="${f(width)}" stroke-linecap="round" stroke-linejoin="round"/>`);
}
function bloom(x, y, r, petals, light = 0.95) {
  const parts = Array.from({ length: petals }, (_, i) => { const a = i / petals * Math.PI * 2 + rnd(); return `<ellipse cx="${f(x + Math.cos(a) * r * 0.5)}" cy="${f(y + Math.sin(a) * r * 0.5)}" rx="${f(r * 0.62)}" ry="${f(r * 0.44)}" transform="rotate(${f(a * 57.3)} ${f(x + Math.cos(a) * r * 0.5)} ${f(y + Math.sin(a) * r * 0.5)})"/>`; }).join('');
  sheet.mask.push(parts); sheet.flower.push(parts); sheet.tone.push(`<g fill="${grey(light)}">${parts}</g>`);
}

// ---- how the leaves stand on a shoot's end, by kind. `a` is the shoot's way, degrees; k 0 at the back … 1 at the front ----
const tone = (k) => 0.29 + 0.41 * k + between(-0.08, 0.11);
/** a leaf is seen foreshortened as often as not, and the more so the darker or the lighter */
const seen = (l) => { const s = rnd(); return [l * (0.5 + 0.5 * Math.sqrt(s)), (s - 0.6) * 0.14]; };
const whorl = (shape, n, l0, l1, wide) => (x, y, a, k, spread = 360) => {
  for (let i = 0; i < n; i++) { const [l, more] = seen(between(l0, l1)); leaf(shape, x, y, a + (i / n - 0.5) * spread + between(-16, 16), l, between(l0, l1) * wide * between(0.8, 1.1), tone(k) + more); }
};
/** leaves in pairs along a shoot `long` px long, arching */
const shoot = (shape, pairs, long, l0, l1, wide, open, pale = 0) => (x, y, a0, k) => {
  const bend = between(-26, 26), line = [[x, y]]; let a = a0, px = x, py = y;
  const leaves = [];
  for (let i = 0; i < pairs; i++) {
    a += bend / pairs; px += Math.cos(a / 57.3) * long / pairs; py += Math.sin(a / 57.3) * long / pairs; line.push([px, py]);
    for (const s of [-1, 1]) leaves.push([px, py, a + s * between(open * 0.7, open * 1.3), 1 - 0.35 * i / pairs]);
  }
  twig(line, 1.7, 0.16 + 0.2 * k);
  leaves.push([px, py, a, 0.9]);
  for (const [lx, ly, la, s] of leaves) { const [l, more] = seen(between(l0, l1) * s); leaf(shape, lx, ly, la, l, between(l0, l1) * wide, tone(k) + more + (rnd() < pale ? 0.2 : 0)); }
};
const needles = (n, l0, l1) => (x, y, a, k, spread = 360) => { for (let i = 0; i < n; i++) { const b = (a + (rnd() - 0.5) * spread) / 57.3, l = between(l0, l1) * between(0.6, 1); twig([[x, y], [x + Math.cos(b) * l, y + Math.sin(b) * l]], between(1.7, 2.6), tone(k) + between(-0.1, 0.12)); } };
/** what a shoot's end looks like, how many of them on a spray, how far each reaches, px, and how much of that lies behind its middle */
const ENDS = {
  oak: { draw: whorl('oak', 7, 25, 36, 0.56), n: 78, reach: 34 },
  evergreen: { draw: whorl('oval', 8, 17, 24, 0.54), n: 150, reach: 23 },
  round: { draw: whorl('oval', 7, 27, 37, 0.5), n: 74, reach: 35 },
  ash: { draw: (x, y, a, k, spread = 360) => { for (let i = 0; i < 4; i++) shoot('lance', 5, 56, 21, 28, 0.35, 58)(x, y, a + (i / 4 - 0.375) * spread + between(-20, 20), clamp(k + between(-0.12, 0.12))); }, n: 30, reach: 62 },
  olive: { draw: shoot('lance', 6, 54, 23, 32, 0.27, 40, 0.3), n: 118, reach: 54, back: 32 },
  willow: { draw: shoot('lance', 8, 80, 27, 38, 0.2, 30, 0.24), n: 84, reach: 80, back: 46 },
  pine: { draw: needles(46, 34, 48), n: 60, reach: 40 },
  cistus: { draw: whorl('lance', 8, 26, 36, 0.36), n: 78, reach: 34 },
};
/** The end of a branch from outside: shoots all over an uneven round, those at the back first. */
function front(kind, x, y) {
  const { draw, n, reach, back = 0 } = ENDS[kind], wave = [between(0, 6), between(0, 6)], ends = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + between(-0.3, 0.3), rim = 1 - 0.16 * (1 + Math.sin(a * 3 + wave[0])) * 0.5 - 0.14 * (1 + Math.sin(a * 5 + wave[1])) * 0.5, r = (R - reach * 0.72) * rim * Math.sqrt((i + 0.4) / n);
    ends.push({ px: x + Math.cos(a) * r, py: y + Math.sin(a) * r, a: a * 57.3, k: rnd(), far: r / R });
  }
  for (const { px, py, k } of ends) if (k < 0.75) twig([[x + between(-20, 20), y + between(-20, 20)], [(x + px) / 2 + between(-14, 14), (y + py) / 2 + between(-14, 14)], [px, py]], between(1.8, 3.4), 0.14);
  ends.sort((p, q) => p.k - q.k);
  // (at the rim the leaves all point outwards)
  ends.forEach((it, i) => {
    if (!back) return draw(it.px, it.py, it.a + between(-30, 30), i / n, it.far > 0.68 ? 230 : 360);
    // (long shoots: their middles are what is spread evenly, and only those at the rim all go outwards)
    const a = it.a + between(-1, 1) * (it.far > 0.6 ? 34 : 150), b = a / 57.3;
    draw(it.px - Math.cos(b) * back, it.py - Math.sin(b) * back, a, i / n);
  });
}
/** … and from its side: a stem from the foot of the cell, boughs off it, shoots along and at the ends of them. */
function side(kind, x, y, droop) {
  const { draw, n, reach } = ENDS[kind], foot = y + R, top = y - R + reach * 1.05, lean = between(-0.12, 0.12), at = (t) => [x + (lean * Math.sin(t * 2.4) + 0.06 * Math.sin(t * 7)) * R, foot + (top - foot) * t], ends = [], boughs = 14;
  twig(Array.from({ length: 9 }, (_, i) => at(i / 8)), 4.6, 0.22);
  for (let i = 0; i < boughs; i++) {
    const t = 0.1 + 0.8 * i / boughs, s = i % 2 ? 1 : -1, [bx, by] = at(t), long = (R - reach * (droop ? 0.95 : 0.62)) * (0.55 + 0.45 * Math.sin(Math.min(1, t * 1.7) * 1.57)) * (1 - 0.62 * t ** 2.2) * between(0.82, 1.05), a = (-90 + s * between(48, 66)) / 57.3, line = [[bx, by]];
    for (let j = 1; j <= 4; j++) { const q = j / 4; line.push([bx + Math.cos(a) * long * q * 1.06, by + Math.sin(a) * long * q + droop * long * q * q - (droop ? 0 : long * 0.12 * q * q)]); }
    twig(line, 2.6, 0.2);
    const each = Math.max(2, Math.round(n / boughs * 0.95));
    for (let j = 0; j < each; j++) { const q = 0.12 + 0.88 * (j + between(0.3, 1)) / each, [px, py] = line[Math.min(4, Math.round(q * 4))]; ends.push([px + between(-9, 9), py + between(-9, 9), a * 57.3 + (droop ? 34 * s : 0)]); }
  }
  for (let j = 0; j < 4; j++) { const [px, py] = at(0.8 + 0.07 * j); ends.push([px, py, -90]); }
  const order = ends.map((e) => [e, rnd()]).sort((p, q) => p[1] - q[1]);
  order.forEach(([[px, py, a]], i) => draw(px, py, a + between(-24, 24), i / order.length, 240));
}

// ---- what grows in wands: its whole sheet stands on the foot of the cell ----
/** A wand of a bush as round as it is wide: up from the foot and over to the side `a`, -1 … 1, the outermost down again nearly to the ground; `long`: how much of the way to the round it goes. */
const arch = (x, y, a, long) => {
  const t = a * 1.5, tip = Math.sin(t) * R * 0.95 * long, h = (0.04 + 1.86 * Math.cos(t) ** 0.85) * R * long, from = a * R * 0.3, over = from + (tip - from) * 0.42, high = h * 0.86 + 0.17 * R * Math.abs(a);
  return (s) => [x + from * (1 - s) ** 2 + 2 * over * s * (1 - s) + tip * s * s, y + R - 2 * high * s * (1 - s) - h * s * s];
};
/** … more of them low at the sides than one for each way would be */
const leaning = () => { const a = between(-1, 1); return Math.sign(a) * Math.abs(a) ** 0.72; };
const WANDS = {
  // (in July nearly all of a broom's flowers are over: a few late ones, and pods)
  broom: (x, y) => {
    const spots = [];
    for (let t = 0; t < 118; t++) {
      const light = 0.14 + 0.6 * t / 118, at = arch(x, y, leaning(), between(0.6, 1.02)), line = Array.from({ length: 9 }, (_, i) => { const [px, py] = at(i / 8); return [px + Math.sin(i + t) * 2, py]; });
      twig(line, between(1.8, 2.9), light);
      for (let i = 0; i < 9; i++) { const j = Math.round(between(2, 8)), [px, py] = line[j], b = between(-155, -25); leaf('lance', px, py, b, between(9, 16), between(3, 4.6), light + 0.1); if (rnd() < 0.055 && t > 40) spots.push([px + between(-5, 5), py]); }
    }
    for (const [sx, sy] of spots) bloom(sx, sy, between(4.5, 7), 3, between(0.7, 0.95));
  },
  heath: (x, y) => {
    const bells = [];
    for (let t = 0; t < 66; t++) {
      const light = 0.13 + 0.5 * t / 66, end = arch(x, y, leaning(), between(0.6, 1.02));
      twig([end(0), end(0.2), end(0.4), end(0.6), end(0.8), end(1)], 2.3, light * 0.8);
      for (let i = 0; i < 30; i++) { const s = 0.1 + 0.9 * i / 30, [px, py] = end(s), sd = i % 2 ? 1 : -1; twig([[px, py], [px + sd * between(5, 11), py - between(3, 9)]], 2.5, light + between(0, 0.22)); if (s > 0.64 && rnd() < 0.26) bells.push([px + sd * between(2, 9), py - between(0, 8)]); }
    }
    for (const [bx, by] of bells) bloom(bx, by, between(3.2, 5), 3, between(0.6, 0.95));
  },
  // a tuft of them: close together at the foot, leaning apart, the tallest in the middle
  reed: (x, y) => {
    const heads = [];
    for (let t = 0; t < 27; t++) {
      const u = ((t * 0.618) % 1) * 2 - 1, x0 = x + u * R * 0.34 + between(-6, 6), top = y + R - R * (1.85 - 0.66 * u * u) * between(0.74, 1), lean = u * R * 0.3 + between(-16, 16), light = 0.18 + 0.5 * t / 27, at = (s) => [x0 + lean * s ** 1.6, y + R + (top - y - R) * s];
      twig([at(0), at(0.35), at(0.7), at(1)], between(2.4, 3.8), light + 0.12);
      for (let i = 0; i < 8; i++) {
        // (its leaves stand off to both sides and hang over at their ends)
        const s = 0.14 + 0.8 * (i + rnd() * 0.6) / 8, [px, py] = at(s), sd = i % 2 ? 1 : -1, b = -90 + sd * between(18, 50), l = between(54, 92) * (1.1 - 0.4 * s), w = between(6, 9.5), shade = light + between(-0.04, 0.16);
        leaf('lance', px, py, b, l, w, shade);
        leaf('lance', px + Math.cos(b / 57.3) * l * 0.5, py + Math.sin(b / 57.3) * l * 0.5, b + sd * between(16, 34), l * 0.72, w * 0.8, shade);
      }
      if (rnd() < 0.36) heads.push(at(1));
    }
    for (const [hx, hy] of heads) { const hang = between(-9, 9); for (let i = 0; i < 26; i++) { const s = i / 26, sd = i % 2 ? 1 : -1, d = `M${f(hx + hang * s * s)} ${f(hy + 50 * (1 - s) - 26)}q${f(sd * 5 + hang * 0.3)} ${f(-8)} ${f(sd * between(5, 13) * (1.1 - s * 0.85) + hang * 0.6)} ${f(between(-6, 7))}`; for (const [list, colour] of [['mask', '#fff'], ['flower', '#fff'], ['tone', grey(between(0.42, 0.95))]]) sheet[list].push(`<path d="${d}" fill="none" stroke="${colour}" stroke-width="2.1" stroke-linecap="round"/>`); } }
  },
};

const W = C * across, H = C * down, clips = [], groups = { mask: [], tone: [], flower: [] };
function draw(n, make) {
  const x = (n % across) * C, y = Math.floor(n / across) * C;
  for (const k of Object.keys(sheet)) sheet[k] = [];
  make(C / 2, C / 2);
  // (a margin: the small copies of the sheet blur one cell into the next)
  clips.push(`<clipPath id="c${n}"><rect x="5" y="5" width="${C - 10}" height="${C - 5}"/></clipPath>`);
  for (const k of Object.keys(sheet)) groups[k].push(`<g transform="translate(${x} ${y})"><g clip-path="url(#c${n})">${sheet[k].join('')}</g></g>`);
}
for (const [name, n] of Object.entries(LEAF_CELLS)) {
  if (WANDS[name]) { draw(n, WANDS[name]); draw(n + FROM_SIDE, WANDS[name]); continue; }
  const late = name === 'cistus' ? (x, y) => { for (let i = 0; i < 2; i++) { const a = i * 2.6 + 0.5; bloom(x + Math.cos(a) * R * 0.45, y + Math.sin(a) * R * 0.45, 17, 5); } } : () => {};
  draw(n, (x, y) => { front(name, x, y); late(x, y); });
  draw(n + FROM_SIDE, (x, y) => side(name, x, y, name === 'willow' ? 0.75 : name === 'olive' ? 0.3 : 0));
}
const layer = (k, back, fill) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${clips.join('')}</defs><rect width="100%" height="100%" fill="${back}"/><g fill="${fill}">${groups[k].join('')}</g></svg>`), { unlimited: true }).removeAlpha().extractChannel(0).raw().toBuffer();
// between the leaves the sheet has a leaf's own tone: no dark rim comes in from there
const [mask, light, flower] = [await layer('mask', '#000', '#fff'), await layer('tone', grey(0.42), '#888'), await layer('flower', '#000', '#fff')];

// ---- bark, worked out point by point: whole cells of it, laid round a trunk there and back ----
const hash = (i, j, k) => { let n = Math.imul(i, 0x85ebca6b) ^ Math.imul(j, 0xc2b2ae35) ^ Math.imul(k, 0x27d4eb2f); n = Math.imul(n ^ (n >>> 15), 0x27d4eb2d); n = Math.imul(n ^ (n >>> 13), 0x165667b1); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const noise = (x, y, k) => { const i = Math.floor(x), j = Math.floor(y), a = smooth(0, 1, x - i), b = smooth(0, 1, y - j); return (hash(i, j, k) * (1 - a) + hash(i + 1, j, k) * a) * (1 - b) + (hash(i, j + 1, k) * (1 - a) + hash(i + 1, j + 1, k) * a) * b; };
const many = (x, y, k) => noise(x, y, k) * 0.55 + noise(x * 2.1, y * 2.1, k + 1) * 0.28 + noise(x * 4.3, y * 4.3, k + 2) * 0.17;
const BARK = {
  // long ridges that part and meet, with dark furrows between and short cracks across them
  furrows: (u, v) => {
    const vein = (fu, fv, k) => { const w = (many(u * 6, v * 6, k + 7) - 0.5) * 0.55; return Math.abs(noise(u * fu + w, v * fv + w * 0.6, k) * 0.7 + noise(u * fu * 2.3 + w, v * fv * 2.1, k + 3) * 0.3 - 0.5) * 2; };
    const deep = 1 - smooth(0.02, 0.2, vein(13, 2.6, 3)), fine = 1 - smooth(0.0, 0.16, vein(27, 6.5, 13)), across = 1 - smooth(0.0, 0.09, vein(9, 22, 23)), grain = many(u * 46, v * 15, 31) - 0.5;
    return 0.6 - 0.36 * deep - 0.17 * fine * (1 - deep) - 0.12 * across * (1 - deep) + 0.3 * grain + 0.2 * (many(u * 3, v * 3, 41) - 0.5) + 0.1 * smooth(0.62, 0.78, many(u * 5, v * 5, 45));
  },
  // plates with torn edges, one over another
  plates: (u, v) => {
    const gx = u * 8 + (many(u * 7, v * 5, 5) - 0.5) * 2.1, gy = v * 3.6 + (many(u * 7, v * 5, 8) - 0.5) * 1.7; let one = 9, two = 9, own = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const ci = Math.floor(gx) + i, cj = Math.floor(gy) + j, d = Math.hypot(gx - ci - hash(ci, cj, 51), gy - cj - hash(ci, cj, 52)); if (d < one) { two = one; one = d; own = hash(ci, cj, 53); } else if (d < two) two = d; }
    const groove = 1 - smooth(0.02, 0.2, two - one), grain = many(u * 15, v * 40, 61) - 0.5;
    return 0.5 + 0.17 * own - 0.27 * groove + 0.32 * grain + 0.12 * smooth(0.2, 0.34, two - one) * (1 - smooth(0.34, 0.6, two - one));
  },
};
const rgb = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H; i++) { rgb[i * 3] = mask[i]; rgb[i * 3 + 1] = light[i]; rgb[i * 3 + 2] = flower[i]; }
for (const [name, n] of Object.entries(BARK_CELLS)) for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) {
  const i = ((Math.floor(n / across) * C + y) * W + (n % across) * C + x) * 3;
  rgb[i] = 255; rgb[i + 1] = Math.round(clamp(BARK[name](x / C, y / C)) * 255); rgb[i + 2] = 0;
}
// (a leaf that is cut off at the rim of its cell shows a straight edge on the tree)
const cut = (n) => { const x0 = (n % across) * C, y0 = Math.floor(n / across) * C; let most = 0; for (let i = 6; i < C - 6; i++) for (const [x, y] of [[6, i], [C - 7, i], [i, 6]]) most += mask[(y0 + y) * W + x0 + x] > 127 ? 1 : 0; return most; };
mkdirSync(out, { recursive: true });
await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 84, smartSubsample: true }).toFile(`${out}/leaves.webp`);
for (const [name, n] of Object.entries(LEAF_CELLS)) console.log(name.padEnd(10), [n, n + FROM_SIDE].map((m) => { const x0 = (m % across) * C, y0 = Math.floor(m / across) * C; let sum = 0; for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) sum += mask[(y0 + y) * W + x0 + x]; return `${(sum / 255 / C / C * 100).toFixed(0)}% (${cut(m)} px cut)`; }).join(' '), 'leaf');
console.log(`${W}×${H}, ${(statSync(`${out}/leaves.webp`).size / 1024).toFixed(0)} KB`);
