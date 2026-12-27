/// <reference lib="webworker" />
import type { FromWorker, ToWorker } from './crew.ts';
import { groundOn } from './relief.ts';
import { Builder, handed, whole } from './squares.ts';
import { unpack } from './unpack.ts';
import { handedYards, yardsOf } from './yards.ts';

// Builds the town's squares away from the page. It is told the town, then the land it stands on, then one square after another. While the land is
// still on its way one of them charts the ground between the houses (yards.ts).

const scope = self as unknown as DedicatedWorkerGlobalScope, tell = (message: FromWorker, over: ArrayBufferLike[] = []) => scope.postMessage(message, over as ArrayBuffer[]);
let town: ReturnType<typeof unpack> | null = null, builder: Promise<Builder> | null = null;

scope.onmessage = async ({ data }: MessageEvent<ToWorker>) => {
  try {
    if ('town' in data) { town = unpack(data.town); await town; }
    else if ('yards' in data) { const yards = yardsOf(await town!); tell({ yards }, handedYards(yards)); }
    else if ('land' in data) { const { land } = data; builder = town!.then((it) => new Builder(it, groundOn(land))); await builder; }
    else {
      const mine = await builder!;
      if ('far' in data) return mine.farDone();
      const built = whole(mine.build(data.build));
      tell({ key: data.build, built, troubles: [...mine.troubles] }, handed(built));
      mine.troubles.clear();
    }
  } catch (error) { tell({ failed: String(error) }); }
};
