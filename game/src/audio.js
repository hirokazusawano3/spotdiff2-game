// audio.js — a pocket synth: no audio files, just WebAudio oscillators
// shaped into the sounds the hunt needs. A two-note chime for a find, a
// brighter arpeggio for a memory mark, a low wooden knock for a miss and
// a soft shimmer when the moonbeam falls. Everything is guarded so a
// browser without audio (or one that has not been touched yet) stays silent.

let context = null;

export function unlockAudio() {
  try {
    if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') context.resume();
  } catch {
    context = null;
  }
}

function tone(freq, at, dur, type, gain) {
  if (!context) return;
  const t0 = context.currentTime + at;
  const osc = context.createOscillator();
  const amp = context.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(context.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function soundFind() {
  tone(1318, 0, 0.22, 'sine', 0.16);
  tone(1760, 0.07, 0.3, 'sine', 0.12);
}

export function soundMemory() {
  tone(1046, 0, 0.2, 'triangle', 0.14);
  tone(1568, 0.06, 0.24, 'triangle', 0.12);
  tone(2093, 0.13, 0.34, 'sine', 0.1);
}

export function soundMiss() {
  tone(196, 0, 0.16, 'square', 0.05);
  tone(147, 0.05, 0.2, 'square', 0.04);
}

export function soundHint() {
  tone(880, 0, 0.4, 'sine', 0.07);
  tone(1108, 0.1, 0.4, 'sine', 0.06);
  tone(1318, 0.2, 0.5, 'sine', 0.05);
}

export function soundClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.4, 'triangle', 0.12));
}
