/// <reference lib="webworker" />
import { decode } from './format.ts';
import { MeshoptDecoder } from 'meshoptimizer/meshopt_decoder.module.js';

self.onmessage = async ({ data: { id, file } }: MessageEvent<{ id: number; file: ArrayBuffer }>) => {
  try {
    let bytes = new Uint8Array(file);
    if (bytes[0] === 31 && bytes[1] === 139) {
      const stream = new Blob([file]).stream().pipeThrough(new DecompressionStream('gzip'));
      bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    }
    const transfer: ArrayBuffer[] = [];
    await MeshoptDecoder.ready;
    const value = decode(bytes, transfer, MeshoptDecoder);
    self.postMessage({ id, value }, { transfer });
  } catch (error) {
    self.postMessage({ id, error: String(error) });
  }
};
