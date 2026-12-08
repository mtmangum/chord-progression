import { MusicalKey, Progression } from './domain/music';
import { GuitarVoicing } from './domain/GuitarVoicing';
import { ChordDiagram } from './components/ChordDiagram';
import { useChordExplorer } from './hooks/useChordExplorer';
export default function App() {
  const app = useChordExplorer();
  const progressions = Progression.forKey(app.key);
  return <main>
    <header className="masthead"><a className="brand" href="./" aria-label="Chord Atlas home"><span className="brand-icon" aria-hidden="true">♮</span> chord atlas<span className="brand-tag">GUITAR REFERENCE</span></a><span className="header-note">A little theory. A lot of possibility.</span></header>
    <div className="intro"><div className="eyebrow">FIND YOUR NEXT SOUND</div><h1>Good things start<br/>with a <em>chord.</em></h1><p>Explore a key, find a progression, and hear where it takes you.<br className="desktop-break"/> Your next idea is just a few strings away.</p></div>
    <section className="panel key-panel" aria-label="Key and playback settings">
      <div className="controls"><div className="mode-switch" aria-label="Scale mode">{(['major', 'minor'] as const).map(mode => <button key={mode} aria-pressed={app.mode === mode} onClick={() => app.changeKey(app.keyIndex, mode)}>{mode === 'major' ? 'Major' : 'Natural minor'}</button>)}</div><label className="tempo">Tempo <select value={app.tempo} onChange={event => app.changeTempo(Number(event.target.value))}>{[60, 80, 100, 120, 140].map(value => <option key={value}>{value}</option>)}</select><span>BPM</span></label></div>
      <div className="keys" aria-label="Musical key">{Array.from({ length: MusicalKey.count }, (_, index) => <button key={index} aria-pressed={index === app.keyIndex} onClick={() => app.changeKey(index)}>{new MusicalKey(index, app.mode).label}</button>)}</div>
    </section>
    <div className="workspace"><div className="explore">
      <section className="panel chord-panel" aria-labelledby="key-title"><div className="section-heading"><div><div className="eyebrow">THE CHORDS IN YOUR KEY</div><h2 id="key-title">{app.key.name}</h2></div><span className="badge">7 diatonic chords</span></div>
        <div className="chords">{app.key.chords.map(chord => <button className={`chord ${chord.quality}`} key={chord.degree} aria-pressed={chord.name === app.selected.name} onClick={() => app.inspect(chord)}><span className="degree">{chord.degree}</span><strong>{chord.name}</strong><span className="quality">{chord.quality === 'diminished' ? 'Dim.' : chord.quality}</span></button>)}</div>
        <p className="hint">Uppercase = major · lowercase = minor · ° = diminished</p>
      </section>
      <section className="panel progressions-panel" aria-labelledby="progression-title"><div className="section-heading"><div><div className="eyebrow">PUT THEM TOGETHER</div><h2 id="progression-title">Common progressions</h2></div><button className="stop" onClick={app.stop} disabled={!app.step}>■ Stop</button></div>
        <div className="progressions">{progressions.map(progression => <article className={`progression ${app.step?.progressionId === progression.id ? 'is-playing' : ''}`} key={progression.id}><div className="progression-info"><h3>{progression.label}</h3><p>{progression.style}</p></div><div className="sequence">{progression.chords.map((chord, index) => <button key={index} className={app.step?.progressionId === progression.id && app.step.index === index ? 'playing' : ''} aria-label={`${chord.name}, chord ${index + 1} in ${progression.label}`} onClick={() => app.inspect(chord)}>{chord.name}</button>)}</div><button className="play-button" aria-label={`Play ${progression.label}`} onClick={() => app.play(progression)}><span aria-hidden="true">▶</span><span>Play</span></button></article>)}</div>
        <p className="hint progression-hint">Each chord plays for two beats. Select any chord to take a closer look.</p>
      </section>
    </div>
    <aside className="panel detail" aria-labelledby="detail-title"><div className="eyebrow">ON THE FRETBOARD</div><div className="selected-heading"><h2 id="detail-title">{app.selected.name}</h2><span className={`quality-tag ${app.selected.quality}`}>{app.selected.quality}</span></div><p className="chord-notes">{app.selected.notes.map(note => note.name).join(' · ')}</p><ChordDiagram chord={app.selected}/><div className="fret-label">FRETS · LOW E TO HIGH E</div><p className="fret-values">{new GuitarVoicing(app.selected).frets.map(f => f < 0 ? '×' : f).join('  ')}</p><button className="hear-button" onClick={() => app.inspect(app.selected)}>▶ Hear chord</button><p className="hint">○ Open string <span>× Muted string</span></p><div className="tuning"><span>STANDARD TUNING</span><strong>E A D G B E</strong></div></aside></div>
    {app.error && <p className="error" role="alert">{app.error}</p>}
    <div className="sr-only" role="status" aria-live="polite">{app.step ? `Playing ${app.selected.name}, chord ${app.step.index + 1}` : ''}</div>
    <footer><span>Made for curious ears & restless fingers.</span><span>Synthesized audio · No account needed</span></footer>
  </main>;
}
