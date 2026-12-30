'use client';

import { useEffect, useState } from 'react';
import type { Project } from '../../cities/project';
import { references, type EvidenceEntry } from '../../cities/evidence';
import { chooseLanguage, datedCaption, directionOf, displayYear } from '../../src/i18n/languages';

const words = {
  he: { title: 'מקורות', location: 'מיקום', appearance: 'מראה', note: 'הערות', terrain: 'תבליט', vectors: 'מפה וקטורית', wall: 'חומה', monument: 'מבנה',
    house: 'בית', street: 'רחוב', plant: 'צמח', lamp: 'פנס', known: 'מאומת', restored: 'עדות עקיפה',
    guess: 'השערה', loading: 'טוען…', error: 'טעינת מפתח המקורות נכשלה.', missing: 'הפריט לא נמצא בתקופה זו.' },
  ar: { title: 'المصادر', location: 'الموقع', appearance: 'المظهر', note: 'ملاحظات', terrain: 'التضاريس', vectors: 'خريطة متجهة', wall: 'سور', monument: 'معلم',
    house: 'منزل', street: 'شارع', plant: 'نبات', lamp: 'مصباح', known: 'مؤكد', restored: 'أدلة غير مباشرة',
    guess: 'افتراض', loading: 'جارٍ التحميل…', error: 'تعذّر تحميل فهرس المصادر.', missing: 'لم يُعثر على العنصر في هذه الفترة.' },
  en: { title: 'Sources', location: 'Location', appearance: 'Appearance', note: 'Notes', terrain: 'Terrain', vectors: 'Vector map', wall: 'Wall', monument: 'Structure',
    house: 'House', street: 'Street', plant: 'Plant', lamp: 'Lamp', known: 'Confirmed', restored: 'Indirect evidence',
    guess: 'Conjectural', loading: 'Loading…', error: 'Could not load the source index.', missing: 'Object not found in this period.' },
  pt: { title: 'Fontes', location: 'Localização', appearance: 'Aspeto', note: 'Notas', terrain: 'Relevo', vectors: 'Mapa vetorial', wall: 'Muro', monument: 'Estrutura',
    house: 'Casa', street: 'Rua', plant: 'Planta', lamp: 'Candeeiro', known: 'Confirmado', restored: 'Indícios indiretos',
    guess: 'Hipótese', loading: 'A carregar…', error: 'Não foi possível carregar as fontes.', missing: 'Objeto não encontrado nesta época.' },
  ru: { title: 'Источники', location: 'Место', appearance: 'Облик', note: 'Выписка', terrain: 'Рельеф', vectors: 'Векторная карта', wall: 'Стена', monument: 'Сооружение',
    house: 'Дом', street: 'Улица', plant: 'Растение', lamp: 'Фонарь', known: 'Подтверждено', restored: 'Косвенные данные',
    guess: 'Гипотеза', loading: 'Загрузка…', error: 'Не удалось загрузить указатель источников.', missing: 'Объект не найден в этой эпохе.' },
};

export default function CitySources({ city }: { city: Project }) {
  const { timeline, assetRoot, languages, primaryLanguage } = city.settings;
  const [lang, setLang] = useState(primaryLanguage);
  const [hash, setHash] = useState('');
  const [data, setData] = useState<{ period: string; entries?: EvidenceEntry[] }>();
  const [requested, kind, id] = hash.split('/');
  const { id: period, year } = timeline.find(p => p.id === requested) ?? timeline[0];
  const text = words[lang];
  useEffect(() => {
    const change = () => setHash(location.hash.slice(1));
    change();
    setLang(chooseLanguage(languages, new URLSearchParams(location.search).get('lang') ?? primaryLanguage, navigator.languages));
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, [languages, primaryLanguage]);
  useEffect(() => {
    const controller = new AbortController();
    fetch(assetRoot + '/' + period + '/evidence.json', { signal: controller.signal })
      .then(async res => {
        if (!res.ok) throw new Error(String(res.status));
        const entries: EvidenceEntry[] = await res.json();
        if (!controller.signal.aborted) setData({ period, entries });
      }).catch(() => { if (!controller.signal.aborted) setData({ period }); });
    return () => controller.abort();
  }, [assetRoot, period]);
  const sources = new Map(city.sources.map(s => [s.id, s]));
  const link = (key: string) => {
    const s = sources.get(key);
    if (!s) return <li key={key}>{key}</li>;
    const note = assetRoot + '/sources/' + key + '.txt';
    return <li key={key}><a href={s.url}><bdi>{s.title}</bdi></a>{s.url !== note && <> · <a href={note}>{text.note}</a></>}</li>;
  };
  const entries = data?.entries?.filter(e => !kind || (period === requested && e.kind === kind && e.id === id));
  return <main lang={lang} dir={directionOf(lang)} style={{ maxWidth: 760, margin: 'auto', padding: '32px 20px', font: '17px/1.5 system-ui' }}>
    <a href="/">{directionOf(lang) === 'rtl' ? '→ ' : '← '}<bdi>{city.title[lang]}</bdi></a>
    <h1>{text.title}</h1>
    <ul>{city.sources.map(s => link(s.id))}</ul>
    <nav style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {timeline.map(p => <a key={p.id} href={'#' + p.id} aria-current={p.id === period ? 'page' : undefined}
        style={{ fontWeight: p.id === period ? 700 : 400 }}><bdi dir="ltr">{displayYear(p.year, lang)}</bdi></a>)}
    </nav>
    <h2>{datedCaption(city.periods[period].name[lang], year, lang)}</h2>
    {data?.period !== period ? <p role="status">{text.loading}</p> : !entries ? <p role="alert">{text.error}</p> :
      !entries.length ? <p>{text.missing}</p> : entries.map(e => {
        const key = period + '/' + e.kind + '/' + e.id;
        const name = e.kind === 'house' && city.periods[period].places.find(p => p.id === e.id)?.called[lang];
        return <article key={key} style={{ borderTop: '1px solid #bcb29e' }}>
          <h3><a href={'#' + key}><bdi>{name || text[e.kind]}</bdi>{e.kind !== 'terrain' && <> · <bdi dir="ltr">{e.id}</bdi></>}</a></h3>
          {e.location.trust && <div>{text.location} · {text[e.location.trust]}</div>}
          <ul>{references(e.location).map(link)}</ul>
          {e.appearance && <><div>{text.appearance} · {text[e.appearance.trust]}</div>
            <ul>{references(e.appearance).map(link)}</ul></>}
        </article>;
      })}
  </main>;
}
