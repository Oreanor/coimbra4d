'use client';

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { LANGS, type Lang } from '@/i18n/messages';
import { readStory, voicesFor, type VoiceChoice } from '../lib/narration';
import { say, UI } from '../lib/texts';

function useNarrator(lang: Lang, preference: VoiceChoice, year: number) {
  const locale = LANGS.find(it => it.id === lang)!.locale;
  const [voices, setVoices] = useState<SpeechSynthesisVoice[] | null>(null);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return;
    const update = () => setVoices(synth.getVoices());
    update();
    synth.addEventListener('voiceschanged', update);
    return () => synth.removeEventListener('voiceschanged', update);
  }, []);
  const choices = useMemo(() => voicesFor(voices ?? [], locale), [voices, locale]);
  // Keep the preference when switching to a language with just one voice.
  const voice = choices[preference] ?? choices.fallback;
  const missing = !!voices?.length && !voice;
  const [active, setActive] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!failed) return;
    const timer = setTimeout(() => setFailed(false), 5000);
    return () => clearTimeout(timer);
  }, [failed]);
  const playing = useRef<{ id: string; cancel: () => void } | null>(null);
  const stop = useCallback((id?: string) => {
    if (id && playing.current?.id !== id) return;
    playing.current?.cancel();
    playing.current = null;
    setActive(null);
    setFailed(false);
  }, []);
  useEffect(() => () => stop(), [stop, lang, preference, year]);
  const toggle = (id: string, text: string) => {
    stop();
    if (active === id) return;
    setActive(id);
    const cancel = readStory(text, locale, voice, (error) => {
      setActive(null);
      setFailed(error);
    });
    playing.current = { id, cancel };
  };
  return { lang, supported: !!voices, choices, voice, missing, active, failed, toggle, stop };
}

const Narrator = createContext<ReturnType<typeof useNarrator> | null>(null);

export function Narration({ lang, preference, year, children }: { lang: Lang; preference: VoiceChoice; year: number; children: ReactNode }) {
  const narrator = useNarrator(lang, preference, year);
  return <Narrator.Provider value={narrator}>
    {children}
    {narrator.failed && <div role="status" className="cb-paper" style={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', padding: '7px 14px' }}>
      {say(UI.readFailed, lang)}
    </div>}
  </Narrator.Provider>;
}

export function ReadAloud({ text }: { text: string }) {
  const id = useId(), narrator = useContext(Narrator)!;
  const { lang, stop, active, supported, missing } = narrator;
  useEffect(() => () => stop(id), [id, text, stop]);
  if (!supported) return null;
  const reading = id === active;
  const label = say(reading ? UI.stopReading : missing ? UI.noVoice : UI.readAloud, lang);
  return <button type="button" className="cb-close cb-speak" title={label} aria-label={label} disabled={missing && !reading}
    aria-pressed={reading} onClick={() => narrator.toggle(id, text)}>
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round">
      {reading ? <rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" /> : <>
        <path d="M3 9h4l5-4v14l-5-4H3z" />
        <path d="M16 8.5a5 5 0 0 1 0 7M19 5.5a9.3 9.3 0 0 1 0 13" />
      </>}
    </svg>
  </button>;
}

export function VoicePicker({ onChoose }: { onChoose: (choice: VoiceChoice) => void }) {
  const { lang, supported, choices, voice, missing } = useContext(Narrator)!;
  if (!supported) return null;
  return <div role="group" aria-label={say(UI.voice, lang)} style={{ marginBottom: 12 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ flex: 1 }}>{say(UI.voice, lang)}</span>
      {(['male', 'female'] as const).map(choice => {
        const option = choices[choice], label = say(UI[choice], lang);
        return <button key={choice} type="button" className="cb-choice" aria-label={label} title={option ? option.name : label}
          disabled={!option} aria-pressed={!!option && option === voice} onClick={() => onChoose(choice)}>
          {label[0]}
        </button>;
      })}
    </div>
    {!choices.male && !choices.female && <div style={{ fontSize: 13, marginTop: 4 }}>{say(missing ? UI.noVoice : UI.systemVoice, lang)}</div>}
  </div>;
}
