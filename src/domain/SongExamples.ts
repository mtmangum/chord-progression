import type { Progression } from '../theory';

export interface SongExample {
  readonly title: string;
  readonly artist: string;
  readonly note: string;
  readonly source: string;
}

const workshop = 'https://maximsguitarworkshop.com/songs_with_common_chord_progressions/';
const minorGuide =
  'https://www.jeffreypepperrodgers.com/blog/songwriting-lesson-chord-progressions-in-minor-keys';
const naturalMinor = 'https://www.fachords.com/chord-progression/i-iv-v-minor/';
const harmonicMinor = 'https://www.fachords.com/chord-progression/minor-i-iv-v/';
const andalusian = 'https://en.wikipedia.org/wiki/Andalusian_cadence';
const axis = 'https://en.wikipedia.org/wiki/I%E2%80%93V%E2%80%93vi%E2%80%93IV_progression';
const alternativeSongs: readonly SongExample[] = [
  {
    title: 'Zombie',
    artist: 'The Cranberries',
    note: 'Main loop · bass inversion on the last chord',
    source: workshop,
  },
  {
    title: 'Numb',
    artist: 'Linkin Park',
    note: 'Main pattern · includes a seventh chord',
    source: workshop,
  },
  { title: 'Poker Face', artist: 'Lady Gaga', note: 'Chorus', source: workshop },
];

/** References describe harmonic patterns, independently of the selected key. */
export class SongExamples {
  private static readonly examples: Readonly<Record<string, readonly SongExample[]>> = {
    'I – IV – V': [
      { title: 'Twist and Shout', artist: 'The Beatles', note: 'Chorus', source: workshop },
      {
        title: 'Wild Thing',
        artist: 'The Troggs',
        note: 'Verse variant · returns to IV',
        source: workshop,
      },
      {
        title: 'Born to Run',
        artist: 'Bruce Springsteen',
        note: 'Verse',
        source: 'https://sites.google.com/nyu.edu/nyu-theory-anthology/pop-harmony/i-iv-v',
      },
    ],
    'I – V – vi – IV': [
      { title: 'With or Without You', artist: 'U2', note: 'Main loop', source: axis },
      { title: 'All Too Well', artist: 'Taylor Swift', note: 'Main progression', source: axis },
      {
        title: 'Someone Like You',
        artist: 'Adele',
        note: 'Chorus · IV omits its third',
        source: workshop,
      },
    ],
    'ii – V – I': [
      {
        title: 'Sunday Morning',
        artist: 'Maroon 5',
        note: 'Verse / chorus · uses seventh chords',
        source: workshop,
      },
      {
        title: 'All My Loving',
        artist: 'The Beatles',
        note: 'Verse opening · continues beyond I',
        source: workshop,
      },
      {
        title: 'Autumn Leaves',
        artist: 'Cannonball Adderley',
        note: 'Major ii–V–I within the A section',
        source: workshop,
      },
    ],
    'I – vi – IV – V': [
      {
        title: 'Stand by Me',
        artist: 'Ben E. King',
        note: 'Main loop',
        source: 'https://www.jonmaclennan.com/blog/stand-by-me-chords',
      },
      { title: 'Earth Angel', artist: 'The Penguins', note: 'Chorus', source: workshop },
      {
        title: 'Every Breath You Take',
        artist: 'The Police',
        note: 'Intro / verse · added-note voicings',
        source: workshop,
      },
    ],
    'vi – IV – I – V': alternativeSongs,
    'i – VI – III – VII': alternativeSongs,
    'i – iv – v': [
      {
        title: '7 Days',
        artist: 'Craig David',
        note: 'Verse / chorus · minor chord pattern',
        source: naturalMinor,
      },
      {
        title: 'If You Had My Love',
        artist: 'Jennifer Lopez',
        note: 'Chorus',
        source: naturalMinor,
      },
      { title: 'Melt My Heart to Stone', artist: 'Adele', note: 'Chorus', source: naturalMinor },
    ],
    'i – VII – VI – VII': [
      {
        title: 'All Along the Watchtower',
        artist: 'Jimi Hendrix',
        note: 'Main loop',
        source: 'https://www.jonmaclennan.com/blog/all-along-the-watchtower-guitar-lesson',
      },
      { title: 'Stairway to Heaven', artist: 'Led Zeppelin', note: 'Climax', source: minorGuide },
      {
        title: 'Somebody That I Used to Know',
        artist: 'Gotye feat. Kimbra',
        note: 'Chorus',
        source: minorGuide,
      },
    ],
    'i – iv – V': [
      {
        title: 'bad guy',
        artist: 'Billie Eilish',
        note: 'Verse / chorus · uses V7',
        source: harmonicMinor,
      },
      { title: 'bury a friend', artist: 'Billie Eilish', note: 'Chorus', source: harmonicMinor },
      {
        title: 'Never There',
        artist: 'Cake',
        note: 'Chorus · bass inversion on V',
        source: harmonicMinor,
      },
    ],
    'i – VII – VI – V': [
      {
        title: 'Hit the Road Jack',
        artist: 'Ray Charles',
        note: 'Main loop',
        source: andalusian,
      },
      { title: 'Runaway', artist: 'Del Shannon', note: 'Main pattern', source: andalusian },
      {
        title: 'Sultans of Swing',
        artist: 'Dire Straits',
        note: 'Verse · Andalusian descent',
        source: andalusian,
      },
    ],
  };

  static listeningUrl(song: SongExample): string {
    const query = encodeURIComponent(`${song.artist} ${song.title} official audio`);
    return `https://www.youtube.com/results?search_query=${query}`;
  }

  static forProgression(progression: Progression): readonly SongExample[] {
    return this.examples[progression.label] ?? [];
  }

  static randomForProgression(
    progression: Progression,
    random: () => number = Math.random,
  ): SongExample | undefined {
    const songs = this.forProgression(progression);
    return songs.length ? songs[Math.floor(random() * songs.length)] : undefined;
  }
}
