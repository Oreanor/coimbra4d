import { LANGS, setLang, type Lang } from '@/i18n';
import { UI, say } from '../lib/texts';
import Seal from './Seal';
import styles from './Loading.module.css';

const origins = {
  ru: `В римские времена город на холме над Мондегу назывался Эминием.

Неподалёку стоял другой город, Конимбрига. Когда он пришёл в упадок, многие его жители переселились в Эминий.

Сюда перенесли и епископскую кафедру. Вместе с ней город унаследовал имя старой епархии. Со временем оно превратилось в знакомое нам «Коимбра».`,
  pt: `No tempo dos Romanos, a cidade na colina sobre o Mondego chamava-se Emínio.

Ali perto ficava outra cidade, Conímbriga. Quando esta entrou em declínio, muitos dos seus habitantes mudaram-se para Emínio.

A sede episcopal também passou para Emínio. A cidade herdou o nome da antiga diocese, que com o tempo se transformou no que hoje conhecemos como Coimbra.`,
  en: `In Roman times, the city on the hill above the Mondego was called Aeminium.

Another city, Conimbriga, stood nearby. As it declined, many of its people moved to Aeminium.

The bishop’s seat moved here too. The city inherited the name of the old diocese. Over time, that name became the one we know today as Coimbra.`,
};

export default function Loading({ lang, share, blind, failed }: {
  lang: Lang; share: number; blind: boolean; failed: boolean;
}) {
  const percent = Math.floor(share * 100);
  return <div className={styles.screen} lang={lang}>
    <Seal />
    <div className={styles.title}>COIMBRA 4D</div>
    <div className={styles.story} tabIndex={0}>
      <p key={lang}>{origins[lang]}</p>
    </div>
    <div className={styles.status} role="status">
      {!blind && !failed && <div><span style={{ width: percent + '%' }} /></div>}
      {say(blind ? UI.blind : failed ? UI.failed : UI.loading, lang, { share: percent })}
    </div>
    <div className={styles.languages} role="group" aria-label={say(UI.language, lang)}>
      {LANGS.map(({ id, name }) => <button type="button" key={id} lang={id}
        aria-pressed={lang === id} onClick={() => setLang(id)}>{name}</button>)}
    </div>
  </div>;
}
