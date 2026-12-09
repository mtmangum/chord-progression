import type { Chord } from '../theory';

export const fretboardPositions = [
  { value: 'auto', label: 'Auto' },
  { value: 'low', label: 'Low' },
  { value: 'middle', label: 'Middle' },
  { value: 'high', label: 'High' },
] as const;
export type FretboardPosition = (typeof fretboardPositions)[number]['value'];
const regions = { low: [1, 4], middle: [5, 8], high: [9, 15] } as const;

/** Which chord tone sits in the bass: 0 = root, 1 = third (or suspension), 2 = fifth, 3 = seventh. */
export const inversions = [
  { value: 0, label: 'Root position', short: 'Root' },
  { value: 1, label: '1st inversion', short: '1st' },
  { value: 2, label: '2nd inversion', short: '2nd' },
  { value: 3, label: '3rd inversion', short: '3rd' },
] as const;
export type Inversion = (typeof inversions)[number]['value'];
/** Contiguous string ranges [lowest, highest] used for generated voicings; other strings are muted. */
const generatedStringRanges = [
  [0, 5],
  [1, 5],
  [2, 5],
  [0, 4],
  [1, 4],
] as const;
/** Cap on candidates per chord when searching for a low-movement progression path. */
const progressionCandidateLimit = 12;
/** Adjacent string groups (indices into the tuning, low to high) used for inverted voicings. */
const inversionStringSets = [
  [3, 4, 5],
  [2, 3, 4],
  [1, 2, 3],
  [2, 3, 4, 5],
  [1, 2, 3, 4],
] as const;

interface VoicingPath {
  cost: number;
  last: GuitarVoicing;
  voicings: readonly GuitarVoicing[];
}

export class GuitarVoicing {
  static readonly tuning = [40, 45, 50, 55, 59, 64] as const;
  private static readonly open: Record<string, readonly number[]> = {
    '0major': [-1, 3, 2, 0, 1, 0],
    '2major': [-1, -1, 0, 2, 3, 2],
    '4major': [0, 2, 2, 1, 0, 0],
    '5major': [1, 3, 3, 2, 1, 1],
    '7major': [3, 2, 0, 0, 0, 3],
    '9major': [-1, 0, 2, 2, 2, 0],
    '11major': [-1, 2, 4, 4, 4, 2],
    '2minor': [-1, -1, 0, 2, 3, 1],
    '4minor': [0, 2, 2, 0, 0, 0],
    '9minor': [-1, 0, 2, 2, 1, 0],
    '11minor': [-1, 2, 4, 4, 3, 2],
  };
  readonly frets: readonly number[];
  constructor(chord: Chord, frets?: readonly number[]) {
    if (frets) {
      this.frets = frets;
      return;
    }
    if (!chord.isStandardTriad) {
      this.frets = GuitarVoicing.forChord(chord).frets;
      return;
    }
    const p = chord.root.pitchClass;
    const open = GuitarVoicing.open[`${p}${chord.quality}`];
    if (open) this.frets = open;
    else if (chord.quality === 'diminished') {
      const f = (p - 9 + 12) % 12 || 12;
      this.frets = [-1, f, f + 1, f + 2, f + 1, -1];
    } else {
      const f = (p - 4 + 12) % 12;
      this.frets = [f, f + 2, f + 2, f + (chord.quality === 'minor' ? 0 : 1), f, f];
    }
  }
  private static movableCandidates(chord: Chord): GuitarVoicing[] {
    const choices: GuitarVoicing[] = [];
    for (let fret = 0; fret <= 17; fret++) {
      if (chord.quality === 'diminished') {
        if (fret > 0 && (9 + fret) % 12 === chord.root.pitchClass)
          choices.push(new GuitarVoicing(chord, [-1, fret, fret + 1, fret + 2, fret + 1, -1]));
        if ((2 + fret) % 12 === chord.root.pitchClass)
          choices.push(new GuitarVoicing(chord, [-1, -1, fret, fret + 1, fret + 3, fret + 1]));
      } else {
        if ((4 + fret) % 12 === chord.root.pitchClass)
          choices.push(
            new GuitarVoicing(chord, [
              fret,
              fret + 2,
              fret + 2,
              fret + (chord.quality === 'minor' ? 0 : 1),
              fret,
              fret,
            ]),
          );
        if ((9 + fret) % 12 === chord.root.pitchClass)
          choices.push(
            new GuitarVoicing(chord, [
              -1,
              fret,
              fret + 2,
              fret + 2,
              fret + (chord.quality === 'minor' ? 1 : 2),
              fret,
            ]),
          );
        if ((2 + fret) % 12 === chord.root.pitchClass)
          choices.push(
            new GuitarVoicing(chord, [
              -1,
              -1,
              fret,
              fret + 2,
              fret + 3,
              fret + (chord.quality === 'minor' ? 1 : 2),
            ]),
          );
      }
    }
    return choices;
  }

  private static triadCandidates(chord: Chord): GuitarVoicing[] {
    const choices: GuitarVoicing[] = [];
    const tones = new Set(chord.notes.map((note) => note.pitchClass));
    for (let g = 0; g <= 17; g++) {
      for (let b = Math.max(0, g - 3); b <= Math.min(17, g + 3); b++) {
        for (let e = Math.max(0, g - 3); e <= Math.min(17, g + 3); e++) {
          const frets = [g, b, e];
          if (!frets.some((fret) => fret > 0) || Math.max(...frets) - Math.min(...frets) > 3)
            continue;
          const notes = new Set([(55 + g) % 12, (59 + b) % 12, (64 + e) % 12]);
          if (notes.size === 3 && [...notes].every((note) => tones.has(note)))
            choices.push(new GuitarVoicing(chord, [-1, -1, -1, g, b, e]));
        }
      }
    }
    return choices;
  }

  private static readonly generatedCache = new Map<string, readonly GuitarVoicing[]>();

  /**
   * Playable voicings with the requested tone in the bass, for chords without dedicated shapes
   * (sevenths, ninths, suspended, augmented, added-ninth). Every string in the range is sounded;
   * the fifth may be left out where the chord has four or more notes and the shape is large enough.
   */
  private static generatedCandidates(chord: Chord, inversion: Inversion): readonly GuitarVoicing[] {
    const tones = chord.notes.map((note) => note.pitchClass);
    const fifth = chord.roles.indexOf('5');
    const cacheKey = `${tones.join()}|${fifth}|${inversion}`;
    const cached = this.generatedCache.get(cacheKey);
    if (cached) return cached;

    const choices: GuitarVoicing[] = [];
    for (const [lowest, highest] of generatedStringRanges) {
      const count = highest - lowest + 1;
      const mayDropFifth = fifth >= 0 && tones.length >= 4 && (count > 4 || tones.length >= 5);
      // Ninth chords are usually voiced without the fifth, and without the root when it isn't the bass.
      const mayDropRoot = tones.length >= 5 && inversion !== 0;
      const required = tones.filter(
        (_, i) => !(mayDropFifth && i === fifth) && !(mayDropRoot && i === 0),
      );
      const options = Array.from({ length: count }, (_, i) =>
        Array.from({ length: 18 }, (_, fret) => fret).filter((fret) =>
          tones.includes((this.tuning[lowest + i] + fret) % 12),
        ),
      );
      const walk = (index: number, picked: readonly number[], min: number, max: number) => {
        if (index < count) {
          for (const fret of options[index]) {
            const nextMin = fret > 0 ? Math.min(min, fret) : min;
            const nextMax = fret > 0 ? Math.max(max, fret) : max;
            if (nextMax - nextMin > 3) continue;
            walk(index + 1, [...picked, fret], nextMin, nextMax);
          }
          return;
        }
        if (max < 0 || (picked.includes(0) && max > 4)) return;
        const pitches = picked.map((fret, i) => (this.tuning[lowest + i] + fret) % 12);
        if (pitches[0] !== tones[inversion] || !required.every((tone) => pitches.includes(tone)))
          return;
        const barre = picked.flatMap((fret, i) => (fret === min ? [i] : []));
        const fingers = picked.filter((fret) => fret > min).length + 1;
        if (fingers > 4) return;
        if (barre.length > 1 && picked.slice(barre[0], barre.at(-1)! + 1).includes(0)) return;
        choices.push(
          new GuitarVoicing(
            chord,
            this.tuning.map((_, string) => picked[string - lowest] ?? -1),
          ),
        );
      };
      walk(0, [], Infinity, -Infinity);
    }
    this.generatedCache.set(cacheKey, choices);
    return choices;
  }

  /** Fully sounded voicings on adjacent strings whose lowest note is the requested chord tone. */
  private static inversionCandidates(chord: Chord, inversion: Inversion): GuitarVoicing[] {
    const tones = chord.notes.map((note) => note.pitchClass);
    const choices: GuitarVoicing[] = [];
    for (const set of inversionStringSets as readonly (readonly number[])[]) {
      const options = set.map((string) =>
        Array.from({ length: 18 }, (_, fret) => fret).filter((fret) =>
          tones.includes((this.tuning[string] + fret) % 12),
        ),
      );
      const walk = (index: number, picked: readonly number[]) => {
        if (index < set.length) {
          for (const fret of options[index]) walk(index + 1, [...picked, fret]);
          return;
        }
        const pressed = picked.filter((fret) => fret > 0);
        if (!pressed.length || Math.max(...pressed) - Math.min(...pressed) > 3) return;
        if (picked.includes(0) && Math.max(...pressed) > 4) return;
        const pitches = picked.map((fret, i) => (this.tuning[set[i]] + fret) % 12);
        if (pitches[0] !== tones[inversion] || new Set(pitches).size !== tones.length) return;
        const frets = this.tuning.map((_, string) => picked[set.indexOf(string)] ?? -1);
        choices.push(new GuitarVoicing(chord, frets));
      };
      walk(0, []);
    }
    return choices;
  }

  /** Preserve shape order so equal-cost choices remain deterministic. */
  static candidates(
    chord: Chord,
    position: FretboardPosition = 'auto',
    inversion?: Inversion,
  ): readonly GuitarVoicing[] {
    if (inversion !== undefined)
      inversion = Math.min(inversion, chord.notes.length - 1, 3) as Inversion;
    let choices: GuitarVoicing[];
    if (!chord.isStandardTriad) {
      choices = [...this.generatedCandidates(chord, inversion ?? 0)];
    } else {
      choices = [new GuitarVoicing(chord), ...this.movableCandidates(chord)];
      if (position !== 'auto') choices.push(...this.triadCandidates(chord));
      if (inversion !== undefined) {
        choices.push(...this.inversionCandidates(chord, inversion));
        choices = choices.filter((choice) => choice.inversionOf(chord) === inversion);
      }
    }

    const seen = new Set<string>();
    const unique = choices.filter((choice) => {
      const identity = choice.frets.join(',');
      if (seen.has(identity)) return false;
      seen.add(identity);
      return true;
    });
    if (position === 'auto') return unique;

    const [low, high] = regions[position];
    const distance = (choice: GuitarVoicing) =>
      Math.max(low - choice.handPosition, choice.handPosition - high, 0);
    const nearest = Math.min(...unique.map(distance));
    return unique.filter((choice) => distance(choice) === nearest);
  }

  static forChord(
    chord: Chord,
    position: FretboardPosition = 'auto',
    inversion?: Inversion,
  ): GuitarVoicing {
    if (position === 'auto') {
      if (!inversion && chord.isStandardTriad) return new GuitarVoicing(chord);
      return this.candidates(chord, 'auto', inversion).reduce((best, choice) =>
        choice.openCost < best.openCost ? choice : best,
      );
    }
    const [low, high] = regions[position];
    const target = (low + high) / 2;
    return this.candidates(chord, position, inversion).reduce((best, choice) =>
      Math.abs(choice.handPosition - target) + choice.effort * 0.1 <
      Math.abs(best.handPosition - target) + best.effort * 0.1
        ? choice
        : best,
    );
  }

  private get handPosition(): number {
    return Math.min(...this.frets.filter((fret) => fret > 0));
  }

  /** Prefers low hand positions, then fuller voicings. */
  private get openCost(): number {
    return this.effort - 0.05 * this.frets.filter((fret) => fret >= 0).length;
  }

  private get effort(): number {
    const pressed = this.frets.filter((fret) => fret > 0);
    return this.handPosition * 0.2 + (Math.max(...pressed) - this.handPosition) * 0.1;
  }

  private movementTo(other: GuitarVoicing): number {
    const stringMovement = this.frets.reduce((sum, fret, i) => {
      const next = other.frets[i];
      return sum + (fret < 0 || next < 0 ? (fret === next ? 0 : 0.5) : Math.abs(fret - next) / 6);
    }, 0);
    return Math.abs(this.handPosition - other.handPosition) * 2 + stringMovement;
  }

  private static extendPaths(
    paths: readonly VoicingPath[],
    options: readonly GuitarVoicing[],
  ): VoicingPath[] {
    return options.map((next) => {
      let previous = paths[0];
      let cost = previous.cost + previous.last.movementTo(next);
      for (const candidate of paths.slice(1)) {
        const candidateCost = candidate.cost + candidate.last.movementTo(next);
        if (candidateCost < cost) {
          previous = candidate;
          cost = candidateCost;
        }
      }
      return { cost: cost + next.effort, last: next, voicings: [...previous.voicings, next] };
    });
  }

  /** Find a low-movement path, including the last-to-first transition of the loop. */
  static forProgression(
    chords: readonly Chord[],
    position: FretboardPosition = 'auto',
  ): readonly GuitarVoicing[] {
    if (!chords.length) return [];
    const candidates = chords.map((chord) => {
      const choices = this.candidates(chord, position);
      // Four-note chords have many shapes; the cheapest few keep the path search fast.
      return choices.length > progressionCandidateLimit
        ? [...choices].sort((a, b) => a.openCost - b.openCost).slice(0, progressionCandidateLimit)
        : choices;
    });
    let bestCost = Infinity;
    let bestVoicings: readonly GuitarVoicing[] = [];

    for (const first of candidates[0]) {
      let paths: VoicingPath[] = [{ cost: first.effort, last: first, voicings: [first] }];
      for (const options of candidates.slice(1)) paths = this.extendPaths(paths, options);

      for (const result of paths) {
        const cost = result.cost + result.last.movementTo(first);
        if (cost < bestCost) {
          bestCost = cost;
          bestVoicings = result.voicings;
        }
      }
    }
    return bestVoicings;
  }

  /** Which chord tone is the lowest sounding note of this voicing. */
  inversionOf(chord: Chord): Inversion {
    const bass = this.midiNotes[0] % 12;
    const index = chord.notes.findIndex((note) => note.pitchClass === bass);
    return (index < 0 ? 0 : index) as Inversion;
  }
  get baseFret(): number {
    const pressed = this.frets.filter((f) => f > 0);
    return Math.max(...pressed) <= 4 ? 1 : Math.min(...pressed);
  }
  get midiNotes(): number[] {
    return this.frets.flatMap((f, i) => (f < 0 ? [] : [GuitarVoicing.tuning[i] + f]));
  }
}
