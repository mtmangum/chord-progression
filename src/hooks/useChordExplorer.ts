import { useEffect, useMemo, useState } from 'react';
import { GuitarVoicing, type FretboardPosition, type Inversion } from '../domain/GuitarVoicing';
import { VoicedProgression } from '../domain/VoicedProgression';
import { MusicalKey, type Chord, type Extension, type Mode } from '../theory';
import { AudioEngine } from '../services/AudioEngine';
import { ProgressionPlayer, type PlaybackStep } from '../services/ProgressionPlayer';

interface ChordSelection {
  chord: Chord;
  voicing: GuitarVoicing;
}

function selectChord(
  chord: Chord,
  position: FretboardPosition,
  inversion?: Inversion,
): ChordSelection {
  return { chord, voicing: GuitarVoicing.forChord(chord, position, inversion) };
}

const audioError =
  'Audio is unavailable. Check that your browser supports Web Audio and allows sound.';

export function useChordExplorer() {
  const [audio] = useState(() => new AudioEngine());
  const [player] = useState(() => new ProgressionPlayer(audio));
  const [mode, setMode] = useState<Mode>('major');
  const [keyIndex, setKeyIndex] = useState(0);
  const [extension, setExtension] = useState<Extension>('triads');
  const [position, setPosition] = useState<FretboardPosition>('auto');
  const [tempo, setTempo] = useState(100);
  const key = useMemo(() => new MusicalKey(keyIndex, mode), [keyIndex, mode]);
  const progressions = useMemo(
    () => VoicedProgression.forKey(key, position, extension),
    [key, position, extension],
  );
  const [selection, setSelection] = useState(() => selectChord(key.chords[0], position));
  const chordsFor = (musicalKey: MusicalKey, type: Extension) =>
    type === 'triads' ? musicalKey.chords : musicalKey.seventhChords;
  const [step, setStep] = useState<PlaybackStep | null>(null);
  const [error, setError] = useState('');

  useEffect(() => () => player.stop(), [player]);

  const stop = () => {
    player.stop();
    setStep(null);
  };
  const fail = () => setError(audioError);

  // The shown voicing is the source of truth, so new selections keep its inversion.
  const inversion = selection.voicing.inversionOf(selection.chord);

  const inspect = (chord: Chord, voicing = GuitarVoicing.forChord(chord, position, inversion)) => {
    stop();
    setSelection({ chord, voicing });
    setError('');
    void audio.play(chord, voicing).catch(fail);
  };

  const changeKey = (index: number, nextMode: Mode = mode) => {
    stop();
    setKeyIndex(index);
    setMode(nextMode);
    setSelection(
      selectChord(chordsFor(new MusicalKey(index, nextMode), extension)[0], position, inversion),
    );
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
    setSelection(selectChord(selection.chord, next, inversion));
  };

  const changeExtension = (next: Extension) => {
    stop();
    setExtension(next);
    // Keep the same scale degree selected when the chords change type.
    const degree = Math.max(
      0,
      chordsFor(key, extension).findIndex((chord) => chord.root.name === selection.chord.root.name),
    );
    setSelection(selectChord(chordsFor(key, next)[degree], position, inversion));
  };

  const changeInversion = (next: Inversion) =>
    inspect(selection.chord, GuitarVoicing.forChord(selection.chord, position, next));

  const changeTempo = (value: number) => {
    stop();
    setTempo(value);
  };

  return {
    key,
    extension,
    progressions,
    position,
    tempo,
    selection,
    step,
    error,
    inspect,
    changeKey,
    changePosition,
    changeExtension,
    changeInversion,
    changeTempo,
    toggleProgression,
    hearSelected: () => inspect(selection.chord, selection.voicing),
  };
}
