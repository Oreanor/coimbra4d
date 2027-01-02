import * as THREE from 'three';
import { UP, DOWN, edge, facade, latin, ngon, rect, swept, turned, v3, type V3 } from './medievalKit.ts';
import { flat, flight, hole, hood, leanTo, pierced, string, tiled, under, type Box, type P2 } from './medievalParts.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';

// What stood along the way in from the bridge: the gate at the mouth of the Calçada, the pillory and the chapel of the Portagem, the
// Arco da Alegria, the little chapel in the old gate of Belcouce, and the college's bay on the foot of its tower. Their size and look are of the street's survey of about
// 1775 (Museu Nacional Machado de Castro, 2936 and its sister sheets) where it draws them; what it does not show is kept plain.

/** An urn on a small foot. */
const urn = (kit: MeshKit, x: number, y: number, z: number, h: number, detail: Detail) => { if (detail < 2) turned(kit, x, z, [[h * 0.16, y], [h * 0.16, y + h * 0.12], [h * 0.08, y + h * 0.2], [h * 0.2, y + h * 0.45], [h * 0.2, y + h * 0.58], [h * 0.07, y + h * 0.68], [h * 0.09, y + h * 0.82], [0, y + h]], detail === 0 ? 7 : 5); };

/**
 * The Franciscans' college stood with five sides on what was left of the tower of Belcouce (a photograph of about 1890): rough stone
 * below, a ledge, a plastered wall above with one tall window to the right and a small one to the left.
 * size: across, from the nose back into the house, up to the top of its roof.
 */
const estrelaBay: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, n = Math.min(d - 0.3, W * 0.95), eaves = h - 1.7, ledge = 1.5, foot = under(ground, [-W, -d, W, 0]), c: P2 = [0, -d / 2 - 1];
  const plan = (o: number): P2[] => [[-W - o, -d], [-W - o, -n + o * 0.4], [0, o * 1.4], [W + o, -n + o * 0.4], [W + o, -d]], low = plan(0.45), up = plan(0);
  for (let i = 0; i < 4; i++) {
    const a = edge(kit, low[i], low[i + 1], c), b = edge(kit, up[i], up[i + 1], c), wide = Math.hypot(up[i + 1][0] - up[i][0], up[i + 1][1] - up[i][1]) / 2;
    kit.material = 'rough'; a.f.panel(-a.half, a.half, foot, ledge, 0);
    kit.material = 'plaster';
    pierced(b.f, -wide, wide, ledge, eaves, i === 1 ? [[hole(0.3, 1.1, ledge + 1.2, ledge + 2.6, 0)]] : i === 2 ? [[hole(0.2, 1.3, ledge + 0.9, Math.min(eaves - 0.9, ledge + 5))]] : [], detail, { back: 'glass', trim: 'stone', w: 0.18 });
    string(b.f, -wide, wide, eaves - 0.22, detail, { m: 'stone', d: 0.18 });
  }
  if (detail < 2) { kit.material = 'stoneOld'; for (let i = 0; i < 4; i++) kit.quad(v3(low[i][0], ledge, low[i][1]), v3(low[i + 1][0], ledge, low[i + 1][1]), v3(up[i + 1][0], ledge + 0.12, up[i + 1][1]), v3(up[i][0], ledge + 0.12, up[i][1]), UP); }
  // a low roof running back into the college's own
  const e = plan(0.4), tip = v3(0, h, -n - 0.4), end = v3(0, h, -d);
  // The oblique junction leaves part of the fifth wall and the gable exposed.
  const back = edge(kit, up[4], up[0], c).f;
  kit.material = 'rough'; back.panel(-W - 0.45, W + 0.45, foot, ledge, 0);
  kit.material = 'plaster'; back.panel(-W, W, ledge, eaves, 0);
  kit.tri(v3(e[4][0], eaves, -d), v3(e[0][0], eaves, -d), end, v3(0, 0, -1));
  kit.material = 'tile';
  for (const [i, j] of [[1, 2], [2, 3]]) kit.tri(v3(e[i][0], eaves, e[i][1]), v3(e[j][0], eaves, e[j][1]), tip, v3(e[i][0] + e[j][0], 4, 4));
  for (const [i, s] of [[1, -1], [3, 1]]) kit.quad(v3(e[i][0], eaves, e[i][1]), v3(e[i][0], eaves, -d), end, tip, v3(s, 2, 0));
  if (detail < 2) { kit.material = 'timber'; for (let i = 0; i < 4; i++) kit.quad(v3(e[i][0], eaves, e[i][1]), v3(e[i + 1][0], eaves, e[i + 1][1]), v3(up[i + 1][0], eaves, up[i + 1][1]), v3(up[i][0], eaves, up[i][1]), DOWN); }
};

/** At the foot of the Calçada. The two turret roofs belong to the reading of R
 * on Hoefnagel alone. The lease describes a gate, the later inventories a house. */
const archHouse: Builder = (kit, it, ground, detail, year) => {
  const [w, d, h] = it.size, W = w / 2, half = Number(it.look?.way) / 2, top = Number(it.look?.high);
  const low = it.id === 'portagem-door', turrets = !low && year === 1570;
  const foot = under(ground, [-W, -d, W, 0]), spring = top - half, floor = low ? h - .24 : top + .68;
  const eaves = low ? floor : h - 1.65, way = { u: 0, half, y0: foot, spring, rise: half };
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s);
    kit.material = 'rough';
    f.wall(-W, W, foot, floor, [way], [16, 8, 4][detail], { depth: s > 0 ? d : 0, reveal: 'stoneDark' });
    if (detail < 2) { kit.material = 'stoneOld'; f.surround(way, .42, .11, detail === 0 ? 16 : 8, true); }
    if (detail === 0) {
      // Slightly recessed joints between the facing stones on both sides of the arch.
      for (let i = 0; i < 17; i++) {
        const a = i * Math.PI / 17 + .004, b = (i + 1) * Math.PI / 17 - .004;
        const p = (t: number, r: number) => f.at(r * Math.cos(t), spring + r * Math.sin(t), .122);
        kit.material = i % 4 === 1 ? 'stoneOld' : 'stone';
        kit.quad(p(a, half), p(b, half), p(b, half + .42), p(a, half + .42), v3(0, 0, s));
      }
      for (const k of [-1, 1]) {
        const x = k * (half + .21);
        kit.material = 'stone';
        for (let y = spring - .43; y > foot; y -= .43) f.block(x - .21, x + .21, y, y + .41, .105, .13);
        f.block(x - .29, x + .29, spring - .15, spring + .04, 0, .23);
      }
    }
    if (low) continue;
    kit.material = 'plaster';
    if (turrets && s > 0) {
      // A short covered gallery between the two shafts.
      f.panel(-W, W, floor, eaves, 0);
      kit.material = 'timber';
      if (detail < 2) for (let i = -4; i <= 4; i++) f.block(i * .68 - .065, i * .68 + .065, floor, eaves, 0, .15);
      if (detail < 2) for (const y of [floor, eaves - .2]) f.block(-W, W, y, y + .2, 0, .19);
    } else {
      const centres = [-W * .42, W * .42];
      pierced(f, -W, W, floor, eaves, [centres.map(x => hole(x, 1, floor + .68, floor + 2.12, 0))], detail,
        { back: turrets ? 'timber' : 'glass', trim: 'stone', w: .16 });
      if (detail === 0) for (const x of centres) {
        kit.material = 'stoneOld';
        f.block(x - .7, x + .7, floor + .46, floor + .63, 0, .24);
        kit.material = 'timber';
        f.block(x - .035, x + .035, floor + .68, floor + 2.12, -.16, .01);
        f.block(x - .5, x + .5, floor + 1.6, floor + 1.66, -.16, .01);
      }
    }
    string(f, -W, W, floor - .14, detail, { m: 'stone' });
  }
  kit.material = low ? 'rough' : 'plaster';
  for (const s of [-1, 1]) facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, eaves, 0);
  if (low) {
    kit.material = 'stoneOld';
    facade(kit, 0, 0, 0, 1).block(-W - .09, W + .09, h - .24, h, -d - .11, .11);
    facade(kit, 0, -d, 0, -1).panel(-W - .09, W + .09, h - .24, h, .11);
    return;
  }
  tiled(kit, [-W, -d, W, 0], eaves, h, 'x', detail, { wall: 'plaster' });
  if (turrets) for (const x of [-3.96, 3.96]) {
    const z = .35, n = [16, 10, 6][detail], lip = h - .33;
    kit.material = 'rough';
    turned(kit, x, z, [[1.12, foot], [1.12, lip]], n);
    if (detail < 2) {
      kit.material = 'stoneOld';
      turned(kit, x, z, [[1.13, lip - .35], [1.25, lip - .17], [1.25, lip]], n);
      for (const y of [3.7, 7.6]) {
        kit.material = 'stoneDark';
        facade(kit, x, z + 1.12, 0, 1).block(-.085, .085, y, y + .61, -.08, .015);
      }
    }
    kit.material = 'tile';
    turned(kit, x, z, [[1.33, lip], [0, h + 1.42]], n);
  }
};

/**
 * The Arco da Alegria as the survey of about 1775 draws it: one tall round arch in a plain wall, a small barred window by either side of
 * its crown, a row of urns on the ledge and in their midst a little open temple under a dome; before it a forecourt between two lower
 * walls with urns too, the one on the river's side with a door. size: across, thick, up to the tip of the dome.
 */
const alegriaArch: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, half = 2.15, crown = 7.6, ledge = 9.2, low = 6.5, out = 7.5, thick = 0.7, box: Box = [-W, -d, W, out], foot = under(ground, box);
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s), way = hole(0, half * 2, foot, crown);
    kit.material = 'white';
    if (detail === 0) f.wall(-W, W, foot, ledge, [way], 12, { depth: s > 0 ? d : 0.02, reveal: 'stone' });
    else { const y = crown - half * 0.3; f.panel(-W, -half, foot, ledge, 0); f.panel(half, W, foot, ledge, 0); f.panel(-half, half, y, ledge, 0); if (s > 0) for (const k of [-1, 1]) facade(kit, k * half, -d / 2, -k, 0).panel(-d / 2, d / 2, foot, y, 0); }
    if (detail < 2) {
      hood(f, way, 0.42, 0.1, detail, 'stone', true);
      kit.material = 'stone'; for (const k of [-1, 1]) { f.block(k < 0 ? -half - 0.55 : half - 0.02, k < 0 ? -half + 0.02 : half + 0.55, crown - half - 0.3, crown - half, 0, 0.2); f.block(k < 0 ? -half - 0.5 : half - 0.02, k < 0 ? -half + 0.02 : half + 0.5, foot, 0.9, 0, 0.16); }
      for (const k of [-1, 1]) { const q = hole(k * (W + half + 0.4) / 2, 0.75, crown - 1.6, crown - 0.5, 0); kit.material = 'dark'; f.fill(q, 0.05, 2); if (detail === 0) { kit.material = 'iron'; for (const y of [0.25, 0.5, 0.75]) f.block(q.u - 0.4, q.u + 0.4, q.y0 + y * 1.1 - 0.02, q.y0 + y * 1.1 + 0.02, 0.05, 0.09); } }
    }
  }
  kit.material = 'white'; for (const s of [-1, 1]) facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, ledge, 0);
  const cap = (b: Box, y: number) => { kit.material = 'stone'; swept(kit, rect(...b), detail === 2 ? [[0, y - 0.3], [0.2, y]] : [[0, y - 0.38], [0.1, y - 0.3], [0.12, y - 0.16], [0.28, y - 0.08], [0.28, y]]); };
  cap([-W, -d, W, 0], ledge);
  kit.material = 'stoneOld';
  for (let k = 0; k < 8; k++) if (k !== 3 && k !== 4) urn(kit, -W + 0.35 + k * (w - 0.7) / 7, ledge, -d / 2, 1.15, detail);
  // the little temple: four posts, a ledge, a dome and its spike; a figure within
  const m = -d / 2, r = 0.8, t0 = ledge + 0.55, t1 = t0 + 2;
  kit.material = 'stone'; swept(kit, rect(-r - 0.2, m - 0.6, r + 0.2, m + 0.6), [[0, ledge - 0.05], [0, t0]]);
  for (const x of [-r, r]) for (const z of [-0.42, 0.42]) { if (detail === 2) continue; turned(kit, x, m + z, [[0.15, t0], [0.1, t0 + 0.15], [0.1, t1 - 0.15], [0.15, t1]], detail === 0 ? 6 : 4); }
  if (detail === 2) swept(kit, rect(-r, m - 0.42, r, m + 0.42), [[0, t0], [0, t1]]);
  else { kit.material = 'stoneOld'; turned(kit, 0, m, [[0.26, t0], [0.2, t0 + 0.7], [0.27, t0 + 1.05], [0.1, t0 + 1.25], [0.14, t0 + 1.45], [0, t0 + 1.6]], 6); }
  kit.material = 'stone'; swept(kit, rect(-r - 0.15, m - 0.57, r + 0.15, m + 0.57), [[0, t1], [0.12, t1 + 0.12], [0.12, t1 + 0.22]]);
  if (detail === 2) turned(kit, 0, m, [[r * 0.8, t1 + 0.2], [0.1, t1 + 1.05], [0, h]], 4);
  else turned(kit, 0, m, [[r * 0.8, t1 + 0.2], [r * 0.7, t1 + 0.62], [r * 0.35, t1 + 0.95], [0.08, t1 + 1.05], [0.05, h - 0.5], [0.12, h - 0.35], [0, h]], detail === 0 ? 10 : 6);
  // the forecourt's walls
  for (const s of [-1, 1]) {
    const b: Box = s < 0 ? [-W, -0.02, -W + thick, out] : [W - thick, -0.02, W, out];
    for (const [f, a, door] of [[facade(kit, s * (W - thick), out / 2, -s, 0), out / 2, s > 0], [facade(kit, s * W, out / 2, s, 0), out / 2, false], [facade(kit, s * (W - thick / 2), out, 0, 1), thick / 2, false]] as const) {
      kit.material = 'plaster'; f.panel(-a, a, foot, low, 0);
      if (door && detail < 2) { const y = f.at(-1.4, 0, 0.6), g = ground(y.x, y.z); kit.material = 'stone'; f.block(-2.05, -0.75, g - 0.6, g + 2.35, 0, 0.08); kit.material = 'door'; f.fill(hole(-1.4, 1, g - 0.6, g + 2.2, 0), 0.11, 2); }
    }
    cap(b, low);
    kit.material = 'stoneOld'; for (const z of [0.9, out / 2 + 0.4, out - 0.4]) urn(kit, s * (W - thick / 2), low, z, 1.15, detail);
  }
};

/**
 * The pillory of the Praça, as the copy of 1984 has it (photographs, library/coimbra/photos/blog/commons-pelourinho-*): three square steps, a plain round
 * shaft with one shallow ring and no capital, four long iron arms with hooked ends, and over it on one stem a sphere of flat bands between scrolls, a flag
 * with two tails and a star cut out of it for a vane, its arrow, and the cross of Christ. The architect drew the copy from old drawings and the smith took the iron from the first one. 'plain': before the king's
 * new charter of 1516, without sphere, vane and cross. size: across the lowest step, the same, up to the tip.
 */
const squarePillory = (kit: MeshKit, it: Parameters<Builder>[1], ground: Parameters<Builder>[2], detail: Detail, plain: boolean) => {
  const [w, d] = it.size, z = -d / 2, r = w / 2, feet = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => ground(x * r, z + y * r)), low = Math.min(...feet) - 0.4, step = 0.2;
  // the steps stand on the land as it is drawn: on a slope the lowest of them still shows at its upper corner
  const base = Math.max(feet.reduce((a, b) => a + b) / 4, Math.max(...feet) - 0.1), h = base + it.size[2], y = base + 3 * step, top = plain ? h - 0.05 : h - 2.1, at = (x: number, up: number, deep = 0) => v3(x, up, z + deep), square = (x: number): [number, number][] => rect(-x, z - x, x, z + x);
  kit.material = 'stoneOld';
  for (let k = 0; k < 3; k++) if (detail < 2 || !k) swept(kit, square(r * (1 - k * 0.27)), [[0, k ? base + k * step - 0.02 : low], [0, base + (detail === 2 ? 3 : k + 1) * step]]);
  kit.material = 'stone';
  turned(kit, 0, z, [[0.24, y - 0.02], [0.22, top - 0.55], [0.245, top - 0.53], [0.235, top], [0, top + 0.01]], detail === 0 ? 14 : detail === 1 ? 8 : 5);
  kit.material = 'iron';
  if (detail === 2) { if (!plain) kit.beam(at(0, top), at(0, h), 0.06, 0.06, v3(0, 0, 1)); return; }
  const arm = top - 0.12, n = detail === 0 ? 7 : 3;
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2, out = (t: number, up: number) => at(Math.cos(a) * t, up, Math.sin(a) * t);
    rod(kit, [out(0.2, arm), ...Array.from({ length: n + 1 }, (_, i) => { const e = i / n * Math.PI; return out(1.07 - Math.cos(e) * 0.12, arm - Math.sin(e) * 0.14 + (i === n ? 0.03 : 0)); })], 0.023, 0.023, v3(-Math.sin(a), 0, Math.cos(a)));
  }
  if (plain) return;
  // the iron over it, off the photographs: the head of the shaft measures the rest
  const ball = top + 0.74, R = 0.22, flag = top + 1.3, k = detail === 0 ? 14 : 6, stem = v3(0, 0, 1);
  kit.beam(at(0, top - 0.02), at(0, h - 0.46), 0.045, 0.045, stem);
  // the sphere: flat bands lying level, two more upright, a scroll to each side over it and under it
  const strip = (p: (e: number, s: number) => V3, out: (e: number) => V3) => { for (let i = 0; i < k; i++) { const e = i * 2 * Math.PI / k, f = (i + 1) * 2 * Math.PI / k, m = out((e + f) / 2); for (const s of [1, -1]) kit.quad(p(e, -1), p(f, -1), p(f, 1), p(e, 1), m.clone().multiplyScalar(s)); } };
  for (const a of detail === 0 ? [-50, -25, 0, 25, 50] : [0]) { const c = (s: number) => (a * Math.PI / 180) + s * 0.07; strip((e, s) => at(Math.cos(e) * Math.cos(c(s)) * R, ball + Math.sin(c(s)) * R, Math.sin(e) * Math.cos(c(s)) * R), (e) => v3(Math.cos(e), Math.tan(a * Math.PI / 180), Math.sin(e))); }
  for (const q of [0, 1]) strip((e, s) => q ? at(s * 0.018, ball + Math.sin(e) * R, Math.cos(e) * R) : at(Math.cos(e) * R, ball + Math.sin(e) * R, s * 0.018), (e) => q ? v3(0, Math.sin(e), Math.cos(e)) : v3(Math.cos(e), Math.sin(e), 0));
  if (detail === 0) for (const s of [-1, 1]) for (const q of [-1, 1]) rod(kit, Array.from({ length: 8 }, (_, i) => { const e = -Math.PI / 2 + i / 7 * Math.PI * 1.6, c = 0.06 * (1 - i * 0.05); return at(q * (0.055 + Math.cos(e) * c), ball + s * (R + 0.065 + Math.sin(e) * c)); }), 0.007, 0.018, stem);
  // the flag: one sheet with two tails and a star cut out of it, bolted to the stem; two bent bars meet before it in an arrow
  sheet(kit, z, [[0, 0.18], [0.56, 0.17], [0.38, 0.03], [0.44, 0], [0.38, -0.03], [0.56, -0.2], [0, -0.18]].map(([u, y]) => [u, flag + y]), 0.012, detail === 0 ? Array.from({ length: 12 }, (_, i) => { const e = i * Math.PI / 6 + Math.PI / 2, c = i % 2 ? 0.05 : 0.095; return [0.19 + Math.cos(e) * c, flag + Math.sin(e) * c]; }) : undefined);
  for (const s of [-1, 1]) rod(kit, (detail === 0 ? [[0, 0.17], [-0.05, 0.165], [-0.11, 0.125], [-0.17, 0.05], [-0.23, 0.015], [-0.3, 0]] : [[0, 0.17], [-0.3, 0]]).map(([u, up]) => at(u, flag + s * up)), 0.017, 0.007, stem);
  sheet(kit, z, [[-0.42, 0], [-0.29, 0.06], [-0.32, 0], [-0.29, -0.06]].map(([u, y]) => [u, flag + y]), 0.012);
  // the cross of Christ: four equal arms, each opening into a straight edge
  const c = h - 0.23, A = 0.028, B = 0.11, E = 0.23, F = 0.15;
  sheet(kit, z, ([[A, A], [F, A], [E, B], [E, -B], [F, -A], [A, -A], [A, -F], [B, -E], [-B, -E], [-A, -F], [-A, -A], [-F, -A], [-E, -B], [-E, B], [-F, A], [-A, A], [-A, F], [-B, E], [B, E], [A, F]] as const).map(([u, y]) => [u, c + y]), 0.016);
};
/** A bent rod in one plane, its joints mitred: `side`, across the plane; `a`, half its thickness in the plane, `b` across it. */
function rod(kit: MeshKit, line: V3[], a: number, b: number, side: V3) {
  const ring = line.map((p, i) => {
    const t = new THREE.Vector3().subVectors(line[Math.min(i + 1, line.length - 1)], line[Math.max(i - 1, 0)]).normalize(), u = t.cross(side).normalize().multiplyScalar(a), w = side.clone().multiplyScalar(b);
    return [p.clone().sub(u).sub(w), p.clone().add(u).sub(w), p.clone().add(u).add(w), p.clone().sub(u).add(w)];
  });
  for (let i = 1; i < ring.length; i++) kit.loft(ring[i - 1], ring[i], [i === 1, i === ring.length - 1]);
}
/** A cut sheet of iron in the plane of a post, seen from both sides: its outline as [across, height], the post at z, and a hole in it. */
function sheet(kit: MeshKit, z: number, line: number[][], half: number, inner?: number[][]) {
  const v = (list: number[][]) => list.map(([u, y]) => new THREE.Vector2(u, y)), all = [...line, ...(inner ?? [])], faces = THREE.ShapeUtils.triangulateShape(v(line), inner ? [v(inner)] : []);
  for (const s of [1, -1]) for (const [a, b, c] of faces) kit.tri(v3(all[a][0], all[a][1], z + s * half), v3(all[b][0], all[b][1], z + s * half), v3(all[c][0], all[c][1], z + s * half), v3(0, 0, s));
  for (const [ring, sign] of [[line, 1], [inner ?? [], -1]] as const) {
    const turn = Math.sign(ring.reduce((n, p, i) => { const q = ring[(i + 1) % ring.length]; return n + p[0] * q[1] - q[0] * p[1]; }, 0)) * sign;
    for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; kit.quad(v3(p[0], p[1], z - half), v3(q[0], q[1], z - half), v3(q[0], q[1], z + half), v3(p[0], p[1], z + half), v3((q[1] - p[1]) * turn, (p[0] - q[0]) * turn, 0)); }
  }
}

/** The town's pillory: three steps, a tall smooth column, four bent iron arms under its head and a vane. size: across the lowest step, the same, up to the tip of the vane's cross. */
const pillory: Builder = (kit, it, ground, detail) => {
  if (it.look?.state) return squarePillory(kit, it, ground, detail, it.look.state === 'plain');
  const [w, d, h] = it.size, z = -d / 2, r = w / 2, n = 8, low = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => ground(x * r, z + y * r))) - 0.5, col = h - 2.3, step = 0.26;
  kit.material = 'stoneOld';
  const y = 3 * step;
  if (detail === 2) { swept(kit, ngon(0, z, r * 0.8, 6), [[0, low], [0, y]]); kit.material = 'stone'; turned(kit, 0, z, [[0.4, y], [0.25, y + col], [0, y + col + 0.5]], 4); return; }
  for (let k = 0; k < 3; k++) swept(kit, ngon(0, z, r * (1 - k * 0.24), n, Math.PI / 8), [[0, k ? k * step - 0.02 : low], [0, (k + 1) * step]]);
  kit.material = 'stone';
  swept(kit, rect(-0.45, z - 0.45, 0.45, z + 0.45), [[0, y - 0.02], [0, y + 0.6]]);
  turned(kit, 0, z, [[0.42, y + 0.6], [0.42, y + 0.75], [0.3, y + 0.9], [0.24, y + col * 0.6], [0.22, y + col - 0.6], [0.32, y + col - 0.45], [0.38, y + col - 0.1], [0.38, y + col + 0.1], [0.2, y + col + 0.35], [0, y + col + 0.5]], detail === 0 ? 12 : 8);
  kit.material = 'iron'; kit.beam(v3(0, y + col + 0.3, z), v3(0, h, z), 0.07, 0.07, v3(0, 0, 1));
  // the vane, all of sheet iron: a sphere of hoops, a flag over it, the cross of Christ on top (Loureiro II, 1964, p. 382)
  const s0 = h - 0.8, hoop = (at: (c: number, s: number) => ReturnType<typeof v3>, out: ReturnType<typeof v3>) => { const k = detail === 0 ? 8 : 5; for (let i = 0; i < k; i++) { const a = i * 2 * Math.PI / k, b = (i + 1) * 2 * Math.PI / k; kit.beam(at(Math.cos(a), Math.sin(a)), at(Math.cos(b), Math.sin(b)), 0.045, 0.045, out); } };
  hoop((c, s) => v3(c * 0.2, s0 + s * 0.2, z), v3(0, 0, 1)); hoop((c, s) => v3(0, s0 + s * 0.2, z + c * 0.2), v3(1, 0, 0)); hoop((c, s) => v3(c * 0.2, s0, z + s * 0.2), UP);
  kit.beam(v3(0.03, h - 0.39, z), v3(0.75, h - 0.39, z), 0.34, 0.03, v3(0, 0, 1), [true, true]);
  kit.beam(v3(-0.18, h - 0.1, z), v3(0.18, h - 0.1, z), 0.08, 0.04, v3(0, 0, 1), [true, true]);
  const top = y + col + 0.05, m = detail === 0 ? 6 : 3;
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 4, p = (t: number) => { const e = t * Math.PI * 0.95; return v3(Math.cos(a) * (0.3 + (1 - Math.cos(e)) * 0.48), top + Math.sin(e) * 0.42 - t * t * 0.28, z + Math.sin(a) * (0.3 + (1 - Math.cos(e)) * 0.48)); };
    for (let i = 0; i < m; i++) kit.beam(p(i / m), p((i + 1) / m), 0.07, 0.07, UP);
  }
};

/** The small chapel by the bridge's tower: one room under a tiled gable, its altar behind an open arch on two columns up a few steps, a door in its side, a bell cote at the back. */
const portagemChapel: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, eaves = h * 0.72, foot = under(ground, [-W, -d, W, 1]), f = facade(kit, 0, 0, 0, 1), way = hole(0, Math.min(2.6, w - 1.7), 0.02, eaves - 0.35), deep = 1.5;
  kit.material = 'white';
  if (detail === 0) f.wall(-W, W, foot, eaves, [way], 10, { depth: deep, reveal: 'white', back: 'plaster' }); else { f.panel(-W, W, foot, eaves, 0); kit.material = 'stoneDark'; f.fill(way, 0.05, 5); }
  hood(f, way, 0.28, 0.12, detail, 'stone', false);
  if (detail === 0) {
    kit.material = 'stone'; for (const s of [-1, 1]) { const p = f.at(s * (way.half - 0.12), 0, -0.2); turned(kit, p.x, p.z, [[0.24, way.y0], [0.24, way.y0 + 0.2], [0.14, way.y0 + 0.32], [0.13, way.spring - 0.35], [0.22, way.spring - 0.1], [0.22, way.spring]], 8); }
    // the altar and its cross
    kit.material = 'stone'; f.block(-0.75, 0.75, way.y0, way.y0 + 1, -deep, -deep + 0.55); kit.material = 'timber'; latin(kit, 0, -deep + 0.2, way.y0 + 1, 1.1, detail, 0);
  }
  flight(f, 0, way.half + 0.2, 0, ground, detail, { landing: 0.35 });
  kit.material = 'white';
  for (const s of [-1, 1]) { const g = facade(kit, s * W, -d / 2, s, 0); kit.material = 'white'; g.panel(-d / 2, d / 2, foot, eaves, 0); if (s > 0 || detail === 2) continue; const u = d * 0.22, p = g.at(u, 0, 0.6), y = Math.max(0, ground(p.x, p.z)); if (y - ground(p.x, p.z) > 1.2) continue; kit.material = 'stone'; g.block(u - 0.6, u + 0.6, y - 0.1, y + 2.15, 0, 0.08); kit.material = 'door'; g.fill(hole(u, 0.9, y - 0.05, y + 2, 0), 0.11, 2); flight(g, u, 0.6, y, ground, detail, { landing: 0.3 }); }
  kit.material = 'white'; facade(kit, 0, -d, 0, -1).panel(-W, W, foot, eaves, 0);
  tiled(kit, [-W, -d, W, 0], eaves, h, 'z', detail, { wall: 'white' });
  if (detail < 2) { kit.material = 'white'; const b: Box = [-0.55, -d + 0.02, 0.55, -d + 0.5], y0 = h - 0.7, y1 = h + 1.1; for (const s of [1, -1]) { const g = facade(kit, 0, s > 0 ? b[3] : b[1], 0, s); kit.material = 'white'; g.wall(-0.55, 0.55, y0, y1, [hole(0, 0.55, y0 + 0.75, y1 - 0.25)], 6, { depth: 0.24, reveal: 'stone' }); } kit.material = 'white'; for (const s of [-1, 1]) facade(kit, s * 0.55, (b[1] + b[3]) / 2, s, 0).panel(-0.24, 0.24, y0, y1, 0); kit.material = 'stone'; swept(kit, rect(...b), [[0, y1], [0.1, y1 + 0.08], [0, y1 + 0.4]]); }
};

/**
 * The little chapel of Santo António da Estrela, made in what was left of the gate of Belcouce, as the street's survey draws it: a narrow front between the stumps of the
 * gate's walls, a round doorway, over it a small window, beside it a smaller one, one slope of roof falling to the right with a cross on it, a knob on the left stump.
 * size: across with the stumps, deep, up to the roof's high side.
 */
const estrelaChapel: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, low = h * 0.7, mid = 4.1, foot = under(ground, [-W, -d, W, 0]), f = facade(kit, 0, 0, 0, 1), way = hole(0.45, 1.8, 0, 3.7);
  kit.material = 'plaster'; pierced(f, -W, W, foot, mid, [[way]], detail, { back: 'door', reveal: 'stone', depth: 0.3 });
  kit.material = 'plaster'; pierced(f, -W, W, mid, low, [[hole(0.45, 0.5, 4.7, 5.8)]], detail);
  hood(f, way, 0.24, 0.1, detail, 'stone', true);
  if (detail < 2) { kit.material = 'dark'; f.fill(hole(-1.35, 0.42, 1.3, 2.3, 0), 0.04, 2); }
  flight(f, way.u, 1.1, 0, ground, detail, { landing: 0.35 });
  kit.material = 'plaster'; for (const s of [-1, 1]) facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, s < 0 ? h : low, 0); facade(kit, 0, -d, 0, -1).panel(-W, W, foot, low, 0);
  leanTo(kit, [-W, -d, W, 0], 'r', low, h, detail, { over: 0.2, wall: 'plaster' });
  // the stumps of the gate on either side
  kit.material = 'rough'; for (const [x0, x1, top] of [[-W - 0.25, -W + 0.4, h + 0.35], [W - 0.75, W + 0.25, low - 0.3]]) swept(kit, rect(x0, -1.1, x1, 0.25), [[0, foot], [0, top]]);
  if (detail === 2) return;
  kit.material = 'stone'; turned(kit, -W + 0.08, -0.42, [[0.24, h + 0.3], [0.12, h + 0.5], [0.24, h + 0.75], [0.1, h + 0.95], [0.15, h + 1.1], [0, h + 1.25]], 6);
  latin(kit, 0.1, -0.35, h - (h - low) * 0.52, 1.2, detail, 0);
};

export const COURACA: Record<string, Builder> = { estrelaBay, archHouse, alegriaArch, pillory, portagemChapel, estrelaChapel };
