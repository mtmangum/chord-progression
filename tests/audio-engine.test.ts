import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioEngine } from '../src/services/AudioEngine';
import { GuitarVoicing } from '../src/domain/GuitarVoicing';
import { MusicalKey } from '../src/theory';

const frequencies: number[] = [];

class FakeAudioContext {
  currentTime = 0;
  destination = {};
  resume = async () => undefined;
  createGain = () => ({
    gain: {
      value: 1,
      setValueAtTime: () => undefined,
      linearRampToValueAtTime: () => undefined,
      exponentialRampToValueAtTime: () => undefined,
    },
    connect: (next: unknown) => next,
    disconnect: () => undefined,
  });
  createDynamicsCompressor = () => ({
    threshold: {},
    knee: {},
    ratio: {},
    attack: {},
    release: {},
    connect: (next: unknown) => next,
  });
  createOscillator = () => {
    const oscillator = {
      type: '',
      frequency: {
        set value(hz: number) {
          frequencies.push(hz);
        },
      },
      connect: (next: unknown) => next,
      disconnect: () => undefined,
      start: () => undefined,
      stop: () => undefined,
      onended: null,
    };
    return oscillator;
  };
}

describe('AudioEngine', () => {
  afterEach(() => {
    frequencies.length = 0;
    vi.unstubAllGlobals();
  });

  it('sounds single notes and strummed MIDI notes', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext);
    const engine = new AudioEngine();
    await engine.playNotes([48]);
    expect(frequencies).toHaveLength(1);
    expect(frequencies[0]).toBeCloseTo(130.81, 1);
    frequencies.length = 0;
    await engine.playNotes([57, 69]);
    expect(frequencies).toEqual([220, 440]);
  });

  it('still plays every note of a chord voicing', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext);
    const chord = new MusicalKey(0, 'major').chords[0];
    const voicing = GuitarVoicing.forChord(chord);
    await new AudioEngine().play(chord, voicing);
    expect(frequencies).toHaveLength(voicing.midiNotes.length);
  });
});
