import { pings } from './pings.js';
import { speak } from '../speech.js';
import { sfx } from '../sfx.js';
import { COLORS, optionGrid, swatchGrid, buildTabs } from '../ui.js';
import { CALL } from '../config.js';

// 색칠할 그림들. class="f" 가 붙은 부분을 눌러서 칠해요.
const S = 'stroke="#4a3b47" stroke-width="5" stroke-linejoin="round"';
const PICTURES = {
  puppy: {
    label: '강아지',
    emoji: '🐶',
    svg: `
      <circle class="f" cx="70" cy="340" r="32" fill="#fff" ${S}/>
      <path d="M45 330 Q70 345 95 330" fill="none" ${S}/>
      <path class="f" d="M325 360 l18 -8 a12 12 0 1 1 14 14 l-8 18 a12 12 0 1 1 -14 14 l-18 8 a12 12 0 1 1 -14 -14 l8 -18 a12 12 0 1 1 14 -14 z" fill="#fff" ${S}/>
      <ellipse class="f" cx="300" cy="255" rx="16" ry="42" transform="rotate(35 300 255)" fill="#fff" ${S}/>
      <ellipse class="f" cx="200" cy="300" rx="95" ry="75" fill="#fff" ${S}/>
      <ellipse class="f" cx="240" cy="290" rx="28" ry="22" fill="#fff" ${S}/>
      <ellipse class="f" cx="160" cy="360" rx="26" ry="28" fill="#fff" ${S}/>
      <ellipse class="f" cx="240" cy="360" rx="26" ry="28" fill="#fff" ${S}/>
      <ellipse class="f" cx="200" cy="150" rx="88" ry="78" fill="#fff" ${S}/>
      <ellipse class="f" cx="235" cy="105" rx="24" ry="18" fill="#fff" ${S}/>
      <ellipse class="f" cx="108" cy="165" rx="28" ry="60" transform="rotate(18 108 165)" fill="#fff" ${S}/>
      <ellipse class="f" cx="292" cy="165" rx="28" ry="60" transform="rotate(-18 292 165)" fill="#fff" ${S}/>
      <rect class="f" x="138" y="218" width="124" height="22" rx="11" fill="#fff" ${S}/>
      <circle class="f" cx="200" cy="252" r="13" fill="#fff" ${S}/>
      <ellipse class="f" cx="200" cy="190" rx="44" ry="32" fill="#fff" ${S}/>
      <ellipse class="f" cx="200" cy="214" rx="11" ry="12" fill="#fff" ${S}/>
      <ellipse cx="200" cy="176" rx="15" ry="11" fill="#4a3b47"/>
      <path d="M200 186 Q200 202 184 202 M200 186 Q200 202 216 202" fill="none" ${S}/>
      <circle cx="168" cy="140" r="10" fill="#4a3b47"/><circle cx="171" cy="137" r="3.5" fill="#fff"/>
      <circle cx="232" cy="140" r="10" fill="#4a3b47"/><circle cx="235" cy="137" r="3.5" fill="#fff"/>`,
  },
  icecream: {
    label: '아이스크림',
    emoji: '🍦',
    svg: `
      <path class="f" d="M140 220 L200 385 L260 220 Z" fill="#fff" ${S}/>
      <path d="M155 250 L235 250 M165 280 L227 280 M176 310 L218 310 M170 225 L215 345 M230 225 L185 345" fill="none" stroke="#4a3b47" stroke-width="3"/>
      <circle class="f" cx="160" cy="205" r="42" fill="#fff" ${S}/>
      <circle class="f" cx="240" cy="205" r="42" fill="#fff" ${S}/>
      <circle class="f" cx="200" cy="150" r="52" fill="#fff" ${S}/>
      <circle class="f" cx="200" cy="85" r="18" fill="#fff" ${S}/>
      <path d="M200 67 Q210 45 228 40" fill="none" ${S}/>
      <circle class="f" cx="70" cy="80" r="28" fill="#fff" ${S}/>
      <path class="f" d="M320 60 l10 22 24 3 -18 16 5 24 -21 -12 -21 12 5 -24 -18 -16 24 -3 z" fill="#fff" ${S}/>
      <path class="f" d="M70 300 c-20 -25 -50 -5 -30 20 l30 30 30 -30 c20 -25 -10 -45 -30 -20 z" fill="#fff" ${S}/>
      <circle cx="185" cy="145" r="6" fill="#4a3b47"/><circle cx="215" cy="145" r="6" fill="#4a3b47"/>
      <path d="M188 165 Q200 176 212 165" fill="none" ${S}/>`,
  },
};

import { art, icon, outline, g } from '../art.js';
import { read, write, point, pop } from '../play.js';
import { svgEl } from '../ui.js';

const pages = { blank: { label: '빈 종이', svg: '' } };
for (const [key, [label, body]] of Object.entries(art)) {
  const lines = body.replace(/fill="[^"]*" class="paint"/g, 'fill="white" class="f"');
  pages[key] = { label, svg: `<g ${outline}>${g(200, 210, 1.62, lines)}</g>` };
}
pages.dog = PICTURES.puppy;
pages.cone = PICTURES.icecream;
const colors = [
  ...COLORS,
  ['민트', '#63e7cd'],
  ['라벤더', '#d7baff'],
  ['진분홍', '#f3388a'],
  ['청록', '#149b99'],
  ['레몬', '#fff899'],
  ['밤색', '#734532'],
];
export default {
  id: 'coloring',
  title: '그림 놀이',
  intro: '그림을 골라 봐! 색을 콕 찍거나 연필로 그려 봐.',
  mount({ stage, tools }) {
    let page = read('last-page', 'bunny'),
      color = '#ff8fc7',
      mode = 'fill',
      width = 9,
      stamp = 'heart',
      state,
      svg,
      layer,
      areas,
      drag;
    let showPings = !!pings[page];
    if (!pages[page] && !showPings) page = 'bunny';
    if (page === 'blank') mode = 'pen';
    const book = {},
      history = {};
    let season = 0;
    function paintKey() {
      // Replaced outlines use different fill indices. Preserve earlier drawings separately.
      return (pings[page] && Number(page.slice(4)) < 36 ? 'paint-v17-' : 'paint-') + page;
    }
    function persist() {
      write(paintKey(), state);
    }
    function undoPoint() {
      const stack = (history[page] ??= []);
      stack.push(JSON.stringify(state));
      if (stack.length > 30) stack.shift();
    }
    let maskId = 0;
    function stroke(o) {
      // Erase earlier pencil and stamp layers without covering the printed picture.
      if (o.erase) {
        let group = layer.lastElementChild;
        let mask;
        if (group?.hasAttribute('mask')) {
          mask = svg.querySelector('#' + group.getAttribute('mask').slice(5, -1));
        } else {
          const id = 'pencil-mask-' + ++maskId;
          mask = svgEl(
            'mask',
            { id, x: 0, y: 0, width: 400, height: 420, maskUnits: 'userSpaceOnUse' },
            svg.querySelector('defs'),
          );
          svgEl('rect', { x: 0, y: 0, width: 400, height: 420, fill: 'white' }, mask);
          group = svgEl('g', { mask: 'url(#' + id + ')' });
          while (layer.firstChild) group.appendChild(layer.firstChild);
          layer.appendChild(group);
        }
        return svgEl(
          'path',
          {
            d: o.d,
            stroke: 'black',
            'stroke-width': o.width,
            fill: 'none',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
          },
          mask,
        );
      }
      if (o.stamp) {
        let el = svgEl('g', { transform: `translate(${o.x} ${o.y}) scale(${o.size})` }, layer);
        el.innerHTML = `<g ${outline}>${art[o.stamp][1]}</g>`;
        return el;
      }
      return svgEl(
        'path',
        {
          d: o.d,
          fill: 'none',
          stroke: o.color,
          'stroke-width': o.width,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        },
        layer,
      );
    }
    function paintArea(a, value) {
      a.setAttribute('fill', value);
      if (pings[page]) {
        a.setAttribute('stroke', value);
        a.setAttribute('stroke-width', '0.85');
        a.setAttribute('stroke-linejoin', 'round');
      }
    }
    function pickArea(ev) {
      const exact = ev.target.closest('.f');
      if (exact || !pings[page]) return exact;
      // Let a small finger landing on the printed outline reach the nearest patch.
      for (const radius of [2, 5, 8]) {
        for (let i = 0; i < 8; i++) {
          const angle = i * Math.PI / 4;
          const hit = document.elementFromPoint(ev.clientX + radius * Math.cos(angle),
            ev.clientY + radius * Math.sin(angle))?.closest('.f');
          if (hit && svg.contains(hit)) return hit;
        }
      }
    }
    function draw() {
      state = book[page] ??= read(paintKey(), { fills: {}, lines: [] });
      stage.innerHTML = `<svg viewBox="0 0 400 420"><defs><linearGradient id="magicPen" gradientUnits="userSpaceOnUse" x1="0" x2="115" y1="0" y2="72" spreadMethod="reflect">${['#ff5688', '#ff993d', '#ffdc34', '#50d696', '#52baf9', '#9760e5'].map((v, i) => `<stop offset="${i / 5}" stop-color="${v}"/>`).join('')}</linearGradient></defs>${(pings[page] || pages[page]).svg}<g class="lines" pointer-events="none"></g></svg>`;
      svg = stage.querySelector('svg');
      layer = svg.querySelector('.lines');
      areas = [...svg.querySelectorAll('.f')];
      areas.forEach((a, i) => {
        if (state.fills[i]) paintArea(a, state.fills[i]);
      });
      state.lines.forEach(stroke);
      const example = pings[page];
      if (example) {
        const ref = document.createElement('button');
        ref.className = 'ping-ref';
        ref.setAttribute('aria-expanded', 'false');
        ref.setAttribute('aria-label', example.label + ' 색깔 보기');
        ref.innerHTML = `<img alt="" src="${example.ref}"><span>${example.label}</span><b aria-hidden="true">＋</b>`;
        ref.onclick = () => {
          const big = ref.classList.toggle('big');
          ref.setAttribute('aria-expanded', String(big));
          ref.querySelector('b').textContent = big ? '−' : '＋';
          sfx.tap();
          if (big) speak(example.label + '! 같은 색을 찾아볼까?');
        };
        stage.appendChild(ref);
      }
    }
    draw();
    stage.addEventListener('pointerdown', (ev) => {
      if (drag || !ev.isPrimary || ev.target.closest('button')) return;
      let { x, y } = point(svg, ev);
      if (x < 0 || x > 400 || y < 0 || y > 420) return;
      if (mode === 'erase' && !state.lines.length) {
        const a = pickArea(ev);
        if (a) {
          undoPoint();
          delete state.fills[areas.indexOf(a)];
          paintArea(a, 'white');
          sfx.swish();
          persist();
        }
        return;
      }
      if (mode === 'fill') {
        let a = pickArea(ev);
        if (!a) {
          speak('그림 안쪽을 콕 눌러 봐.');
          return;
        }
        undoPoint();
        state.fills[areas.indexOf(a)] = color;
        paintArea(a, color);
        a.animate?.([{ opacity: 0.25 }, { opacity: 1 }], { duration: 360 });
        sfx.pop();
        persist();
        return;
      }
      undoPoint();
      if (mode === 'stamp') {
        const o = { x, y, size: 0.16 + width / 90, stamp };
        state.lines.push(o);
        pop(stroke(o).firstElementChild);
        sfx.sparkle();
        persist();
        return;
      }
      let o = {
        erase: mode === 'erase',
        color,
        width: mode === 'erase' ? width + 12 : width,
        d: `M${x} ${y}l.1 0`,
      };
      state.lines.push(o);
      drag = { id: ev.pointerId, o, el: stroke(o), x, y };
      stage.setPointerCapture(ev.pointerId);
    });
    stage.addEventListener('pointermove', (ev) => {
      if (drag?.id !== ev.pointerId) return;
      const { x, y } = point(svg, ev);
      if (Math.hypot(x - drag.x, y - drag.y) < 1.4) return;
      drag.o.d += ' L' + x + ' ' + y;
      drag.el.setAttribute('d', drag.o.d);
      drag.x = x;
      drag.y = y;
    });
    function finish(ev) {
      if (drag?.id === ev.pointerId) {
        drag = null;
        persist();
      }
    }
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
      stage.addEventListener(name, finish);
    const row = document.createElement('div');
    row.className = 'paint-actions';
    row.innerHTML = '<button aria-label="되돌리기">↶</button><button aria-label="다 지우기">🗑️</button>';
    stage.appendChild(row);
    function refresh() {
      draw();
      stage.appendChild(row);
      persist();
      sfx.swish();
    }
    row.children[0].onclick = () => {
      let prior = history[page]?.pop();
      if (!prior) {
        speak('처음 그림이야!');
        return;
      }
      book[page] = JSON.parse(prior);
      refresh();
      speak('한 번 되돌렸어!');
    };
    row.children[1].onclick = () => {
      undoPoint();
      book[page] = { fills: {}, lines: [] };
      refresh();
      speak('깨끗해졌어. 화살표를 누르면 돌아와!');
    };
    const mini = (key) => ({ key, label: art[key][0], html: icon(key) });
    function choose(panel) {
      const switcher = document.createElement('div');
      switcher.className = 'book-switch';
      panel.appendChild(switcher);
      const list = document.createElement('div');
      panel.appendChild(list);
      for (const [i, name] of ['기본 그림', '티니핑'].entries()) {
        const btn = document.createElement('button');
        btn.innerHTML = (i ? `<img src="${pings.ping0.ref}" alt="">` : '<span aria-hidden="true">🎨</span>') + name;
        btn.onclick = () => {
          showPings = !!i;
          sfx.tap();
          speak(i ? '티니핑 친구를 골라 봐!' : '어떤 그림이 좋아?');
          renderList();
        };
        switcher.appendChild(btn);
      }
      function renderList() {
        panel.scrollTop = 0;
        list.replaceChildren();
        Array.from(switcher.children).forEach((b, i) => b.setAttribute('aria-pressed', String(!!i === showPings)));
        list.className = showPings ? 'ping-list' : '';
        if (showPings) {
          const filters = document.createElement('div');
          filters.className = 'ping-seasons';
          list.appendChild(filters);
          [null, 'ping0', 'ping74', 'ping86', 'ping104', 'ping119', 'ping36'].forEach((key, i) => {
            const button = document.createElement('button');
            const title = i ? '시즌 ' + i : '모두 보기';
            button.setAttribute('aria-label', title);
            button.setAttribute('aria-pressed', String(i === season));
            button.innerHTML = i ? `<img src="${pings[key].ref}" alt=""><b>${i}</b>` : '전체';
            button.onclick = () => {
              season = i;
              sfx.tap();
              speak(title);
              renderList();
            };
            filters.appendChild(button);
          });
          const friends = Object.entries(pings)
            .filter(([, it]) => !season || it.season === season)
            .map(([key, it]) => ({
              key, label: it.label,
              html: `<img loading="lazy" alt="" src="${it.ref}"><span>${key === 'ping36' ? '공주 하츄핑' : it.label}</span>`
            }));
          if (!season || season === 6) {
            optionGrid(list, friends.splice(0, 4), page, selectPage).classList.add('royal-pings');
          }
          optionGrid(list, friends, page, selectPage);
          return;
        }
        optionGrid(
          list,
          Object.keys(pages).map((key) =>
            art[key]
              ? mini(key)
              : { key, emoji: key === 'blank' ? '📄' : pages[key].emoji, label: pages[key].label },
          ),
          page,
          selectPage,
        );
        function selectPage(it) {
            page = it.key;
            write('last-page', page);
            refresh();
            pop(svg);
            tabs.select(page === 'blank' ? 2 : 1, false);
            speak(pings[page] ? it.label + '! 위에 있는 그림을 보고 색칠해 봐!' : it.label + (page === 'blank' ? '에 쓱쓱 그려 봐!' : '! 색을 고르고 콕 눌러 봐!'));
          }
      }
      renderList();
    }
    function palette(panel) {
      const grid = swatchGrid(panel, colors, color, (c, n) => {
        color = c;
        magic.classList.remove('on');
        sfx.tap();
        speak(n);
      });
      const magic = document.createElement('button');
      magic.className = 'swatch' + (color === 'url(#magicPen)' ? ' on' : '');
      magic.style.background = 'linear-gradient(135deg,#ff658f,#ffd638,#65df95,#62acff,#c680f9)';
      magic.setAttribute('aria-label', '무지개');
      magic.onclick = () => {
        grid.querySelectorAll('.on').forEach((x) => x.classList.remove('on'));
        magic.classList.add('on');
        color = 'url(#magicPen)';
        sfx.sparkle();
        speak('무지개 색!');
      };
      grid.insertBefore(magic, grid.firstChild);
    }
    function sizes(panel) {
      optionGrid(
        panel,
        [4, 9, 18, 30].map((v, i) => ({
          key: v,
          label: ['가는 선', '보통 선', '굵은 선', '왕 굵은 선'][i],
          html: `<i style="width:${v}px;height:${v}px;background:#654763;border-radius:50%"></i>`,
        })),
        width,
        (it) => {
          width = it.key;
          speak(it.label);
        },
      );
    }
    let tabs = buildTabs(tools, [
      {
        emoji: '🖼️',
        label: '그림',
        say: '어떤 그림이 좋아? 흰 종이는 마음대로 그릴 수 있어.',
        render: choose,
      },
      {
        emoji: '🪣',
        label: '색칠',
        say: '색을 고르고 그림 안을 콕!',
        render(panel) {
          if (page === 'blank') {
            mode = 'pen';
            panel.innerHTML = '<button class="small-btn">🖼️ 그림 고르기</button>';
            panel.firstChild.onclick = () => tabs.select(0, true);
            queueMicrotask(() => speak('빈 종이야. 그림을 고르거나 쓱쓱 그려 봐.'));
          } else mode = 'fill';
          palette(panel);
        },
      },
      {
        emoji: '🖍️',
        label: '그리기',
        say: '손가락으로 쓱쓱 그려 봐!',
        render(panel) {
          mode = 'pen';
          sizes(panel);
          palette(panel);
        },
      },
      {
        emoji: '🌸',
        label: '도장',
        say: '도장을 고르고 종이를 콕!',
        render(panel) {
          mode = 'stamp';
          sizes(panel);
          optionGrid(panel, Object.keys(art).map(mini), stamp, (it) => {
            stamp = it.key;
            speak(it.label + ' 도장');
          });
        },
      },
      {
        emoji: '🧽',
        label: '지우개',
        say: '지우고 싶은 곳을 문질러 봐!',
        render(panel) {
          mode = 'erase';
          sizes(panel);
        },
      },
    ]);
  },
};
