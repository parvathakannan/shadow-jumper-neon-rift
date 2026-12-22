# Asset Organization

All static media and source assets live in organized root folders with zero external CDN dependencies.

## Image Assets (`assets/images/`)

- `assets/images/logo.svg` — `120×120` vector emblem displayed on the Main Menu (`#screen-menu`), depicting the purple Player and electric-blue Mirrored Shadow separated by a neon rift divider.
- `assets/images/favicon.svg` — `64×64` vector icon referenced by `<link rel="icon" type="image/svg+xml" href="assets/images/favicon.svg" />` in `index.html`.

## Sound Assets (`assets/sounds/`)

The `assets/sounds/` directory stores pre-generated 22,050 Hz 16-bit mono WAV files corresponding to every game audio cue:

- `bgm_theme.wav` — Ambient synth chord loop.
- `click.wav` — Menu/UI button click sound.
- `jump.wav` — Player/Shadow jump sound.
- `switch.wav` — Pink Switch activation chime.
- `portal.wav` — Exit Portal unlock swell.
- `level_complete.wav` — Sector completion arpeggio.
- `game_over.wav` — Hazard/timeout failure tone.

### Runtime Audio Playback (`js/audio.js`)

At runtime, `window.ShadowAudio` synthesizes music and sound effects directly via the **Web Audio API** (`OscillatorNode` and `GainNode`). This guarantees instant, zero-latency playback both over `http://localhost` / GitHub Pages and when opening `index.html` locally via `file://` without `fetch()` CORS restrictions.

## Stylesheets & Scripts

- `css/style.css` — Single unified stylesheet for all menus, HUD, overlays, and responsive breakpoints.
- `js/` — Six modular scripts (`audio.js`, `player.js`, `shadow.js`, `levels.js`, `ui.js`, `game.js`).
- `.gitattributes` — Repository line-ending normalization rules.
