import { MusicalKey, Progression } from './domain/music';
import { useMemo } from 'react';
import { fretboardPositions, type FretboardPosition } from './domain/GuitarVoicing';
import { SongExample } from './components/SongExample';
import { ChordDiagram } from './components/ChordDiagram';
import { useTheme, themeOptions } from './hooks/useTheme';
import { useChordExplorer } from './hooks/useChordExplorer';
export default function App() {
  const app = useChordExplorer();
  const theme = useTheme();
  const progressions = useMemo(() => Progression.forKey(app.key, app.position), [app.key, app.position]);
  return <main>
    <header className="masthead"><a className="brand-lockup" href="./" aria-label="Chord Atlas home"><span className="brand-icon" aria-hidden="true">♮</span><div className="brand-copy"><span className="brand">chord atlas</span><h1>Guitar chord reference</h1></div></a><div className="header-settings"><div className="theme-setting" role="group" aria-label="Color theme">{themeOptions.map(option => <button key={option.value} type="button" className="theme-swatch" aria-label={option.label} aria-pressed={theme.preference === option.value} onClick={() => theme.changeTheme(option.value)} style={{ background: `linear-gradient(135deg, ${option.surface} 60%, ${option.accent} 60%)`, color: option.ink }}><span className="theme-check" aria-hidden="true">{theme.preference === option.value ? '✓' : ''}</span><span className="theme-label" aria-hidden="true">{option.label}</span></button>)}</div></div></header>
    <section className="panel key-panel" aria-label="Key and playback settings">
      <div className="controls"><div className="mode-switch" aria-label="Scale mode">{(['major', 'minor'] as const).map(mode => <button key={mode} aria-pressed={app.mode === mode} onClick={() => app.changeKey(app.keyIndex, mode)}>{mode === 'major' ? 'Major' : 'Natural minor'}</button>)}</div><label className="tempo">Tempo <select value={app.tempo} onChange={event => app.changeTempo(Number(event.target.value))}>{[60, 80, 100, 120, 140].map(value => <option key={value}>{value}</option>)}</select><span>BPM</span></label></div>
      <div className="keys" aria-label="Musical key">{Array.from({ length: MusicalKey.count }, (_, index) => <button key={index} aria-pressed={index === app.keyIndex} onClick={() => app.changeKey(index)}>{new MusicalKey(index, app.mode).label}</button>)}</div>
    </section>
    <div className="workspace">
      <section className="panel chord-panel" aria-labelledby="key-title"><div className="section-heading"><div><h2 id="key-title">{app.key.name}</h2></div><span className="badge">7 diatonic chords</span></div>
        <div className="chords">{app.key.chords.map(chord => <button className={`chord ${chord.quality}`} key={chord.degree} aria-pressed={chord.name === app.selected.name} onClick={() => app.inspect(chord)}><span className="degree">{chord.degree}</span><strong>{chord.name}</strong><span className="quality">{chord.quality === 'diminished' ? 'Dim.' : chord.quality}</span></button>)}</div>
        <p className="hint">Uppercase = major · lowercase = minor · ° = diminished</p>
      </section>
    <aside className="panel detail" aria-labelledby="detail-title"><div className="eyebrow">SELECTED CHORD</div><label className="position-setting">Position<select value={app.position} onChange={event => app.changePosition(event.target.value as FretboardPosition)}>{fretboardPositions.map(position => <option key={position.value} value={position.value}>{position.label}</option>)}</select></label><div className="selected-heading"><h2 id="detail-title">{app.selected.name}</h2><span className={`quality-tag ${app.selected.quality}`}>{app.selected.quality}</span></div><p className="chord-notes">{app.selected.notes.map(note => note.name).join(' · ')}</p><ChordDiagram chord={app.selected} voicing={app.selectedVoicing}/><p className="fret-values"><span>Frets</span> {app.selectedVoicing.frets.map(f => f < 0 ? '×' : f).join('  ')}</p><button className="hear-button" onClick={() => app.inspect(app.selected, app.selectedVoicing)}>▶ Hear chord</button><p className="hint">○ Open string <span>× Muted string</span></p><p className="tuning">Standard tuning · E A D G B E</p></aside>
      <section className="panel progressions-panel" aria-labelledby="progression-title"><div className="section-heading"><div><h2 id="progression-title">Common progressions</h2></div></div>
        <div className="progressions">{progressions.map(progression => {
          const isPlaying = app.step?.progressionId === progression.id;
          return <article className={`progression ${isPlaying ? 'is-playing' : ''}`} key={progression.id}><div className="progression-info"><h3>{progression.label}</h3><p>{progression.style}</p></div><SongExample key={`${app.key.mode}-${app.key.index}-${progression.id}`} progression={progression}/><div className="progression-actions"><div className="sequence">{progression.chords.map((chord, index) => <button key={index} className={app.step?.progressionId === progression.id && app.step.index === index ? 'playing' : ''} aria-label={`${chord.name}, chord ${index + 1} in ${progression.label}`} onClick={() => app.inspect(chord, progression.voicings[index])}>{chord.name}</button>)}</div><button className="play-button" aria-label={`${isPlaying ? 'Stop' : 'Play'} ${progression.label}`} onClick={() => isPlaying ? app.stop() : app.play(progression)}><span aria-hidden="true">{isPlaying ? '■' : '▶'}</span><span>{isPlaying ? 'Stop' : 'Play'}</span></button></div></article>;
        })}</div>
        <p className="hint progression-hint">Two beats per chord · Loops until stopped.<span className="song-example-note"> Song examples follow the pattern, not your selected key.</span></p>
      </section>
    </div>
    {app.error && <p className="error" role="alert">{app.error}</p>}
    <div className="sr-only" role="status" aria-live="polite">{app.step ? `Playing ${app.selected.name}, chord ${app.step.index + 1}` : ''}</div>
  </main>;
}
