/** Instrument-independent music theory. Must not import from outside src/theory. */

export type Mode = 'major' | 'minor';
export type Triad = 'major' | 'minor' | 'diminished';
export type Seventh = 'major7' | 'minor7' | 'dominant7' | 'halfDiminished' | 'diminished7';
/** Ninth chords as stacked in a scale, so some carry a flat ninth (e.g. Em7♭9 in C major). */
export type Ninth = 'major9' | 'minor9' | 'dominant9' | 'minor7flat9' | 'halfDiminishedFlat9';
/** Triads that replace or add a tone: suspended, augmented, and added-ninth chords. */
export type Colored = 'sus2' | 'sus4' | 'augmented' | 'add9' | 'minorAdd9';
export type Quality = Triad | Seventh | Ninth | Colored;
export type Extension = 'triads' | 'sevenths' | 'ninths';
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

/** A chord tone: letter steps above the root, semitones above the root, and its role name. */
type Tone = readonly [steps: number, semitones: number, role: string];
const root: Tone = [0, 0, 'R'];
const second: Tone = [1, 2, '2'];
const majorThird: Tone = [2, 4, '3'];
const minorThird: Tone = [2, 3, '3'];
const fourth: Tone = [3, 5, '4'];
const fifth: Tone = [4, 7, '5'];
const flatFifth: Tone = [4, 6, '5'];
const sharpFifth: Tone = [4, 8, '5'];
const majorSeventh: Tone = [6, 11, '7'];
const minorSeventh: Tone = [6, 10, '7'];
const dimSeventh: Tone = [6, 9, '7'];
const ninth: Tone = [1, 14, '9'];
const flatNinth: Tone = [1, 13, '♭9'];

const chordShapes: Record<
  Quality,
  { suffix: string; tones: readonly Tone[]; variations?: readonly Quality[] }
> = {
  major: {
    suffix: '',
    tones: [root, majorThird, fifth],
    variations: ['sus2', 'sus4', 'augmented', 'add9'],
  },
  minor: {
    suffix: 'm',
    tones: [root, minorThird, fifth],
    variations: ['sus2', 'sus4', 'minorAdd9'],
  },
  diminished: { suffix: 'dim', tones: [root, minorThird, flatFifth], variations: ['diminished7'] },
  sus2: { suffix: 'sus2', tones: [root, second, fifth] },
  sus4: { suffix: 'sus4', tones: [root, fourth, fifth] },
  augmented: { suffix: 'aug', tones: [root, majorThird, sharpFifth] },
  add9: { suffix: 'add9', tones: [root, majorThird, fifth, ninth] },
  minorAdd9: { suffix: 'madd9', tones: [root, minorThird, fifth, ninth] },
  major7: { suffix: 'maj7', tones: [root, majorThird, fifth, majorSeventh] },
  minor7: { suffix: 'm7', tones: [root, minorThird, fifth, minorSeventh] },
  dominant7: { suffix: '7', tones: [root, majorThird, fifth, minorSeventh] },
  halfDiminished: {
    suffix: 'm7♭5',
    tones: [root, minorThird, flatFifth, minorSeventh],
    variations: ['diminished7'],
  },
  diminished7: { suffix: 'dim7', tones: [root, minorThird, flatFifth, dimSeventh] },
  major9: { suffix: 'maj9', tones: [root, majorThird, fifth, majorSeventh, ninth] },
  minor9: { suffix: 'm9', tones: [root, minorThird, fifth, minorSeventh, ninth] },
  dominant9: { suffix: '9', tones: [root, majorThird, fifth, minorSeventh, ninth] },
  minor7flat9: { suffix: 'm7♭9', tones: [root, minorThird, fifth, minorSeventh, flatNinth] },
  halfDiminishedFlat9: {
    suffix: 'm7♭5♭9',
    tones: [root, minorThird, flatFifth, minorSeventh, flatNinth],
  },
};

export class Chord {
  constructor(
    readonly root: Note,
    readonly quality: Quality,
    readonly degree: string,
  ) {}
  get name(): string {
    return this.root.name + chordShapes[this.quality].suffix;
  }
  get notes(): readonly Note[] {
    return chordShapes[this.quality].tones.map(([steps, semitones]) =>
      steps === 0 ? this.root : this.root.interval(steps, semitones),
    );
  }
  /** Role of each note in `notes`, in the same order: R, 3, 5, 7, 9, or 2 / 4 for suspensions. */
  get roles(): readonly string[] {
    return chordShapes[this.quality].tones.map(([, , role]) => role);
  }
  /** Other chord types worth offering on this chord, such as sus4 or add9. */
  get variations(): readonly Quality[] {
    return chordShapes[this.quality].variations ?? [];
  }
  /** The same root and scale degree with a different chord type. */
  withQuality(quality: Quality): Chord {
    return quality === this.quality ? this : new Chord(this.root, quality, this.degree);
  }
  /** Plain major, minor, and diminished triads have dedicated guitar shapes. */
  get isStandardTriad(): boolean {
    return this.quality === 'major' || this.quality === 'minor' || this.quality === 'diminished';
  }
  get isSeventh(): boolean {
    return chordShapes[this.quality].tones.some(([, , role]) => role === '7');
  }
}

const majorRoots = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F'];
const majorIntervals = [0, 2, 4, 5, 7, 9, 11];
const minorIntervals = [0, 2, 3, 5, 7, 8, 10];
const qualities: Record<Mode, Quality[]> = {
  major: ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'],
  minor: ['minor', 'diminished', 'major', 'minor', 'minor', 'major', 'major'],
};
const seventhQualities: Record<Mode, Seventh[]> = {
  major: ['major7', 'minor7', 'minor7', 'major7', 'dominant7', 'minor7', 'halfDiminished'],
  minor: ['minor7', 'halfDiminished', 'major7', 'minor7', 'minor7', 'major7', 'dominant7'],
};
const seventhDegrees: Record<Mode, string[]> = {
  major: ['Imaj7', 'ii7', 'iii7', 'IVmaj7', 'V7', 'vi7', 'viiø7'],
  minor: ['i7', 'iiø7', 'IIImaj7', 'iv7', 'v7', 'VImaj7', 'VII7'],
};
const ninthQualities: Record<Mode, Ninth[]> = {
  major: [
    'major9',
    'minor9',
    'minor7flat9',
    'major9',
    'dominant9',
    'minor9',
    'halfDiminishedFlat9',
  ],
  minor: [
    'minor9',
    'halfDiminishedFlat9',
    'major9',
    'minor9',
    'minor7flat9',
    'major9',
    'dominant9',
  ],
};
const ninthDegrees: Record<Mode, string[]> = {
  major: ['Imaj9', 'ii9', 'iii7♭9', 'IVmaj9', 'V9', 'vi9', 'viiø♭9'],
  minor: ['i9', 'iiø♭9', 'IIImaj9', 'iv9', 'v7♭9', 'VImaj9', 'VII9'],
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
    return this.diatonic(qualities[this.mode], degrees[this.mode]);
  }
  /** The seven diatonic seventh chords, built by stacking thirds within the scale. */
  get seventhChords(): readonly Chord[] {
    return this.diatonic(seventhQualities[this.mode], seventhDegrees[this.mode]);
  }
  /** The seven diatonic ninth chords, stacked in thirds, so iii and vii carry a flat ninth. */
  get ninthChords(): readonly Chord[] {
    return this.diatonic(ninthQualities[this.mode], ninthDegrees[this.mode]);
  }
  /** The diatonic chords at the chosen level of stacking. */
  chordsFor(extension: Extension): readonly Chord[] {
    return { triads: this.chords, sevenths: this.seventhChords, ninths: this.ninthChords }[
      extension
    ];
  }
  private diatonic(chordQualities: readonly Quality[], chordDegrees: readonly string[]) {
    return (this.mode === 'major' ? majorIntervals : minorIntervals).map(
      (interval, i) =>
        new Chord(this.root.interval(i, interval), chordQualities[i], chordDegrees[i]),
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
  constructor(
    readonly id: string,
    readonly label: string,
    readonly style: string,
    readonly chords: readonly Chord[],
  ) {}
  static forKey(key: MusicalKey, extension: Extension = 'triads'): Progression[] {
    const chords = key.chordsFor(extension);
    const dominant = {
      triads: ['major', 'V'],
      sevenths: ['dominant7', 'V7'],
      ninths: ['dominant9', 'V9'],
    } as const;
    return progressionDefinitions[key.mode].map((definition, index) => {
      const sequence = definition.degrees.map((degree) => {
        const chord = chords[degree];
        if (!definition.harmonicDominant || degree !== 4) return chord;
        return new Chord(chord.root, dominant[extension][0], dominant[extension][1]);
      });
      return new Progression(`progression-${index}`, definition.label, definition.style, sequence);
    });
  }
}
