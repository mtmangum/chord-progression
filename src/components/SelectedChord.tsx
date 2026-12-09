import {
  fretboardPositions,
  type FretboardPosition,
  GuitarVoicing,
  type Inversion,
  inversions,
} from '../domain/GuitarVoicing';
import type { Chord } from '../theory';
import { ChordDiagram, ChordLegend } from './ChordDiagram';
import { qualityLabels } from './qualityLabels';
import { Segmented } from './Segmented';

interface SelectedChordProps {
  chord: Chord;
  voicing: GuitarVoicing;
  position: FretboardPosition;
  onPositionChange: (position: FretboardPosition) => void;
  onInversionChange: (inversion: Inversion) => void;
  onHear: () => void;
}

export function SelectedChord({
  chord,
  voicing,
  position,
  onPositionChange,
  onInversionChange,
  onHear,
}: SelectedChordProps) {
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
        <span className={`quality-tag ${chord.quality}`}>{qualityLabels[chord.quality]}</span>
      </div>
      <p className="chord-notes">{chord.notes.map((note) => note.name).join(' · ')}</p>
      <ChordDiagram chord={chord} voicing={voicing} />
      <ChordLegend seventh={chord.notes.length > 3} />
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
            options={inversions.slice(0, chord.notes.length)}
            value={inversion}
            onChange={onInversionChange}
          />
        </div>
      </div>
      <button className="hear-button" onClick={onHear}>
        ▶ Hear chord
      </button>
    </aside>
  );
}
