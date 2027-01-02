import { asset } from '../../src/config/basePath.ts';
import { catalogueIndex, type RequestPage } from './search.ts';

let pending: RequestPage | undefined;
let search: ReturnType<typeof catalogueIndex> | undefined;

function respond(data: RequestPage) {
  if (search) postMessage({ ...search(data), revision: data.revision, offset: data.offset ?? 0 });
  else pending = data;
}
self.onmessage = ({ data }: MessageEvent<RequestPage>) => respond(data);

async function load() {
  const response = await fetch(asset('/catalog.json'));
  if (!response.ok) throw new Error(`Catalogue HTTP ${response.status}`);
  search = catalogueIndex(await response.json());
  if (pending) {
    respond(pending);
    pending = undefined;
  }
}

void load().catch((error) => {
  console.error('[catalog]', error);
  postMessage(null);
});
