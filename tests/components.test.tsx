import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { ProgressionsPanel } from '../src/components/ProgressionsPanel';
import { ChordPalette } from '../src/components/ChordPalette';
import { SelectedChord } from '../src/components/SelectedChord';
import { GuitarVoicing } from '../src/domain/GuitarVoicing';
import { VoicedProgression } from '../src/domain/VoicedProgression';
import { MusicalKey } from '../src/theory';

describe('application component contracts', () => {
  it('keeps the chord palette, selected chord, and progressions in reading order', () => {
    const markup = renderToStaticMarkup(<App />);
    const palette = markup.indexOf('aria-labelledby="key-title"');
    const selected = markup.indexOf('aria-labelledby="detail-heading"');
    const progressions = markup.indexOf('aria-labelledby="progression-title"');
    expect(palette).toBeGreaterThan(-1);
    expect(selected).toBeGreaterThan(palette);
    expect(progressions).toBeGreaterThan(selected);
    expect(markup.indexOf('class="tempo"')).toBeGreaterThan(progressions);
    expect(markup.match(/class="tempo"/g)).toHaveLength(1);
    expect(markup).toContain('aria-label="Color theme"');
    expect(markup).toContain('Guitar chord reference');
  });

  it('renders Stop only for the active progression and highlights its active chord', () => {
    const progressions = VoicedProgression.forKey(new MusicalKey(0, 'major'));
    const active = progressions[0];
    const markup = renderToStaticMarkup(
      <ProgressionsPanel
        progressions={progressions}
        tempo={100}
        onTempoChange={vi.fn()}
        songSelectionKey="major-0"
        step={{
          progressionId: active.id,
          index: 1,
          chord: active.chords[1],
          voicing: active.voicings[1],
        }}
        onInspect={vi.fn()}
        onToggle={vi.fn()}
      />,
    );
    expect(markup).toContain(`aria-label="Stop ${active.label}"`);
    expect(markup.match(/aria-label="Stop /g)).toHaveLength(1);
    expect(markup.match(/aria-label="Play /g)).toHaveLength(4);
    expect(markup.match(/class="playing"/g)).toHaveLength(1);
    expect(markup).toContain('aria-label="Find ');
    expect(markup).toContain('youtube.com/results?search_query=');
  });

  it('shows seventh chords and a 3rd inversion option when the palette is set to 7ths', () => {
    const key = new MusicalKey(0, 'major');
    const markup = renderToStaticMarkup(
      <>
        <ChordPalette
          musicalKey={key}
          extension="sevenths"
          selected={key.seventhChords[0]}
          onExtensionChange={vi.fn()}
          onInspect={vi.fn()}
        />
        <SelectedChord
          chord={key.seventhChords[0]}
          voicing={GuitarVoicing.forChord(key.seventhChords[0])}
          position="auto"
          onPositionChange={vi.fn()}
          onInversionChange={vi.fn()}
          onHear={vi.fn()}
        />
      </>,
    );
    for (const name of ['Cmaj7', 'Dm7', 'G7', 'Bm7♭5']) expect(markup).toContain(`>${name}<`);
    expect(markup).toMatch(/aria-pressed="true"[^>]*>7ths</);
    expect(markup).toContain('>3rd<');
    expect(markup).toContain('7 seventh');
  });

  it('renders the supplied high-position voicing instead of reconstructing a default shape', () => {
    const chord = new MusicalKey(0, 'major').chords[0];
    const voicing = GuitarVoicing.forChord(chord, 'high');
    const markup = renderToStaticMarkup(
      <SelectedChord
        chord={chord}
        voicing={voicing}
        position="high"
        onPositionChange={vi.fn()}
        onInversionChange={vi.fn()}
        onHear={vi.fn()}
      />,
    );
    expect(markup).not.toContain('Other voicings');
    expect(voicing.frets).not.toEqual(new GuitarVoicing(chord).frets);
    expect(markup).toContain(
      `Frets from low E to high E: ${voicing.frets.map((fret) => (fret < 0 ? 'muted' : fret)).join(', ')}`,
    );
    expect(markup).toMatch(/aria-pressed="true"[^>]*>High</);
    const inversionLabel = ['Root', '1st', '2nd'][voicing.inversionOf(chord)];
    expect(markup).toMatch(new RegExp(`aria-pressed="true"[^>]*>${inversionLabel}<`));
  });
});
