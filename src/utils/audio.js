// Pure Web Audio API Sound & Ambient Focus Generator (Zero external dependencies)

let audioCtx = null;
let ambientNodes = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a soothing, rich harmonic bell chime when a Pomodoro / study block completes
 */
export function playChimeSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    
    // Create master gain
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.3, now);
    masterGain.connect(ctx.destination);

    // Fundamental + overtones for Tibetan singing bowl / meditation chime effect
    const frequencies = [528, 1056, 1584, 2112]; // Solfeggio 528Hz DNA/transformation tone
    const decays = [2.2, 1.6, 1.2, 0.8];
    const amplitudes = [0.4, 0.25, 0.15, 0.08];

    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(amplitudes[idx], now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decays[idx]);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      osc.stop(now + decays[idx]);
    });
  } catch (err) {
    console.warn("Could not play audio chime:", err);
  }
}

/**
 * Play an attention-grabbing warning alert sound when distraction (phone/absence) occurs
 */
export function playDistractionAlertSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    
    // Pulsing electronic alarm beeps
    [0, 0.16, 0.32].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, now + delay);
      osc.frequency.exponentialRampToValueAtTime(587.33, now + delay + 0.11);

      gain.gain.setValueAtTime(0.28, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.13);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + delay);
      osc.stop(now + delay + 0.14);
    });
  } catch (err) {
    console.warn("Could not play distraction alert sound:", err);
  }
}

/**
 * Play a short subtle tick or click
 */
export function playClickSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.05);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.06);
  } catch (e) {
    // ignore
  }
}

/**
 * Stop any active ambient background noise
 */
export function stopAmbientSound() {
  if (ambientNodes) {
    try {
      if (ambientNodes.gainNode && audioCtx) {
        ambientNodes.gainNode.gain.setTargetAtTime(0.001, audioCtx.currentTime, 0.2);
        setTimeout(() => {
          if (ambientNodes) {
            ambientNodes.sources.forEach(src => {
              try { src.stop(); } catch (e) {}
            });
            ambientNodes = null;
          }
        }, 300);
      }
    } catch (e) {
      ambientNodes = null;
    }
  }
}

/**
 * Generate synthetic ambient sounds: 'white', 'rain', 'binaural'
 */
export function startAmbientSound(type, volume = 0.2) {
  stopAmbientSound();

  const ctx = getAudioContext();
  if (!ctx) return;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume), ctx.currentTime + 0.5);
  masterGain.connect(ctx.destination);

  const sources = [];

  if (type === 'white' || type === 'rain') {
    // Generate 5-second noise buffer and loop it
    const bufferSize = ctx.sampleRate * 5;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'rain') {
        // Brown/Pink filtered noise simulation (rain droplet soundscape)
        lastOut = (lastOut + (0.02 * white)) / 1.02;
        output[i] = lastOut * 3.5;
      } else {
        // Soft white noise
        output[i] = white * 0.15;
      }
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Filter to soften the hiss
    const filter = ctx.createBiquadFilter();
    filter.type = type === 'rain' ? 'lowpass' : 'bandpass';
    filter.frequency.setValueAtTime(type === 'rain' ? 800 : 1200, ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(masterGain);

    whiteNoise.start();
    sources.push(whiteNoise);
  } else if (type === 'binaural') {
    // Binaural Alpha waves (e.g. 210Hz Left, 220Hz Right -> 10Hz Alpha beat for learning focus)
    const merger = ctx.createChannelMerger(2);

    const oscL = ctx.createOscillator();
    oscL.type = 'sine';
    oscL.frequency.setValueAtTime(216, ctx.currentTime);

    const oscR = ctx.createOscillator();
    oscR.type = 'sine';
    oscR.frequency.setValueAtTime(226, ctx.currentTime);

    const gainL = ctx.createGain();
    gainL.gain.setValueAtTime(0.12, ctx.currentTime);
    const gainR = ctx.createGain();
    gainR.gain.setValueAtTime(0.12, ctx.currentTime);

    oscL.connect(gainL);
    oscR.connect(gainR);

    gainL.connect(merger, 0, 0);
    gainR.connect(merger, 0, 1);

    merger.connect(masterGain);

    oscL.start();
    oscR.start();
    sources.push(oscL, oscR);
  }

  ambientNodes = { sources, gainNode: masterGain };
}
