// Tiny synthesized sound: no audio files, everything is oscillators.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  cast: () => noise(0.28, 0.07, 1600),
  plop: () => { tone(320, 0.16, 'sine', 0.14, 90); noise(0.12, 0.06, 700); },
  nibble: () => tone(660, 0.07, 'triangle', 0.06),
  bite: () => { tone(880, 0.12, 'triangle', 0.16); tone(1320, 0.18, 'triangle', 0.14, null, 0.09); },
  hook: () => { noise(0.2, 0.12, 1100); tone(220, 0.2, 'sawtooth', 0.05, 440); },
  reel: () => tone(1400 + Math.random() * 300, 0.03, 'square', 0.025),
  splash: () => noise(0.3, 0.12, 600),
  snap: () => { tone(900, 0.22, 'sawtooth', 0.1, 120); noise(0.15, 0.1, 2000); },
  escape: () => tone(500, 0.35, 'sine', 0.1, 180),
  coin: () => { tone(1180, 0.09, 'triangle', 0.12); tone(1560, 0.16, 'triangle', 0.12, null, 0.08); },
  buy: () => { tone(740, 0.09, 'triangle', 0.12); tone(990, 0.14, 'triangle', 0.12, null, 0.08); },
  denied: () => tone(180, 0.18, 'square', 0.06, 140),
  catchFanfare: (rare) => {
    const notes = rare ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
    notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.13, null, i * 0.11));
  },
};
