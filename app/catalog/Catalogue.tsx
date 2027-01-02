'use client';

import { memo, useEffect, useRef, useState } from 'react';
import { CITY } from '../../cities/active';
import { chooseLanguage, primaryFirst } from '../../src/i18n/languages';
import type { Filter, Page, Reply, RequestPage } from './search';
import styles from './catalog.module.css';

const languages = primaryFirst(CITY.languages, CITY.primaryLanguage);
const batch = 50;
const defaults: Filter = { query: '', group: -1, usage: 'all', copy: false };
const usageOptions = ['all', 'used', 'extracts', 'citations'] as const;

type Results = Omit<Page, 'rows'> & { filter: Filter; pages: Page['rows'][]; loaded: number };

function useSearch(filter: Filter, limit: number) {
  const worker = useRef<Worker | null>(null);
  const revision = useRef(0);
  const active = useRef(filter);
  const [results, setResults] = useState<Results | null>();
  useEffect(() => {
    const client = new Worker(new URL('./search.worker.ts', import.meta.url), { type: 'module' });
    client.onmessage = ({ data }: MessageEvent<Reply | null>) => {
      if (!data) {
        setResults(null);
        return;
      }
      if (data.revision !== revision.current) return;
      const filter = active.current;
      setResults((previous) => {
        if (data.offset && (previous?.filter !== filter || previous.loaded !== data.offset)) return previous;
        const pages = data.offset && previous ? previous.pages.slice() : [];
        if (data.rows.length) pages.push(data.rows);
        return {
          matches: data.matches,
          total: data.total,
          loaded: data.offset + data.rows.length,
          filter,
          pages,
        };
      });
    };
    client.onerror = client.onmessageerror = () => setResults(null);
    worker.current = client;
    return () => {
      client.terminate();
      worker.current = null;
    };
  }, []);
  useEffect(() => {
    const offset = limit - batch;
    active.current = filter;
    worker.current?.postMessage({
      ...filter,
      offset,
      limit: batch,
      revision: ++revision.current,
    } satisfies RequestPage);
  }, [filter, limit]);
  // The last answer stays on the page until the next one is here. Nothing may be added to it meanwhile.
  return { results, stale: !!results && results.filter !== filter };
}

function labelsFor(language: number) {
  const t = (pt: string, en: string, ru: string) => ({ pt, en, ru, ar: en, he: en })[languages[language]];
  const groups = [
    t('Livros, artigos e documentos', 'Books, articles and documents', 'Книги, статьи и документы'),
    t('Fotografias e postais', 'Photos and postcards', 'Фото и открытки'),
    t('Plantas e gravuras', 'Plans and prints', 'Планы и графика'),
    t('Periódicos', 'Periodical pages', 'Листы периодики'),
    t('Sé Velha · páginas', 'Sé Velha · pages', 'Страницы Се-Вельи'),
    t('Loureiro · páginas', 'Loureiro · pages', 'Страницы Лоурейру'),
    t('Outras imagens', 'Other images', 'Прочие изображения'),
    t('Páginas web e referências', 'Web pages and references', 'Веб-страницы и справки'),
  ];
  const search = t(
    'Título, autor, ano ou lugar',
    'Title, author, year or place',
    'Название, автор, год или место',
  );
  const extracts = t('Com apontamentos', 'With research extracts', 'Есть выписки');
  const citations = t('Citadas nas fichas', 'Cited in place cards', 'В карточках объектов');
  const held = t('Com cópia no acervo', 'Copy in collection', 'Есть копия в фонде');
  return { t, groups, search, extracts, citations, held };
}

type PageProps = { rows: Page['rows']; offset: number; language: number; virtual: boolean };

/** Older pages keep their measured height. Leave expanded entries, focus and
 * selections intact, even when scrolling many screens away from them. */
const ResultsPage = memo(function ResultsPage({ rows, offset, language, virtual }: PageProps) {
  const { t, groups, extracts, citations, held } = labelsFor(language);
  const container = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const element = container.current;
    if (!virtual || !element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setHeight(0);
        else if (
          !element.matches(':focus-within') &&
          !element.querySelector('details[open]') &&
          !document.getSelection()?.containsNode(element, true)
        )
          setHeight(entry.boundingClientRect.height);
      },
      { rootMargin: '1600px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [virtual]);
  const placeholder = virtual && height > 0;
  return (
    <div
      ref={container}
      style={placeholder ? { height } : undefined}
      tabIndex={placeholder ? 0 : undefined}
      onFocus={placeholder ? () => setHeight(0) : undefined}
      aria-label={
        placeholder
          ? t('Resultados', 'Results', 'Результаты') + ' ' + (offset + 1) + '–' + (offset + rows.length)
          : undefined
      }
    >
      {!placeholder &&
        rows.map(({ id, source: r }) => (
          <article key={id}>
            <small>
              {[
                groups[r.group],
                r.copy && held,
                r.extracts > 0 && extracts + ' (' + r.extracts + ')',
                r.citations > 0 && citations + ' (' + r.citations + ')',
              ]
                .filter(Boolean)
                .join(' · ')}
            </small>
            <h2>{r.title || t('Sem título', 'Untitled', 'Без названия')}</h2>
            {r.info.join(' · ')}
            {!!r.objects.length && (
              <details>
                <summary>
                  {t('Locais e temas', 'Places and topics', 'Объекты и темы')} ({r.objects.length})
                </summary>
                <ul>
                  {r.objects.map((object) => (
                    <li key={object}>{object}</li>
                  ))}
                </ul>
              </details>
            )}
          </article>
        ))}
    </div>
  );
});

export default function Catalogue() {
  const [language, setLanguage] = useState(0);
  const [filter, setFilter] = useState(defaults);
  const { query, group, usage, copy } = filter;
  const [limit, setLimit] = useState(batch);
  const { results, stale } = useSearch(filter, limit);
  function change(values: Partial<Filter>) {
    setFilter((current) => ({ ...current, ...values }));
    setLimit(batch);
  }
  useEffect(() => {
    const preferred = new URLSearchParams(location.search).get('lang');
    setLanguage(languages.indexOf(chooseLanguage(CITY.languages, preferred, navigator.languages)));
  }, []);

  const { t, groups, search, extracts, citations, held } = labelsFor(language);
  const format = (n: number) => n.toLocaleString(languages[language]);
  return (
    <main className={styles.page} lang={languages[language]}>
      <div className={styles.sheet}>
        <nav>
          <a href="/">← Coimbra ao longo do tempo</a>
          <div>
            {languages.map((lang, i) => (
              <a
                key={lang}
                href={'?lang=' + lang}
                style={{ marginLeft: 14 }}
                aria-current={language === i ? 'page' : undefined}
              >
                {lang.toUpperCase()}
              </a>
            ))}
          </div>
        </nav>
        <h1>{t('Catálogo da biblioteca', 'Library catalogue', 'Каталог библиотеки')}</h1>
        <p>
          {t(
            'Fontes da reconstrução de Coimbra. O catálogo inclui referências externas e páginas individuais. Só publicamos descrições.',
            'Sources for the reconstruction of Coimbra, including external references and individual pages. Only descriptions are published.',
            'Источники реконструкции Коимбры. В каталог входят также внешние справки и отдельные листы. Публикуем только описания.',
          )}
        </p>
        <div className={styles.filters}>
          <input
            type="search"
            aria-label={search}
            placeholder={search}
            value={query}
            onChange={(e) => change({ query: e.target.value })}
          />
          <select
            aria-label={t('Tipo', 'Type', 'Вид источника')}
            value={group}
            onChange={(e) => change({ group: Number(e.target.value) })}
          >
            <option value={-1}>{t('Todos os tipos', 'All types', 'Все виды источников')}</option>
            {groups.map((name, i) => (
              <option key={i} value={i}>
                {name}
              </option>
            ))}
          </select>
          <select
            aria-label={t('Utilização', 'Usage', 'Использование')}
            value={usage}
            onChange={(e) => change({ usage: usageOptions[e.target.selectedIndex] })}
          >
            {[
              t('Todos os registos', 'All records', 'Все записи'),
              t('Apontamentos ou citações', 'Extracts or citations', 'Выписки или цитирования'),
              extracts,
              citations,
            ].map((name, i) => (
              <option key={usageOptions[i]} value={usageOptions[i]}>
                {name}
              </option>
            ))}
          </select>
          <label style={{ flexBasis: '100%' }}>
            <input type="checkbox" checked={copy} onChange={(e) => change({ copy: e.target.checked })} />{' '}
            {held}
          </label>
        </div>
        <div className={styles.bar}>
          <strong role="status">
            {results === null
              ? t('Erro ao carregar', 'Could not load catalogue', 'Не удалось загрузить каталог')
              : !results
                ? t('A carregar…', 'Loading…', 'Загрузка…')
                : t('Resultados', 'Results', 'Найдено') +
                  ' ' +
                  format(results.matches) +
                  ' / ' +
                  format(results.total)}
          </strong>
          <button onClick={() => change(defaults)}>
            {t('Limpar filtros', 'Clear filters', 'Сбросить фильтры')}
          </button>
        </div>
        {results?.pages.map((rows, index) => (
          <ResultsPage
            key={rows[0].id}
            rows={rows}
            offset={index * batch}
            language={language}
            virtual={results.pages.length > 4}
          />
        ))}
        {results && limit < results.matches && (
          <button disabled={stale || results.loaded !== limit} onClick={() => setLimit(limit + batch)}>
            {t('Mostrar mais', 'Show more', 'Показать ещё')} · {Math.min(batch, results.matches - limit)}
          </button>
        )}
      </div>
    </main>
  );
}
