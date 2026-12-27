import type { MeshKit, V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Street } from '../city.ts';
import type { viaductSpan } from './viaduct.ts';

/**
 * The two old bridges of Portela over the Mondego, at the edge of the town: rows of data/streets.json of the kind `bridge` whose id is in FORMS. The third one, of 2004, is a plain viaduct (viaduct.ts).
 *   KNOWN: where they stand (© OpenStreetMap contributors, 26.12.2026). The road bridge opened in July 1873 (Lusa/RTP, 3 June 2013), in iron, with straight latticed girders that stand over the roadway
 *   (postcard of about 1910, images/coimbra/c1900-1920-old-portela-bridge-coimbra-63.jpg); later it has steel arches with ties and hangers, five on the old piers (two photographs of José Joaquim, between 1930 and 1975, images/portugal).
 *   The railway bridge (the line opened in 1906): a deck on crossed girders of iron on high piers of cut stone, higher than the road (the same photographs).
 *   GUESSED: when the arches came (about 1940); five equal spans; the depth of the girders and the heights, by eye off those photographs.
 */
export const FORMS: Record<string, 'lattice' | 'arches' | 'deck'> = { 'ponte-da-portela-1873': 'lattice', 'ponte-da-portela-velha': 'arches', 'ponte-ferroviaria-da-portela': 'deck' };
export const isPortela = (id: string) => id in FORMS;
const SPANS = 5, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
export function portela(kit: MeshKit, span: { way: Street }, detail: Detail) {
  const b = span as ReturnType<typeof viaductSpan>, { path, L, W, deck, bed } = b, form = FORMS[b.way.id], h = W / 2, iron = form === 'arches' ? 'ironWhite' : 'iron', one = L / SPANS, thick = 0.5;
  const at = (s: number, over: number, d: number): V3 => { const p = path.spot(s); return v3(p.x + p.nx * d, deck(s) + over, p.z + p.nz * d); };
  const side = (s: number, k: number) => { const p = path.spot(s); return v3(p.nx * k, 0, p.nz * k); };
  // the roadway
  for (let n = 0; n < SPANS; n++) {
    const [s, t] = [n * one, (n + 1) * one];
    kit.material = form === 'deck' ? (b.way.from <= 1906 ? 'asphalt' : 'gravel') : 'asphalt'; kit.quad(at(s, 0.02, -h), at(t, 0.02, -h), at(t, 0.02, h), at(s, 0.02, h), UP);
    kit.material = 'iron'; kit.quad(at(s, -thick, -h), at(t, -thick, -h), at(t, -thick, h), at(s, -thick, h), DOWN);
    kit.material = iron; for (const k of [-1, 1]) kit.quad(at(s, -thick, k * h), at(t, -thick, k * h), at(t, 0.12, k * h), at(s, 0.12, k * h), side((s + t) / 2, k));
  }
  const bars = detail === 0 ? 10 : 5, fat = detail === 2 ? 0.4 : 0.24, bar = (a: V3, c: V3, w = fat, d = fat) => kit.beam(a, c, w, d, UP);
  /** a straight latticed girder between two heights, m over the deck */
  const girder = (k: number, d: number, low: number, high: number) => {
    for (let n = 0; n < SPANS; n++) {
      const s = (i: number) => (n + i / bars) * one; bar(at(s(0), low, k * d), at(s(bars), low, k * d), 0.36, 0.36); bar(at(s(0), high, k * d), at(s(bars), high, k * d), 0.36, 0.36); if (detail === 2) continue;
      for (let i = 0; i < bars; i++) { bar(at(s(i), low, k * d), at(s(i + 1), high, k * d)); bar(at(s(i), high, k * d), at(s(i + 1), low, k * d)); if (!detail) bar(at(s(i), low, k * d), at(s(i), high, k * d), 0.2, 0.2); } bar(at(s(bars), low, k * d), at(s(bars), high, k * d));
    }
  };
  const railing = (k: number) => { if (detail < 2) for (const y of detail ? [1.1] : [0.55, 1.1]) for (let n = 0; n < SPANS; n++) bar(at(n * one, y, k * (h - 0.05)), at((n + 1) * one, y, k * (h - 0.05)), 0.06, 0.06); if (!detail) for (let s = 0; s <= L; s += 2) { const p = path.spot(s); kit.beam(at(s, 0, k * (h - 0.05)), at(s, 1.1, k * (h - 0.05)), 0.06, 0.06, v3(p.tx, 0, p.tz)); } };
  kit.material = iron;
  for (const k of [-1, 1]) {
    if (form === 'lattice') girder(k, h - 0.2, 0.1, 2.6);
    if (form === 'deck') { girder(k, h * 0.62, -4.6, -thick); railing(k); }
    if (form === 'arches') for (let n = 0; n < SPANS; n++) {
      const s = (i: number) => (n + i / bars) * one, up = (i: number) => 5.6 * (1 - (2 * i / bars - 1) ** 2) + 0.1;
      for (let i = 0; i < bars; i++) { bar(at(s(i), up(i), k * (h - 0.25)), at(s(i + 1), up(i + 1), k * (h - 0.25)), 0.5, 0.5); if (i && detail < 2) { const p = path.spot(s(i)); kit.beam(at(s(i), 0, k * (h - 0.25)), at(s(i), up(i), k * (h - 0.25)), 0.22, 0.22, v3(p.tx, 0, p.tz)); if (!detail && i + 1 < bars) bar(at(s(i), 0.1, k * (h - 0.25)), at(s(i + 1), up(i + 1), k * (h - 0.25)), 0.12, 0.12); } }
      if (k > 0 && detail < 2) for (const i of [bars / 2 - 1, bars / 2, bars / 2 + 1].map(Math.floor)) if (up(i) > 4.6) bar(at(s(i), up(i), -h + 0.25), at(s(i), up(i), h - 0.25), 0.25, 0.25);
    }
    if (form === 'arches') railing(k);
  }
  // piers of cut stone, thicker below, and the abutments, on which the deck comes to the land
  const under = form === 'deck' ? 4.9 : thick, block = (s: number, half: number, wide: number, top: number, grow: number) => {
    const p = path.spot(s), y1 = deck(s) - top, y0 = Math.min(bed(s), y1 - 0.5) - 1.5, ring = (y: number, g: number) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => v3(p.x + p.tx * a * (half + g) + p.nx * c * (wide + g), y, p.z + p.tz * a * (half + g) + p.nz * c * (wide + g)));
    kit.loft(ring(y0, grow), ring(y1, 0), [false, true]);
  };
  kit.material = 'stone'; for (let n = 1; n < SPANS; n++) block(n * one, 1.2, h * (form === 'deck' ? 0.85 : 1), under, Math.min(1, (deck(n * one) - bed(n * one)) * 0.06));
  for (const s of [0.8, L - 0.8]) block(s, 1.2, h, 0.05, 0);
}
