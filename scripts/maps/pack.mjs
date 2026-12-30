import { gzip, gzipSync } from 'node:zlib';
import { promisify } from 'node:util';
import meshopt from 'meshoptimizer';
import { encode } from '../../lib/maps/format.ts';

// The URL is a hash of the compressed bytes. A different worker count or a
// partial rebuild must not change the URL of an otherwise identical block.
const options = { level: 6 };
const compress = promisify(gzip);
export const pack = value => gzipSync(encode(value, meshopt.MeshoptEncoder), options);
export const packAsync = value => compress(encode(value, meshopt.MeshoptEncoder), options);
