# Portal System

Each sector contains one **Exit Portal** (`level.portal`, `width: 48`, `height: 74`) that serves as the Player's extraction point once all sector switches are activated.

## Portal States

1. **Locked (`isOpen: false`)**
   - Displayed in the HUD as `PORTAL LOCKED` with an amber status dot.
   - Rendered in `drawPortal()` (`js/game.js`) as a dashed amber ellipse (`rgba(251, 191, 36, 0.55)`) labeled `LOCKED`.
   - Touching a locked portal has no effect on level completion.

2. **Unlocked / Open (`isOpen: true`)**
   - Unlocks automatically in `stepPhysics()` when `activatedCount === level.switches.length`.
   - Plays `ShadowAudio.playPortalOpen()`, triggers subtle screen shake (`triggerShake(6, 0.25)`), and spawns 26 emerald-cyan particles (`#10f5a8`).
   - Updates the HUD pill to `PORTAL OPEN!` (`.is-active` emerald styling) and advances the objective progress bar to `100%`.
   - Rendered as a glowing radial cyan-emerald vortex with rotating inner energy rings and an `EXIT OPEN` label.
   - When outside the camera view in wider sectors, `drawOffscreenIndicators()` shows an emerald `◀ PORTAL` or `PORTAL ▶` edge marker.

## Level Completion & Victory Trigger

When `level.portal.isOpen` is `true` and `player.intersects(level.portal)` returns `true`, `completeLevel()` executes:

- Computes score (`1000 + switches.length * 250 + timeRemainingBonus`) and calls `ShadowUI.recordLevelWin()`.
- Plays `ShadowAudio.playLevelComplete()`.
- **Sectors 01–05**: Sets `state = 'complete'` and opens `#overlay-complete` with **Next Level →**, **Replay Level**, and **Main Menu**.
- **Sector 06 (Final Level)**: Sets `state = 'victory'`, renders the final frame, stops the `requestAnimationFrame` loop (`stopGameLoop()`), stops background music (`ShadowAudio.stopMusic()`), and opens `#overlay-victory` displaying `"CONGRATULATIONS! YOU COMPLETED SHADOW JUMPER – NEON RIFT!"`, completion time, final score, campaign total best, and the **Play Again** button (restarting from Level 1).
