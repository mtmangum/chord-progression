import { Progression, type Chord, type Extension, type MusicalKey } from '../theory';
import { GuitarVoicing, type FretboardPosition } from './GuitarVoicing';

/** A theory-level progression paired with the guitar shapes chosen for its loop. */
export class VoicedProgression {
  readonly voicings: readonly GuitarVoicing[];
  constructor(
    readonly progression: Progression,
    position: FretboardPosition = 'auto',
  ) {
    this.voicings = GuitarVoicing.forProgression(progression.chords, position);
  }
  get id(): string {
    return this.progression.id;
  }
  get label(): string {
    return this.progression.label;
  }
  get style(): string {
    return this.progression.style;
  }
  get chords(): readonly Chord[] {
    return this.progression.chords;
  }
  static forKey(
    key: MusicalKey,
    position: FretboardPosition = 'auto',
    extension: Extension = 'triads',
  ): VoicedProgression[] {
    return Progression.forKey(key, extension).map(
      (progression) => new VoicedProgression(progression, position),
    );
  }
}
