import { useEffect, useMemo, useState } from 'react';
import { GuitarVoicing, type FretboardPosition, type Inversion } from '../domain/GuitarVoicing';
import { VoicedProgression } from '../domain/VoicedProgression';
import { MusicalKey, type Chord, type Extension, type Mode, type Quality } from '../theory';
import { AudioEngine } from '../services/AudioEngine';
import { ProgressionPlayer, type PlaybackStep } from '../services/ProgressionPlayer';

interface ChordSelection {
  chord: Chord;
  /** The chord as chosen in the palette or a progression; `chord` may be a variation of it. */
  base: Chord;
  voicing: GuitarVoicing;
}

function selectChord(
  chord: Chord,
  position: FretboardPosition,
  inversion?: Inversion,
  base = chord,
): ChordSelection {
  return { chord, base, voicing: GuitarVoicing.forChord(chord, position, inversion) };
}

/** The key's tonic in the octave from C3 to B3, a comfortable pitch for a single note. */
const tonicMidi = (key: MusicalKey) => 48 + key.root.pitchClass;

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

  const inspect = (
    chord: Chord,
    voicing = GuitarVoicing.forChord(chord, position, inversion),
    base = chord,
  ) => {
    stop();
    setSelection({ chord, base, voicing });
    setError('');
    void audio.play(chord, voicing).catch(fail);
  };

  const changeKey = (index: number, nextMode?: Mode) => {
    const resolvedMode = nextMode ?? mode;
    const nextKey = new MusicalKey(index, resolvedMode);
    stop();
    setKeyIndex(index);
    setMode(resolvedMode);
    setSelection(selectChord(nextKey.chordsFor(extension)[0], position, inversion));
    // A key button sounds the tonic; the Major / Natural minor switch is silent.
    if (nextMode === undefined) void audio.playNotes([tonicMidi(nextKey)]).catch(fail);
  };

  const onPlaybackStep = (next: PlaybackStep | null) => {
    setStep(next);
    if (next) setSelection({ chord: next.chord, base: next.chord, voicing: next.voicing });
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
    setPosition(next);
    inspect(
      selection.chord,
      GuitarVoicing.forChord(selection.chord, next, inversion),
      selection.base,
    );
  };

  const changeExtension = (next: Extension) => {
    stop();
    setExtension(next);
    // Keep the same scale degree selected when the chords change type.
    const degree = Math.max(
      0,
      key.chordsFor(extension).findIndex((chord) => chord.root.name === selection.base.root.name),
    );
    setSelection(selectChord(key.chordsFor(next)[degree], position, inversion));
  };

  const changeInversion = (next: Inversion) =>
    inspect(
      selection.chord,
      GuitarVoicing.forChord(selection.chord, position, next),
      selection.base,
    );

  const changeVariation = (quality: Quality) => {
    const chord = selection.base.withQuality(quality);
    inspect(chord, GuitarVoicing.forChord(chord, position, inversion), selection.base);
  };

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
    changeVariation,
    changeTempo,
    toggleProgression,
    hearSelected: () => inspect(selection.chord, selection.voicing, selection.base),
  };
}
