# Accessibility Guide — SHADOW JUMPER – NEON RIFT

This document outlines the accessibility considerations for **SHADOW JUMPER – NEON RIFT**, separating **existing verified features** in the current codebase from **future recommendations**.

---

## 1. Keyboard Navigation

### Existing Verified Features
- **Full Keyboard Gameplay**: `js/game.js` supports `A` / `ArrowLeft`, `D` / `ArrowRight`, `W` / `Space` / `ArrowUp`, `R` (restart), and `Escape` (pause/resume).
- **Focus Indicators**: `css/style.css` defines `:focus-visible` (`outline: 2px solid var(--electric-blue); outline-offset: 2px;`) on `.btn`, `.icon-btn`, and `.toggle-btn`.
- **Scroll Prevention & Focus Safety**: `e.preventDefault()` blocks accidental page scrolling on arrow keys and `Space` during gameplay, and `document.activeElement.blur()` prevents `Space` from re-triggering focused HUD buttons.

### Future Recommendations (Not Yet Implemented)
- Custom key remapping in **Settings**.
- Keyboard-only navigation shortcuts for switching between menu cards or level selection tiles beyond standard `Tab` / `Enter`.

---

## 2. Readable Text

### Existing Verified Features
- **Clean Typography**: Uses system sans-serif (`--font-sans`) for prose/buttons and monospace (`--font-mono`) for timers, scores, and level badges.
- **Responsive Sizing**: Uses `clamp(28px, 4vw, 38px)` for the main title and clear hierarchy across headings, descriptions, and `<kbd>` key badges.

### Future Recommendations (Not Yet Implemented)
- User-configurable text-scaling or font-size multiplier in **Settings**.

---

## 3. Color Contrast

### Existing Verified Features
- **High-Contrast Base**: Primary text (`#f3f6ff`) and secondary text (`#a5b4dc`) sit on deep navy/purple surfaces (`#060818`, `rgba(12, 16, 40, 0.82)`).
- **Distinct Entity Identities**: The Player is neon purple (`#a855f7` / `#c026d3`) with a cyan visor, while the Mirrored Shadow is electric blue (`#00f0ff`) with a dashed outline, inner diamond core, hot-pink visor, and `"SHADOW"` text label.

### Future Recommendations (Not Yet Implemented)
- Dedicated colorblind-friendly palette presets (e.g., deuteranopia/protanopia-safe high-contrast modes) so switches, spikes, and portals never rely primarily on hue differences.

---

## 4. Visual Feedback

### Existing Verified Features
- **Text & Status Labels**: Canvas elements include explicit text labels (`SHADOW`, `PINK SWITCH`, `ACTIVE`, `LOCKED`, `EXIT OPEN`) alongside color changes.
- **HUD & Progress Bar**: `#hud-switch-text`, `#hud-portal-text`, and `#hud-progress-fill` communicate objective state outside the canvas.
- **Off-Screen Radar Badges**: `drawOffscreenIndicators()` renders `◀ SHADOW` / `SHADOW ▶`, `SWITCH`, and `PORTAL` badges when targets are outside the camera view.
- **Screen Shake Toggle**: Players sensitive to camera motion can disable screen shake in **Settings** (`#toggle-shake`).

### Future Recommendations (Not Yet Implemented)
- A **Reduced Motion** setting to disable CSS background animations (`gridDrift`, `orbFloat`), menu particles (`#menuBgCanvas`), and canvas particle bursts.
- `aria-live` announcements for HUD state changes (switch activated, portal unlocked, game over).

---

## 5. Mobile Touch Interaction

### Existing Verified Features
- **Responsive Menu Layout**: `css/style.css` adapts menu grids for narrower viewports (`<= 980px` and `<= 680px`).

### Future Recommendations (Not Yet Implemented)
- **On-Screen Touch Controls**: Touch/virtual D-pad and jump buttons are **not implemented**; gameplay currently requires a physical keyboard.

---

## 6. Audio-Related Accessibility

### Existing Verified Features
- **No Unexpected Autoplay**: `js/audio.js` initializes/resumes `AudioContext` only after explicit user interaction (`markGameStarted()`).
- **Independent Music & SFX Toggles**: Background music and sound effects can be muted independently in **Settings**, the Main Menu **Sound** button, the Pause overlay, and the top-right HUD icons (`♪` and `🔊`).

### Future Recommendations (Not Yet Implemented)
- Granular volume sliders for Music and SFX.
- Visual captions/flash indicators for audio cues (jump, switch, portal open) when playing muted.

---

## 7. Clear Game Instructions

### Existing Verified Features
- **How to Play Screen (`#screen-howto`)**: Explains keyboard controls, the mirrored shadow opposite-motion rule, switch-to-portal strategy, and hazards/scoring.
- **In-Game Per-Level Hints (`#hud-hint`)**: Each of the 6 levels displays a concise objective hint in the top HUD.
- **ARIA Dialogs**: Overlays (`#overlay-pause`, `#overlay-gameover`, `#overlay-complete`, `#overlay-victory`) use `role="dialog"`, `aria-modal="true"`, and `aria-labelledby`.

### Future Recommendations (Not Yet Implemented)
- Interactive practice prompts or optional step-by-step tutorial highlights inside Sector 01.
