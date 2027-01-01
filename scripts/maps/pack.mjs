import { brotliCompress, brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';
import meshopt from 'meshoptimizer';
import { decode, encode } from '../../lib/maps/format.ts';

// 9 is the last quality that keeps up with the drawing. 10 and 11 save another 5 % and take fifteen times as long.
const options = size => ({ params: {
  [constants.BROTLI_PARAM_QUALITY]: 9,
  [constants.BROTLI_PARAM_SIZE_HINT]: size,
} });
const compress = promisify(brotliCompress);
/** What a file says, before compression. Its name is the hash of this, whoever compressed it. */
export const plain = value => encode(value, meshopt.MeshoptEncoder);
export const press = bytes => brotliCompressSync(bytes, options(bytes.length));
export const pressAsync = bytes => compress(bytes, options(bytes.length));
export const unpack = file => decode(brotliDecompressSync(file), undefined, meshopt.MeshoptDecoder);

/** The size of a whole file that says the same already, or 0. Most squares come out as they were after
 * a change of the code, and reading one is ten times faster than compressing it again. */
export function held(path, bytes) {
  try {
    const file = readFileSync(path);
    return Buffer.compare(brotliDecompressSync(file), bytes) ? 0 : file.length;
  } catch { return 0; }
}
