import type { Town as TownData } from './city.ts';
import { altaSurvey } from './monuments/altaSurvey.ts';
import { flightSurvey } from './monuments/flightSurvey.ts';

/** A snapshot's town.json.gz: still packed, unless the server has said so and the browser has unpacked it on the way. */
export async function unpack(file: Uint8Array): Promise<TownData> {
  const text = file[0] === 0x1f && file[1] === 0x8b ? await new Response(new Blob([file as Uint8Array<ArrayBuffer>]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(file);
  const town = JSON.parse(text) as TownData;
  // The snapshot records the original massing. Picking, labels and camera
  // clearance also need the service rooms and the chimney added at runtime.
  if (town.year === 2026) for (const m of town.monuments) {
    const [w, d] = m.size;
    if (m.id === 'physics') m.size = [w, d, Math.max(altaSurvey.westRoom, altaSurvey.eastRoom)];
    if (m.id === 'general-library') m.size = [w, d, flightSurvey.library[1]];
    if (m.id === 'sao-jeronimo-wards-1920') m.size = [w, d, 20 + altaSurvey.chimney];
  }
  return town;
}
