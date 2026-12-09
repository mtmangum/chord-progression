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
      <KeyControls musicalKey={app.key} onKeyChange={app.changeKey} />
      <div className="workspace">
        <ChordPalette
          musicalKey={app.key}
          extension={app.extension}
          selected={app.selection.chord}
          onExtensionChange={app.changeExtension}
          onInspect={app.inspect}
        />
        <SelectedChord
          {...app.selection}
          position={app.position}
          onPositionChange={app.changePosition}
          onInversionChange={app.changeInversion}
          onVariationChange={app.changeVariation}
          onHear={app.hearSelected}
        />
        <ProgressionsPanel
          progressions={app.progressions}
          tempo={app.tempo}
          onTempoChange={app.changeTempo}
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
      <footer className="site-footer">
        <span>Chord Atlas · Guitar chord reference</span>
        <a href="https://github.com/mtmangum/chord-progression" target="_blank" rel="noreferrer">
          Source on GitHub<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </footer>
      <div className="sr-only" role="status" aria-live="polite">
        {app.step ? `Playing ${app.selection.chord.name}, chord ${app.step.index + 1}` : ''}
      </div>
    </main>
  );
}
