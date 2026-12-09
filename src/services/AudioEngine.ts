import type { Chord } from '../theory';
import { GuitarVoicing } from '../domain/GuitarVoicing';
import type { ChordAudio } from './ChordAudio';

/** Owns browser audio resources; created lazily after a user gesture. */
export class AudioEngine implements ChordAudio {
  private context?: AudioContext;
  private voices = new Set<OscillatorNode>();
  private output?: AudioNode;
  private generation = 0;
  async play(chord: Chord, voicing?: GuitarVoicing): Promise<void> {
    return this.playNotes((voicing ?? new GuitarVoicing(chord)).midiNotes);
  }
  /** Strums MIDI notes from the first to the last, 35 ms apart. */
  async playNotes(midis: readonly number[]): Promise<void> {
    const generation = this.generation;
    this.context ??= new AudioContext();
    await this.context.resume();
    if (generation !== this.generation) return;
    const context = this.context;
    const output = this.getOutput(context);
    midis.forEach((midi, index) => {
      const start = context.currentTime + index * 0.035;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.3, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.3);
      oscillator.connect(gain).connect(output);
      this.voices.add(oscillator);
      oscillator.onended = () => {
        this.voices.delete(oscillator);
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(start + 1.35);
    });
  }
  /** Shared master chain: gain boost followed by a limiter so stacked voices don't clip. */
  private getOutput(context: AudioContext): AudioNode {
    if (!this.output) {
      // Boost first, then limit: the compressor acts as a ceiling rather than squashing the level.
      const master = context.createGain();
      master.gain.value = 2;
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -3;
      limiter.knee.value = 0;
      limiter.ratio.value = 20;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.15;
      master.connect(limiter).connect(context.destination);
      this.output = master;
    }
    return this.output;
  }
  stop(): void {
    this.generation++;
    for (const voice of this.voices) voice.stop();
    this.voices.clear();
  }
}
