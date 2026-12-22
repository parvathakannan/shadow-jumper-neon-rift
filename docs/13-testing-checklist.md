# Manual Testing Checklist — SHADOW JUMPER – NEON RIFT

Use this structured checklist to manually test **SHADOW JUMPER – NEON RIFT** in a desktop/laptop browser. Leave boxes unchecked until you have personally verified each item.

---

## 1. Game Startup

- [ ] Open `http://localhost:8000` (or `index.html`) and confirm the page loads with zero DevTools Console errors.
- [ ] Confirm `#screen-menu` is visible immediately with no horizontal or vertical page scrollbars.
- [ ] Confirm no background music or sound effects play before clicking **Play Game** or launching a sector.
- [ ] Confirm `assets/images/logo.svg` and `assets/images/favicon.svg` render properly.

## 2. Main Menu Navigation

- [ ] Click **How to Play** (`#btn-howto`) → verify controls, mirror diagram, strategy, and hazards cards display; click **Back to Menu**.
- [ ] Click **Settings** (`#btn-settings`) → toggle **Background Music**, **Sound Effects**, and **Screen Shake**; click **Back to Menu**.
- [ ] Click **Sound: ON/OFF** (`#btn-menu-sound`) → verify label/icon updates.
- [ ] Click **Level Selection** (`#btn-levels`) → verify 6 sector cards appear, with Sector 01 unlocked and Sectors 02–06 locked on a fresh save.
- [ ] Click **Play Game** (`#btn-play`) → verify gameplay launches and background music starts (when Music is ON).

## 3. Player Movement

- [ ] Press `D` or `ArrowRight` → Player moves right smoothly (`310 px/s`) with purple afterimage trail.
- [ ] Press `A` or `ArrowLeft` → Player moves left smoothly and visor faces left.
- [ ] Confirm Player stops at world boundaries (`x = 0` and `x = worldWidth - 32`) and solid platform edges.
- [ ] Confirm holding arrow keys or `Space` does not scroll the browser page.

## 4. Jump Mechanics

- [ ] Press `W`, `Space`, or `ArrowUp` → Player jumps (`JUMP_VELOCITY = -590`) and jump SFX plays.
- [ ] Confirm holding the jump key does not continuously re-trigger jumps on landing.
- [ ] Confirm landing applies subtle squash-and-stretch recovery.
- [ ] Confirm coyote time (`0.11s`) and jump buffering (`0.11s`) feel responsive near platform edges.

## 5. Shadow Mechanics

- [ ] Move Player **right** → confirm electric-blue **Mirrored Shadow** moves **left** at equal speed.
- [ ] Move Player **left** → confirm **Mirrored Shadow** moves **right**.
- [ ] Jump with Player while Shadow is grounded → confirm Shadow jumps simultaneously.
- [ ] Confirm Shadow collides independently with platforms and rides moving platforms.
- [ ] On scrolling levels (Sectors 03–06), confirm the `◀ SHADOW` / `SHADOW ▶` off-screen radar badge appears when Shadow is outside the viewport.

## 6. Switch Interactions

- [ ] Walk Player over a Pink Switch → confirm it does **not** activate.
- [ ] Guide Shadow onto a Pink Switch → confirm it turns emerald (`ACTIVE`), plays switch SFX, spawns particles, and adds `+250` to HUD `SCORE`.
- [ ] Confirm HUD `SWITCH: X / Y` updates and `#hud-progress-fill` advances.

## 7. Portal Interactions

- [ ] Touch a `LOCKED` Exit Portal with Player → confirm the level does **not** complete.
- [ ] Activate all switches in the sector → confirm `PORTAL OPEN!` appears in the HUD, portal-open SFX plays, and the portal animates as an emerald-cyan vortex.
- [ ] Move Player into the open Exit Portal → confirm level completion triggers.

## 8. Six Playable Levels

- [ ] **Sector 01 – Neon Awakening**: Complete tutorial switch and portal.
- [ ] **Sector 02 – Twin Spires**: Clear plasma spikes and mirrored tiers to reach the upper center switch and portal.
- [ ] **Sector 03 – Kinetic Drift**: Cross horizontal shuttles, ride the vertical elevator, and verify camera scrolling.
- [ ] **Sector 04 – Chrono Rift**: Clear the sector within the `50s` Rift Timer.
- [ ] **Sector 05 – Rift Paradox**: Activate **both** Pink Switches (`2 / 2`) before entering the portal.
- [ ] **Sector 06 – Core Singularity**: Clear the `65s` timed gauntlet with dual switches, shuttles, elevator, and spikes.

## 9. Pause and Resume

- [ ] Press `ESC` (or click HUD `❚❚`) during gameplay → confirm `#overlay-pause` opens and physics/timer pause.
- [ ] Toggle **Music** and **SFX** inside the Pause overlay → confirm states sync with HUD and Settings.
- [ ] Click **Resume Game** (or press `ESC`) → confirm gameplay resumes smoothly without stuck keys.

## 10. Retry and Restart

- [ ] Press `R` (or click HUD `↻`) during gameplay → confirm level resets immediately (`elapsedTime = 0`, switches reset, portal locked).
- [ ] Click **Restart Level** from the Pause overlay → confirm clean reset.
- [ ] Click **Retry Level (R)** from the Game Over overlay → confirm clean reset.

## 11. Victory and Game-Over Screens

- [ ] Fall into an abyss, touch Plasma Spikes, or let the Rift Timer reach `0.0s` → confirm `#overlay-gameover` appears with the matching failure reason and game-over SFX.
- [ ] Complete Sectors 01–05 → confirm `#overlay-complete` shows Clear Time, Score, Sector Best, **Next Level →**, **Replay Level**, and **Main Menu**.
- [ ] Complete Sector 06 → confirm the game loop and BGM stop, and `#overlay-victory` appears displaying `"CONGRATULATIONS! YOU COMPLETED SHADOW JUMPER – NEON RIFT!"`, Completion Time, Final Score, Total Campaign Best, and **Play Again** (restarts Sector 01).
- [ ] Reload the browser (`F5`) → confirm unlocked sectors and best scores persist in `localStorage`.

## 12. Mobile Touch Controls

- [ ] **Expected Limitation**: On-screen touch controls (virtual D-pad / jump buttons) are **not implemented** in this version; gameplay requires a physical keyboard.
- [ ] Open the page on a narrow viewport (`<= 680px`) → verify menu cards and level selection stack cleanly without horizontal overflow.
