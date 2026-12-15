// 한국어 음성 안내 (기기에 들어 있는 TTS 사용, 기기의 한국어 음성 설정에 따라 달라져요)
let koVoice = null;

function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const voices = speechSynthesis.getVoices();
  const ko = voices.filter((v) => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith('ko'));
  // Prefer local, higher-quality Korean voices when available.
  koVoice =
    ko.find((v) => v.localService && /premium|enhanced|고품질|프리미엄/i.test(v.name)) ||
    ko.find((v) => /yuna|유나|sora|female|여/i.test(v.name)) ||
    ko.find((v) => /google/i.test(v.name)) ||
    ko[0] ||
    null;
}

if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

let recent = '',
  spokenAt = -Infinity;
export function speak(text, { interrupt = true } = {}) {
  if (!('speechSynthesis' in window)) return;
  try {
    const now = performance.now();
    if (text === recent && now - spokenAt < 480 && speechSynthesis.speaking) return;
    recent = text;
    spokenAt = now;
    if (interrupt) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    if (koVoice) u.voice = koVoice;
    u.rate = text.length > 24 ? 0.93 : 0.96;
    u.pitch = 1.05;
    speechSynthesis.speak(u);
  } catch {
    /* 음성이 안 되면 조용히 넘어가요 */
  }
}

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}
