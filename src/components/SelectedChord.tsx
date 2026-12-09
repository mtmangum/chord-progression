import {
  fretboardPositions,
  type FretboardPosition,
  GuitarVoicing,
  type Inversion,
  inversions,
} from '../domain/GuitarVoicing';
import type { Chord } from '../theory';
import { ChordDiagram, ChordLegend } from './ChordDiagram';
import { Segmented } from './Segmented';

interface SelectedChordProps {
  chord: Chord;
  voicing: GuitarVoicing;
  position: FretboardPosition;
  onPositionChange: (position: FretboardPosition) => void;
  onInversionChange: (inversion: Inversion) => void;
  onHear: () => void;
  onVoicingChange: (voicing: GuitarVoicing) => void;
}

export function SelectedChord({
  chord,
  voicing,
  position,
  onPositionChange,
  onInversionChange,
  onHear,
  onVoicingChange,
}: SelectedChordProps) {
  const alternatives = GuitarVoicing.alternatives(chord, voicing, position);
  const inversion = voicing.inversionOf(chord);
  const bass = chord.notes[inversion].name;

  return (
    <aside className="panel detail" aria-labelledby="detail-heading">
      <div className="section-heading">
        <h2 id="detail-heading">Selected chord</h2>
      </div>
      <div className="selected-heading">
        <strong id="detail-title" className={inversion ? 'chord-title is-slash' : 'chord-title'}>
          {inversion ? `${chord.name}/${bass}` : chord.name}
        </strong>
        <span className={`quality-tag ${chord.quality}`}>{chord.quality}</span>
      </div>
      <p className="chord-notes">{chord.notes.map((note) => note.name).join(' · ')}</p>
      <ChordDiagram chord={chord} voicing={voicing} />
      <ChordLegend />
      <div className="voicing-controls">
        <div>
          <span className="control-label" aria-hidden="true">
            Position
          </span>
          <Segmented
            label="Position"
            options={fretboardPositions}
            value={position}
            onChange={onPositionChange}
          />
        </div>
        <div>
          <span className="control-label" aria-hidden="true">
            Inversion
          </span>
          <Segmented
            label="Inversion"
            options={inversions}
            value={inversion}
            onChange={onInversionChange}
          />
        </div>
      </div>
      <button className="hear-button" onClick={onHear}>
        ▶ Hear chord
      </button>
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
    </aside>
  );
}
