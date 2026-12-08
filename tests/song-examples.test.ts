import { describe, expect, it } from 'vitest';
import { MusicalKey, Progression } from '../src/domain/music';
import { SongExamples } from '../src/domain/SongExamples';

describe('song example selection', () => {
  it('provides at least three distinct sourced examples for every progression in every key', () => {
    for (const mode of ['major', 'minor'] as const) {
      for (let index = 0; index < MusicalKey.count; index++) {
        for (const progression of Progression.forKey(new MusicalKey(index, mode))) {
          const songs = SongExamples.forProgression(progression);
          expect(songs.length).toBeGreaterThanOrEqual(3);
          expect(new Set(songs.map((song) => song.title)).size).toBe(songs.length);
          for (const song of songs) {
            expect(new URL(song.source).protocol).toBe('https:');
            expect(song.artist).toBeTruthy();
            expect(song.note).toBeTruthy();
          }
        }
      }
    }
  });
  it('can select each example at the random interval boundaries', () => {
    for (const mode of ['major', 'minor'] as const) {
      for (const progression of Progression.forKey(new MusicalKey(0, mode))) {
        const songs = SongExamples.forProgression(progression);
        songs.forEach((song, index) => {
          expect(
            SongExamples.randomForProgression(progression, () => (index + 0.5) / songs.length),
          ).toBe(song);
        });
        expect(SongExamples.randomForProgression(progression, () => 0)).toBe(songs[0]);
        expect(SongExamples.randomForProgression(progression, () => 0.999999)).toBe(songs.at(-1));
      }
    }
  });
  it('returns no example for an unknown pattern', () => {
    expect(
      SongExamples.randomForProgression(new Progression('custom', 'custom', '', [])),
    ).toBeUndefined();
  });
});
