/// <reference lib="webworker" />
import type { FromWorker, ToWorker } from './crew.ts';
import { groundOn } from './relief.ts';
import { Builder, handed, whole, type Piece } from './squares.ts';
import { unpack } from './unpack.ts';
import { handedYards, yardsOf } from './yards.ts';

// Builds the town's squares away from the page. It is told the town, then the land it stands on, then one square after another. While the land is
// still on its way one of them charts the ground between the houses (yards.ts).

const scope = self as unknown as DedicatedWorkerGlobalScope, tell = (message: FromWorker, over: ArrayBufferLike[] = []) => scope.postMessage(message, over as ArrayBuffer[]);
let town: ReturnType<typeof unpack> | null = null, builder: Promise<Builder> | null = null;

type Packet = { job: number; pieces: Piece[]; troubles: string[] };
const peers = new Map<number, MessagePort>();
// The channel and the page's job queue are independent. Either the packet
// or the build request may arrive first, even before unpacking finishes.
const inbox = new Map<number, { packets: Packet[]; ready?: () => void }>();
function mailbox(job: number) {
  let box = inbox.get(job);
  if (!box) inbox.set(job, box = { packets: [] });
  return box;
}
function connect(peer: number, port: MessagePort) {
  peers.set(peer, port);
  port.onmessage = ({ data }: MessageEvent<Packet>) => {
    const box = mailbox(data.job);
    box.packets.push(data);
    box.ready?.();
  };
  port.onmessageerror = () => tell({ failed: 'Unreadable road geometry' });
}

// One transfer per peer and square. A near square may be requested again,
// so never detach the owner's cached arrays.
function send(port: MessagePort, job: number, parts: readonly Piece[], troubles: string[]) {
  const buffer = new ArrayBuffer(parts.reduce((bytes, p) => bytes + p.at.byteLength + p.out.byteLength, 0));
  let offset = 0;
  const pieces = parts.map(p => {
    const at = new Float32Array(buffer, offset, p.at.length);
    at.set(p.at); offset += at.byteLength;
    const out = new Int8Array(buffer, offset, p.out.length);
    out.set(p.out); offset += out.byteLength;
    return { line: p.line, paint: p.paint, at, out };
  });
  port.postMessage({ job, pieces, troubles } satisfies Packet, [buffer]);
}

scope.onmessage = async ({ data }: MessageEvent<ToWorker>) => {
  try {
    if ('peer' in data) connect(data.peer, data.port);
    else if ('town' in data) { town = unpack(data.town); await town; }
    else if ('snapshot' in data) tell({ snapshot: await town! });
    else if ('yards' in data) { const yards = yardsOf(await town!); tell({ yards }, handedYards(yards)); }
    else if ('land' in data) { const { land, plots } = data; builder = town!.then((it) => new Builder(it, groundOn(land), plots && new Map(plots))); await builder; }
    else {
      const mine = await builder!;
      if ('far' in data) return mine.farDone();
      if ('send' in data) {
        const parts = mine.roads(data.send, data.lines);
        send(peers.get(data.to)!, data.job, parts, [...mine.troubles]);
        mine.troubles.clear();
        return;
      }
      let parts: Piece[] | undefined;
      const troubles: string[] = [];
      if (data.roads) {
        const { job, lines, order, wait } = data.roads;
        const local = mine.roads(data.build, lines);
        troubles.push(...mine.troubles);
        mine.troubles.clear();
        parts = local;
        if (wait) {
          const box = mailbox(job);
          if (box.packets.length < wait) {
            tell({ waiting: data.build });
            await new Promise<void>(resolve => {
              box.ready = () => { if (box.packets.length === wait) resolve(); };
            });
          }
          inbox.delete(job);
          parts = local.slice();
          for (const packet of box.packets) {
            parts.push(...packet.pieces);
            troubles.push(...packet.troubles);
          }
          const ranks = new Map(order.map((line, i) => [line, i]));
          parts.sort((a, b) => ranks.get(a.line)! - ranks.get(b.line)!);
        }
      }
      const built = whole(mine.build(data.build, parts));
      tell({ key: data.build, built, troubles: [...troubles, ...mine.troubles] }, handed(built));
      mine.troubles.clear();
    }
  } catch (error) { tell({ failed: String(error) }); }
};
