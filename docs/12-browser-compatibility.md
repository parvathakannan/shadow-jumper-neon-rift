# Browser Compatibility — SHADOW JUMPER – NEON RIFT

This document outlines the browser requirements, supported web technologies, input and viewport behavior, and testing status for **SHADOW JUMPER – NEON RIFT**.

---

## 1. Browser Requirements

The game is built for modern **desktop and laptop browsers** using standard HTML5, CSS3, ES6+ JavaScript, and native Browser APIs.

| Browser | Minimum Recommended Version | Status |
| :--- | :--- | :--- |
| **Microsoft Edge** (Chromium) | 99+ | **Verified** (Headless Edge E2E test passed) |
| **Google Chrome** | 99+ | **Recommended for testing** |
| **Mozilla Firefox** | 112+ | **Recommended for testing** |
| **Apple Safari** | 15.4+ | **Recommended for testing** |

*(Minimum versions are driven by `CanvasRenderingContext2D.roundRect()`, CSS `aspect-ratio`, and `backdrop-filter` support.)*

---

## 2. Supported Web Technologies & APIs

| Technology / API | Where Used | Purpose |
| :--- | :--- | :--- |
| **HTML5 Canvas 2D (`roundRect`, gradients, `shadowBlur`, `setLineDash`)** | `js/game.js`, `js/player.js`, `js/shadow.js`, `js/ui.js` | Gameplay rendering (`1200×675`) and `#menuBgCanvas` ambient particles |
| **Web Audio API (`AudioContext` / `webkitAudioContext`)** | `js/audio.js` | Procedural synthwave BGM and SFX; lazily initialized after user gesture |
| **Web Storage API (`window.localStorage`)** | `js/ui.js`, `js/audio.js` | Persists `shadow_jumper_progress_v1` and `shadow_jumper_audio_v1` with `try/catch` fallbacks |
| **CSS3 (`aspect-ratio`, `backdrop-filter`, CSS Grid, Flexbox, `:root` vars)** | `css/style.css` | 16:9 canvas stage scaling, glassmorphism overlays, and responsive menus |
| **ES6+ JavaScript & `requestAnimationFrame`** | `js/*.js` | IIFE modules, ES6 classes (`Player`, `MirroredShadow`), and 60Hz fixed-timestep loop |

---

## 3. Keyboard Input Considerations

- **Key Detection (`KeyboardEvent.code`)**: `js/game.js` listens for `ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`, `Space`, `KeyA`, `KeyD`, `KeyW`, `KeyR`, and `Escape`.
- **Scroll Prevention**: `onKeyDown` is registered with `{ passive: false }` and calls `e.preventDefault()` on arrow keys and `Space` whenever `state !== 'menu'` so the browser does not scroll.
- **Focus & Blur Safety**:
  - `startLevel()` and `resumeGame()` call `document.activeElement.blur()` so pressing `Space` to jump does not re-trigger focused HUD buttons.
  - `window.addEventListener('blur', resetKeys)` clears held keys if the user switches tabs or windows.

---

## 4. Mobile & Touch-Control Considerations

- **Desktop/Laptop Target**: The game is designed for physical keyboard input (`A`/`D` or `←`/`→` + `W`/`Space`/`↑`).
- **No On-Screen Touch Controls**: Touch/virtual D-pad or swipe controls are not implemented in `index.html` or `js/game.js`.
- **Viewport**: While `css/style.css` includes responsive breakpoints (`@media (max-width: 980px)` and `@media (max-width: 680px)`), mobile browsers without a hardware keyboard cannot play levels.

---

## 5. Screen Responsiveness

- **Scroll Lock**: `html, body` sets `overflow: hidden` and `user-select: none` to keep the entire UI within `100vw × 100vh`.
- **16:9 Canvas Stage**: `.canvas-stage` uses `width: min(1200px, 100%, calc((100vh - 96px) * (16 / 9)))` with `aspect-ratio: 16 / 9`, scaling `#gameCanvas` proportionally across common laptop resolutions (`1280×720`, `1366×768`, `1440×900`, `1920×1080`).
- **Responsive HUD & Menus**: At `<= 980px`, `.hud-hint` and `.hud-progress-track` hide to prevent HUD crowding, and `.levels-grid` shifts from 3 columns to 2 columns (1 column at `<= 680px`).

---

## 6. Verified Compatibility vs. Recommended Testing

### Verified Compatibility
- **Headless Microsoft Edge (Chromium)**:
  - Main Menu rendered with zero vertical overflow (`scrollHeight === clientHeight`).
  - Navigation across **How to Play**, **Settings** (Music/SFX toggles), and **Level Selection** (6 sector cards) worked with zero console/runtime errors.
  - Real `ArrowRight`, `Space`, `Escape`, and `KeyR` keyboard events functioned as expected.
  - `localStorage` persistence (`shadow_jumper_progress_v1`) survived page reload.
  - Level 6 completion → `#overlay-victory` → **Play Again** (Level 1) functioned with zero console errors.

### Recommended Manual Testing
- **Google Chrome, Mozilla Firefox, and Apple Safari** on desktop/laptop (including macOS Safari `webkitAudioContext` / `AudioContext` resume behavior).
- **Physical Speaker Audio**: Verify Web Audio BGM and SFX playback after clicking **Play Game** in an interactive browser window.
- **Window Resizing**: Test resizing the browser window between `1280×720` and `1920×1080` during gameplay and overlays.
- **Private/Incognito Mode & `file://`**: Confirm graceful `localStorage` fallback when storage is restricted.
