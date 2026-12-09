# Chord Atlas project guide

## Purpose

Chord Atlas helps guitarists explore the relationship between keys, diatonic triads, and common chord progressions. It replaces the original standalone HTML page with a maintainable, typed application while preserving its essential music features.

## Stack and structure

The app uses React for declarative rendering, TypeScript for explicit contracts, Vite for development and production builds, and Vitest for automated verification. It is a client-only application; no backend or database is needed.

```text
src/
  components/
    AppHeader.tsx          Brand and theme swatches
    KeyControls.tsx        Key and scale mode
    ChordPalette.tsx       Diatonic chord selection
    SelectedChord.tsx      Position controls and chord inspector
    ProgressionsPanel.tsx  Tempo, progression rows, and Play/Stop controls
    ChordDiagram.tsx       Accessible SVG fretboard
    SongExample.tsx        Stable random song selection and links
  config/themes.ts         Theme options, defaults, and validation
  theory/music.ts          Note, Chord, MusicalKey, Progression (instrument-independent)
  theory/index.ts          Public entry point for the theory module
  domain/SongExamples.ts   Sourced song references by progression
  domain/GuitarVoicing.ts  Guitar shapes and whole-loop voicing search
  domain/VoicedProgression.ts A theory Progression paired with its chosen guitar voicings
  hooks/useChordExplorer.ts React state and service coordination
  hooks/useTheme.ts        Saved theme preference and document appearance
  services/ChordAudio.ts   Shared audio interface
  services/AudioEngine.ts  Web Audio resource ownership
  services/ProgressionPlayer.ts Cancellable playback sequencing
  App.tsx                  Application composition and status messages
  main.tsx                 React entry point
  styles.css               Responsive visual system
tests/                     Domain, playback, and component contracts
```

## Object-oriented design

`src/theory` holds instrument-independent theory and imports nothing outside itself; `tests/theory-boundary.test.ts` enforces this so the module can be shared with other apps (the arpeggio sister app in `~/Projects/arpeggios` started from a copy). Guitar-specific behavior lives in `src/domain`. `Progression` is pure theory (id, label, style, chords); `VoicedProgression` wraps one and adds the voicings.

The domain uses composition and encapsulation. A `Chord` contains a `Note` and a quality; a `MusicalKey` produces its diatonic chords; a `Progression` contains an ordered chord sequence. Derived values are exposed through getters instead of duplicated mutable state. Domain objects expose readonly properties and have no dependencies on React or browser APIs.

`Note` validates spelled pitches and computes intervals using both letter distance and semitone distance. This preserves enharmonic spelling: F sharp major contains E sharp, and its diminished triad is spelled E sharp, G sharp, B. Double sharps and flats are supported.

`GuitarVoicing` chooses a familiar default shape for isolated chords. For progressions, it generates alternative open and movable shapes rooted on the sixth/fifth/fourth strings for major/minor chords and fifth/fourth strings for diminished chords. A dynamic-programming search selects a whole-loop path that favors nearby hand positions, smaller string-by-string fret changes, and lower, compact shapes. The cost includes the final-to-first transition so repeating playback does not introduce a large jump at the loop boundary. Each `VoicedProgression` owns the chosen voicings; its chord buttons, player, audio service, diagram, fret labels, and Hear chord action share those instances. The candidate library is deliberately limited to these standard shape families, so this is a practical movement heuristic rather than a guarantee of the easiest possible fingering. It converts frets into MIDI pitches using standard tuning (40, 45, 50, 55, 59, 64). Muted strings use -1; open strings use 0. Its base fret keeps the diagram aligned with the actual shape. Diagrams show fret positions rather than numbered finger assignments; some shapes require a barre.

`AudioEngine` implements the `ChordAudio` interface and owns the audio context and oscillator lifecycle. It creates the context only in response to an audio interaction. Each string uses a triangle oscillator with a short attack and decay, offset slightly to simulate a strum. A generation counter prevents stale asynchronous resume operations from scheduling notes after cancellation. Finished nodes disconnect from the audio graph.

`ProgressionPlayer` receives a `ChordAudio` implementation through its constructor. This dependency inversion lets tests substitute a simple fake audio service. The player sequences chords at two beats per chord and cancels timers and voices when stopped. Another generation counter prevents an old asynchronous step from rescheduling after a new playback request.

React uses focused function components and a hook to connect these objects to UI state. `App` composes the panels; `useChordExplorer` owns the memoized key and progression data, playback actions, and a single chord/voicing selection object so those values cannot drift apart. `AppHeader` owns theme state locally, so theme selection does not rerender the explorer. Progression definitions use named fields, while voicing generation, deduplication, position filtering, and path extension live in separate methods. Classes are used for domain behavior and resource ownership; a deep inheritance hierarchy would add no benefit here.

## Interaction behavior

1. Choose major or natural minor and one of 12 keys.
2. The seven diatonic chords and common progressions update together.
3. Select a chord to see its diagram, spelled triad, and fret positions and hear it.
4. Play a progression to highlight each chord and update the diagram as it sounds.
5. The active progression’s Play button becomes Stop. Press it again to cancel the remaining sequence and silence active voices. Playing another row replaces the current loop and updates both buttons. There is no separate Stop button.

The header groups the logo beside a stacked Chord Atlas title and Guitar chord reference subtitle. The title uses Fraunces semibold (600) in title case, with a system sans-serif subtitle. The Latin font is bundled locally through `@fontsource/fraunces`, uses swap rendering with a Georgia fallback, and requires no runtime font CDN. Its SIL Open Font License is included at `public/fonts/OFL-Fraunces.txt`. The logo is vertically centered against both lines, and the complete group is one home link, separate from the theme controls. The subtitle remains visible on mobile. The header theme swatches offer Light, Dark (green), Slate blue, Warm amber, Soft violet, and Graphite. Each tile previews its background and accent, with a checkmark and outline for the selected theme. Theme names appear on hover and keyboard focus, and every button has an accessible name and `aria-pressed` state. Larger touch targets and wrapping keep the controls usable on phones. Theme metadata, validation, defaults, and the TypeScript type are defined together in `config/themes.ts`; CSS variables define the full palettes. The choice is saved in local storage; if storage is blocked, the setting still works for the current session. Slate blue is the default and fallback for removed System preferences. Theme changes preserve playback and music selections.

Changing key, mode, or tempo stops playback. Changing mode retains the relative-key pairing from the original: C major switches to A natural minor. The harmonic minor and Andalusian progressions use a major V chord with the raised seventh; the main chord palette remains natural minor. Progressions loop continuously until stopped, replaced by another progression, or interrupted by selecting a chord or changing key, mode, or tempo. Changing tempo starts no new playback automatically.

All interaction uses native buttons and a labeled select. Selection is communicated through `aria-pressed`, diagrams include descriptive labels, and playback has a polite status announcement. Audio errors appear as alerts. On desktop, the Selected chord card stretches to match the combined height of the chord palette and progression panels, with alternate voicings occupying the lower portion. The compact desktop layout targets a 1024 × 768 CSS-pixel viewport or larger, keeping the key controls, chord palette, progressions, and inspector together above the fold at the default text size. Wide screens use a single-row key/mode toolbar. Tempo sits at the top-right of Common progressions beside its heading, wrapping below the title on narrow screens. On screens up to 760px wide, the panels stack in this order: chord palette, selected chord inspector, then common progressions. The inspector uses two columns. Document and keyboard navigation order follow this sequence; the desktop inspector remains in the right sidebar. Smaller screens, larger text, and browser zoom may require scrolling; content is never clipped to force it into the viewport.

## Verification

Run `npm run check` before committing; it checks formatting, runs tests, checks TypeScript, and builds production assets. Use `npm run format` to apply the shared Prettier configuration. CI checks formatting before tests and deployment. Tests check every key in both modes, including progression variants, and verify that each voicing contains exactly the triad's pitch classes and fits within the four-fret diagram. Explicit cases cover accidentals and the harmonic minor dominant. Voicing tests validate every alternative and selected shape in every key, plus the D flat major vi–IV–I–V regression and its loop boundary. Playback tests also verify that diagram step data and audio receive the same voicing. Playback tests cover two-beat timing across multiple loops, stopping after a loop boundary, replacement without overlapping timers, empty progressions, cancellation during audio resume, and audio failure handling.

Component rendering tests cover panel reading order, per-row Play/Stop labels, active-chord highlighting, song listening links, and rendering an explicit high-position voicing rather than a default shape.

For manual verification, open `npm run dev`, inspect narrow and wide layouts, navigate controls with the keyboard, change both modes and several keys, and listen to individual chords and progressions. Verify Stop and changes of key/mode/tempo interrupt playback. Automated service tests do not verify browser audio output or visual layout.

## Extending the project

- Add progression definitions in `Progression.forKey`.
- Add preferred guitar shapes in `GuitarVoicing`, preserving chord-tone tests.
- Implement `ChordAudio` to provide another synthesis or sample engine.
- Add UI components while keeping theory out of presentation code.
- Add saved practice sessions, alternate tunings, or seventh chords as explicit future features; these are not implemented yet.

## Runtime limits

Audio requires a browser with Web Audio support and permission to play sound. The synthesis approximates a strum rather than a recorded guitar. Playback uses browser timers, so background tabs may be throttled. Practice sessions are not saved, and there is no service worker; an offline reload is not guaranteed. No API keys or external services are used by the running application.

## Song references and hosting

Song examples appear only when the progression panel's content width is at least 760px, using a CSS container query. Each wide-screen row shows progression and genre, song example, then chord buttons grouped directly beside Play at the right edge. Examples occupy a column without adding a panel or changing the mobile order. Song titles open artist-and-title-specific YouTube searches for official audio. Separate Analysis links retain the analysis or teaching sources; the notes distinguish sections, seventh chords, inversions, and related chord sets. Each progression has three sourced examples. The song component chooses one randomly when mounted; a key incorporating mode, key index, and progression ID remounts it when the musical key or mode changes. Playback, chord selection, tempo changes, and theme changes retain the displayed song. Reloading also draws fresh examples; a random draw can choose the same song again. The Jazz / pop label describes the ii–V–I pattern rather than classifying every example artist as jazz. References stay the same when the selected key changes; the app transposes the pattern rather than reproducing a recording's key or rhythm.

The live app is https://mtmangum.github.io/chord-progression/. GitHub Actions installs from the lockfile, runs tests, builds `dist/`, uploads the Pages artifact, and deploys it using GitHub's Pages environment. Every push to `main` triggers the workflow; a manual workflow dispatch is also available. Only the production build is published, not the local palette previews in `work/`.

## Choosing a fretboard position

The Position selector in Selected chord defaults to Auto. Low favors starting positions at frets 1–4, Middle 5–8, and High 9–15. These ranges describe the lowest pressed fret, not every finger in the shape. The voicing library includes higher movable shapes and compact three-string triads to provide useful alternatives; muted strings remain explicitly marked. Position filtering chooses candidates in the preferred region, falling back to the closest available candidate if needed. Auto uses the standard open/movable-shape library and the existing whole-loop movement optimization.

Changing position stops playback, preserves the selected chord, and immediately changes its diagram and fret values. Hear chord plays that exact shape. Palette inspection and subsequent progression playback use the same position preference. Each progression still minimizes movement within its region, including the loop boundary. Changing key or mode preserves the region choice. The choice lasts for the current page session and does not change the randomly selected song reference.

## Alternate voicings

Selected chord includes two Other voicings buttons with diagram starting frets and six-string fret notation. `GuitarVoicing.alternatives` excludes the active shape, deduplicates candidates, prioritizes the current region, and ranks by movement from the active shape. If the region has too few distinct choices, it includes movable shapes elsewhere on the neck. Clicking a choice stops progression playback, selects and sounds that exact voicing, and updates the main diagram and Hear chord action. This audition does not overwrite the planned voicings for progression loops.

The desktop inspector stretches across both neighboring grid rows; the other panels stretch within their rows so their outer edges align. Mobile keeps natural heights and the order palette, inspector, progressions. No fixed height or clipping is used to force a match.
