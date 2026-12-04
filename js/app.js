import { CHILD_NAME, CALL, NAME_I } from './config.js';
import { speak } from './speech.js';
import { sfx, unlockAudio } from './sfx.js';
import { buildLayout, celebrate } from './ui.js';
import { startActivity, stopActivity, markDone, getStats, resetStats } from './stats.js';
import coloring from './activities/coloring.js';
import cake from './activities/cake.js';
import puppy from './activities/puppy.js';
import doll from './activities/salon.js';

const ACTIVITIES = { coloring, cake, puppy, doll };

document.querySelectorAll('.name').forEach((n) => (n.textContent = NAME_I));

// ---------- 화면 이동 (해시 사용: 안드로이드 뒤로가기 버튼도 동작) ----------
const mounted = new Set();

function show(id) {
  document.querySelectorAll('.screen').forEach((s) => (s.hidden = s.id !== id));
}

function route() {
  const id = location.hash.slice(1);
  const act = ACTIVITIES[id];
  if (!act) {
    stopActivity();
    show('home');
    return;
  }
  const el = document.getElementById(id);
  if (!mounted.has(id)) {
    const { stage, tools } = buildLayout(el, {
      title: act.title,
      onHome: () => goHome(),
      onDone: () => {
        markDone(id);
        celebrate();
      },
    });
    act.mount({ stage, tools });
    mounted.add(id);
  }
  show(id);
  startActivity(id);
  speak(act.intro);
}

function goHome() {
  if (location.hash) history.back();
  else route();
  setTimeout(() => speak(`${CALL}, 또 뭐 하고 놀까?`), 150);
}

window.addEventListener('hashchange', route);

document.querySelectorAll('[data-go]').forEach((b) =>
  b.addEventListener('click', () => {
    sfx.pop();
    location.hash = b.dataset.go;
  }),
);

// ---------- 시작 버튼 (소리 켜기) ----------
document.getElementById('startBtn').addEventListener('click', () => {
  unlockAudio();
  sfx.yay();
  document.getElementById('start').hidden = true;
  route();
  if (!location.hash) speak(`${CALL} 안녕! 오늘은 뭐 하고 놀까?`);
});

// ---------- 엄마·아빠 화면: 제목 2초 길게 누르기 ----------
const NAMES = { coloring: '색칠하기', cake: '케이크 꾸미기', puppy: '강아지 옷 입히기', doll: '미용실 & 드레스룸' };
let pressTimer = null;
const title = document.getElementById('homeTitle');
title.addEventListener('pointerdown', () => {
  pressTimer = setTimeout(openParent, 2000);
});
['pointerup', 'pointerleave', 'pointercancel'].forEach((e) =>
  title.addEventListener(e, () => clearTimeout(pressTimer)),
);
title.addEventListener('contextmenu', (e) => e.preventDefault());

function fmt(sec) {
  if (sec < 60) return `${sec}초`;
  const m = Math.floor(sec / 60);
  return m < 60 ? `${m}분` : `${Math.floor(m / 60)}시간 ${m % 60}분`;
}

function openParent() {
  const s = getStats();
  const rows = Object.keys(NAMES)
    .map((id) => ({ id, ...(s[id] || { opens: 0, seconds: 0, done: 0 }) }))
    .sort((a, b) => b.seconds - a.seconds);
  document.getElementById('statsTable').innerHTML =
    `<tr><th>놀이</th><th class="num">연 횟수</th><th class="num">논 시간</th><th class="num">다 했어</th></tr>` +
    rows
      .map(
        (r, i) =>
          `<tr><td>${i === 0 && r.seconds > 0 ? '👑 ' : ''}${NAMES[r.id]}</td><td class="num">${r.opens}번</td><td class="num">${fmt(r.seconds)}</td><td class="num">${r.done}번</td></tr>`,
      )
      .join('');
  document.getElementById('parent').hidden = false;
}
document.getElementById('closeParent').addEventListener('click', () => (document.getElementById('parent').hidden = true));
document.getElementById('resetStats').addEventListener('click', (e) => {
  const b = e.currentTarget;
  if (b.dataset.armed) {
    resetStats();
    openParent();
    b.textContent = '기록 지우기';
    delete b.dataset.armed;
  } else {
    b.dataset.armed = '1';
    b.textContent = '한 번 더 누르면 지워져요';
  }
});

// 두 손가락 확대, 더블탭 확대 막기 (iPad)
document.addEventListener('gesturestart', (e) => e.preventDefault());
let lastTouch = 0;
document.addEventListener('touchend', (e) => {
  const now = Date.now();
  if (now - lastTouch < 300) e.preventDefault();
  lastTouch = now;
}, { passive: false });

// ---------- 오프라인/홈 화면 설치 ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

console.info(`${CHILD_NAME} 놀이방 준비 완료`);
