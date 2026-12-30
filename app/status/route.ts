import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { inputStamp } from '../../sites/catalog/status/inputs.mjs';

export const dynamic = 'force-dynamic';
const reportFile = join(process.cwd(),'sites/catalog/status.html');
const versionFile = join(process.cwd(),'sites/catalog/status/version.js');
const headers = { 'Cache-Control': 'no-store' };
let published = '';
let running: Promise<void> | undefined;

// Keep the expensive city build out of the request process. A burst of requests
// from multiple open tabs shares one check. Deployed sites only read the export.
async function update() {
  const before = await inputStamp();
  if (before === published) return;
  await promisify(execFile)(process.execPath, ['--experimental-strip-types', join(process.cwd(),'sites/catalog/status/build.mjs'), '--live'],
    { windowsHide: true, timeout: 60000 });
  if (before === await inputStamp()) published = before;
}

async function ensureCurrent() {
  if (process.env.NODE_ENV !== 'development') return;
  running ??= update().finally(() => { running = undefined; });
  await running;
}

export async function GET() {
  if (process.env.NEXT_PUBLIC_CITY_PROJECT) return new Response(null, { status: 404 });
  try { await ensureCurrent(); } catch (error) { console.warn('Using last complete status report',error); }
  const html = await readFile(reportFile, 'utf8');
  return new Response(html, { headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' } });
}

export async function HEAD() {
  if (process.env.NEXT_PUBLIC_CITY_PROJECT) return new Response(null, { status: 404 });
  try {
    await ensureCurrent();
    const marker = await readFile(versionFile,'utf8');
    const version = marker.match(/"([a-f0-9]{20})"/)?.[1];
    if (!version) throw new Error('Missing status version');
    return new Response(null, { headers: { ...headers, 'X-Status-Version': version } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
