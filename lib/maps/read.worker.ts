/// <reference lib="webworker" />
import { decode } from './format.ts';
import { join, type Stored } from './join.ts';
import type { Built } from '../town/plots.ts';
import { MeshoptDecoder } from 'meshoptimizer/meshopt_decoder.module.js';

type Job = { id: number; file: ArrayBuffer; more: [string, ArrayBuffer][] } | { id: number; town: Uint8Array };

self.onmessage = async ({ data }: MessageEvent<Job>) => {
  const { id } = data;
  try {
    if ('town' in data) {
      const { unpack } = await import('../town/unpack.ts');
      self.postMessage({ id, value: await unpack(data.town) });
      return;
    }
    const { file, more } = data;
    // The browser has unpacked the files by itself (next.config.ts).
    await MeshoptDecoder.ready;
    const transfer: ArrayBuffer[] = [];
    const value = decode<unknown>(new Uint8Array(file), transfer, MeshoptDecoder);
    if (more.length) {
      const figures = new Map(more.map(([name, it]) => [name, decode<Built>(new Uint8Array(it), undefined, MeshoptDecoder)]));
      const squares = value as Record<string, Stored>;
      for (const [key, { with: names, ...square }] of Object.entries(squares)) {
        if (!names) continue;
        const pieces = names.map(([name]) => figures.get(name));
        if (pieces.includes(undefined)) throw new Error('Missing figure in ' + key);
        const whole = join([square, ...pieces as Built[]]);
        squares[key] = whole;
        for (const { buffer } of [whole.at, whole.out, whole.trust, whole.index, whole.parts]) transfer.push(buffer as ArrayBuffer);
      }
    }
    self.postMessage({ id, value }, { transfer });
  } catch (error) {
    self.postMessage({ id, error: String(error) });
  }
};
