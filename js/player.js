/**
 * player.js
 * Main playable Neon Runner entity with responsive platformer physics,
 * coyote time, jump buffering, moving platform riding, and futuristic rendering.
 */

window.PlayerEntity = (function () {
  const PHYSICS = {
    WIDTH: 32,
    HEIGHT: 46,
    MOVE_SPEED: 310,
    GRAVITY: 1450,
    JUMP_VELOCITY: -590,
    MAX_FALL_SPEED: 920,
    COYOTE_TIME: 0.11,
    JUMP_BUFFER: 0.11
  };

  class Player {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.width = PHYSICS.WIDTH;
      this.height = PHYSICS.HEIGHT;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = false;
      this.standingPlatform = null;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.animTime = 0;
      this.squashX = 1;
      this.squashY = 1;
      this.trail = [];
    }

    /**
     * Advance player physics by dt seconds.
     * Returns true if a jump was executed this step.
     */
    update(dt, input, platforms, worldWidth) {
      // Horizontal input (-1 left, 0 idle, +1 right)
      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      this.vx = moveDir * PHYSICS.MOVE_SPEED;
      if (moveDir !== 0) {
        this.facing = moveDir;
      }

      // Carry player with moving platform they stood on last step
      if (this.onGround && this.standingPlatform) {
        this.x += this.standingPlatform.dx || 0;
        this.y += this.standingPlatform.dy || 0;
      }

      // Update coyote & jump buffer timers
      if (this.onGround) {
        this.coyoteTimer = PHYSICS.COYOTE_TIME;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      if (input.jumpPressed) {
        this.jumpBufferTimer = PHYSICS.JUMP_BUFFER;
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      }

      // Execute jump if buffered and within ground/coyote window
      let jumped = false;
      if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
        this.vy = PHYSICS.JUMP_VELOCITY;
        this.onGround = false;
        this.standingPlatform = null;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.squashX = 0.78;
        this.squashY = 1.24;
        jumped = true;
      }

      // Apply gravity
      this.vy = Math.min(PHYSICS.MAX_FALL_SPEED, this.vy + PHYSICS.GRAVITY * dt);

      // Horizontal movement & collision resolution
      this.x += this.vx * dt;
      if (this.x < 0) this.x = 0;
      if (this.x + this.width > worldWidth) this.x = worldWidth - this.width;

      for (let i = 0; i < platforms.length; i++) {
        const p = platforms[i];
        if (this.intersects(p)) {
          if (this.vx > 0) {
            this.x = p.x - this.width;
          } else if (this.vx < 0) {
            this.x = p.x + p.w;
          }
          this.vx = 0;
        }
      }

      // Vertical movement & collision resolution
      const wasOnGround = this.onGround;
      this.y += this.vy * dt;
      this.onGround = false;
      this.standingPlatform = null;

      for (let i = 0; i < platforms.length; i++) {
        const p = platforms[i];
        if (this.intersects(p)) {
          if (this.vy >= 0) {
            this.y = p.y - this.height;
            if (!wasOnGround && this.vy > 220) {
              this.squashX = 1.22;
              this.squashY = 0.8;
            }
            this.vy = 0;
            this.onGround = true;
            this.standingPlatform = p;
          } else if (this.vy < 0) {
            this.y = p.y + p.h;
            this.vy = 0;
          }
        }
      }

      // Smooth squash/stretch recovery and running animation
      this.squashX += (1 - this.squashX) * Math.min(1, dt * 14);
      this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);
      this.animTime += dt * (Math.abs(this.vx) > 10 ? 12 : 4);

      // Motion afterimage trail
      if (Math.abs(this.vx) > 20 || !this.onGround) {
        this.trail.push({ x: this.x, y: this.y, alpha: 0.42 });
        if (this.trail.length > 7) this.trail.shift();
      }
      for (let i = this.trail.length - 1; i >= 0; i--) {
        this.trail[i].alpha -= dt * 2.2;
        if (this.trail[i].alpha <= 0) this.trail.splice(i, 1);
      }

      return jumped;
    }

    intersects(rect) {
      const rw = rect.w !== undefined ? rect.w : rect.width;
      const rh = rect.h !== undefined ? rect.h : rect.height;
      return (
        this.x < rect.x + rw &&
        this.x + this.width > rect.x &&
        this.y < rect.y + rh &&
        this.y + this.height > rect.y
      );
    }

    draw(ctx, cameraX) {
      // Draw fading neon afterimage trail
      for (let i = 0; i < this.trail.length; i++) {
        const t = this.trail[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, t.alpha * 0.45);
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.roundRect(t.x - cameraX + 4, t.y + 8, this.width - 8, this.height - 10, 6);
        ctx.fill();
        ctx.restore();
      }

      const drawX = this.x - cameraX;
      const drawY = this.y;
      const cx = drawX + this.width / 2;
      const bottomY = drawY + this.height;

      ctx.save();
      ctx.translate(cx, bottomY);
      ctx.scale(this.squashX, this.squashY);
      ctx.translate(-this.width / 2, -this.height);

      // Ambient purple aura
      ctx.shadowColor = '#c026d3';
      ctx.shadowBlur = 18;

      // Legs animation
      const stride = this.onGround && Math.abs(this.vx) > 10 ? Math.sin(this.animTime) * 4 : 0;
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.roundRect(5 + stride * 0.5, 34, 8, 12, 3);
      ctx.roundRect(19 - stride * 0.5, 34, 8, 12, 3);
      ctx.fill();

      // Torso armor (Neon Purple gradient)
      const bodyGrad = ctx.createLinearGradient(0, 12, this.width, 38);
      bodyGrad.addColorStop(0, '#d946ef');
      bodyGrad.addColorStop(1, '#7c3aed');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#f5d0fe';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(4, 14, this.width - 8, 24, 7);
      ctx.fill();
      ctx.stroke();

      // Energy core chest stripe
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#00f0ff';
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(this.width / 2 - 2, 19, 4, 12);

      // Helmet / Head
      ctx.shadowColor = '#c026d3';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#a855f7';
      ctx.strokeStyle = '#fae8ff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(6, 0, 20, 16, 7);
      ctx.fill();
      ctx.stroke();

      // Glowing Cyber Visor oriented by facing direction
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#00f0ff';
      const visorX = this.facing >= 0 ? 15 : 8;
      ctx.beginPath();
      ctx.roundRect(visorX, 5, 9, 4, 2);
      ctx.fill();

      ctx.restore();
    }
  }

  return {
    PHYSICS,
    Player
  };
})();
