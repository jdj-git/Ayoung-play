import { speak } from '../speech.js';
import { sfx } from '../sfx.js';
import { optionGrid, swatchGrid, buildTabs } from '../ui.js';
import { NAME_I } from '../config.js';

const S = 'stroke="#4a3b47" stroke-width="4" stroke-linejoin="round"';
const SKIN = '#ffe0c7';

function shade(hex, amt = -0.18) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + c * amt)));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
}

const HAIR_COLORS = [
  ['갈색', '#7a4a2a'], ['까만색', '#3a2e2e'], ['금색', '#f5c84c'], ['분홍', '#ff9fcf'],
  ['보라', '#b48cff'], ['하늘색', '#8fd3ff'], ['빨강', '#e8583f'], ['민트', '#7fe0c0'],
];
const OUTFIT_COLORS = [
  ['분홍', '#ff8fc7'], ['빨강', '#ff5a5f'], ['노랑', '#ffd93d'], ['하늘색', '#74c0fc'],
  ['파랑', '#4d7cfe'], ['보라', '#a66cff'], ['민트', '#7fe0c0'], ['하양', '#ffffff'],
];
const SHOE_COLORS = [
  ['빨강', '#ff5a5f'], ['분홍', '#ff8fc7'], ['노랑', '#ffd93d'], ['하늘색', '#74c0fc'],
  ['보라', '#a66cff'], ['하양', '#ffffff'], ['검정', '#3a3a3a'], ['금색', '#e6b422'],
];

// ---------- 머리 모양: back(얼굴 뒤) + extra(얼굴 앞) ----------
const CAP = 'M92 112 Q90 42 150 44 Q210 42 208 112 Z';
const HAIRS = {
  long: {
    label: '긴 머리', emoji: '👱‍♀️',
    back: (c) => `<path d="M90 112 Q86 40 150 42 Q214 40 210 112 L222 290 Q150 312 78 290 Z" fill="${c}" ${S}/>`,
    extra: () => '',
  },
  bob: {
    label: '단발', emoji: '💇‍♀️',
    back: (c) => `<path d="M86 112 Q84 40 150 42 Q216 40 214 112 L216 182 Q150 196 84 182 Z" fill="${c}" ${S}/>`,
    extra: () => '',
  },
  pigtails: {
    label: '양갈래', emoji: '🎀',
    back: (c) => `<ellipse cx="72" cy="180" rx="24" ry="62" transform="rotate(12 72 180)" fill="${c}" ${S}/>
      <ellipse cx="228" cy="180" rx="24" ry="62" transform="rotate(-12 228 180)" fill="${c}" ${S}/>
      <path d="${CAP}" fill="${c}" ${S}/>`,
    extra: () => `<circle cx="84" cy="122" r="10" fill="#ff5a8a" ${S}/><circle cx="216" cy="122" r="10" fill="#ff5a8a" ${S}/>`,
  },
  bun: {
    label: '똥머리', emoji: '🍡',
    back: (c) => `<circle cx="150" cy="38" r="34" fill="${c}" ${S}/><path d="${CAP}" fill="${c}" ${S}/>`,
    extra: () => '',
  },
  pony: {
    label: '포니테일', emoji: '🐴',
    back: (c) => `<path d="M196 70 Q262 80 252 170 Q246 230 220 250 Q236 180 196 110 Z" fill="${c}" ${S}/>
      <path d="${CAP}" fill="${c}" ${S}/>`,
    extra: () => `<circle cx="204" cy="78" r="10" fill="#ffd93d" ${S}/>`,
  },
  curly: {
    label: '곱슬머리', emoji: '🌀',
    back: (c) => [[85, 110], [80, 160], [90, 210], [215, 110], [220, 160], [210, 210], [110, 60], [150, 45], [190, 60], [118, 240], [182, 240]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30" fill="${c}" ${S}/>`).join('') +
      `<path d="${CAP}" fill="${c}"/>`,
    extra: () => '',
  },
};
const BANGS = (c) => `<path d="M96 108 Q96 54 150 54 Q204 54 204 108 Q190 82 170 92 Q160 74 146 90 Q126 76 112 96 Q104 92 96 108 Z" fill="${c}" ${S}/>`;

// ---------- 옷 ----------
const OUTFITS = {
  princess: {
    label: '공주 드레스', emoji: '👸',
    svg: (c) => `
      <path d="M150 292 L236 470 Q150 498 64 470 Z" fill="${c}" ${S}/>
      <path d="M96 440 Q150 470 204 440" fill="none" stroke="${shade(c)}" stroke-width="4"/>
      <path d="M150 300 L120 470 M150 300 L180 470" fill="none" stroke="${shade(c)}" stroke-width="3"/>
      <path d="M116 196 L184 196 L172 298 L128 298 Z" fill="${c}" ${S}/>
      <circle cx="113" cy="204" r="18" fill="${shade(c, 0.15)}" ${S}/><circle cx="187" cy="204" r="18" fill="${shade(c, 0.15)}" ${S}/>
      <rect x="126" y="284" width="48" height="16" rx="6" fill="#ffd93d" ${S}/>
      ${[[110, 410], [150, 440], [190, 410], [130, 360], [170, 360]].map(([x, y]) => `<text x="${x}" y="${y}" font-size="18" text-anchor="middle">✨</text>`).join('')}`,
  },
  onepiece: {
    label: '원피스', emoji: '👗',
    svg: (c) => `
      <path d="M114 196 L186 196 L180 288 L214 410 Q150 424 86 410 L120 288 Z" fill="${c}" ${S}/>
      <path d="M132 196 Q150 222 168 196" fill="#fff" ${S}/>
      ${[[130, 250], [168, 262], [118, 340], [150, 320], [186, 350], [140, 385], [176, 395]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff"/>`).join('')}`,
  },
  skirt: {
    label: '티셔츠+치마', emoji: '👚',
    svg: (c) => `
      <path d="M120 290 L180 290 L206 380 Q150 392 94 380 Z" fill="${shade(c, -0.25)}" ${S}/>
      <path d="M112 196 L188 196 L182 298 L118 298 Z" fill="${c}" ${S}/>
      <path d="M112 196 L92 232 L108 240 L120 214 Z M188 196 L208 232 L192 240 L180 214 Z" fill="${c}" ${S}/>
      <text x="150" y="258" font-size="34" text-anchor="middle">💖</text>`,
  },
  overalls: {
    label: '멜빵바지', emoji: '👖',
    svg: (c) => `
      <path d="M112 196 L188 196 L182 298 L118 298 Z" fill="#fff" ${S}/>
      <path d="M112 196 L92 232 L108 240 L120 214 Z M188 196 L208 232 L192 240 L180 214 Z" fill="#fff" ${S}/>
      <path d="M118 290 L182 290 L184 470 L156 470 L150 340 L144 470 L116 470 Z" fill="${c}" ${S}/>
      <rect x="126" y="236" width="48" height="60" rx="6" fill="${c}" ${S}/>
      <path d="M128 238 L118 198 M172 238 L182 198" stroke="${c}" stroke-width="10"/>
      <circle cx="132" cy="246" r="4" fill="#ffd93d"/><circle cx="168" cy="246" r="4" fill="#ffd93d"/>
      <rect x="138" y="258" width="24" height="18" rx="4" fill="${shade(c)}"/>`,
  },
  ballet: {
    label: '발레복', emoji: '🩰',
    svg: (c) => `
      <path d="M120 196 L180 196 L176 300 L178 392 Q150 384 122 392 L124 300 Z" fill="${c}" ${S}/>
      <ellipse cx="150" cy="302" rx="88" ry="20" fill="${shade(c, 0.25)}" ${S}/>
      <ellipse cx="150" cy="296" rx="80" ry="16" fill="${shade(c, 0.1)}" ${S}/>
      <ellipse cx="150" cy="290" rx="70" ry="12" fill="${c}" ${S}/>
      <text x="150" y="240" font-size="22" text-anchor="middle">🌸</text>`,
  },
  pajama: {
    label: '잠옷', emoji: '🌙',
    svg: (c) => `
      <path d="M118 290 L182 290 L184 520 L156 520 L150 340 L144 520 L116 520 Z" fill="${c}" ${S}/>
      <path d="M112 196 L188 196 L184 306 L116 306 Z" fill="${c}" ${S}/>
      <path d="M112 196 L84 300 L104 304 L120 220 Z M188 196 L216 300 L196 304 L180 220 Z" fill="${c}" ${S}/>
      ${[[132, 236], [168, 268], [132, 380], [168, 430], [130, 480]].map(([x, y]) => `<text x="${x}" y="${y}" font-size="20" text-anchor="middle">⭐</text>`).join('')}`,
  },
};

// ---------- 신발 ----------
const SHOES = {
  maryjane: {
    label: '구두', emoji: '👠',
    svg: (c) => [134, 166].map((x) => `<path d="M${x - 18} 540 Q${x - 18} 526 ${x} 526 Q${x + 22} 526 ${x + 22} 548 L${x - 18} 548 Z" fill="${c}" ${S}/>
      <path d="M${x - 10} 530 L${x + 10} 530" stroke="${shade(c, -0.3)}" stroke-width="4"/>`).join(''),
  },
  sneakers: {
    label: '운동화', emoji: '👟',
    svg: (c) => [134, 166].map((x) => `<path d="M${x - 18} 548 L${x - 18} 528 Q${x - 4} 522 ${x + 6} 532 Q${x + 26} 536 ${x + 26} 548 Z" fill="${c}" ${S}/>
      <rect x="${x - 20}" y="544" width="48" height="8" rx="4" fill="#fff" ${S}/>
      <path d="M${x - 6} 530 l8 6 M${x + 2} 532 l8 6" stroke="#fff" stroke-width="3"/>`).join(''),
  },
  boots: {
    label: '장화', emoji: '👢',
    svg: (c) => [134, 166].map((x) => `<path d="M${x - 15} 470 L${x + 13} 470 L${x + 13} 528 Q${x + 28} 532 ${x + 28} 550 L${x - 15} 550 Z" fill="${c}" ${S}/>
      <rect x="${x - 17}" y="466" width="32" height="12" rx="4" fill="${shade(c, 0.2)}" ${S}/>`).join(''),
  },
  sandals: {
    label: '샌들', emoji: '🩴',
    svg: (c) => [134, 166].map((x) => `<rect x="${x - 18}" y="542" width="42" height="8" rx="4" fill="${c}" ${S}/>
      <path d="M${x - 12} 542 Q${x + 2} 526 ${x + 18} 542" fill="none" stroke="${c}" stroke-width="6"/>
      <text x="${x + 3}" y="538" font-size="14" text-anchor="middle">🌸</text>`).join(''),
  },
  ballet: {
    label: '토슈즈', emoji: '🩰',
    svg: (c) => [134, 166].map((x) => `<ellipse cx="${x + 3}" cy="542" rx="20" ry="10" fill="${c}" ${S}/>
      <path d="M${x - 8} 532 L${x - 14} 506 M${x + 12} 532 L${x + 18} 506" stroke="${c}" stroke-width="3"/>`).join(''),
  },
};

// ---------- 장식 ----------
const ACCS = {
  none: { label: '없음', emoji: '🚫', svg: '' },
  tiara: {
    label: '왕관', emoji: '👑',
    svg: `<path d="M108 62 L118 28 L134 50 L150 18 L166 50 L182 28 L192 62 Z" fill="#ffd93d" ${S}/>
      <circle cx="150" cy="44" r="6" fill="#ff5a8a"/><circle cx="124" cy="52" r="4" fill="#74c0fc"/><circle cx="176" cy="52" r="4" fill="#74c0fc"/>`,
  },
  headband: {
    label: '머리띠', emoji: '🎀',
    svg: `<path d="M94 86 Q150 30 206 86" fill="none" stroke="#ff5a8a" stroke-width="12" stroke-linecap="round"/>
      <path d="M190 62 L216 46 L216 80 Z M190 62 L164 46 L164 80 Z" fill="#ff8fc7" ${S}/><circle cx="190" cy="62" r="8" fill="#ff5a8a" ${S}/>`,
  },
  flower: { label: '꽃핀', emoji: '🌺', svg: `<text x="196" y="88" font-size="44" text-anchor="middle">🌺</text>` },
  bunny: {
    label: '토끼 귀', emoji: '🐰',
    svg: `<ellipse cx="118" cy="22" rx="16" ry="44" fill="#fff" ${S} transform="rotate(-12 118 22)"/>
      <ellipse cx="118" cy="26" rx="7" ry="30" fill="#ffc2dc" transform="rotate(-12 118 26)"/>
      <ellipse cx="182" cy="22" rx="16" ry="44" fill="#fff" ${S} transform="rotate(12 182 22)"/>
      <ellipse cx="182" cy="26" rx="7" ry="30" fill="#ffc2dc" transform="rotate(12 182 26)"/>`,
  },
  wand: {
    label: '요술봉', emoji: '🪄',
    svg: `<line x1="232" y1="330" x2="262" y2="200" stroke="#a66cff" stroke-width="7" stroke-linecap="round"/>
      <text x="264" y="204" font-size="44" text-anchor="middle" dominant-baseline="middle">⭐</text>`,
  },
};

export default {
  id: 'doll',
  title: '인형 꾸미기 👸',
  intro: `안녕! 나는 ${NAME_I} 인형이야. 옷이랑 머리랑 신발을 골라 줘!`,
  mount({ stage, tools }) {
    const st = {
      outfit: 'princess', outfitColor: '#ff8fc7',
      hair: 'long', hairColor: '#7a4a2a',
      shoes: 'maryjane', shoeColor: '#ff5a5f',
      acc: 'tiara',
    };

    function draw() {
      const H = HAIRS[st.hair];
      stage.innerHTML = `
        <svg viewBox="20 -40 260 610" preserveAspectRatio="xMidYMid meet">
          <ellipse cx="150" cy="552" rx="90" ry="12" fill="#f3e8ff"/>
          ${H.back(st.hairColor)}
          <!-- 다리, 팔, 목 -->
          <rect x="125" y="380" width="18" height="168" rx="9" fill="${SKIN}" ${S}/>
          <rect x="157" y="380" width="18" height="168" rx="9" fill="${SKIN}" ${S}/>
          <path d="M116 204 Q98 260 96 330" fill="none" stroke="#4a3b47" stroke-width="20" stroke-linecap="round"/>
          <path d="M116 204 Q98 260 96 330" fill="none" stroke="${SKIN}" stroke-width="13" stroke-linecap="round"/>
          <path d="M184 204 Q202 260 204 330" fill="none" stroke="#4a3b47" stroke-width="20" stroke-linecap="round"/>
          <path d="M184 204 Q202 260 204 330" fill="none" stroke="${SKIN}" stroke-width="13" stroke-linecap="round"/>
          <rect x="140" y="160" width="20" height="40" fill="${SKIN}" ${S}/>
          <path d="M118 196 L182 196 L174 300 L126 300 Z" fill="${SKIN}" ${S}/>
          ${SHOES[st.shoes].svg(st.shoeColor)}
          ${OUTFITS[st.outfit].svg(st.outfitColor)}
          <!-- 얼굴 -->
          <circle cx="150" cy="112" r="58" fill="${SKIN}" ${S}/>
          <ellipse cx="128" cy="118" rx="8" ry="11" fill="#4a3b47"/><circle cx="131" cy="113" r="3.5" fill="#fff"/>
          <ellipse cx="172" cy="118" rx="8" ry="11" fill="#4a3b47"/><circle cx="175" cy="113" r="3.5" fill="#fff"/>
          <circle cx="114" cy="136" r="10" fill="#ffb3c7" opacity=".8"/><circle cx="186" cy="136" r="10" fill="#ffb3c7" opacity=".8"/>
          <path d="M138 142 Q150 154 162 142" fill="#ff8fa8" ${S}/>
          ${BANGS(st.hairColor)}
          ${H.extra()}
          ${ACCS[st.acc].svg}
        </svg>`;
      stage.querySelector('svg').animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 260 });
    }
    draw();

    stage.addEventListener('pointerdown', () => {
      if (Math.random() < 0.4) { sfx.sparkle(); speak('예쁘지?'); }
    });

    function choose(field, it, say) {
      st[field] = it.key;
      draw();
      sfx.pop();
      speak(say || `${it.label}!`);
    }
    const asItems = (table) => Object.entries(table).map(([key, v]) => ({ key, label: v.label, emoji: v.emoji }));

    buildTabs(tools, [
      {
        emoji: '👗', label: '옷', say: '무슨 옷을 입을까?',
        render(panel) {
          optionGrid(panel, asItems(OUTFITS), st.outfit, (it) => choose('outfit', it));
          swatchGrid(panel, OUTFIT_COLORS, st.outfitColor, (hex, name) => { st.outfitColor = hex; draw(); sfx.pop(); speak(`${name} 옷!`); });
        },
      },
      {
        emoji: '💇‍♀️', label: '머리', say: '머리 모양을 바꿔 볼까?',
        render(panel) {
          optionGrid(panel, asItems(HAIRS), st.hair, (it) => choose('hair', it));
          swatchGrid(panel, HAIR_COLORS, st.hairColor, (hex, name) => { st.hairColor = hex; draw(); sfx.sparkle(); speak(`${name} 머리!`); });
        },
      },
      {
        emoji: '👟', label: '신발', say: '어떤 신발을 신을까?',
        render(panel) {
          optionGrid(panel, asItems(SHOES), st.shoes, (it) => choose('shoes', it));
          swatchGrid(panel, SHOE_COLORS, st.shoeColor, (hex, name) => { st.shoeColor = hex; draw(); sfx.pop(); speak(`${name} 신발!`); });
        },
      },
      {
        emoji: '👑', label: '장식', say: '반짝반짝 장식을 해 볼까?',
        render(panel) {
          optionGrid(panel, asItems(ACCS), st.acc, (it) => choose('acc', it, it.key === 'none' ? '뺐다!' : undefined));
        },
      },
    ]);
  },
};
