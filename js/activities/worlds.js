import {
  art,
  outline,
  icon,
  g,
  e,
  p,
  rect,
  flower,
  face,
  heart,
  star,
  gold,
  pink,
  white,
  mint,
  blue,
  lilac,
  line,
} from '../art.js';
import { buildTabs, optionGrid } from '../ui.js';
import { read, write, point, pop, guide } from '../play.js';
import { sfx } from '../sfx.js';
import { speak } from '../speech.js';

const stageSvg = (stage, body) => {
  stage.innerHTML = `<svg viewBox="0 0 600 480" ${outline}>${body}</svg>`;
  return stage.firstChild;
};
const artItem = (key) => ({ key, label: art[key][0], html: icon(key) });
const blossoms = [
  'flower',
  'sun',
  'heart',
  'star',
  'mushroom',
  'rainbow',
  'bunny',
  'cat',
  'bear',
  'unicorn',
  'bird',
  'butterfly',
];
const spots = [
  [116, 270],
  [300, 250],
  [484, 270],
  [116, 443],
  [300, 423],
  [484, 443],
];
const sky = ['#bdeeff', '#ffd2bd', '#514985'];
export const garden = {
  title: '마법 정원',
  intro: '씨앗을 골라 흙에 콕! 물뿌리개로 물도 줘 보자.',
  mount({ stage, tools }) {
    const state = read('garden', { beds: [], sky: 0 });
    let seed = 'flower',
      tool = 'seed';
    function show(index = -1) {
      const svg = stageSvg(
        stage,
        `
    <rect width="600" height="480" fill="${sky[state.sky]}" stroke="none"/>
    ${state.sky === 2 ? g(506, 65, 0.65, star()) : g(505, 62, 0.51, art.sun[1])}
    ${g(90, 68, 0.68, art.cloud[1])}${g(280, 39, 0.45, art.cloud[1])}
    ${p('M0 151 Q103 75 270 163 Q410 86 600 135 V480 H0Z', '#85d8a4')}
    ${p('M0 196 Q157 133 300 176 Q502 138 600 181 V480 H0Z', '#c4eb95')}
    ${Array.from({ length: 13 }, (_, i) => g(16 + ((i * 179) % 570), 193 + ((i * 43) % 264), 0.31, flower(i % 2 ? white : gold))).join('')}
    ${spots
      .map(([x, y], i) => {
        const b = state.beds[i];
        let plant = b
          ? e(0, -8, 16, 11, gold) +
            line('M0 -16 Q-2 -48 0 -65') +
            g(-21, -37, 0.9, e(0, 0, 28, 12, mint), 32) +
            g(21, -42, 0.9, e(0, 0, 28, 12, mint), -32)
          : g(0, 0, 0.53, star('#fbd996'));
        if (b?.level === 2) plant += g(0, -102, 0.59, art[b.id][1]);
        else if (b) plant += g(0, -65, 0.64, heart());
        return `<g data-bed="${i}" transform="translate(${x} ${y})"><rect x="-82" y="-148" width="164" height="182" fill="transparent" stroke="none"/>${e(0, 0, 75, 24, '#cc9066')}<g class="plant">${plant}</g></g>`;
      })
      .join('')}`,
      );
      if (index >= 0) pop(svg.querySelector(`[data-bed="${index}"] .plant`));
      write('garden', state);
    }
    show();
    stage.addEventListener('click', (ev) => {
      let item = ev.target.closest('[data-bed]');
      if (!item) {
        guide('갈색 흙을 콕 눌러 봐.');
        return;
      }
      const i = +item.dataset.bed,
        b = state.beds[i];
      if (tool === 'remove') {
        state.beds[i] = null;
        show();
        sfx.swish();
        speak('다시 심어 볼까?');
        return;
      }
      if (!b) {
        if (tool === 'water') {
          guide('먼저 씨앗 그림을 골라 봐.');
          return;
        }
        state.beds[i] = { id: seed, level: 1 };
        show(i);
        sfx.pop();
        speak('싹이 났어! 물뿌리개로 물을 줘 봐.');
        return;
      }
      if (b.level === 1 && tool === 'water') {
        b.level = 2;
        show(i);
        sfx.sparkle();
        speak('우와! ' + art[b.id][0] + ' 꽃이 피었어!');
        const svg = stage.firstChild,
          [x, y] = spots[i];
        svg.insertAdjacentHTML(
          'beforeend',
          `<g pointer-events="none" class="drops">${[-30, 0, 30].map((dx) => e(x + dx, y - 112, 7, 12, blue)).join('')}</g>`,
        );
        const drops = svg.lastElementChild;
        setTimeout(() => drops.remove(), 750);
      } else {
        pop(item.querySelector('.plant'));
        sfx.tap();
        speak(b.level === 1 ? '물뿌리개를 눌러 봐!' : art[b.id][0] + ' 꽃이 방긋!');
      }
    });
    buildTabs(tools, [
      {
        emoji: '🌱',
        label: '씨앗',
        say: '마법 씨앗을 골라 봐!',
        render(panel) {
          tool = 'seed';
          optionGrid(panel, blossoms.map(artItem), seed, (it) => {
            seed = it.key;
            speak(it.label + ' 씨앗! 흙을 콕!');
          });
        },
      },
      {
        emoji: '💦',
        label: '물 주기',
        say: '새싹을 눌러 물을 줘 봐!',
        render(panel) {
          tool = 'water';
          panel.innerHTML = '<button class="waterall">🌧️<br>비 내리기</button>';
          panel.firstChild.onclick = () => {
            let count = 0;
            state.beds.forEach((b) => {
              if (b?.level === 1) {
                count++;
                b.level = 2;
              }
            });
            show();
            stage.querySelectorAll('.plant').forEach(pop);
            const rain = stage.firstChild;
            rain.insertAdjacentHTML(
              'beforeend',
              `<g class="drops" pointer-events="none">${Array.from({ length: 38 }, (_, i) => e((i * 127) % 600, (i * 79) % 430, 5, 11, blue)).join('')}</g>`,
            );
            const drops = rain.lastElementChild;
            setTimeout(() => drops.remove(), 750);
            sfx.sparkle();
            speak(count ? '꽃이 활짝 피었네!' : '씨앗을 심고 비를 내려 보자!');
          };
        },
      },
      {
        emoji: '🌙',
        label: '하늘',
        say: '하늘을 바꿔 볼까?',
        render(panel) {
          tool = 'seed';
          optionGrid(
            panel,
            ['☀️', '🌅', '🌙'].map((emoji, key) => ({ emoji, key, label: ['낮', '노을', '밤'][key] })),
            state.sky,
            (it) => {
              state.sky = it.key;
              show();
              pop(stage.firstChild);
              speak(it.label);
            },
          );
        },
      },
      {
        emoji: '🪏',
        label: '뽑기',
        say: '다시 심을 자리를 눌러 봐.',
        render(panel) {
          tool = 'remove';
          panel.innerHTML = '<div class="hint">🌱 → 🪏</div>';
        },
      },
    ]);
  },
};
const friends = ['fish', 'turtle', 'jelly', 'star', 'heart', 'bunny', 'cat', 'panda'];
const food = ['🍤', '🥕', '🍎', '🍓', '🍪', '🍉'];
export const sea = {
  title: '바다 친구들',
  intro: '바다 친구를 고르고 바다를 콕 눌러 봐. 간식도 줄 수 있어!',
  mount({ stage, tools }) {
    const pets = read('sea', [
      { id: 'fish', x: 186, y: 154 },
      { id: 'turtle', x: 379, y: 320 },
      { id: 'jelly', x: 468, y: 124 },
    ]);
    let mode = 'add',
      pet = 'fish',
      snack = 0;
    const svg = stageSvg(
      stage,
      `<defs><linearGradient id="ocean" x2="0" y2="1"><stop stop-color="#a1f4ec"/><stop offset="1" stop-color="#419dda"/></linearGradient></defs>
  <rect width="600" height="480" fill="url(#ocean)" stroke="none"/>
  <path d="M60 0 L0 310 L0 410 L186 0 M278 0 L170 336 L352 0" fill="white" opacity=".18" stroke="none"/>
  ${[42, 90, 500, 555].map((x, i) => g(x, 432, 0.87, p('M0 0 Q-57 -61 -18 -115 Q0 -178 14 -103 Q44 -86 10 0Z', i % 2 ? mint : '#44beb0'), i % 2 ? 14 : -18)).join('')}
  ${p('M0 415 Q104 386 281 424 Q489 465 600 403 V480 H0Z', '#ffe1a1')}
  ${g(94, 436, 0.74, star(pink))}${g(522, 438, 0.58, star())}
  <g class="animals"></g><g class="bubbles"></g>`,
    );
    const layer = svg.querySelector('.animals'),
      bubbles = svg.querySelector('.bubbles');
    function draw() {
      layer.innerHTML = pets
        .map(
          (
            a,
            i,
          ) => `<g transform="translate(${a.x} ${a.y})" data-pet="${i}"><g class="swimmer" style="animation-delay:-${i * 0.79}s"><g>
   ${!['fish', 'jelly', 'turtle', 'star'].includes(a.id) ? e(0, 0, 74, 74, '#d8fcff') : ''}
   ${g(0, 0, 0.63, art[a.id][1])}</g></g></g>`,
        )
        .join('');
      write('sea', pets);
    }
    function bubble() {
      const slot = Array.from({ length: 16 }, (_, i) => i).find(
        (i) => !bubbles.querySelector('[data-slot="' + i + '"]'),
      );
      if (slot === undefined) return;
      const x = 75 + (slot % 4) * 148 + Math.random() * 24,
        y = 62 + (Math.floor(slot / 4) % 4) * 106 + Math.random() * 26;
      bubbles.insertAdjacentHTML(
        'beforeend',
        `<g class="bubble" data-slot="${slot}" transform="translate(${x} ${y})"><circle r="36" fill="#ffffff66" stroke="white"/><ellipse cx="-13" cy="-14" rx="9" ry="6" fill="white" stroke="none"/></g>`,
      );
    }
    draw();
    stage.addEventListener('click', (ev) => {
      const b = ev.target.closest('.bubble');
      if (b) {
        sfx.pop();
        b.remove();
        if (!bubbles.childElementCount) {
          speak('방울이 다 터졌어!');
          sfx.sparkle();
        }
        return;
      }
      let t = ev.target.closest('[data-pet]'),
        i = t ? +t.dataset.pet : -1;
      if (mode === 'bubble') {
        if (bubbles.childElementCount < 16) bubble();
        sfx.tap();
        return;
      }
      if (t) {
        if (mode === 'remove') {
          pets.splice(i, 1);
          draw();
          sfx.swish();
          speak('잘 가!');
          return;
        }
        const a = pets[i];
        pop(t.querySelector('.swimmer > g'));
        sfx.pop();
        if (mode === 'feed') {
          t.insertAdjacentHTML(
            'beforeend',
            `<text x="-30" y="-35" font-size="46" stroke="none" class="yum">${food[snack]}</text>`,
          );
          const bite = t.lastElementChild;
          setTimeout(() => bite.remove(), 800);
          speak('냠냠! 고마워!');
        } else speak(art[a.id][0] + ' 안녕!');
        return;
      }
      if (mode !== 'add') {
        speak('친구를 콕 눌러 봐.');
        return;
      }
      if (pets.length >= 12) {
        speak('바다가 가득 찼어. 손을 흔들어 인사해 줘!');
        return;
      }
      let { x, y } = point(svg, ev);
      pets.push({ id: pet, x: Math.min(524, Math.max(76, x)), y: Math.min(395, Math.max(81, y)) });
      draw();
      pop(layer.lastElementChild.querySelector('.swimmer > g'));
      sfx.sparkle();
      speak(art[pet][0] + ' 안녕!');
    });
    buildTabs(tools, [
      {
        emoji: '🐠',
        label: '친구',
        say: '친구를 골라 빈 곳에 콕!',
        render(panel) {
          mode = 'add';
          bubbles.replaceChildren();
          optionGrid(panel, friends.map(artItem), pet, (it) => {
            pet = it.key;
            speak(it.label + '! 바다에 콕!');
          });
        },
      },
      {
        emoji: '🍓',
        label: '간식',
        say: '간식을 골라 친구를 눌러 봐!',
        render(panel) {
          mode = 'feed';
          bubbles.replaceChildren();
          optionGrid(
            panel,
            food.map((emoji, key) => ({
              emoji,
              key,
              label: ['새우', '당근', '사과', '딸기', '쿠키', '수박'][key],
            })),
            snack,
            (it) => {
              snack = it.key;
              speak(it.label + ' 줄까?');
            },
          );
        },
      },
      {
        emoji: '🫧',
        label: '방울',
        say: '물방울을 톡톡 터뜨려 봐!',
        render(panel) {
          mode = 'bubble';
          bubbles.replaceChildren();
          for (let i = 0; i < 8; i++) bubble();
          panel.innerHTML = '<button class="waterall">🫧<br>더 만들기</button>';
          panel.firstChild.onclick = () => {
            for (let i = 0; i < 5 && bubbles.childElementCount < 16; i++) bubble();
            sfx.pop();
          };
        },
      },
      {
        emoji: '👋',
        label: '보내기',
        say: '집에 갈 친구를 눌러 줘.',
        render(panel) {
          mode = 'remove';
          bubbles.replaceChildren();
          panel.innerHTML = '<div class="hint">🐠 → 👋</div>';
        },
      },
    ]);
  },
};
