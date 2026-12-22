# Technology Stack — SHADOW JUMPER – NEON RIFT

**SHADOW JUMPER – NEON RIFT** is a zero-dependency, client-side 2D platformer built exclusively on standard web platform technologies: **HTML5**, **CSS3**, **Vanilla ES6+ JavaScript**, and native **Browser APIs**. No external frameworks, npm packages, bundlers, or backend services are used at runtime.

---

## 1. Stack Summary

| Layer | Technology / API | Primary Files | Core Role |
| :--- | :--- | :--- | :--- |
| Document & Accessibility | HTML5 (`<section>`, `<header>`, `<canvas>`, ARIA) | `index.html` | Application shell, screen containers, HUD, overlays, and script orchestration |
| Visual Styling & Layout | CSS3 (Variables, Grid, Flexbox, `backdrop-filter`, Keyframes) | `css/style.css` | Deep navy/purple neon theme, glassmorphism UI, responsive 16:9 stage, scroll lock |
| Game Logic & Entities | Vanilla JavaScript (ES6+ IIFE modules & classes) | `js/*.js` | Fixed-timestep 60Hz physics, mirrored shadow mechanic, 6 levels, state & UI control |
| 2D Graphics Rendering | HTML5 Canvas 2D API (`CanvasRenderingContext2D`) | `js/game.js`, `js/player.js`, `js/shadow.js`, `js/ui.js` | Real-time gameplay rendering (`1200×675`) and ambient menu particle backdrop |
| Sound & Music Engine | Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`) | `js/audio.js` | Procedural synthwave BGM and zero-latency synthesized SFX with independent toggles |
| Client Persistence | Web Storage API (`window.localStorage`) | `js/ui.js`, `js/audio.js` | Saving unlocked levels, best scores, best clear times, screen shake, and audio settings |
| Vector & Audio Media | SVG & 16-bit PCM WAV | `assets/images/*.svg`, `assets/sounds/*.wav` | Menu logo, favicon, and pre-generated sound effect asset library |

---

## 2. HTML5 — Application Shell & Canvas Structure

Defined in `index.html`, HTML5 provides the multi-screen single-page container without page reloads:

- **Screen Sections (`<section class="screen">`)**: Semantic sections for `#screen-menu`, `#screen-levels`, `#screen-howto`, `#screen-settings`, and `#screen-game`.
- **In-Game HUD (`<header class="hud-bar">`)**: Hosts the level badge (`#hud-level-badge`), level title and hint, switch/portal status pills, objective progress bar (`#hud-progress-fill`), score/timer metrics, and quick action buttons (`Music`, `SFX`, `Restart`, `Pause`).
- **Accessible Dialog Overlays**: `#overlay-pause`, `#overlay-gameover`, `#overlay-complete`, and `#overlay-victory` use `role="dialog"` and `aria-modal="true"` with `aria-labelledby` bindings.
- **Dual `<canvas>` Elements**:
  - `#menuBgCanvas` inside `.bg-layer` (`aria-hidden="true"`) renders ambient floating particles behind all menu screens.
  - `#gameCanvas` (`width="1200" height="675"`) inside `.canvas-stage` serves as the fixed-aspect-ratio gameplay viewport.
- **SVG Integration**: References `assets/images/favicon.svg` as the page icon and `assets/images/logo.svg` in the Main Menu branding header.

---

## 3. CSS3 — Neon Rift Theme, Layout & Responsiveness

`css/style.css` drives the visual identity and responsive laptop/desktop presentation:

- **Design Tokens (`:root` Custom Properties)**: Centralizes the color palette (`--bg-navy: #060818`, `--bg-purple: #13092b`, `--neon-purple: #a855f7`, `--neon-magenta: #c026d3`, `--electric-blue: #00f0ff`, `--hot-pink: #ff2a85`, `--emerald-cyan: #10f5a8`), system font stacks (`--font-sans`, `--font-mono`), border radii, and `--transition` cubic-bezier timing.
- **Glassmorphism & Lighting**: `.glass-panel` combines diagonal semi-transparent linear gradients, subtle inset highlights, purple/cyan box-shadow glows, and `backdrop-filter: blur(14px)`.
- **Layout Systems**:
  - **Flexbox** centers screens inside `.app-shell` (`100vw × 100vh`) and aligns the HUD bar and overlay card actions.
  - **CSS Grid** arranges the 2-column menu button grid (`.menu-grid-btns`), 3-column menu footer (`.menu-footer`), 3-column Level Selection grid (`.levels-grid`), and 2-column How to Play cards (`.howto-grid`), with responsive breakpoints at `980px` and `680px`.
- **Responsive Stage Scaling & Scroll Lock**:
  - `html, body` enforce `overflow: hidden` and `user-select: none` to prevent accidental page scrolling or text selection during keyboard play.
  - `.canvas-stage` uses `width: min(1200px, 100%, calc((100vh - 96px) * (16 / 9)))` paired with `aspect-ratio: 16 / 9` so the entire HUD and canvas fit cleanly inside standard laptop viewports.
- **CSS Keyframe Animations**:
  - `gridDrift` animates the perspective background grid (`.bg-grid`).
  - `orbFloat` animates blurred radial background orbs (`.bg-orb--purple`, `.bg-orb--blue`).
  - `screenFadeIn` provides smooth transitions between screens and overlays.
  - `pulseWarn` highlights `#hud-timer-box.is-warning` when timed levels have `<= 10s` remaining.

---

## 4. JavaScript (ES6+) — Modular Architecture & Game Engine

The JavaScript layer uses six self-contained IIFE (`(function () { ... })()`) modules loaded in strict dependency order at the bottom of `index.html`, avoiding global namespace pollution beyond six explicit `window` interfaces:

1. **`window.ShadowAudio` (`js/audio.js`)**: Encapsulates procedural audio synthesis, scheduled arpeggiator timing (`setInterval`), and audio settings persistence.
2. **`window.PlayerEntity` (`js/player.js`)**: Exports `PHYSICS` constants (`WIDTH: 32`, `HEIGHT: 46`, `MOVE_SPEED: 310`, `GRAVITY: 1450`, `JUMP_VELOCITY: -590`, `MAX_FALL_SPEED: 920`, `COYOTE_TIME: 0.11`, `JUMP_BUFFER: 0.11`) and the ES6 `Player` class.
3. **`window.ShadowEntity` (`js/shadow.js`)**: Consumes `PlayerEntity.PHYSICS` to implement the `MirroredShadow` ES6 class, reversing horizontal input (`shadowDir = -playerDir`), mirroring jumps during coyote time, and handling independent platform collisions and moving-platform riding.
4. **`window.ShadowLevels` (`js/levels.js`)**: Holds the 6 handcrafted level definitions (`LEVELS`) and provides `getCount()`, `getAllMeta()`, and `cloneLevel(index)` so every run/restart gets a fresh mutable copy of platforms, switches, and portal state.
5. **`window.ShadowUI` (`js/ui.js`)**: Binds all DOM buttons/toggles, dynamically generates Level Selection cards, updates HUD metrics and progress bars, manages overlays, animates `#menuBgCanvas`, and handles campaign persistence.
6. **`window.ShadowGame` (`js/game.js`)**: Coordinates the state machine (`'menu' | 'playing' | 'paused' | 'gameover' | 'complete' | 'victory'`), fixed-timestep simulation loop (`FIXED_DT = 1 / 60`), deterministic cosine-driven moving platforms (`updateMovingPlatforms`), collision checks, camera tracking, particles, and canvas rendering.

---

## 5. Browser & Web Platform APIs

### HTML5 Canvas 2D API
Used in `js/game.js`, `js/player.js`, `js/shadow.js`, and `js/ui.js`:
- Renders parallax starfields, perspective grid lines, mirror tether lines, solid and moving platforms with track guides, jagged plasma spikes, pulsing Pink Switches with conduit lines, swirling portals, and physics particle bursts.
- Uses `ctx.roundRect()`, `ctx.createLinearGradient()`, `ctx.createRadialGradient()`, `ctx.shadowBlur` / `ctx.shadowColor`, `ctx.setLineDash()`, and `ctx.translate()` / `ctx.scale()` for character squash-and-stretch animations and screen shake.

### Web Audio API
Used in `js/audio.js`:
- Lazily constructs `window.AudioContext || window.webkitAudioContext` and calls `ctx.resume()` only after explicit user interaction (`markGameStarted()` or UI button clicks), complying with browser autoplay policies.
- Routes audio through a `masterGain` (`0.85`) split into independent `musicGain` (`0.24`) and `sfxGain` (`0.5`) nodes.
- Synthesizes a 4-bar synthwave arpeggio + bass loop (`BGM_PATTERNS`, `BASS_ROOTS`) and distinct SFX envelopes (`playClick`, `playJump`, `playSwitch`, `playPortalOpen`, `playLevelComplete`, `playGameOver`) using `OscillatorNode` and `GainNode` ramps.

### Web Storage API (`localStorage`)
Used in `js/ui.js` and `js/audio.js` with `try/catch` guards:
- `shadow_jumper_progress_v1`: Stores `{ unlockedLevel, bestScores, bestTimes, screenShake }`.
- `shadow_jumper_audio_v1`: Stores `{ musicEnabled, sfxEnabled }`.

### DOM, Timing & Input Event APIs
- `requestAnimationFrame` drives both the main `loop(now)` (with `performance.now()` delta clamping at `0.05s` and `cancelAnimationFrame` on stop) and the menu background particle animation.
- `window.addEventListener('keydown' / 'keyup')` checks `KeyboardEvent.code` (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`, `Space`, `KeyA`, `KeyD`, `KeyW`, `KeyR`, `Escape`) and calls `e.preventDefault()` during non-menu states (`{ passive: false }`) to block page scrolling.
- `window.addEventListener('blur')` resets held keys to prevent stuck movement if focus leaves the tab, and `document.activeElement.blur()` clears button focus when entering gameplay.

---

## 6. How the Technologies Work Together

1. **Startup**: `index.html` loads `css/style.css` and the six `js/` modules in order. On `DOMContentLoaded`, `ShadowGame` generates backdrop stars, binds keyboard/window listeners, and calls `ShadowUI.init()`, which restores saved progress from `localStorage`, syncs `ShadowAudio` toggle states, and starts `#menuBgCanvas`.
2. **Launching a Sector**: Clicking **Play Game** or a sector card calls `ShadowGame.startLevel(index)`, which clones the level via `ShadowLevels.cloneLevel()`, instantiates `Player` and `MirroredShadow`, unlocks Web Audio via `ShadowAudio.markGameStarted()`, hides overlays, reveals `#screen-game`, and starts the `requestAnimationFrame` loop.
3. **Frame Execution**: Each frame advances `stepPhysics(1 / 60)`—updating moving platforms, advancing `Player` and `MirroredShadow` with opposite horizontal inputs, checking void/spike/timer hazards, detecting Shadow-to-Switch activation, unlocking `level.portal` when all switches activate, and detecting Player-to-Portal completion—then updates the DOM HUD (`ShadowUI.updateHUD`) and draws the camera-scrolled world onto `#gameCanvas`.
4. **Completion & Persistence**: Clearing Sectors 01–05 records the win in `localStorage` and presents `#overlay-complete`; clearing Sector 06 stops the loop (`stopGameLoop()`), stops BGM (`ShadowAudio.stopMusic()`), records the win, and presents `#overlay-victory` with completion time, score, and **Play Again**.

---

## 7. Contribution to the Game Experience

- **Responsive Feel**: Fixed `1/60s` physics stepping paired with coyote time, jump buffering, and squash/stretch keeps controls deterministic across 60Hz, 120Hz, and 144Hz displays.
- **Zero-Latency Portability**: Procedural Web Audio + inline/local SVG assets eliminate external network calls and allow the project to deploy directly to static hosts like GitHub Pages with no build pipeline.
- **Cohesive Visual Feedback**: CSS3 glassmorphism UI, Canvas neon glow effects, directional off-screen radar indicators, and synchronized audio cues keep the mirrored-shadow puzzle state immediately readable at all times.
