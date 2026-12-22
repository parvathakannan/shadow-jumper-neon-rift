# Development Roadmap — SHADOW JUMPER – NEON RIFT

> **Note**: All items in this document are **proposed future improvements** and are **not** currently implemented in the codebase. The current release provides 6 playable levels, keyboard controls, procedural Web Audio, and `localStorage` progression.

---

## 1. Gameplay Refinement (Proposed)

- **Checkpoint / Mid-Level Rift Anchors**: Add optional mid-sector checkpoints on longer levels (e.g., Sectors 05–06) to reduce full-level restarts on late hazard hits.
- **Additional Interactive Mechanics**: Explore timed pressure plates, one-way neon gates, or shadow-only phase walls that complement the existing mirrored-velocity mechanic.
- **Input Buffering & Feel Tuning**: Expose optional coyote-time or jump-assist presets for players who prefer tighter or more forgiving platforming.

---

## 2. Level Design Expansion (Proposed)

- **New Sectors (07+)**: Expand `ShadowLevels` (`js/levels.js`) beyond the current 6 sectors with new vertical shafts, multi-elevator puzzles, and timed gauntlets.
- **Optional Star / Rank System**: Award sector ranks (e.g., S / A / B) based on clear time relative to `parTime` and zero-death runs.
- **Practice / Sandbox Mode**: Allow players to replay individual sectors with timers disabled for learning tricky jumps.

---

## 3. Accessibility Improvements (Proposed)

- **On-Screen Touch Controls**: Add optional virtual D-pad and jump buttons for touch devices and tablets.
- **Custom Key Remapping**: Allow rebinding movement, jump, restart, and pause keys in **Settings**.
- **Colorblind-Safe & Reduced-Motion Modes**: Add high-contrast pattern/symbol presets for switches, spikes, and portals, plus a **Reduced Motion** toggle to disable `gridDrift`, `orbFloat`, and canvas particle bursts.
- **Screen-Reader Live Regions**: Add `aria-live` status announcements for switch activation, portal unlocking, and game-over events.

---

## 4. Browser Compatibility Testing (Proposed)

- **Cross-Browser Matrix Verification**: Run full interactive playtests across Google Chrome, Mozilla Firefox, and Apple Safari (macOS) in addition to the existing headless Microsoft Edge verification.
- **Audio & Storage Edge-Case Audits**: Verify `AudioContext` unlock behavior and `localStorage` fallbacks in Safari Private Browsing and strict tracking-prevention profiles.

---

## 5. Performance Optimization (Proposed)

- **Canvas Render Caching**: Pre-render static background grids or static platform layers to an offscreen canvas on wide scrolling levels (`worldWidth > 1200`) to reduce per-frame draw calls.
- **Particle Pool Reuse**: Replace array `push`/`splice` allocations in `particles` (`js/game.js`) with a fixed-size object pool to minimize garbage collection pauses on lower-power laptops.

---

## 6. User Experience Improvements (Proposed)

- **Volume Sliders**: Add granular Music and SFX volume sliders alongside the current ON/OFF toggles.
- **In-Game Control Legend**: Show a collapsible mini key-hint bar during Sector 01 (*Neon Awakening*) for first-time players.
- **Export / Import Save Data**: Allow backing up and restoring `shadow_jumper_progress_v1` JSON data from **Settings**.

---

## 7. Future Testing and Maintenance (Proposed)

- **Automated CI Checks**: Add a lightweight GitHub Actions workflow to run the 60Hz level-solvability simulation and headless browser E2E checks on pull requests to `main`.
- **Regression Checklist Updates**: Keep `docs/13-testing-checklist.md` synchronized whenever new sectors, mechanics, or UI overlays are introduced.
