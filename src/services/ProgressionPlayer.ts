import type { GuitarVoicing } from '../domain/GuitarVoicing';
import type { VoicedProgression } from '../domain/VoicedProgression';
import type { Chord } from '../theory';
import type { ChordAudio } from './ChordAudio';
export type PlaybackStep = {
  progressionId: string;
  index: number;
  chord: Chord;
  voicing: GuitarVoicing;
};
/** Coordinates cancellable playback, independently of React and the audio implementation. */
export class ProgressionPlayer {
  private timer?: ReturnType<typeof setTimeout>;
  private generation = 0;
  constructor(private readonly audio: ChordAudio) {}
  stop(): void {
    this.generation++;
    clearTimeout(this.timer);
    this.audio.stop();
  }
  async play(
    progression: VoicedProgression,
    bpm: number,
    onStep: (step: PlaybackStep | null) => void,
    onError: (error: unknown) => void,
  ): Promise<void> {
    this.stop();
    if (!Number.isFinite(bpm) || bpm <= 0) throw new Error('Tempo must be positive');
    if (progression.chords.length === 0) {
      onStep(null);
      return;
    }
    const generation = this.generation;
    let index = 0;
    const tick = async () => {
      if (generation !== this.generation) return;
      const chord = progression.chords[index];
      const voicing = progression.voicings[index];
      onStep({ progressionId: progression.id, index, chord, voicing });
      try {
        await this.audio.play(chord, voicing);
      } catch (error) {
        if (generation === this.generation) {
          this.stop();
          onStep(null);
          onError(error);
        }
        return;
      }
      if (generation !== this.generation) return;
      index = (index + 1) % progression.chords.length;
      this.timer = setTimeout(() => {
        void tick();
      }, 120000 / bpm);
    };
    await tick();
  }
}
