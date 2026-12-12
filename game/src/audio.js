// Synthesized WebAudio sounds — no audio files, nothing loaded.
// The context is created lazily on the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, delay = 0) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export function playSound(name) {
  if (muted) return;
  switch (name) {
    case "card":
      tone(520, 0.09, "triangle", 0.08, 760);
      break;
    case "hit":
      noiseBurst(0.12, 0.14);
      tone(160, 0.12, "square", 0.05, 80);
      break;
    case "bigHit":
      noiseBurst(0.22, 0.2);
      tone(110, 0.25, "sawtooth", 0.08, 55);
      break;
    case "block":
      tone(340, 0.1, "triangle", 0.1, 300);
      tone(510, 0.12, "triangle", 0.06, 470, 0.03);
      break;
    case "ember":
      noiseBurst(0.3, 0.06);
      tone(880, 0.25, "sine", 0.04, 1320);
      break;
    case "draw":
      tone(700, 0.06, "sine", 0.04, 900);
      break;
    case "gold":
      tone(1320, 0.09, "sine", 0.07);
      tone(1760, 0.14, "sine", 0.07, null, 0.07);
      break;
    case "heal":
      tone(523, 0.18, "sine", 0.07);
      tone(784, 0.24, "sine", 0.07, null, 0.1);
      break;
    case "victory":
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, "triangle", 0.09, null, i * 0.13));
      break;
    case "defeat":
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, "triangle", 0.09, null, i * 0.16));
      break;
    case "click":
      tone(640, 0.05, "sine", 0.05);
      break;
    default:
      break;
  }
}
