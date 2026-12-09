# Changelog

All notable changes to this project are documented here.

## [1.0.29] - 2026-12-09

### Fixed

- Key buttons now sound the key's tonic (a single note in the C3–B3 octave), as on the Arpeggio Atlas site. They were silent. The Major / Natural minor switch stays silent.

## [1.0.28] - 2026-12-09

### Fixed

- Styled the Variation menu with the theme's panel, border, and text colors instead of the browser's default grey control.

## [1.0.27] - 2026-12-09

### Changed

- Removed the Hear chord button. Tapping the chord diagram now plays the chord, and changing Position plays the new shape like the other selected-chord controls already did.

## [1.0.26] - 2026-12-09

### Added

- Added a 9ths option to the chord palette: the key's diatonic ninth chords (maj9, m9, 9), stacked in thirds, so the iii and vii chords carry a flat ninth (Em7♭9, Bm7♭5♭9). The common progressions follow it, with a dominant 9 for the harmonic minor V.
- Added a Variation menu to the selected chord: sus2, sus4, augmented, and add9 on triads, and dim7 on diminished and half-diminished chords. It appears only for chords that have variations and resets when you pick another chord.
- The diagram and legend now label each tone by its role (R, 2, 3, 4, 5, 7, 9, ♭9), color ninths purple, and list only the tones the shown voicing sounds.

### Changed

- Chord quality labels are written out directly instead of being force-capitalized.
- The theory module gained ninth and colored-triad qualities, so it now goes beyond the version shared with Arpeggio Atlas.

## [1.0.25] - 2026-12-09

### Added

- Added a Triads / 7ths switch to the chord palette. In 7ths mode the key's seven diatonic chords become maj7, m7, dominant 7, and half-diminished (m7♭5) chords, and the common progressions use them too. Song examples still follow the underlying pattern.
- Added seventh-chord voicings, a green 7th tone in the diagram and legend, and a 3rd inversion (seventh in the bass) for four-note chords.

### Changed

- The theory module now shares its seventh-chord model with the Arpeggio Atlas site.

## [1.0.24] - 2026-12-09

### Removed

- Removed the Other voicings list from the selected chord. Position and Inversion now choose the shape, so the diagram always matches the controls.

## [1.0.23] - 2026-12-09

### Added

- Added an Inversion choice (root position, 1st, 2nd) to the selected chord. Inverted voicings put the third or fifth in the bass, show a slash chord name such as C/E, follow the Position choice, and keep their inversion when you pick another chord or key.

### Changed

- Matched the chord panel height to the Arpeggio Atlas site.
- Reworked the selected chord panel: a "Selected chord" heading that matches the other panels, segmented Position and Inversion controls under the diagram, a dashed ring marking the bass note, a combined legend, and no separate Frets or Standard tuning rows.

## [1.0.22] - 2026-12-08

### Added

- Added a footer with a link to the source repository.

### Changed

- Removed the visible Theme label next to the theme swatches; the group keeps its accessible name.
- Showed the Major / Natural minor toggle inline with the key buttons from 1001px wide, so tablets in landscape get a shorter layout.

## [1.0.21] - 2026-12-08

### Added

- Added the i – VII – VI – V Andalusian cadence to the natural minor progressions, with a major V and three sourced song examples.

## [1.0.20] - 2026-12-08

### Changed

- Moved Tempo to the top-right of the Common progressions card, beside its title.
- Simplified the key toolbar to key and mode selection; the progression header wraps on narrow screens.

## [1.0.19] - 2026-12-08

### Added

- Two clickable alternate guitar voicings beneath the selected chord diagram, with fret positions and six-string fret notation.
- Alternative selection prefers the current fretboard region and nearby shapes, with other-region fallbacks when necessary.
- Tests for distinct, valid alternatives in every key and position.

### Changed

- Stretched the desktop Selected chord card to align with the combined height of the chord palette and progression panels.
- Kept natural card sizing and the existing panel order on mobile.
- Compacted the main diagram and enlarged its string/fret labels to retain readability.

## [1.0.18] - 2026-12-08

### Changed

- Styled the Chord Atlas wordmark in title case with Fraunces semibold, while preserving the sans-serif subtitle and controls.
- Adjusted wordmark sizing and spacing for desktop and mobile.

### Added

- Bundled Latin font assets through Fontsource, with the SIL Open Font License included in the deployed site.

## [1.0.17] - 2026-12-08

### Changed

- Split the application into focused header, key controls, chord palette, selected chord, and progression components.
- Consolidated selected chord and voicing into one state value; moved derived progression data and Play/Stop coordination into the explorer hook.
- Separated theme configuration from persistence and appearance effects, and extracted the shared audio interface from the browser engine.
- Replaced positional progression-definition tuples with named fields.
- Broke voicing generation and path search into smaller methods and removed repeated shape-identity scans.
- Applied consistent formatting across source, tests, configuration, and docs; removed redundant header styles.

### Added

- Prettier configuration and format, format:check, and check scripts, with formatting checked in CI.
- Component regression tests for reading order, playback controls, listening links, and selected voicing rendering.

## [1.0.16] - 2026-12-08

### Changed

- Song titles now open a YouTube search specific to the song and artist.
- Moved the shared music-theory references to explicitly labeled Analysis links beside the notes.

## [1.0.15] - 2026-12-08

### Changed

- Centered the logo beside the complete title/subtitle block, with matching text alignment, balanced sizing, and consistent spacing.
- Made the complete brand a single home link for simpler keyboard navigation.

## [1.0.14] - 2026-12-08

### Changed

- Positioned Guitar chord reference beneath the Chord Atlas name as a visible subtitle, separate from the theme tiles on all screen sizes.

## [1.0.13] - 2026-12-08

### Changed

- Replaced the theme dropdown with clickable palette tiles showing surface and accent colors.
- Added selected checkmarks, accessible theme names, keyboard focus labels, and larger touch targets.
- Removed System; existing explicit choices remain saved and Slate blue is the fallback for new or legacy System preferences.

## [1.0.12] - 2026-12-08

### Added

- Auto, Low, Middle, and High fretboard-position selector in the Selected chord panel.
- Region-aware shapes for individual chords and entire progression loops, including compact three-string triads and movable D shapes.
- Tests for distinct positions, chord-tone correctness, and region/diagram bounds across every key.

### Changed

- Changing fretboard position stops playback and updates the current shape; subsequent playback uses nearby shapes in that region.

## [1.0.11] - 2026-12-08

### Added

- Progression-aware guitar voicings using open shapes and movable shapes rooted on different strings.
- Whole-loop shape selection that reduces fretboard travel, including the transition back to the first chord.
- Validation of all candidate and selected voicings across every key, plus a regression check for large vi–IV–I–V position jumps.

### Changed

- Progression chord buttons, playback, fret numbers, diagrams, and Hear chord now share the selected progression voicing.
- Individual key-palette chords retain their familiar default shapes.

## [1.0.10] - 2026-12-08

### Added

- Three sourced song examples per progression, with one chosen randomly on page load or key/mode changes.
- Stable song selection during playback, chord inspection, tempo changes, and theme changes.

### Changed

- Clarified the ii–V–I style label as Jazz / pop.
- Replaced the related minor-blues reference with examples of the natural-minor chord pattern.

## [1.0.9] - 2026-12-08

### Changed

- Each progression now has a Play/Stop toggle that reflects whether that row is playing.
- Removed the separate Stop button and reserved a consistent width for both toggle labels.

## [1.0.8] - 2026-12-08

### Changed

- Grouped progression chord buttons directly beside Play and aligned the group to the right edge of each row.

## [1.0.7] - 2026-12-08

### Changed

- Reordered wide-screen progression rows to show progression/genre, song example, chord buttons, then Play.

## [1.0.6] - 2026-12-08

### Added

- Sourced popular song references beside each common progression when its panel has enough room.
- Notes identifying song sections, seventh chords, bass inversions, and related chord sets.
- GitHub Pages deployment workflow with automated tests and production builds on pushes to main.

## [1.0.5] - 2026-12-08

### Changed

- Moved Selected chord above Common progressions on small screens, directly after the key's chord palette.
- Matched document and keyboard navigation order to the mobile layout while preserving the desktop sidebar.

## [1.0.4] - 2026-12-08

### Changed

- Progression playback now loops continuously until stopped or interrupted by another music control.
- Updated the playback hint and added tests for looping, stopping after a repeat, and replacing a running loop.

## [1.0.3] - 2026-12-08

### Added

- Slate blue, Warm amber, Soft violet, and Graphite dark palettes in the header theme selector.
- Persistent selection for every palette, including matching surfaces, chord diagrams, and playback controls.

### Changed

- Labeled the original dark palette Dark (green) to distinguish it from the new choices.

## [1.0.2] - 2026-12-08

### Added

- Compact header theme setting with System, Light, and Dark choices.
- Saved theme preference, live system theme updates, and dark colors for controls, chord diagrams, and playback states.
- Session-only theme selection when browser storage is unavailable.

## [1.0.1] - 2026-12-08

### Changed

- Replaced the large introductory hero and footer with a compact application header.
- Reduced panel spacing and progression row heights to keep the working interface above the fold on typical desktop screens.
- Arranged key, mode, and tempo controls in a single toolbar on wide screens.
- Kept the chord inspector beside the chord palette and progressions on desktop; compacted the inspector into two columns on mobile.
- Preserved natural scrolling on small screens and at larger text sizes rather than clipping controls.

## [1.0.0] - 2026-12-08

### Added

- React and TypeScript application powered by Vite.
- Object-oriented music theory, guitar voicing, audio, and playback layers.
- Responsive Chord Atlas interface with accessible controls and chord diagrams.
- Automated tests for all major/minor keys, chord-tone voicings, note spelling, harmonic minor, and playback cancellation.
- README, project documentation, Git ignore rules, and npm scripts.

### Changed

- Replaced the single-file HTML implementation with components, typed domain objects, services, and a state hook.
- Audio resources are disconnected after playback and pending playback is cancelled on key, mode, or tempo changes and component unmount.
- Audio failures are reported through an accessible alert.

### Fixed

- Corrected diminished guitar voicings so every sounded note belongs to the displayed triad.
- Prevented cancelled audio resume operations from starting stale playback.

### Removed

- Original standalone `guitar-chord-reference.html` after migration.
