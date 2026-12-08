import {
  fretboardPositions,
  type FretboardPosition,
  type GuitarVoicing,
} from '../domain/GuitarVoicing';
import type { Chord } from '../domain/music';
import { ChordDiagram } from './ChordDiagram';

interface SelectedChordProps {
  chord: Chord;
  voicing: GuitarVoicing;
  position: FretboardPosition;
  onPositionChange: (position: FretboardPosition) => void;
  onHear: () => void;
}

export function SelectedChord({
  chord,
  voicing,
  position,
  onPositionChange,
  onHear,
}: SelectedChordProps) {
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
      <p className="tuning">Standard tuning · E A D G B E</p>
    </aside>
  );
}
