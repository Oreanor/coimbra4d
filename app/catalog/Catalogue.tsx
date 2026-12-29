'use client';

import { useEffect, useMemo, useState } from 'react';
import styles from './catalog.module.css';

type Source = {
  group: number; title: string; info: string[]; objects: string[];
  copy: boolean; extracts: number; citations: number;
};
const languages = ['pt', 'en', 'ru'];
const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const batch = 50;

export default function Catalogue() {
  const [language, setLanguage] = useState(0);
  const [data, setData] = useState<Source[]>();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState(-1);
  const [use, setUse] = useState(0);
  const [copy, setCopy] = useState(false);
  const [limit, setLimit] = useState(batch);
  useEffect(() => {
    const lang = new URLSearchParams(location.search).get('lang') || navigator.language.slice(0, 2);
    setLanguage(Math.max(0, languages.indexOf(lang)));
    const controller = new AbortController();
    fetch('/catalog.json', { signal: controller.signal }).then(response => {
      if (!response.ok) throw Error();
      return response.json();
    }).then(setData).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  const index = useMemo(() => data?.map(r => ({
    ...r, search: normalize([r.title, ...r.info, ...r.objects].join(' ')),
  })) ?? [], [data]);
  const results = useMemo(() => {
    const words = normalize(query).split(' ');
    return index.filter(r => (group < 0 || group === r.group) && (!copy || r.copy) &&
      [true, r.extracts || r.citations, r.extracts, r.citations][use] &&
      words.every(word => r.search.includes(word)));
  }, [index, group, copy, use, query]);
  const t = (pt: string, en: string, ru: string) => [pt, en, ru][language];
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
  const search = t('Título, autor, ano ou lugar', 'Title, author, year or place', 'Название, автор, год или место');
  const extracts = t('Com apontamentos', 'With research extracts', 'Есть выписки');
  const citations = t('Citadas nas fichas', 'Cited in place cards', 'В карточках объектов');
  const held = t('Com cópia no acervo', 'Copy in collection', 'Есть копия в фонде');
  const format = (n: number) => n.toLocaleString(languages[language]);
  return <main className={styles.page} lang={languages[language]}>
    <div className={styles.sheet}>
      <nav><a href="/">← Coimbra ao longo do tempo</a>
        <div>{languages.map((lang, i) => <a key={lang} href={'?lang=' + lang} style={{ marginLeft: 14 }}
          aria-current={language === i ? 'page' : undefined}>{lang.toUpperCase()}</a>)}</div>
      </nav>
      <h1>{t('Catálogo da biblioteca', 'Library catalogue', 'Каталог библиотеки')}</h1>
      <p>{t('Fontes da reconstrução de Coimbra. O catálogo inclui referências externas e páginas individuais. Só publicamos descrições.',
        'Sources for the reconstruction of Coimbra, including external references and individual pages. Only descriptions are published.',
        'Источники реконструкции Коимбры. В каталог входят также внешние справки и отдельные листы. Публикуем только описания.')}</p>
      <div className={styles.filters} onChange={() => setLimit(batch)}>
        <input type="search" aria-label={search} placeholder={search} value={query} onChange={e => setQuery(e.target.value)} />
        <select aria-label={t('Tipo', 'Type', 'Вид источника')} value={group} onChange={e => setGroup(+e.target.value)}>
          <option value={-1}>{t('Todos os tipos', 'All types', 'Все виды источников')}</option>
          {groups.map((name, i) => <option key={i} value={i}>{name}</option>)}
        </select>
        <select aria-label={t('Utilização', 'Usage', 'Использование')} value={use} onChange={e => setUse(+e.target.value)}>
          {[t('Todos os registos', 'All records', 'Все записи'), t('Apontamentos ou citações', 'Extracts or citations', 'Выписки или цитирования'), extracts, citations]
            .map((name, i) => <option key={i} value={i}>{name}</option>)}
        </select>
        <label style={{ flexBasis: '100%' }}><input type="checkbox" checked={copy} onChange={e => setCopy(e.target.checked)} /> {held}</label>
      </div>
      <div className={styles.bar}>
        <strong role="status">{failed ? t('Erro ao carregar', 'Could not load catalogue', 'Не удалось загрузить каталог')
          : !data ? t('A carregar…', 'Loading…', 'Загрузка…')
          : t('Resultados', 'Results', 'Найдено') + ' ' + format(results.length) + ' / ' + format(index.length)}</strong>
        <button onClick={() => { setGroup(-1); setUse(0); setCopy(false); setQuery(''); setLimit(batch); }}>
          {t('Limpar filtros', 'Clear filters', 'Сбросить фильтры')}</button>
      </div>
      {results.slice(0, limit).map((r, i) => <article key={i + r.title + group + use + copy + query}>
        <small>{[groups[r.group], r.copy && held, r.extracts > 0 && extracts + ' (' + r.extracts + ')',
          r.citations > 0 && citations + ' (' + r.citations + ')'].filter(Boolean).join(' · ')}</small>
        <h2>{r.title || t('Sem título', 'Untitled', 'Без названия')}</h2>
        {r.info.join(' · ')}
        {!!r.objects.length && <details>
          <summary>{t('Locais e temas', 'Places and topics', 'Объекты и темы')} ({r.objects.length})</summary>
          <ul>{r.objects.map(object => <li key={object}>{object}</li>)}</ul>
        </details>}
      </article>)}
      {limit < results.length && <button onClick={() => setLimit(limit + batch)}>
        {t('Mostrar mais', 'Show more', 'Показать ещё')} · {Math.min(batch, results.length - limit)}</button>}
    </div>
  </main>;
}
