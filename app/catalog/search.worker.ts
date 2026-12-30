import { asset } from '../../src/config/basePath.ts';
import { catalogueIndex, type Search } from './search.ts';

let pending: Search | undefined;
let search: ReturnType<typeof catalogueIndex> | undefined;

self.onmessage = ({ data }: MessageEvent<Search>) => {
  if (search) postMessage(search(data));
  else pending = data;
};

async function load() {
  const response = await fetch(asset('/catalog.json'));
  if (!response.ok) throw new Error(`Catalogue HTTP ${response.status}`);
  search = catalogueIndex(await response.json());
  if (pending) postMessage(search(pending));
}

void load().catch((error) => {
  console.error('[catalog]', error);
  postMessage(null);
});
