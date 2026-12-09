import { describe, expect, it } from 'vitest';
import { GuitarVoicing } from '../src/domain/GuitarVoicing';
import { VoicedProgression } from '../src/domain/VoicedProgression';
import { MusicalKey } from '../src/theory';

const position = (voicing: GuitarVoicing) => Math.min(...voicing.frets.filter((fret) => fret > 0));
const travel = (voicings: readonly GuitarVoicing[]) =>
  voicings.reduce(
    (sum, voicing, index) =>
      sum + Math.abs(position(voicing) - position(voicings[(index + 1) % voicings.length])),
    0,
  );

describe('progression guitar voicings', () => {
  it('uses complete triads and diagram-safe shapes for every candidate and every selected progression', () => {
    for (const mode of ['major', 'minor'] as const) {
      for (let index = 0; index < MusicalKey.count; index++) {
        for (const progression of VoicedProgression.forKey(new MusicalKey(index, mode))) {
          expect(progression.voicings).toHaveLength(progression.chords.length);
          progression.chords.forEach((chord, chordIndex) => {
            const candidates = GuitarVoicing.candidates(chord);
            const chosen = progression.voicings[chordIndex];
            expect(
              candidates.some((candidate) => candidate.frets.join() === chosen.frets.join()),
            ).toBe(true);
            for (const voicing of [...candidates, chosen]) {
              expect([...new Set(voicing.midiNotes.map((note) => note % 12))].sort()).toEqual(
                chord.notes.map((note) => note.pitchClass).sort(),
              );
              expect(voicing.frets).toHaveLength(6);
              for (const fret of voicing.frets.filter((fret) => fret > 0)) {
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
    const progression = VoicedProgression.forKey(new MusicalKey(7, 'major'))[4];
    const defaults = progression.chords.map((chord) => new GuitarVoicing(chord));
    expect(progression.chords.map((chord) => chord.name)).toEqual(['B♭m', 'G♭', 'D♭', 'A♭']);
    expect(travel(progression.voicings)).toBeLessThan(travel(defaults));
    progression.voicings.forEach((voicing, index) => {
      expect(
        Math.abs(position(voicing) - position(progression.voicings[(index + 1) % 4])),
      ).toBeLessThanOrEqual(3);
    });
  });
  it('provides distinct low, middle, and high single-chord shapes in every key', () => {
    for (const mode of ['major', 'minor'] as const) {
      for (let index = 0; index < MusicalKey.count; index++) {
        for (const chord of new MusicalKey(index, mode).chords) {
          const shapes = ['low', 'middle', 'high'].map((region) =>
            GuitarVoicing.forChord(chord, region as 'low' | 'middle' | 'high'),
          );
          expect(position(shapes[0]), chord.name).toBeLessThan(position(shapes[1]));
          expect(position(shapes[1]), chord.name).toBeLessThan(position(shapes[2]));
        }
      }
    }
  });
  it('applies the selected region to every progression chord and retains valid triads', () => {
    for (const region of ['low', 'middle', 'high'] as const) {
      for (const mode of ['major', 'minor'] as const) {
        for (let index = 0; index < MusicalKey.count; index++) {
          for (const progression of VoicedProgression.forKey(new MusicalKey(index, mode), region)) {
            progression.chords.forEach((chord, chordIndex) => {
              const voicing = progression.voicings[chordIndex];
              const [low, high] = { low: [1, 4], middle: [5, 8], high: [9, 15] }[region];
              // Some triads have no standard shape inside the requested band; allow the nearest adjacent fret.
              expect(position(voicing)).toBeGreaterThanOrEqual(Math.max(1, low - 1));
              expect(position(voicing)).toBeLessThanOrEqual(high + 1);
              for (const fret of voicing.frets.filter((fret) => fret > 0)) {
                expect(fret).toBeGreaterThanOrEqual(voicing.baseFret);
                expect(fret).toBeLessThan(voicing.baseFret + 4);
              }
              expect(
                GuitarVoicing.candidates(chord, region).some(
                  (candidate) => candidate.frets.join() === voicing.frets.join(),
                ),
              ).toBe(true);
              expect([...new Set(voicing.midiNotes.map((note) => note % 12))].sort()).toEqual(
                chord.notes.map((note) => note.pitchClass).sort(),
              );
            });
          }
        }
      }
    }
  });
  it('voices every chord in every inversion with the requested tone in the bass', () => {
    for (const mode of ['major', 'minor'] as const) {
      for (let index = 0; index < MusicalKey.count; index++) {
        for (const chord of new MusicalKey(index, mode).chords) {
          for (const region of ['auto', 'low', 'middle', 'high'] as const) {
            for (const inversion of [0, 1, 2] as const) {
              const voicing = GuitarVoicing.forChord(chord, region, inversion);
              const label = `${chord.name} ${region} inversion ${inversion}`;
              expect(voicing.inversionOf(chord), label).toBe(inversion);
              expect(voicing.midiNotes[0] % 12, label).toBe(chord.notes[inversion].pitchClass);
              expect(
                [...new Set(voicing.midiNotes.map((note) => note % 12))].sort(),
                label,
              ).toEqual(chord.notes.map((note) => note.pitchClass).sort());
              for (const fret of voicing.frets.filter((fret) => fret > 0)) {
                expect(fret, label).toBeGreaterThanOrEqual(voicing.baseFret);
                expect(fret, label).toBeLessThan(voicing.baseFret + 4);
              }
            }
          }
        }
      }
    }
  });
  it('voices every seventh chord in every inversion and position with the right bass', () => {
    for (const mode of ['major', 'minor'] as const) {
      for (let index = 0; index < MusicalKey.count; index++) {
        for (const chord of new MusicalKey(index, mode).seventhChords) {
          const tones = chord.notes.map((note) => note.pitchClass);
          for (const region of ['auto', 'low', 'middle', 'high'] as const) {
            for (const inversion of [0, 1, 2, 3] as const) {
              const voicing = GuitarVoicing.forChord(chord, region, inversion);
              const label = `${chord.name} ${region} inversion ${inversion}`;
              expect(voicing.inversionOf(chord), label).toBe(inversion);
              const sounded = new Set(voicing.midiNotes.map((note) => note % 12));
              for (const tone of [tones[0], tones[1], tones[3]])
                expect(sounded.has(tone), label).toBe(true);
              for (const pitch of sounded) expect(tones, label).toContain(pitch);
              expect(voicing.frets, label).toHaveLength(6);
              for (const fret of voicing.frets.filter((fret) => fret > 0)) {
                expect(fret, label).toBeGreaterThanOrEqual(voicing.baseFret);
                expect(fret, label).toBeLessThan(voicing.baseFret + 4);
              }
            }
          }
        }
      }
    }
  });
  it('voices ninths, suspensions, augmented, added-ninth and diminished-seventh chords', () => {
    for (const mode of ['major', 'minor'] as const) {
      for (let index = 0; index < MusicalKey.count; index++) {
        const key = new MusicalKey(index, mode);
        const chords = [
          ...key.ninthChords,
          ...key.chords.flatMap((chord) => chord.variations.map((q) => chord.withQuality(q))),
          ...key.seventhChords.flatMap((chord) =>
            chord.variations.map((q) => chord.withQuality(q)),
          ),
        ];
        for (const chord of chords) {
          const tones = chord.notes.map((note) => note.pitchClass);
          for (const region of ['auto', 'low', 'middle', 'high'] as const) {
            for (const inversion of [0, 1, 2, 3] as const) {
              if (inversion >= chord.notes.length) continue;
              const voicing = GuitarVoicing.forChord(chord, region, inversion);
              const label = `${chord.name} ${region} inversion ${inversion}`;
              expect(voicing.inversionOf(chord), label).toBe(inversion);
              const sounded = new Set(voicing.midiNotes.map((note) => note % 12));
              for (const pitch of sounded) expect(tones, label).toContain(pitch);
              // Only the fifth (and, off the bass, the root of a ninth chord) may be left out.
              const needed = tones.filter(
                (_, i) =>
                  chord.roles[i] !== '5' && (i > 0 || inversion === 0 || chord.notes.length < 5),
              );
              for (const tone of chord.notes.length < 4 ? tones : needed)
                expect(sounded.has(tone), label).toBe(true);
              for (const fret of voicing.frets.filter((fret) => fret > 0)) {
                expect(fret, label).toBeGreaterThanOrEqual(voicing.baseFret);
                expect(fret, label).toBeLessThan(voicing.baseFret + 4);
              }
            }
          }
        }
      }
    }
  });
  it('uses familiar open shapes for common seventh chords', () => {
    const chords = new MusicalKey(0, 'major').seventhChords;
    const open = (index: number) => GuitarVoicing.forChord(chords[index]).frets.join();
    expect(open(0)).toBe('-1,3,2,0,0,0');
    expect(open(4)).toBe('3,2,0,0,0,1');
    expect(open(5)).toBe('-1,0,2,0,1,0');
  });
  it('voices seventh-chord progressions in every key with a valid shape for each chord', () => {
    for (const mode of ['major', 'minor'] as const) {
      for (let index = 0; index < MusicalKey.count; index++) {
        for (const region of ['auto', 'middle'] as const) {
          for (const progression of VoicedProgression.forKey(
            new MusicalKey(index, mode),
            region,
            'sevenths',
          )) {
            expect(progression.voicings).toHaveLength(progression.chords.length);
            progression.chords.forEach((chord, i) =>
              expect(progression.voicings[i].inversionOf(chord)).toBe(0),
            );
          }
        }
      }
    }
  });
  it('keeps the default open C shape for root position and moves the bass for inversions', () => {
    const chord = new MusicalKey(0, 'major').chords[0];
    expect(GuitarVoicing.forChord(chord, 'auto', 0).frets).toEqual([-1, 3, 2, 0, 1, 0]);
    expect(GuitarVoicing.forChord(chord, 'auto', 1).frets).toEqual([-1, -1, 2, 0, 1, 0]);
  });
  it('handles empty and single-chord progressions', () => {
    expect(GuitarVoicing.forProgression([])).toEqual([]);
    const chord = new MusicalKey(0, 'major').chords[0];
    expect(GuitarVoicing.forProgression([chord])).toHaveLength(1);
  });
});
