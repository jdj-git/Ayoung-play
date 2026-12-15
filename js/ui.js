import { speak, pick } from './speech.js';
import { sfx } from './sfx.js';
import { NAME_I, CALL } from './config.js';

export function icon(key) {
  const paths = {
    listen:
      '<path fill="#ef7694" d="M5 18H13L25 8V40L13 30H5Z"/><path d="M31 17Q38 24 31 31M37 10Q50 24 37 38"/>',
    home: '<path fill="#ffd089" d="M9 21V41H39V21L24 8Z"/><path fill="#ff829a" d="M3 22L24 4L45 22L41 26L24 12L7 26Z"/><path fill="#fff6ee" d="M19 41V28Q24 22 29 28V41Z"/>',
    album:
      '<rect x="6" y="7" width="36" height="34" rx="6" fill="#bfe8fa"/><path fill="#7ccaa9" d="M6 31L17 19L27 30L33 24L42 33V37Q42 41 37 41H11Q6 41 6 37Z"/><circle cx="31" cy="16" r="4" fill="#ffde71"/>',
    camera:
      '<path fill="#f997ae" d="M4 15H13L17 9H31L35 15H44V39H4Z"/><circle cx="24" cy="26" r="9" fill="#fff"/><circle cx="24" cy="26" r="5" fill="#b3def8"/>',
  };
  return (
    '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#733854" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
    paths[key] +
    '</svg>'
  );
}
export const SVGNS = 'http://www.w3.org/2000/svg';

export function svgEl(tag, attrs = {}, parent) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (parent) parent.appendChild(el);
  return el;
}

export const COLORS = [
  ['빨강', '#ff5a5f'],
  ['주황', '#ff9f43'],
  ['노랑', '#ffd93d'],
  ['연두', '#b5e655'],
  ['초록', '#2ecc71'],
  ['하늘색', '#74c0fc'],
  ['파랑', '#4d7cfe'],
  ['보라', '#a66cff'],
  ['분홍', '#ff8fc7'],
  ['연분홍', '#ffd1e6'],
  ['갈색', '#b07d4f'],
  ['살구', '#ffcfa8'],
  ['회색', '#b8b8b8'],
  ['하양', '#ffffff'],
  ['검정', '#3a3a3a'],
];

/** 놀이 화면 틀: 위쪽 막대 + 놀이판 + 도구 */
export function buildLayout(el, { title, onHome, onDone }) {
  el.innerHTML = `
    <header class="bar">
      <button class="icon-btn" data-act="home" aria-label="처음으로">${icon('home')}</button>
      <h2>${title}</h2>
      <button class="round help" aria-label="다시 듣기">${icon('listen')}</button><button class="round camera" aria-label="앨범에 저장">${icon('camera')}</button><button class="done-btn" data-act="done">다 했어! ⭐</button>
    </header>
    <div class="main">
      <div class="stage"></div>
      <div class="tools"></div>
    </div>`;
  el.querySelector('[data-act=home]').addEventListener('click', () => {
    sfx.tap();
    onHome();
  });
  el.querySelector('[data-act=done]').addEventListener('click', () => onDone());
  return { stage: el.querySelector('.stage'), tools: el.querySelector('.tools') };
}

/** 탭 + 패널 */
export function buildTabs(tools, tabs, onChange) {
  const tabRow = document.createElement('div');
  tabRow.className = 'tabs';
  const panel = document.createElement('div');
  panel.className = 'panel';
  tools.append(tabRow, panel);
  const btns = tabs.map((t, i) => {
    const b = document.createElement('button');
    b.className = 'tab';
    b.innerHTML = `<span class="tab-emoji">${t.emoji}</span><span>${t.label}</span>`;
    b.addEventListener('click', () => {
      sfx.tap();
      select(i, true);
    });
    tabRow.appendChild(b);
    return b;
  });
  function select(i, say) {
    btns.forEach((b, j) => b.classList.toggle('on', i === j));
    panel.innerHTML = '';
    panel.scrollTop = 0;
    tabs[i].render(panel);
    const stage = tools.closest('.screen')?.querySelector('.stage');
    if (stage) stage.dataset.guide = tabs[i].say;
    if (say && tabs[i].say) speak(tabs[i].say);
    onChange?.(i);
  }
  select(0, false);
  return { panel, select };
}

/** 선택 버튼 묶음. items: [{key, label, emoji|html}] */
export function optionGrid(panel, items, current, onPick) {
  const g = document.createElement('div');
  g.className = 'grid';
  const btns = items.map((it) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.innerHTML = it.html ?? `<span class="opt-emoji">${it.emoji}</span><span>${it.label}</span>`;
    b.setAttribute('aria-label', it.label);
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      onPick(it);
    });
    if (it.key === current) b.classList.add('on');
    g.appendChild(b);
    return b;
  });
  panel.appendChild(g);
  return g;
}

/** 색 동그라미 묶음 */
export function swatchGrid(panel, colors, current, onPick) {
  const g = document.createElement('div');
  g.className = 'grid';
  g.style.gridTemplateColumns = 'repeat(auto-fill, minmax(58px, 1fr))';
  const btns = colors.map(([name, hex]) => {
    const b = document.createElement('button');
    b.className = 'swatch';
    b.style.background = hex;
    b.setAttribute('aria-label', name);
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      onPick(hex, name);
    });
    if (hex === current) b.classList.add('on');
    g.appendChild(b);
    return b;
  });
  panel.appendChild(g);
  return g;
}

/** 축하! */
export function celebrate(message) {
  sfx.yay();
  const box = document.getElementById('confetti');
  const bits = ['⭐', '💖', '🌸', '✨', '🎀', '🍬', '🌈'];
  for (let i = 0; i < 36; i++) {
    const s = document.createElement('i');
    s.textContent = pick(bits);
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
    s.style.animationDelay = Math.random() * 0.6 + 's';
    box.appendChild(s);
    setTimeout(() => s.remove(), 4200);
  }
  const praise =
    message ||
    pick([
      `우와! ${NAME_I} 최고!`,
      `정말 예쁘다! ${CALL} 멋져!`,
      `${CALL}, 너무 잘했어!`,
      `와아! 반짝반짝 예뻐요!`,
    ]);
  const c = document.createElement('div');
  c.className = 'cheer';
  c.textContent = praise.replace(/!.*$/, '!');
  document.body.appendChild(c);
  setTimeout(() => c.remove(), 2300);
  speak(praise);
}
