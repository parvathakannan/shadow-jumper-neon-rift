# Browser Compatibility

**SHADOW JUMPER – NEON RIFT** is built for desktop and laptop browsers that support standard HTML5, CSS3, ES6+ JavaScript, and Web Audio APIs.

## Supported Desktop / Laptop Browsers

- **Google Chrome** (Chromium 99+ recommended for `CanvasRenderingContext2D.roundRect()`)
- **Microsoft Edge** (Chromium 99+ — verified via headless Edge E2E testing)
- **Mozilla Firefox** (112+ supporting `roundRect()` and `aspect-ratio`)
- **Apple Safari** (15.4+ supporting `roundRect()`, `aspect-ratio`, and `AudioContext`)

## Feature Requirements

| Web API / Feature | Used In | Purpose |
| :--- | :--- | :--- |
| `CanvasRenderingContext2D.roundRect()` | `js/player.js`, `js/shadow.js`, `js/game.js` | Rounded player, shadow, platform, switch, and radar UI drawing |
| `window.AudioContext` / `webkitAudioContext` | `js/audio.js` | Procedural synthwave BGM and SFX synthesis |
| `window.localStorage` | `js/ui.js`, `js/audio.js` | Saving unlocked levels, best scores, best times, and audio toggles |
| CSS `aspect-ratio` & `backdrop-filter` | `css/style.css` | 16:9 canvas scaling and glassmorphism overlays |
| `requestAnimationFrame` | `js/game.js`, `js/ui.js` | 60Hz game loop and menu background particle animation |

## Viewport & Platform Notes

- Designed for **keyboard + desktop/laptop viewports** (`1280×720`, `1366×768`, `1920×1080`, etc.).
- `html, body` sets `overflow: hidden` so arrow keys and `Space` never scroll the page during gameplay.
- Touch/mobile on-screen controls are not included; a physical keyboard is required for gameplay.
