import type { Town as TownData } from './city.ts';

/** A snapshot's town.json.gz: still packed, unless the server has said so and the browser has unpacked it on the way. */
export async function unpack(file: Uint8Array): Promise<TownData> {
  const text = file[0] === 0x1f && file[1] === 0x8b ? await new Response(new Blob([file as Uint8Array<ArrayBuffer>]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(file);
  return JSON.parse(text) as TownData;
}
