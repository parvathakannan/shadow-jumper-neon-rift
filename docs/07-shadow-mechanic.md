# Mirrored Shadow Mechanic

The core gameplay twist of **SHADOW JUMPER – NEON RIFT** is the **Mirrored Shadow** implemented in `js/shadow.js` (`ShadowEntity.MirroredShadow`).

## Horizontal Velocity Mirroring

On every fixed physics tick (`1 / 60` s), `MirroredShadow.update()` computes horizontal velocity from the opposite of the player's directional input:

```js
const playerDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
const shadowDir = -playerDir;
this.vx = shadowDir * PHYSICS.MOVE_SPEED; // 310 px/s
```

- **Player moves Right (`+1`)** → **Shadow moves Left (`-1`)**.
- **Player moves Left (`-1`)** → **Shadow moves Right (`+1`)**.

## Shared Physics & Synchronized Jumping

- **Dimensions & Speed**: Both Player and Shadow share `PlayerEntity.PHYSICS` (`WIDTH: 32`, `HEIGHT: 46`, `MOVE_SPEED: 310`, `GRAVITY: 1450`, `JUMP_VELOCITY: -590`, `MAX_FALL_SPEED: 920`).
- **Synchronized Jump**: When `player.update()` executes a jump (`playerJumped === true`), `shadow.update()` also jumps if the Shadow is on solid ground or within its `0.11s` coyote-time window (`this.coyoteTimer > 0`).
- **Independent Collisions & Platform Riding**: The Shadow resolves its own horizontal and vertical collisions against `level.platforms`, clamps within `[0, worldWidth]`, and rides moving platforms via `standingPlatform.dx` / `standingPlatform.dy`.

## Visual Identity & Tracking

- **Distinct Appearance**: Rendered as a translucent electric-blue (`#00f0ff` / `#0ea5e9`) hologram with a dashed energy outline, inner diamond core, hot-pink (`#ff2a85`) visor, echo trail, and `"SHADOW"` overhead badge.
- **Mirror Tether**: `drawBackground()` in `js/game.js` draws a subtle dashed gradient tether between the Player center and Shadow center.
- **Off-Screen Indicator**: When a scrolling level moves the Shadow outside the `1200px` viewport, `drawOffscreenIndicators()` displays a `◀ SHADOW` or `SHADOW ▶` radar badge on the corresponding canvas edge.
