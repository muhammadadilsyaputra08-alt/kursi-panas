// Efek suara sintetis (WebAudio). Tidak memerlukan file audio.
let ctx = null; let on = true;
try { on = localStorage.getItem('kp_sound') !== '0'; } catch (e) { /* abaikan */ }
export const soundOn = () => on;
export function setSound(v) { on = v; try { localStorage.setItem('kp_sound', v ? '1' : '0'); } catch (e) { /* abaikan */ } }
function ac() { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); } if (ctx?.state === 'suspended') ctx.resume(); return ctx; }
function tone(f, d, type = 'sine', v = 0.12, t0 = 0, slide = 0) {
  const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); const t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, v = 0.1, t0 = 0, hp = 1500) {
  const a = ac(); if (!a) return; const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; const g = a.createGain(); g.gain.value = v;
  s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0);
}
export function sfx(name) {
  if (!on) return;
  try {
    if (name === 'tap') tone(620, 0.06, 'triangle', 0.06);
    else if (name === 'paper') noise(0.18, 0.08, 0, 2500);
    else if (name === 'stamp') { tone(120, 0.18, 'square', 0.16, 0, -60); noise(0.08, 0.14, 0, 400); }
    else if (name === 'notif') { tone(880, 0.12, 'sine', 0.1); tone(1175, 0.18, 'sine', 0.1, 0.1); }
    else if (name === 'coin') { tone(988, 0.08, 'square', 0.06); tone(1319, 0.2, 'square', 0.06, 0.07); }
    else if (name === 'bad') { tone(220, 0.25, 'sawtooth', 0.08, 0, -80); }
    else if (name === 'door') { noise(0.12, 0.12, 0, 300); tone(90, 0.12, 'sine', 0.12); }
    else if (name === 'good') { tone(523, 0.1, 'triangle', 0.09); tone(659, 0.1, 'triangle', 0.09, 0.09); tone(784, 0.22, 'triangle', 0.09, 0.18); }
  } catch (e) { /* abaikan */ }
}
