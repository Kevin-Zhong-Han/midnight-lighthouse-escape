// Procedural WebAudio sound effects and storm ocean ambience. Zero external audio files.

export function createAudioEngine() {
  let ctx = null;
  let master = null;
  let oceanGain = null;
  let noiseBuffer = null;
  let started = false;
  let muted = false;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.7;
    master.connect(ctx.destination);

    // Build reusable 3-second noise buffer for waves, drawer scrape, and iron door.
    const length = ctx.sampleRate * 3;
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 2.8;
    }
    return ctx;
  }

  function startOceanAmbience() {
    const ac = ensureContext();
    if (!ac || started || !noiseBuffer) return;
    started = true;

    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.8;

    // Gentle wave swell LFO modulating filter & gain.
    const lfo = ac.createOscillator();
    const lfoFilterGain = ac.createGain();
    lfo.frequency.value = 0.14;
    lfoFilterGain.gain.value = 180;
    lfo.connect(lfoFilterGain);
    lfoFilterGain.connect(filter.frequency);

    oceanGain = ac.createGain();
    oceanGain.gain.value = 0.22;

    const lfoAmp = ac.createGain();
    lfoAmp.gain.value = 0.09;
    lfo.connect(lfoAmp);
    lfoAmp.connect(oceanGain.gain);

    src.connect(filter);
    filter.connect(oceanGain);
    oceanGain.connect(master);
    src.start();
    lfo.start();
  }

  function tone(freq, endFreq, duration, type = 'triangle', volume = 0.22, delay = 0) {
    const ac = ensureContext();
    if (!ac || muted) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function burstNoise(duration, filterType, freq, volume = 0.2, delay = 0) {
    const ac = ensureContext();
    if (!ac || muted || !noiseBuffer) return;
    const now = ac.currentTime + delay;
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, now);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(now);
    src.stop(now + duration + 0.04);
  }

  return {
    unlock() {
      startOceanAmbience();
    },
    setMuted(next) {
      muted = next;
      if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.7, ctx.currentTime, 0.03);
    },
    isMuted() {
      return muted;
    },
    playKey() {
      tone(1180, 1420, 0.09, 'triangle', 0.16, 0);
      tone(1760, 1520, 0.14, 'sine', 0.14, 0.06);
      tone(980, 740, 0.08, 'square', 0.06, 0.11);
    },
    playPickup() {
      tone(523.25, 523.25, 0.14, 'triangle', 0.18, 0);
      tone(659.25, 659.25, 0.16, 'triangle', 0.18, 0.07);
      tone(783.99, 1046.5, 0.28, 'sine', 0.2, 0.14);
    },
    playDrawer() {
      burstNoise(0.36, 'bandpass', 240, 0.28, 0);
      tone(120, 82, 0.18, 'triangle', 0.22, 0.28);
    },
    playScrewdriver() {
      tone(620, 460, 0.07, 'square', 0.08, 0);
      tone(680, 510, 0.07, 'square', 0.08, 0.1);
      tone(740, 550, 0.08, 'square', 0.08, 0.2);
      burstNoise(0.18, 'highpass', 1100, 0.12, 0.29);
      tone(920, 420, 0.22, 'triangle', 0.14, 0.31);
    },
    playKeypadBeep(digit) {
      const idx = Number.parseInt(digit, 10) || 0;
      const freq = 420 + idx * 42;
      tone(freq, freq * 1.03, 0.09, 'sine', 0.16, 0);
    },
    playKeypadError() {
      tone(190, 145, 0.16, 'sawtooth', 0.14, 0);
      tone(160, 115, 0.22, 'sawtooth', 0.14, 0.14);
    },
    playSafeOpen() {
      burstNoise(0.24, 'bandpass', 420, 0.26, 0);
      tone(140, 95, 0.26, 'triangle', 0.24, 0.05);
      tone(392, 392, 0.18, 'triangle', 0.16, 0.2);
      tone(523.25, 523.25, 0.22, 'triangle', 0.18, 0.3);
      tone(659.25, 783.99, 0.4, 'sine', 0.22, 0.42);
    },
    playGearTurn() {
      burstNoise(0.14, 'bandpass', 640, 0.16, 0);
      tone(220, 165, 0.08, 'square', 0.09, 0);
      tone(290, 210, 0.09, 'square', 0.08, 0.09);
      tone(360, 260, 0.1, 'triangle', 0.14, 0.18);
    },
    playDialTurn() {
      tone(310, 210, 0.06, 'triangle', 0.16, 0);
      tone(620, 480, 0.04, 'sine', 0.08, 0.02);
    },
    playDoorOpen() {
      burstNoise(1.2, 'lowpass', 260, 0.34, 0);
      tone(88, 52, 0.9, 'sawtooth', 0.16, 0);
      tone(130.8, 196, 0.6, 'triangle', 0.14, 0.35);
      tone(261.63, 261.63, 0.7, 'sine', 0.18, 0.65);
      tone(329.63, 329.63, 0.8, 'sine', 0.16, 0.8);
      tone(392.0, 523.25, 1.1, 'triangle', 0.2, 0.95);
    },
    playThunder() {
      burstNoise(0.95, 'lowpass', 170, 0.16, 0.12);
    },
    playGentleFail() {
      tone(210, 175, 0.1, 'triangle', 0.11, 0);
    },
  };
}
