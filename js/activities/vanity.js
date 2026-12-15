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
export const kit = [
  ['볼 브러시', '양 볼을 살살 문질러 봐.', 'brush'],
  ['립스틱', '입술을 따라 쓱 칠해 봐.', 'lip'],
  ['별 반짝이', '눈 옆에 별을 톡 찍어 봐.', 'star'],
  ['지우개', '지우고 싶은 곳을 문질러 봐.', 'erase'],
  ['눈꽃 섀도', '눈 위를 살살 칠해 봐.', 'shadow'],
  ['주근깨', '코 옆에 콕 찍어 봐.', 'dots'],
  ['하트', '볼에 하트를 콕 찍어 봐.', 'heart'],
  ['꽃송이', '볼에 꽃을 피워 봐.', 'flower'],
  ['나비', '볼에 나비를 앉혀 봐.', 'butterfly'],
  ['보석', '볼에 보석을 콕 붙여 봐.', 'gem'],
  ['무지개', '볼에 무지개를 띄워 봐.', 'arc'],
  ['거품 세안', '얼굴을 쓱쓱 닦아서 화장을 씻어 봐.', 'wash'],
];
export const needsColor = (i) => i !== 3 && i < 10;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function applyPaint(make, drag, x, y, distance, remember) {
  if (Math.abs(x) > 118 || y < -182 || y > -5) return;
  const type = kit[drag.brush][2],
    side = x < 0 ? 'L' : 'R',
    u = Math.abs(x);
  const lip = u < 46 && y > -68,
    cheek = u > 16 && y > -112 && y < -43,
    eye = u > 12 && y <= -103;
  const stamp = drag.brush >= 6 && drag.brush <= 10;
  const key =
    type === 'lip'
      ? lip && 'lip'
      : type === 'shadow'
        ? eye && 'shadow' + side
        : type === 'star'
          ? u > 28 && y < -71 && 'star' + side
          : type === 'dots'
            ? y > -110 && y < -55 && 'dots' + side
            : cheek && (stamp ? 'stamp' : type) + side;
  const change = () => {
    if (!drag.changed) remember();
    drag.changed = true;
  };
  if (type === 'wash' || type === 'erase') {
    const targets = Object.keys(make).filter((k) => {
      if (k === 'lip') return lip;
      if (!k.endsWith(side)) return false;
      if (k.startsWith('shadow')) return eye;
      if (k.startsWith('star')) return y < -83;
      return y > -110 && y < -41;
    });
    if (!targets.length) return;
    if (type === 'erase') {
      // One layer per area per gesture, even when many move events fire.
      const zone = lip ? 'mouth' : eye ? 'eye' + side : 'cheek' + side;
      if (drag.cleaned.has(zone)) return;
      drag.cleaned.add(zone);
      const target = lip && make.lip ? 'lip' : targets.at(-1);
      change();
      delete make[target];
    } else {
      change();
      for (const k of targets) delete make[k];
    }
    return true;
  }
  if (!key || (stamp && drag.stamped)) return;
  const col = shades[drag.color] || shades[0];
  if (stamp) {
    change();
    drag.stamped = true;
    make[key] = [col, 1, type, clamp(u, 40, 67), clamp(y, -86, -64)];
  } else {
    const last = make[key],
      n = last?.[0] === col ? last[1] : 0;
    if (n === 1) return;
    change();
    make[key] = [
      col,
      ['star', 'dots'].includes(type) ? 1 : Math.min(1, n + (distance ? Math.min(30, distance) / 95 : 0.34)),
    ];
  }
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
function motif(c, type, col) {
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
  } else if (type === 'dots') {
    for (const [x, y, r] of [
      [-8, 1, 1.6],
      [-4, -3, 1],
      [0, 4, 1.2],
      [3, -1, 1.7],
      [8, 2, 1.1],
      [9, -4, 1],
    ])
      dot(c, x, y, r, col);
  } else if (type === 'wash') {
    for (const [x, y, r] of [
      [-5, 3, 6],
      [6, 4, 4],
      [3, -5, 6],
      [-7, -7, 2.3],
    ]) {
      dot(c, x, y, r, '#75d4fcaa');
      c.stroke();
      dot(c, x - r * 0.35, y - r * 0.4, r * 0.25, 'white');
    }
  } else if (type === 'shadow') {
    dot(c, 0, 0, 11, '#b77945');
    dot(c, 0, 0, 10, '#ffe7a9');
    dot(c, 0, 0, 8.6, gloss(c, col));
    for (const [x, y] of [
      [-4, -3],
      [4, 0],
      [1, 5],
    ])
      dot(c, x, y, 0.9, 'white');
  }
  c.restore();
}
export function toolPreview(canvas, i, color) {
  canvas.width = canvas.height = 144;
  const c = canvas.getContext('2d');
  c.translate(72, 72);
  c.scale(5, 5);
  c.shadowColor = '#77354c45';
  c.shadowBlur = 4;
  c.shadowOffsetY = 3;
  motif(c, kit[i][2], shades[color] || shades[[3, 7, 0, 2, 3, 4][i - 4]] || shades[0]);
}
export function detail(c, key, paint, side) {
  const [col, , type, u, y] = paint;

  if (key.startsWith('stamp')) {
    c.translate(side * u - 11, y - side * u * 0.18);
    c.rotate(side * 0.14);
    motif(c, type, col);
  } else if (key.startsWith('dots')) {
    c.translate(side * 35 - 11, -87 - side * 6);
    c.rotate(-0.18);
    c.scale(side * 1.5, 1.32);
    c.globalAlpha *= 0.8;
    motif(c, 'dots', col);
  } else if (key.startsWith('shadow')) {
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
