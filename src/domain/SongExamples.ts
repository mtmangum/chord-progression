import type { Progression } from './music';

export interface SongExample {
  readonly title: string;
  readonly artist: string;
  readonly note: string;
  readonly source: string;
}

/** References describe harmonic patterns, independently of the selected key. */
export class SongExamples {
  private static readonly examples: Readonly<Record<string, SongExample>> = {
    'I – IV – V': {
      title: 'Twist and Shout', artist: 'The Beatles', note: 'Chorus',
      source: 'https://maximsguitarworkshop.com/songs_with_common_chord_progressions/',
    },
    'I – V – vi – IV': {
      title: 'With or Without You', artist: 'U2', note: 'Main loop',
      source: 'https://en.wikipedia.org/wiki/I%E2%80%93V%E2%80%93vi%E2%80%93IV_progression',
    },
    'ii – V – I': {
      title: 'Sunday Morning', artist: 'Maroon 5', note: 'Verse / chorus · uses seventh chords',
      source: 'https://maximsguitarworkshop.com/songs_with_common_chord_progressions/',
    },
    'I – vi – IV – V': {
      title: 'Stand by Me', artist: 'Ben E. King', note: 'Main loop',
      source: 'https://www.jonmaclennan.com/blog/stand-by-me-chords',
    },
    'vi – IV – I – V': {
      title: 'Zombie', artist: 'The Cranberries', note: 'Main loop · bass inversion on V',
      source: 'https://maximsguitarworkshop.com/songs_with_common_chord_progressions/',
    },
    'i – VI – III – VII': {
      title: 'Zombie', artist: 'The Cranberries', note: 'Minor-key reading · bass inversion on VII',
      source: 'https://maximsguitarworkshop.com/songs_with_common_chord_progressions/',
    },
    'i – iv – v': {
      title: 'Black Magic Woman', artist: 'Santana', note: 'Related: same minor chords, reordered',
      source: 'https://www.jeffreypepperrodgers.com/blog/songwriting-lesson-chord-progressions-in-minor-keys',
    },
    'i – VII – VI – VII': {
      title: 'All Along the Watchtower', artist: 'Jimi Hendrix', note: 'Main loop',
      source: 'https://www.jonmaclennan.com/blog/all-along-the-watchtower-guitar-lesson',
    },
    'i – iv – V': {
      title: 'bad guy', artist: 'Billie Eilish', note: 'Verse / chorus · uses V7',
      source: 'https://www.fachords.com/chord-progression/minor-i-iv-v/',
    },
  };

  static forProgression(progression: Progression): SongExample | undefined {
    return this.examples[progression.label];
  }
}
