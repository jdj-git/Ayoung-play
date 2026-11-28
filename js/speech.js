// 한국어 음성 안내 (기기에 들어 있는 TTS 사용, 인터넷 불필요)
let koVoice = null;

function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const voices = speechSynthesis.getVoices();
  const ko = voices.filter((v) => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith('ko'));
  // 여자 목소리를 먼저 고르고, 없으면 아무 한국어 목소리
  koVoice =
    ko.find((v) => /yuna|유나|sora|female|여/i.test(v.name)) ||
    ko.find((v) => /google/i.test(v.name)) ||
    ko[0] ||
    null;
}

if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

export function speak(text, { interrupt = true } = {}) {
  if (!('speechSynthesis' in window)) return;
  try {
    if (interrupt) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    if (koVoice) u.voice = koVoice;
    u.rate = 0.95;
    u.pitch = 1.2;
    speechSynthesis.speak(u);
  } catch {
    /* 음성이 안 되면 조용히 넘어가요 */
  }
}

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}
