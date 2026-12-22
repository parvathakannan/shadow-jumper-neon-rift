# Switch Interactions

**Pink Rift Switches** are Shadow-only activation pads (`width: 44`, `height: 14`) placed at strategic locations in each level.

## Activation Rules

- Only the **Mirrored Shadow** can trigger switches. In `stepPhysics()` (`js/game.js`), collision is checked exclusively with `shadow.intersects(sw)`:
  ```js
  if (!sw.activated && shadow.intersects(sw)) {
    sw.activated = true;
    liveScore += 250;
    triggerShake(5, 0.2);
    window.ShadowAudio.playSwitch();
    // Spawn pink (#ff2a85) and electric-blue (#00f0ff) particles
  }
  ```
- Walking over a switch with the **Player** does not activate it.
- Once activated, `sw.activated` remains `true` for the rest of the attempt (switches do not un-latch when the Shadow steps off).

## Visual & HUD Feedback

- **Energy Conduits**: `drawSwitches()` renders dashed conduit lines connecting every switch directly to the Exit Portal (`rgba(255, 42, 133, 0.16)` while inactive; `rgba(16, 245, 168, 0.35)` once activated).
- **Pad Animation**: Inactive switches pulse hot-pink (`#ff2a85`) with a `PINK SWITCH` label; activated switches depress into a `5px` emerald pad (`#10f5a8`) labeled `ACTIVE`.
- **HUD Status**: `#hud-switch-text` displays `SWITCH: <activated> / <total>` (`0 / 1` on Sectors 01–04, `0 / 2` on Sectors 05–06), and `#hud-progress-fill` fills proportionally (`85%` across switches, `100%` once the portal opens).
- **Off-Screen Radar**: Unactivated switches outside the `1200px` camera window display a pink `◀ SWITCH` or `SWITCH ▶` edge badge.
