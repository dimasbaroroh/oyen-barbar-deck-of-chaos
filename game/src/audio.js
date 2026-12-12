// Tiny WebAudio sound effects, generated at runtime — no audio files.
let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip(freq, dur, type = 'sine', vol = 0.12) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function playClick() {
  blip(660, 0.07, 'triangle', 0.08);
}

export function playAttack() {
  blip(180, 0.15, 'sawtooth', 0.14);
  setTimeout(() => blip(90, 0.2, 'square', 0.1), 60);
}

export function playBlock() {
  blip(320, 0.12, 'sine', 0.1);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.25, 'triangle', 0.12), i * 110));
}

export function playLose() {
  [400, 320, 240, 160].forEach((f, i) => setTimeout(() => blip(f, 0.3, 'sawtooth', 0.08), i * 130));
}

export function playHeal() {
  blip(880, 0.2, 'sine', 0.1);
  setTimeout(() => blip(1175, 0.25, 'sine', 0.1), 90);
}
