import { useEffect, useRef, useSyncExternalStore } from 'react';
import { LANGS, setLang, type Lang } from '@/i18n/locale';
import { UI, say } from '../lib/uiText';
import { project } from '../cities/project';
import { Seal, coverTitle, origins } from '#city-cover';
import styles from './Loading.module.css';

const never = () => () => {};

export default function Loading({ lang, share, blind, failed, onEnter }: {
  lang: Lang; share: number; blind: boolean; failed: boolean; onEnter: () => void;
}) {
  const percent = Math.floor(share * 100), done = share >= 1;
  // The server cannot know the language: its page keeps the words hidden until the browser has chosen one.
  const known = useSyncExternalStore(never, () => true, () => false);
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (done) go.current?.focus({ preventScroll: true }); }, [done]);
  return <div className={styles.screen} lang={lang} data-known={known} data-done={done} onClick={done ? onEnter : undefined}>
    {!project && <Seal />}
    <div className={styles.title}>{project?.title[lang] ?? coverTitle}</div>
    <div className={styles.story} tabIndex={0}>
      <p key={lang}>{(project?.intro ?? origins)[lang]}</p>
    </div>
    <div className={styles.status} role="status">
      {done ? <button ref={go} type="button" className={styles.enter}>{say(UI.enter, lang)}</button> : <>
      {!blind && !failed && <div><span style={{ width: percent + '%' }} /></div>}
      {say(blind ? UI.blind : failed ? UI.failed : UI.loading, lang, { share: percent })}
      </>}
    </div>
    <div className={styles.languages} role="group" aria-label={say(UI.language, lang)}
      onClick={(e) => e.stopPropagation()}>
      {LANGS.map(({ id, name }) => <button type="button" key={id} lang={id}
        aria-pressed={lang === id} onClick={() => setLang(id)}>{name}</button>)}
    </div>
  </div>;
}
