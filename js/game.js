/**
 * game.js
 * Core game loop, fixed-timestep physics, moving platforms, collision checks,
 * camera tracking, particle effects, and neon-rift canvas rendering.
 */

window.ShadowGame = (function () {
  const VIEW_WIDTH = 1200;
  const VIEW_HEIGHT = 675;
  const FIXED_DT = 1 / 60;

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  let state = 'menu'; // 'menu' | 'playing' | 'paused' | 'gameover' | 'complete' | 'victory'
  let currentLevelIndex = 0;
  let level = null;
  let player = null;
  let shadow = null;

  let elapsedTime = 0;
  let liveScore = 0;
  let cameraX = 0;
  let shakeTimer = 0;
  let shakeIntensity = 0;
  let particles = [];
  let stars = [];

  let lastFrameTime = 0;
  let accumulator = 0;
  let rafId = null;

  const keys = {
    left: false,
    right: false,
    jumpHeld: false,
    jumpQueued: false
  };

  function generateBackdropStars() {
    stars = Array.from({ length: 72 }, () => ({
      x: Math.random() * 1800,
      y: Math.random() * 480,
      r: 0.8 + Math.random() * 1.8,
      twinkle: Math.random() * Math.PI * 2,
      parallax: 0.15 + Math.random() * 0.35
    }));
  }

  function spawnParticles(x, y, color, count, speed = 160) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.3 + Math.random() * 0.7) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * mag,
        vy: Math.sin(angle) * mag - 40,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        size: 2 + Math.random() * 3.5,
        color
      });
    }
  }

  function triggerShake(intensity, duration) {
    if (!window.ShadowUI.isScreenShakeEnabled()) return;
    shakeIntensity = intensity;
    shakeTimer = duration;
  }

  function startLevel(index) {
    const total = window.ShadowLevels.getCount();
    currentLevelIndex = Math.max(0, Math.min(index, total - 1));
    level = window.ShadowLevels.cloneLevel(currentLevelIndex);

    player = new window.PlayerEntity.Player(level.playerSpawn.x, level.playerSpawn.y);
    shadow = new window.ShadowEntity.MirroredShadow(level.shadowSpawn.x, level.shadowSpawn.y);

    elapsedTime = 0;
    liveScore = 0;
    particles = [];
    shakeTimer = 0;
    accumulator = 0;
    cameraX = clampCamera(player.x + player.width / 2 - VIEW_WIDTH / 2);

    resetKeys();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    state = 'playing';

    window.ShadowAudio.markGameStarted();
    window.ShadowUI.hideAllOverlays();
    window.ShadowUI.showScreen('game');
    window.ShadowUI.syncAudioButtons();
    syncHUD();

    if (!rafId) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function restartLevel() {
    startLevel(currentLevelIndex);
  }

  function nextLevel() {
    if (currentLevelIndex + 1 < window.ShadowLevels.getCount()) {
      startLevel(currentLevelIndex + 1);
    }
  }

  function pauseGame() {
    if (state !== 'playing') return;
    state = 'paused';
    resetKeys();
    window.ShadowUI.showOverlay('pause');
  }

  function resumeGame() {
    if (state !== 'paused') return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    state = 'playing';
    lastFrameTime = performance.now();
    window.ShadowUI.hideAllOverlays();
  }

  function togglePause() {
    if (state === 'playing') pauseGame();
    else if (state === 'paused') resumeGame();
  }

  function exitToMenu(targetScreen = 'menu') {
    state = 'menu';
    stopGameLoop();
    resetKeys();
    window.ShadowUI.hideAllOverlays();
    window.ShadowAudio.stopMusic();
    window.ShadowUI.showScreen(targetScreen);
  }

  function resetKeys() {
    keys.left = false;
    keys.right = false;
    keys.jumpHeld = false;
    keys.jumpQueued = false;
  }

  function clampCamera(targetX) {
    if (!level) return 0;
    const maxCam = Math.max(0, level.worldWidth - VIEW_WIDTH);
    return Math.max(0, Math.min(maxCam, targetX));
  }

  function updateMovingPlatforms() {
    for (let i = 0; i < level.platforms.length; i++) {
      const p = level.platforms[i];
      const prevX = p.x;
      const prevY = p.y;

      if (p.moveType === 'horizontal') {
        const offset = (1 - Math.cos(elapsedTime * p.speed)) * 0.5 * p.rangeX;
        p.x = p.baseX + offset;
      } else if (p.moveType === 'vertical') {
        const offset = (1 - Math.cos(elapsedTime * p.speed)) * 0.5 * p.rangeY;
        p.y = p.baseY + offset;
      }

      p.dx = p.x - prevX;
      p.dy = p.y - prevY;
    }
  }

  function checkSpikeHazard(entity) {
    // Slightly inset hitbox for fair, crisp platforming feel
    const ex = entity.x + 5;
    const ey = entity.y + 6;
    const ew = entity.width - 10;
    const eh = entity.height - 8;

    for (let i = 0; i < level.spikes.length; i++) {
      const s = level.spikes[i];
      if (ex < s.x + s.w && ex + ew > s.x && ey < s.y + s.h && ey + eh > s.y) {
        return true;
      }
    }
    return false;
  }

  function triggerGameOver(reason) {
    if (state !== 'playing') return;
    state = 'gameover';
    resetKeys();
    triggerShake(9, 0.35);
    window.ShadowAudio.playGameOver();
    spawnParticles(player.x + player.width / 2, player.y + player.height / 2, '#ff2a85', 22, 220);
    window.ShadowUI.showGameOver(reason);
  }

  function stopGameLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function completeLevel() {
    if (state !== 'playing') return;
    resetKeys();

    // Score calculation: 1000 base + switch bonus + time bonus
    const switchBonus = level.switches.length * 250;
    const timeRemainingBonus = Math.max(0, Math.round((level.parTime - elapsedTime) * 35));
    const finalScore = 1000 + switchBonus + timeRemainingBonus;
    liveScore = finalScore;
    syncHUD();

    window.ShadowUI.recordLevelWin(level.id, finalScore, elapsedTime);
    window.ShadowAudio.playLevelComplete();

    const totalLevels = window.ShadowLevels.getCount();
    const isFinalLevel = currentLevelIndex >= totalLevels - 1 || level.id >= totalLevels;

    if (!isFinalLevel) {
      state = 'complete';
      window.ShadowUI.showLevelComplete(level.id, elapsedTime, finalScore, true);
    } else {
      state = 'victory';
      render();
      stopGameLoop();
      window.ShadowAudio.stopMusic();
      window.ShadowUI.showVictory(finalScore, elapsedTime);
    }
  }

  function stepPhysics(dt) {
    elapsedTime += dt;

    // 1. Timed challenge check
    if (level.timeLimit !== null && elapsedTime >= level.timeLimit) {
      triggerGameOver('The Neon Rift collapsed before you reached the portal.');
      return;
    }

    // 2. Advance moving platforms first so entities ride accurately
    updateMovingPlatforms();

    // 3. Update Player
    const inputPayload = {
      left: keys.left,
      right: keys.right,
      jumpPressed: keys.jumpQueued
    };
    keys.jumpQueued = false;

    const playerJumped = player.update(dt, inputPayload, level.platforms, level.worldWidth);
    if (playerJumped) {
      window.ShadowAudio.playJump();
      spawnParticles(player.x + player.width / 2, player.y + player.height, '#c026d3', 7, 90);
    }

    // 4. Update Mirrored Shadow
    shadow.update(dt, inputPayload, playerJumped, level.platforms, level.worldWidth);
    if (playerJumped && !shadow.onGround && shadow.vy < -300) {
      spawnParticles(shadow.x + shadow.width / 2, shadow.y + shadow.height, '#00f0ff', 7, 90);
    }

    // 5. Check Void / Fall Hazards
    if (player.y > level.worldHeight + 45) {
      triggerGameOver('You fell into the Neon Rift abyss.');
      return;
    }
    if (shadow.y > level.worldHeight + 45) {
      triggerGameOver('Your Mirrored Shadow fell into the Neon Rift abyss.');
      return;
    }

    // 6. Check Plasma Spike Hazards
    if (checkSpikeHazard(player)) {
      triggerGameOver('You collided with lethal Plasma Spikes.');
      return;
    }
    if (checkSpikeHazard(shadow)) {
      triggerGameOver('Your Mirrored Shadow collided with Plasma Spikes.');
      return;
    }

    // 7. Check Shadow -> Pink Switch Activation
    let activatedCount = 0;
    for (let i = 0; i < level.switches.length; i++) {
      const sw = level.switches[i];
      sw.pulse += dt * 4;

      if (!sw.activated && shadow.intersects(sw)) {
        sw.activated = true;
        liveScore += 250;
        triggerShake(5, 0.2);
        window.ShadowAudio.playSwitch();
        spawnParticles(sw.x + sw.width / 2, sw.y, '#ff2a85', 18, 190);
        spawnParticles(sw.x + sw.width / 2, sw.y, '#00f0ff', 12, 160);
      }

      if (sw.activated) activatedCount++;
    }

    // 8. Unlock Exit Portal when all switches are activated
    if (!level.portal.isOpen && activatedCount === level.switches.length) {
      level.portal.isOpen = true;
      window.ShadowAudio.playPortalOpen();
      triggerShake(6, 0.25);
      spawnParticles(
        level.portal.x + level.portal.width / 2,
        level.portal.y + level.portal.height / 2,
        '#10f5a8',
        26,
        210
      );
    }

    if (level.portal.isOpen) {
      level.portal.openAnim = Math.min(1, level.portal.openAnim + dt * 2.5);
    }

    // 9. Check Player -> Open Portal Victory
    if (level.portal.isOpen && player.intersects(level.portal)) {
      completeLevel();
      return;
    }

    // 10. Smooth Camera Follow
    const desiredCam = clampCamera(player.x + player.width / 2 - VIEW_WIDTH * 0.45);
    cameraX += (desiredCam - cameraX) * Math.min(1, dt * 7.5);

    // 11. Screen shake & particles
    if (shakeTimer > 0) {
      shakeTimer = Math.max(0, shakeTimer - dt);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    syncHUD();
  }

  function syncHUD() {
    if (!level) return;
    const activated = level.switches.filter((s) => s.activated).length;
    window.ShadowUI.updateHUD({
      levelIndex: currentLevelIndex,
      totalLevels: window.ShadowLevels.getCount(),
      levelName: level.name,
      hint: level.hint,
      switchesActivated: activated,
      totalSwitches: level.switches.length,
      portalOpen: level.portal.isOpen,
      score: liveScore,
      elapsedTime,
      timeLimit: level.timeLimit
    });
  }

  // ==================== CANVAS RENDERING ====================
  function drawBackground() {
    // Deep navy -> dark purple sky gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    bgGrad.addColorStop(0, '#050716');
    bgGrad.addColorStop(0.55, '#0e0a2b');
    bgGrad.addColorStop(1, '#1a0b38');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // Parallax neon starfield
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const sx = ((s.x - cameraX * s.parallax) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const alpha = 0.35 + Math.sin(elapsedTime * 2 + s.twinkle) * 0.25;
      ctx.fillStyle = i % 3 === 0 ? `rgba(0, 240, 255, ${alpha})` : `rgba(216, 180, 254, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle futuristic perspective grid
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
    ctx.lineWidth = 1;
    const gridSize = 60;
    const offsetX = -(cameraX * 0.4) % gridSize;
    for (let gx = offsetX; gx < VIEW_WIDTH; gx += gridSize) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, VIEW_HEIGHT);
      ctx.stroke();
    }
    for (let gy = 0; gy < VIEW_HEIGHT; gy += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(VIEW_WIDTH, gy);
      ctx.stroke();
    }
    ctx.restore();

    // Rift mirror connection line between Player and Shadow
    const pCx = player.x + player.width / 2 - cameraX;
    const pCy = player.y + player.height / 2;
    const sCx = shadow.x + shadow.width / 2 - cameraX;
    const sCy = shadow.y + shadow.height / 2;
    ctx.save();
    const tetherGrad = ctx.createLinearGradient(pCx, pCy, sCx, sCy);
    tetherGrad.addColorStop(0, 'rgba(192, 38, 211, 0.24)');
    tetherGrad.addColorStop(0.5, 'rgba(99, 102, 241, 0.08)');
    tetherGrad.addColorStop(1, 'rgba(0, 240, 255, 0.24)');
    ctx.strokeStyle = tetherGrad;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(pCx, pCy);
    ctx.lineTo(sCx, sCy);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlatforms() {
    for (let i = 0; i < level.platforms.length; i++) {
      const p = level.platforms[i];
      const dx = p.x - cameraX;
      if (dx + p.w < -40 || dx > VIEW_WIDTH + 40) continue;

      const isMoving = Boolean(p.moveType);

      // Draw motion guide track for moving platforms
      if (isMoving) {
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.18)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        if (p.moveType === 'horizontal') {
          const x1 = p.baseX - cameraX + p.w / 2;
          const x2 = p.baseX + p.rangeX - cameraX + p.w / 2;
          ctx.moveTo(x1, p.y + p.h / 2);
          ctx.lineTo(x2, p.y + p.h / 2);
        } else {
          const y1 = p.baseY + p.h / 2;
          const y2 = p.baseY + p.rangeY + p.h / 2;
          ctx.moveTo(dx + p.w / 2, y1);
          ctx.lineTo(dx + p.w / 2, y2);
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      // Platform body gradient
      const fillGrad = ctx.createLinearGradient(dx, p.y, dx, p.y + p.h);
      fillGrad.addColorStop(0, isMoving ? '#172554' : '#1b1342');
      fillGrad.addColorStop(1, '#090b1e');
      ctx.fillStyle = fillGrad;
      ctx.beginPath();
      ctx.roundRect(dx, p.y, p.w, p.h, 6);
      ctx.fill();

      // Top glowing neon strip
      ctx.shadowColor = isMoving ? '#00f0ff' : '#a855f7';
      ctx.shadowBlur = 12;
      ctx.fillStyle = isMoving ? '#00f0ff' : '#c084fc';
      ctx.fillRect(dx + 2, p.y, p.w - 4, 3.5);

      // Subtle side border
      ctx.shadowBlur = 0;
      ctx.strokeStyle = isMoving ? 'rgba(0, 240, 255, 0.45)' : 'rgba(168, 85, 247, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(dx, p.y, p.w, p.h, 6);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawSpikes() {
    for (let i = 0; i < level.spikes.length; i++) {
      const s = level.spikes[i];
      const dx = s.x - cameraX;
      if (dx + s.w < -20 || dx > VIEW_WIDTH + 20) continue;

      const toothW = 16;
      const count = Math.max(1, Math.floor(s.w / toothW));
      const actualToothW = s.w / count;

      ctx.save();
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#ff2a85';
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 1.2;

      for (let t = 0; t < count; t++) {
        const tx = dx + t * actualToothW;
        ctx.beginPath();
        ctx.moveTo(tx, s.y + s.h);
        ctx.lineTo(tx + actualToothW / 2, s.y);
        ctx.lineTo(tx + actualToothW, s.y + s.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawSwitches() {
    const portalCx = level.portal.x + level.portal.width / 2 - cameraX;
    const portalCy = level.portal.y + level.portal.height / 2;

    for (let i = 0; i < level.switches.length; i++) {
      const sw = level.switches[i];
      const dx = sw.x - cameraX;
      const swCx = dx + sw.width / 2;
      const swCy = sw.y + sw.height / 2;

      // Energy conduit line from switch to portal
      ctx.save();
      ctx.strokeStyle = sw.activated
        ? 'rgba(16, 245, 168, 0.35)'
        : 'rgba(255, 42, 133, 0.16)';
      ctx.lineWidth = sw.activated ? 2.2 : 1.2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(swCx, swCy);
      ctx.lineTo(portalCx, portalCy);
      ctx.stroke();
      ctx.restore();

      if (dx + sw.width < -20 || dx > VIEW_WIDTH + 20) continue;

      ctx.save();
      const color = sw.activated ? '#10f5a8' : '#ff2a85';
      ctx.shadowColor = color;
      ctx.shadowBlur = sw.activated ? 18 : 14 + Math.sin(sw.pulse) * 4;

      // Base socket
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(dx - 3, sw.y + sw.height - 5, sw.width + 6, 5);

      // Glowing pressure plate
      const plateH = sw.activated ? 5 : 10;
      const plateY = sw.y + sw.height - plateH - 3;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(dx, plateY, sw.width, plateH, 4);
      ctx.fill();

      // Label above unactivated switch
      ctx.shadowBlur = 0;
      ctx.font = '700 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = sw.activated ? '#6ee7b7' : '#fbcfe8';
      ctx.fillText(sw.activated ? 'ACTIVE' : 'PINK SWITCH', swCx, sw.y - 8);
      ctx.restore();
    }
  }

  function drawPortal() {
    const p = level.portal;
    const dx = p.x - cameraX;
    if (dx + p.width < -40 || dx > VIEW_WIDTH + 40) return;

    const cx = dx + p.width / 2;
    const cy = p.y + p.height / 2;

    ctx.save();
    if (p.isOpen) {
      // Swirling open dimensional portal
      const glow = 24 + Math.sin(elapsedTime * 5) * 6;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = glow;

      const outerGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 38);
      outerGrad.addColorStop(0, '#ffffff');
      outerGrad.addColorStop(0.35, '#10f5a8');
      outerGrad.addColorStop(0.75, '#00f0ff');
      outerGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');

      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, p.width * 0.62, p.height * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rotating inner energy rings
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, p.width * 0.42, p.height * 0.44, elapsedTime * 2, 0, Math.PI * 1.5);
      ctx.stroke();

      ctx.font = '800 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText('EXIT OPEN', cx, p.y - 10);
    } else {
      // Locked inactive portal frame
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, p.width * 0.44, p.height * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, p.width * 0.38, p.height * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '700 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde68a';
      ctx.fillText('LOCKED', cx, p.y - 10);
    }
    ctx.restore();
  }

  function drawParticles() {
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(pt.x - cameraX, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawOffscreenIndicators() {
    const markers = [
      { x: shadow.x + shadow.width / 2, y: shadow.y + 18, color: '#00f0ff', label: 'SHADOW' }
    ];

    level.switches.forEach((sw) => {
      if (!sw.activated) {
        markers.push({ x: sw.x + sw.width / 2, y: sw.y, color: '#ff2a85', label: 'SWITCH' });
      }
    });

    if (level.portal.isOpen) {
      markers.push({
        x: level.portal.x + level.portal.width / 2,
        y: level.portal.y + 20,
        color: '#10f5a8',
        label: 'PORTAL'
      });
    }

    markers.forEach((m) => {
      const screenX = m.x - cameraX;
      if (screenX >= 12 && screenX <= VIEW_WIDTH - 12) return;

      const isLeft = screenX < 12;
      const badgeX = isLeft ? 54 : VIEW_WIDTH - 54;
      const badgeY = Math.max(40, Math.min(VIEW_HEIGHT - 40, m.y));

      ctx.save();
      ctx.fillStyle = 'rgba(8, 12, 32, 0.88)';
      ctx.strokeStyle = m.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(badgeX - 42, badgeY - 13, 84, 26, 13);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = m.color;
      ctx.font = '800 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isLeft ? `◀ ${m.label}` : `${m.label} ▶`, badgeX, badgeY + 0.5);
      ctx.restore();
    });
  }

  function render() {
    if (!level) return;

    ctx.save();
    if (shakeTimer > 0) {
      const sx = (Math.random() * 2 - 1) * shakeIntensity;
      const sy = (Math.random() * 2 - 1) * shakeIntensity;
      ctx.translate(sx, sy);
    }

    drawBackground();
    drawPlatforms();
    drawSpikes();
    drawSwitches();
    drawPortal();
    shadow.draw(ctx, cameraX);
    player.draw(ctx, cameraX);
    drawParticles();
    drawOffscreenIndicators();

    ctx.restore();
  }

  function loop(now) {
    const frameDt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (state === 'playing') {
      accumulator += frameDt;
      while (accumulator >= FIXED_DT) {
        stepPhysics(FIXED_DT);
        if (state !== 'playing') break;
        accumulator -= FIXED_DT;
      }
    }

    if (level && state !== 'menu') {
      render();
    }

    if (state === 'victory' || state === 'menu') {
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(loop);
  }

  // ==================== KEYBOARD INPUT ====================
  function onKeyDown(e) {
    const blockedKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'];
    if (blockedKeys.includes(e.code) && state !== 'menu') {
      e.preventDefault();
    }

    if (e.code === 'Escape') {
      if (state === 'playing' || state === 'paused') {
        e.preventDefault();
        togglePause();
      }
      return;
    }

    if (e.code === 'KeyR') {
      if (state === 'playing' || state === 'paused' || state === 'gameover') {
        e.preventDefault();
        restartLevel();
      }
      return;
    }

    if (state !== 'playing') return;

    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = true;
    }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = true;
    }
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      if (!keys.jumpHeld) {
        keys.jumpQueued = true;
      }
      keys.jumpHeld = true;
    }
  }

  function onKeyUp(e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = false;
    }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = false;
    }
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      keys.jumpHeld = false;
    }
  }

  function init() {
    generateBackdropStars();
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', resetKeys);
    window.ShadowUI.init();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    startLevel,
    restartLevel,
    nextLevel,
    pauseGame,
    resumeGame,
    togglePause,
    exitToMenu,
    // Exposed read-only snapshot for automated QA verification
    getDebugState: () => ({
      state,
      levelIndex: currentLevelIndex,
      levelId: level ? level.id : null,
      player: player ? { x: player.x, y: player.y, vx: player.vx, vy: player.vy, onGround: player.onGround } : null,
      shadow: shadow ? { x: shadow.x, y: shadow.y, vx: shadow.vx, vy: shadow.vy, onGround: shadow.onGround } : null,
      switches: level ? level.switches.map((s) => ({ id: s.id, x: s.x, y: s.y, activated: s.activated })) : [],
      portal: level ? { ...level.portal } : null,
      elapsedTime,
      liveScore
    })
  };
})();
