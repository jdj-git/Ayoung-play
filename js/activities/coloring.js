import { speak } from '../speech.js';
import { sfx } from '../sfx.js';
import { COLORS, optionGrid, swatchGrid, buildTabs } from '../ui.js';
import { CALL } from '../config.js';

// 색칠할 그림들. class="f" 가 붙은 부분을 눌러서 칠해요.
const S = 'stroke="#4a3b47" stroke-width="5" stroke-linejoin="round"';
const PICTURES = {
  puppy: {
    label: '강아지', emoji: '🐶',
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
    label: '아이스크림', emoji: '🍦',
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

export default {
  id: 'coloring',
  title: '색칠하기 🖍️',
  intro: '색을 고르고, 그림을 콕 눌러서 칠해 보자!',
  mount({ stage, tools }) {
    let color = '#ff8fc7';
    let picture = 'puppy';
    const history = [];

    function draw() {
      stage.innerHTML = `<svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMid meet">${PICTURES[picture].svg}</svg>`;
      // 기울어진 부분(강아지 귀·꼬리)은 회전을 바깥 묶음으로 옮겨요.
      // 그대로 두면 칠할 때 '톡' 효과(CSS transform)가 회전을 덮어써서 다른 곳으로 움직여요.
      stage.querySelectorAll('.f[transform]').forEach((el) => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('transform', el.getAttribute('transform'));
        el.removeAttribute('transform');
        el.replaceWith(g);
        g.appendChild(el);
      });
      history.length = 0;
    }
    draw();

    stage.addEventListener('pointerdown', (e) => {
      const t = e.target.closest('.f');
      if (!t) return;
      history.push([t, t.getAttribute('fill')]);
      t.setAttribute('fill', color);
      t.classList.remove('pop');
      void t.getBBox();
      t.classList.add('pop');
      sfx.pop();
    });

    buildTabs(tools, [
      {
        emoji: '🎨', label: '색깔', say: '무슨 색으로 칠할까?',
        render(panel) {
          swatchGrid(panel, COLORS, color, (hex, name) => {
            color = hex;
            sfx.tap();
            speak(name);
          });
          const row = document.createElement('div');
          row.className = 'tool-row';
          row.style.marginTop = '14px';
          row.innerHTML = `<button class="small-btn" data-a="undo">↩️ 되돌리기</button><button class="small-btn" data-a="clear">🧽 다 지우기</button>`;
          row.querySelector('[data-a=undo]').onclick = () => {
            const last = history.pop();
            if (last) { last[0].setAttribute('fill', last[1]); sfx.swish(); }
          };
          row.querySelector('[data-a=clear]').onclick = () => {
            stage.querySelectorAll('.f').forEach((f) => f.setAttribute('fill', '#fff'));
            history.length = 0;
            sfx.swish();
            speak('깨끗해졌어! 다시 칠해 보자.');
          };
          panel.appendChild(row);
        },
      },
      {
        emoji: '🖼️', label: '그림', say: '어떤 그림을 칠할까?',
        render(panel) {
          optionGrid(
            panel,
            Object.entries(PICTURES).map(([key, p]) => ({ key, label: p.label, emoji: p.emoji })),
            picture,
            (it) => {
              picture = it.key;
              draw();
              sfx.pop();
              speak(`${it.label}! ${CALL}, 예쁘게 칠해 줘.`);
            },
          );
        },
      },
    ]);
  },
};
