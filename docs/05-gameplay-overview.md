# Gameplay Overview

## Core Objective

In each of the 6 sectors of **SHADOW JUMPER – NEON RIFT**, you control the neon-purple **Player** while simultaneously guiding an electric-blue **Mirrored Shadow**:

1. Move horizontally and jump to navigate platforms and avoid hazards.
2. Guide your **Mirrored Shadow** onto every **Pink Rift Switch** in the sector.
3. Once all switches in the sector are activated, the **Exit Portal** unlocks.
4. Guide the **Player** into the open Exit Portal to clear the sector and unlock the next one.

## Hazards & Failure Conditions

A sector ends in **Game Over** (`triggerGameOver`) if any of the following occur:

- **Abyss Fall**: Either the Player or the Mirrored Shadow falls below `level.worldHeight + 45`.
- **Plasma Spikes**: Either entity collides with any spike hazard (`checkSpikeHazard`, using an inset hitbox for fair edge tolerance).
- **Rift Collapse Timer**: On timed sectors (Level 4 and Level 6), `elapsedTime` reaches `level.timeLimit` before the Player enters the open portal.

## Scoring System

- **Live Score**: Each Pink Switch activated awards `+250` points immediately (`liveScore += 250`).
- **Level Completion Score**: Calculated in `completeLevel()` (`js/game.js`) as:
  ```text
  finalScore = 1000 + (switches.length × 250) + max(0, round((parTime - elapsedTime) × 35))
  ```
- **Persistence**: `ShadowUI.recordLevelWin()` stores `unlockedLevel`, per-sector `bestScores`, and per-sector `bestTimes` in `localStorage` under `shadow_jumper_progress_v1`.

## Game Screens & Overlays

- **Main Menu** (`#screen-menu`): Displays progress (`X / 6 Unlocked`) and `Total Best PTS`.
- **Level Selection** (`#screen-levels`): Shows all 6 sectors, difficulty, time limit (if any), best score, and best clear time.
- **Pause** (`#overlay-pause`), **Game Over** (`#overlay-gameover`), **Level Completed** (`#overlay-complete`), and **Victory** (`#overlay-victory` on clearing Level 6).
