import { GuitarVoicing } from '../domain/GuitarVoicing';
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
  const [selectedVoicing, setSelectedVoicing] = useState(() => new GuitarVoicing(selected));
  const [step, setStep] = useState<PlaybackStep | null>(null);
  const [error, setError] = useState('');
  useEffect(() => () => player.stop(), [player]);
  const stop = () => { player.stop(); setStep(null); };
  const fail = () => setError('Audio is unavailable. Check that your browser supports Web Audio and allows sound.');
  const inspect = (chord: Chord, voicing = new GuitarVoicing(chord)) => {
    stop(); setSelected(chord); setSelectedVoicing(voicing); setError(''); void audio.play(chord, voicing).catch(fail);
  };
  const changeKey = (index: number, nextMode: Mode = mode) => {
    stop(); setKeyIndex(index); setMode(nextMode); const chord = new MusicalKey(index, nextMode).chords[0];
    setSelected(chord); setSelectedVoicing(new GuitarVoicing(chord));
  };
  const play = (progression: Progression) => {
    setError('');
    void player.play(progression, tempo, next => { setStep(next); if (next) { setSelected(next.chord); setSelectedVoicing(next.voicing); } }, fail).catch(fail);
  };
  return { key, mode, keyIndex, tempo, selected, selectedVoicing, step, error, stop, inspect, changeKey, play,
    changeTempo: (value: number) => { stop(); setTempo(value); } };
}
