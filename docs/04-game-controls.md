# Game Controls

**SHADOW JUMPER – NEON RIFT** is designed for laptop and desktop keyboard play, complemented by mouse-clickable menu and HUD controls.

## Keyboard Controls

| Key(s) | Action | Active States |
| :--- | :--- | :--- |
| `A` or `ArrowLeft` (`←`) | Move Player Left (moves Shadow Right) | `playing` |
| `D` or `ArrowRight` (`→`) | Move Player Right (moves Shadow Left) | `playing` |
| `W`, `Space`, or `ArrowUp` (`↑`) | Jump (triggers Player & grounded Shadow jump) | `playing` |
| `R` | Restart current level | `playing`, `paused`, `gameover` |
| `Escape` (`ESC`) | Pause or Resume current level | `playing`, `paused` |

## Input Handling Details

- **Scroll Prevention**: In `js/game.js`, `onKeyDown` calls `e.preventDefault()` for `ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`, and `Space` whenever `state !== 'menu'` so the browser window does not scroll while playing.
- **Jump Forgiveness**: `js/player.js` implements both **coyote time** (`COYOTE_TIME = 0.11` seconds) and **jump buffering** (`JUMP_BUFFER = 0.11` seconds), plus single-press gating (`jumpHeld` / `jumpQueued`) so holding jump does not repeatedly trigger jumps.
- **Focus Safety**: Both `startLevel()` and `resumeGame()` blur any focused HTML element (`document.activeElement.blur()`) so pressing `Space` to jump never accidentally re-triggers a previously clicked HUD button.
- **Window Blur Protection**: Switching browser tabs or losing window focus triggers `resetKeys()` via the `blur` listener to prevent stuck movement keys.

## HUD & Menu Mouse Controls

- **Top HUD Icons**: Toggle Music (`♪`), Toggle SFX (`🔊`), Restart Level (`↻`), and Pause (`❚❚`).
- **Main Menu & Overlays**: Navigate between **Play Game**, **Level Selection**, **How to Play**, **Settings**, **Sound: ON/OFF**, and pause/completion/victory actions.
