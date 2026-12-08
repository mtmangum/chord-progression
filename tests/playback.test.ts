import { afterEach, describe, expect, it, vi } from 'vitest';
import { MusicalKey, Progression } from '../src/domain/music';
import { ProgressionPlayer } from '../src/services/ProgressionPlayer';
const progression = Progression.forKey(new MusicalKey(0, 'major'))[0];
afterEach(() => vi.useRealTimers());
describe('progression playback', () => {
  it('advances at two beats per chord and finishes', async () => {
    vi.useFakeTimers();
    const audio = { play: vi.fn().mockResolvedValue(undefined), stop: vi.fn() };
    const player = new ProgressionPlayer(audio);
    const step = vi.fn();
    await player.play(progression, 120, step, vi.fn());
    expect(audio.play).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(3000);
    expect(audio.play).toHaveBeenCalledTimes(3);
    expect(step).toHaveBeenLastCalledWith(null);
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
    const audio = { play: vi.fn(() => new Promise<void>(r => { resolve = r; })), stop: vi.fn() };
    const player = new ProgressionPlayer(audio);
    const play = player.play(progression, 100, vi.fn(), vi.fn());
    player.stop(); resolve(); await play;
    await vi.advanceTimersByTimeAsync(10000);
    expect(audio.play).toHaveBeenCalledTimes(1);
  });
  it('reports audio failures and stops', async () => {
    const audio = { play: vi.fn().mockRejectedValue(new Error('Unavailable')), stop: vi.fn() };
    const error = vi.fn(); const step = vi.fn();
    await new ProgressionPlayer(audio).play(progression, 100, step, error);
    expect(error).toHaveBeenCalledOnce();
    expect(step).toHaveBeenLastCalledWith(null);
  });
});
