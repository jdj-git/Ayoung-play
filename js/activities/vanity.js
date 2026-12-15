import { charm } from './charms.js';
// Tools share the same face coordinates and artwork in all four rooms.
export const shades = [
  '#ff536c',
  '#ff904b',
  '#ef53b6',
  '#a46df4',
  '#59a9fc',
  '#30c9ab',
  '#ffbd36',
  '#bc6277',
];
export const shadeNames = ['딸기', '복숭아', '분홍', '포도', '하늘', '민트', '꿀', '장미'];
export const eyeNames = [
  '원래 갈색',
  '진한 밤색',
  '황금빛',
  '풀잎 초록',
  '바다 파랑',
  '민트',
  '보라',
  '장미 분홍',
];
export const eyeColors = [
  '#91461c',
  '#443035',
  '#e59a26',
  '#70ad51',
  '#348df5',
  '#20bbaa',
  '#975ae9',
  '#ed609b',
];
export const kit = [
  ['볼 브러시', '양 볼을 살살 문질러 봐.', 'brush'],
  ['립스틱', '입술을 따라 쓱 칠해 봐.', 'lip'],
  ['아이섀도', '눈 위를 살살 칠해 봐.', 'shadow'],
  ['눈동자', '마음에 드는 눈 색을 골라 봐.', 'iris'],
  ['지우개', '지우고 싶은 곳을 쓱쓱 문질러 봐.', 'erase'],
  ...[
    ['하트', 'heart', 0],
    ['꽃송이', 'flower', 2],
    ['나비', 'butterfly', 3],
    ['보석', 'gem', 4],
    ['무지개', 'arc', 0],
    ['리본', 'bow', 2],
    ['토끼', 'bunny', 0],
  ].map(([name, type, tint]) => [name, '얼굴 어디든 콕 붙여 봐.', type, tint]),
];
export const needsColor = (i) => ['brush', 'lip', 'shadow'].includes(kit[i]?.[2]);
export function upgradeMake(make) {
  make.stickers ??= [];
  for (const side of ['L', 'R']) {
    const old = make['stamp' + side];
    if (old) {
      const [col, , type, u, y] = old;
      make.stickers.push({ col, type, x: side === 'L' ? -u : u, y });
    }
    for (const key of ['stamp', 'dots', 'star']) delete make[key + side];
  }
}
export function applyPaint(make, drag, x, y, distance, remember) {
  const [, , type, tint] = kit[drag.brush];
  const u = Math.abs(x),
    side = x < 0 ? 'L' : 'R';
  const change = () => {
    if (!drag.changed) remember();
    drag.changed = true;
  };
  // Store signed, head-relative positions, including the forehead and chin.
  if (tint !== undefined) {
    if (y > 1 || y < -238 || u > 109 || (x / 111) ** 2 + ((y + 119) / 124) ** 2 > 1.05) return;
    change();
    if (!drag.item) {
      drag.item = { type, col: shades[drag.color] || shades[tint] };
      make.stickers.push(drag.item);
    }
    drag.item.x = x;
    drag.item.y = y;
    return true;
  }
  if (type === 'erase') {
    // Sample the whole stroke, including gaps between fast pointer events.
    const from = drag.lastPoint;
    drag.lastPoint = { x, y };
    if (!from) return false;
    const length = Math.hypot(x - from.x, y - from.y);
    if (!length) return false;
    drag.travel = (drag.travel || 0) + length;
    if (drag.travel < 3) return false;
    const steps = Math.ceil(length / 3),
      step = length / steps;
    let dirty = false;
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps,
        px = from.x + (x - from.x) * t,
        py = from.y + (y - from.y) * t;
      if (Math.abs(px) > 135 || py > 25 || py < -265) continue;
      let sticker = false;
      for (let n = make.stickers.length - 1; n >= 0; n--) {
        const item = make.stickers[n];
        const d = Math.hypot(item.x - px, item.y - py);
        if (d > 18) continue;
        change();
        dirty = sticker = true;
        item.opacity = (item.opacity ?? 1) - (step * Math.min(1, (19 - d) / 7)) / 17;
        if (item.opacity <= 0.04) make.stickers.splice(n, 1);
      }
      if (sticker) continue;
      const side = px < 0 ? 'L' : 'R';
      const zones = [
        ['lip', 5, -50, 43, 22],
        ['brush' + side, 57, -81, 34, 25],
        ['shadow' + side, 48, -139, 37, 23],
      ];
      for (const [key, cx, cy, rx, ry] of zones) {
        if (!make[key]) continue;
        const d = Math.hypot(((key === 'lip' ? px : Math.abs(px)) - cx) / rx, (py - cy) / ry);
        if (d >= 1) continue;
        change();
        dirty = true;
        make[key][1] -= (step * Math.min(1, (1 - d) * 3)) / 48;
        if (make[key][1] <= 0.035) delete make[key];
      }
    }
    return dirty;
  }
  if (u > 118 || y < -182 || y > -5) return;
  const lip = u < 46 && y > -68,
    cheek = u > 16 && y > -112 && y < -43,
    eye = u > 12 && y <= -103;
  const key =
    type === 'lip'
      ? lip && 'lip'
      : type === 'shadow'
        ? eye && 'shadow' + side
        : type === 'brush' && cheek && 'brush' + side;
  if (!key) return;
  const col = shades[drag.color],
    last = make[key],
    n = last?.[0] === col ? last[1] : 0;
  if (n === 1) return;
  change();
  make[key] = [col, Math.min(1, n + (distance ? Math.min(30, distance) / 95 : 0.34))];
  return true;
}
function dot(c, x, y, r, col) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = col;
  c.fill();
}
function gloss(c, col) {
  const g = c.createLinearGradient(-4, -10, 5, 10);
  g.addColorStop(0, '#fff9ed');
  g.addColorStop(0.37, col);
  g.addColorStop(1, '#9a466b');
  return g;
}
const enamel = { heart: 11, flower: 12, butterfly: 13, gem: 14, bow: 15 };
function motif(c, type, col, atlas) {
  if (atlas && enamel[type]) {
    charm(c, atlas, enamel[type], 25, col);
    return;
  }
  c.save();
  c.lineWidth = 1.1;
  c.lineJoin = 'round';
  c.strokeStyle = '#fff9db';
  c.fillStyle = gloss(c, col);
  const finish = () => {
    c.closePath();
    c.fill();
    c.stroke();
  };
  if (type === 'heart') {
    c.beginPath();
    c.moveTo(0, 10);
    c.bezierCurveTo(-22, -5, -6, -15, 0, -6);
    c.bezierCurveTo(6, -15, 22, -5, 0, 10);
    finish();
    dot(c, -5, -5, 1.7, '#fff9');
  } else if (type === 'flower') {
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      dot(c, 0, -6, 4.5, gloss(c, col));
      c.stroke();
    }
    dot(c, 0, 0, 4, '#ffbb35');
    c.stroke();
    dot(c, -1, -1, 1.4, '#fff');
  } else if (type === 'butterfly') {
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      c.beginPath();
      c.moveTo(0, 1);
      c.bezierCurveTo(9, -16, 16, -8, 8, 1);
      c.bezierCurveTo(12, 11, 4, 12, 0, 1);
      finish();
      dot(c, 7, -4, 1.7, '#fff');
      dot(c, 5, 5, 1.2, '#ffd767');
      c.restore();
    }
    c.strokeStyle = '#8d4878';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -4);
    c.lineTo(0, 6);
    c.stroke();
    dot(c, 0, -4, 1.8, '#ffdb60');
  } else if (type === 'gem') {
    c.beginPath();
    c.moveTo(-11, -3);
    c.lineTo(-6, -9);
    c.lineTo(6, -9);
    c.lineTo(11, -3);
    c.lineTo(0, 10);
    finish();
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(-11, -3);
    c.lineTo(11, -3);
    c.moveTo(-6, -9);
    c.lineTo(-4, -3);
    c.lineTo(0, 10);
    c.lineTo(4, -3);
    c.lineTo(6, -9);
    c.stroke();
    dot(c, -4, -3, 1.7, 'white');
  } else if (type === 'arc') {
    c.lineWidth = 2.4;
    ['#ff6393', '#ffca51', '#57d5ba', '#8678f9'].forEach((v, i) => {
      c.beginPath();
      c.arc(0, 3, 11 - i * 2.3, Math.PI, 2 * Math.PI);
      c.strokeStyle = v;
      c.stroke();
    });
    for (const d of [-1, 1]) {
      dot(c, 9 * d, 4, 3.6, '#fff');
      dot(c, 6 * d, 5, 2.5, '#f5faff');
    }
  } else if (type === 'bow') {
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(5, 11);
      c.lineTo(7, 8);
      c.lineTo(10, 9);
      c.lineTo(5, 0);
      finish();
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(11, -15, 12, -6, 11, 2);
      c.quadraticCurveTo(10, 7, 0, 0);
      finish();
      c.restore();
    }
    dot(c, 0, 0, 3.5, '#ffca4d');
    c.stroke();
    dot(c, -1, -1, 1.5, 'white');
  } else if (type === 'bunny') {
    for (const d of [-1, 1]) {
      c.beginPath();
      c.ellipse(4 * d, -5, 3.6, 8, d * 0.22, 0, Math.PI * 2);
      c.fillStyle = '#fff4ea';
      c.fill();
      c.beginPath();
      c.ellipse(4 * d, -5, 1.8, 6, d * 0.22, 0, Math.PI * 2);
      c.fillStyle = col;
      c.fill();
    }
    dot(c, 0, 3, 9, '#fff7ec');
    for (const d of [-1, 1]) {
      dot(c, d * 3.7, 2, 1.2, '#592d36');
      dot(c, d * 5.5, 5, 1.5, col);
    }
    dot(c, 0, 4, 1, '#a95667');
  }
  c.restore();
}
function eyeIcon(c, col, closed) {
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-11, -1);
  c.quadraticCurveTo(0, -15, 11, -1);
  c.quadraticCurveTo(0, 11, -11, -1);
  c.fillStyle = '#fff3e9';
  c.fill();
  if (!closed) {
    dot(c, 0, -1, 7, '#482c37');
    dot(c, 0, -1, 6.3, col);
    dot(c, 0, -1, 3.5, '#281d32');
    dot(c, -2, -4, 1.8, 'white');
    dot(c, 3, 1, 1, 'white');
  } else {
    c.beginPath();
    c.moveTo(-11, 0);
    c.quadraticCurveTo(0, -16, 11, 0);
    c.quadraticCurveTo(0, 8, -11, 0);
    c.fillStyle = gloss(c, col);
    c.fill();
  }
  c.strokeStyle = '#452234';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(-11, 0);
  c.quadraticCurveTo(0, closed ? 8 : -15, 11, 0);
  c.stroke();
  for (let j = 0; j < 3; j++) {
    c.beginPath();
    c.moveTo(6 + j * 2, closed ? 3 - j : -5 + j * 2);
    c.lineTo(8 + j * 2, closed ? 5 - j : -8 + j * 2);
    c.stroke();
  }
  if (closed) {
    c.rotate(0.83);
    c.lineWidth = 3.5;
    c.strokeStyle = '#ce7197';
    c.beginPath();
    c.moveTo(0, 4);
    c.lineTo(0, 15);
    c.stroke();
    c.strokeStyle = '#ffc95f';
    c.beginPath();
    c.moveTo(0, 3);
    c.lineTo(0, 7);
    c.stroke();
    dot(c, 0, 0, 3.8, '#77445a');
    dot(c, 0, -1, 3.2, '#f8bfca');
  }
}
export function drawIrises(c, index) {
  if (!index || !eyeColors[index]) return;
  // Use the portrait's existing iris texture and reflections, under blinking lids.
  for (const [x, y] of [
    [-61, -109.5],
    [20, -126.5],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.19);
    c.beginPath();
    c.moveTo(-16, -5);
    c.bezierCurveTo(-11, -18, 10, -20, 16, -5);
    c.lineTo(16, 10);
    c.quadraticCurveTo(0, 15, -16, 11);
    c.closePath();
    c.clip();
    const tint = c.createRadialGradient(0, 0, 0, 0, 0, 16);
    const color = eyeColors[index];
    for (const [t, a] of [
      [0, '00'],
      [0.34, '00'],
      [0.56, 'ff'],
      [0.87, 'ff'],
      [1, '00'],
    ])
      tint.addColorStop(t, color + a);
    c.fillStyle = tint;
    c.globalCompositeOperation = 'color';
    c.fillRect(-17, -17, 34, 34);
    c.globalCompositeOperation = index === 1 ? 'multiply' : 'screen';
    c.globalAlpha = index === 1 ? 0.64 : 0.29;
    c.fillRect(-17, -17, 34, 34);
    c.restore();
  }
}
export function drawStickers(c, items, atlas) {
  for (const { type, col, x, y, opacity = 1 } of items || []) {
    c.save();
    c.globalAlpha *= opacity;
    c.translate(x - 11, y - x * 0.18);
    c.rotate(x * 0.002);
    motif(c, type, col, atlas);
    c.restore();
  }
}
export function toolPreview(canvas, i, color, atlas) {
  canvas.width = canvas.height = 144;
  const c = canvas.getContext('2d');
  c.translate(72, 72);
  c.scale(5, 5);
  c.shadowColor = '#77354c45';
  c.shadowBlur = 4;
  c.shadowOffsetY = 3;
  const [, , type, tint] = kit[i];
  if (type === 'iris') eyeIcon(c, eyeColors[color] || eyeColors[4], false);
  else if (type === 'shadow') eyeIcon(c, shades[color] || shades[3], true);
  else motif(c, type, shades[color] || shades[tint], atlas);
}
export function detail(c, key, paint, side) {
  const [col] = paint;
  if (key.startsWith('shadow')) {
    c.translate(-19, -118);
    c.rotate(-0.19);
    c.translate(side * 48, side < 0 ? 1.5 : 0);
    c.scale(side, 1);
    c.save();
    c.beginPath();
    c.moveTo(-26, 12);
    c.bezierCurveTo(-20, -31, 20, -31, 32, -7);
    c.lineTo(38, -40);
    c.lineTo(-28, -40);
    c.closePath();
    c.clip();
    c.translate(3, -20);
    c.scale(32, 14);
    const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, col + 'ee');
    grad.addColorStop(0.5, col + '8c');
    grad.addColorStop(1, col + '00');
    c.fillStyle = grad;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
    dot(c, 10, -24, 1, '#fff9df');
    dot(c, 15, -22, 0.7, 'white');
  }
}
