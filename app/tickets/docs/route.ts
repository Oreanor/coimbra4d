import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { authorized } from '../access.ts';
import { catalog, picture, search } from './index.mjs';
import { page } from './page.mjs';

export const dynamic = 'force-dynamic';
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};
function missing() {
  return new Response(
    '<!doctype html><meta charset="utf-8"><h1>Страница не найдена</h1><a href="/tickets/docs">Открыть документацию</a>',
    {
      status: 404,
      headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' },
    },
  );
}

export async function GET(req: Request) {
  if (process.env.NEXT_PUBLIC_CITY_PROJECT) return new Response(null, { status: 404 });
  const params = new URL(req.url).searchParams;
  if (!authorized(req)) {
    params.set('docs', '1');
    return new Response(null, { status: 303, headers: { ...headers, Location: '/tickets?' + params } });
  }
  const docs = await catalog();
  if (params.has('image')) {
    const file = await picture(params.get('image')!, docs);
    return file
      ? new Response(new Uint8Array(file.data), { headers: { ...headers, 'Content-Type': file.type } })
      : missing();
  }
  if (params.has('q')) return Response.json(search(docs, params.get('q')!.slice(0, 200)), { headers });
  const current = docs.get(params.get('page') ?? 'README.md');
  if (!current) return missing();
  const requested = Number(params.get('stage'));
  const stage = current.stages.includes(requested) ? requested : current.stages[0];
  const [css, script, registry, source] = await Promise.all([
    readFile(join(process.cwd(), 'app/tickets/docs/reader.css'), 'utf8'),
    readFile(join(process.cwd(), 'app/tickets/docs/reader.js'), 'utf8'),
    readFile(join(process.cwd(), 'methodology/versions.json'), 'utf8'),
    readFile(/* turbopackIgnore: true */ current.path, 'utf8').catch(() => null),
  ]);
  if (source === null) return missing();
  return new Response(
    page({ docs, current, stage, source, version: JSON.parse(registry).version, css, script }),
    {
      headers: {
        ...headers,
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy':
          "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
      },
    },
  );
}
