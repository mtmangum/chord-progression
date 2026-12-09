import { fretboardPositions, type FretboardPosition, GuitarVoicing } from '../domain/GuitarVoicing';
import type { Chord } from '../domain/music';
import { ChordDiagram, ChordLegend } from './ChordDiagram';

interface SelectedChordProps {
  chord: Chord;
  voicing: GuitarVoicing;
  position: FretboardPosition;
  onPositionChange: (position: FretboardPosition) => void;
  onHear: () => void;
  onVoicingChange: (voicing: GuitarVoicing) => void;
}

export function SelectedChord({
  chord,
  voicing,
  position,
  onPositionChange,
  onHear,
  onVoicingChange,
}: SelectedChordProps) {
  const alternatives = GuitarVoicing.alternatives(chord, voicing, position);

  return (
    <aside className="panel detail" aria-labelledby="detail-title">
      <div className="eyebrow">SELECTED CHORD</div>
      <label className="position-setting">
        Position
        <select
          value={position}
          onChange={(event) => onPositionChange(event.target.value as FretboardPosition)}
        >
          {fretboardPositions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <div className="selected-heading">
        <h2 id="detail-title">{chord.name}</h2>
        <span className={`quality-tag ${chord.quality}`}>{chord.quality}</span>
      </div>
      <p className="chord-notes">{chord.notes.map((note) => note.name).join(' · ')}</p>
      <ChordDiagram chord={chord} voicing={voicing} />
      <p className="fret-values">
        <span>Frets</span> {voicing.frets.map((fret) => (fret < 0 ? '×' : fret)).join('  ')}
      </p>
      <button className="hear-button" onClick={onHear}>
        ▶ Hear chord
      </button>
      <p className="hint">
        ○ Open string <span>× Muted string</span>
      </p>
      <ChordLegend />
      {alternatives.length > 0 && (
        <div className="alternate-voicings">
          <h3>Other voicings</h3>
          <div className="alternate-list" role="group" aria-label="Other guitar voicings">
            {alternatives.map((alternative) => (
              <button
                key={alternative.frets.join(',')}
                type="button"
                className="voicing-option"
                aria-label={`Hear ${chord.name} voicing, frets ${alternative.frets.map((fret) => (fret < 0 ? 'muted' : fret)).join(', ')}`}
                onClick={() => onVoicingChange(alternative)}
              >
                <span>{alternative.baseFret}fr</span>
                <code>{alternative.frets.map((fret) => (fret < 0 ? '×' : fret)).join(' ')}</code>
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="tuning">Standard tuning · E A D G B E</p>
    </aside>
  );
}
