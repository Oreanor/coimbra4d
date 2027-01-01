import { memo, useState, type CSSProperties } from 'react';
import { useLang } from '@/i18n/react';
import { SNAPSHOTS } from '../../lib/snapshots';
import { clock } from '../../lib/summerClock';
import type { VoiceChoice } from '../../lib/narration';
import { MapSheet } from '../MapSheet';
import KeysPanel from '../KeysPanel';
import ClockFace from '../ClockFace';
import Settings, { type Theme } from '../Settings';
import { Narration } from '../Narration';
import { Name } from './Name';
import { TimelinePanel } from './TimelinePanel';
import { StoryPanel } from './StoryPanel';
import { FADE_MS } from './controls';
import { useScene, type ViewerProps } from './useScene';
import { keep, recall } from './preferences';
import './viewer.css';

const timing = { '--cb-fade': FADE_MS + 'ms' } as CSSProperties;

export default memo(function Viewer(props: ViewerProps) {
  const {
    host,
    overlay,
    markerLayer,
    names,
    signs,
    onName,
    uiHidden,
    timeline,
    story,
    drop,
    face,
    hour,
    keysShown,
    setKeysShown,
    sound,
    waterSound,
    setWaterSound,
    level,
    chooseLevel,
  } = useScene(props);
  const { entered } = props;
  const [theme, setTheme] = useState<Theme>(() => (recall('theme') === 'dark' ? 'dark' : 'light'));
  const [markersShown, setMarkersShown] = useState(() => recall('markers') !== '0');
  const [voice, setVoice] = useState<VoiceChoice>(() => (recall('voice') === 'male' ? 'male' : 'female'));
  const lang = useLang(),
    snapshot = SNAPSHOTS[timeline.point];
  const detail = story !== null;
  return (
    <div className="cb-root" data-theme={theme} style={timing}>
      <div ref={host} style={{ position: 'absolute', inset: 0, touchAction: 'none' }} />
      <div ref={overlay} className="cb-overlay" hidden={uiHidden || !entered}>
        <div ref={markerLayer} hidden={!markersShown}>
          {names.map(({ id, name, called, trust, approximate, needsModel, bygone }) => (
            <Name
              approximate={approximate}
              needsModel={needsModel}
              bygone={bygone}
              key={id}
              id={id}
              its={name ?? called}
              trust={trust}
              lang={lang}
              signs={signs}
              onOpen={onName}
            />
          ))}
        </div>
        {entered && (
          <Narration lang={lang} preference={voice} year={snapshot.year}>
            <TimelinePanel
              {...timeline}
              lang={lang}
              snapshot={snapshot}
              detail={detail}
              markersShown={markersShown}
              toggleMarkers={() => {
                setMarkersShown(!markersShown);
                keep('markers', markersShown ? '0' : '1');
              }}
            />
            {face && (
              <ClockFace year={snapshot.year} from={face.from} to={face.to} leaving={face.out} lang={lang} />
            )}
            {keysShown && <KeysPanel hour={clock(hour)} lang={lang} onClose={() => setKeysShown(false)} />}
            {detail && <StoryPanel story={story} snapshot={snapshot} names={names} lang={lang} drop={drop} />}
            <Settings
              hidden={uiHidden}
              lang={lang}
              theme={theme}
              onTheme={(it) => {
                setTheme(it);
                keep('theme', it);
              }}
              onKeys={() => setKeysShown(true)}
              onVoice={(it) => {
                setVoice(it);
                keep('voice', it);
              }}
              level={level}
              onLevel={chooseLevel}
              waterSound={waterSound}
              onWaterSound={(on) => {
                sound.current?.setEnabled(on);
                setWaterSound(on);
                keep('fountainSound', on ? '1' : '0');
              }}
            />
          </Narration>
        )}
        {entered && !detail && (
          <MapSheet key={snapshot.id} sheet={snapshot.sheet} lang={lang} hidden={uiHidden} />
        )}
      </div>
    </div>
  );
});
