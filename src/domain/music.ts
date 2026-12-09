import { GuitarVoicing, type FretboardPosition } from './GuitarVoicing';

export type Mode = 'major' | 'minor';
export type Quality = 'major' | 'minor' | 'diminished';
const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const naturals = [0, 2, 4, 5, 7, 9, 11];
const modulo = (value: number) => ((value % 12) + 12) % 12;

/** Immutable, spelled pitch class; enharmonic names remain distinct. */
export class Note {
  readonly pitchClass: number;
  constructor(readonly name: string) {
    const match = /^([A-G])(♯|♭|𝄪|𝄫)?$/u.exec(name);
    if (!match) throw new Error(`Invalid note: ${name}`);
    const offsets: Record<string, number> = { '♯': 1, '♭': -1, '𝄪': 2, '𝄫': -2 };
    this.pitchClass = modulo(naturals[letters.indexOf(match[1])] + (offsets[match[2]] ?? 0));
  }
  interval(letterSteps: number, semitones: number): Note {
    const letter = letters[(letters.indexOf(this.name[0]) + letterSteps) % 7];
    const delta = modulo(this.pitchClass + semitones - new Note(letter).pitchClass);
    const accidentals: Record<number, string> = { 0: '', 1: '♯', 2: '𝄪', 10: '𝄫', 11: '♭' };
    if (!(delta in accidentals)) throw new Error('Unsupported interval spelling');
    return new Note(letter + accidentals[delta]);
  }
}

export class Chord {
  constructor(
    readonly root: Note,
    readonly quality: Quality,
    readonly degree: string,
  ) {}
  get name(): string {
    return this.root.name + { major: '', minor: 'm', diminished: 'dim' }[this.quality];
  }
  get notes(): readonly Note[] {
    return [
      this.root,
      this.root.interval(2, this.quality === 'major' ? 4 : 3),
      this.root.interval(4, this.quality === 'diminished' ? 6 : 7),
    ];
  }
}

const majorRoots = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F'];
const majorIntervals = [0, 2, 4, 5, 7, 9, 11];
const minorIntervals = [0, 2, 3, 5, 7, 8, 10];
const qualities: Record<Mode, Quality[]> = {
  major: ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'],
  minor: ['minor', 'diminished', 'major', 'minor', 'minor', 'major', 'major'],
};
const degrees: Record<Mode, string[]> = {
  major: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
  minor: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'],
};

export class MusicalKey {
  static readonly count = majorRoots.length;
  readonly root: Note;
  constructor(
    readonly index: number,
    readonly mode: Mode,
  ) {
    if (!Number.isInteger(index) || index < 0 || index >= MusicalKey.count)
      throw new Error('Invalid key index');
    const majorRoot = new Note(majorRoots[index]);
    this.root = mode === 'major' ? majorRoot : majorRoot.interval(5, 9);
  }
  get name(): string {
    return `${this.root.name} ${this.mode === 'major' ? 'major' : 'natural minor'}`;
  }
  get label(): string {
    return this.root.name + (this.mode === 'minor' ? 'm' : '');
  }
  get chords(): readonly Chord[] {
    return (this.mode === 'major' ? majorIntervals : minorIntervals).map(
      (interval, i) =>
        new Chord(this.root.interval(i, interval), qualities[this.mode][i], degrees[this.mode][i]),
    );
  }
}

interface ProgressionDefinition {
  label: string;
  style: string;
  degrees: readonly number[];
  harmonicDominant?: boolean;
}

const progressionDefinitions: Record<Mode, readonly ProgressionDefinition[]> = {
  major: [
    { label: 'I – IV – V', style: 'Blues / rock', degrees: [0, 3, 4] },
    { label: 'I – V – vi – IV', style: 'Pop / rock', degrees: [0, 4, 5, 3] },
    { label: 'ii – V – I', style: 'Jazz / pop', degrees: [1, 4, 0] },
    { label: 'I – vi – IV – V', style: 'Classic pop', degrees: [0, 5, 3, 4] },
    { label: 'vi – IV – I – V', style: 'Alternative rock', degrees: [5, 3, 0, 4] },
  ],
  minor: [
    { label: 'i – VI – III – VII', style: 'Rock / alternative', degrees: [0, 5, 2, 6] },
    { label: 'i – iv – v', style: 'Natural minor', degrees: [0, 3, 4] },
    { label: 'i – VII – VI – VII', style: 'Rock', degrees: [0, 6, 5, 6] },
    {
      label: 'i – iv – V',
      style: 'Harmonic minor · raised seventh',
      degrees: [0, 3, 4],
      harmonicDominant: true,
    },
    {
      label: 'i – VII – VI – V',
      style: 'Andalusian cadence',
      degrees: [0, 6, 5, 4],
      harmonicDominant: true,
    },
  ],
};

export class Progression {
  readonly voicings: readonly GuitarVoicing[];
  constructor(
    readonly id: string,
    readonly label: string,
    readonly style: string,
    readonly chords: readonly Chord[],
    position: FretboardPosition = 'auto',
  ) {
    this.voicings = GuitarVoicing.forProgression(chords, position);
  }
  static forKey(key: MusicalKey, position: FretboardPosition = 'auto'): Progression[] {
    const chords = key.chords;
    return progressionDefinitions[key.mode].map((definition, index) => {
      const sequence = definition.degrees.map((degree) => {
        const chord = chords[degree];
        return definition.harmonicDominant && degree === 4
          ? new Chord(chord.root, 'major', 'V')
          : chord;
      });
      return new Progression(
        `progression-${index}`,
        definition.label,
        definition.style,
        sequence,
        position,
      );
    });
  }
}
