import type { MeshKit, V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Street } from '../city.ts';
import type { viaductSpan } from './viaduct.ts';
import { rivet, runoff } from './bridgeWear.ts';
import { railHeads } from './rails.ts';

/**
 * The two old bridges of Portela over the Mondego, at the edge of the town: rows of data/streets.json of the kind `bridge` whose id is in FORMS. The third one, of 2004, is a plain viaduct (viaduct.ts).
 *   KNOWN: where they stand (© OpenStreetMap contributors, 26.12.2026). The road bridge opened to traffic about 6 p.m. on 12 July 1873. Three masonry piers, two abutments and an iron and timber deck (O Conimbricense 2710, 15 July 1873, p. 2).
 *   Its polygonal girders are visible in O Occidente 364 (1889), pp. 27–28, after Santos. The same crossing seen later (two photographs of José Joaquim, between 1930 and 1975, images/portugal).
 *   The railway bridge (the line opened in 1906): a deck on crossed girders of iron on high piers of cut stone, higher than the road (the same photographs).
 *   GUESSED: section thicknesses, transferring the measured pitch to 1873, centring both bridges on the map lines; the depth of the girders and the heights, by eye off those photographs.
 */
export const FORMS: Record<string, 'polygonal' | 'pedestrian' | 'deck'> = { 'ponte-da-portela-1873': 'polygonal', 'ponte-da-portela-velha': 'pedestrian', 'ponte-ferroviaria-da-portela': 'deck' };
export const isPortela = (id: string) => id in FORMS;
const SPANS = 4, UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
export function portela(kit: MeshKit, span: { way: Street }, detail: Detail, year = 2026) {
  const b = span as ReturnType<typeof viaductSpan>, { path, L, W, deck, bed } = b, form = FORMS[b.way.id], h = W / 2, iron = form === 'pedestrian' ? 'yellow' : 'iron', thick = 0.5;
  // Three river piers on each crossing (Portugal 909). The map lines
  // include the approaches. Centre the trusses, keeping the bank ties.
  // REFER, Ramal da Lousã, PK 5+512: 48.36 + 52.39 + 52.39 + 48.36.
  // PROLIFE, EUR 30139 EN, p. 50. 196.8 m overall includes the ends.
  // Four 48.4 m spans are centred on the mapped line in all three scenes.
  const rail = form === 'deck', length = rail ? 201.5 : 4 * 48.4;
  const scale = Math.min(1, L / length), pad = (L - length * scale) / 2;
  const axes = (rail ? [0, 48.36, 100.75, 153.14, 201.5] : [0, 48.4, 96.8, 145.2, 193.6]).map(d => pad + d * scale);
  const station = (span: number, t: number) => axes[span] + (axes[span + 1] - axes[span]) * t;
  const bars = rail && detail ? 6 : 12;
  const cuts = [0];
  const cut = (end: number, count: number) => {
    const start = cuts.at(-1)!;
    if (end > start) for (let j = 1; j <= count; j++) cuts.push(start + (end - start) * j / count);
  };
  cut(pad, rail ? 4 : 1);
  for (const end of axes.slice(1)) cut(end, rail ? bars : 1);
  cut(L, rail ? 4 : 1);

  const at = (s: number, over: number, d: number): V3 => { const p = path.spot(s); return v3(p.x + p.nx * d, deck(s) + over, p.z + p.nz * d); };
  const side = (s: number, k: number) => { const p = path.spot(s); return v3(p.nx * k, 0, p.nz * k); };
  // the roadway
  for (let n = 1; n < cuts.length; n++) {
    const [s, t] = [cuts[n - 1], cuts[n]];
    kit.material = form === 'polygonal' ? 'timberWorn' : form === 'deck' && year < 2010 ? 'gravel' : 'asphalt'; kit.quad(at(s, 0.02, -h), at(t, 0.02, -h), at(t, 0.02, h), at(s, 0.02, h), UP);
    kit.material = 'iron'; kit.quad(at(s, -thick, -h), at(t, -thick, -h), at(t, -thick, h), at(s, -thick, h), DOWN);
    kit.material = iron; for (const k of [-1, 1]) kit.quad(at(s, -thick, k * h), at(t, -thick, k * h), at(t, 0.12, k * h), at(s, 0.12, k * h), side((s + t) / 2, k));
  }
  const fat = detail === 2 ? 0.4 : 0.24, bar = (a: V3, c: V3, w = fat, d = fat) => kit.beam(a, c, w, d, UP);
  const railDepth = 4.6, chord = 0.36;
  /** Railway deck trusses. The railway and its masonry abutments
   * are taller than the adjacent road bridge in Portugal 909 and 979. */
  const girder = (k: number, d: number, low: number, high: number) => {
    for (let n = 0; n < SPANS; n++) {
      const s = (i: number) => station(n, i / bars);
      for (let i = 0; i < bars; i++) {
        const a = s(i), e = s(i + 1);
        for (const y of [low, high]) bar(at(a, y, k * d), at(e, y, k * d), chord, chord);
        if (detail === 2) continue;
        if (!detail && !i) {
          // Joint plates over the bearings. The pattern of heads is inferred.
          const out = side(a, k), along = at(e, low, k * d).sub(at(a, low, k * d)).setY(0).normalize();
          for (const y of [low, high]) {
            const p = at(a, y, k * (d + chord / 2 + 0.013));
            const point = (x: number, z: number) => p.clone().addScaledVector(along, x).addScaledVector(UP, z);
            kit.material = 'bronzeWorn';
            kit.beam(point(-0.33, 0), point(0.33, 0), 0.41, 0.034, out, [true, true]);
            kit.material = iron;
            for (const x of [-0.23, 0, 0.23]) for (const y of [-0.121, 0.121])
              rivet(kit, point(x, y).addScaledVector(out, 0.017), out, along, 0.044);
          }
        }
        bar(at(a, low, k * d), at(e, high, k * d));
        bar(at(a, high, k * d), at(e, low, k * d));
        if (!detail || !i) bar(at(a, low, k * d), at(a, high, k * d), i ? 0.2 : 0.36, 0.2);
      }
    }
    bar(at(L - pad, low, k * d), at(L - pad, high, k * d));
  };
  // RECAPE, Anexo V, Apêndice II, ficha 27 (January 2009): wide
  // plates on the upper chord, transverse laps and rows of rivets.
  // Their pitch and their survival from the opening are estimates.
  const splice = (a: V3, e: V3, t: number) => {
    const dir = e.clone().sub(a).normalize(), across = dir.clone().cross(UP).normalize();
    const normal = across.clone().cross(dir), centre = a.clone().lerp(e, t);
    const point = (s: number, d = 0, h = 0.18) =>
      centre.clone().addScaledVector(dir, s).addScaledVector(across, d).addScaledVector(UP, h);
    kit.beam(point(-0.175), point(0.175), 0.58, 0.044, normal, [true, true]);
    kit.material = 'dark';
    for (const x of [-0.119, 0.119]) for (let j = -2; j <= 2; j++) {
      const d = j * 0.108;
      const head = point(x, d, 0.232);
      const rim = [point(x - 0.037, d, 0.202), point(x, d + 0.037, 0.202),
        point(x + 0.037, d, 0.202), point(x, d - 0.037, 0.202)];
      for (let i = 0; i < rim.length; i++) kit.tri(rim[i], rim[(i + 1) % rim.length], head, normal);
    }
    kit.material = iron;
  };
  // Inverted U top chord. Keep the two webs open below the outer plate.
  // The added bottom plate and external tendons in the strengthening
  // proposal (PROLIFE figs. 2.31 and 3.5) are deliberately absent.
  type Section = readonly (readonly [number, number])[];
  const member = (a: V3, e: V3, section: Section) => {
    const across = e.clone().sub(a).cross(UP).normalize();
    const pt = (p: V3, [u, y]: readonly [number, number]) => p.clone().addScaledVector(across, u).addScaledVector(UP, y);
    for (let i = 0; i < section.length; i++) {
      const l = section[i], r = section[(i + 1) % section.length];
      // Clockwise outline. Finite thickness avoids overlapping opposite faces.
      const normal = across.clone().multiplyScalar(l[1] - r[1]).addScaledVector(UP, r[0] - l[0]);
      kit.quad(pt(a, l), pt(e, l), pt(e, r), pt(a, r), normal);
    }
  };
  const topSection: Section = [
    [-0.275, 0.17], [0.275, 0.17], [0.275, 0.135], [0.205, 0.135], [0.205, -0.18], [0.175, -0.18],
    [0.175, 0.135], [-0.175, 0.135], [-0.175, -0.18], [-0.205, -0.18], [-0.205, 0.135], [-0.275, 0.135],
  ];
  const channel: Section = [
    [-0.095, 0.145], [0.095, 0.145], [0.095, 0.115], [-0.065, 0.115],
    [-0.065, -0.115], [0.095, -0.115], [0.095, -0.145], [-0.095, -0.145],
  ];
  const opposite: Section = channel.map(([x, y]): [number, number] => [-x, y]).reverse();
  const early = form === 'polygonal';
  const railing = (k: number) => {
    if (detail === 2) return;
    kit.material = early || rail ? 'iron' : 'concrete';
    const d = k * (h - (rail ? 0.05 : early ? 0.62 : 0.75));
    for (const y of detail ? [1.1] : rail ? [0.55, 1.1] : early ? [0.16, 0.94, 1.1] : [0.16, 1.1]) for (let i = 1; i < cuts.length; i++) {
      bar(at(cuts[i - 1], y, d), at(cuts[i], y, d), 0.06, 0.06);
    }
    // Attach the intermediate rail to the same deck. At close range
    // terminate even a fractional last bay with a full-height post.
    const spacing = detail ? 4 : rail ? 2 : early ? 0.65 : 0.58;
    const bays = Math.max(1, Math.round(L / spacing));
    for (let j = 0; j <= bays; j++) {
      const s = L * j / bays;
      const p = path.spot(s);
      // Slim bars inside the road trusses, clear of the paired posts.
      if (!rail && !detail && j && j < bays) {
        const a = at(s - 0.019, 0.1, d), b = at(s + 0.019, 0.1, d);
        const c = at(s + 0.019, 1.1, d), e = at(s - 0.019, 1.1, d);
        kit.quad(a, b, c, e); kit.quad(e, c, b, a);
      } else kit.beam(at(s, 0, d), at(s, 1.1, d), 0.06, 0.06, v3(p.tx, 0, p.tz));
    }
  };
  // The Santos photograph engraved in 1889 shows a polygonal upper
  // chord with a level middle, open laced posts and diagonal braces.
  // The timber deck survived until the fire of 1945 (PROLIFE, p. 50).
  if (early && !detail) {
    kit.material = 'timberDark';
    const boards = Math.ceil(L / 0.43);
    for (let i = 1; i < boards; i++) {
      const s = i * L / boards;
      kit.quad(at(s - 0.009, 0.031, -h), at(s + 0.009, 0.031, -h), at(s + 0.009, 0.031, h), at(s - 0.009, 0.031, h), UP);
    }
  }
  kit.material = iron;
  for (const k of [-1, 1]) {
    if (!rail) {
      kit.material = iron;
      const d = k * (h - (early ? 0.29 : 0.25)), m = detail === 2 ? 6 : 12;
      for (let n = 0; n < SPANS; n++) {
        const s = (i: number) => station(n, i / m);
        // LNEC 366/2010, §5, fig. 30. A straight lower chord ties the
        // polygonal girder at the feet of the posts. Section estimated.
        // Two channel sections below the posts, not a single solid tie.
        if (detail) bar(at(s(0), 0.07, d), at(s(m), 0.07, d), 0.49, 0.29);
        else for (const offset of [-0.15, 0.15])
          member(at(s(0), 0.07, d + offset), at(s(m), 0.07, d + offset), offset < 0 ? channel : opposite);
        // First three rises measured relative to panel pitch in fig. 3.5b.
        // Complete the missing centre by eye from the Santos engraving.
        const heights = [0, 2.02, 3.29, 4.12, 4.77, 5.08, 5.08];
        const rise = (i: number) => 0.08 + heights[Math.min(i, m - i) * 12 / m];
        for (let i = 0; i < m; i++) {
          const y = rise(i);
          const from = at(s(i), y, d), to = at(s(i + 1), rise(i + 1), d);
          if (detail) bar(from, to, 0.55, 0.34);
          else member(from, to, topSection);
          if (!detail && (i < 2 || i >= m - 2)) splice(from, to, i < 2 ? 0.56 : 0.44);
          if (!i || detail === 2) continue;
          if (detail) bar(at(s(i), 0, d), at(s(i), y, d), 0.22, 0.18);
          else {
            for (const sign of [-1, 1]) bar(at(s(i) + sign * 0.18, 0, d), at(s(i) + sign * 0.18, y, d), 0.09, 0.16);
            const steps = Math.ceil(y / 0.56);
            for (let j = 0; j < steps; j++) {
              const u = j % 2 ? 0.16 : -0.16;
              const a = j * y / steps, b = (j + 1) * y / steps;
              const p = at(s(i) + u, a - 0.035, d), q = at(s(i) - u, b - 0.035, d);
              const r = at(s(i) - u, b + 0.035, d), t = at(s(i) + u, a + 0.035, d);
              kit.quad(p, q, r, t); kit.quad(t, r, q, p);
            }
          }
          if (i <= m / 2) bar(at(s(i), y, d), at(s(i + 1), 0, d), 0.115, 0.115);
          if (i >= m / 2) bar(at(s(i), y, d), at(s(i - 1), 0, d), 0.115, 0.115);
        }
      }
      railing(k);
      // End the masonry where the rising chord starts. A fixed length
      // would let the flange emerge through the wall on shorter approaches.
      if (early && pad > 0.1) for (const end of [0, L]) {
        const e = end ? L - pad : pad;
        kit.material = 'wallDressed'; kit.beam(at(end, 0.5, d), at(e, 0.5, d), 0.49, 1, UP, [true, true]);
        kit.material = 'stone'; kit.beam(at(end, 1.06, d), at(e, 1.06, d), 0.56, 0.16, UP, [true, true]);
        if (!detail && pad > 0.6) for (const sign of [-1, 1]) {
          const s = end + (e - end) * (0.5 + sign * 0.24);
          runoff(kit, (x, drop) => at(s + x, 0.98 - drop, d + sign * 0.255), side(s, sign),
            0.23, 0.68 + k * sign * 0.17, sign);
        }
      }
      kit.material = iron;
    }
    if (form === 'deck') { girder(k, h * 0.62, -railDepth, -thick); railing(k); }
  }
  // Multi-tier telegraph poles visible on the road bridge in Portugal
  // 909. Their date is uncertain: keep them out of the opening year.
  if (early && year === 1934 && detail < 2) for (const s of axes.slice(1, -1)) {
    const d = h + 0.06, p = path.spot(s), along = v3(p.tx, 0, p.tz);
    kit.material = 'timberDark';
    kit.beam(at(s, -0.5, d), at(s, 6.32, d), 0.14, 0.14, along, [false, true]);
    for (let j = 0; j < 5; j++) {
      const y = 5.18 + j * 0.25;
      kit.material = 'timberDark'; bar(at(s, y, d - 0.58), at(s, y, d + 0.58), 0.072, 0.08);
      if (!detail) for (const u of [-0.48, -0.21, 0.21, 0.48]) {
        kit.material = 'marble';
        kit.beam(at(s, y, d + u), at(s, y + 0.14, d + u), 0.084, 0.084, along, [false, true]);
      }
    }
  }
  // Portugal 979: approach parapets with a projecting coping, broad
  // splice plates. The pedestrian route in PROLIFE fig. 2.30b is open overhead.
  if (form === 'pedestrian' && detail < 2) for (const k of [-1, 1]) {
    const d = k * (h - 0.25);
    if (pad > 0.1) for (const end of [0, L]) {
      const e = end ? L - pad : pad;
      kit.material = 'concrete';
      kit.beam(at(end, 0.51, d), at(e, 0.51, d), 0.48, 1.04, UP, [true, true]);
      kit.material = 'stone';
      kit.beam(at(end, 1.07, d), at(e, 1.07, d), 0.56, 0.15, UP, [true, true]);
      // Portugal 979. The plinth projects to both sides of the wall.
      // Its dimensions and the survival of the joints are estimates.
      kit.material = 'limeSmoke';
      kit.beam(at(end, 0.12, d - k * 0.09), at(e, 0.12, d - k * 0.09), 0.92, 0.22, UP, [true, true]);
      if (!detail) for (const f of [1 / 3, 2 / 3]) {
        const s = end + f * (e - end);
        for (const sign of [-1, 1]) {
          const point = (x: number, y: number) => at(s + x, y, d + sign * 0.246);
          kit.material = 'limeDark';
          kit.quad(point(-0.012, 0.23), point(0.012, 0.23), point(0.012, 1), point(-0.012, 1), side(s, sign));
          if (pad > 0.5) runoff(kit, (x, drop) => point(x + sign * 0.085, 0.995 - drop),
            side(s, sign), 0.115, 0.49 + k * (f - 0.5) + sign * 0.08, sign, true);
        }
      }
    }
    kit.material = 'concrete';
    bar(at(0, 0.086, k * (h - 0.75)), at(L, 0.086, k * (h - 0.75)), 0.24, 0.15);
  }
  if (form === 'pedestrian' && detail < 2) {
    // Surface paint and short bollards visible at the approach in fig. 2.30b.
    const line = (s: number, t: number, d: number) => {
      kit.material = 'white';
      kit.quad(at(s, 0.035, d - 0.045), at(t, 0.035, d - 0.045),
        at(t, 0.035, d + 0.045), at(s, 0.035, d + 0.045), UP);
    };
    line(0, L, 0);
    for (let s = 2; s < L; s += 4) line(s, Math.min(s + 1.1, L), -1.42);
    kit.material = 'iron';
    for (const s of [0.55, L - 0.55]) for (const u of [-2.64, 0, 2.64])
      kit.beam(at(s, 0.02, u), at(s, 0.83, u), 0.13, 0.13, side(s, 1), [false, true]);
  }
  // The Lousã line in the 1934 snapshot. In the modern scene the same
  // structure carries the Metrobus. Rail and sleeper sections are estimates.
  if (form === 'deck' && year < 2010 && detail < 2) {
    if (!detail) {
      kit.material = 'timber';
      const count = Math.ceil(L / 0.7);
      for (let i = 0; i < count; i++) {
        const s = (i + 0.5) * L / count;
        bar(at(s, 0.055, -1.32), at(s, 0.055, 1.32), 0.21, 0.08);
      }
    }
    railHeads(kit, cuts, detail, (s, d, rise) => at(s, 0.02 + rise, d));
  }
  // Transverse floor beams connect the longitudinal trusses.
  if (detail < 2) {
    kit.material = iron;
    for (let i = 1; i < bars * SPANS; i++) {
      const s = station(Math.floor(i / bars), (i % bars) / bars);
      if (!(i % bars)) continue;
      // PROLIFE 2.31a: open floor girders. Resolve the eight X panels on
      // the most exposed pair per span, leaving the others in silhouette.
      const lattice = form === 'pedestrian' && !detail && (i % bars === 1 || i % bars === bars - 1);
      const depth = form === 'pedestrian' ? 0.58 : 0.26;
      if (!lattice) {
        bar(at(s, -thick - depth / 2, -h + 0.12), at(s, -thick - depth / 2, h - 0.12), 0.24, depth);
        continue;
      }
      const edge = h - 0.5, p = path.spot(s), along = v3(p.tx, 0, p.tz);
      for (const y of [-thick, -thick - depth]) bar(at(s, y, -edge), at(s, y, edge), 0.18, 0.08);
      for (let j = 0; j < 8; j++) {
        const a = edge * (j / 4 - 1), e = a + edge / 4;
        if (j) kit.beam(at(s, -thick, a), at(s, -thick - depth, a), 0.07, 0.1, along);
        for (const sign of [-1, 1]) {
          const y = sign > 0 ? -thick : -thick - depth, z = y - sign * depth;
          const offset = s + sign * 0.029;
          kit.beam(at(offset, y, a), at(offset, z, e), 0.058, 0.064, UP);
        }
      }
    }
  }
  // Splayed masonry piers with semicircular ends and a stepped cap.
  const under = rail ? railDepth + chord / 2 : thick;
  for (const s of axes.slice(1, -1)) {
    const p = path.spot(s), y1 = deck(s) - under;
    const wide = rail ? h * 0.85 : h + 0.25, segments = [6, 4, 2][detail];
    const ring = (y: number, grow: number, steps: number) => {
      const end = Array.from({ length: steps + 1 }, (_, i) => {
        const a = Math.PI * i / steps, r = 1.2 + grow;
        return [r * Math.cos(a), wide - 1.2 + r * Math.sin(a)];
      });
      return [...end, ...end.map(([a, d]) => [-a, -d])].map(([a, d]) => v3(p.x + p.tx * a + p.nx * d, y, p.z + p.tz * a + p.nz * d));
    };
    // At the first rail pier the centre is dry, but the river cuts
    // across the toe. Sample the full possible footprint at every LOD.
    const toe = ring(0, 1, 6);
    let low = Math.min(bed(s), y1 - 0.95);
    for (const [i, a] of toe.entries()) {
      const c = toe[(i + 1) % toe.length];
      low = Math.min(low, b.foundation(a.x, a.z), b.foundation((a.x + c.x) / 2, (a.z + c.z) / 2));
    }
    const y0 = low - 1.5, grow = Math.max(0.12, Math.min(1, (y1 - y0) * 0.07));
    kit.material = 'wallFoot'; kit.loft(ring(y0, grow, segments), ring(y1 - 0.49, 0, segments));
    kit.material = 'stoneDark'; kit.loft(ring(y1 - 0.49, 0, segments), ring(y1 - 0.31, 0.23, segments));
    kit.material = 'stone'; kit.loft(ring(y1 - 0.31, 0.23, segments), ring(y1, 0.26, segments), [false, true]);
    if (detail < 2) {
      kit.material = iron;
      const d = rail ? h * 0.62 : h - (early ? 0.29 : 0.25);
      kit.beam(at(s, 0.17 - under, -d + 0.1), at(s, 0.17 - under, d - 0.1), 0.46, 0.34, UP);
    }
  }
  // Fill the bank sections under the continuous deck right up to
  // the first and last bearings, including the rail approach grades.
  for (const dir of [1, -1]) {
    const length = Math.max(0.85, pad), a = dir > 0 ? 0 : L, e = a + dir * length;
    const bottom = Math.min(bed(a), bed(e), deck(e) - under) - 2;
    const corner = (s: number, k: number) => {
      const v = at(s, 0, k * h); v.y = bottom; return v;
    };
    kit.material = 'wallDressed';
    for (const k of [-1, 1]) {
      const points = [a, ...cuts.filter(s => s > Math.min(a, e) && s < Math.max(a, e)).sort((x, y) => dir * (x - y)), e];
      for (let i = 1; i < points.length; i++) {
        const p = points[i - 1], q = points[i];
        kit.quad(corner(p, k), corner(q, k), at(q, -thick, k * h), at(p, -thick, k * h), side(e, k));
      }
    }
    const p = path.spot(e);
    kit.quad(corner(e, -1), corner(e, 1), at(e, -thick, h), at(e, -thick, -h), v3(dir * p.tx, 0, dir * p.tz));
  }
}
