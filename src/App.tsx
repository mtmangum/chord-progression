import { AppHeader } from './components/AppHeader';
import { ChordPalette } from './components/ChordPalette';
import { KeyControls } from './components/KeyControls';
import { ProgressionsPanel } from './components/ProgressionsPanel';
import { SelectedChord } from './components/SelectedChord';
import { useChordExplorer } from './hooks/useChordExplorer';

export default function App() {
  const app = useChordExplorer();

  return (
    <main>
      <AppHeader />
      <KeyControls
        musicalKey={app.key}
        tempo={app.tempo}
        onKeyChange={app.changeKey}
        onTempoChange={app.changeTempo}
      />
      <div className="workspace">
        <ChordPalette musicalKey={app.key} selected={app.selection.chord} onInspect={app.inspect} />
        <SelectedChord
          {...app.selection}
          position={app.position}
          onPositionChange={app.changePosition}
          onHear={app.hearSelected}
          onVoicingChange={(voicing) => app.inspect(app.selection.chord, voicing)}
        />
        <ProgressionsPanel
          progressions={app.progressions}
          songSelectionKey={`${app.key.mode}-${app.key.index}`}
          step={app.step}
          onInspect={app.inspect}
          onToggle={app.toggleProgression}
        />
      </div>
      {app.error && (
        <p className="error" role="alert">
          {app.error}
        </p>
      )}
      <div className="sr-only" role="status" aria-live="polite">
        {app.step ? `Playing ${app.selection.chord.name}, chord ${app.step.index + 1}` : ''}
      </div>
    </main>
  );
}
