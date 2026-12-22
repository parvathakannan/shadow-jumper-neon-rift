# Troubleshooting Guide — SHADOW JUMPER – NEON RIFT

Practical solutions for common issues when opening, running, or playing **SHADOW JUMPER – NEON RIFT**, based on the actual project implementation.

---

## 1. Game Not Loading

- **Symptom**: Blank screen, unstyled HTML, or JavaScript errors in DevTools Console.
- **Checks & Fixes**:
  1. **Serve via Local HTTP Server**: Run `python -m http.server 8000` in the project root and open `http://localhost:8000` rather than relying on restricted `file://` contexts.
  2. **Verify Script Load Order**: Ensure `index.html` loads scripts in exact dependency order (`js/audio.js` → `js/player.js` → `js/shadow.js` → `js/levels.js` → `js/ui.js` → `js/game.js`).
  3. **Use a Supported Browser**: Ensure your browser supports ES6+ classes, `CanvasRenderingContext2D.roundRect()`, and `localStorage` (Chrome 99+, Edge 99+, Firefox 112+, Safari 15.4+).

---

## 2. Missing Assets

- **Symptom**: Broken logo image on the Main Menu, missing browser tab icon, or `404` errors in DevTools Network tab.
- **Checks & Fixes**:
  1. **Preserve Folder Structure**: Confirm `index.html` sits at the root alongside `css/style.css`, `js/*.js`, `assets/images/logo.svg`, `assets/images/favicon.svg`, and `assets/sounds/*.wav`.
  2. **GitHub Pages Root Setting**: If deployed on GitHub Pages, confirm **Settings → Pages** is set to deploy from `main` branch **`/ (root)`** so relative paths (`assets/images/logo.svg`, `css/style.css`) resolve correctly.

---

## 3. Keyboard Controls Not Responding

- **Symptom**: `A`/`D`, Arrow keys, `Space`, `W`, `R`, or `ESC` do not move the character or control the game.
- **Checks & Fixes**:
  1. **Click Inside the Game Window**: Ensure the browser tab/window has focus. If you switched windows while holding a key, `window.blur` calls `resetKeys()`—tap the movement key again or press `R`.
  2. **Check Game State**: Movement and jump keys only respond when `state === 'playing'` (not on the Main Menu, Pause, Game Over, Level Completed, or Victory overlays).
  3. **Check `ESC` / `R` Contexts**: `ESC` works in `playing` or `paused`; `R` works in `playing`, `paused`, or `gameover`.

---

## 4. Touch Controls Not Responding

- **Symptom**: Tapping or swiping on a phone, tablet, or touchscreen laptop does not move or jump.
- **Cause & Fix**:
  - **Expected Behavior**: **SHADOW JUMPER – NEON RIFT** targets desktop/laptop keyboard play and does **not** include on-screen virtual touch buttons or swipe handlers. Connect a physical keyboard to play.

---

## 5. Audio Playback Issues

- **Symptom**: No background music or sound effects are heard.
- **Checks & Fixes**:
  1. **Start Gameplay First**: By design, `ShadowAudio.markGameStarted()` initializes/resumes `AudioContext` only after you click **Play Game** or launch a sector. No audio plays on the initial Main Menu load.
  2. **Check Independent Toggles**: Music and SFX have separate controls (`musicEnabled` and `sfxEnabled` in `js/audio.js`). Check **Settings**, the Main Menu **Sound: ON/OFF** button, or the top-right HUD icons (`♪` and `🔊`).
  3. **Browser Tab Mute / System Volume**: Confirm the browser tab is not muted and system audio output is active.

---

## 6. Display and Screen-Size Issues

- **Symptom**: Canvas appears clipped, HUD items are hidden, or layout looks cramped.
- **Checks & Fixes**:
  1. **Zoom Level**: Reset browser zoom to `100%` (`Ctrl + 0` / `Cmd + 0`). `.canvas-stage` scales `#gameCanvas` (`1200×675`) using `aspect-ratio: 16 / 9` within `100vh - 96px`.
  2. **Small Viewport (`<= 980px`)**: On narrower windows, `.hud-hint` and `.hud-progress-track` intentionally hide to keep the HUD readable. Maximize the browser window for the full HUD.

---

## 7. Gameplay Interaction Problems

- **Pink Switch Does Not Activate**:
  - Only the **electric-blue Mirrored Shadow** (`shadow.intersects(sw)`) can activate Pink Switches; the purple Player cannot.
- **Exit Portal Stays Locked**:
  - On Sectors 05 (*Rift Paradox*) and 06 (*Core Singularity*), **both** Pink Switches must be activated (`SWITCH: 2 / 2`) before `level.portal.isOpen` becomes `true`.
- **Lost Track of Shadow on Wide Levels**:
  - On scrolling sectors (Sectors 03–06), look at the left/right edges of `#gameCanvas` for the `◀ SHADOW` / `SHADOW ▶` and `SWITCH` / `PORTAL` directional radar badges.
- **Progress Not Saving / Reset Data**:
  - Avoid Private/Incognito windows (which clear `localStorage` on close) and serve over `http://localhost` rather than `file://`.
  - To clear saved progress intentionally, click **Reset Data** (`#btn-reset-progress`) in **Settings** twice within 3 seconds (`Confirm Reset?`).
