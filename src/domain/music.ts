import { GuitarVoicing, type FretboardPosition } from './GuitarVoicing';

export type Mode = 'major' | 'minor';
export type Quality = 'major' | 'minor' | 'diminished';
const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const naturals = [0, 2, 4, 5, 7, 9, 11];
const modulo = (value: number) => (value % 12 + 12) % 12;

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
  constructor(readonly root: Note, readonly quality: Quality, readonly degree: string) {}
  get name(): string { return this.root.name + ({ major: '', minor: 'm', diminished: 'dim' }[this.quality]); }
  get notes(): readonly Note[] {
    return [this.root, this.root.interval(2, this.quality === 'major' ? 4 : 3), this.root.interval(4, this.quality === 'diminished' ? 6 : 7)];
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
  constructor(readonly index: number, readonly mode: Mode) {
    if (!Number.isInteger(index) || index < 0 || index >= MusicalKey.count) throw new Error('Invalid key index');
    const majorRoot = new Note(majorRoots[index]);
    this.root = mode === 'major' ? majorRoot : majorRoot.interval(5, 9);
  }
  get name(): string { return `${this.root.name} ${this.mode === 'major' ? 'major' : 'natural minor'}`; }
  get label(): string { return this.root.name + (this.mode === 'minor' ? 'm' : ''); }
  get chords(): readonly Chord[] {
    return (this.mode === 'major' ? majorIntervals : minorIntervals).map((interval, i) =>
      new Chord(this.root.interval(i, interval), qualities[this.mode][i], degrees[this.mode][i]));
  }
}

export class Progression {
  readonly voicings: readonly GuitarVoicing[];
  constructor(readonly id: string, readonly label: string, readonly style: string, readonly chords: readonly Chord[], position: FretboardPosition = 'auto') {
    this.voicings = GuitarVoicing.forProgression(chords, position);
  }
  static forKey(key: MusicalKey, position: FretboardPosition = 'auto'): Progression[] {
    const c = key.chords;
    const entries: [string, string, number[], boolean?][] = key.mode === 'major' ? [
      ['I – IV – V', 'Blues / rock', [0, 3, 4]],
      ['I – V – vi – IV', 'Pop / rock', [0, 4, 5, 3]],
      ['ii – V – I', 'Jazz / pop', [1, 4, 0]],
      ['I – vi – IV – V', 'Classic pop', [0, 5, 3, 4]],
      ['vi – IV – I – V', 'Alternative rock', [5, 3, 0, 4]],
    ] : [
      ['i – VI – III – VII', 'Rock / alternative', [0, 5, 2, 6]],
      ['i – iv – v', 'Natural minor', [0, 3, 4]],
      ['i – VII – VI – VII', 'Rock', [0, 6, 5, 6]],
      ['i – iv – V', 'Harmonic minor · raised seventh', [0, 3, 4], true],
    ];
    return entries.map(([label, style, indices, harmonic], i) => new Progression(`progression-${i}`, label, style,
      indices.map(index => harmonic && index === 4 ? new Chord(c[index].root, 'major', 'V') : c[index]), position));
  }
}
