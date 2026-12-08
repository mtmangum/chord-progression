import type { Chord, MusicalKey } from '../domain/music';

interface ChordPaletteProps {
  musicalKey: MusicalKey;
  selected: Chord;
  onInspect: (chord: Chord) => void;
}

export function ChordPalette({ musicalKey, selected, onInspect }: ChordPaletteProps) {
  return (
    <section className="panel chord-panel" aria-labelledby="key-title">
      <div className="section-heading">
        <h2 id="key-title">{musicalKey.name}</h2>
        <span className="badge">7 diatonic chords</span>
      </div>
      <div className="chords">
        {musicalKey.chords.map((chord) => (
          <button
            className={`chord ${chord.quality}`}
            key={chord.degree}
            aria-pressed={chord.name === selected.name}
            onClick={() => onInspect(chord)}
          >
            <span className="degree">{chord.degree}</span>
            <strong>{chord.name}</strong>
            <span className="quality">
              {chord.quality === 'diminished' ? 'Dim.' : chord.quality}
            </span>
          </button>
        ))}
      </div>
      <p className="hint">Uppercase = major · lowercase = minor · ° = diminished</p>
    </section>
  );
}
