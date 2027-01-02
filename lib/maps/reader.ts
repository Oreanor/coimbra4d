import type { WorldTileData } from '../../src/world3d/tiles/worldTile.ts';
import { NEAR_ZOOM } from '../../cities/active.ts';
import { nearTiles } from '../cityGrid.ts';
import type { Built } from '../town/squares.ts';
import type { Town } from '../town/city.ts';
import type { Relief } from '../town/relief.ts';
import type { Yards } from '../town/yards.ts';
import { blockOf, decode, type MapIndex } from './format.ts';
import { mapBytes } from './stream.ts';
import { mapFile } from './file.mjs';

type Job = { resolve: (value: unknown) => void; reject: (error: Error) => void };
export type MapStart = Pick<MapIndex, 'land' | 'relief' | 'yards'> & { index: string };

/** A file may take as long as the line needs. With no byte of any file for so long, the line is dead, ms. */
const SILENT = 20_000;

/** Match TownView's root order before the first camera update. Count decoded
 * bytes and stay within half the upload queue, including the first large block. */
export function firstBlocks(index: MapIndex) {
  const keys = new Set<string>();
  let left = 12 * 1024 ** 2;
  for (const plot of index.layout?.plots ?? []) {
    if (plot.detail !== 2) continue;
    const key = blockOf(plot.key);
    if (keys.has(key)) continue;
    const bytes = index.blockBytes?.[key];
    if (!bytes || bytes > left || !index.blocks[key]) continue;
    keys.add(key);
    left -= bytes;
    if (keys.size === 3) break;
  }
  return keys;
}

function checked(relief: Relief, grid: number) {
  const expected = nearTiles();
  if (relief.grid !== grid || relief.tiles.length !== expected.length ||
    !expected.every(({ tile }) => relief.tiles.some(t => t.x === tile.x && t.y === tile.y &&
      t.heights instanceof Float32Array && t.heights.length === (grid + 1) ** 2 && Array.isArray(t.waters))))
    throw new Error('Wrong relief grid');
  return relief;
}

// Heights and water have no meshopt columns. Live editing needs neither the
// map index nor a second pool of decoder workers for this single small file.
export async function readRelief(url: string, grid: number, signal: AbortSignal) {
  try {
    const response = await fetch(url, { signal });
    const bytes = await mapBytes(response, 'relief');
    return checked(decode<Relief>(bytes), grid);
  } catch { return null; }
}

/** A single snapshot. The main thread owns fetch/cancellation and the workers
 * only inflate and restore columns. Never keep a second copy of uploaded meshes. */
export class MapReader {
  private readonly pool: Worker[] = [];
  private readonly jobs = new Map<number, Job>();
  private readonly url: (key: string) => string;
  private readonly stop = new AbortController();
  private counter = 0;
  /** when a byte of any of its files last came */
  private heard = 0;
  private readonly index: Promise<MapIndex | null>;
  private readonly land: MapStart['land'];
  private readonly first = new Map<string, Promise<WorldTileData | null>>();
  private readonly roots = new Map<string, Promise<Record<string, Built>>>();
  private missing = false;
  readonly sources = { tiles: 0, local: 0, bytes: 0 };
  private sizes?: Record<string, number>;
  layout?: MapIndex['layout'];
  blockBytes(key: string) { return this.sizes?.[key]; }
  readonly ground: Promise<Relief | null>;
  readonly chart: Promise<Yards | null>;

  constructor(start: MapStart, year: number, grid: number, here: (path: string) => string, town: boolean) {
    this.url = key => here(mapFile(key));
    this.land = start.land;
    this.index = town ? this.read<MapIndex>(start.index).then(index => {
      if (index.year !== year || index.grid !== grid) throw new Error('Wrong map index');
      this.sizes = index.blockBytes;
      this.layout = index.layout;
      // These roots are always required. Match TownView's first requests and
      // overlap the small transfers with snapshot restore and collision indexing.
      for (const key of firstBlocks(index)) {
        const block = this.read<Record<string, Built>>(index.blocks[key], index.pieces?.[key]);
        this.roots.set(key, block);
        void block.catch(() => {}); // The owning request handles retry and fallback.
      }
      return index;
    }).catch(error => { this.missing = true; this.failed(error); return null; }) : Promise.resolve(null);
    this.ground = town ? Promise.all([this.index, this.read<Relief>(start.relief)])
      .then(([index, relief]) => index && checked(relief, grid)).catch(error => { this.failed(error); return null; }) : Promise.resolve(null);
    this.chart = town ? this.read<Yards>(start.yards).catch(error => { this.failed(error); return null; }) : Promise.resolve(null);
    // Begin transfers before the renderer occupies the main thread. The engine
    // will claim each result once, then control concurrency for the rest.
    for (const key of Object.keys(this.land).slice(0, 4)) this.first.set(key, this.readTile(key));
  }

  private failed(error: unknown) {
    if (!this.stop.signal.aborted) console.warn('[maps] using source data', error);
  }
  tile(key: string) {
    const local = key.slice(key.indexOf('/') + 1), pending = this.first.get(local);
    this.first.delete(local);
    return pending ?? this.readTile(local);
  }
  private async readTile(key: string) {
    if (this.stop.signal.aborted) return null;
    if (this.missing) { this.sources.local++; return null; }
    try {
      const tile = await this.read<WorldTileData>(this.land[key]);
      if (tile.tile.z !== NEAR_ZOOM || [tile.tile.x, tile.tile.y].join('/') !== key) throw new Error('Wrong map tile');
      this.sources.tiles++;
      return tile;
    } catch (error) { if (!this.stop.signal.aborted) this.sources.local++; this.failed(error); return null; }
  }
  async block(key: string) {
    const index = await this.index;
    if (!index) throw new Error('No map index');
    const root = this.roots.get(key);
    if (root) { this.roots.delete(key); return root; }
    return this.read<Record<string, Built>>(index.blocks[key], index.pieces?.[key]);
  }
  /** Keep the packed bytes on the page for a possible local rebuild. */
  async snapshot(town: Uint8Array): Promise<Town> {
    this.stop.signal.throwIfAborted();
    const id = this.counter++, worker = this.pool[id % 2] ?? this.worker();
    return new Promise<unknown>((resolve, reject) => {
      worker.postMessage({ id, town });
      this.jobs.set(id, { resolve, reject });
    }) as Promise<Town>;
  }

  private worker() {
    const worker = new Worker(new URL('./read.worker.ts', import.meta.url), { type: 'module' });
    this.pool.push(worker);
    worker.onmessage = ({ data: { id, value, error } }) => {
      const job = this.jobs.get(id);
      this.jobs.delete(id);
      if (error) job?.reject(new Error(error));
      else job?.resolve(value);
    };
    worker.onmessageerror = worker.onerror = () => this.close();
    return worker;
  }
  private async load(key: string) {
    const silent = new AbortController(), signal = AbortSignal.any([this.stop.signal, silent.signal]), since = performance.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Files share the line: one that waits for its turn behind a large block is not stuck.
    const watch = () => {
      const left = Math.max(since, this.heard) + SILENT - performance.now();
      if (left > 0) timer = setTimeout(watch, left);
      else silent.abort(new DOMException('Map ' + key + ' stands still', 'TimeoutError'));
    };
    watch();
    try {
      const response = await fetch(this.url(key), { signal });
      if (!response.ok || !response.body) throw new Error('Map ' + key + ' HTTP ' + response.status);
      const parts: Uint8Array[] = [], body = response.body.getReader();
      let length = 0, at = 0;
      for (let next = await body.read(); !next.done; next = await body.read()) {
        this.heard = performance.now();
        parts.push(next.value); length += next.value.length;
      }
      const data = new Uint8Array(length);
      for (const part of parts) { data.set(part, at); at += part.length; }
      this.sources.bytes += length;
      return [key, data.buffer] as const;
    } finally { clearTimeout(timer); }
  }
  /** `pieces` belong to the squares of this file and are put into them by the worker. */
  private async read<T>(key: string, pieces: string[] = []): Promise<T> {
    if (!key) throw new Error('Missing map entry');
    const { signal } = this.stop;
    signal.throwIfAborted();
    const id = this.counter++, worker = this.pool[id % 2] ?? this.worker();
    const [[, file], ...more] = await Promise.all([key, ...pieces].map(it => this.load(it)));
    signal.throwIfAborted();
    return new Promise<unknown>((resolve, reject) => {
      worker.postMessage({ id, file, more }, [file, ...more.map(([, it]) => it)]);
      this.jobs.set(id, { resolve, reject });
    }) as Promise<T>;
  }
  close() {
    this.stop.abort();
    for (const worker of this.pool) worker.terminate();
    for (const job of this.jobs.values()) job.reject(new Error('Map closed'));
    this.jobs.clear();
    this.first.clear();
    this.roots.clear();
  }
}
