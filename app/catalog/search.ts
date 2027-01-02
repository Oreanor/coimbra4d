export type Source = {
  group: number;
  title: string;
  info: string[];
  objects: string[];
  copy: boolean;
  extracts: number;
  citations: number;
};

export type Filter = {
  query: string;
  group: number;
  usage: 'all' | 'used' | 'extracts' | 'citations';
  copy: boolean;
};

export type Search = Filter & { limit: number; offset?: number };
export type RequestPage = Search & { revision: number };
export type Page = { rows: { id: number; source: Source }[]; total: number; matches: number };
export type Reply = Page & { revision: number; offset: number };

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

function matchesUsage(source: Source, usage: Filter['usage']) {
  switch (usage) {
    case 'all':
      return true;
    case 'used':
      return source.extracts > 0 || source.citations > 0;
    case 'extracts':
      return source.extracts > 0;
    case 'citations':
      return source.citations > 0;
  }
}

/** Normalize once. Keep the search strings and matching row numbers in the worker. */
export function catalogueIndex(sources: Source[]) {
  const keys = sources.map((r) => normalize([r.title, ...r.info, ...r.objects].join(' ')));
  let previous: Filter | undefined;
  let ids: number[] = [];
  return ({ query, group, usage, copy, limit, offset = 0 }: Search): Page => {
    query = normalize(query);
    if (
      !previous ||
      previous.query !== query ||
      previous.group !== group ||
      previous.usage !== usage ||
      previous.copy !== copy
    ) {
      previous = { query, group, usage, copy };
      const words = query ? query.split(' ') : [];
      ids = [];
      sources.forEach((source, i) => {
        if ((group >= 0 && group !== source.group) || (copy && !source.copy)) return;
        if (matchesUsage(source, usage) && words.every((word) => keys[i].includes(word))) ids.push(i);
      });
    }
    const rows = ids.slice(offset, offset + limit).map((id) => ({ id, source: sources[id] }));
    return { rows, matches: ids.length, total: sources.length };
  };
}
