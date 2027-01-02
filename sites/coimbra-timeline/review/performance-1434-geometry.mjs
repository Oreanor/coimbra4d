// Sample index ranges only. No driver, textures or rasterization. Run from repository root.
import fs from 'node:fs';
await import('../../../scripts/town/turn.mjs');
const { unpack } = await import('../../../lib/town/unpack.ts');
const { Builder, plotsOf } = await import('../../../lib/town/squares.ts');
const { geometryBytes } = await import('../../../lib/maps/format.ts');
const { TownView } = await import('../../../lib/town/TownView.ts');
const { standaloneUniforms } = await import('../../../src/world3d/map/simpleLit.ts');
const { PerspectiveCamera, Vector3, BufferGeometry } = await import('three');
const { VisibleRanges } = await import('../../../lib/visibleRanges.ts');
const town = await unpack(fs.readFileSync('public/today/town.json.gz')),
  ground = () => 40,
  plots = plotsOf(town),
  builder = new Builder(town, ground, plots);
const view = new TownView(
  { ...town, lighting: { lamps: [], electric: true } },
  standaloneUniforms(),
  ground,
  { lights: [], reader: { block: () => new Promise(() => {}) } },
);
try {
  for (const key of ['0/-8/4', '0/0/0', '0/-1/1']) {
    const { i, j, items, lines } = plots.get(key),
      gen = builder.build(key, undefined, true);
    const times = [];
    let result,
      weaveFrom = -1;
    do {
      const t = performance.now();
      result = gen.next();
      times.push(performance.now() - t);
      if (!builder.spareKits) weaveFrom = -1;
      else if (weaveFrom < 0) weaveFrom = times.length;
    } while (!result.done);
    const b = result.value;
    const cam = new PerspectiveCamera(36.87, 1.6, 0.3, 1e4),
      runs = new VisibleRanges(b.index.BYTES_PER_ELEMENT, 768 * 3),
      geometry = new BufferGeometry();
    const x = (i + 0.5) * 120,
      z = (j + 0.5) * 120,
      y = (b.box[1] + b.box[4]) / 2;
    let basic = 0,
      fallback = 0,
      cuts = 0,
      fragmented = 0,
      n = 0;
    for (let a = 0; a < 24; a++) {
      cam.position.set(x, y, z);
      cam.lookAt(new Vector3(x + Math.sin((a * Math.PI) / 12), y, z + Math.cos((a * Math.PI) / 12)));
      cam.updateMatrixWorld();
      view.narrow(geometry, b.parts, cam, a, runs, false);
      basic += geometry.drawRange.count;
      if (runs.splitLargest(geometry, 16_384 * 3)) {
        fallback += runs.end - runs.tail;
        cuts++;
      }
      fallback += geometry.drawRange.count;
      view.narrow(geometry, b.parts, cam, a, runs, true);
      fragmented += geometry.drawRange.count + runs.extra;
      if (runs.extra) n++;
    }
    console.log(
      JSON.stringify({
        key,
        items: items.length,
        lines: lines.length,
        steps: times.length,
        maxMs: +Math.max(...times).toFixed(1),
        over16: times.filter((t) => t > 16.67).length,
        longestWeaveStep: +Math.max(...times.slice(weaveFrom)).toFixed(1),
        triangles: b.index.length / 3,
        bytes: geometryBytes(b),
        y,
        avgSingle: Math.round(basic / 72),
        avgFallback: Math.round(fallback / 72),
        cuts,
        avgMulti: Math.round(fragmented / 72),
        withExtra: n,
        troubles: builder.troubles.size,
      }),
    );
  }
} finally {
  view.dispose();
}
