// 아영이 미용실 캐릭터: 머리(자르기·염색·드라이), 화장, 옷을 상태(state)로 그려요.
// 좌표계: viewBox 0 0 400 700 (머리 중심 200,185)

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt)),
  );
  return '#' + ch.map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, '0')).join('');
}

/** 그라디언트 모음 (반짝이는 느낌) */
export class Defs {
  constructor() { this.map = new Map(); }
  grad(hex) {
    const id = 'g' + hex.slice(1);
    if (!this.map.has(id)) {
      this.map.set(id, `<linearGradient id="${id}" x1="0" y1="0" x2=".25" y2="1">
        <stop offset="0" stop-color="${shade(hex, 0.4)}"/><stop offset=".45" stop-color="${hex}"/><stop offset="1" stop-color="${shade(hex, -0.2)}"/></linearGradient>`);
    }
    return `url(#${id})`;
  }
  radial(hex) {
    const id = 'r' + hex.slice(1);
    if (!this.map.has(id)) {
      this.map.set(id, `<radialGradient id="${id}"><stop offset="0" stop-color="${hex}" stop-opacity=".9"/><stop offset="1" stop-color="${hex}" stop-opacity="0"/></radialGradient>`);
    }
    return `url(#${id})`;
  }
  toString() {
    return `<defs>
      <radialGradient id="skinG" cx=".45" cy=".38" r=".75"><stop offset="0" stop-color="#fff3ea"/><stop offset="1" stop-color="#ffd5bd"/></radialGradient>
      <radialGradient id="irisG" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#b07a52"/><stop offset="1" stop-color="#3b2418"/></radialGradient>
      ${[...this.map.values()].join('')}</defs>`;
  }
}

const SKIN = 'url(#skinG)';
const SKIN_LINE = '#e3a98f';
const sk = (c) => `stroke="${shade(c, -0.35)}" stroke-width="2.5" stroke-linejoin="round"`;
const star4 = (x, y, r, fill = '#fff') =>
  `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${fill}" opacity=".95"/>`;
// 아래로 볼록한 물결 프릴 띠
function ruffle(x0, x1, yTop, y, n) {
  const w = (x1 - x0) / n;
  let d = `M${x0} ${yTop} L${x1} ${yTop} L${x1} ${y}`;
  for (let i = 0; i < n; i++) d += ` a${w / 2} ${(w / 2) * 0.75} 0 0 1 ${-w} 0`;
  return d + ' Z';
}
const bow = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0 0 L-22 -14 Q-28 0 -22 14 Z M0 0 L22 -14 Q28 0 22 14 Z" fill="${c}" ${sk(c)}/>
  <path d="M-3 4 L-10 24 M3 4 L10 24" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
  <circle r="6" fill="${shade(c, -0.1)}" ${sk(c)}/></g>`;
const flower = (x, y, r, c) =>
  [0, 72, 144, 216, 288].map((a) => {
    const rad = (a * Math.PI) / 180;
    return `<circle cx="${x + Math.cos(rad) * r}" cy="${y + Math.sin(rad) * r}" r="${r * 0.8}" fill="${c}"/>`;
  }).join('') + `<circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="#ffd93d"/>`;

const rose = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${shade(c, -0.35)}" stroke-width="1.5"/>
  <path d="M${x - r * 0.5} ${y} a${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.5} ${r * 0.5} a${r * 0.3} ${r * 0.3} 0 1 1 ${-r * 0.1} ${-r * 0.6}" fill="none" stroke="${shade(c, -0.35)}" stroke-width="1.5"/>`;
const heart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -2 c-6 -8 -16 0 -8 8 l8 7 l8 -7 c8 -8 -2 -16 -8 -8z" fill="${c}"/>`;

/** 퐁퐁 공주 드레스 (튤 여러 겹 + 퍼프 소매 + 장식) */
function ballGown(c, D, { under, sleeve, deco }) {
  const hem = 604;
  const skirt = (w, y0, col, op = 1) =>
    `<path d="M170 392 L230 392 Q${200 + w * 0.7} 470 ${200 + w} ${hem - 6} Q200 ${hem + 22} ${200 - w} ${hem - 6} Q${200 - w * 0.7} 470 170 392 Z" fill="${col}" opacity="${op}" ${sk(c)}/>`;
  return `
    ${skirt(140, 0, D.grad(under))}
    <path d="${ruffle(64, 336, hem - 16, hem + 4, 12)}" fill="${shade(under, 0.5)}" ${sk(under)}/>
    ${skirt(118, 0, D.grad(c))}
    ${skirt(124, 0, '#ffffff', 0.18)}
    ${[-80, -40, 0, 40, 80].map((dx) => `<path d="M200 400 Q${200 + dx * 0.6} 500 ${200 + dx * 1.3} ${hem - 4}" fill="none" stroke="${shade(c, -0.25)}" stroke-opacity=".35" stroke-width="2.5"/>`).join('')}
    ${deco(c)}
    <path d="M160 292 Q200 306 240 292 L234 402 Q200 414 166 402 Z" fill="${D.grad(c)}" ${sk(c)}/>
    <path d="M176 294 Q200 312 224 294" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    ${[328, 352, 376].map((y) => heart(200, y, 0.55, shade(c, -0.3))).join('')}
    ${[150, 250].map((x) => `<ellipse cx="${x}" cy="312" rx="26" ry="24" fill="${D.grad(sleeve)}" ${sk(sleeve)}/>
      <path d="M${x - 20} 330 Q${x} 340 ${x + 20} 330" fill="none" stroke="#fff" stroke-width="4"/>`).join('')}`;
}

// ---------------- 머리카락 ----------------
export const HAIR_LENGTHS = [
  { y: 250, label: '아주 짧은 머리' },
  { y: 300, label: '단발머리' },
  { y: 385, label: '어깨 머리' },
  { y: 470, label: '긴 머리' },
  { y: 560, label: '아주 긴 머리' },
];
export const HAIR_SEGS = ['L1', 'L2', 'R2', 'R1', 'capL', 'capR'];

function smooth(pts) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const l = pts[pts.length - 1];
  return d + ` L${l[0].toFixed(1)} ${l[1].toFixed(1)}`;
}
function edge(xt, xb, yT, yB, amp, phase) {
  const pts = [];
  const n = Math.max(5, Math.round((yB - yT) / 14));
  const waves = 1.5 + (yB - yT) / 110;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const y = yT + (yB - yT) * t;
    const x = xt + (xb - xt) * Math.pow(t, 1.3) + amp * Math.sin(t * Math.PI * waves + phase) * Math.min(1, t * 2.5);
    pts.push([x, y]);
  }
  return pts;
}

function backHair(h, D) {
  const yB = HAIR_LENGTHS[h.len].y;
  const yTs = [168, 112, 100, 112, 168];
  const yT = 120;
  const f = 8 + h.wave * 20 + h.len * 5;
  const amp = h.wave * 7;
  const tops = [94, 142, 200, 258, 306];
  const bots = [94 - f * 1.5, 142 - f * 0.5, 200, 258 + f * 0.5, 306 + f * 1.5];
  const segs = ['L1', 'L2', 'R2', 'R1'];
  let out = '';
  segs.forEach((id, i) => {
    const c = h.colors[id];
    const L = edge(tops[i], bots[i], yTs[i], yB - (i === 1 || i === 2 ? 0 : 6), amp, i * 1.3);
    const R = edge(tops[i + 1], bots[i + 1], yTs[i + 1], yB - (i === 0 || i === 3 ? 6 : 0), amp, i * 1.3 + 0.8);
    const sag = 10 + h.wave * 8;
    const lb = L[L.length - 1], rb = R[R.length - 1];
    const d = smooth(L) + ` Q${(lb[0] + rb[0]) / 2} ${Math.max(lb[1], rb[1]) + sag} ${rb[0]} ${rb[1]} ` +
      smooth(R.slice().reverse()).replace(/^M/, 'L') + ' Z';
    out += `<path data-seg="${id}" class="hair" d="${d}" fill="${D.grad(c)}" stroke="${shade(c, -0.35)}" stroke-width="2.5" stroke-linejoin="round"/>`;
    // 머릿결
    const mid = edge((tops[i] + tops[i + 1]) / 2, (bots[i] + bots[i + 1]) / 2, yT + 30, yB - 12, amp, i * 1.3 + 0.4);
    out += `<path d="${smooth(mid)}" fill="none" stroke="${shade(c, -0.3)}" stroke-opacity=".35" stroke-width="2.5" pointer-events="none"/>`;
    const hi = edge((tops[i] * 2 + tops[i + 1]) / 3, (bots[i] * 2 + bots[i + 1]) / 3, yT + 40, Math.min(yB - 30, yT + 160), amp, i * 1.3 + 0.2);
    out += `<path d="${smooth(hi)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round" pointer-events="none"/>`;
  });
  return out;
}

function frontHair(h, D) {
  const half = 'M200 82 Q118 82 102 150 Q98 180 106 200 L118 198 Q114 170 124 156 Q138 166 150 156 Q164 168 176 156 Q188 166 200 158 Z';
  const L = h.colors.capL, R = h.colors.capR;
  return `
    <path data-seg="capL" class="hair" d="${half}" fill="${D.grad(L)}" stroke="${shade(L, -0.35)}" stroke-width="2.5" stroke-linejoin="round"/>
    <path data-seg="capR" class="hair" d="${half}" transform="translate(400 0) scale(-1 1)" fill="${D.grad(R)}" stroke="${shade(R, -0.35)}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M140 108 Q200 86 260 108" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round" pointer-events="none"/>
    <path d="M160 124 Q200 112 240 124" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round" pointer-events="none"/>`;
}

// ---------------- 얼굴 ----------------
export const FACE_OPTS = {
  eyes: {
    label: '눈 모양', emoji: '👀', crop: '115 145 170 90',
    items: { round: '동글 눈', sparkle: '별빛 눈', heart: '하트 눈', happy: '웃는 눈', wink: '윙크' },
  },
  nose: {
    label: '코 모양', emoji: '👃', crop: '172 208 56 40',
    items: { dot: '콕 코', button: '동글 코', heart: '하트 코' },
  },
  mouth: {
    label: '입 모양', emoji: '👄', crop: '165 232 70 46',
    items: { smile: '방긋 웃음', open: '하하 웃음', closed: '살짝 웃음', oh: '오!', cat: '고양이 입' },
  },
};
export const IRIS_COLORS = [
  ['갈색', '#8a5636'], ['까만색', '#3a2a2a'], ['파랑', '#3f86e0'], ['초록', '#38a878'],
  ['보라', '#9a64e0'], ['분홍', '#f2609e'], ['금빛', '#d9a12a'], ['하늘색', '#56c2e6'],
];

function irisGrad(D, hex) {
  const id = 'i' + hex.slice(1);
  if (!D.map.has(id)) {
    D.map.set(id, `<radialGradient id="${id}" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="${shade(hex, 0.35)}"/><stop offset="1" stop-color="${shade(hex, -0.55)}"/></radialGradient>`);
  }
  return `url(#${id})`;
}
const heartPath = (x, y, s) => `M${x} ${y + 6 * s} c${-9 * s} ${-7 * s} ${-9 * s} ${-16 * s} ${-3 * s} ${-16 * s} c${2 * s} 0 ${3 * s} ${2 * s} ${3 * s} ${3 * s} c0 ${-1 * s} ${1 * s} ${-3 * s} ${3 * s} ${-3 * s} c${6 * s} 0 ${6 * s} ${9 * s} ${-3 * s} ${16 * s}z`;

function eye(cx, flip, kind, iris, D) {
  const brow = `<path d="M${cx - 16} 160 Q${cx} 152 ${cx + 16} 160" fill="none" stroke="#a0705a" stroke-width="4" stroke-linecap="round"/>`;
  if (kind === 'happy') {
    return `<path d="M${cx - 20} 206 Q${cx} 184 ${cx + 20} 206" fill="none" stroke="#3b2a2a" stroke-width="5" stroke-linecap="round"/>
      <path d="M${cx + 19 * flip} 202 l${7 * flip} -5" stroke="#3b2a2a" stroke-width="3.5" stroke-linecap="round"/>${brow}`;
  }
  const hl = kind === 'sparkle'
    ? `${star4(cx - 5, 197, 8)}${star4(cx + 8, 212, 4)}`
    : `<circle cx="${cx - 6}" cy="196" r="6.5" fill="#fff"/><circle cx="${cx + 7}" cy="212" r="3" fill="#fff"/>`;
  const pupil = kind === 'heart'
    ? `<path d="${heartPath(cx + 1, 204, 1.1)}" fill="#ff5a8a"/>`
    : `<circle cx="${cx + 1}" cy="205" r="9" fill="#2a1810"/>`;
  return `
    <ellipse cx="${cx}" cy="201" rx="21" ry="24" fill="#fff"/>
    <circle cx="${cx + 1}" cy="204" r="18.5" fill="${irisGrad(D, iris)}"/>
    ${pupil}${hl}
    <path d="M${cx - 22} 194 Q${cx} 170 ${cx + 22} 194" fill="none" stroke="#3b2a2a" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M${cx + 21 * flip} 193 l${7 * flip} -6" stroke="#3b2a2a" stroke-width="3.5" stroke-linecap="round"/>${brow}`;
}

const NOSES = {
  dot: '<path d="M196 226 Q200 231 204 226" fill="none" stroke="#d0907a" stroke-width="3" stroke-linecap="round"/>',
  button: '<ellipse cx="200" cy="228" rx="6" ry="4.5" fill="#f4b49c"/><ellipse cx="198" cy="226.5" rx="2.2" ry="1.4" fill="#fff" opacity=".8"/>',
  heart: `<path d="${heartPath(200, 228, 0.55)}" fill="#ff9fb8"/>`,
};

function mouth(kind, lip, gloss) {
  const dark = shade(lip, -0.3);
  switch (kind) {
    case 'open':
      return `<path d="M178 242 Q200 278 222 242 Q200 250 178 242 Z" fill="#a8354a" stroke="${dark}" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="200" cy="260" rx="10" ry="5" fill="#ff8fa3"/>
        <path d="M184 244 Q200 250 216 244" stroke="${lip}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
    case 'closed':
      return `<path d="M184 247 Q200 262 216 247" fill="none" stroke="${lip}" stroke-width="5" stroke-linecap="round"/>`;
    case 'oh':
      return `<ellipse cx="200" cy="252" rx="8" ry="10" fill="#a8354a" stroke="${lip}" stroke-width="3.5"/>`;
    case 'cat':
      return `<path d="M184 246 q8 9 16 0 q8 9 16 0" fill="none" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="200" cy="255" rx="5" ry="3" fill="${lip}"/>`;
    default:
      return `<path d="M180 244 Q200 270 220 244 Q200 251 180 244 Z" fill="${lip}" stroke="${dark}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M190 257 Q200 262 210 257" stroke="#fff" stroke-opacity="${gloss ? 0.8 : 0.3}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  }
}

function face(m, fc, D) {
  const eyeshadow = m.eye
    ? [163, 237].map((cx) => `<ellipse cx="${cx}" cy="184" rx="27" ry="15" fill="${D.radial(m.eye)}"/>`).join('') +
      star4(140, 176, 5) + star4(260, 176, 5) + star4(186, 172, 4) + star4(214, 172, 4)
    : '';
  const blush = [138, 262].map((cx) => `<ellipse cx="${cx}" cy="238" rx="24" ry="16" fill="${D.radial(m.blush)}" opacity="${m.blushOn ? 0.85 : 0.45}"/>`).join('');
  const left = fc.eyes === 'wink' ? 'round' : fc.eyes;
  const right = fc.eyes === 'wink' ? 'happy' : fc.eyes;
  return `<g data-zone="face">
    <circle cx="108" cy="205" r="16" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2"/>
    <circle cx="292" cy="205" r="16" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2"/>
    <ellipse cx="200" cy="185" rx="90" ry="88" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.5"/>
    ${eyeshadow}
    ${blush}
    ${eye(163, -1, left, fc.iris, D)}${eye(237, 1, right, fc.iris, D)}
    ${NOSES[fc.nose] || NOSES.dot}
    ${mouth(fc.mouth, m.lip, m.gloss)}
</g>`;
}

/** 얼굴 고르기 버튼 그림 */
export function faceThumb(state, part, key) {
  const D = new Defs();
  const inner = face(state.makeup, { ...state.face, [part]: key }, D);
  return `<svg viewBox="${FACE_OPTS[part].crop}" preserveAspectRatio="xMidYMid meet">${D}${inner}</svg>`;
}

// ---------------- 몸 ----------------
const ARM_L = 'M158 304 Q138 362 128 420';
const ARM_R = 'M242 304 Q262 362 272 420';
function body() {
  return `
    <rect x="166" y="418" width="26" height="196" rx="13" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.5"/>
    <rect x="208" y="418" width="26" height="196" rx="13" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="2.5"/>
    ${[ARM_L, ARM_R].map((d) => `<path d="${d}" fill="none" stroke="${SKIN_LINE}" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffe2d1" stroke-width="25" stroke-linecap="round"/>`).join('')}
    <circle cx="127" cy="424" r="14" fill="#ffe2d1" stroke="${SKIN_LINE}" stroke-width="2.5"/>
    <circle cx="273" cy="424" r="14" fill="#ffe2d1" stroke="${SKIN_LINE}" stroke-width="2.5"/>
    <rect x="186" y="262" width="28" height="42" fill="#ffe2d1" stroke="${SKIN_LINE}" stroke-width="2.5"/>
    <path d="M156 296 Q200 306 244 296 L238 400 L162 400 Z" fill="#ffe2d1" stroke="${SKIN_LINE}" stroke-width="2.5"/>`;
}
const sleeves = (c, D, r = 22) => [154, 246].map((x) => `<circle cx="${x}" cy="306" r="${r}" fill="${D.grad(shade(c, 0.15))}" ${sk(c)}/>`).join('');
const longSleeves = (c) => [ARM_L, ARM_R].map((d) => `<path d="${d}" fill="none" stroke="${shade(c, -0.35)}" stroke-width="36" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="${c}" stroke-width="31" stroke-linecap="butt"/>`).join('');

// ---------------- 옷 목록 ----------------
export const WARDROBE = {
  dress: {
    label: '드레스', emoji: '👗', crop: '55 280 290 345',
    items: {
      roseGown: {
        label: '장미 공주 드레스', color: '#e8899c',
        draw: (c, D) => ballGown(c, D, {
          under: '#ffe28a', sleeve: '#ffe28a',
          deco: (col) => `${[[150, 470], [180, 520], [236, 500], [262, 560], [120, 560], [210, 580], [290, 590], [160, 590], [250, 440]].map(([x, y], i) => rose(x, y, 8 + (i % 3) * 2, shade(col, -0.12))).join('')}
            ${bow(226, 404, 0.9, shade(col, -0.1))}
            <path d="M230 414 L246 520 M236 414 L262 500" stroke="${shade(col, -0.1)}" stroke-width="6" stroke-linecap="round"/>`,
        }),
      },
      sunGown: {
        label: '노랑 퐁퐁 드레스', color: '#ffd95e',
        draw: (c, D) => ballGown(c, D, {
          under: '#fff6d6', sleeve: '#fff6d6',
          deco: () => `${[[130, 560], [170, 590], [230, 590], [270, 560], [200, 540]].map(([x, y]) => rose(x, y, 10, '#ff9fb8')).join('')}
            ${[[160, 470], [240, 480], [200, 500]].map(([x, y]) => star4(x, y, 7)).join('')}
            ${bow(200, 404, 1, '#ff8fb0')}`,
        }),
      },
      skyGown: {
        label: '하늘 별빛 드레스', color: '#a9d8ff',
        draw: (c, D) => ballGown(c, D, {
          under: '#e6d4ff', sleeve: '#ffffff',
          deco: () => `${[[140, 480], [190, 520], [250, 470], [280, 560], [120, 570], [220, 580], [170, 450], [230, 540]].map(([x, y], i) => star4(x, y, 6 + (i % 3) * 2)).join('')}
            ${bow(200, 404, 1, '#c9a7ff')}`,
        }),
      },
      pinkGown: {
        label: '분홍 리본 드레스', color: '#ffb3d1',
        draw: (c, D) => ballGown(c, D, {
          under: '#ffffff', sleeve: '#ffd1e6',
          deco: (col) => `${[[150, 500], [250, 500], [200, 560], [110, 580], [290, 580]].map(([x, y]) => bow(x, y, 0.55, shade(col, -0.2))).join('')}
            ${[[180, 460], [225, 470], [160, 545], [245, 545]].map(([x, y]) => heart(x, y, 0.7, '#fff')).join('')}
            ${bow(200, 404, 1.1, shade(col, -0.2))}`,
        }),
      },
      princess: {
        label: '공주 드레스', color: '#ff9fcf',
        draw: (c, D) => `
          <path d="M168 392 L232 392 Q292 500 318 590 Q200 628 82 590 Q108 500 168 392 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <path d="${ruffle(84, 316, 578, 600, 10)}" fill="${shade(c, 0.6)}" ${sk(c)}/>
          <path d="M200 402 Q176 500 150 596 M200 402 Q224 500 250 596" fill="none" stroke="${shade(c, -0.2)}" stroke-opacity=".45" stroke-width="3"/>
          <path d="M158 292 Q200 306 242 292 L234 400 Q200 410 166 400 Z" fill="${D.grad(c)}" ${sk(c)}/>
          ${sleeves(c, D)}
          ${bow(200, 400, 0.8, '#ffd93d')}
          ${star4(150, 480, 7)}${star4(250, 500, 8)}${star4(200, 540, 7)}${star4(122, 560, 6)}${star4(278, 556, 6)}${star4(205, 340, 6)}`,
      },
      flower: {
        label: '꽃 원피스', color: '#ffd1e6',
        draw: (c, D) => `
          <path d="M156 292 Q200 304 244 292 L238 392 L276 520 Q200 540 124 520 L162 392 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <path d="M156 294 L134 330 L152 340 L166 312Z M244 294 L266 330 L248 340 L234 312Z" fill="${D.grad(c)}" ${sk(c)}/>
          <path d="M176 290 Q186 316 200 302 Q214 316 224 290 Q200 300 176 290Z" fill="#fff" stroke="${shade(c, -0.35)}" stroke-width="2"/>
          ${[[178, 340], [222, 360], [190, 410], [160, 460], [215, 450], [245, 495], [180, 500], [142, 505]].map(([x, y], i) => flower(x, y, 5, i % 2 ? '#fff' : '#ff8fc7')).join('')}`,
      },
      denim: {
        label: '데님 프릴', color: '#8fb4e6',
        draw: (c, D) => `
          <path d="${ruffle(124, 276, 455, 505, 8)}" fill="#fff" stroke="#d8c8d0" stroke-width="2"/>
          <path d="M164 404 L236 404 L270 470 Q200 486 130 470 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <path d="${ruffle(130, 270, 462, 492, 8)}" fill="${D.grad(shade(c, 0.15))}" ${sk(c)}/>
          <path d="M158 292 Q200 304 242 292 L236 410 L164 410 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <path d="M188 318 L212 338 M212 318 L188 338 M188 346 L212 366 M212 346 L188 366 M188 374 L212 394 M212 374 L188 394" stroke="#ff8fc7" stroke-width="3.5" stroke-linecap="round"/>
          ${sleeves(c, D, 20)}
          <path d="M136 316 Q154 330 172 316 M228 316 Q246 330 264 316" fill="none" stroke="#fff" stroke-width="4"/>
          ${bow(146, 420, 0.55, '#ff8fc7')}${bow(254, 420, 0.55, '#ff8fc7')}
          <path d="M200 440 c-8 -10 -20 0 -10 10 l10 9 l10 -9 c10 -10 -2 -20 -10 -10z" fill="#ffc2dc" stroke="#e9619f" stroke-width="2"/>`,
      },
      tutu: {
        label: '발레 드레스', color: '#ffc2dc',
        draw: (c, D) => `
          <path d="M160 292 Q200 302 240 292 L236 432 Q200 442 164 432 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <ellipse cx="200" cy="438" rx="104" ry="24" fill="${shade(c, 0.5)}" ${sk(c)}/>
          <ellipse cx="200" cy="432" rx="92" ry="19" fill="${shade(c, 0.3)}" ${sk(c)}/>
          <ellipse cx="200" cy="426" rx="78" ry="14" fill="${D.grad(c)}" ${sk(c)}/>
          ${[150, 250].map((x) => `<path d="M${x} 296 L${x + (x < 200 ? -10 : 10)} 320" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`).join('')}
          ${flower(200, 330, 7, '#fff')}${star4(130, 432, 6)}${star4(270, 436, 6)}${star4(200, 448, 5)}`,
      },
      party: {
        label: '리본 드레스', color: '#c9a7ff',
        draw: (c, D) => `
          <path d="M168 398 L232 398 L284 520 Q200 544 116 520 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <path d="${ruffle(116, 284, 508, 540, 9)}" fill="${D.grad(shade(c, 0.35))}" ${sk(c)}/>
          <path d="${ruffle(140, 260, 452, 476, 7)}" fill="${shade(c, 0.25)}" ${sk(c)}/>
          <path d="M158 292 Q200 304 242 292 L234 404 L166 404 Z" fill="${D.grad(c)}" ${sk(c)}/>
          ${sleeves(c, D, 19)}
          ${bow(200, 404, 1.3, '#ff8fc7')}
          ${star4(150, 500, 6)}${star4(250, 495, 6)}${star4(200, 330, 6)}`,
      },
    },
  },
  top: {
    label: '윗옷', emoji: '👚', crop: '115 270 170 160',
    items: {
      blouse: {
        label: '프릴 블라우스', color: '#ffffff',
        draw: (c, D) => `
          <path d="M152 292 Q200 302 248 292 L242 412 L158 412 Z" fill="${D.grad(c)}" stroke="#d9c2cc" stroke-width="2.5" stroke-linejoin="round"/>
          ${[154, 246].map((x) => `<circle cx="${x}" cy="306" r="22" fill="${c}" stroke="#d9c2cc" stroke-width="2.5"/>`).join('')}
          <path d="M172 292 Q186 318 200 300 Q214 318 228 292" fill="#fff" stroke="#ff8fc7" stroke-width="3"/>
          ${[330, 356, 382].map((y) => `<circle cx="200" cy="${y}" r="4" fill="#ff8fc7"/>`).join('')}`,
      },
      tee: {
        label: '하트 티셔츠', color: '#ffe066',
        draw: (c, D) => `
          <path d="M150 292 Q200 304 250 292 L274 332 L254 344 L242 324 L242 412 L158 412 L158 324 L146 344 L126 332 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <path d="M200 356 c-12 -16 -32 0 -16 16 l16 15 l16 -15 c16 -16 -4 -32 -16 -16z" fill="#ff5a8a" stroke="#d63c6c" stroke-width="2"/>
          ${star4(212, 352, 4)}`,
      },
      sailor: {
        label: '세일러 블라우스', color: '#ffffff',
        draw: (c, D) => `
          <path d="M150 292 Q200 304 250 292 L274 332 L254 344 L242 324 L242 412 L158 412 L158 324 L146 344 L126 332 Z" fill="${D.grad(c)}" stroke="#d9c2cc" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M160 292 L200 346 L240 292 L252 300 L228 342 L200 360 L172 342 L148 300 Z" fill="#4d6fd6" stroke="#2f4fae" stroke-width="2"/>
          <path d="M200 346 L186 380 L200 372 L214 380 Z" fill="#ff5a5f" stroke="#c9373c" stroke-width="2"/>`,
      },
      sweater: {
        label: '하트 스웨터', color: '#ff9fcf',
        draw: (c, D) => `
          ${longSleeves(c)}
          <path d="M152 292 Q200 302 248 292 L244 412 L156 412 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <rect x="156" y="398" width="88" height="16" rx="5" fill="${shade(c, -0.12)}" ${sk(c)}/>
          ${[[184, 340], [216, 340], [200, 370]].map(([x, y]) => `<path d="M${x} ${y} c-6 -8 -16 0 -8 8 l8 7 l8 -7 c8 -8 -2 -16 -8 -8z" fill="#fff"/>`).join('')}`,
      },
    },
  },
  bottom: {
    label: '치마·바지', emoji: '👖', crop: '110 385 180 230',
    items: {
      frill: {
        label: '프릴 치마', color: '#ff8fc7',
        draw: (c, D) => `
          <path d="M162 398 L238 398 L262 468 Q200 480 138 468 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <path d="${ruffle(136, 264, 462, 494, 8)}" fill="${shade(c, 0.45)}" ${sk(c)}/>`,
      },
      pleats: {
        label: '주름 치마', color: '#7f9cf5',
        draw: (c, D) => `
          <path d="M162 398 L238 398 L268 486 Q200 498 132 486 Z" fill="${D.grad(c)}" ${sk(c)}/>
          ${[150, 170, 190, 210, 230, 250].map((x) => `<path d="M${200 + (x - 200) * 0.45} 402 L${x} 490" stroke="${shade(c, -0.3)}" stroke-width="2"/>`).join('')}
          <rect x="160" y="396" width="80" height="12" rx="5" fill="${shade(c, -0.15)}" ${sk(c)}/>`,
      },
      denim: {
        label: '데님 치마', color: '#8fb4e6',
        draw: (c, D) => `
          <path d="${ruffle(134, 266, 470, 494, 8)}" fill="#fff" stroke="#d8c8d0" stroke-width="2"/>
          <path d="M162 398 L238 398 L262 478 Q200 488 138 478 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <path d="M200 400 L200 478" stroke="${shade(c, -0.3)}" stroke-width="2" stroke-dasharray="4 4"/>
          ${bow(160, 420, 0.5, '#ff8fc7')}`,
      },
      tulle: {
        label: '반짝 긴치마', color: '#d7b8ff',
        draw: (c, D) => `
          <path d="M162 398 L238 398 L288 560 Q200 580 112 560 Z" fill="${shade(c, 0.4)}" ${sk(c)}/>
          <path d="M164 398 L236 398 L272 540 Q200 556 128 540 Z" fill="${D.grad(c)}" opacity=".9" ${sk(c)}/>
          ${[[150, 470], [240, 480], [200, 520], [175, 430], [258, 540], [128, 540]].map(([x, y]) => star4(x, y, 6)).join('')}`,
      },
      jeans: {
        label: '청바지', color: '#5f86c9',
        draw: (c, D) => `
          <path d="M160 398 L240 398 L240 600 L208 600 L200 470 L192 600 L160 600 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <path d="M160 590 L192 590 M208 590 L240 590" stroke="${shade(c, 0.4)}" stroke-width="5"/>
          <path d="M214 420 q10 14 22 0" fill="none" stroke="${shade(c, 0.4)}" stroke-width="2"/>`,
      },
    },
  },
  shoes: {
    label: '신발', emoji: '👟', crop: '145 560 110 75',
    items: {
      maryjane: {
        label: '빨간 구두', color: '#ff5a5f',
        draw: (c, D) => [179, 221].map((x) => `
          <path d="M${x - 16} 612 Q${x - 16} 596 ${x} 596 Q${x + 18} 596 ${x + 19} 612 Q${x + 19} 624 ${x} 624 Q${x - 16} 624 ${x - 16} 612 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <path d="M${x - 14} 600 L${x + 16} 600" stroke="${shade(c, -0.3)}" stroke-width="4"/><circle cx="${x + 10}" cy="600" r="3" fill="#ffd93d"/>`).join(''),
      },
      glass: {
        label: '반짝 구두', color: '#a9dcff',
        draw: (c, D) => [179, 221].map((x) => `
          <path d="M${x - 16} 612 Q${x - 16} 596 ${x} 596 Q${x + 18} 596 ${x + 19} 612 Q${x + 19} 624 ${x} 624 Q${x - 16} 624 ${x - 16} 612 Z" fill="${D.grad(c)}" ${sk(c)}/>
          ${star4(x - 4, 606, 5)}${star4(x + 9, 615, 3)}${bow(x, 598, 0.3, '#ff8fc7')}`).join(''),
      },
      sneakers: {
        label: '운동화', color: '#ffffff',
        draw: (c, D) => [179, 221].map((x) => `
          <path d="M${x - 17} 614 Q${x - 17} 594 ${x} 594 Q${x + 19} 594 ${x + 20} 614 Z" fill="${D.grad(c)}" stroke="#c9b8c4" stroke-width="2.5"/>
          <rect x="${x - 19}" y="612" width="41" height="11" rx="5" fill="#ff8fc7" stroke="#d65f97" stroke-width="2"/>
          <path d="M${x - 8} 600 l14 0 M${x - 8} 606 l14 0" stroke="#ff8fc7" stroke-width="3" stroke-linecap="round"/>`).join(''),
      },
      sandals: {
        label: '리본 샌들', color: '#ffd93d',
        draw: (c, D) => [179, 221].map((x) => `
          <rect x="${x - 17}" y="616" width="38" height="9" rx="4" fill="${c}" ${sk(c)}/>
          <path d="M${x - 13} 616 Q${x + 2} 596 ${x + 17} 616" fill="none" stroke="${c}" stroke-width="6"/>
          ${flower(x + 2, 604, 4, '#ff8fc7')}`).join(''),
      },
      boots: {
        label: '장화', color: '#ffd93d',
        draw: (c, D) => [179, 221].map((x) => `
          <path d="M${x - 15} 540 L${x + 15} 540 L${x + 15} 600 Q${x + 22} 604 ${x + 22} 624 L${x - 16} 624 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <rect x="${x - 17}" y="534" width="34" height="12" rx="5" fill="${shade(c, 0.4)}" ${sk(c)}/>
          ${flower(x, 580, 4, '#fff')}`).join(''),
      },
      ballet: {
        label: '발레 슈즈', color: '#ffc2dc',
        draw: (c, D) => [179, 221].map((x) => `
          <path d="M${x - 10} 560 L${x + 10} 580 M${x + 10} 560 L${x - 10} 580 M${x - 10} 580 L${x + 10} 600" stroke="${c}" stroke-width="3"/>
          <ellipse cx="${x + 1}" cy="612" rx="18" ry="12" fill="${D.grad(c)}" ${sk(c)}/>`).join(''),
      },
    },
  },
  head: {
    label: '머리 장식', emoji: '👑', crop: '80 30 240 140',
    items: {
      none: { label: '없음', color: '#ffffff', draw: () => '' },
      tiara: {
        label: '티아라', color: '#ffd24a',
        draw: (c, D) => `
          <path d="M146 92 L152 62 L168 80 L184 50 L200 74 L216 50 L232 80 L248 62 L254 92 Q200 82 146 92 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <circle cx="200" cy="72" r="7" fill="#ff5a8a" stroke="#fff" stroke-width="2"/>
          <circle cx="170" cy="82" r="4" fill="#74c0fc"/><circle cx="230" cy="82" r="4" fill="#74c0fc"/>
          ${star4(184, 52, 5)}${star4(216, 52, 5)}`,
      },
      bow: { label: '큰 리본', color: '#ff5a8a', draw: (c) => bow(268, 104, 1.5, c) },
      band: {
        label: '머리띠', color: '#ff8fc7',
        draw: (c) => `<path d="M108 156 Q200 40 292 156" fill="none" stroke="${shade(c, -0.35)}" stroke-width="15" stroke-linecap="round"/>
          <path d="M108 156 Q200 40 292 156" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>
          ${[[126, 116], [158, 86], [200, 76], [242, 86], [274, 116]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join('')}`,
      },
      flowers: {
        label: '꽃 화관', color: '#ff8fc7',
        draw: (c) => [[118, 128], [140, 100], [170, 84], [200, 80], [230, 84], [260, 100], [282, 128]]
          .map(([x, y], i) => flower(x, y, 8, [c, '#fff', '#ffd93d', '#c9a7ff'][i % 4])).join(''),
      },
      bunny: {
        label: '토끼 머리띠', color: '#ffffff',
        draw: () => `
          <ellipse cx="160" cy="44" rx="18" ry="46" transform="rotate(-14 160 44)" fill="#fff" stroke="#e6cbd6" stroke-width="3"/>
          <ellipse cx="160" cy="48" rx="8" ry="32" transform="rotate(-14 160 48)" fill="#ffc2dc"/>
          <ellipse cx="240" cy="44" rx="18" ry="46" transform="rotate(14 240 44)" fill="#fff" stroke="#e6cbd6" stroke-width="3"/>
          <ellipse cx="240" cy="48" rx="8" ry="32" transform="rotate(14 240 48)" fill="#ffc2dc"/>
          <path d="M112 150 Q200 50 288 150" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`,
      },
      pearl: {
        label: '진주 머리띠', color: '#ffffff',
        draw: () => `<path d="M108 156 Q200 40 292 156" fill="none" stroke="#e9dfe6" stroke-width="9" stroke-linecap="round"/>
          ${Array.from({ length: 13 }, (_, k) => {
            const t = k / 12, x = (1 - t) * (1 - t) * 108 + 2 * (1 - t) * t * 200 + t * t * 292, y = (1 - t) * (1 - t) * 156 + 2 * (1 - t) * t * 40 + t * t * 156;
            return `<circle cx="${x}" cy="${y}" r="7" fill="#fffaf5" stroke="#e2d2da" stroke-width="1.5"/><circle cx="${x - 2}" cy="${y - 2}" r="2.2" fill="#fff"/>`;
          }).join('')}`,
      },
      ribbonBand: {
        label: '리본 머리띠', color: '#ff8fc7',
        draw: (c) => `<path d="M108 156 Q200 40 292 156" fill="none" stroke="${shade(c, -0.35)}" stroke-width="13" stroke-linecap="round"/>
          <path d="M108 156 Q200 40 292 156" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>
          ${bow(242, 92, 1.2, c)}`,
      },
      heartBand: {
        label: '하트 머리띠', color: '#ff5a8a',
        draw: (c) => `<path d="M108 156 Q200 40 292 156" fill="none" stroke="${shade(c, -0.35)}" stroke-width="10" stroke-linecap="round"/>
          <path d="M108 156 Q200 40 292 156" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>
          ${[[150, 92, 1.3], [200, 76, 1.8], [250, 92, 1.3]].map(([x, y, k]) => heart(x, y, k, c) + `<circle cx="${x - 3 * k}" cy="${y - 2 * k}" r="${1.6 * k}" fill="#fff" opacity=".7"/>`).join('')}`,
      },
      cat: {
        label: '고양이 귀', color: '#ffc2dc',
        draw: (c) => `${[[-1, 140], [1, 260]].map(([d, x]) => `<path d="M${x - 26} 100 L${x + d * 6} 46 L${x + 26} 100 Z" fill="${c}" stroke="${shade(c, -0.35)}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M${x - 13} 94 L${x + d * 4} 64 L${x + 13} 94 Z" fill="#fff" opacity=".7"/>`).join('')}
          <path d="M112 150 Q200 52 288 150" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`,
      },
    },
  },
  hand: {
    label: '손에 들기', emoji: '🪄', crop: '235 250 140 210',
    items: {
      none: { label: '없음', color: '#ffffff', draw: () => '' },
      wand: {
        label: '요술봉', color: '#c9a7ff',
        draw: (c) => `<path d="M273 430 L306 300" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
          <path d="M310 262 l9 20 22 3 -16 15 4 22 -19 -11 -19 11 4 -22 -16 -15 22 -3 z" fill="#ffd93d" stroke="#e0a800" stroke-width="2.5" stroke-linejoin="round"/>
          ${star4(342, 270, 6)}${star4(290, 290, 4)}`,
      },
      bouquet: {
        label: '꽃다발', color: '#ff8fc7',
        draw: (c) => `<path d="M273 430 L262 380 M273 430 L284 378 M273 430 L298 388" stroke="#5bbf6a" stroke-width="4"/>
          ${flower(262, 372, 9, c)}${flower(286, 366, 9, '#ffd93d')}${flower(302, 384, 8, '#c9a7ff')}${flower(276, 390, 7, '#fff')}
          <path d="M260 420 L286 420 L278 446 L268 446 Z" fill="#fff" stroke="#e6cbd6" stroke-width="2"/>`,
      },
      balloon: {
        label: '하트 풍선', color: '#ff5a8a',
        draw: (c, D) => `<path d="M273 424 Q300 380 300 330" fill="none" stroke="#999" stroke-width="2"/>
          <path d="M300 334 C268 300 268 262 300 270 C332 262 332 300 300 334 Z" fill="${D.grad(c)}" ${sk(c)}/>
          <ellipse cx="290" cy="282" rx="6" ry="9" fill="#fff" opacity=".6"/>`,
      },
      teddy: { label: '곰돌이', color: '#ffffff', draw: () => `<text x="290" y="440" font-size="64" text-anchor="middle">🧸</text>` },
      puppy: { label: '강아지 인형', color: '#ffffff', draw: () => `<text x="290" y="440" font-size="64" text-anchor="middle">🐶</text>` },
    },
  },
};

export const CLOTH_COLORS = [
  ['분홍', '#ff9fcf'], ['연분홍', '#ffd1e6'], ['빨강', '#ff5a5f'], ['주황', '#ffa94d'], ['노랑', '#ffe066'],
  ['민트', '#8fe3c8'], ['하늘색', '#a9dcff'], ['파랑', '#7f9cf5'], ['보라', '#c9a7ff'], ['하양', '#ffffff'],
];
// ---------------- 머리핀 (여러 개 붙이고 끌어서 옮겨요) ----------------
const star5 = (r, c) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ');
  return `<polygon points="${pts}" fill="${c}" stroke="${shade(c, -0.35)}" stroke-width="1.5" stroke-linejoin="round"/>`;
};
export const PINS = {
  bow: { label: '리본 핀', draw: (c) => bow(0, 0, 0.75, c) },
  heart: { label: '하트 핀', draw: (c) => `${heart(0, 3, 1.7, c)}<path transform="translate(0 3) scale(1.7)" d="M0 -2 c-6 -8 -16 0 -8 8 l8 7 l8 -7 c8 -8 -2 -16 -8 -8z" fill="none" stroke="${shade(c, -0.35)}" stroke-width="1"/><circle cx="-6" cy="-3" r="2.5" fill="#fff" opacity=".7"/>` },
  star: { label: '별 핀', draw: (c) => `${star5(15, c)}<circle cx="-4" cy="-4" r="2.2" fill="#fff" opacity=".7"/>` },
  flower: { label: '꽃 핀', draw: (c) => flower(0, 0, 7, c) },
  butterfly: {
    label: '나비 핀',
    draw: (c) => `<ellipse cx="-9" cy="-6" rx="9" ry="7" fill="${c}" stroke="${shade(c, -0.35)}" stroke-width="1.5"/><ellipse cx="9" cy="-6" rx="9" ry="7" fill="${c}" stroke="${shade(c, -0.35)}" stroke-width="1.5"/>
      <ellipse cx="-7" cy="6" rx="6" ry="5" fill="${shade(c, 0.35)}" stroke="${shade(c, -0.35)}" stroke-width="1.5"/><ellipse cx="7" cy="6" rx="6" ry="5" fill="${shade(c, 0.35)}" stroke="${shade(c, -0.35)}" stroke-width="1.5"/>
      <rect x="-2" y="-10" width="4" height="20" rx="2" fill="#6b4a5a"/>`,
  },
  pearl: { label: '진주 핀', draw: () => [-12, 0, 12].map((x) => `<circle cx="${x}" cy="${x * 0.3}" r="6.5" fill="#fffaf5" stroke="#e2d2da" stroke-width="1.5"/><circle cx="${x - 2}" cy="${x * 0.3 - 2}" r="2" fill="#fff"/>`).join('') },
  clip: {
    label: '똑딱 핀',
    draw: (c) => `<rect x="-20" y="-5" width="40" height="10" rx="5" fill="${c}" stroke="${shade(c, -0.35)}" stroke-width="1.5"/><path d="M-14 -2 L12 -2" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-linecap="round"/>`,
  },
};
export const PIN_COLORS = [
  ['분홍', '#ff8fc7'], ['빨강', '#ff5a5f'], ['노랑', '#ffd95e'], ['민트', '#8fe3c8'],
  ['하늘색', '#8fd3ff'], ['보라', '#c9a7ff'], ['하양', '#ffffff'],
];
/** 핀 고르기 버튼 그림 */
export function pinThumb(k, c) {
  const D = new Defs();
  return `<svg viewBox="-24 -24 48 48">${PINS[k].draw(c, D)}</svg>`;
}

export const HAIR_COLORS = [
  ['초코 갈색', '#6b4130'], ['밤색', '#8a4b2a'], ['까만색', '#2e2424'], ['구리색', '#b5532e'],
  ['금색', '#f2c55c'], ['연한 금발', '#f7e2a0'], ['빨강', '#c8452f'], ['주황', '#ff9a3c'],
  ['분홍', '#ff8fc7'], ['연분홍', '#ffc2dc'], ['보라', '#a97cf0'], ['라벤더', '#d4bfff'],
  ['파랑', '#4f7fe8'], ['하늘색', '#74c0fc'], ['민트', '#6fdcc0'], ['은색', '#e4e6ee'],
];
// 무지개 염색: 머리 조각마다 다른 색
export const RAINBOW = { L1: '#ff8fc7', L2: '#ffd95e', R2: '#6fdcc0', R1: '#74c0fc', capL: '#a97cf0', capR: '#ff9a3c' };

export function itemColor(state, cat, key) {
  return state.outfit.colors[`${cat}.${key}`] || WARDROBE[cat].items[key].color;
}

function cape() {
  return `<path d="M178 278 Q200 296 222 278 L262 296 Q300 400 326 560 Q200 600 74 560 Q100 400 138 296 Z" fill="url(#capeG)" stroke="#e6b4c9" stroke-width="2.5" stroke-linejoin="round"/>
    ${[[150, 380], [250, 400], [200, 470], [120, 500], [280, 510], [190, 340], [230, 545], [160, 545]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff" opacity=".8"/>`).join('')}
    <path d="M178 278 Q200 300 222 278" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
}

function chair() {
  return `<rect x="66" y="230" width="268" height="330" rx="80" fill="url(#chairG)" stroke="#c86e98" stroke-width="3"/>
    <path d="M100 260 Q200 236 300 260" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="10" stroke-linecap="round"/>`;
}

export const PUP_AT = 'translate(330 520) scale(.42)';
function puppyFriend() {
  return `<g transform="${PUP_AT}" class="pup">
    <ellipse cx="100" cy="200" rx="60" ry="50" fill="#e8b07a" stroke="#9c6a3c" stroke-width="5"/>
    <ellipse cx="100" cy="100" rx="70" ry="62" fill="#e8b07a" stroke="#9c6a3c" stroke-width="5"/>
    <ellipse cx="38" cy="110" rx="24" ry="48" transform="rotate(20 38 110)" fill="#9c6a3c"/>
    <ellipse cx="162" cy="110" rx="24" ry="48" transform="rotate(-20 162 110)" fill="#9c6a3c"/>
    <ellipse cx="100" cy="130" rx="34" ry="26" fill="#fffaf0"/>
    <ellipse cx="100" cy="118" rx="12" ry="9" fill="#3b2a2a"/>
    <circle cx="74" cy="92" r="9" fill="#3b2a2a"/><circle cx="126" cy="92" r="9" fill="#3b2a2a"/>
    <circle cx="77" cy="89" r="3" fill="#fff"/><circle cx="129" cy="89" r="3" fill="#fff"/>
    <path d="M100 128 Q100 144 88 144 M100 128 Q100 144 112 144" fill="none" stroke="#3b2a2a" stroke-width="4"/>
    <ellipse cx="100" cy="150" rx="9" ry="10" fill="#ff8fa8"/>
    <path d="M100 40 L80 26 L80 54 Z M100 40 L120 26 L120 54 Z" fill="#ff5a8a"/>
  </g>`;
}

/** 캐릭터 전체 그리기. mode: salon | makeup | dress | party */
export function drawCharacter(state, mode) {
  const D = new Defs();
  const o = state.outfit;
  const caped = mode === 'salon' || mode === 'face' || mode === 'makeup';
  let clothes = '';
  if (!caped) {
    const draw = (cat, key) => (key ? WARDROBE[cat].items[key].draw(itemColor(state, cat, key), D) : '');
    clothes = draw('shoes', o.shoes) +
      (o.dress ? draw('dress', o.dress) : draw('bottom', o.bottom) + draw('top', o.top));
  }
  const parts = `
    ${mode === 'salon' ? chair() : ''}
    ${backHair(state.hair, D)}
    ${body()}
    ${clothes}
    ${caped ? cape() : ''}
    ${face(state.makeup, state.face, D)}
    ${frontHair(state.hair, D)}
    ${o.head ? WARDROBE.head.items[o.head].draw(itemColor(state, 'head', o.head), D) : ''}
    ${(state.hair.pins || []).map((pin, i) => `<g class="deco" data-kind="pin" data-i="${i}" transform="translate(${pin.x} ${pin.y}) rotate(${pin.r || 0})"><circle r="20" fill="#fff" opacity="0"/>${PINS[pin.k].draw(pin.c, D)}</g>`).join('')}
    ${(state.makeup.stickers || []).map((st, i) => `<g class="deco" data-kind="sticker" data-i="${i}" transform="translate(${st.x} ${st.y})"><circle r="16" fill="#fff" opacity="0"/><text font-size="26" text-anchor="middle" dominant-baseline="central">${st.e}</text></g>`).join('')}
    ${!caped && o.hand ? WARDROBE.hand.items[o.hand].draw(itemColor(state, 'hand', o.hand), D) : ''}
    ${mode === 'party' ? puppyFriend() : ''}`;
  return `${D}<defs>
      <linearGradient id="capeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9f3"/><stop offset="1" stop-color="#ffc9df"/></linearGradient>
      <linearGradient id="chairG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc0db"/><stop offset="1" stop-color="#f08cb8"/></linearGradient>
    </defs><g class="char">${parts}</g>`;
}

/** 옷 고르기 버튼에 들어갈 작은 그림 */
export function thumb(cat, key, color) {
  const D = new Defs();
  const inner = WARDROBE[cat].items[key].draw(color, D);
  return `<svg viewBox="${WARDROBE[cat].crop}" preserveAspectRatio="xMidYMid meet">${D}${inner}</svg>`;
}

/** 화면 좌표 → 얼굴 그림 좌표 (예전 그림체는 같은 좌표라 그대로) */
export const toHead = (p) => ({ x: p.x, y: p.y });
export const defaultFace = () => ({ eyes: 'round', iris: '#8a5636', nose: 'dot', mouth: 'smile' });

export function defaultState() {
  const brown = '#6b4130';
  return {
    v: 3,
    face: defaultFace(),
    hair: { len: 3, wave: 0, pins: [], colors: Object.fromEntries(HAIR_SEGS.map((s) => [s, brown])) },
    makeup: { blush: '#ffa3bd', blushOn: false, lip: '#f2879a', gloss: false, eye: null, stickers: [] },
    outfit: { dress: null, top: 'tee', bottom: 'frill', shoes: 'maryjane', head: null, hand: null, colors: {} },
  };
}
