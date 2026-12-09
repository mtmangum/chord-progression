import { useEffect, useMemo, useState } from 'react';
import { GuitarVoicing, type FretboardPosition } from '../domain/GuitarVoicing';
import { VoicedProgression } from '../domain/VoicedProgression';
import { MusicalKey, type Chord, type Mode } from '../theory';
import { AudioEngine } from '../services/AudioEngine';
import { ProgressionPlayer, type PlaybackStep } from '../services/ProgressionPlayer';

interface ChordSelection {
  chord: Chord;
  voicing: GuitarVoicing;
}

function selectChord(chord: Chord, position: FretboardPosition): ChordSelection {
  return { chord, voicing: GuitarVoicing.forChord(chord, position) };
}

const audioError =
  'Audio is unavailable. Check that your browser supports Web Audio and allows sound.';

export function useChordExplorer() {
  const [audio] = useState(() => new AudioEngine());
  const [player] = useState(() => new ProgressionPlayer(audio));
  const [mode, setMode] = useState<Mode>('major');
  const [keyIndex, setKeyIndex] = useState(0);
  const [position, setPosition] = useState<FretboardPosition>('auto');
  const [tempo, setTempo] = useState(100);
  const key = useMemo(() => new MusicalKey(keyIndex, mode), [keyIndex, mode]);
  const progressions = useMemo(() => VoicedProgression.forKey(key, position), [key, position]);
  const [selection, setSelection] = useState(() => selectChord(key.chords[0], position));
  const [step, setStep] = useState<PlaybackStep | null>(null);
  const [error, setError] = useState('');

  useEffect(() => () => player.stop(), [player]);

  const stop = () => {
    player.stop();
    setStep(null);
  };
  const fail = () => setError(audioError);

  const inspect = (chord: Chord, voicing = GuitarVoicing.forChord(chord, position)) => {
    stop();
    setSelection({ chord, voicing });
    setError('');
    void audio.play(chord, voicing).catch(fail);
  };

  const changeKey = (index: number, nextMode: Mode = mode) => {
    stop();
    setKeyIndex(index);
    setMode(nextMode);
    setSelection(selectChord(new MusicalKey(index, nextMode).chords[0], position));
  };

  const onPlaybackStep = (next: PlaybackStep | null) => {
    setStep(next);
    if (next) setSelection({ chord: next.chord, voicing: next.voicing });
  };

  const toggleProgression = (progression: VoicedProgression) => {
    if (step?.progressionId === progression.id) {
      stop();
      return;
    }
    setError('');
    void player.play(progression, tempo, onPlaybackStep, fail).catch(fail);
  };

  const changePosition = (next: FretboardPosition) => {
    stop();
    setPosition(next);
    setSelection(selectChord(selection.chord, next));
  };

  const changeTempo = (value: number) => {
    stop();
    setTempo(value);
  };

  return {
    key,
    progressions,
    position,
    tempo,
    selection,
    step,
    error,
    inspect,
    changeKey,
    changePosition,
    changeTempo,
    toggleProgression,
    hearSelected: () => inspect(selection.chord, selection.voicing),
  };
}
