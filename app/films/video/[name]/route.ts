import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { dirname } from 'node:path';
import { Readable } from 'node:stream';
import { closed } from '../../page.mjs';

// Films stay on this computer. The player needs byte ranges to jump to a moment.
const folder = 'library/coimbra/videos/newsreels';

export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (closed() || !/^[\w-]+\.mp4$/.test(name)) return new Response(null, { status: 404 });
  let file: string, size: number;
  try {
    // Joining the name to cwd would make Turbopack trace the whole source archive.
    file = await realpath(/* turbopackIgnore: true */ `${folder}/${name}`);
    if (dirname(file) !== (await realpath(/* turbopackIgnore: true */ folder)))
      return new Response(null, { status: 404 });
    size = (await stat(/* turbopackIgnore: true */ file)).size;
  } catch {
    return new Response(null, { status: 404 });
  }
  const headers: Record<string, string> = {
    'Content-Type': 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, no-cache',
    'X-Robots-Tag': 'noindex',
  };
  let start = 0,
    end = size - 1,
    status = 200;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '');
  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(Number(range[2]), end);
    } else start = Math.max(size - Number(range[2]), 0);
    if (start > end)
      return new Response(null, {
        status: 416,
        headers: { ...headers, 'Content-Range': `bytes */${size}` },
      });
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length'] = String(end - start + 1);
  const stream = createReadStream(/* turbopackIgnore: true */ file, { start, end });
  // The player drops a request on every jump; release the file at once.
  req.signal.addEventListener('abort', () => stream.destroy(), { once: true });
  return new Response(Readable.toWeb(stream) as ReadableStream, { status, headers });
}
