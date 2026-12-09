import type { Chord, Extension, MusicalKey } from '../theory';
import { qualityLabels } from './qualityLabels';
import { Segmented } from './Segmented';

interface ChordPaletteProps {
  musicalKey: MusicalKey;
  extension: Extension;
  selected: Chord;
  onExtensionChange: (extension: Extension) => void;
  onInspect: (chord: Chord) => void;
}

const extensions = [
  { value: 'triads', label: 'Triads' },
  { value: 'sevenths', label: '7ths' },
  { value: 'ninths', label: '9ths' },
] as const;

export function ChordPalette({
  musicalKey,
  extension,
  selected,
  onExtensionChange,
  onInspect,
}: ChordPaletteProps) {
  const chords = musicalKey.chordsFor(extension);
  return (
    <section className="panel chord-panel" aria-labelledby="key-title">
      <div className="section-heading">
        <h2 id="key-title">{musicalKey.name}</h2>
        <Segmented
          label="Chord type"
          options={extensions}
          value={extension}
          onChange={onExtensionChange}
        />
      </div>
      <div className={extension === 'triads' ? 'chords' : 'chords is-seventh'}>
        {chords.map((chord) => (
          <button
            className={`chord ${chord.quality}`}
            key={chord.degree}
            aria-pressed={chord.root.name === selected.root.name}
            onClick={() => onInspect(chord)}
          >
            <span className="degree">{chord.degree}</span>
            <strong className={chord.name.length > 6 ? 'is-long' : undefined}>{chord.name}</strong>
            <span className="quality">{qualityLabels[chord.quality]}</span>
          </button>
        ))}
      </div>
      <p className="hint">
        {extension === 'triads'
          ? 'Uppercase = major · lowercase = minor · ° = diminished'
          : 'Uppercase = major · lowercase = minor · ø = half-diminished'}
      </p>
    </section>
  );
}
