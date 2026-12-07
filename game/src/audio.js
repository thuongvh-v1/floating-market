// Sound: every sound is synthesized with WebAudio, so the game needs no
// audio files and makes no network request. A soft river ambience loops
// under everything; effects are short oscillator and noise bursts.

let ctx = null;
let muted = false;
let ambience = null;

export function ensureAudio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  if (ctx && !ambience) startAmbience();
  return ctx;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (ambience) ambience.gain.value = muted ? 0 : 0.05;
  const btn = document.getElementById('mute-btn');
  if (btn) btn.classList.toggle('off', muted);
  return muted;
}

function startAmbience() {
  const bufferSize = 2 * ctx.sampleRate;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.value = muted ? 0 : 0.05;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
  ambience = { src, gain };
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol = 0.1, freq = 1200) {
  if (!ctx || muted) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.value = vol;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
}

export function sfx(name) {
  ensureAudio();
  if (!ctx || muted) return;
  switch (name) {
    case 'click': tone(660, 0.07, 'triangle', 0.08); break;
    case 'pick': tone(880, 0.09, 'sine', 0.1); tone(1320, 0.12, 'sine', 0.08, 0.05); break;
    case 'nope': tone(220, 0.16, 'sawtooth', 0.05, 0, 160); break;
    case 'clink': tone(1560, 0.1, 'square', 0.05); tone(2093, 0.14, 'square', 0.04, 0.04); break;
    case 'pour': noiseBurst(0.5, 0.08, 700); break;
    case 'trade': tone(523, 0.12, 'sine', 0.1); tone(659, 0.12, 'sine', 0.1, 0.09); tone(784, 0.2, 'sine', 0.1, 0.18); break;
    case 'happy': tone(740, 0.1, 'sine', 0.09); tone(988, 0.16, 'sine', 0.09, 0.08); break;
    case 'splash': noiseBurst(0.35, 0.09, 500); break;
    case 'engine': {
      for (let i = 0; i < 8; i++) tone(90, 0.12, 'square', 0.09, i * 0.11, 70);
      tone(180, 0.7, 'sawtooth', 0.05, 0.9, 140);
      break;
    }
    case 'win': {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.13));
      tone(1319, 0.6, 'triangle', 0.12, 0.55);
      break;
    }
    default: tone(440, 0.08, 'sine', 0.07);
  }
}
