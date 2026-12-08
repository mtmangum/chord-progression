import { MusicalKey, type Mode } from '../domain/music';

interface KeyControlsProps {
  musicalKey: MusicalKey;
  tempo: number;
  onKeyChange: (index: number, mode?: Mode) => void;
  onTempoChange: (tempo: number) => void;
}

const tempos = [60, 80, 100, 120, 140];
const modes = [
  { value: 'major', label: 'Major' },
  { value: 'minor', label: 'Natural minor' },
] as const;

export function KeyControls({ musicalKey, tempo, onKeyChange, onTempoChange }: KeyControlsProps) {
  return (
    <section className="panel key-panel" aria-label="Key and playback settings">
      <div className="controls">
        <div className="mode-switch" aria-label="Scale mode">
          {modes.map((mode) => (
            <button
              key={mode.value}
              aria-pressed={musicalKey.mode === mode.value}
              onClick={() => onKeyChange(musicalKey.index, mode.value)}
            >
              {mode.label}
            </button>
          ))}
        </div>
        <label className="tempo">
          Tempo
          <select value={tempo} onChange={(event) => onTempoChange(Number(event.target.value))}>
            {tempos.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <span>BPM</span>
        </label>
      </div>
      <div className="keys" aria-label="Musical key">
        {Array.from({ length: MusicalKey.count }, (_, index) => (
          <button
            key={index}
            aria-pressed={index === musicalKey.index}
            onClick={() => onKeyChange(index)}
          >
            {new MusicalKey(index, musicalKey.mode).label}
          </button>
        ))}
      </div>
    </section>
  );
}
