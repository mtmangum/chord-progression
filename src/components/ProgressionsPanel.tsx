import type { GuitarVoicing } from '../domain/GuitarVoicing';
import type { VoicedProgression } from '../domain/VoicedProgression';
import type { Chord } from '../theory';
import type { PlaybackStep } from '../services/ProgressionPlayer';
import { SongExample } from './SongExample';

interface ProgressionsPanelProps {
  progressions: readonly VoicedProgression[];
  tempo: number;
  onTempoChange: (tempo: number) => void;
  songSelectionKey: string;
  step: PlaybackStep | null;
  onInspect: (chord: Chord, voicing: GuitarVoicing) => void;
  onToggle: (progression: VoicedProgression) => void;
}

interface ProgressionRowProps extends Omit<
  ProgressionsPanelProps,
  'progressions' | 'tempo' | 'onTempoChange'
> {
  progression: VoicedProgression;
}

function ProgressionRow({
  progression,
  songSelectionKey,
  step,
  onInspect,
  onToggle,
}: ProgressionRowProps) {
  const isPlaying = step?.progressionId === progression.id;
  const action = isPlaying ? 'Stop' : 'Play';

  return (
    <article className={`progression ${isPlaying ? 'is-playing' : ''}`}>
      <div className="progression-info">
        <h3>{progression.label}</h3>
        <p>{progression.style}</p>
      </div>
      <SongExample
        key={`${songSelectionKey}-${progression.id}`}
        progression={progression.progression}
      />
      <div className="progression-actions">
        <div className="sequence">
          {progression.chords.map((chord, index) => (
            <button
              key={index}
              className={isPlaying && step.index === index ? 'playing' : ''}
              aria-label={`${chord.name}, chord ${index + 1} in ${progression.label}`}
              onClick={() => onInspect(chord, progression.voicings[index])}
            >
              {chord.name}
            </button>
          ))}
        </div>
        <button
          className="play-button"
          aria-label={`${action} ${progression.label}`}
          onClick={() => onToggle(progression)}
        >
          <span aria-hidden="true">{isPlaying ? '■' : '▶'}</span>
          <span>{action}</span>
        </button>
      </div>
    </article>
  );
}

const tempos = [60, 80, 100, 120, 140];

export function ProgressionsPanel({
  progressions,
  tempo,
  onTempoChange,
  ...rowProps
}: ProgressionsPanelProps) {
  return (
    <section className="panel progressions-panel" aria-labelledby="progression-title">
      <div className="section-heading">
        <h2 id="progression-title">Common progressions</h2>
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
      <div className="progressions">
        {progressions.map((progression) => (
          <ProgressionRow key={progression.id} progression={progression} {...rowProps} />
        ))}
      </div>
      <p className="hint progression-hint">
        Two beats per chord · Loops until stopped.
        <span className="song-example-note">
          {' '}
          Song examples follow the pattern, not your selected key.
        </span>
      </p>
    </section>
  );
}
