// 짧은 효과음 (파일 없이 WebAudio로 만들어요)
let ctx = null;

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() {
  const c = ac();
  if (!c) return;
  // iOS는 첫 터치 때 소리를 한 번 내야 이후에 소리가 나요
  const b = c.createBuffer(1, 1, 22050);
  const s = c.createBufferSource();
  s.buffer = b;
  s.connect(c.destination);
  s.start(0);
}

function tone(freq, dur, type = 'sine', when = 0, vol = 0.12) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  tap() {
    tone(520, 0.08, 'triangle');
  },
  pop() {
    tone(660, 0.1);
    tone(990, 0.12, 'sine', 0.05);
  },
  drop() {
    tone(880, 0.08, 'triangle');
    tone(1320, 0.1, 'triangle', 0.06);
  },
  sparkle() {
    [1200, 1500, 1800, 2100].forEach((f, i) => tone(f, 0.12, 'sine', i * 0.04, 0.06));
  },
  yay() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', i * 0.11));
  },
  swish() {
    tone(300, 0.15, 'sine', 0, 0.08);
    tone(500, 0.12, 'sine', 0.05, 0.06);
  },
  snip() {
    tone(2400, 0.04, 'square', 0, 0.04);
    tone(1800, 0.05, 'square', 0.06, 0.04);
  },
  whoosh() {
    noise(0.25, 0.06, 900);
  },
  clap() {
    for (let i = 0; i < 8; i++) noise(0.08, 0.12, 2000, i * 0.12 + Math.random() * 0.04);
  },
  fanfare() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', i * 0.13, 0.1));
  },
};

function noise(dur, vol, freq, when = 0) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = c.createBufferSource();
  s.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = vol;
  s.connect(f).connect(g).connect(c.destination);
  s.start(t);
}
