import type { Builder } from '../build.ts';
import { DOWN, facade, v3 } from './medievalKit.ts';
import { hole, hood, under } from './medievalParts.ts';

/**
 * The gate of Santa Margarida across the far end of Rua da Sofia: sites/coimbra-timeline/dossiers/porta-de-santa-margarida/README.md. The front looks down the street into the town, x runs to the
 * colleges on the east. look.way, look.high: the opening's width and crown; look.shift: how far it stands from the middle to the east. look.state 'wall' (Hoefnagel, about 1566): a plain
 * rendered wall with a sloping coping, one opening by the last house on the east, its leaf standing open. 'arch' (1700 on): the great arch of the archivist of 1867; no picture of it is known, its form is a guess.
 */
export const sofiaGate: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, W = w / 2, half = Number(it.look?.way) / 2, crown = Number(it.look?.high), u = Number(it.look?.shift ?? 0), arch = it.look?.state === 'arch', foot = under(ground, [-W, -d, W, 0]);
  const wall = arch ? 'stoneOld' : 'plaster', n = detail === 2 ? 4 : arch ? 14 : 8, top = arch ? h - 0.45 : h - 0.35, o = (x: number) => hole(x, half * 2, foot, crown);
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s), a = o(u * s); kit.material = wall; f.wall(-W, W, foot, top, [a], n, { depth: s > 0 ? d : 0, reveal: arch ? 'stoneDark' : 'stoneOld' });
    if (detail === 2) continue;
    hood(f, a, arch ? 0.55 : 0.28, arch ? 0.12 : 0.05, detail, arch ? 'stone' : 'stoneOld', true); kit.material = 'stone';
    if (!arch) continue;
    for (const x of [-half - 0.42, half + 0.42]) f.block(a.u + x - 0.5, a.u + x + 0.5, a.spring - 0.16, a.spring + 0.16, 0, 0.24);
    f.block(-0.3, 0.3, crown - 0.1, crown + 0.85, 0, 0.24); f.block(-W, W, top - 0.28, top, 0, 0.2);
  }
  for (const s of [-1, 1]) { kit.material = wall; facade(kit, s * W, -d / 2, s, 0).panel(-d / 2, d / 2, foot, top, 0); }
  if (arch) { kit.material = 'stone'; kit.box(0, -d / 2, top, h, W, d / 2 + (detail === 2 ? 0 : 0.28), [true, true]); }
  else {
    // the coping falls to both sides
    const e = detail === 2 ? 0 : 0.12, p = (x: number, y: number, z: number) => v3(x, y, z); kit.material = 'tileOld';
    kit.quad(p(-W, top, e), p(W, top, e), p(W, h, -d / 2), p(-W, h, -d / 2), v3(0, 1, 1)); kit.quad(p(-W, top, -d - e), p(W, top, -d - e), p(W, h, -d / 2), p(-W, h, -d / 2), v3(0, 1, -1));
    for (const s of [-1, 1]) kit.tri(p(s * W, top, e), p(s * W, top, -d - e), p(s * W, h, -d / 2), v3(s, 0, 0)); if (e) for (const [a, b] of [[0, e], [-d - e, -d]]) kit.quad(p(-W, top, a), p(W, top, a), p(W, top, b), p(-W, top, b), DOWN);
  }
  // the leaves stand open inside, against the wall of the passage
  if (detail < 2 && !arch) { const q = o(u), y = ground(u, 0.6) + 0.06; kit.material = 'door'; kit.box(u - half - 0.06, 0.75, y, q.spring + q.rise * 0.6, 0.06, 0.72, [true, true]); }
};
export const SOFIA_GATE_KINDS: Record<string, Builder> = { sofiaGate };
