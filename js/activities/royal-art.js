import { garment, rainbowAt, wardrobe, pieceId } from './wardrobe.js';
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
  ...wardrobe
    .flatMap(([key, , items]) => items.map((_, i) => pieceId(key, key === 'pin' ? i + 8 : i)))
    .filter((id) => !id.startsWith('tool') && !/^(dress[0-3]|(shoe|top|skirt)[0-2])$/.test(id)),
  ...Array.from({ length: 16 }, (_, i) => 'wig' + (i + 5)),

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
  const k = [0.98, 1.76, 0.475, 0.475][room];
  return { k, chin: [417, 647, 199, 199][room], zoom: k / 0.5 };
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
export const tones = [
  '#a34a30',
  '#45293e',
  '#d88834',
  '#e24c8a',
  '#8353cc',
  '#417bcb',
  '#3ca69b',
  '#b87962',
  'rainbow',
];
const cache = new WeakMap();
function hairLayer(c, img, tone, index) {
  if (tone === 0 && index === null) return img;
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
  const solid =
    tone === 8
      ? null
      : tones[tone]
          .slice(1)
          .match(/../g)
          .map((v) => parseInt(v, 16));
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3]) continue;
    const rgb = solid ?? rainbowAt(((i / 4) % img.width) / img.width, i / a.length);
    const l = Math.pow(
      (a[i] * 0.32 + a[i + 1] * 0.55 + a[i + 2] * 0.13) / 255,
      index === null ? 1.06 : ([1.38, 0.88, 1.85, 1.88, 0.88][index] ?? 0.91),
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
// Hair atlas anchors measured at the centre of each face opening.
fits.push(
  [261, 293, 1.04, 0.8],
  [259, 286, 1.05, 0.81],
  [157, 212, 1.18, 1.14],
  [155, 188, 1.42, 1.36],
  [253, 299, 0.92, 0.87],
  [264, 165, 1.32, 1.15],
  [157, 172, 1.45, 1.48],
  [158, 204, 1.34, 1.28],
  [260, 174, 1.33, 1.19],
  [159, 124, 1.66, 1.65],
  [162, 139, 1.47, 1.46],
  [160, 117, 1.69, 1.68],
  [154, 202, 1.29, 1.29],
  [158, 158, 1.4, 1.45],
  [120, 162, 1.43, 1.45],
  [258, 196, 1.22, 1.05],
);
function hairSpace(c) {
  c.translate(-19, -118);
  c.rotate(-0.19);
}
function drawStyle(c, images, hair, tone) {
  const [x, y, k, heightScale = k] = fits[hair];
  c.save();
  hairSpace(c);
  if (hair === 10 || hair === 20) {
    c.beginPath();
    c.rect(-240, -390, 480, 467);
    c.clip();
  }
  c.scale(k, heightScale);
  c.drawImage(hairLayer(c, images['wig' + hair], tone, hair), -x, -y);
  c.restore();
}
// The forehead patch in openface has a rectangular bottom edge just above
// the brows. Blend it into the temples in face coordinates, before drawing hair.
const faces = new WeakMap();
function smooth(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
function blendedFace(c, source) {
  if (faces.has(source)) return faces.get(source);
  const layer =
    c.canvas.ownerDocument?.createElement('canvas') ?? new c.canvas.constructor(source.width, source.height);
  layer.width = source.width;
  layer.height = source.height;
  const g = layer.getContext('2d');
  g.drawImage(source, 0, 0);
  const pixels = g.getImageData(0, 0, source.width, source.height);
  const cos = Math.cos(0.19),
    sin = Math.sin(0.19);
  for (let j = 0; j < source.height * 0.36; j++) {
    for (let i = 0; i < source.width; i++) {
      const u = ((i + 0.5) * 500) / source.width - 262,
        v = ((j + 0.5) * 680) / source.height - 198;
      const x = Math.abs(cos * u - sin * v),
        y = sin * u + cos * v;
      if (y >= 22) continue;
      const offset = 4 * (j * source.width + i);
      // Keep the eyelids fully opaque while feathering the narrow cut above them.
      const brow = 56 + 0.36 * (y + 52) + 0.003 * (y + 52) ** 2;
      const inside = 1 - smooth(brow - 9, brow + 2, x);
      const forehead = (1 - smooth(58, 81, x)) * (1 - smooth(-92, -63, y));
      const mask = Math.max(inside, forehead, smooth(2, 22, y)) * smooth(-128, -93, y);
      pixels.data[offset + 3] *= mask;
    }
  }
  g.putImageData(pixels, 0, 0);
  faces.set(source, layer);
  return layer;
}
export function head(c, images, hair, tone, lag = 0) {
  c.save();
  c.translate(-13, -160);
  c.rotate(lag);
  c.translate(13, 160);
  if (hair === 0) {
    c.drawImage(hairLayer(c, images.wig0, tone, 0), -285, -284, 509, 670);
    c.restore();
    portrait(c, hairLayer(c, images.locks, tone, null));
    portrait(c, images.face);
    return;
  }
  if (hair === 4) c.drawImage(hairLayer(c, images.wig0, tone, 0), -43, -240, 270, 458);
  c.restore();
  c.save();
  hairSpace(c);
  if (hair === 1 || hair >= 5) {
    const shade = c.createRadialGradient(0, 10, 45, 0, 10, 140);
    shade.addColorStop(0, '#844532');
    shade.addColorStop(1, '#41221a');
    oval(c, 0, 3, hair >= 5 ? 111 : 135, hair >= 5 ? 93 : 105, shade);
  }
  // Continuous base under the feathered forehead and both temples.
  c.save();
  c.translate(0, -36);
  c.scale(1, 1.14);
  const skin = c.createRadialGradient(0, 0, 0, 0, 0, 107);
  for (const [t, col] of [
    [0, '#ffbf9f'],
    [0.32, '#fcb99b'],
    [0.55, '#f4ac8b'],
    [0.72, '#e69a79'],
    [0.84, '#ce7b5c'],
    [0.93, '#a44f33d2'],
    [1, '#853e2d00'],
  ])
    skin.addColorStop(t, col);
  oval(c, 0, 0, 107, 103, skin);
  c.restore();
  c.restore();
  portrait(c, blendedFace(c, images.openface));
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
  if (![2, 5, 7, 8, 13].includes(s.shoe))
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
    const blouse = () => {
      if (s.top < 3) {
        c.drawImage(top, -114, -24, 228, 303);
        return;
      }
      const h = s.top === 9 ? 229 : 202;
      for (const d of [-1, 1]) {
        c.save();
        c.scale(d, 1);
        oval(c, 95, h - 4, 12, 24, '#e3b7b0');
        oval(c, 94, h - 6, 10, 22, '#fff4f0');
        oval(c, 84, h - 7, 4, 11, '#ffe2cf');
        c.restore();
      }
      c.drawImage(top, -112, -9, 224, h);
    };
    c.save();
    collarClip(c, 24, 0, 14);
    blouse();
    c.restore();
    c.save();
    c.translate(0, 160);
    c.rotate(-skirt);
    c.translate(0, -160);
    const hem = garment(c, images, s, 'skirt');
    if (s.skirt < 3) c.drawImage(hem, -133, 128, 266, 263);
    else c.drawImage(hem, -142, 139, 284, 234);
    c.restore();
    c.save();
    c.beginPath();
    c.rect(-125, 148, 55, 155);
    c.rect(70, 148, 55, 155);
    c.clip();
    blouse();
    c.restore();
  } else {
    if (s.dress >= 4) {
      c.save();
      c.rotate(-skirt * 0.57);
      collarClip(c, 24, -5, 17);
      const gown = garment(c, images, s, 'dress');
      c.drawImage(gown, -206, -8, 412, 474);
      const [dx, dy] = [
        [116, 161],
        [114, 160],
        [111, 159],
        [112, 163],
        [117, 176],
        [108, 163],
        [115, 154],
        [115, 158],
        [115, 157],
        [114, 158],
        [118, 158],
        [112, 158],
        [112, 157],
        [114, 158],
        [115, 158],
        [115, 159],
      ][s.dress - 4];
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        c.translate(dx, dy);
        c.rotate(-0.35);
        const silk = c.createLinearGradient(-12, 0, 12, 0);
        silk.addColorStop(0, '#c99692');
        silk.addColorStop(0.48, '#fff8f1');
        silk.addColorStop(1, '#e6bdb0');
        oval(c, 0, 10, 11, 19, silk);
        oval(c, -9, 9, 4, 10, '#f9dace');
        oval(c, 0, -3, 14, 5, '#c18b59');
        oval(c, 0, -5, 14, 4, '#fff1cf');
        c.restore();
      }
      c.restore();
      c.restore();
      return;
    }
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
  const jump = hair >= 5 || hair === 2 || [9, 12, 13, 14, 15, 17].includes(pin) ? lift * 0.35 : lift;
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
  if (s.wing != null) {
    c.save();
    c.rotate(lag);
    c.drawImage(garment(c, images, s, 'wing'), -597, -94, 1194, 710);
    c.restore();
  }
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
  c.save();
  c.rotate(pose.lean || 0);
  if (s.bag != null) {
    const mx = s.mode === 'mix' ? 97 : s.dress >= 4 ? 121 : 105;
    const my = s.mode === 'mix' ? (s.top < 3 ? 217 : 177) : s.dress >= 4 ? 154 : 181;
    c.save();
    c.translate(mx, my);
    c.rotate(-0.11 + lag);
    c.drawImage(garment(c, images, s, 'bag'), -51, -4, 102, 99);
    c.restore();
  }
  if (s.neck != null) {
    const n = garment(c, images, s, 'neck');
    c.drawImage(n, 0, n.height * 0.34, n.width, n.height * 0.66, -44, 13, 88, 64);
  }
  c.restore();
  c.restore();
  c.save();
  positionHead();
  if (hair === 0) {
    c.save();
    c.translate(-110, -50);
    c.rotate(lag * 0.55);
    c.translate(110, 50);
    portrait(c, hairLayer(c, images.curl, tone, null));
    c.restore();
  }
  if (hair === 10 || hair === 20) {
    c.save();
    hairSpace(c);
    c.beginPath();
    c.rect(-225, 76.5, 450, 365);
    c.clip();
    const [ax, ay, k, h] = fits[hair];
    c.scale(k, h);
    c.drawImage(hairLayer(c, images['wig' + hair], tone, hair), -ax, -ay);
    c.restore();
  }
  cosmetics(c, s);
  if (s.ear != null) {
    const e = garment(c, images, s, 'ear');
    for (const d of [-1, 1]) c.drawImage(e, -12 + 92 * d - 11, -77 - 17 * d, 22, 33);
  }
  if (pin != null) {
    const band = [12, 13, 17].includes(pin),
      crown = [9, 14, 15].includes(pin);
    const [px, py] = band
      ? [-42, -246]
      : crown
        ? [-44, [-270, -252, -273, -241, -257][hair] ?? -256]
        : ([
            [-111, -197],
            [-119, -171],
            [-128, -198],
            [69, -163],
            [-115, -205],
          ][hair] ?? [-117, -198]);
    const item = garment(c, images, s, 'pin');
    const w = band ? 249 : crown ? 150 : 76,
      h = (w * item.height) / item.width;
    c.save();
    c.translate(px, py);
    c.rotate(-0.16);
    c.drawImage(item, -w / 2, -h / 2, w, h);
    c.restore();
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
