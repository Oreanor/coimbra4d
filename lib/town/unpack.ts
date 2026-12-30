import { CITY } from '../../cities/active.ts';
import { restore } from '#city-restore';
import { legacyId } from '#city-defaults';
import type { Town as TownData } from './city.ts';
import { markSides } from './streetSides.ts';

/** A snapshot's town.json.gz: still packed, unless the server has said so and the browser has unpacked it on the way. */
export async function unpack(file: Uint8Array): Promise<TownData> {
  const text = file[0] === 0x1f && file[1] === 0x8b ? await new Response(new Blob([file as Uint8Array<ArrayBuffer>]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(file);
  const town = JSON.parse(text) as TownData;
  if ((town.cityId ?? legacyId) !== CITY.id) throw new Error('Wrong city in snapshot');
  if (CITY.id === legacyId) restore(town);
  markSides(town.streets, town);
  return town;
}
