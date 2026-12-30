import { parentPort, workerData } from 'node:worker_threads';
import meshopt from 'meshoptimizer';
import { geometryBytes } from '../../lib/maps/format.ts';
import { pack } from './pack.mjs';
import { drawing } from './draw.mjs';

await meshopt.MeshoptEncoder.ready;
const { town, relief, jobs } = workerData;
const draw = drawing(town, relief);
for (const { id, keys } of jobs) {
  const group = {}, samples = {};
  let bytes = 0;
  for (const key of keys) {
    const { built, land } = draw(key);
    group[key] = built;
    samples[key] = land;
    bytes += geometryBytes(built);
  }
  const file = pack(group);
  parentPort.postMessage({ id, bytes, samples, file });
}
