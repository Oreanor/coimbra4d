import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { authorized } from '../access.ts';
import { readTickets } from '../store.ts';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };

type Outlines = { houses: [number, number, number, ...number[]][] };
type Town = { streets: { line: [number, number][] }[] };
const unpack = (file: Buffer) => JSON.parse(gunzipSync(file).toString());

// The plan for the statistics: outlines of the houses named in the tickets, and the streets round them.
// Metres from the forum in tenths, east and south, as in data/outlines.json.gz.
export async function GET(req: Request) {
  if (process.env.NEXT_PUBLIC_CITY_PROJECT) return new Response(null, { status: 404 });
  if (!authorized(req)) return new Response(null, { status: 401, headers });
  const [tickets, outlines, town]: [Awaited<ReturnType<typeof readTickets>>, Outlines, Town] = await Promise.all([
    readTickets(),
    readFile(join(process.cwd(), 'data/outlines.json.gz')).then(unpack),
    readFile(join(process.cwd(), 'public/today/town.json.gz')).then(unpack),
  ]);
  const houses: Record<string, number[]> = {};
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const id of tickets.flatMap(t => t.houses ?? [])) {
    const ring = outlines.houses[id]?.slice(3);
    if (!ring?.length) continue;
    houses[id] = ring;
    for (let i = 0; i < ring.length; i += 2) {
      left = Math.min(left, ring[i]);
      right = Math.max(right, ring[i]);
      top = Math.min(top, ring[i + 1]);
      bottom = Math.max(bottom, ring[i + 1]);
    }
  }
  const near = ([x, y]: [number, number]) => x > left - 500 && x < right + 500 && y > top - 500 && y < bottom + 500;
  const roads = town.streets.map(s => s.line.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)] as [number, number]))
    .filter(line => line.some(near)).map(line => line.flat());
  return Response.json({ houses, roads, box: [left, top, right, bottom] }, { headers });
}
