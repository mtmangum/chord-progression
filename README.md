# Chord Atlas

An interactive guitar chord and progression reference, rebuilt with React, TypeScript, and Vite. Explore all 12 keys in major or natural minor, inspect guitar voicings, and hear chords and progressions through the Web Audio API.

Live app: https://mtmangum.github.io/chord-progression/

## Getting started

Use Node.js 22.12 or later (Node 22 is specified in `.nvmrc`) and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, normally http://127.0.0.1:5173/.

## Commands

| Command                | Purpose                                                     |
| ---------------------- | ----------------------------------------------------------- |
| `npm run dev`          | Start the development server with hot reload                |
| `npm run build`        | Check TypeScript and build into `dist/`                     |
| `npm run preview`      | Preview the production build locally                        |
| `npm run typecheck`    | Check TypeScript without building                           |
| `npm test`             | Run the automated tests                                     |
| `npm run test:watch`   | Run tests in watch mode                                     |
| `npm run format`       | Format source, tests, configuration, and docs               |
| `npm run format:check` | Verify formatting without changing files                    |
| `npm run check`        | Run formatting, tests, TypeScript, and the production build |

## Features

- Major and natural minor chords in 12 keys, with correctly spelled accidentals, as triads, diatonic seventh chords (maj7, m7, dominant 7, m7♭5), or diatonic ninth chords.
- A Variation menu for the selected chord: sus2, sus4, augmented, add9, and dim7.
- Auto, Low, Middle, and High position choices for exploring shapes across the fretboard, and root, 1st, 2nd, or (for seventh chords) 3rd inversion for the selected chord.
- Inversions shown as slash chords such as C/E, with the bass note marked on the diagram.
- Standard-tuning guitar diagrams, chord notes, open strings, and muted strings. Progression shapes minimize movement around the fretboard, including the loop boundary.
- Common progressions, including harmonic minor and Andalusian major-V variations, with one randomly selected song from three sourced examples per progression when the panel has enough width. Titles open song-specific YouTube searches; Analysis links provide the theory sources.
- Key buttons sound the key's tonic; chord buttons strum the chord.
- Synthesized strumming and progression playback at 60–140 BPM, two beats per chord, looping until stopped with each row’s Play/Stop toggle.
- Clickable theme swatches for Light, green, Slate blue, Warm amber, Soft violet, and Graphite palettes, with a saved preference.
- Responsive layout, keyboard controls, visible focus, accessible diagram labels, and playback announcements.
- Local audio synthesis with no audio files, font CDN requests, API keys, backend, or account required.

## Architecture

Focused React components render the header, key controls, chord palette, inspector, and progression rows. `App.tsx` composes them. Domain classes model notes, chords, keys, progressions, and guitar voicings. Dedicated services own audio resources and playback scheduling. A React hook coordinates UI state with those services and keeps each selected chord paired with its voicing. Theme configuration is separate from the hook that saves the preference.

See [the project guide](docs/project.md) for the architecture, behavior, extension points, and verification approach. Changes are recorded in [CHANGELOG.md](CHANGELOG.md).

## Deployment

GitHub Actions checks formatting, runs tests, builds, and deploys to GitHub Pages on every push to `main`. The workflow is in `.github/workflows/deploy-pages.yml`.

For another host, run `npm ci` and `npm run build`, then serve `dist/` through any static web host. `npm run preview` is a local verification server. The relative Vite asset base also supports deployment under a repository subpath.

The dev server requires dependencies installed beforehand. Once served, audio and interactions run locally; offline reload is not guaranteed because there is no service worker.

## Repository

https://github.com/mtmangum/chord-progression
