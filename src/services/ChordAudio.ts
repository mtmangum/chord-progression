import type { GuitarVoicing } from '../domain/GuitarVoicing';
import type { Chord } from '../domain/music';

/** Shared contract for synthesis and playback, independent of the browser audio engine. */
export interface ChordAudio {
  play(chord: Chord, voicing?: GuitarVoicing): Promise<void>;
  stop(): void;
}
