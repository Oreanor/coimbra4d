// Compare the original lamp search with a spatial index in a private module.
// The load hook applies only to the comparison URLs. No files are modified.
import '../../../scripts/town/turn.mjs';
import { readFileSync } from 'node:fs';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { createHash } from 'node:crypto';
import { deepStrictEqual } from 'node:assert';
const { unpack } = await import('../../../lib/town/unpack.ts');
const { Solids } = await import('../../../lib/town/solids.ts');
const { plotsOf } = await import('../../../lib/town/plots.ts');
const { lightMap } = await import('../../../lib/town/lamplight.ts');
const file = new URL('../../../cities/coimbra/lamps.ts', import.meta.url);
const original = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const baseline = original
  .replace(/  \/\/ Keep the original iteration order[\s\S]*?  function hang\(best:/, '  function hang(best:')
  .replace(
    /    const nearby: number\[\] = \[\];[\s\S]*?      const f = walls\[n\];/,
    '    for (const f of walls) {',
  );
const counted = original.replace(
  '    for (const n of nearby.sort(',
  '    globalThis.calls++;globalThis.old+=walls.length;globalThis.fresh+=nearby.length;\n    for (const n of nearby.sort(',
);
if (!baseline.includes('for (const f of walls) {') || counted === original) throw Error('check source');
const versions = new Map([
  [file.href + '?scan', baseline],
  [file.href + '?grid', counted],
]);
const hook = registerHooks({
  load(url, ctx, next) {
    if (versions.has(url))
      return { format: 'module', source: stripTypeScriptTypes(versions.get(url)), shortCircuit: true };
    return next(url, ctx);
  },
});
const { coimbraLights } = await import(file.href + '?scan');
const indexed = (await import(file.href + '?grid')).coimbraLights;
hook.deregister();
const ground = () => 40;
for (const name of ['today', 'y1934']) {
  const town = await unpack(readFileSync('public/' + name + '/town.json.gz'));
  const solids = new Solids(town),
    ms = [[], []],
    t = () => performance.now();
  let lamps;
  for (let i = 0; i < 6; i++) {
    globalThis.calls = globalThis.old = globalThis.fresh = 0;
    const results = [];
    for (const n of i % 2 ? [1, 0] : [0, 1]) {
      const start = t();
      results[n] = [coimbraLights, indexed][n](town, ground, solids);
      if (i) ms[n].push(+(t() - start).toFixed(2));
    }
    deepStrictEqual(results[0], results[1]);
    lamps = results[0];
  }
  let start = t();
  const { map } = lightMap(lamps);
  const mapMs = t() - start;
  start = t();
  const plots = plotsOf(town);
  const plotMs = t() - start;
  console.log(
    JSON.stringify({
      name,
      source: createHash('sha256').update(original).digest('hex').slice(0, 16),
      lights: lamps.length,
      hash: createHash('sha256').update(JSON.stringify(lamps)).digest('hex').slice(0, 16),
      ms,
      calls,
      old,
      fresh,
      mapMs,
      plotMs,
      plots: plots.size,
      dims: [map.image.width, map.image.height],
      bytes: map.image.data.byteLength,
    }),
  );
  map.dispose();
}
