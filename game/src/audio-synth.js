// audio-synth.js — tiny WebAudio synth: plucks, thuds, chimes. No audio assets, no network.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine'; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
  g.gain.setValueAtTime(gain || 0.08, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
function noise(dur, gain, freq) {
  const c = ac(); if (!c) return;
  const len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 900;
  const g = c.createGain(); g.gain.value = gain || 0.12;
  src.connect(f).connect(g).connect(c.destination); src.start();
}
export const sfx = {
  select() { tone(660, .07, 'triangle', .05); },
  move() { noise(.16, .05, 600); },
  hit() { noise(.14, .16, 1200); tone(150, .14, 'square', .06, 70); },
  crit() { noise(.22, .2, 1800); tone(880, .2, 'sawtooth', .05, 220); },
  miss() { noise(.18, .06, 2400); },
  heal() { tone(523, .16, 'sine', .06); setTimeout(() => tone(784, .22, 'sine', .06), 90); },
  fire() { noise(.35, .14, 500); },
  slam() { noise(.4, .22, 300); tone(60, .4, 'sine', .18, 34); },
  coin() { tone(988, .09, 'square', .04); setTimeout(() => tone(1319, .16, 'square', .04), 70); },
  turn() { tone(392, .12, 'triangle', .06); setTimeout(() => tone(523, .16, 'triangle', .06), 100); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .3, 'triangle', .07), i * 130)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, .34, 'triangle', .07), i * 160)); },
};
