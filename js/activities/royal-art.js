import { garment } from './wardrobe.js';
import { eyelids } from './royal-motion.js';
// The same drawing routine drives the game, camera and contact-sheet checks.
// All anchors are in each sprite's original pixel coordinates.
const collars = [
  [280, 58],
  [283, 58],
  [288, 34],
  [283, 32],
];
export const royalFiles = [
  'cover0',

  'face',
  'wig4',
  'openface',
  'locks',
  'curl',
  ...['shoe', 'top', 'skirt'].flatMap((n) => [0, 1, 2].map((i) => n + i)),
  ...['wig', 'dress', 'room', 'tool'].flatMap((t) =>
    Array.from({ length: t === 'tool' ? 16 : 4 }, (_, i) => t + i),
  ),
];
export function asset(key) {
  return globalThis.royalPacked?.[key] || 'royal/' + key + '.webp';
}
export function layout(room) {
  const k = [1.15, 1.76, 0.475, 0.475][room];
  return { k, chin: [400, 647, 199, 199][room], zoom: k / 0.5 };
}
function oval(c, x, y, w, h, color) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}
function mist(c, x, y, w, h, color) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, color);
  grad.addColorStop(1, color.slice(0, 7) + '00');
  oval(c, 0, 0, 1, 1, grad);
  c.restore();
}
export function sparkle(c, x, y, r, col = '#fff1a0') {
  c.save();
  c.translate(x, y);
  c.shadowBlur = r * 0.6;
  c.shadowColor = '#ffcb60';
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(0, -r);
  c.quadraticCurveTo(2, -2, r, 0);
  c.quadraticCurveTo(2, 2, 0, r);
  c.quadraticCurveTo(-2, 2, -r, 0);
  c.quadraticCurveTo(-2, -2, 0, -r);
  c.fill();
  c.restore();
}
export const tones = ['#a34a30', '#45293e', '#d88834', '#e24c8a', '#8353cc', '#417bcb', '#3ca69b', '#b87962'];
const cache = new WeakMap();
function hairLayer(c, img, tone, index) {
  if (tone === 0 && index === 5) return img;
  let old = cache.get(img);
  if (old?.tone === tone) return old.layer;
  const layer =
    c.canvas.ownerDocument?.createElement('canvas') ?? new c.canvas.constructor(img.width, img.height);
  layer.width = img.width;
  layer.height = img.height;
  const g = layer.getContext('2d');
  g.drawImage(img, 0, 0);
  const pixels = g.getImageData(0, 0, img.width, img.height),
    a = pixels.data;
  const rgb = tones[tone]
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16));
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3]) continue;
    const l = Math.pow(
      (a[i] * 0.32 + a[i + 1] * 0.55 + a[i + 2] * 0.13) / 255,
      [1.38, 0.88, 1.85, 1.88, 0.88, 1.06][index],
    );
    for (let j = 0; j < 3; j++)
      a[i + j] = l < 0.46 ? rgb[j] * (0.18 + 1.78 * l) : rgb[j] + ((255 - rgb[j]) * (l - 0.46)) / 0.54;
  }
  g.putImageData(pixels, 0, 0);
  cache.set(img, { tone, layer });
  return layer;
}
// Registration point in the original 708-wide illustration is (391,348).
function portrait(c, layer) {
  c.drawImage(layer, -281, -316, 500, 680);
}

// Register each complete hairstyle against the same eye line.
const fits = [null, [306, 326, 0.6], [258, 391, 0.59], [350, 350, 0.59], [323, 224, 0.865]];
function hairSpace(c) {
  c.translate(-19, -118);
  c.rotate(-0.19);
}
function drawStyle(c, images, hair, tone) {
  const [x, y, k] = fits[hair];
  c.save();
  hairSpace(c);
  c.scale(k, k);
  c.drawImage(hairLayer(c, images['wig' + hair], tone, hair), -x, -y);
  c.restore();
}
export function head(c, images, hair, tone, lag = 0) {
  c.save();
  c.translate(-13, -160);
  c.rotate(lag);
  c.translate(13, 160);
  if (hair === 0) {
    c.drawImage(hairLayer(c, images.wig0, tone, 0), -285, -284, 509, 670);
    c.restore();
    portrait(c, hairLayer(c, images.locks, tone, 5));
    portrait(c, images.face);
    return;
  }
  if (hair === 4) c.drawImage(hairLayer(c, images.wig0, tone, 0), -43, -240, 270, 458);
  c.restore();
  c.save();
  hairSpace(c);
  if (hair === 1) {
    const shade = c.createRadialGradient(0, 10, 45, 0, 10, 140);
    shade.addColorStop(0, tones[tone]);
    shade.addColorStop(1, '#26121f');
    oval(c, 0, 3, 135, 105, shade);
  }
  oval(c, 0, -50, 85, 85, '#f5b190');
  c.restore();
  portrait(c, images.openface);
  drawStyle(c, images, hair, tone);
}
// The back rim of each collar sits behind the continuous portrait.
function collarClip(c, halfWidth, edge, depth) {
  c.beginPath();
  c.rect(-400, -100, 800, 900);
  c.moveTo(-halfWidth, -60);
  c.lineTo(-halfWidth, edge);
  c.quadraticCurveTo(0, depth, halfWidth, edge);
  c.lineTo(halfWidth, -60);
  c.closePath();
  c.clip('evenodd');
}
function outfit(c, images, s, { bend = 0, lean = 0, skirt = 0 }) {
  c.save();
  c.translate(0, -bend);
  for (let d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    let leg = c.createLinearGradient(4, 0, 46, 0);
    leg.addColorStop(0, '#c4999f');
    leg.addColorStop(0.5, '#fff7f1');
    leg.addColorStop(1, '#cb9ea7');
    c.fillStyle = leg;
    c.beginPath();
    c.moveTo(3, 294);
    c.lineTo(46, 294);
    c.bezierCurveTo(36, 373, 55, 364, 35, 462);
    c.lineTo(14, 462);
    c.bezierCurveTo(15, 428, 0, 388, 6, 363);
    c.closePath();
    c.fill();
    c.restore();
  }
  c.drawImage(garment(c, images, s, 'shoe'), -59, 455, 118, 88);
  if (s.shoe !== 2)
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      const sock = c.createLinearGradient(4, 0, 46, 0);
      sock.addColorStop(0, '#c4999f');
      sock.addColorStop(0.5, '#fff7f1');
      sock.addColorStop(1, '#cb9ea7');
      c.fillStyle = sock;
      c.beginPath();
      c.moveTo(14, 452);
      c.lineTo(36, 452);
      c.bezierCurveTo(32, 477, 40, 485, 36, 503);
      c.quadraticCurveTo(24, 510, 12, 502);
      c.quadraticCurveTo(15, 480, 14, 452);
      c.fill();
      c.restore();
    }
  c.restore();
  c.save();
  c.rotate(lean);
  if (s.mode === 'mix') {
    const top = garment(c, images, s, 'top');
    const blouse = () => c.drawImage(top, -114, -24, 228, 303);
    c.save();
    collarClip(c, 24, 0, 14);
    blouse();
    c.restore();
    c.save();
    c.translate(0, 160);
    c.rotate(-skirt);
    c.translate(0, -160);
    c.drawImage(garment(c, images, s, 'skirt'), -133, 128, 266, 263);
    c.restore();
    c.save();
    c.beginPath();
    c.rect(-125, 148, 55, 155);
    c.rect(70, 148, 55, 155);
    c.clip();
    blouse();
    c.restore();
  } else {
    const [x, y] = collars[s.dress];
    c.save();
    c.rotate(-skirt * 0.57);
    c.scale(0.76, [0.846, 0.846, 0.798, 0.805][s.dress]);
    collarClip(c, 26, -7, 23);
    c.drawImage(garment(c, images, s, 'dress'), -x, -y);
    c.restore();
  }
  c.restore();
}
function cosmetics(c, s) {
  for (const [key, paint] of Object.entries(s.make || {})) {
    const [color, n] = paint;
    c.save();
    c.globalAlpha = n;
    let side = key.endsWith('L') ? -1 : 1;
    if (key.startsWith('brush')) mist(c, side * 57 - 12, -81 - side * 12, 26, 16, color + 'df');
    else if (key.startsWith('star')) {
      sparkle(c, side * 70 - 13, -90 - side * 13, 6, color);
      sparkle(c, side * 61 - 13, -86 - side * 13, 4);
      oval(c, side * 74 - 13, -81 - side * 13, 2, 2, 'white');
    } else if (key === 'lip') {
      c.fillStyle = color + '96';
      c.beginPath();
      c.moveTo(-38, -53);
      c.quadraticCurveTo(0, -67, 28, -69);
      c.quadraticCurveTo(-8, -54, -38, -53);
      c.fill();
      c.beginPath();
      c.moveTo(-30, -44);
      c.quadraticCurveTo(0, -20, 24, -58);
      c.quadraticCurveTo(3, -3, -30, -44);
      c.fill();
    }
    c.restore();
  }
}
export function drawRoyal(c, images, s, room, pose = {}) {
  const { lift = 0, bend = 0, tilt = 0, hair: lag = 0, blink = 0, glint = 0 } = pose;
  const { hair, tone = 0, pin } = s,
    { k, chin, zoom } = layout(room);
  c.save();
  c.scale(c.canvas.width / 800, c.canvas.height / 800);
  c.imageSmoothingQuality = 'high';
  c.drawImage(images['room' + room], 0, 0, 800, 800);
  if (room >= 2) {
    c.save();
    c.globalAlpha = 1 - lift / 58;
    mist(c, 400, 713, 144, 19, '#52315072');
    for (const x of [377, 423]) mist(c, x, 712, 33, 7, '#592539b0');
    c.restore();
  }
  c.save();
  // Leave clearance for tall buns and tiaras at the top of the stage.
  const jump = hair === 2 || pin === 9 ? lift * 0.62 : lift;
  c.translate(0, bend - jump);
  function positionHead() {
    c.translate(400, chin);
    c.scale(k, k);
    c.translate(0, 18);
    c.rotate(tilt);
    c.translate(0, -18);
  }
  c.save();
  positionHead();
  head(c, images, hair, tone, lag);
  c.save();
  hairSpace(c);
  eyelids(c, blink);
  c.restore();
  c.restore();
  c.save();
  c.translate(400, chin);
  c.scale(zoom, zoom);
  c.translate(0, s.mode === 'mix' ? 7 : 9);
  outfit(c, images, s, pose);
  c.restore();
  c.save();
  positionHead();
  if (hair === 0) {
    c.save();
    c.translate(-110, -50);
    c.rotate(lag * 0.55);
    c.translate(110, 50);
    portrait(c, hairLayer(c, images.curl, tone, 5));
    c.restore();
  }
  cosmetics(c, s);
  if (pin != null) {
    const [pinX, pinY] =
      pin === 9
        ? [-44, [-270, -252, -273, -241, -257][hair]]
        : [
            [-111, -197],
            [-119, -171],
            [-128, -198],
            [69, -163],
            [-115, -205],
          ][hair];
    const w = pin === 9 ? 150 : 76;
    c.drawImage(garment(c, images, s, 'pin'), pinX - w / 2, pinY - w / 2, w, w);
  }
  c.restore();
  if (glint) {
    c.save();
    c.globalAlpha = glint;
    for (const d of [-1, 1])
      sparkle(c, 400 + d * (room < 2 ? 235 : 129), chin + (room < 2 ? -113 : 150) - glint * 65, glint * 16);
    c.restore();
  }
  c.restore();
  if (room === 3)
    for (let i = 0; i < 19; i++) {
      const x = 40 + ((i * 127) % 712),
        y = 50 + ((i * 193) % 676);
      if (y > 390 || Math.abs(x - 400) > 180) sparkle(c, x, y, 4 + (i % 6) * 2, '#fff8cf');
    }
  c.restore();
}
