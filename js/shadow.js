/**
 * shadow.js
 * Mirrored Shadow entity: moves in the OPPOSITE horizontal direction of the player
 * (Player Right -> Shadow Left; Player Left -> Shadow Right) with glowing electric-blue visuals.
 */

window.ShadowEntity = (function () {
  const { PHYSICS } = window.PlayerEntity;

  class MirroredShadow {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.width = PHYSICS.WIDTH;
      this.height = PHYSICS.HEIGHT;
      this.vx = 0;
      this.vy = 0;
      this.facing = -1;
      this.onGround = false;
      this.standingPlatform = null;
      this.coyoteTimer = 0;
      this.animTime = 0;
      this.squashX = 1;
      this.squashY = 1;
      this.trail = [];
      this.pulsePhase = 0;
    }

    /**
     * Update mirrored shadow physics.
     * Receives player's horizontal input (-1/0/+1) and whether the player jumped this frame.
     */
    update(dt, input, playerJumped, platforms, worldWidth) {
      // Core Mirrored Mechanic: opposite horizontal direction
      const playerDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const shadowDir = -playerDir;
      this.vx = shadowDir * PHYSICS.MOVE_SPEED;
      if (shadowDir !== 0) {
        this.facing = shadowDir;
      }

      // Carry shadow with moving platform when standing on one
      if (this.onGround && this.standingPlatform) {
        this.x += this.standingPlatform.dx || 0;
        this.y += this.standingPlatform.dy || 0;
      }

      if (this.onGround) {
        this.coyoteTimer = PHYSICS.COYOTE_TIME;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      // Synchronized jump when player jumps and shadow has footing/coyote
      if (playerJumped && this.coyoteTimer > 0) {
        this.vy = PHYSICS.JUMP_VELOCITY;
        this.onGround = false;
        this.standingPlatform = null;
        this.coyoteTimer = 0;
        this.squashX = 0.78;
        this.squashY = 1.24;
      }

      // Apply gravity
      this.vy = Math.min(PHYSICS.MAX_FALL_SPEED, this.vy + PHYSICS.GRAVITY * dt);

      // Horizontal movement & solid platform collision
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

      // Vertical movement & solid platform collision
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

      // Visual animations
      this.squashX += (1 - this.squashX) * Math.min(1, dt * 14);
      this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);
      this.animTime += dt * (Math.abs(this.vx) > 10 ? 12 : 4);
      this.pulsePhase += dt * 4.5;

      // Electric-blue energy trail
      if (Math.abs(this.vx) > 20 || !this.onGround) {
        this.trail.push({ x: this.x, y: this.y, alpha: 0.5 });
        if (this.trail.length > 8) this.trail.shift();
      }
      for (let i = this.trail.length - 1; i >= 0; i--) {
        this.trail[i].alpha -= dt * 2.4;
        if (this.trail[i].alpha <= 0) this.trail.splice(i, 1);
      }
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
      // Fading electric-blue echo trail
      for (let i = 0; i < this.trail.length; i++) {
        const t = this.trail[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, t.alpha * 0.45);
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(t.x - cameraX + 4, t.y + 8, this.width - 8, this.height - 10, 6);
        ctx.stroke();
        ctx.restore();
      }

      const drawX = this.x - cameraX;
      const drawY = this.y;
      const cx = drawX + this.width / 2;
      const bottomY = drawY + this.height;
      const pulse = 0.78 + Math.sin(this.pulsePhase) * 0.22;

      ctx.save();
      ctx.translate(cx, bottomY);
      ctx.scale(this.squashX, this.squashY);
      ctx.translate(-this.width / 2, -this.height);

      // Outer holographic glow
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 22 * pulse;

      // Holographic legs
      const stride = this.onGround && Math.abs(this.vx) > 10 ? Math.sin(this.animTime) * 4 : 0;
      ctx.fillStyle = 'rgba(14, 165, 233, 0.45)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(5 + stride * 0.5, 34, 8, 12, 3);
      ctx.roundRect(19 - stride * 0.5, 34, 8, 12, 3);
      ctx.fill();
      ctx.stroke();

      // Translucent Electric-Blue Hologram Torso with dashed energy frame
      const bodyGrad = ctx.createLinearGradient(0, 12, this.width, 38);
      bodyGrad.addColorStop(0, 'rgba(0, 240, 255, 0.48)');
      bodyGrad.addColorStop(1, 'rgba(37, 99, 235, 0.55)');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 2]);
      ctx.beginPath();
      ctx.roundRect(4, 14, this.width - 8, 24, 7);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner diamond rift core
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(this.width / 2, 19);
      ctx.lineTo(this.width / 2 + 4, 25);
      ctx.lineTo(this.width / 2, 31);
      ctx.lineTo(this.width / 2 - 4, 25);
      ctx.closePath();
      ctx.fill();

      // Holographic Head
      ctx.fillStyle = 'rgba(2, 132, 199, 0.55)';
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.roundRect(6, 0, 20, 16, 7);
      ctx.fill();
      ctx.stroke();

      // Hot-pink mirrored visor (visually distinct from player)
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ff2a85';
      const visorX = this.facing >= 0 ? 15 : 8;
      ctx.beginPath();
      ctx.roundRect(visorX, 5, 9, 4, 2);
      ctx.fill();

      ctx.restore();

      // Crisp floating SHADOW badge
      ctx.save();
      ctx.font = '700 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0, 240, 255, 0.9)';
      ctx.fillText('SHADOW', cx, drawY - 8);
      ctx.restore();
    }
  }

  return {
    MirroredShadow
  };
})();
