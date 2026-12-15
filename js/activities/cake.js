import { read, write, pop } from '../play.js';
import { speak, pick } from '../speech.js';
import { sfx } from '../sfx.js';
import { svgEl, optionGrid, swatchGrid, buildTabs } from '../ui.js';
import { NAME_I } from '../config.js';

const CREAMS = [
  ['하얀 크림', '#ffffff'],
  ['딸기 크림', '#ffb3d1'],
  ['초코 크림', '#7a4a32'],
  ['민트 크림', '#aef0d8'],
  ['바나나 크림', '#fff1a1'],
  ['하늘 크림', '#b9e2ff'],
  ['포도 크림', '#d7b8ff'],
  ['오렌지 크림', '#ffc58a'],
];
const BREADS = [
  { key: '#f6d8a0', label: '바닐라', emoji: '🍰' },
  { key: '#8b5a3c', label: '초코', emoji: '🍫' },
  { key: '#ffb6c8', label: '딸기', emoji: '🍓' },
  { key: '#b5d99c', label: '녹차', emoji: '🍵' },
];
const TOPPINGS = [
  ['🍓', '딸기'],
  ['🍒', '체리'],
  ['🫐', '블루베리'],
  ['🍑', '복숭아'],
  ['🍫', '초콜릿'],
  ['🍪', '쿠키'],
  ['🕯️', '초'],
  ['⭐', '별'],
  ['💖', '하트'],
  ['🍬', '사탕'],
  ['🌸', '꽃'],
  ['🎀', '리본'],
  ['🦄', '유니콘'],
  ['🌈', '무지개'],
  ['🐰', '토끼'],
  ['🐼', '판다'],
  ['🐱', '고양이'],
  ['🐥', '병아리'],
  ['🍊', '귤'],
  ['🍋', '레몬'],
  ['🍎', '사과'],
  ['🍇', '포도'],
  ['🥝', '키위'],
  ['🍉', '수박'],
  ['🍩', '도넛'],
  ['🍭', '막대사탕'],
  ['🥨', '과자'],
  ['🍦', '아이스크림'],
  ['👑', '왕관'],
  ['🦋', '나비'],
  ['🐶', '강아지'],
  ['🧸', '곰돌이'],
];
const SPRINKLE_COLORS = ['#ff5a5f', '#ffd93d', '#4d7cfe', '#2ecc71', '#a66cff', '#ff8fc7', '#ffffff'];

// 크림이 흘러내리는 모양
function dripPath(x, y, w, depth) {
  let d = `M${x} ${y + 14} Q${x} ${y} ${x + 14} ${y} L${x + w - 14} ${y} Q${x + w} ${y} ${x + w} ${y + 14} L${x + w} ${y + depth * 0.5}`;
  const n = Math.round(w / 36);
  const step = w / n;
  for (let i = n; i > 0; i--) {
    const x1 = x + (i - 0.5) * step;
    const x0 = x + (i - 1) * step;
    const deep = y + depth * (i % 2 ? 1 : 0.62);
    d += ` Q${x1 + step * 0.5} ${deep} ${x1} ${deep} Q${x1 - step * 0.5} ${deep} ${x0} ${y + depth * 0.5}`;
  }
  return d + ' Z';
}

export default {
  id: 'cake',
  title: '케이크 꾸미기 🎂',
  intro: `${NAME_I} 케이크를 만들어 보자! 크림을 고르고 맛있는 걸 올려 줘.`,
  mount({ stage, tools }) {
    const saved = read('cake', {});
    let cream = saved.cream || '#ffb3d1';
    let bread = saved.bread || '#f6d8a0';

    const svg = svgEl('svg', { viewBox: '0 0 400 420', preserveAspectRatio: 'xMidYMid meet' }, stage);
    const S = { stroke: '#4a3b47', 'stroke-width': 5, 'stroke-linejoin': 'round' };
    svgEl('ellipse', { cx: 200, cy: 362, rx: 175, ry: 28, fill: '#e9f4ff', ...S }, svg);
    const breads = [
      svgEl('rect', { x: 60, y: 240, width: 280, height: 115, rx: 14, ...S }, svg),
      svgEl('rect', { x: 115, y: 140, width: 170, height: 105, rx: 14, ...S }, svg),
    ];
    const creams = [
      svgEl('path', { d: dripPath(60, 240, 280, 52), ...S }, svg),
      svgEl('path', { d: dripPath(115, 140, 170, 46), ...S }, svg),
    ];
    const layer = svgEl('g', {}, svg); // 올린 토핑들

    function save() {
      const items = Array.from(layer.children, (t) => [
        t.dataset.kind,
        +t.getAttribute('x'),
        +t.getAttribute('y'),
        t.getAttribute('fill'),
        t.getAttribute('transform'),
      ]);
      write('cake', { bread, cream, items });
    }
    for (const [kind, x, y, fill, transform] of saved.items || []) {
      if (kind) addTopping(kind, x, y);
      else svgEl('rect', { x, y, width: 12, height: 4, rx: 2, fill, transform }, layer);
    }
    function paint() {
      breads.forEach((b) => b.setAttribute('fill', bread));
      creams.forEach((c) => c.setAttribute('fill', cream));
    }
    paint();

    function toSvg(cx, cy) {
      const p = svg.createSVGPoint();
      p.x = cx;
      p.y = cy;
      return p.matrixTransform(svg.getScreenCTM().inverse());
    }
    function inside(cx, cy) {
      const r = svg.getBoundingClientRect();
      return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
    }
    function randomSpot() {
      const top = Math.random() < 0.5;
      return top
        ? { x: 135 + Math.random() * 130, y: 135 + Math.random() * 30 }
        : { x: 80 + Math.random() * 240, y: 238 + Math.random() * 20 };
    }

    function addTopping(emoji, x, y) {
      let el;
      if (emoji === 'NAME') {
        el = svgEl(
          'text',
          {
            x,
            y,
            'font-size': 40,
            fill: '#e9619f',
            'text-anchor': 'middle',
            'dominant-baseline': 'middle',
            class: 'topping',
            'font-family': 'Jua, sans-serif',
            stroke: '#fff',
            'stroke-width': 2,
            'paint-order': 'stroke',
          },
          layer,
        );
        el.textContent = NAME_I;
      } else {
        el = svgEl(
          'text',
          { x, y, 'font-size': 46, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'topping' },
          layer,
        );
        el.textContent = emoji;
      }
      el.animate?.(
        [
          { transform: 'scale(1.6)', opacity: 0.3 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        { duration: 220 },
      );
      el.style.transformBox = 'fill-box';
      el.style.transformOrigin = 'center';
      el.dataset.kind = emoji;
      return el;
    }

    // 놀이판 위에 올린 토핑 옮기기 / 밖으로 빼서 지우기
    svg.addEventListener('pointerdown', (e) => {
      const t = e.target.closest('.topping');
      if (!t) return;
      e.preventDefault();
      layer.appendChild(t);
      t.setPointerCapture?.(e.pointerId);
      const move = (ev) => {
        const p = toSvg(ev.clientX, ev.clientY);
        t.setAttribute('x', p.x);
        t.setAttribute('y', p.y);
      };
      const up = (ev) => {
        t.removeEventListener('pointermove', move);
        t.removeEventListener('pointerup', up);
        t.removeEventListener('pointercancel', up);
        const p = toSvg(ev.clientX, ev.clientY);
        if (p.x < 0 || p.x > 400 || p.y < 0 || p.y > 420) {
          t.remove();
          sfx.swish();
        } else sfx.drop();
        save();
      };
      t.addEventListener('pointermove', move);
      t.addEventListener('pointerup', up);
      t.addEventListener('pointercancel', up);
    });

    // 도구판에서 토핑을 끌어오기 (톡 누르면 케이크 위에 자동으로 올라가요)
    function startDrag(e, emoji, label) {
      e.preventDefault();
      const sx = e.clientX,
        sy = e.clientY;
      let ghost = null;
      const move = (ev) => {
        if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 12) {
          ghost = document.createElement('div');
          ghost.className = 'ghost';
          ghost.textContent = emoji === 'NAME' ? NAME_I : emoji;
          document.body.appendChild(ghost);
        }
        if (ghost) {
          ghost.style.left = ev.clientX + 'px';
          ghost.style.top = ev.clientY + 'px';
        }
      };
      const up = (ev) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        if (ev.type === 'pointercancel') {
          ghost?.remove();
          return;
        }
        if (ghost) {
          ghost.remove();
          if (inside(ev.clientX, ev.clientY)) {
            const p = toSvg(ev.clientX, ev.clientY);
            addTopping(emoji, Math.max(26, Math.min(374, p.x)), Math.max(24, Math.min(396, p.y)));
            sfx.drop();
            speak(label);
            save();
          }
        } else {
          const p = randomSpot();
          addTopping(emoji, Math.max(26, Math.min(374, p.x)), Math.max(24, Math.min(396, p.y)));
          sfx.drop();
          speak(label);
          save();
        }
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }

    function sprinkle() {
      if (layer.childElementCount > 450) {
        speak('케이크가 가득 찼어!');
        return;
      }
      for (let i = 0; i < 24; i++) {
        const p = randomSpot();
        p.y += Math.random() * 60;
        if (p.y > 250 && p.y < 270 && (p.x < 115 || p.x > 285)) p.y += 10;
        svgEl(
          'rect',
          {
            x: p.x,
            y: p.y,
            width: 12,
            height: 4,
            rx: 2,
            fill: pick(SPRINKLE_COLORS),
            transform: `rotate(${Math.random() * 180} ${p.x + 6} ${p.y + 2})`,
            stroke: 'rgba(0,0,0,.15)',
            'stroke-width': 1,
          },
          layer,
        );
      }
      sfx.sparkle();
      save();
      speak('솔솔솔! 스프링클!');
    }

    let group = 0;
    const picker = buildTabs(tools, [
      {
        emoji: '🍓',
        label: '올리기',
        say: '케이크 위에 뭘 올릴까? 끌어다 놓거나 톡 눌러 봐!',
        render(panel) {
          const g = document.createElement('div');
          g.className = 'grid';
          const items = [['NAME', `${NAME_I} 이름`], ...TOPPINGS.slice(group * 8, group * 8 + 8)];
          items.forEach(([emoji, label]) => {
            const b = document.createElement('button');
            b.className = 'opt';
            b.style.touchAction = 'none';
            b.innerHTML =
              emoji === 'NAME'
                ? `<span class="opt-emoji" style="font-size:24px;color:#e9619f">${NAME_I}</span><span>이름</span>`
                : `<span class="opt-emoji">${emoji}</span><span>${label}</span>`;
            b.addEventListener('pointerdown', (e) => startDrag(e, emoji, label));
            g.appendChild(b);
          });
          const pages = document.createElement('div');
          pages.className = 'cake-tabs';
          ['🍓', '🦄', '🍉', '🍩'].forEach((emoji, i) => {
            const b = document.createElement('button');
            b.textContent = emoji;
            b.className = group === i ? 'on' : '';
            b.onclick = () => {
              group = i;
              picker.select(0, false);
              speak(['맛있는 토핑', '무지개와 친구들', '과일과 친구들', '달콤한 장식'][i]);
            };
            pages.append(b);
          });
          panel.append(pages, g);
          const row = document.createElement('div');
          row.className = 'tool-row';
          row.style.marginTop = '14px';
          row.innerHTML = `<button class="small-btn">✨ 뿌리기</button><button class="small-btn">🧽 다 치우기</button>`;
          row.children[0].onclick = sprinkle;
          row.children[1].onclick = () => {
            layer.innerHTML = '';
            save();
            sfx.swish();
            speak('깨끗해졌어!');
          };
          panel.insertBefore(row, g);
        },
      },
      {
        emoji: '🍦',
        label: '크림',
        say: '무슨 크림을 바를까?',
        render(panel) {
          swatchGrid(panel, CREAMS, cream, (hex, name) => {
            cream = hex;
            paint();
            save();
            creams.forEach(pop);
            sfx.pop();
            speak(name);
          });
        },
      },
      {
        emoji: '🍞',
        label: '빵',
        say: '무슨 맛 빵으로 할까?',
        render(panel) {
          optionGrid(panel, BREADS, bread, (it) => {
            bread = it.key;
            paint();
            save();
            breads.forEach(pop);
            sfx.pop();
            speak(`${it.label} 맛!`);
          });
        },
      },
    ]);
  },
};
