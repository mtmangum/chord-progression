import {
  fretboardPositions,
  type FretboardPosition,
  GuitarVoicing,
  type Inversion,
  inversions,
} from '../domain/GuitarVoicing';
import type { Chord, Quality } from '../theory';
import { ChordDiagram, ChordLegend } from './ChordDiagram';
import { qualityLabels } from './qualityLabels';
import { Segmented } from './Segmented';

interface SelectedChordProps {
  chord: Chord;
  /** The chord before any variation; its variations fill the Variation menu. */
  base: Chord;
  voicing: GuitarVoicing;
  position: FretboardPosition;
  onPositionChange: (position: FretboardPosition) => void;
  onInversionChange: (inversion: Inversion) => void;
  onVariationChange: (quality: Quality) => void;
  onHear: () => void;
}

const variationLabels: Partial<Record<Quality, string>> = {
  augmented: 'Augmented',
  minorAdd9: 'add9',
};

export function SelectedChord({
  chord,
  base,
  voicing,
  position,
  onPositionChange,
  onInversionChange,
  onVariationChange,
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
      <ChordLegend chord={chord} voicing={voicing} />
      <div className="voicing-controls">
        {base.variations.length > 0 && (
          <div>
            <label className="control-label" htmlFor="chord-variation">
              Variation
            </label>
            <select
              id="chord-variation"
              value={chord.quality}
              onChange={(event) => onVariationChange(event.target.value as Quality)}
            >
              {[base.quality, ...base.variations].map((quality, index) => (
                <option key={quality} value={quality}>
                  {index === 0 ? 'Standard' : (variationLabels[quality] ?? qualityLabels[quality])}
                </option>
              ))}
            </select>
          </div>
        )}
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
            options={inversions.slice(0, Math.min(chord.notes.length, inversions.length))}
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
