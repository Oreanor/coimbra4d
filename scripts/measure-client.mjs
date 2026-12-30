// Run after a production build. Count entry scripts separately from the worker
// and WebGL chunks requested later by the viewer (see measure-maps.mjs).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

function entryBytes(route) {
  const html = readFileSync(join('.next', 'server', 'app', route + '.html'), 'utf8');
  const scripts = new Map();
  for (const [tag, file] of html.matchAll(
    /<script\b[^>]*\bsrc="[^"]*\/_next\/(static\/chunks\/[\w.-]+\.js)"[^>]*>/gi,
  )) {
    if (!/\bnomodule\b/i.test(tag)) scripts.set(file, readFileSync(join('.next', file)));
  }
  if (!scripts.size) throw new Error(`No entry scripts found for ${route}. Check the Next.js build output.`);
  const size = (values) => values.reduce((total, file) => total + file.length, 0);
  const files = [...scripts.values()];
  return {
    htmlBytes: Buffer.byteLength(html),
    scripts: scripts.size,
    jsBytes: size(files),
    gzipBytes: size(files.map((file) => gzipSync(file))),
  };
}

console.table({ '/': entryBytes('index'), '/catalog': entryBytes('catalog') });
