import { useEffect, useRef, useSyncExternalStore } from 'react';
import { LANGS, getLang, onLangChange, setLang } from '@/i18n/locale';
import { UI, say } from '../lib/uiText';
import { project } from '../cities/project';
import { Seal, coverTitle, origins } from '#city-cover';
import styles from './Loading.module.css';

export default function Loading({ share, blind, failed, onEnter }: {
  share: number; blind: boolean; failed: boolean; onEnter: () => void;
}) {
  const percent = Math.floor(share * 100), done = share >= 1;
  // The server cannot know the language: its page carries no words, so that none appear in a wrong one.
  const lang = useSyncExternalStore(onLangChange, getLang, () => null);
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (done) go.current?.focus({ preventScroll: true }); }, [done]);
  return <div className={styles.screen} lang={lang ?? undefined}>
    {!project && <Seal />}
    <div className={styles.title}>{(lang && project?.title[lang]) ?? coverTitle}</div>
    <div className={styles.story} tabIndex={0}>
      {lang && <p key={lang}>{(project?.intro ?? origins)[lang]}</p>}
    </div>
    <div className={styles.status} role="status">
      {lang && (done ? <button ref={go} type="button" className={styles.enter} onClick={onEnter}>{say(UI.enter, lang)}</button> : <>
      {!blind && !failed && <div><span style={{ width: percent + '%' }} /></div>}
      {say(blind ? UI.blind : failed ? UI.failed : UI.loading, lang, { share: percent })}
      </>)}
    </div>
    <div className={styles.languages} role="group" aria-label={lang ? say(UI.language, lang) : undefined}>
      {lang && LANGS.map(({ id, name }) => <button type="button" key={id} lang={id}
        aria-pressed={lang === id} onClick={() => setLang(id)}>{name}</button>)}
    </div>
  </div>;
}
