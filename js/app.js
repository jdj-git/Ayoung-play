import { CHILD_NAME, CALL, NAME_I } from './config.js';
import { speak } from './speech.js';
import { sfx, unlockAudio } from './sfx.js';
import { buildLayout, celebrate, icon } from './ui.js';
import { startActivity, stopActivity, markDone, getStats, resetStats } from './stats.js';
import coloring from './activities/coloring.js';
import cake from './activities/cake.js';
import puppy from './activities/puppy.js';
import princess from './activities/princess.js';
import { asset } from './activities/royal-art.js';

import { garden, sea } from './activities/worlds.js';

import { prepareAlbum, savePhoto, photoPage, deletePhoto } from './album.js';
import { pop, read } from './play.js';
const ACTIVITIES = { coloring, princess, cake, puppy, garden, sea };
const cards = [
  ['coloring', '그림 놀이', 'bunny', 'palette', '#ffd780', '#fff2bc'],
  ['princess', '별빛 공주', 'girl', 'bow', '#efb1d7', '#ffe0ef'],
  ['cake', '케이크 꾸미기', 'cake', 'ice', '#ffb894', '#ffe2cc'],
  ['puppy', '강아지 옷장', 'puppy', 'heart', '#ceb8ff', '#efe2ff'],
  ['garden', '마법 정원', 'pot', 'butterfly', '#aee5a5', '#e3f9be'],
  ['sea', '바다 친구들', 'fish', 'jelly', '#83d4f7', '#cef8ff'],
];
const names = Object.fromEntries(cards.map(([id, name]) => [id, name]));
document.querySelector('.cards').innerHTML = cards
  .map(
    ([id, name, hero, side, a, b], i) =>
      `<div class="tile" style="--color:${a};--pale:${b};--i:${i}"><button class="card" data-go="${id}"><img class="playCover" alt="" draggable="false" src="${asset('home' + i)}"/><span>${name}</span></button><button class="tell" aria-label="${name} 듣기" data-tell="${id}">${icon('listen')}</button></div>`,
  )
  .join('');
document.querySelector('#listen').innerHTML = icon('listen');
document.querySelector('#albumBtn').innerHTML = icon('album');
const intro = CALL + ', 어떤 놀이를 해 볼까? 마음에 드는 그림을 콕 눌러 봐.';
document.querySelector('#listen').onclick = () => speak(intro);
document.querySelectorAll('[data-tell]').forEach(
  (b) =>
    (b.onclick = () => {
      const id = b.dataset.tell;
      pop(b.previousElementSibling.querySelector('svg') || b.previousElementSibling.querySelector('img'));
      speak(names[id] + '! ' + ACTIVITIES[id].intro);
    }),
);
document.addEventListener('pointerdown', unlockAudio, { once: true });
const album = document.querySelector('#album');
const shelf = album.querySelector('.shelf');
prepareAlbum().catch(() => {}); // Retry on the next interaction.
function confirmRemoval(photo, card) {
  const dialog = document.createElement('dialog');
  dialog.className = 'remove-confirm';
  dialog.setAttribute('aria-labelledby', 'remove-title');
  dialog.innerHTML = `
    <h3 id="remove-title">이 사진을 지울까?</h3>
    <img alt="">
    <p role="status">앨범에서 지우면 되돌릴 수 없어.</p>
    <div><button autofocus>↩ 취소</button><button>🗑️ 지우기</button></div>`;
  dialog.querySelector('img').src = photo.url;
  const [cancel, confirm] = dialog.querySelectorAll('button');
  cancel.onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  dialog.oncancel = event => { if (confirm.disabled) event.preventDefault(); };
  confirm.onclick = async () => {
    cancel.disabled = confirm.disabled = true;
    try {
      await deletePhoto(photo);
    } catch {
      cancel.disabled = confirm.disabled = false;
      const message = '지우지 못했어. 다시 해 볼까?';
      dialog.querySelector('p').textContent = message;
      speak(message);
      return;
    }
    dialog.close();
    card.remove();
    if (!shelf.children.length) shelf.innerHTML = '<p>📷 → 🖼️</p>';
    speak('사진 한 장을 지웠어.');
  };
  document.body.append(dialog);
  dialog.showModal();
  speak('이 사진을 정말 지울까?');
}

async function openAlbum(before) {
  let photos, next;
  try {
    ({ photos, next } = await photoPage(before));
  } catch {
    photos = read('photos', []);
    if (before != null || !photos.length) {
      speak('앨범을 열 수 없어. 잠시 뒤에 다시 눌러 줘.');
      return;
    }
  }
  if (before == null) shelf.replaceChildren();
  else shelf.querySelector('.more')?.remove();
  photos.forEach(photo => {
    const card = document.createElement('div');
    card.className = 'album-card';
    const view = document.createElement('button');
    const image = new Image();
    image.src = photo.url;
    image.alt = photo.label;
    view.append(image);
    view.setAttribute('aria-expanded', 'false');
    const remove = document.createElement('button');
    remove.className = 'remove-photo';
    remove.textContent = '🗑️ 사진 삭제';
    remove.onclick = () => confirmRemoval(photo, card);
    view.onclick = () => {
      const large = card.classList.toggle('large');
      view.setAttribute('aria-expanded', String(large));
      speak(photo.label);
      card.scrollIntoView({ block: 'nearest' });
    };
    card.append(view, remove);
    shelf.append(card);
  });
  if (!shelf.children.length) shelf.innerHTML = '<p>📷 → 🖼️</p>';
  if (next != null) {
    const more = document.createElement('button');
    more.className = 'more';
    more.textContent = '⬇️ 더 보기';
    more.onclick = async () => {
      more.disabled = true;
      await openAlbum(next);
      more.disabled = false;
    };
    shelf.append(more);
  }
  if (before != null) return;
  album.showModal();
  album.scrollTop = 0;
  speak(
    photos.length
      ? '아영이의 작품이야! 크게 보고 싶은 그림을 눌러 봐.'
      : '카메라를 누르면 여기에 그림이 모여!',
  );
}
document.querySelector('#albumBtn').onclick = () => openAlbum();
album.querySelector('button').onclick = () => album.close();
function snapshot(stage, id) {
  if (id === 'princess') {
    if (stage.dataset.loading) {
      speak('조금만 기다려 줘!');
      return;
    }
    const thumb = document.createElement('canvas');
    thumb.width = thumb.height = 700;
    stage.drawPortrait(thumb.getContext('2d'));
    return storePhoto(thumb.toDataURL('image/jpeg', 0.86), id, stage);
  }
  const src = stage.querySelector('svg');
  if (!src) return;
  const svg = src.cloneNode(true);
  svg.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns', 'http://www.w3.org/2000/svg');
  svg.removeAttribute('style');
  svg.querySelectorAll('.drops,.yum').forEach((x) => x.remove());
  const view = src.viewBox.baseVal;
  svg.setAttribute('width', Math.round(view.width));
  svg.setAttribute('height', Math.round(view.height));
  const bg = document.createElementNS(src.namespaceURI, 'rect');
  for (const [attr, val] of Object.entries({
    x: view.x,
    y: view.y,
    width: view.width,
    height: view.height,
    fill: 'white',
    stroke: 'none',
  }))
    bg.setAttribute(attr, val);
  svg.prepend(bg);
  const url =
    'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  storePhoto(url, id, stage);
}
async function storePhoto(url, id, stage) {
  try {
    await savePhoto({ url, label: names[id] });
  } catch (error) {
    speak(error.name === 'QuotaExceededError'
      ? '저장할 자리가 부족해. 엄마 아빠를 불러 줘.'
      : '사진을 저장하지 못했어. 잠시 뒤에 다시 눌러 줘.');
    return;
  }
  sfx.sparkle();
  pop(stage);
  speak('찰칵! 앨범에 담았어!');
}

document.querySelectorAll('.name').forEach((n) => (n.textContent = NAME_I));

// ---------- 화면 이동 (해시 사용: 안드로이드 뒤로가기 버튼도 동작) ----------
const mounted = new Set();

function show(id) {
  document.querySelectorAll('.screen').forEach((s) => (s.hidden = s.id !== id));
}

function route() {
  // Keep existing home-screen shortcuts working after retiring the old salon.
  const id = location.hash === '#doll' ? 'princess' : location.hash.slice(1);
  if (location.hash === '#doll') {
    try {
      history.replaceState(history.state, '', '#princess');
    } catch {
      // Local files may restrict URL changes. The route still opens the princess.
    }
  }
  const act = Object.hasOwn(ACTIVITIES, id) ? ACTIVITIES[id] : null;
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
    el.querySelector('.help').onclick = () => speak(stage.dataset.guide || act.intro);
    el.querySelector('.camera').onclick = () => snapshot(stage, id);
    mounted.add(id);
  }
  show(id);
  startActivity(id);
  speak(id === 'princess' ? el.querySelector('.stage').dataset.guide : act.intro);
}

function goHome() {
  if (history.state?.playroom) {
    history.back();
  } else {
    try {
      history.replaceState(null, '', location.href.split('#')[0]);
      route();
    } catch {
      location.hash = '';
    }
  }
  setTimeout(() => {
    if (!location.hash) speak(`${CALL}, 또 뭐 하고 놀까?`);
  }, 150);
}

window.addEventListener('hashchange', route);

document.querySelectorAll('[data-go]').forEach((b) =>
  b.addEventListener('click', () => {
    sfx.pop();
    try {
      history.pushState({ playroom: true }, '', '#' + b.dataset.go);
    } catch {
      location.hash = b.dataset.go;
      return;
    }
    route();
  }),
);

route();
// ---------- 엄마·아빠 화면: 제목 2초 길게 누르기 ----------
const NAMES = names;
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
  const reset = document.getElementById('resetStats');
  delete reset.dataset.armed;
  reset.textContent = '기록 지우기';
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
document
  .getElementById('closeParent')
  .addEventListener('click', () => (document.getElementById('parent').hidden = true));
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
// ---------- 오프라인/홈 화면 설치 ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

console.info(`${CHILD_NAME} 놀이방 준비 완료`);
