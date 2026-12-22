# Testing Checklist

Use this checklist to verify all gameplay, UI, audio, and persistence behaviors in **SHADOW JUMPER – NEON RIFT**.

## 1. Pre-Start & Menu Checks

- [ ] Page loads at `#screen-menu` with no vertical or horizontal scrollbars.
- [ ] No music or sound effects play before clicking **Play Game** or launching a sector.
- [ ] **Sound: ON/OFF** toggles audio state on the Main Menu.
- [ ] **How to Play** displays controls, mirror diagram, winning strategy, and scoring notes.
- [ ] **Settings** toggles **Background Music**, **Sound Effects**, and **Screen Shake** independently.
- [ ] **Level Selection** shows 6 sectors, with Sector 01 unlocked and Sectors 02–06 locked on a fresh save.

## 2. Core Controls & Mirrored Shadow

- [ ] `D` / `ArrowRight` moves Player right and Shadow left by equal horizontal speed (`310 px/s`).
- [ ] `A` / `ArrowLeft` moves Player left and Shadow right.
- [ ] `Space` / `W` / `ArrowUp` triggers jumping without scrolling the page.
- [ ] `ESC` toggles Pause/Resume (`#overlay-pause`); `R` immediately restarts the active level.

## 3. Switches, Portals & Hazards Across All 6 Levels

- [ ] Shadow colliding with a Pink Switch turns it emerald (`ACTIVE`), awards `+250` score, and updates `SWITCH: X / Y`.
- [ ] Player touching a Pink Switch does **not** activate it.
- [ ] Exit Portal unlocks (`PORTAL OPEN!`) only after all switches in the sector are activated.
- [ ] Moving shuttles and vertical elevators carry both Player and Shadow smoothly (Sectors 03, 05, 06).
- [ ] Falling into an abyss, hitting Plasma Spikes, or letting the Rift Timer hit `0.0s` (Sectors 04, 06) opens **Game Over** (`#overlay-gameover`).
- [ ] Completing Sectors 01–05 opens **Level Completed!** (`#overlay-complete`) and unlocks the next sector.
- [ ] Completing Sector 06 stops the game loop, stops BGM, and opens `#overlay-victory` displaying `"CONGRATULATIONS! YOU COMPLETED SHADOW JUMPER – NEON RIFT!"`, completion time, final score, and **Play Again** (restarts Sector 01).

## 4. Persistence & Console Health

- [ ] Refreshing the page preserves unlocked levels, best scores, best times, and audio/shake settings in `localStorage`.
- [ ] Clicking **Reset Data** twice within 3 seconds clears saved progress back to `1 / 6 Unlocked`.
- [ ] Browser DevTools Console reports zero uncaught JavaScript or resource errors.
