// 배경 그림 (캐릭터 뒤에 깔려요). viewBox 0 0 800 600, 화면을 꽉 채워요.

const mirrors = [90, 330, 570]
  .map(
    (x) => `
  <path d="M${x} 470 L${x} 150 Q${x} 60 ${x + 70} 60 Q${x + 140} 60 ${x + 140} 150 L${x + 140} 470 Z" fill="url(#mirG)" stroke="#d9b26a" stroke-width="7"/>
  <path d="M${x + 30} 120 L${x + 60} 90 M${x + 30} 160 L${x + 90} 100" stroke="#fff" stroke-width="6" stroke-opacity=".6" stroke-linecap="round"/>`,
  )
  .join('');
const lamps = [260, 520]
  .map(
    (x) => `
  <line x1="${x}" y1="0" x2="${x}" y2="70" stroke="#d9b26a" stroke-width="3"/>
  <circle cx="${x}" cy="90" r="22" fill="#fffdf6" stroke="#e8cf9c" stroke-width="3"/>
  <circle cx="${x}" cy="90" r="40" fill="#fff7d6" opacity=".35"/>`,
  )
  .join('');
const plant = (x, y) => `
  <path d="M${x - 22} ${y} L${x + 22} ${y} L${x + 16} ${y + 40} L${x - 16} ${y + 40} Z" fill="#f4f1ec" stroke="#d9b26a" stroke-width="3"/>
  ${[
    [-24, -30],
    [0, -50],
    [22, -34],
    [-12, -62],
    [14, -66],
  ]
    .map(
      ([dx, dy]) =>
        `<ellipse cx="${x + dx}" cy="${y + dy}" rx="12" ry="26" transform="rotate(${dx} ${x + dx} ${y + dy})" fill="#7cc58a"/>`,
    )
    .join('')}`;

const SALON = `
  <defs>
    <linearGradient id="wallS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf6"/><stop offset="1" stop-color="#f8ebe3"/></linearGradient>
    <linearGradient id="mirG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef3f7"/><stop offset="1" stop-color="#cdd8e2"/></linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#wallS)"/>
  ${mirrors}${lamps}
  ${plant(40, 430)}${plant(760, 430)}
  <rect y="470" width="800" height="130" fill="#f6efe9"/>
  <rect y="470" width="800" height="10" fill="#d9b26a"/>
  ${[
    [60, 520],
    [700, 530],
  ]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="40" ry="10" fill="#ead7cc"/>`)
    .join('')}`;

const MAKEUP = `
  <defs><linearGradient id="wallM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeef5"/><stop offset="1" stop-color="#ffd9e8"/></linearGradient></defs>
  <rect width="800" height="600" fill="url(#wallM)"/>
  <circle cx="400" cy="270" r="250" fill="#fff8fb" stroke="#f4b6cf" stroke-width="14"/>
  ${Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return `<circle cx="${400 + Math.cos(a) * 272}" cy="${270 + Math.sin(a) * 272}" r="15" fill="#fffbe6" stroke="#f2d98f" stroke-width="3"/>`;
  }).join('')}
  <rect y="520" width="800" height="80" fill="#f7c6da"/>
  ${[
    [90, 500, '#c9a7ff'],
    [140, 490, '#ff8fc7'],
    [670, 495, '#8fe3c8'],
    [720, 505, '#ffd93d'],
  ]
    .map(
      ([x, y, c]) =>
        `<rect x="${x - 14}" y="${y}" width="28" height="${520 - y}" rx="6" fill="${c}" stroke="#fff" stroke-width="3"/><rect x="${x - 6}" y="${y - 14}" width="12" height="16" rx="3" fill="#d9b26a"/>`,
    )
    .join('')}`;

const hanger = (x, c, long) => `
  <path d="M${x} 90 q0 -12 10 -12 q10 0 6 10 L${x} 100" fill="none" stroke="#c9a46a" stroke-width="3"/>
  <path d="M${x - 34} 120 L${x} 98 L${x + 34} 120 L${x + 26} ${long ? 330 : 250} L${x - 26} ${long ? 330 : 250} Z" fill="${c}" stroke="#fff" stroke-width="2" opacity=".95"/>`;
const DRESS = `
  <defs><linearGradient id="wallD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1f6"/><stop offset="1" stop-color="#fbe0ea"/></linearGradient></defs>
  <rect width="800" height="600" fill="url(#wallD)"/>
  <rect x="20" y="40" width="250" height="330" rx="10" fill="#fbe9f0" stroke="#f0c6d8" stroke-width="5"/>
  <line x1="30" y1="88" x2="260" y2="88" stroke="#d9b26a" stroke-width="5"/>
  ${[
    ['#ffd1e6', 1],
    ['#e6d4ff', 0],
    ['#cfe8ff', 1],
    ['#fff3c4', 0],
    ['#ffc9d9', 1],
  ]
    .map(([c, l], i) => hanger(62 + i * 46, c, l))
    .join('')}
  <rect x="560" y="40" width="220" height="330" rx="10" fill="#fbe9f0" stroke="#f0c6d8" stroke-width="5"/>
  ${[130, 220, 310].map((y) => `<rect x="570" y="${y}" width="200" height="8" fill="#f0c6d8"/>`).join('')}
  ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<path d="M${590 + c * 62} ${122 + r * 90} q8 -24 30 -16 q10 4 12 16 z" fill="${['#ff8fc7', '#ffd93d', '#a9dcff'][(r + c) % 3]}" stroke="#fff" stroke-width="2"/>`).join('')).join('')}
  <path d="M330 40 L330 330 Q400 300 470 330 L470 40 Z" fill="#e3f1ff" stroke="#fff" stroke-width="10"/>
  <rect y="400" width="800" height="200" fill="#f3dbe5"/>
  <ellipse cx="400" cy="530" rx="300" ry="62" fill="#ecc6d6"/>
  <ellipse cx="400" cy="524" rx="280" ry="52" fill="#f5d6e3"/>`;

const balloon = (
  x,
  y,
  c,
) => `<path d="M${x} ${y + 34} q-6 60 8 120" fill="none" stroke="#999" stroke-width="2"/>
  <ellipse cx="${x}" cy="${y}" rx="26" ry="32" fill="${c}"/><ellipse cx="${x - 8}" cy="${y - 12}" rx="6" ry="10" fill="#fff" opacity=".55"/>`;
const PARTY = `
  <defs>
    <linearGradient id="skyP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc7ff"/><stop offset="1" stop-color="#d9f0ff"/></linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#skyP)"/>
  ${[
    [120, 80],
    [560, 60],
    [380, 120],
  ]
    .map(
      ([x, y]) =>
        `<g fill="#fff"><circle cx="${x}" cy="${y}" r="28"/><circle cx="${x + 30}" cy="${y - 12}" r="34"/><circle cx="${x + 64}" cy="${y}" r="26"/></g>`,
    )
    .join('')}
  ${[
    [40, 330],
    [110, 300],
    [690, 310],
    [760, 330],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="70" fill="#7bc77e"/>`)
    .join('')}
  <rect y="360" width="800" height="240" fill="#9fdc8b"/>
  <path d="M250 600 L250 250 Q400 90 550 250 L550 600" fill="none" stroke="#fff" stroke-width="16"/>
  ${Array.from({ length: 16 }, (_, i) => {
    const t = i / 15;
    const a = Math.PI * (1 - t);
    const x = 400 + Math.cos(a) * 150;
    const y = t < 0.02 || t > 0.98 ? 260 : 250 - Math.sin(a) * 140;
    return `<circle cx="${x}" cy="${y}" r="16" fill="${['#ffc2dc', '#fff', '#ff8fc7'][i % 3]}"/>`;
  }).join('')}
  ${[
    [250, 320],
    [250, 400],
    [250, 480],
    [550, 320],
    [550, 400],
    [550, 480],
  ]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="14" fill="${['#ffc2dc', '#fff'][i % 2]}"/>`)
    .join('')}
  <path d="M0 40 Q400 130 800 40" fill="none" stroke="#fff" stroke-width="3"/>
  ${Array.from({ length: 12 }, (_, i) => {
    const x = 33 + i * 67;
    const y = 40 + Math.sin((x / 800) * Math.PI) * 45;
    return `<path d="M${x - 16} ${y} L${x + 16} ${y} L${x} ${y + 30} Z" fill="${['#ff8fc7', '#ffd93d', '#a9dcff', '#c9a7ff'][i % 4]}"/>`;
  }).join('')}
  ${balloon(110, 200, '#ff8fc7')}${balloon(160, 170, '#ffd93d')}${balloon(650, 180, '#c9a7ff')}${balloon(700, 210, '#8fe3c8')}
  ${[
    [60, 520],
    [140, 560],
    [660, 540],
    [740, 520],
    [320, 570],
    [480, 575],
  ]
    .map(
      ([x, y], i) =>
        `<g>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${x + Math.cos((a * Math.PI) / 180) * 8}" cy="${y + Math.sin((a * Math.PI) / 180) * 8}" r="7" fill="${['#fff', '#ffc2dc', '#ffd93d'][i % 3]}"/>`).join('')}<circle cx="${x}" cy="${y}" r="5" fill="#ffb000"/></g>`,
    )
    .join('')}`;

export const SCENES = { salon: SALON, face: MAKEUP, makeup: MAKEUP, dress: DRESS, party: PARTY };

export function sceneSvg(mode) {
  return `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENES[mode]}</svg>`;
}
