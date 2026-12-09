import { describe, expect, it } from 'vitest';
import { Chord, MusicalKey, Note, Progression } from '../src/theory';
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
  it('builds the diatonic seventh chords with correct spelling', () => {
    const names = (index: number, mode: 'major' | 'minor') =>
      new MusicalKey(index, mode).seventhChords.map((chord) => chord.name);
    expect(names(0, 'major')).toEqual(['Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7', 'Am7', 'Bm7♭5']);
    expect(names(0, 'minor')).toEqual(['Am7', 'Bm7♭5', 'Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7']);
    const fSharp = new MusicalKey(6, 'major').seventhChords;
    expect(fSharp[6].notes.map((note) => note.name)).toEqual(['E♯', 'G♯', 'B', 'D♯']);
    expect(fSharp[4].notes.map((note) => note.name)).toEqual(['C♯', 'E♯', 'G♯', 'B']);
  });
  it('keeps the progression labels but uses seventh chords, including a V7 in harmonic minor', () => {
    const key = new MusicalKey(0, 'minor');
    const triads = Progression.forKey(key);
    const sevenths = Progression.forKey(key, 'sevenths');
    expect(sevenths.map((p) => p.label)).toEqual(triads.map((p) => p.label));
    expect(sevenths.every((p) => p.chords.every((chord) => chord.notes.length === 4))).toBe(true);
    expect(sevenths[3].chords.map((chord) => chord.name)).toEqual(['Am7', 'Dm7', 'E7']);
  });
  it('builds stacked-thirds ninth chords, with a flat ninth where the scale requires it', () => {
    const names = (index: number, mode: 'major' | 'minor') =>
      new MusicalKey(index, mode).ninthChords.map((chord) => chord.name);
    expect(names(0, 'major')).toEqual(['Cmaj9', 'Dm9', 'Em7♭9', 'Fmaj9', 'G9', 'Am9', 'Bm7♭5♭9']);
    expect(names(0, 'minor')).toEqual(['Am9', 'Bm7♭5♭9', 'Cmaj9', 'Dm9', 'Em7♭9', 'Fmaj9', 'G9']);
    const chords = new MusicalKey(0, 'major').ninthChords;
    expect(chords[4].notes.map((note) => note.name)).toEqual(['G', 'B', 'D', 'F', 'A']);
    expect(chords[2].notes.map((note) => note.name)).toEqual(['E', 'G', 'B', 'D', 'F']);
    expect(chords[2].roles).toEqual(['R', '3', '5', '7', '♭9']);
  });
  it('offers sus, augmented, added-ninth, and diminished-seventh variations on the right chords', () => {
    const [c, dm, , , , , bdim] = new MusicalKey(0, 'major').chords;
    const spell = (chord: Chord) => chord.notes.map((note) => note.name);
    expect(c.variations).toEqual(['sus2', 'sus4', 'augmented', 'add9']);
    expect(c.withQuality('sus2').name).toBe('Csus2');
    expect(spell(c.withQuality('sus2'))).toEqual(['C', 'D', 'G']);
    expect(spell(c.withQuality('sus4'))).toEqual(['C', 'F', 'G']);
    expect(c.withQuality('augmented').name).toBe('Caug');
    expect(spell(c.withQuality('augmented'))).toEqual(['C', 'E', 'G♯']);
    expect(spell(c.withQuality('add9'))).toEqual(['C', 'E', 'G', 'D']);
    expect(dm.variations).toEqual(['sus2', 'sus4', 'minorAdd9']);
    expect(dm.withQuality('minorAdd9').name).toBe('Dmadd9');
    expect(bdim.variations).toEqual(['diminished7']);
    expect(spell(bdim.withQuality('diminished7'))).toEqual(['B', 'D', 'F', 'A♭']);
    expect(new MusicalKey(0, 'major').seventhChords[0].variations).toEqual([]);
    expect(c.withQuality('major')).toBe(c);
  });
  it('spells every variation and ninth chord in every key', () => {
    for (const mode of ['major', 'minor'] as const) {
      for (let index = 0; index < MusicalKey.count; index++) {
        const key = new MusicalKey(index, mode);
        for (const chord of [...key.chords, ...key.seventhChords, ...key.ninthChords]) {
          for (const variant of [chord, ...chord.variations.map((q) => chord.withQuality(q))]) {
            expect(variant.notes).toHaveLength(variant.roles.length);
            expect(new Set(variant.notes.map((note) => note.pitchClass)).size).toBe(
              variant.notes.length,
            );
          }
        }
      }
    }
  });
  it('uses a dominant ninth for the harmonic minor dominant in ninth mode', () => {
    const progression = Progression.forKey(new MusicalKey(0, 'minor'), 'ninths')[3];
    expect(progression.chords.map((chord) => chord.name)).toEqual(['Am9', 'Dm9', 'E9']);
  });
});
