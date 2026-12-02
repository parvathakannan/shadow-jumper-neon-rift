/**
 * ui.js
 * Manages screen navigation, localStorage save progress, HUD updates,
 * settings toggles, level selection grid, overlays, and menu ambient canvas.
 */

window.ShadowUI = (function () {
  const PROGRESS_KEY = 'shadow_jumper_progress_v1';

  const screens = {
    menu: document.getElementById('screen-menu'),
    levels: document.getElementById('screen-levels'),
    howto: document.getElementById('screen-howto'),
    settings: document.getElementById('screen-settings'),
    game: document.getElementById('screen-game')
  };

  const overlays = {
    pause: document.getElementById('overlay-pause'),
    gameover: document.getElementById('overlay-gameover'),
    complete: document.getElementById('overlay-complete'),
    victory: document.getElementById('overlay-victory')
  };

  let progress = {
    unlockedLevel: 1,
    bestScores: {},
    bestTimes: {},
    screenShake: true
  };

  let resetConfirmPending = false;
  let resetConfirmTimer = null;

  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        progress.unlockedLevel = Math.max(1, Number(parsed.unlockedLevel) || 1);
        progress.bestScores = parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {};
        progress.bestTimes = parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {};
        if (typeof parsed.screenShake === 'boolean') {
          progress.screenShake = parsed.screenShake;
        }
      }
    } catch (_) {
      // Fallback to default progress
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch (_) {
      // Ignore storage write errors
    }
  }

  function recordLevelWin(levelId, score, elapsedSeconds) {
    const totalLevels = window.ShadowLevels.getCount();
    if (levelId >= progress.unlockedLevel && levelId < totalLevels) {
      progress.unlockedLevel = levelId + 1;
    }

    const prevBestScore = progress.bestScores[levelId] || 0;
    if (score > prevBestScore) {
      progress.bestScores[levelId] = score;
    }

    const prevBestTime = progress.bestTimes[levelId];
    if (prevBestTime === undefined || elapsedSeconds < prevBestTime) {
      progress.bestTimes[levelId] = Number(elapsedSeconds.toFixed(2));
    }

    saveProgress();
    refreshMenuStats();
  }

  function getTotalBestScore() {
    return Object.values(progress.bestScores).reduce((sum, val) => sum + (Number(val) || 0), 0);
  }

  function showScreen(name) {
    Object.keys(screens).forEach((key) => {
      if (screens[key]) {
        screens[key].classList.toggle('screen--active', key === name);
      }
    });
    if (name === 'levels') renderLevelSelection();
    if (name === 'menu') refreshMenuStats();
    if (name === 'settings') syncAudioButtons();
  }

  function hideAllOverlays() {
    Object.values(overlays).forEach((el) => {
      if (el) el.classList.remove('is-visible');
    });
  }

  function showOverlay(name) {
    hideAllOverlays();
    if (overlays[name]) {
      overlays[name].classList.add('is-visible');
    }
  }

  function refreshMenuStats() {
    const totalLevels = window.ShadowLevels.getCount();
    const unlocked = Math.min(progress.unlockedLevel, totalLevels);
    const progEl = document.getElementById('menu-progress-text');
    const scoreEl = document.getElementById('menu-total-score');
    if (progEl) progEl.textContent = `${unlocked} / ${totalLevels} Unlocked`;
    if (scoreEl) scoreEl.textContent = `${getTotalBestScore()} PTS`;
  }

  function syncAudioButtons() {
    const musicOn = window.ShadowAudio.isMusicEnabled();
    const sfxOn = window.ShadowAudio.isSfxEnabled();
    const anyOn = window.ShadowAudio.isAnySoundEnabled();

    // Main menu quick sound button
    const menuSoundLabel = document.getElementById('menu-sound-label');
    const menuSoundIcon = document.getElementById('menu-sound-icon');
    if (menuSoundLabel) menuSoundLabel.textContent = `Sound: ${anyOn ? 'ON' : 'OFF'}`;
    if (menuSoundIcon) menuSoundIcon.innerHTML = anyOn ? '&#128266;' : '&#128263;';

    // Settings toggles
    const toggleMusic = document.getElementById('toggle-music');
    const toggleSfx = document.getElementById('toggle-sfx');
    const toggleShake = document.getElementById('toggle-shake');

    if (toggleMusic) {
      toggleMusic.textContent = musicOn ? 'ON' : 'OFF';
      toggleMusic.classList.toggle('is-off', !musicOn);
      toggleMusic.setAttribute('aria-pressed', String(musicOn));
    }
    if (toggleSfx) {
      toggleSfx.textContent = sfxOn ? 'ON' : 'OFF';
      toggleSfx.classList.toggle('is-off', !sfxOn);
      toggleSfx.setAttribute('aria-pressed', String(sfxOn));
    }
    if (toggleShake) {
      toggleShake.textContent = progress.screenShake ? 'ON' : 'OFF';
      toggleShake.classList.toggle('is-off', !progress.screenShake);
      toggleShake.setAttribute('aria-pressed', String(progress.screenShake));
    }

    // HUD & Pause quick buttons
    const hudMusic = document.getElementById('btn-hud-music');
    const hudSfx = document.getElementById('btn-hud-sfx');
    const pauseMusic = document.getElementById('btn-pause-music');
    const pauseSfx = document.getElementById('btn-pause-sfx');

    if (hudMusic) hudMusic.classList.toggle('is-muted', !musicOn);
    if (hudSfx) hudSfx.classList.toggle('is-muted', !sfxOn);
    if (pauseMusic) pauseMusic.textContent = `Music: ${musicOn ? 'ON' : 'OFF'}`;
    if (pauseSfx) pauseSfx.textContent = `SFX: ${sfxOn ? 'ON' : 'OFF'}`;
  }

  function renderLevelSelection() {
    const grid = document.getElementById('levels-grid');
    if (!grid) return;

    const levels = window.ShadowLevels.getAllMeta();
    grid.innerHTML = '';

    levels.forEach((lvl, index) => {
      const unlocked = lvl.id <= progress.unlockedLevel;
      const bestScore = progress.bestScores[lvl.id] || 0;
      const bestTime = progress.bestTimes[lvl.id];

      const card = document.createElement('article');
      card.className = `level-card ${unlocked ? 'level-card--unlocked' : 'level-card--locked'}`;

      const timeTag = lvl.timeLimit ? ` · ${lvl.timeLimit}s Limit` : '';
      card.innerHTML = `
        <div>
          <div class="level-card-top">
            <span class="level-num">SECTOR 0${lvl.id}</span>
            <span class="level-diff">${lvl.difficulty}${timeTag}</span>
          </div>
          <h3 class="level-name" style="margin-top:10px;">${lvl.name}</h3>
          <p class="level-desc" style="margin-top:6px;">${lvl.description}</p>
        </div>
        <div>
          <div class="level-meta">
            <span>BEST: ${bestScore} PTS</span>
            <span>${bestTime !== undefined ? bestTime.toFixed(1) + 's' : '--.-s'}</span>
          </div>
          <button class="btn ${unlocked ? 'btn-primary' : 'btn-ghost'} btn-sm"
                  style="width:100%; margin-top:10px;"
                  type="button"
                  ${unlocked ? '' : 'disabled'}>
            ${unlocked ? '&#9654; Launch Sector' : '&#128274; Locked'}
          </button>
        </div>
      `;

      if (unlocked) {
        const btn = card.querySelector('button');
        btn.addEventListener('click', () => {
          window.ShadowAudio.playClick();
          window.ShadowGame.startLevel(index);
        });
      }

      grid.appendChild(card);
    });
  }

  function formatTime(sec) {
    const clamped = Math.max(0, sec);
    const mins = Math.floor(clamped / 60);
    const secs = Math.floor(clamped % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function updateHUD(state) {
    const {
      levelIndex,
      totalLevels,
      levelName,
      hint,
      switchesActivated,
      totalSwitches,
      portalOpen,
      score,
      elapsedTime,
      timeLimit
    } = state;

    document.getElementById('hud-level-badge').textContent = `LVL ${levelIndex + 1} / ${totalLevels}`;
    document.getElementById('hud-level-name').textContent = levelName;
    document.getElementById('hud-hint').textContent = hint;

    const switchPill = document.getElementById('hud-switch-pill');
    const switchText = document.getElementById('hud-switch-text');
    switchText.textContent = `SWITCH: ${switchesActivated} / ${totalSwitches}`;
    switchPill.classList.toggle('is-active', switchesActivated >= totalSwitches);

    const portalPill = document.getElementById('hud-portal-pill');
    const portalText = document.getElementById('hud-portal-text');
    portalText.textContent = portalOpen ? 'PORTAL OPEN!' : 'PORTAL LOCKED';
    portalPill.classList.toggle('is-active', portalOpen);

    // Objective progress bar: switches represent 80%, portal open 100%
    const pct = totalSwitches > 0
      ? Math.round((switchesActivated / totalSwitches) * 85 + (portalOpen ? 15 : 0))
      : 100;
    document.getElementById('hud-progress-fill').style.width = `${pct}%`;

    document.getElementById('hud-score').textContent = String(score);

    const timerBox = document.getElementById('hud-timer-box');
    const timerLabel = document.getElementById('hud-timer-label');
    const timerVal = document.getElementById('hud-timer');

    if (timeLimit !== null) {
      const remaining = Math.max(0, timeLimit - elapsedTime);
      timerLabel.textContent = 'RIFT TIMER';
      timerVal.textContent = `${remaining.toFixed(1)}s`;
      timerBox.classList.toggle('is-warning', remaining <= 10);
    } else {
      timerLabel.textContent = 'TIME';
      timerVal.textContent = formatTime(elapsedTime);
      timerBox.classList.remove('is-warning');
    }
  }

  function showGameOver(reason) {
    document.getElementById('gameover-reason').textContent = reason;
    showOverlay('gameover');
  }

  function showLevelComplete(levelId, clearTime, score, hasNextLevel) {
    const best = progress.bestScores[levelId] || score;
    document.getElementById('complete-time').textContent = `${clearTime.toFixed(1)}s`;
    document.getElementById('complete-score').textContent = `${score} PTS`;
    document.getElementById('complete-best').textContent = `${best} PTS`;

    const nextBtn = document.getElementById('btn-next-level');
    if (nextBtn) {
      nextBtn.style.display = hasNextLevel ? 'inline-flex' : 'none';
    }
    showOverlay('complete');
  }

  function showVictory(lastScore, completionTime) {
    document.getElementById('victory-time').textContent = `${Number(completionTime || 0).toFixed(1)}s`;
    document.getElementById('victory-last-score').textContent = `${lastScore} PTS`;
    document.getElementById('victory-total-score').textContent = `${getTotalBestScore()} PTS`;
    showOverlay('victory');
  }

  function initMenuParticles() {
    const canvas = document.getElementById('menuBgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const particles = Array.from({ length: 44 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.2,
      vy: 0.015 + Math.random() * 0.035,
      color: Math.random() > 0.5 ? '#00f0ff' : '#c026d3',
      alpha: 0.25 + Math.random() * 0.5
    }));

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.vy * dt;
        if (p.y < -0.02) {
          p.y = 1.02;
          p.x = Math.random();
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x * canvas.width, p.y * canvas.height, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function bindEvents() {
    // Menu Navigation
    document.getElementById('btn-play').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      const startIdx = Math.min(progress.unlockedLevel - 1, window.ShadowLevels.getCount() - 1);
      window.ShadowGame.startLevel(startIdx);
    });

    document.getElementById('btn-levels').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      showScreen('levels');
    });

    document.getElementById('btn-howto').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      showScreen('howto');
    });

    document.getElementById('btn-settings').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      showScreen('settings');
    });

    document.getElementById('btn-menu-sound').addEventListener('click', () => {
      window.ShadowAudio.toggleAllSound();
      window.ShadowAudio.playClick();
      syncAudioButtons();
    });

    // Back buttons
    document.getElementById('btn-levels-back').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      showScreen('menu');
    });
    document.getElementById('btn-howto-back').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      showScreen('menu');
    });
    document.getElementById('btn-settings-back').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      showScreen('menu');
    });

    // Settings toggles
    document.getElementById('toggle-music').addEventListener('click', () => {
      window.ShadowAudio.setMusicEnabled(!window.ShadowAudio.isMusicEnabled());
      window.ShadowAudio.playClick();
      syncAudioButtons();
    });

    document.getElementById('toggle-sfx').addEventListener('click', () => {
      window.ShadowAudio.setSfxEnabled(!window.ShadowAudio.isSfxEnabled());
      window.ShadowAudio.playClick();
      syncAudioButtons();
    });

    document.getElementById('toggle-shake').addEventListener('click', () => {
      progress.screenShake = !progress.screenShake;
      saveProgress();
      window.ShadowAudio.playClick();
      syncAudioButtons();
    });

    const resetBtn = document.getElementById('btn-reset-progress');
    resetBtn.addEventListener('click', () => {
      window.ShadowAudio.playClick();
      if (!resetConfirmPending) {
        resetConfirmPending = true;
        resetBtn.textContent = 'Confirm Reset?';
        clearTimeout(resetConfirmTimer);
        resetConfirmTimer = setTimeout(() => {
          resetConfirmPending = false;
          resetBtn.textContent = 'Reset Data';
        }, 3000);
        return;
      }
      resetConfirmPending = false;
      clearTimeout(resetConfirmTimer);
      progress.unlockedLevel = 1;
      progress.bestScores = {};
      progress.bestTimes = {};
      saveProgress();
      refreshMenuStats();
      resetBtn.textContent = 'Progress Cleared';
      setTimeout(() => {
        resetBtn.textContent = 'Reset Data';
      }, 1500);
    });

    // HUD controls
    document.getElementById('btn-hud-music').addEventListener('click', () => {
      window.ShadowAudio.setMusicEnabled(!window.ShadowAudio.isMusicEnabled());
      window.ShadowAudio.playClick();
      syncAudioButtons();
    });
    document.getElementById('btn-hud-sfx').addEventListener('click', () => {
      window.ShadowAudio.setSfxEnabled(!window.ShadowAudio.isSfxEnabled());
      window.ShadowAudio.playClick();
      syncAudioButtons();
    });
    document.getElementById('btn-hud-restart').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.restartLevel();
    });
    document.getElementById('btn-hud-pause').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.togglePause();
    });

    // Pause Overlay buttons
    document.getElementById('btn-resume').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.resumeGame();
    });
    document.getElementById('btn-pause-restart').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.restartLevel();
    });
    document.getElementById('btn-pause-menu').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.exitToMenu();
    });
    document.getElementById('btn-pause-music').addEventListener('click', () => {
      window.ShadowAudio.setMusicEnabled(!window.ShadowAudio.isMusicEnabled());
      window.ShadowAudio.playClick();
      syncAudioButtons();
    });
    document.getElementById('btn-pause-sfx').addEventListener('click', () => {
      window.ShadowAudio.setSfxEnabled(!window.ShadowAudio.isSfxEnabled());
      window.ShadowAudio.playClick();
      syncAudioButtons();
    });

    // Game Over Overlay buttons
    document.getElementById('btn-gameover-retry').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.restartLevel();
    });
    document.getElementById('btn-gameover-menu').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.exitToMenu();
    });

    // Level Complete Overlay buttons
    document.getElementById('btn-next-level').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.nextLevel();
    });
    document.getElementById('btn-complete-replay').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.restartLevel();
    });
    document.getElementById('btn-complete-menu').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.exitToMenu();
    });

    // Victory Overlay buttons
    document.getElementById('btn-victory-replay').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.startLevel(0);
    });
    document.getElementById('btn-victory-levels').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.exitToMenu('levels');
    });
    document.getElementById('btn-victory-menu').addEventListener('click', () => {
      window.ShadowAudio.playClick();
      window.ShadowGame.exitToMenu();
    });
  }

  function init() {
    loadProgress();
    bindEvents();
    syncAudioButtons();
    refreshMenuStats();
    initMenuParticles();
  }

  return {
    init,
    showScreen,
    showOverlay,
    hideAllOverlays,
    syncAudioButtons,
    updateHUD,
    recordLevelWin,
    showGameOver,
    showLevelComplete,
    showVictory,
    isScreenShakeEnabled: () => progress.screenShake,
    getUnlockedLevel: () => progress.unlockedLevel
  };
})();
