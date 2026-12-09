import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { ProgressionsPanel } from '../src/components/ProgressionsPanel';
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
        onVoicingChange={vi.fn()}
      />,
    );
    expect(markup).toContain('aria-label="Other guitar voicings"');
    expect(markup.match(/class="voicing-option"/g)).toHaveLength(2);
    expect(voicing.frets).not.toEqual(new GuitarVoicing(chord).frets);
    expect(markup).toContain(
      `Frets from low E to high E: ${voicing.frets.map((fret) => (fret < 0 ? 'muted' : fret)).join(', ')}`,
    );
    expect(markup).toMatch(/aria-pressed="true"[^>]*>High</);
    const inversionLabel = ['Root', '1st', '2nd'][voicing.inversionOf(chord)];
    expect(markup).toMatch(new RegExp(`aria-pressed="true"[^>]*>${inversionLabel}<`));
  });
});
