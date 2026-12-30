import { escape as h, url, render } from './markdown.mjs';
import { stages } from './index.mjs';

const icons = {
  home: 'M3 10 12 3l9 7v11H3Zm6 11v-7h6v7',
  archive: 'M3 4h18v5H3zM5 9v11h14V9m-9 4h4',
  cube: 'm12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10',
  first: 'M8 5H5v16h14V5h-3M8 3h8v4H8zM8 14l3 3 5-6',
  second: 'm8 10 3 3 5-6M3 13v8h18v-8M3 6V3h18v3',
  tools: 'm3 17 10-10 4 4L7 21H3ZM13 7l4-4 4 4-4 4M6 4v4M4 6h4',
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
  copy: 'M9 8h12v13H9zM5 16H3V3h12v2',
  file: 'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4',
  board: 'M3 4h18v16H3ZM9 4v16m6-16v16',
};
const icon = (name) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[name] + '"/></svg>';
const keys = ['home', 'archive', 'cube', 'first', 'second', 'tools'];

function shelf(path) {
  if (path.startsWith('methodology/')) return '';
  if (path.includes('/dossiers/today/')) return 'Дома и улицы · 2026';
  if (path.includes('/dossiers/')) return 'Досье объектов и эпох';
  if (path.includes('/review/')) return 'Обмеры и отчёты';
  if (path.includes('/next/')) return 'Обходы и планы работ';
  if (path.includes('/library/') || path.startsWith('library/')) return 'Библиотека и описи';
  if (path.includes('/catalog/facts/')) return 'Выписки из источников';
  if (path.includes('/catalog/')) return 'Каталог и журнал';
  if (path.startsWith('cities/')) return 'Города и архивы';
  return '';
}

function tree(docs, current, stage) {
  return stages
    .map((name, i) => {
      const entries = [...docs.values()].filter((item) => item.stages.includes(i));
      const groups = new Map([['', []]]);
      for (const item of entries) {
        const key = entries.length > 40 ? shelf(item.path) : '';
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(item);
      }
      const links = [...groups]
        .map(([key, items]) => {
          const rows = items
            .map(
              (item) =>
                `<a href="${url(item.path)}&amp;stage=${i}" title="${h(item.path)}" ${item.path === current.path && stage === i ? 'aria-current="page"' : ''}>${h(item.title)}</a>`,
            )
            .join('');
          if (!key) return rows;
          return `<details ${items.includes(current) && stage === i ? 'open' : ''}><summary>${key}<span>${items.length}</span></summary><div>${rows}</div></details>`;
        })
        .join('');
      return `<details ${stage === i ? 'open' : ''}><summary>${icon(keys[i])}${name}<span>${entries.length}</span></summary><div>${links}</div></details>`;
    })
    .join('');
}
export function page({ docs, current, stage, source, version, css, script }) {
  const { html, toc } = render(source, current.path, docs);
  const title = h(current.title);
  const date = new Intl.DateTimeFormat('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' }).format(
    current.mtimeMs,
  );
  const outline = toc.map((t) => `<a class="${t.level}" href="#${h(t.id)}">${h(t.label)}</a>`).join('');
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title} · Документация Коимбры</title><style>${css}</style></head>
  <body>
  <header><a class="brand" href="/status"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7"/><path d="M6 24V12l10-6 10 6v12M6 14h20M10 24v-4a2 2 0 0 1 4 0v4m4 0v-4a2 2 0 0 1 4 0v4"/></svg>Коимбра</a>
  <a class="docs" href="/tickets/docs">Документация</a>
  <a class="tickets" href="/tickets">${icon('board')}Тикеты</a></header>
  <div class="workspace">
  <aside class="library">
    <label class="search">${icon('search')}<input type="search" aria-label="Поиск по документам" placeholder="Поиск по документам" autocomplete="off"><kbd>/</kbd></label>
    <div class="caption"><span>Этапы проекта</span><span>${docs.size} стр.</span></div>
    <nav id="tree" aria-label="Документы по этапам">${tree(docs, current, stage)}</nav>
    <nav id="results" aria-label="Результаты поиска" hidden></nav>
    <a class="version" href="${url('methodology/README.md')}#версия-правил"><span></span>Правила проекта · v${Number(version)}</a>
  </aside>
  <main>
    <div class="context"><span>${h(stages[stage])}</span><b>/</b>${h(current.path.split('/').pop())}
      <button id="copy" type="button" aria-label="Скопировать ссылку">${icon('copy')}<span>Скопировать ссылку</span></button>
    </div>
    <article>${/^\s*<h1[ >]/.test(html) ? '' : '<h1>' + title + '</h1>'}${html}</article>
    <footer>${icon('file')}${h(current.path)} · ${date}</footer>
  </main>
  <aside class="contents"><div class="caption">На странице</div><nav aria-label="На странице">${outline || '<a href="#">' + title + '</a>'}</nav>
    <a class="top" href="#">↑ &nbsp; Наверх</a></aside></div>
  <script>${script}</script></body></html>`;
}
