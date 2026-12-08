# Changelog

All notable changes to this project are documented here.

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
