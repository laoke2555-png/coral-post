// audio.js — tiny WebAudio synth for The Coral Post.
// No audio files: every blip, chime and fanfare is a few oscillators.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

// One soft sine note with a gentle attack and a long glassy decay.
function note(freq, delay, dur, gain = 0.16, type = 'sine') {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A rising bubble-pop when a difference is found; pitch climbs with streak.
export function playFind(streak = 0) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  note(base, 0, 0.35, 0.18);
  note(base * 1.5, 0.07, 0.45, 0.15);
  note(base * 2, 0.14, 0.55, 0.1);
}

// A dull low thud for a misclick.
export function playMiss() {
  note(150, 0, 0.28, 0.16, 'triangle');
  note(104, 0.05, 0.34, 0.13, 'triangle');
}

// A sonar ping for the hint.
export function playHint() {
  note(1180, 0, 0.7, 0.1);
  note(1180, 0.28, 0.7, 0.06);
}

export function playClick() {
  note(880, 0, 0.12, 0.07);
}

// A little harbour fanfare when a scene is cleared.
export function playWin() {
  const line = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  line.forEach((f, i) => note(f, i * 0.13, 0.7, 0.15));
  note(1318.5, line.length * 0.13, 1.1, 0.14);
  note(523.25, line.length * 0.13, 1.1, 0.08);
}
