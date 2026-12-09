import { describe, expect, it } from 'vitest';
import { Chord, MusicalKey, Note, Progression } from '../src/domain/music';
import { GuitarVoicing } from '../src/domain/GuitarVoicing';

describe('music theory and guitar voicings', () => {
  for (const mode of ['major', 'minor'] as const) {
    for (let index = 0; index < MusicalKey.count; index++) {
      const key = new MusicalKey(index, mode);
      it(`voices only chord tones for ${key.name}, including harmonic variants`, () => {
        const chords = [...key.chords, ...Progression.forKey(key).flatMap((p) => p.chords)];
        for (const chord of chords) {
          const voicing = new GuitarVoicing(chord);
          const expected = [...new Set(chord.notes.map((n) => n.pitchClass))].sort();
          const actual = [...new Set(voicing.midiNotes.map((n) => n % 12))].sort();
          expect(actual, chord.name).toEqual(expected);
          expect(voicing.frets).toHaveLength(6);
          for (const fret of voicing.frets.filter((f) => f > 0)) {
            expect(fret).toBeGreaterThanOrEqual(voicing.baseFret);
            expect(fret).toBeLessThan(voicing.baseFret + 4);
          }
        }
      });
    }
  }
  it('spells F sharp major and its diminished chord correctly', () => {
    const key = new MusicalKey(6, 'major');
    expect(key.chords.map((c) => c.root.name)).toEqual(['F♯', 'G♯', 'A♯', 'B', 'C♯', 'D♯', 'E♯']);
    expect(key.chords[6].notes.map((n) => n.name)).toEqual(['E♯', 'G♯', 'B']);
  });
  it('uses a raised seventh for the harmonic minor dominant', () => {
    const progression = Progression.forKey(new MusicalKey(0, 'minor'))[3];
    expect(progression.chords.map((c) => c.name)).toEqual(['Am', 'Dm', 'E']);
    expect(progression.chords[2].notes.map((n) => n.name)).toEqual(['E', 'G♯', 'B']);
  });
  it('spells the Andalusian cadence with a major V in A minor', () => {
    const progression = Progression.forKey(new MusicalKey(0, 'minor'))[4];
    expect(progression.label).toBe('i – VII – VI – V');
    expect(progression.chords.map((c) => c.name)).toEqual(['Am', 'G', 'F', 'E']);
  });
  it('supports double accidentals and rejects invalid notes and keys', () => {
    expect(new Note('F𝄪').pitchClass).toBe(7);
    expect(new Note('B𝄫').pitchClass).toBe(9);
    expect(() => new Note('H')).toThrow();
    expect(() => new MusicalKey(12, 'major')).toThrow();
    expect(new Chord(new Note('B'), 'diminished', 'vii°').notes.map((n) => n.name)).toEqual([
      'B',
      'D',
      'F',
    ]);
  });
});
