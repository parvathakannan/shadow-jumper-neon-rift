# Troubleshooting Guide

Common issues and how to resolve them when running or playing **SHADOW JUMPER – NEON RIFT**.

## No Audio Playing

- **Check Browser Autoplay Policy**: By design, `ShadowAudio.markGameStarted()` initializes/resumes `AudioContext` only after you click **Play Game** or launch a sector. Audio will not play on the initial Main Menu load.
- **Check Separate Toggles**: Verify both **Background Music** and **Sound Effects** are set to `ON` in **Settings**, the Main Menu **Sound** button, or the top-right HUD icons (`♪` and `🔊`).

## Progress or Settings Not Saving After Reload

- **Avoid Private/Incognito Windows**: Incognito sessions clear `localStorage` (`shadow_jumper_progress_v1` and `shadow_jumper_audio_v1`) when closed.
- **Use a Local HTTP Server**: Opening `index.html` via `file://` can isolate storage per path in some browsers. Serve the folder using `python -m http.server 8000` and open `http://localhost:8000`.

## Character Keeps Moving After Switching Windows

- Switching browser tabs while holding a key triggers `window.blur` (`resetKeys()` in `js/game.js`). If a key still feels stuck after regaining focus, tap the corresponding arrow/`A`/`D` key once or press `R` to restart the sector.

## Clicking Reset Data Does Nothing on First Click

- **Two-Click Confirmation**: In `js/ui.js`, `#btn-reset-progress` requires a second click within 3 seconds (`Confirm Reset?`) to prevent accidental deletion of unlocked sectors and best scores.

## Cannot Reach Pink Switch or Exit Portal

- Remember that **only the electric-blue Mirrored Shadow** activates Pink Switches, while **only the purple Player** can enter the unlocked Exit Portal.
- On wider scrolling sectors (Levels 03–06), watch the left/right canvas edges for `SHADOW`, `SWITCH`, and `PORTAL` directional radar badges.
