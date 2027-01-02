import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { ANCHORS, FAR, GRAIN, LAYERS, LandChart, dressedGround, heathShare, paintLayer, sandstoneAt } from '../lib/looks/ground.ts';
import { cutUniforms, cutsOf, groundCuts, layCuts } from '../lib/looks/groundCuts.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { terrainLevels } from '../lib/town/monuments/collegeLevels.ts';
import { HOME, nearTiles } from '../lib/coimbra.ts';
import { LINES, withLine } from '../lib/dryGrass.ts';
import { AERIAL_DETAIL, COMMON, LAMP_FRAGMENT } from '../src/world3d/map/shaders/common.ts';
import { CONTACT_GLSL } from '../src/world3d/map/groundContact.ts';
import { wetGlsl } from '../src/world3d/map/screenMirror.ts';

// The land close by (lib/looks/ground.ts): the places it needs in the engine's shader, its patterns, its chart of the land.

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const engine = read('../src/world3d/map/materials.ts'), shader = engine.slice(engine.indexOf('const GROUND_FRAGMENT'), engine.indexOf('/** Reset missing attributes'));

test('only snapshots before the first court omit all later terrain cuts', () => {
  const body = shader.slice(shader.indexOf('`') + 1, shader.lastIndexOf('`'));
  for (const level of ['low', 'medium', 'high'] as const) {
    const full = dressedGround(body, level)!;
    const early = dressedGround(body, level, 100)!;
    assert.equal(full.split('discard').length, 2, 'one way out for all the cuts');
    assert.equal(full.split('if (leftOut(').length, 2);
    assert.doesNotMatch(early, /leftOut|discard|uCut/);
    assert.equal(early, dressedGround(body, level, 1000));
    for (const year of [1090, 1185, 1660, 2026]) assert.equal(full, dressedGround(body, level, year));
    const tail = 'vec4 lie = texture2D';
    assert.equal(early.slice(early.indexOf(tail)), full.slice(full.indexOf(tail)));
  }
});

test('the shader leaves out the ground inside the cuts of the year and nowhere else', () => {
  const uniforms = cutUniforms(), single = Math.fround;
  // what leftOut() does with these uniforms on the card
  const leftOut = (east: number, south: number, y: number) => {
    const { uCutCount, uCutsIn, uCuts } = uniforms, all = uCutsIn.value;
    if (Math.abs(east - all.x) > all.z || Math.abs(south - all.y) > all.w) return false;
    const { data, width } = uCuts.value.image, texel = (i: number, k: number) => data.subarray((i * width + k) * 4, (i * width + k) * 4 + 4);
    return Array.from({ length: uCutCount.value }, (_, i) => [0, 1, 2].map((k) => texel(i, k))).some(([middle, a, b]) => {
      const x = single(single(east) - middle[0]), z = single(single(south) - middle[1]);
      return single(y) >= middle[2] && [...a].every((v, k) => v * x + b[k] * z < 1);
    });
  };
  assert.deepEqual([100, 1000, 1090, 1185, 1540, 1660, 1880, 1934, 2026].map((year) => cutsOf(year).length), [0, 0, 1, 3, 19, 37, 33, 61, 145]); // (two of 1934 are the eastern corner of the market, its broad steps and the landing inside the upper entrance, marketYard.ts) (fourteen of 2026 are the yard of the old belfry, bellCuts) (two of 1934 and 2026 are the pavement before the long house of the avenue, navarroCuts) (one of 2026 is the yard of the blue house on Rua Guilherme Gomes Fernandes, gableYard.ts) (one of 2026 is the sunken yard of Rua Mendes dos Remédios 18, mendesCuts) (one of 2026 is the terrace behind the Arco de Almedina, almedinaTerrace.ts) (four of 2026 are the Escadas de Montarroio, their pavement and that of the range beside them, montarroioStepsCuts) (one of 1934 and 2026 is the terrace of the water reservoir under the Couraça de Lisboa, reservoirCuts) (1934 with the garden wedge at the Portagem, wedgeCuts) (five of 2026 are the two sunken yards and the side lane of Rua Augusto Matos, augustoStreetCuts) (five of 2026 are the sunk gardens of Rua Guerra Junqueiro, one the drive of Rua Coelho da Rocha 194, three are in Travessa Salgueiro Maia: a sunk garden and the low ground under the turning place, augustoCuts) (two of 2026 are the sunken yards of the corner house at Rua Padre Manuel da Nóbrega, gulbenkianCuts) (one of 2026 is the sunk garden before the house 2233 in Rua Diogo Castilho, castilhoCuts, two are of planchardCuts, and almeidaCuts has fifteen by now) (one of 2026 before nos 16-24 of Largo da Sé Velha, velhaCuts) (five of 2026 in Rua da Coutada, two at the garages and three under the stair of nº 14, coutadaCuts) (one of 2026 under the roadway at the head of the bridge, bridgeWayCuts) eight of 1934 lie under the yard and the bank of the market (marketCuts); the 56th of 2026 is the yard with the steps in Rua Guilherme Gomes Fernandes (gableCuts), the last four the pavement before two houses of Rua António José de Almeida (almeidaCuts)
  for (const year of [1000, 1185, 1540, 1660, 1880, 1934, 2026]) {
    layCuts(uniforms, year);
    assert.equal(uniforms.uCutCount.value, cutsOf(year).length);
    for (const cut of groundCuts) {
      const top = Math.max(cut.above, 0), [x, z] = [0, 1].map((k) => cut.ring.reduce((sum, p) => sum + p[k], 0) / 4), here = year >= cut.from && year < cut.to;
      if (here) assert.ok(leftOut(x, z, top + 0.01), `${year}: ${x}, ${z}`);
      // on both sides of every wall, a centimetre from it, and under the lowest height
      cut.ring.forEach(([ax, az], i) => {
        const [bx, bz] = cut.ring[(i + 1) % 4], long = Math.hypot(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2, side = Math.sign((bz - az) * (mx - x) - (bx - ax) * (mz - z));
        for (const by of [-0.01, 0.01]) for (const y of [top - 0.01, top + 0.01]) {
          const px = mx + (bz - az) / long * side * by, pz = mz - (bx - ax) / long * side * by;
          assert.equal(leftOut(px, pz, y), cutsOf(year).some((it) => inCut(it, px, pz, y, year)), `${year}: ${px}, ${pz}, ${y}`);
          if (here) assert.equal(inCut(cut, px, pz, y, year), by < 0 && y >= cut.above);
        }
      });
    }
  }
  // the walk goes by the same cuts
  for (const { from, x, z, c, s, boxes, inside } of terrainLevels) for (const { l, t, r, b } of boxes) {
    const u = (l + r) / 2, v = (t + b) / 2, east = x + c * u + s * v, south = z - s * u + c * v;
    assert.ok(inside(east, south) && cutsOf(from).some((it) => inCut(it, east, south, 200, from)));
  }
});

test('the land asks a card for no more uniforms than every card has', () => {
  // WebGL 2 promises 224 vectors and 16 textures to a fragment shader: over that the program may not build, and the land is gone.
  const parts: Record<string, string> = { COMMON, CONTACT_GLSL, LAMP_FRAGMENT, AERIAL_DETAIL, 'wetGlsl()': wetGlsl(), DETAIL: engine.slice(engine.indexOf('const DETAIL = '), engine.indexOf('/** Terrain tile with its ground raster')) };
  const whole = (source: string): string => source.replace(/\$\{([\w()]+)\}/g, (it, name) => name in parts ? whole(parts[name]) : it).replace(/^[ \t]*#include +<([\w./]+)>/gm, (_, name) => whole((THREE.ShaderChunk as Record<string, string>)[name] ?? '')).replace(/\/\/.*$/gm, '');
  const body = shader.slice(shader.indexOf('`') + 1, shader.lastIndexOf('`'));
  for (const year of [100, 2026]) {
    const source = whole(dressedGround(body, 'high', year)!);
    for (const name of Object.keys(parts)) assert.ok(!source.includes(`\${${name}}`), name);
    let vectors = 0, textures = 0;
    for (const [, type, names] of source.matchAll(/\buniform\s+(?:(?:highp|mediump|lowp)\s+)?(\w+)\s+([^;{]+);/g)) for (const name of names.split(',')) {
      const size = /\[\s*(.+?)\s*\]/.exec(name)?.[1] ?? '1';
      assert.match(size, /^\d+$/, `${name}: a length this test cannot read`);
      // (one that is only declared takes no place)
      if (type.includes('sampler')) textures += source.split(new RegExp(`\\b${/\w+/.exec(name)![0]}\\b`)).length > 2 ? Number(size) : 0; else vectors += Number(size) * Number(/^mat(\d)/.exec(type)?.[1] ?? 1);
    }
    assert.ok(vectors > 20 && vectors <= 128, `${year}: ${vectors} vectors`);
    assert.ok(textures > 8 && textures <= 16, `${year}: ${textures} textures`);
    assert.equal(source.includes('uniform highp sampler2D uCuts;'), year === 2026);
  }
});

test('the ground shader still has every place the land is put into', () => {
  for (const [name, anchor] of Object.entries(ANCHORS)) assert.equal(shader.split(anchor).length, 2, name);
  // … and what the new lines use of it
  for (const word of ['vec3 n = normalize(cross(', 'float greenish =', 'float warm =', 'float sandy =', 'float cutFace =', 'vec3 sunNormal =', 'float sunSeen =', 'varying vec3 vColor']) assert.ok(shader.includes(word), word);
  const tiles = read('../src/world3d/map/WorldTiles.ts');
  assert.match(tiles, /group\.name = `world \$\{key\}`/);
  assert.match(tiles, /setAttribute\('aShore'/);
  assert.match(tiles, /setAttribute\('aGround'/);
  assert.match(engine, /uMown: \{ value: 1 \}/);
});
test('the shader is put together once, with the summer colours under it or without', () => {
  const body = shader.slice(shader.indexOf('`') + 1, shader.lastIndexOf('`')), dry = withLine(body, LINES.ground)!;
  for (const source of [body, dry]) {
    const out = dressedGround(source)!;
    // PlaceMap shares the non-OPAQUE program with the blended overlays.
    assert.doesNotMatch(out, /\bOPAQUE\b|#include\s*<opaque_fragment>/);
    assert.ok(out.includes('uniform highp sampler2DArray uGrain'));
    assert.ok(out.indexOf('vec3 before = albedo') > out.indexOf(ANCHORS.colour));
    assert.equal(dressedGround(out), null, 'not twice');
  }
  assert.ok(dressedGround(dry)!.indexOf('vec3 before = albedo') > dressedGround(dry)!.indexOf(LINES.ground.add), 'the far land’s own colour is what goes over into it');
  for (const source of [body, dry]) assert.equal(dressedGround(source)!.split('float drySlope(').length, 2, 'the height of the plain is known, once');
  assert.equal(dressedGround('void main() {}'), null);
  const out = dressedGround(dry)!;
  assert.equal(out.split('{').length, out.split('}').length);
});
test('no name in it is a word GLSL keeps for itself (the card says so only in the browser)', () => {
  const kept = new Set('attribute varying coherent volatile restrict readonly writeonly resource patch sample subroutine common partition active asm class union enum typedef template this goto inline noinline public static extern external interface long short double half fixed unsigned superp input output filter sizeof cast namespace using smooth flat centroid layout invariant precise buffer shared'.split(' '));
  const out = dressedGround(shader.slice(shader.indexOf('`') + 1, shader.lastIndexOf('`')))!;
  for (const [, list] of out.matchAll(/\b(?:float|int|bool|vec[234]|mat[234]) ([a-zA-Z_][^;(){}]*)/g)) for (const part of list.split(',')) assert.ok(!kept.has(part.trim().split(/[ =]/)[0]), part.trim());
});
test('over the rim the land has the far land’s own colours', () => {
  const far = read('../lib/FarLand.ts');
  for (const [name, colour] of Object.entries(FAR)) assert.ok(far.includes(colour), `FarLand.ts has another colour for ${name}: change FAR in lib/looks/ground.ts too`);
  // … and lays its lights and darks the same way
  for (const line of ['vnoise(vPlace / 420.0) - 0.5', 'vnoise(vPlace / 34.0) - 0.5', '1.0 + 0.5 * fine + 0.18 * broad']) assert.ok(far.includes(line), line);
});
test('the patterns lie round the middle, meet themselves at the edges and have no broad lights of their own', () => {
  const n = GRAIN;
  // (the last plane of the scrub is its cushions, thinner the higher they are cut)
  const cushions = paintLayer('heath').filter((_, i) => i % 4 === 3);
  for (const cut of [0.4, 0.6, 0.8]) assert.ok(Math.abs(cushions.reduce((sum, v) => sum + (v > cut * 255 ? 1 : 0), 0) / n / n - heathShare(cut)) < 0.03, `cut at ${cut}`);
  LAYERS.forEach((name) => {
    const all = paintLayer(name), at = (x: number, y: number, c: number) => all[(y * n + x) * 4 + c];
    assert.equal(all.length, n * n * 4);
    for (let c = 0; c < 4; c++) {
      let sum = 0, inside = 0, over = 0;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) sum += at(x, y, c);
      if (name !== 'heath' || c < 3) assert.ok(Math.abs(sum / n / n / 255 - 0.5) < 0.1, `${name} ${c}: ${sum / n / n / 255}`);
      for (let i = 0; i < n; i++) { inside += Math.abs(at(200, i, c) - at(201, i, c)) + Math.abs(at(i, 300, c) - at(i, 301, c)); over += Math.abs(at(n - 1, i, c) - at(0, i, c)) + Math.abs(at(i, n - 1, c) - at(i, 0, c)); }
      assert.ok(over < inside * 1.6 + n, `${name} ${c}: a seam, ${over} against ${inside}`);
    }
    if (name === 'broad' || name === 'rock' || name === 'heath') return; // (rock and scrub come out only here and there)
    // an eighth of a pattern is as light as any other: laid many times over it makes no weave
    const means: number[] = [];
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { let sum = 0; for (let y = 0; y < n / 8; y++) for (let x = 0; x < n / 8; x++) sum += at(i * n / 8 + x, j * n / 8 + y, 0); means.push(sum / (n / 8) ** 2 / 255); }
    assert.ok(Math.max(...means) - Math.min(...means) < 0.12, `${name}: ${Math.min(...means)} … ${Math.max(...means)}`);
  });
});

/** a tile's land as two triangles a square, `size` across, h(x, y) in shares of the tile */
function sheet(size: number, h: (u: number, v: number) => number, cells = 8) {
  const position: number[] = [], height: number[] = [], index: number[] = [];
  for (let j = 0; j <= cells; j++) for (let i = 0; i <= cells; i++) { position.push(i / cells * size, 0, j / cells * size); height.push(h(i / cells, j / cells)); }
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) { const a = j * (cells + 1) + i; index.push(a, a + cells + 1, a + 1, a + 1, a + cells + 1, a + cells + 2); }
  return { position, height, index };
}
test('the chart knows how the land falls, across the tiles’ edges too, and how high it is over the water', () => {
  const chart = new LandChart(), size = 2445, metres = 1866;
  // a plane that rises to the east by 1 in 10, everywhere at the same height over the sea
  for (const { tile } of nearTiles()) { const { position, height, index } = sheet(size, (u) => 100 + (tile.x - HOME.x + u) * metres * 0.1); chart.lay(tile, size, position, height, index, chart.heights); }
  // … with a river along its western edge
  const river = sheet(size, () => 40, 2);
  chart.lay({ x: HOME.x - 1, y: HOME.y }, size, river.position.map((v, i) => i % 3 === 0 ? v * 0.1 : v), river.height, river.index, chart.water, true);
  chart.draw();
  const from = THREE.DataUtils.fromHalfFloat, at = (u: number, v: number) => { const m = Math.round((v + HOME.y - chart.y0) * 64) * chart.wide + Math.round((u + HOME.x - chart.x0) * 64); return { east: from(chart.lie[4 * m]), south: from(chart.lie[4 * m + 1]), level: from(chart.lie[4 * m + 2]), damp: from(chart.lie[4 * m + 3]), rim: chart.kind[4 * m] / 255 }; };
  for (const [u, v] of [[0.5, 0.5], [0, 0.4], [1, 0.75], [0.3, 0]]) { const p = at(u, v); assert.ok(Math.abs(p.east - 0.1) < 0.004 && Math.abs(p.south) < 0.004, `${u} ${v}: ${JSON.stringify(p)}`); }
  assert.ok(Math.abs(at(0.5, 0.5).level - 40) < 0.05);
  assert.ok(at(0.5, 0.5).rim > 0.95, 'the forum’s tile lies well inside');
  assert.equal(chart.kind[0], 0, 'and the corner outside');
  assert.ok(at(-0.88, 0.5).damp > at(0.5, 0.5).damp, 'damper by the river');
});
test('the chart of the banks knows the way to the water’s edge, on both its sides and over the tiles’ edges', () => {
  const chart = new LandChart(), size = 2445, metres = 40_075_016.7 * Math.cos(Math.atan(Math.sinh(Math.PI * (1 - 2 * (HOME.y + 0.5) / 2 ** 14)))) / 2 ** 14;
  // a river 200 m wide from north to south, its western bank 40 m east of the tile's edge, as a strip of faces; `off` is the way to the bank
  const west = 40 / metres * size, wide = 200 / metres * size, rows = 24, position: number[] = [], off: number[] = [], index: number[] = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i < 3; i++) { position.push(west + wide * i / 2, 0, j / rows * size); off.push(i === 1 ? 100 : 0); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i; index.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
  assert.equal(chart.banks(HOME, size, position, off, index), rows * 2, 'only the two banks, not the faces’ edges between them');
  const way = (east: number, south: number) => {
    const u = east / metres * 256 + (HOME.x - chart.x0) * 256, v = south / metres * 256 + (HOME.y - chart.y0) * 256, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, at = (a: number, b: number) => chart.shore[b * chart.shoreWide + a];
    return ((at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t - 128) / 4;
  };
  for (const [east, told] of [[40, 0], [30, 10], [15, 25], [38.5, 1.5], [50, -10], [240, 0], [252, 12], [262, 22]]) for (const south of [333, 900.4, 1500]) assert.ok(Math.abs(way(east, south) - told) < 0.4, `${east} m: ${way(east, south)}, not ${told}`);
  assert.ok(way(-12 + 20, 700) > 31, 'and far off nothing is known of it');
  // the same water again changes nothing
  const was = chart.shore.slice();
  chart.banks(HOME, size, position, off, index);
  assert.deepEqual(chart.shore, was);
});
test('limestone under the hill and over the river, sandstone east of it', () => {
  const forum = [1002, 371];
  for (const [x, y, red] of [[0, 0, 0], [-200, 200, 0], [-900, 700, 0], [600, 0, 1], [1500, 700, 1]]) assert.equal(Math.round(sandstoneAt(forum[0] + x, forum[1] + y)), red, `${x} ${y}`);
});
