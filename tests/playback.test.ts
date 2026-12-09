import { afterEach, describe, expect, it, vi } from 'vitest';
import { VoicedProgression } from '../src/domain/VoicedProgression';
import { MusicalKey, Progression } from '../src/theory';
import { ProgressionPlayer } from '../src/services/ProgressionPlayer';
const progression = VoicedProgression.forKey(new MusicalKey(0, 'major'))[0];
afterEach(() => vi.useRealTimers());
describe('progression playback', () => {
  it('loops at two beats per chord until stopped', async () => {
    vi.useFakeTimers();
    const audio = { play: vi.fn().mockResolvedValue(undefined), stop: vi.fn() };
    const player = new ProgressionPlayer(audio);
    const step = vi.fn();
    await player.play(progression, 120, step, vi.fn());
    expect(audio.play).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2999);
    expect(audio.play).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(1);
    expect(audio.play).toHaveBeenCalledTimes(4);
    expect(step).toHaveBeenLastCalledWith({
      progressionId: progression.id,
      index: 0,
      chord: progression.chords[0],
      voicing: progression.voicings[0],
    });
    await vi.advanceTimersByTimeAsync(3000);
    expect(audio.play.mock.calls.map(([chord]) => chord.name)).toEqual([
      'C',
      'F',
      'G',
      'C',
      'F',
      'G',
      'C',
    ]);
    audio.play.mock.calls.forEach(([chord, voicing], index) => {
      expect(chord).toBe(progression.chords[index % 3]);
      expect(voicing).toBe(progression.voicings[index % 3]);
      expect(step.mock.calls[index][0].voicing).toBe(voicing);
    });
    player.stop();
    await vi.advanceTimersByTimeAsync(10000);
    expect(audio.play).toHaveBeenCalledTimes(7);
    expect(vi.getTimerCount()).toBe(0);
  });
  it('cancels pending chords when stopped or replaced', async () => {
    vi.useFakeTimers();
    const audio = { play: vi.fn().mockResolvedValue(undefined), stop: vi.fn() };
    const player = new ProgressionPlayer(audio);
    await player.play(progression, 100, vi.fn(), vi.fn());
    player.stop();
    await vi.advanceTimersByTimeAsync(10000);
    expect(audio.play).toHaveBeenCalledTimes(1);
    await player.play(progression, 120, vi.fn(), vi.fn());
    await player.play(progression, 120, vi.fn(), vi.fn());
    await vi.advanceTimersByTimeAsync(1000);
    expect(audio.play).toHaveBeenCalledTimes(4);
    player.stop();
  });
  it('does not schedule after a pending audio resume is cancelled', async () => {
    vi.useFakeTimers();
    let resolve!: () => void;
    const audio = {
      play: vi.fn(
        () =>
          new Promise<void>((r) => {
            resolve = r;
          }),
      ),
      stop: vi.fn(),
    };
    const player = new ProgressionPlayer(audio);
    const play = player.play(progression, 100, vi.fn(), vi.fn());
    player.stop();
    resolve();
    await play;
    await vi.advanceTimersByTimeAsync(10000);
    expect(audio.play).toHaveBeenCalledTimes(1);
  });
  it('replaces a loop with another progression without overlapping timers', async () => {
    vi.useFakeTimers();
    const audio = { play: vi.fn().mockResolvedValue(undefined), stop: vi.fn() };
    const player = new ProgressionPlayer(audio);
    const replacement = VoicedProgression.forKey(new MusicalKey(0, 'major'))[1];
    const step = vi.fn();
    await player.play(progression, 120, step, vi.fn());
    await vi.advanceTimersByTimeAsync(3000);
    await player.play(replacement, 120, step, vi.fn());
    await vi.advanceTimersByTimeAsync(4000);
    expect(audio.play.mock.calls.slice(4).map(([chord]) => chord.name)).toEqual([
      'C',
      'G',
      'Am',
      'F',
      'C',
    ]);
    expect(vi.getTimerCount()).toBe(1);
    player.stop();
  });
  it('handles an empty progression without scheduling audio', async () => {
    vi.useFakeTimers();
    const audio = { play: vi.fn(), stop: vi.fn() };
    const step = vi.fn();
    await new ProgressionPlayer(audio).play(
      new VoicedProgression(new Progression('empty', '', '', [])),
      120,
      step,
      vi.fn(),
    );
    expect(audio.play).not.toHaveBeenCalled();
    expect(step).toHaveBeenLastCalledWith(null);
    expect(vi.getTimerCount()).toBe(0);
  });
  it('reports audio failures and stops', async () => {
    const audio = { play: vi.fn().mockRejectedValue(new Error('Unavailable')), stop: vi.fn() };
    const error = vi.fn();
    const step = vi.fn();
    await new ProgressionPlayer(audio).play(progression, 100, step, error);
    expect(error).toHaveBeenCalledOnce();
    expect(step).toHaveBeenLastCalledWith(null);
  });
});
