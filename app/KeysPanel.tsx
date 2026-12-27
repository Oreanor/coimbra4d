'use client';

import type { Lang } from '@/i18n/messages';
import { CONTROLS, UI, say } from '../lib/texts';
import { Panel } from './Panel';

// What the keys and the mouse do: K or Esc brings it up over the middle of the picture and takes it away again.

export default function KeysPanel({ hour, lang, onClose }: { hour: string; lang: Lang; onClose: () => void }) {
  return <Panel of="keys" name={say(UI.keys, lang)} lang={lang} onClose={onClose}
    style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', zIndex: 4, width: 460, maxWidth: 'calc(100% - 32px)', maxHeight: 'calc(100% - 32px)' }}>
    <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '7px 18px', margin: 0 }}>
      {CONTROLS.map(({ keys, does }) => <div key={keys.en} style={{ display: 'contents' }}>
        <dt style={{ fontWeight: 600 }}>{say(keys, lang)}</dt>
        <dd style={{ margin: 0 }}>{say(does, lang, { hour })}</dd>
      </div>)}
    </dl>
  </Panel>;
}
