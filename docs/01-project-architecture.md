# Project Architecture

**SHADOW JUMPER – NEON RIFT** is a client-side 2D platformer built with modular vanilla JavaScript, HTML5 Canvas, and CSS3, with no build step or external runtime dependencies.

## Directory Layout

- `index.html` — Application shell, screen containers, HUD, Canvas stage (`1200×675`), and game overlays.
- `css/style.css` — Theme variables, glassmorphism panels, responsive 16:9 stage sizing, and UI animations.
- `js/` — Six IIFE modules attached to `window`, loaded in explicit dependency order.
- `assets/images/` — SVG brand logo (`logo.svg`) and browser favicon (`favicon.svg`).
- `assets/sounds/` — Seven pre-generated `.wav` audio files (`bgm_theme.wav`, `click.wav`, `game_over.wav`, `jump.wav`, `level_complete.wav`, `portal.wav`, `switch.wav`).
- `docs/` — Project documentation.

## Script Load Order & Module Responsibilities

Scripts are loaded at the bottom of `index.html` in the following order:

1. `js/audio.js` (`window.ShadowAudio`) — Manages Web Audio API `AudioContext`, `masterGain`, `musicGain`, and `sfxGain` nodes, procedural synthwave BGM scheduling, sound effects, and `shadow_jumper_audio_v1` persistence.
2. `js/player.js` (`window.PlayerEntity`) — Defines shared `PHYSICS` constants and the `Player` class (movement, jumping, coyote time, jump buffering, AABB platform collisions, and purple runner rendering).
3. `js/shadow.js` (`window.ShadowEntity`) — Defines `MirroredShadow`, reusing `PlayerEntity.PHYSICS` to mirror horizontal input in reverse (`shadowDir = -playerDir`) with electric-blue holographic rendering.
4. `js/levels.js` (`window.ShadowLevels`) — Stores the 6 level definitions (`LEVELS`) and provides `getCount()`, `getAllMeta()`, and `cloneLevel(index)`.
5. `js/ui.js` (`window.ShadowUI`) — Controls screen switching (`menu`, `levels`, `howto`, `settings`, `game`), overlays (`pause`, `gameover`, `complete`, `victory`), HUD updates, `shadow_jumper_progress_v1` `localStorage` persistence, and the `#menuBgCanvas` ambient particle animation.
6. `js/game.js` (`window.ShadowGame`) — Initializes input listeners on `DOMContentLoaded`, runs the fixed-timestep (`FIXED_DT = 1 / 60`) `requestAnimationFrame` loop, updates moving platforms, evaluates hazard/switch/portal collisions, manages horizontal camera tracking, and renders the game world to `#gameCanvas`.

## Runtime Loop & Coordinate Space

- **Virtual Canvas Resolution**: `1200 × 675` (`VIEW_WIDTH × VIEW_HEIGHT`).
- **Physics Step**: Fixed `1 / 60` second accumulator with frame delta capped at `0.05` seconds.
- **State Machine**: `state` transitions across `'menu'`, `'playing'`, `'paused'`, `'gameover'`, `'complete'`, and `'victory'`.
