import { describe, expect, it } from 'vitest';
import { GuitarVoicing } from '../src/domain/GuitarVoicing';
import { MusicalKey } from '../src/domain/music';
import { Progression } from '../src/domain/music';

const position = (voicing: GuitarVoicing) => Math.min(...voicing.frets.filter(fret => fret > 0));
const travel = (voicings: readonly GuitarVoicing[]) => voicings.reduce((sum, voicing, index) =>
  sum + Math.abs(position(voicing) - position(voicings[(index + 1) % voicings.length])), 0);

describe('progression guitar voicings', () => {
  it('uses complete triads and diagram-safe shapes for every candidate and every selected progression', () => {
    for (const mode of ['major', 'minor'] as const) {
      for (let index = 0; index < MusicalKey.count; index++) {
        for (const progression of Progression.forKey(new MusicalKey(index, mode))) {
          expect(progression.voicings).toHaveLength(progression.chords.length);
          progression.chords.forEach((chord, chordIndex) => {
            const candidates = GuitarVoicing.candidates(chord);
            const chosen = progression.voicings[chordIndex];
            expect(candidates.some(candidate => candidate.frets.join() === chosen.frets.join())).toBe(true);
            for (const voicing of [...candidates, chosen]) {
              expect([...new Set(voicing.midiNotes.map(note => note % 12))].sort()).toEqual(chord.notes.map(note => note.pitchClass).sort());
              expect(voicing.frets).toHaveLength(6);
              for (const fret of voicing.frets.filter(fret => fret > 0)) {
                expect(fret).toBeGreaterThanOrEqual(voicing.baseFret);
                expect(fret).toBeLessThan(voicing.baseFret + 4);
              }
            }
          });
        }
      }
    }
  });
  it('avoids the distant E-shape jumps in D flat major vi–IV–I–V, including the loop boundary', () => {
    const progression = Progression.forKey(new MusicalKey(7, 'major'))[4];
    const defaults = progression.chords.map(chord => new GuitarVoicing(chord));
    expect(progression.chords.map(chord => chord.name)).toEqual(['B♭m', 'G♭', 'D♭', 'A♭']);
    expect(travel(progression.voicings)).toBeLessThan(travel(defaults));
    progression.voicings.forEach((voicing, index) => {
      expect(Math.abs(position(voicing) - position(progression.voicings[(index + 1) % 4]))).toBeLessThanOrEqual(3);
    });
  });
  it('handles empty and single-chord progressions', () => {
    expect(GuitarVoicing.forProgression([])).toEqual([]);
    const chord = new MusicalKey(0, 'major').chords[0];
    expect(GuitarVoicing.forProgression([chord])).toHaveLength(1);
  });
});
