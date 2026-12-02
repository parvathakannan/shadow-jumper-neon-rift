/**
 * audio.js
 * Procedural Web Audio API sound effects and synthwave background music engine.
 * Zero external dependencies; starts only after explicit user interaction.
 */

window.ShadowAudio = (function () {
  const STORAGE_KEY = 'shadow_jumper_audio_v1';

  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;

  let musicEnabled = true;
  let sfxEnabled = true;
  let hasStartedGame = false;
  let bgmTimerId = null;
  let bgmStep = 0;

  // Atmospheric dark synthwave progression (Am - F - C - G arpeggiated)
  const BGM_PATTERNS = [
    [220.0, 261.63, 329.63, 440.0, 329.63, 261.63, 392.0, 329.63], // Am
    [174.61, 220.0, 261.63, 349.23, 261.63, 220.0, 329.63, 261.63], // F
    [130.81, 196.0, 261.63, 329.63, 261.63, 196.0, 392.0, 329.63], // C
    [196.0, 246.94, 293.66, 392.0, 293.66, 246.94, 349.23, 293.66]  // G
  ];
  const BASS_ROOTS = [110.0, 87.31, 65.41, 98.0];

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.musicEnabled === 'boolean') musicEnabled = parsed.musicEnabled;
        if (typeof parsed.sfxEnabled === 'boolean') sfxEnabled = parsed.sfxEnabled;
      }
    } catch (_) {
      // Ignore storage read errors in restricted contexts
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ musicEnabled, sfxEnabled }));
    } catch (_) {
      // Ignore storage write errors
    }
  }

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      masterGain = ctx.createGain();
      masterGain.gain.value = 0.85;
      masterGain.connect(ctx.destination);

      musicGain = ctx.createGain();
      musicGain.gain.value = musicEnabled ? 0.24 : 0.0;
      musicGain.connect(masterGain);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = sfxEnabled ? 0.5 : 0.0;
      sfxGain.connect(masterGain);
    }

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, destGain, slideToFreq = null, delay = 0) {
    const audioCtx = ensureContext();
    if (!audioCtx || !destGain) return;

    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(destGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function scheduleBgmStep() {
    if (!musicEnabled || !hasStartedGame || !ctx) return;

    const bar = Math.floor(bgmStep / 8) % BGM_PATTERNS.length;
    const noteIdx = bgmStep % 8;
    const arpFreq = BGM_PATTERNS[bar][noteIdx];

    // Soft pulsing synth arpeggio
    playTone(arpFreq, 0.21, 'triangle', 0.28, musicGain);

    // Warm sub-bass on beat 0 and beat 4 of each bar
    if (noteIdx === 0 || noteIdx === 4) {
      playTone(BASS_ROOTS[bar], 0.45, 'sawtooth', 0.14, musicGain);
    }

    bgmStep = (bgmStep + 1) % (BGM_PATTERNS.length * 8);
  }

  function startMusic() {
    if (!hasStartedGame || !musicEnabled) return;
    ensureContext();
    if (bgmTimerId !== null) return;
    scheduleBgmStep();
    bgmTimerId = window.setInterval(scheduleBgmStep, 230);
  }

  function stopMusic() {
    if (bgmTimerId !== null) {
      clearInterval(bgmTimerId);
      bgmTimerId = null;
    }
  }

  // Called explicitly when the player clicks Play / launches a level
  function markGameStarted() {
    hasStartedGame = true;
    ensureContext();
    if (musicEnabled) {
      startMusic();
    }
  }

  function setMusicEnabled(enabled) {
    musicEnabled = Boolean(enabled);
    saveSettings();
    if (musicGain && ctx) {
      musicGain.gain.setTargetAtTime(musicEnabled ? 0.24 : 0.0, ctx.currentTime, 0.05);
    }
    if (musicEnabled && hasStartedGame) {
      startMusic();
    } else if (!musicEnabled) {
      stopMusic();
    }
  }

  function setSfxEnabled(enabled) {
    sfxEnabled = Boolean(enabled);
    saveSettings();
    if (sfxGain && ctx) {
      sfxGain.gain.setTargetAtTime(sfxEnabled ? 0.5 : 0.0, ctx.currentTime, 0.03);
    }
  }

  function toggleAllSound() {
    const anyOn = musicEnabled || sfxEnabled;
    const next = !anyOn;
    setMusicEnabled(next);
    setSfxEnabled(next);
    return next;
  }

  // ==================== SOUND EFFECTS ====================
  function playClick() {
    if (!sfxEnabled) return;
    playTone(760, 0.055, 'sine', 0.24, sfxGain, 520);
  }

  function playJump() {
    if (!sfxEnabled) return;
    playTone(230, 0.14, 'triangle', 0.34, sfxGain, 590);
    playTone(180, 0.1, 'sine', 0.18, sfxGain, 420, 0.02);
  }

  function playSwitch() {
    if (!sfxEnabled) return;
    playTone(523.25, 0.11, 'sine', 0.36, sfxGain);
    playTone(783.99, 0.18, 'triangle', 0.34, sfxGain, null, 0.08);
  }

  function playPortalOpen() {
    if (!sfxEnabled) return;
    playTone(261.63, 0.22, 'sawtooth', 0.22, sfxGain, 523.25);
    playTone(392.0, 0.28, 'triangle', 0.32, sfxGain, 783.99, 0.09);
    playTone(1046.5, 0.26, 'sine', 0.28, sfxGain, null, 0.18);
  }

  function playLevelComplete() {
    if (!sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      playTone(freq, 0.18, 'triangle', 0.34, sfxGain, null, idx * 0.09);
    });
  }

  function playGameOver() {
    if (!sfxEnabled) return;
    const notes = [349.23, 293.66, 246.94, 164.81];
    notes.forEach((freq, idx) => {
      playTone(freq, 0.19, 'sawtooth', 0.24, sfxGain, freq * 0.85, idx * 0.1);
    });
  }

  loadSettings();

  return {
    isMusicEnabled: () => musicEnabled,
    isSfxEnabled: () => sfxEnabled,
    isAnySoundEnabled: () => musicEnabled || sfxEnabled,
    setMusicEnabled,
    setSfxEnabled,
    toggleAllSound,
    markGameStarted,
    startMusic,
    stopMusic,
    playClick,
    playJump,
    playSwitch,
    playPortalOpen,
    playLevelComplete,
    playGameOver
  };
})();
