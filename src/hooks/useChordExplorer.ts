import { useEffect, useMemo, useState } from 'react';
import { Chord, MusicalKey, Progression, type Mode } from '../domain/music';
import { AudioEngine } from '../services/AudioEngine';
import { ProgressionPlayer, type PlaybackStep } from '../services/ProgressionPlayer';
export function useChordExplorer() {
  const [audio] = useState(() => new AudioEngine());
  const [player] = useState(() => new ProgressionPlayer(audio));
  const [mode, setMode] = useState<Mode>('major');
  const [keyIndex, setKeyIndex] = useState(0);
  const [tempo, setTempo] = useState(100);
  const key = useMemo(() => new MusicalKey(keyIndex, mode), [keyIndex, mode]);
  const [selected, setSelected] = useState(() => key.chords[0]);
  const [step, setStep] = useState<PlaybackStep | null>(null);
  const [error, setError] = useState('');
  useEffect(() => () => player.stop(), [player]);
  const stop = () => { player.stop(); setStep(null); };
  const fail = () => setError('Audio is unavailable. Check that your browser supports Web Audio and allows sound.');
  const inspect = (chord: Chord) => {
    stop(); setSelected(chord); setError(''); void audio.play(chord).catch(fail);
  };
  const changeKey = (index: number, nextMode: Mode = mode) => {
    stop(); setKeyIndex(index); setMode(nextMode); setSelected(new MusicalKey(index, nextMode).chords[0]);
  };
  const play = (progression: Progression) => {
    setError('');
    void player.play(progression, tempo, next => { setStep(next); if (next) setSelected(next.chord); }, fail).catch(fail);
  };
  return { key, mode, keyIndex, tempo, selected, step, error, stop, inspect, changeKey, play,
    changeTempo: (value: number) => { stop(); setTempo(value); } };
}
