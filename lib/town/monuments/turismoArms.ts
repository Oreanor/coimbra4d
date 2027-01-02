import type { Detail } from '../build.ts';
import { v3, type Facade } from './modernParts.ts';

// The arms of Coimbra on the low end wall of the tourist office (turismo2026.ts), in pale stone: a mural crown, a shield with the lady in the cup between a lion and a winged serpent, three small shields over them, a collar with its badge.
// Sizes off the street view pKvq9r_wHaWd1LBwGmGgdA of September 2026, +-0.1 m: 1.28 m wide, 2.25 m high. Few large forms: what the picture does not show clearly is left smooth.
// Metres: `u` along the wall, `y` up, `d` out of it; (0, 0) is the middle of the top edge of the shield.
type Q = readonly [number, number, number];

export function cityArms(f: Facade, u0: number, y0: number, detail: Detail, matter = 'limeFaint') {
  if (detail === 2) return;
  const { kit } = f, at = (u: number, y: number, d: number) => f.at(u0 + u, y0 + y, d), away = (u: number, y: number, d: number) => at(u, y, d).sub(at(0, 0, 0));
  kit.material = matter;
  /** Rows of points, skinned; `out` tells the outer side of a patch by its middle. */
  const skin = (rows: Q[][], out: (m: Q) => Q) => { for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i + 1 < rows[j].length; i++) { const q = [rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]], m = [0, 1, 2].map((k) => q.reduce((s, p) => s + p[k], 0) / 4) as unknown as Q; kit.quad(at(...q[0]), at(...q[1]), at(...q[2]), at(...q[3]), away(...out(m))); } };
  // half the width of the shield at a height, and how far its swollen face stands out
  const half = (y: number) => y > -.68 ? .435 : .435 * Math.sqrt(Math.max(0, 1 - ((y + .68) / .46) ** 2)), face = (u: number, y: number) => .1 + .07 * (1 - (u / Math.max(.05, half(y))) ** 2) * Math.min(1, (y + 1.16) / .3);
  const levels = [0, -.34, -.68, -.86, -1, -1.1, -1.14], across = [-1, -.72, -.38, 0, .38, .72, 1];
  skin(levels.map((y) => across.map((s): Q => [s * half(y), y, face(s * half(y), y)])), (m) => [m[0] * .3, 0, 1]);
  for (const s of [-1, 1]) skin(levels.map((y): Q[] => [[s * half(y), y, face(half(y), y)], [s * half(y), y, 0]]), (m) => [s, m[1] < -.68 ? -1 : 0, 0]);
  kit.quad(at(-.435, 0, 0), at(.435, 0, 0), at(.435, 0, .11), at(-.435, 0, .11), v3(0, 1, 0));
  if (detail === 1) { f.block(u0 - .42, u0 + .42, y0 + .02, y0 + .5, 0, .24); f.block(u0 - .12, u0 + .12, y0 - 1.72, y0 - 1.3, 0, .08); return; }

  /** A rounded limb on the face: a half tube through points, its radius at each. */
  const limb = (line: readonly (readonly [number, number, number])[], base: number, n = 4) => {
    const rows = line.map(([u, y, r], i): Q[] => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      return Array.from({ length: n + 1 }, (_, k) => { const t = Math.PI * k / n, c = Math.cos(t) * r, e = Math.sin(t) * r; return [u + nx * c, y + ny * c, base + e * 1.1]; }); });
    for (let j = 0; j + 1 < rows.length; j++) { const m: Q = [(line[j][0] + line[j + 1][0]) / 2, (line[j][1] + line[j + 1][1]) / 2, base]; skin([rows[j], rows[j + 1]], (p) => [p[0] - m[0], p[1] - m[1], p[2] - m[2] + .004]); }
    for (const [row, e, o] of [[rows[0], line[0], line[1]], [rows[rows.length - 1], line[line.length - 1], line[line.length - 2]]] as const) for (let k = 0; k < n; k++) kit.tri(at(...row[k]), at(...row[k + 1]), at(e[0], e[1], base), away(e[0] - o[0], e[1] - o[1], .02));
  };
  /** A smooth swelling. */
  const boss = (u: number, y: number, rx: number, ry: number, h: number, base: number, n = 8) => { const ring = (k: number, e: number): Q[] => Array.from({ length: n + 1 }, (_, i) => [u + Math.cos(i / n * Math.PI * 2) * rx * k, y + Math.sin(i / n * Math.PI * 2) * ry * k, base + h * e]), top = ring(.66, .78); skin([ring(1, 0), top], (m) => [(m[0] - u) / rx, (m[1] - y) / ry, .8]); for (let i = 0; i < n; i++) kit.tri(at(...top[i]), at(...top[i + 1]), at(u, y, base + h), f.out); };
  /** Half of a turned body: radius at each height. */
  const turned = (rows: readonly (readonly [number, number])[], base: number, u = 0, n = 8, deep = .8) => skin(rows.map(([r, y]) => Array.from({ length: n + 1 }, (_, i): Q => [u - Math.cos(Math.PI * i / n) * r, y, base + Math.sin(Math.PI * i / n) * r * deep])), (m) => [m[0] - u, 0, m[2] - base + .01]);
  /** A pointed leaf or feather with a ridge. */
  const leaf = (u: number, y: number, a: number, l: number, w: number, base: number, h = .03) => { const c = Math.cos(a), s = Math.sin(a), p = (k: number, o: number, e: number) => at(u + c * l * k - s * o, y + s * l * k + c * o, base + e); for (const t of [-1, 1]) { const o = away(-s * t, c * t, 1.4); kit.tri(p(0, 0, h * .6), p(.45, t * w, 0), p(.5, 0, h), o); kit.tri(p(.45, t * w, 0), p(1, 0, h * .3), p(.5, 0, h), o); } };

  // the raised edge of the shield
  const edge = [...levels.map((y) => [half(y) - .025, y, .04] as const), ...levels.slice(0, -1).reverse().map((y) => [-half(y) + .025, y, .04] as const)];
  limb(edge, .1, 4);
  const on = (u: number, y: number) => face(u, y) - .01;
  // three small shields in the chief, flat plates one on the other
  const plate = (u: number, y: number, k: number, d0: number, d1: number) => { const line = [[-.09, .1], [.09, .1], [.09, -.01], [.055, -.085], [0, -.12], [-.055, -.085], [-.09, -.01]].map(([a, b]) => [u + a * k, y + b * k] as const); kit.fan(line.map(([a, b]) => at(a, b, d1)), f.out); line.forEach(([a, b], i) => { const [c, e] = line[(i + 1) % line.length]; kit.quad(at(a, b, d0), at(c, e, d0), at(c, e, d1), at(a, b, d1), away((a + c) / 2 - u, (b + e) / 2 - y, 0)); }); };
  for (const u of [-.265, 0, .265]) { const d = on(u, -.15); plate(u, -.15, 1, d - .03, d + .055); plate(u, -.15, .5, d, d + .085); }
  // the cup, the lady in it with her crown and loose hair
  const c = on(0, -.7); turned([[.1, -1.04], [.1, -1.015], [.045, -.97], [.03, -.9], [.05, -.84], [.1, -.79], [.145, -.7], [.15, -.62], [.158, -.6]], c);
  turned([[.1, -.61], [.07, -.53], [.095, -.43], [.075, -.39], [.03, -.37]], c, 0, 8, .7); boss(0, -.315, .05, .062, .07, c + .01, 8); for (const s of [-1, 1]) { limb([[s * .045, -.3, .018], [s * .07, -.38, .022], [s * .075, -.48, .014]], c + .01, 3); limb([[s * .08, -.43, .025], [s * .135, -.5, .022], [s * .1, -.575, .02]], c + .02, 3); } for (const a of [-.5, 0, .5]) leaf(a * .06, -.262, Math.PI / 2 - a, .05, .014, c + .03, .02);
  // the lion on the right, upright, with his mane, his forepaws on the cup and his tail over his back
  const r = on(.25, -.66) + .01; limb([[.225, -.9, .07], [.262, -.78, .075], [.262, -.66, .08], [.232, -.54, .092], [.205, -.45, .07]], r, 5); boss(.208, -.44, .095, .1, .12, r, 10); boss(.16, -.43, .052, .052, .1, r + .05, 8); boss(.118, -.445, .03, .026, .06, r + .065, 6);
  limb([[.2, -.56, .038], [.14, -.54, .032], [.1, -.5, .034]], r + .04, 4); limb([[.215, -.65, .038], [.15, -.67, .03], [.11, -.63, .034]], r + .02, 4); limb([[.22, -.89, .06], [.155, -.9, .04], [.17, -.98, .03], [.12, -.995, .034]], r, 4); limb([[.255, -.86, .05], [.245, -.94, .034], [.2, -.975, .03]], r - .02, 4); limb([[.28, -.84, .02], [.345, -.78, .019], [.335, -.64, .019], [.36, -.54, .021], [.335, -.48, .034]], r, 3);
  // the serpent on the left: its tail curled in a ring, the body up to the cup, one wing
  const l = on(-.25, -.66) + .01; limb([[-.2, -.9, .016], [-.25, -.86, .026], [-.31, -.89, .034], [-.3, -.97, .04], [-.215, -.985, .046], [-.155, -.91, .052], [-.185, -.81, .06], [-.245, -.72, .068], [-.255, -.61, .066], [-.215, -.52, .054], [-.16, -.48, .044]], l, 5); boss(-.145, -.475, .062, .048, .09, l + .015, 8); boss(-.095, -.492, .036, .026, .06, l + .025, 6);
  for (const [a, k] of [[1.7, .2], [2.05, .22], [2.45, .18]] as const) leaf(-.235, -.64, a, k, .045, l + .05, .04);

  // the crown, resting on the shield and leaning well out over it: a round lip, a wall that opens upwards, five stout towers
  const deep = .68, crown = (rows: readonly (readonly [number, number])[], out: (m: Q) => Q) => skin(rows.map(([w, y]) => Array.from({ length: 13 }, (_, i): Q => [-Math.cos(Math.PI * i / 12) * w, y, Math.sin(Math.PI * i / 12) * w * deep + .01])), out);
  crown([[.02, .02], [.4, -.02], [.47, 0]], () => [0, -1, 0]); crown([[.47, 0], [.515, .04], [.51, .09], [.465, .12]], (m) => [m[0], m[1] < .03 ? -.2 : m[1] > .1 ? .3 : 0, m[2]]); crown([[.465, .12], [.5, .24], [.565, .37]], (m) => [m[0], -.1, m[2]]); crown([[.565, .37], [.02, .33]], () => [0, 1, 0]);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (.05 + .225 * i), cx = -Math.cos(a), cz = Math.sin(a), full = (rows: readonly (readonly [number, number, number])[], out: (m: Q, c: Q) => Q) => rows.slice(1).forEach((row, j) => { const [p, q] = [rows[j], row].map(([w, y, o]) => Array.from({ length: 7 }, (_, k): Q => [cx * o + Math.cos(k * Math.PI / 3) * w, y, Math.max(.004, cz * o * deep + .01 + Math.sin(k * Math.PI / 3) * w)])), o = (rows[j][2] + row[2]) / 2; skin([p, q], (m) => out(m, [cx * o, 0, cz * o * deep])); });
    full([[.075, .13, .49], [.08, .36, .555], [.112, .4, .57], [.112, .5, .59]], (m, c) => [m[0] - c[0], 0, m[2] - c[2]]); full([[.112, .5, .59], [.075, .5, .59], [.07, .455, .585], [.002, .455, .585]], () => [0, 1, 0]);
    for (let k = 0; k < 4; k++) { const b = k * Math.PI / 2 + .3, p = at(cx * .59 + Math.cos(b) * .092, .49, Math.max(.03, cz * .59 * deep + .01 + Math.sin(b) * .092)); kit.box(p.x, p.z, p.y, p.y + .07, .03, .03); }
  }

  // the collar round the shield: large and small links in turn, and the badge that hangs from it
  const turn = (t: number): [number, number] => { const a = Math.PI * (.19 - 1.38 * t), s = Math.sin(a); return [Math.cos(a) * .575, -.62 + s * (s > 0 ? .72 : .7)]; }, links = 30;
  limb(Array.from({ length: 16 }, (_, i) => [...turn(i / 15), .045] as const), 0, 3); for (let i = 0; i <= links; i++) { const [x, y] = turn(i / links), big = i % 2 === 0; boss(x, y, big ? .07 : .05, big ? .066 : .05, big ? .1 : .075, 0, big ? 6 : 5); }
  boss(0, -1.4, .04, .05, .06, 0, 6); for (let i = 0; i < 5; i++) leaf(0, -1.58, Math.PI / 2 + i * Math.PI * .4, .17, .06, 0, .07); boss(0, -1.58, .075, .075, .1, 0, 10);
}
