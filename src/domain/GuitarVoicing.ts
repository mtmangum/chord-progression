import type { Chord } from './music';
export class GuitarVoicing {
  static readonly tuning = [40, 45, 50, 55, 59, 64] as const;
  private static readonly open: Record<string, readonly number[]> = {
    '0major': [-1, 3, 2, 0, 1, 0], '2major': [-1, -1, 0, 2, 3, 2],
    '4major': [0, 2, 2, 1, 0, 0], '5major': [1, 3, 3, 2, 1, 1],
    '7major': [3, 2, 0, 0, 0, 3], '9major': [-1, 0, 2, 2, 2, 0],
    '11major': [-1, 2, 4, 4, 4, 2], '2minor': [-1, -1, 0, 2, 3, 1],
    '4minor': [0, 2, 2, 0, 0, 0], '9minor': [-1, 0, 2, 2, 1, 0],
    '11minor': [-1, 2, 4, 4, 3, 2],
  };
  readonly frets: readonly number[];
  constructor(chord: Chord, frets?: readonly number[]) {
    if (frets) { this.frets = frets; return; }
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
  /** Familiar open shapes plus movable shapes rooted on different strings. */
  static candidates(chord: Chord): readonly GuitarVoicing[] {
    const choices: GuitarVoicing[] = [new GuitarVoicing(chord)];
    for (let fret = 0; fret <= 12; fret++) {
      if (chord.quality === 'diminished') {
        if (fret > 0 && (9 + fret) % 12 === chord.root.pitchClass)
          choices.push(new GuitarVoicing(chord, [-1, fret, fret + 1, fret + 2, fret + 1, -1]));
        if ((2 + fret) % 12 === chord.root.pitchClass)
          choices.push(new GuitarVoicing(chord, [-1, -1, fret, fret + 1, fret + 3, fret + 1]));
      } else {
        if ((4 + fret) % 12 === chord.root.pitchClass)
          choices.push(new GuitarVoicing(chord, [fret, fret + 2, fret + 2, fret + (chord.quality === 'minor' ? 0 : 1), fret, fret]));
        if ((9 + fret) % 12 === chord.root.pitchClass)
          choices.push(new GuitarVoicing(chord, [-1, fret, fret + 2, fret + 2, fret + (chord.quality === 'minor' ? 1 : 2), fret]));
      }
    }
    return choices.filter((choice, i) => choices.findIndex(other => other.frets.join(',') === choice.frets.join(',')) === i);
  }

  private get handPosition(): number {
    return Math.min(...this.frets.filter(fret => fret > 0));
  }

  private get effort(): number {
    const pressed = this.frets.filter(fret => fret > 0);
    return this.handPosition * 0.2 + (Math.max(...pressed) - this.handPosition) * 0.1;
  }

  private movementTo(other: GuitarVoicing): number {
    const stringMovement = this.frets.reduce((sum, fret, i) => {
      const next = other.frets[i];
      return sum + (fret < 0 || next < 0 ? (fret === next ? 0 : 0.5) : Math.abs(fret - next) / 6);
    }, 0);
    return Math.abs(this.handPosition - other.handPosition) * 2 + stringMovement;
  }

  /** Find a low-movement path, including the last-to-first transition of the loop. */
  static forProgression(chords: readonly Chord[]): readonly GuitarVoicing[] {
    if (!chords.length) return [];
    const candidates = chords.map(chord => this.candidates(chord));
    let best = { cost: Infinity, path: [] as GuitarVoicing[] };
    for (const first of candidates[0]) {
      let paths = [{ cost: first.effort, path: [first] }];
      for (const options of candidates.slice(1)) {
        paths = options.map(next => {
          const previous = paths.reduce((bestPath, current) =>
            current.cost + current.path.at(-1)!.movementTo(next) < bestPath.cost + bestPath.path.at(-1)!.movementTo(next) ? current : bestPath);
          return { cost: previous.cost + previous.path.at(-1)!.movementTo(next) + next.effort, path: [...previous.path, next] };
        });
      }
      for (const result of paths) {
        const cost = result.cost + result.path.at(-1)!.movementTo(first);
        if (cost < best.cost) best = { cost, path: result.path };
      }
    }
    return best.path;
  }

  get baseFret(): number {
    const pressed = this.frets.filter(f => f > 0);
    return Math.max(...pressed) <= 4 ? 1 : Math.min(...pressed);
  }
  get midiNotes(): number[] {
    return this.frets.flatMap((f, i) => f < 0 ? [] : [GuitarVoicing.tuning[i] + f]);
  }
}
