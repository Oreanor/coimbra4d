import { readFile } from 'node:fs/promises';

// The pages in sites/catalog also open straight from disk, so their links stay
// relative there and are pointed at the local addresses only when served.
const links = [
  ['href="films.html"', 'href="/films/archive"'],
  ['href="films-local.html"', 'href="/films"'],
  ['href="facts/films-1385.tsv"', 'href="/films/inventory"'],
];

export const closed = () =>
  process.env.NODE_ENV !== 'development' || Boolean(process.env.NEXT_PUBLIC_CITY_PROJECT);

export async function catalogue(name) {
  if (closed()) return new Response(null, { status: 404 });
  // Joining the name to cwd would make Turbopack trace the whole catalogue, 285 MB.
  let text = await readFile(/* turbopackIgnore: true */ `sites/catalog/${name}`, 'utf8');
  const table = name.endsWith('.tsv');
  if (!table) for (const [from, to] of links) text = text.replaceAll(from, to);
  return new Response(text, {
    headers: {
      'Content-Type': `text/${table ? 'tab-separated-values' : 'html'}; charset=utf-8`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
