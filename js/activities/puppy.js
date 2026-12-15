import { read, write, pop } from '../play.js';
import { g, art, outline } from '../art.js';
import { speak } from '../speech.js';
import { sfx } from '../sfx.js';
import { optionGrid, buildTabs } from '../ui.js';
import { NAME_I } from '../config.js';

const FURS = [
  { key: 'brown', label: '갈색', emoji: '🟤', fur: '#d9a066', ear: '#9c6a3c' },
  { key: 'white', label: '하양', emoji: '⚪', fur: '#fffaf0', ear: '#f0c9a0' },
  { key: 'cream', label: '크림', emoji: '🟡', fur: '#f6dfae', ear: '#d9a45f' },
  { key: 'black', label: '까망', emoji: '⚫', fur: '#5a5050', ear: '#2f2a2a' },
  { key: 'gray', label: '회색', emoji: '🩶', fur: '#c4c4cc', ear: '#8c8c96' },
];

const S = 'stroke="#4a3b47" stroke-width="5" stroke-linejoin="round"';

// 옷: 몸통 모양(clip) 안에만 그려져요
const CLOTHES = {
  none: { label: '없음', emoji: '🚫', svg: '' },
  stripe: {
    label: '줄무늬 티',
    emoji: '👕',
    svg: `<rect x="100" y="225" width="200" height="160" fill="#74c0fc"/>
      <rect x="100" y="250" width="200" height="14" fill="#fff"/><rect x="100" y="282" width="200" height="14" fill="#fff"/>
      <rect x="100" y="314" width="200" height="14" fill="#fff"/>`,
  },
  dress: {
    label: '원피스',
    emoji: '👗',
    svg: `<rect x="100" y="225" width="200" height="160" fill="#ff8fc7"/>
      ${[
        [140, 260],
        [190, 250],
        [240, 265],
        [160, 305],
        [215, 300],
        [260, 320],
        [130, 330],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff"/>`)
        .join('')}
      <path d="M105 352 Q120 372 135 352 Q150 372 165 352 Q180 372 195 352 Q210 372 225 352 Q240 372 255 352 Q270 372 285 352 Q300 372 300 352 L300 385 L100 385 Z" fill="#ffd1e6"/>`,
  },
  raincoat: {
    label: '우비',
    emoji: '🧥',
    svg: `<rect x="100" y="225" width="200" height="160" fill="#ffd93d"/>
      <line x1="200" y1="228" x2="200" y2="380" stroke="#d6a800" stroke-width="5"/>
      <circle cx="214" cy="262" r="7" fill="#fff" stroke="#d6a800" stroke-width="3"/>
      <circle cx="214" cy="295" r="7" fill="#fff" stroke="#d6a800" stroke-width="3"/>
      <circle cx="214" cy="328" r="7" fill="#fff" stroke="#d6a800" stroke-width="3"/>`,
  },
  sweater: {
    label: '스웨터',
    emoji: '🧶',
    svg: `<rect x="100" y="225" width="200" height="160" fill="#a66cff"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${110 + i * 32} 280 l16 -16 l16 16" fill="none" stroke="#fff" stroke-width="5"/>`).join('')}
      <rect x="100" y="345" width="200" height="40" fill="#8a4cf0"/>`,
  },
  hero: {
    label: '망토',
    emoji: '🦸',
    svg: `<rect x="100" y="225" width="200" height="160" fill="#ff5a5f"/>
      <path d="M200 262 l9 18 20 3 -15 14 4 20 -18 -10 -18 10 4 -20 -15 -14 20 -3 z" fill="#ffd93d"/>`,
  },
};

const HATS = {
  none: { label: '없음', emoji: '🚫', svg: '' },
  crown: {
    label: '왕관',
    emoji: '👑',
    svg: `<text x="200" y="78" font-size="96" text-anchor="middle">👑</text>`,
  },
  bow: {
    label: '큰 리본',
    emoji: '🎀',
    svg: `<text x="255" y="92" font-size="80" text-anchor="middle">🎀</text>`,
  },
  party: {
    label: '고깔모자',
    emoji: '🥳',
    svg: `<path d="M160 88 L200 -4 L240 88 Z" fill="#ff8fc7" ${S}/>
      <path d="M172 60 L228 60 M184 32 L216 32" stroke="#fff" stroke-width="8"/>
      <circle cx="200" cy="-4" r="14" fill="#ffd93d" ${S}/>`,
  },
  tophat: {
    label: '신사 모자',
    emoji: '🎩',
    svg: `<text x="200" y="82" font-size="96" text-anchor="middle">🎩</text>`,
  },
  cap: {
    label: '야구 모자',
    emoji: '🧢',
    svg: `<text x="200" y="86" font-size="96" text-anchor="middle">🧢</text>`,
  },
  flower: {
    label: '꽃',
    emoji: '🌻',
    svg: `<text x="140" y="92" font-size="64" text-anchor="middle">🌻</text>`,
  },
};

const GLASSES = {
  none: { label: '없음', emoji: '🚫', svg: '' },
  heart: {
    label: '하트 안경',
    emoji: '💗',
    svg: `${[168, 232].map((x) => `<path transform="translate(${x} 140)" d="M0 14 C-34 -8 -22 -36 0 -18 C22 -36 34 -8 0 14 Z" fill="rgba(255,90,150,.55)" stroke="#e9619f" stroke-width="5"/>`).join('')}
      <path d="M186 132 Q200 124 214 132" fill="none" stroke="#e9619f" stroke-width="5"/>`,
  },
  round: {
    label: '동그란 안경',
    emoji: '👓',
    svg: `<circle cx="168" cy="140" r="24" fill="rgba(255,255,255,.25)" stroke="#4a3b47" stroke-width="5"/>
      <circle cx="232" cy="140" r="24" fill="rgba(255,255,255,.25)" stroke="#4a3b47" stroke-width="5"/>
      <path d="M192 138 Q200 132 208 138" fill="none" stroke="#4a3b47" stroke-width="5"/>`,
  },
  sun: {
    label: '선글라스',
    emoji: '🕶️',
    svg: `<rect x="138" y="124" width="56" height="34" rx="14" fill="#2f2a2a" stroke="#2f2a2a" stroke-width="4"/>
      <rect x="206" y="124" width="56" height="34" rx="14" fill="#2f2a2a" stroke="#2f2a2a" stroke-width="4"/>
      <path d="M194 136 L206 136" stroke="#2f2a2a" stroke-width="6"/>
      <path d="M148 132 L162 132" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  },
};

const NECKS = {
  none: { label: '없음', emoji: '🚫', svg: '' },
  collar: {
    label: '방울 목걸이',
    emoji: '🔔',
    svg: `<rect x="138" y="218" width="124" height="22" rx="11" fill="#ff5a5f" ${S}/>
      <circle cx="200" cy="252" r="14" fill="#ffd93d" ${S}/><line x1="200" y1="252" x2="200" y2="264" stroke="#4a3b47" stroke-width="4"/>`,
  },
  bowtie: {
    label: '나비넥타이',
    emoji: '🎀',
    svg: `<path d="M200 232 L160 210 L160 254 Z M200 232 L240 210 L240 254 Z" fill="#4d7cfe" ${S}/>
      <circle cx="200" cy="232" r="11" fill="#4d7cfe" ${S}/>`,
  },
  scarf: {
    label: '목도리',
    emoji: '🧣',
    svg: `<rect x="132" y="212" width="136" height="30" rx="15" fill="#2ecc71" ${S}/>
      <rect x="228" y="228" width="30" height="70" rx="10" fill="#2ecc71" ${S}/>
      <path d="M233 290 v12 M243 290 v12 M253 290 v12" stroke="#4a3b47" stroke-width="4"/>`,
  },
  pearls: {
    label: '진주 목걸이',
    emoji: '📿',
    svg: [...Array(9)]
      .map((_, i) => {
        const a = Math.PI * (0.15 + (0.7 * i) / 8);
        return `<circle cx="${200 - Math.cos(a) * 64}" cy="${208 + Math.sin(a) * 34}" r="10" fill="#fffaf5" stroke="#c9b8c4" stroke-width="3"/>`;
      })
      .join(''),
  },
};

for (const [key, c] of Object.entries({
  bunny: '#f9a6c4',
  fish: '#8ddaea',
  flower: '#cbb4fa',
  rainbow: '#ffcf65',
  heart: '#fc93a7',
  bear: '#92ddbc',
  star: '#9cabec',
  cat: '#ffa882',
})) {
  const [label, body] = art[key];
  CLOTHES[key] = {
    label: label + ' 티',
    html: `<svg viewBox="0 0 200 150" ${outline}><rect x="6" y="6" width="188" height="138" rx="39" fill="${c}"/>${g(100, 72, 0.58, body)}</svg>`,
    svg: `<rect x="85" y="214" width="230" height="165" fill="${c}"/><g ${outline}>${g(200, 301, 0.44, body)}</g>`,
  };
  HATS[key + 'pin'] = {
    label: label + ' 핀',
    html: `<svg viewBox="-120 -120 240 240" ${outline}>${body}</svg>`,
    svg: `<g ${outline}>${g(250, 93, 0.39, body, 23)}</g>`,
  };
}
const SPEAK = {
  none: '벗었다!',
};

export default {
  id: 'puppy',
  title: '강아지 옷 입히기 🐕',
  intro: `멍멍! 나는 ${NAME_I} 강아지야. 예쁜 옷 입혀 줘!`,
  mount({ stage, tools }) {
    const state = read('puppy', {
      fur: 'brown',
      clothes: 'none',
      hat: 'none',
      glasses: 'none',
      neck: 'collar',
    });

    function draw(field) {
      write('puppy', state);
      const f = FURS.find((x) => x.key === state.fur);
      stage.innerHTML = `
        <svg viewBox="0 -20 400 440" preserveAspectRatio="xMidYMid meet">
          <defs><clipPath id="pupBody"><ellipse cx="200" cy="300" rx="95" ry="75"/></clipPath></defs>
          <ellipse cx="200" cy="395" rx="150" ry="18" fill="#eaf3ff"/>
          <ellipse cx="300" cy="255" rx="16" ry="42" transform="rotate(35 300 255)" fill="${f.fur}" ${S}/>
          <ellipse cx="200" cy="300" rx="95" ry="75" fill="${f.fur}" ${S}/>
          <g data-piece="clothes" clip-path="url(#pupBody)">${CLOTHES[state.clothes].svg}</g>
          <ellipse cx="200" cy="300" rx="95" ry="75" fill="none" ${S}/>
          <ellipse cx="160" cy="362" rx="26" ry="28" fill="${f.fur}" ${S}/>
          <ellipse cx="240" cy="362" rx="26" ry="28" fill="${f.fur}" ${S}/>
          <path d="M150 380 v-10 M160 382 v-10 M170 380 v-10 M230 380 v-10 M240 382 v-10 M250 380 v-10" stroke="#4a3b47" stroke-width="3"/>
          <ellipse cx="200" cy="150" rx="88" ry="78" fill="${f.fur}" ${S}/>
          <ellipse cx="118" cy="160" rx="30" ry="62" transform="rotate(22 118 160)" fill="${f.ear}" ${S}/>
          <ellipse cx="282" cy="160" rx="30" ry="62" transform="rotate(-22 282 160)" fill="${f.ear}" ${S}/>
          <ellipse cx="200" cy="190" rx="44" ry="32" fill="#fffaf0" ${S}/>
          <ellipse cx="200" cy="214" rx="11" ry="12" fill="#ff8fa8" ${S}/>
          <ellipse cx="200" cy="176" rx="15" ry="11" fill="#4a3b47"/>
          <path d="M200 186 Q200 202 184 202 M200 186 Q200 202 216 202" fill="none" ${S}/>
          <circle cx="168" cy="140" r="10" fill="#4a3b47"/><circle cx="171" cy="137" r="3.5" fill="#fff"/>
          <circle cx="232" cy="140" r="10" fill="#4a3b47"/><circle cx="235" cy="137" r="3.5" fill="#fff"/>
          <circle cx="148" cy="178" r="10" fill="#ffb3c7" opacity=".7"/><circle cx="252" cy="178" r="10" fill="#ffb3c7" opacity=".7"/>
          <g data-piece="neck">${NECKS[state.neck].svg}</g>
          <g data-piece="glasses">${GLASSES[state.glasses].svg}</g>
          <g data-piece="hat">${HATS[state.hat].svg}</g>
        </svg>`;
      const svg = stage.querySelector('svg');
      pop(svg.querySelector('[data-piece="' + field + '"]'));
      svg.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], {
        duration: 250,
      });
    }
    draw();

    // 강아지를 쓰다듬으면 멍멍!
    stage.addEventListener('pointerdown', () => {
      pop(stage.querySelector('svg'));
      sfx.pop();
      speak('멍멍!');
    });

    function tab(emoji, label, say, field, table) {
      return {
        emoji,
        label,
        say,
        render(panel) {
          optionGrid(
            panel,
            Object.entries(table).map(([key, v]) => ({ key, label: v.label, emoji: v.emoji, html: v.html })),
            state[field],
            (it) => {
              state[field] = it.key;
              draw(field);
              sfx.pop();
              speak(SPEAK[it.key] || `${it.label}!`);
            },
          );
        },
      };
    }

    buildTabs(tools, [
      tab('👕', '옷', '무슨 옷을 입혀 줄까?', 'clothes', CLOTHES),
      tab('👑', '모자', '모자를 씌워 줄까?', 'hat', HATS),
      tab('👓', '안경', '안경을 씌워 볼까?', 'glasses', GLASSES),
      tab('🎀', '목', '목에 뭘 해 줄까?', 'neck', NECKS),
      {
        emoji: '🐾',
        label: '털색',
        say: '강아지 털 색깔을 골라 봐!',
        render(panel) {
          optionGrid(panel, FURS, state.fur, (it) => {
            state.fur = it.key;
            draw();
            sfx.pop();
            speak(`${it.label} 강아지!`);
          });
        },
      },
    ]);
  },
};
