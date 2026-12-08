import { Chord } from './music';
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
  constructor(chord: Chord) {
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
  get baseFret(): number {
    const pressed = this.frets.filter(f => f > 0);
    return Math.max(...pressed) <= 4 ? 1 : Math.min(...pressed);
  }
  get midiNotes(): number[] {
    return this.frets.flatMap((f, i) => f < 0 ? [] : [GuitarVoicing.tuning[i] + f]);
  }
}
