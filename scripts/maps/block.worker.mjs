import { parentPort, workerData } from 'node:worker_threads';
import meshopt from 'meshoptimizer';
import { assetFile, hash } from './inputs.mjs';
import { held, plain, press } from './pack.mjs';
import { drawing } from './draw.mjs';
import { bytesOf, piecesOf, stored } from './stored.mjs';

await meshopt.MeshoptEncoder.ready;
const { town, relief, jobs } = workerData;
const draw = drawing(town, relief);
/** A file for the parent to put down, or only its size if it is there. */
function file(value) {
  const bytes = plain(value), name = hash(bytes), size = held(assetFile(name), bytes);
  return { name, size, file: size ? null : press(bytes) };
}
for (const { id, keys } of jobs) {
  const group = {}, samples = {}, files = [];
  const keep = value => { const it = file(value); files.push(it); return it.name; };
  for (const key of keys) {
    const { land, ...drawn } = draw(key);
    group[key] = stored(drawn, keep);
    samples[key] = land;
  }
  parentPort.postMessage({ id, samples, files, block: file(group), pieces: piecesOf(group), bytes: bytesOf(group) });
}
