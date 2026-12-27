export type VoiceChoice = 'male' | 'female';

// Web Speech gives us names and locales, but no gender. Only offer a choice we
// can identify. An unnamed system voice is still useful for reading the story.
function namedVoice(name: string): VoiceChoice | undefined {
  const words = name.toLowerCase().replace(/neural\b/g, '').split(/[^\p{L}]+/u);
  if (words.some(w => /^(female|feminina|женский)$/.test(w))) return 'female';
  if (words.some(w => /^(male|masculina|мужской)$/.test(w))) return 'male';
  for (const word of words) {
    if (/^(irina|milena|katya|svetlana|dariya|ирина|милена|катя|светлана|дарья|h[ée]lia|joana|raquel|fernanda|luciana|francisca|maria|hazel|susan|zira|samantha|karen|serena|sonia|libby|jenny|aria|emma)$/.test(word)) return 'female';
    if (/^(pavel|yuri|dmitry|dmitri|павел|юрий|дмитрий|duarte|joaquim|ant[oôó]nio|daniel|george|david|mark|alex|oliver|ryan|guy|brian|james)$/.test(word)) return 'male';
  }
}

type Voice = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'default'>;
const tag = (lang: string) => lang.toLowerCase().replaceAll('_', '-');

/** Prefer the local accent (especially pt-PT) and natural voices within it. */
export function voicesFor<T extends Voice>(voices: readonly T[], locale: string) {
  const target = tag(locale), language = target.split('-')[0];
  const rank = (v: T) => (tag(v.lang) === target ? 4 : 0) + (/natural|neural|premium/i.test(v.name) ? 2 : 0) + Number(v.default);
  const matches = voices.filter(v => tag(v.lang).split('-')[0] === language).sort((a, b) => rank(b) - rank(a));
  const male = matches.find(v => namedVoice(v.name) === 'male');
  const female = matches.find(v => namedVoice(v.name) === 'female');
  return { male, female, fallback: female ?? male ?? matches[0] };
}

/** Some browser voices cut off long utterances. Prefer a sentence or a clause
 * boundary, then a space. Never skip part of a long story. */
export function phrases(text: string) {
  const lines: string[] = [];
  let rest = text.trim().replace(/\s+/g, ' ');
  while (rest.length > 150) {
    const part = rest.slice(0, 151);
    const end = Math.max(part.lastIndexOf('. '), part.lastIndexOf('! '), part.lastIndexOf('? '));
    const clause = Math.max(part.lastIndexOf(', '), part.lastIndexOf('; '), part.lastIndexOf(': '));
    const at = end >= 0 ? end + 1 : clause > 60 ? clause + 1 : part.lastIndexOf(' ');
    if (at < 0) break;
    lines.push(rest.slice(0, at));
    rest = rest.slice(at).trimStart();
  }
  if (rest) lines.push(rest);
  return lines;
}

/** Start on the button click and queue only the next phrase. A cancelled
 * utterance can still send an end or error event after another panel starts. */
export function readStory(text: string, locale: string, voice: SpeechSynthesisVoice | undefined, finish: (failed: boolean) => void) {
  const lines = phrases(text);
  let active: SpeechSynthesisUtterance | null = null;
  const next = () => {
    const line = lines.shift();
    if (!line) { finish(false); return; }
    try {
      const utterance = active = new SpeechSynthesisUtterance(line);
      utterance.lang = voice?.lang || locale;
      if (voice) utterance.voice = voice;
      utterance.onend = () => {
        if (active !== utterance) return;
        active = null;
        next();
      };
      utterance.onerror = () => {
        if (active !== utterance) return;
        active = null;
        finish(true);
      };
      speechSynthesis.speak(utterance);
    } catch {
      active = null;
      finish(true);
    }
  };
  next();
  return () => {
    if (!active) return;
    active = null;
    speechSynthesis.cancel();
  };
}
