// ============================================
// DALYFLIX Sound Engine
// Netflix-inspired sonification with Web Audio API
// ============================================

const SoundEngine = (() => {
  let audioCtx = null;
  let enabled = true;
  let masterGain = null;
  let taDumBuffer = null;

  function getCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.3;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function getMaster() {
    getCtx();
    return masterGain;
  }

  async function loadTaDumBuffer() {
    if (taDumBuffer) return taDumBuffer;
    try {
      const ctx = getCtx();
      const response = await fetch('assets/audio/netflix_intro.mp3');
      if (!response.ok) throw new Error('Failed to fetch netflix_intro.mp3');
      const arrayBuffer = await response.arrayBuffer();
      taDumBuffer = await new Promise((resolve, reject) => {
        ctx.decodeAudioData(arrayBuffer, resolve, reject);
      });
      return taDumBuffer;
    } catch (err) {
      console.warn('Error preloading Netflix intro MP3, falling back to standard HTML5 audio:', err);
      return null;
    }
  }

  // ── Ta-Dum (Netflix intro sound) ──
  async function playTaDum() {
    if (!enabled) return;
    const ctx = getCtx();
    const master = getMaster();
    const now = ctx.currentTime;

    // 1. Intentar reproducir el MP3 real pre-cargado a través de Web Audio API (para control de volumen preciso)
    if (taDumBuffer) {
      try {
        const source = ctx.createBufferSource();
        source.buffer = taDumBuffer;
        source.connect(master);
        source.start(now);
        return;
      } catch (e) {
        console.error('Error al reproducir el búfer de Netflix Intro:', e);
      }
    }

    // 2. Primer Fallback: Reproducción instantánea con Audio de HTML5 nativo
    try {
      const audio = new Audio('assets/audio/netflix_intro.mp3');
      audio.volume = masterGain ? masterGain.gain.value : 0.3;
      audio.play();
      return;
    } catch (e) {
      console.warn('La reproducción nativa HTML5 falló, recurriendo al sintetizador Web Audio:', e);
    }

    // 3. Segundo Fallback: Sintetizador Web Audio (osciladores) si falla la carga del archivo
    // Deep bass note
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(65, now);
    bassOsc.frequency.exponentialRampToValueAtTime(55, now + 0.6);
    bassGain.gain.setValueAtTime(0.6, now);
    bassGain.gain.exponentialRampToValueAtTime(0.01, now + 1.5);
    bassOsc.connect(bassGain);
    bassGain.connect(master);
    bassOsc.start(now);
    bassOsc.stop(now + 1.5);

    // Mid tone hit
    const midOsc = ctx.createOscillator();
    const midGain = ctx.createGain();
    midOsc.type = 'triangle';
    midOsc.frequency.setValueAtTime(220, now + 0.05);
    midGain.gain.setValueAtTime(0.4, now + 0.05);
    midGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
    midOsc.connect(midGain);
    midGain.connect(master);
    midOsc.start(now + 0.05);
    midOsc.stop(now + 0.8);

    // High sparkle
    const highOsc = ctx.createOscillator();
    const highGain = ctx.createGain();
    highOsc.type = 'sine';
    highOsc.frequency.setValueAtTime(880, now + 0.1);
    highOsc.frequency.exponentialRampToValueAtTime(660, now + 0.5);
    highGain.gain.setValueAtTime(0.15, now + 0.1);
    highGain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);
    highOsc.connect(highGain);
    highGain.connect(master);
    highOsc.start(now + 0.1);
    highOsc.stop(now + 0.7);

    // Second hit (the "dum")
    const bass2 = ctx.createOscillator();
    const bass2Gain = ctx.createGain();
    bass2.type = 'sine';
    bass2.frequency.setValueAtTime(75, now + 0.8);
    bass2.frequency.exponentialRampToValueAtTime(50, now + 2.0);
    bass2Gain.gain.setValueAtTime(0.5, now + 0.8);
    bass2Gain.gain.exponentialRampToValueAtTime(0.01, now + 2.5);
    bass2.connect(bass2Gain);
    bass2Gain.connect(master);
    bass2.start(now + 0.8);
    bass2.stop(now + 2.5);

    const mid2 = ctx.createOscillator();
    const mid2Gain = ctx.createGain();
    mid2.type = 'triangle';
    mid2.frequency.setValueAtTime(196, now + 0.85);
    mid2Gain.gain.setValueAtTime(0.35, now + 0.85);
    mid2Gain.gain.exponentialRampToValueAtTime(0.01, now + 1.8);
    mid2.connect(mid2Gain);
    mid2Gain.connect(master);
    mid2.start(now + 0.85);
    mid2.stop(now + 1.8);

    // Sub bass rumble
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(35, now);
    subGain.gain.setValueAtTime(0.3, now);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 2.5);
    subOsc.connect(subGain);
    subGain.connect(master);
    subOsc.start(now);
    subOsc.stop(now + 2.5);
  }

  // ── Hover Sound ──
  function playHover() {
    if (!enabled) return;
    const ctx = getCtx();
    const master = getMaster();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.06);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // ── Click Sound ──
  function playClick() {
    if (!enabled) return;
    const ctx = getCtx();
    const master = getMaster();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // ── Navigation Whoosh ──
  function playWhoosh() {
    if (!enabled) return;
    const ctx = getCtx();
    const master = getMaster();
    const now = ctx.currentTime;

    // Filtered noise sweep
    const bufferSize = ctx.sampleRate * 0.2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(500, now);
    filter.frequency.exponentialRampToValueAtTime(3000, now + 0.1);
    filter.frequency.exponentialRampToValueAtTime(800, now + 0.2);
    filter.Q.value = 2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start(now);
  }

  // ── Achievement / Completion Sound ──
  function playAchievement() {
    if (!enabled) return;
    const ctx = getCtx();
    const master = getMaster();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 E5 G5 C6

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + i * 0.12;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  // ── Error Sound ──
  function playError() {
    if (!enabled) return;
    const ctx = getCtx();
    const master = getMaster();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.3);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  // ── Notification Ping ──
  function playNotification() {
    if (!enabled) return;
    const ctx = getCtx();
    const master = getMaster();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.15);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.2);

    // Second ping
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1400, now + 0.15);
    gain2.gain.setValueAtTime(0.08, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc2.connect(gain2);
    gain2.connect(master);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.35);
  }

  // ── Toggle Sound ──
  function playToggle() {
    if (!enabled) return;
    const ctx = getCtx();
    const master = getMaster();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(500, now);
    osc.frequency.exponentialRampToValueAtTime(700, now + 0.05);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // ── Set Enabled ──
  function setEnabled(val) {
    enabled = val;
  }

  function isEnabled() {
    return enabled;
  }

  // ── Init: unlock audio context on first user interaction ──
  function init() {
    const unlock = () => {
      getCtx();
      loadTaDumBuffer(); // Iniciar pre-carga del MP3 de Netflix Intro al primer clic
      document.removeEventListener('click', unlock);
      document.removeEventListener('keydown', unlock);
      document.removeEventListener('touchstart', unlock);
    };
    document.addEventListener('click', unlock);
    document.addEventListener('keydown', unlock);
    document.addEventListener('touchstart', unlock);
  }

  return {
    init,
    playTaDum,
    playHover,
    playClick,
    playWhoosh,
    playAchievement,
    playError,
    playNotification,
    playToggle,
    setEnabled,
    isEnabled
  };
})();

export default SoundEngine;
