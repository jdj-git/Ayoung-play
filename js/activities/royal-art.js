import { tripArt } from './outing.js';
import { detail, drawIrises, drawStickers } from './vanity.js';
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
  'charms',
  ...Array.from({ length: 6 }, (_, i) => 'trip' + i),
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
export function layout(room, look = {}) {
  const tall = bandShapes[look.pin] || [12, 19].includes(look.hair);
  const k = [0.98, tall ? 1.59 : 1.76, 0.475, 0.475, 0.475][room];
  return { k, chin: [417, 647, 199, 199, 199][room], zoom: k / 0.5 };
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
// Coordinates are in body units relative to the centre of the collar.
// The source art has different waist and cuff heights, even in one collection.

const shoeFit = [
  // width, height, top, front edge as a fraction of shoe height
  [118, 88, 455, 0.55],
  [118, 88, 455, 0.56],
  [118, 88, 455, 0.16],
  [98, 68, 468, 0.23],
  [100, 66, 470, 0.19],
  [106, 78, 457, 0.15],
  [99, 65, 471, 0.55],
  [102, 65, 471, 0.29],
  [104, 80, 456, 0.13],
  [98, 66, 470, 0.56],
  [100, 66, 470, 0.36],
  [100, 66, 470, 0.21],
  [99, 65, 471, 0.56],
  [100, 69, 467, 0.11],
  [98, 68, 468, 0.65],
];
function footwear(c, images, s, bend) {
  const [w, h, y, lip] = shoeFit[s.shoe];
  const shoe = garment(c, images, s, 'shoe');
  c.save();
  c.translate(0, -bend);
  const paint = () => c.drawImage(shoe, -w / 2, y, w, h);
  // Back of the shoe, stocking, then tongue and straps.
  paint();
  const sneaker = [4, 11, 13].includes(s.shoe);
  const hemY = s.mode === 'mix' ? skirtFit[s.skirt][1] + waistY(s.top) + bend : 390;

  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    const ankle = [25, 26, 22, 24, 22.5, 26.5, 25, 25.5, 26, 24.5, 24, 22.5, 25, 23.5, 24.5][s.shoe],
      edge = y + h * lip,
      bottom = edge + 5;
    const leg = c.createLinearGradient(6, 0, 44, 0);
    leg.addColorStop(0, '#c4999f');
    leg.addColorStop(0.5, '#fff7f1');
    leg.addColorStop(1, '#cb9ea7');
    c.fillStyle = leg;
    c.beginPath();
    c.moveTo(3, 283);
    c.lineTo(46, 283);
    c.bezierCurveTo(39, 353, 52, 369, 43, 408);
    c.bezierCurveTo(40, 425, ankle + 11, 442, ankle + 11, 454);
    const breadth = [0, 1, 6, 9, 12].includes(s.shoe) ? 16 : sneaker ? 12.5 : 12;
    c.bezierCurveTo(ankle + 11, 457, ankle + breadth, Math.max(458, bottom - 13), ankle + breadth, bottom);
    c.quadraticCurveTo(ankle, bottom + 5, ankle - breadth, bottom);
    c.bezierCurveTo(ankle - breadth, Math.max(458, bottom - 13), ankle - 11, 457, ankle - 11, 454);
    c.bezierCurveTo(ankle - 11, 430, 1, 402, 6, 363);
    c.closePath();
    c.fill();
    c.clip();
    const shade = c.createLinearGradient(0, hemY - 14, 0, hemY + 26);
    shade.addColorStop(0, 'rgba(88,39,63,.33)');
    shade.addColorStop(1, 'rgba(88,39,63,0)');
    c.fillStyle = shade;
    c.fillRect(0, 283, 54, 150);
    const contact = c.createLinearGradient(0, edge - 10, 0, edge + 3);
    contact.addColorStop(0, 'rgba(59,31,53,0)');
    contact.addColorStop(1, 'rgba(59,31,53,.43)');
    c.fillStyle = contact;
    c.fillRect(0, edge - 10, 54, 18);
    c.restore();
  }
  c.save();
  c.beginPath();
  for (const sign of [-1, 1]) {
    const x = (sign * w) / 4,
      edge = y + h * lip;
    const rise = sneaker ? -1 : 3;
    c.moveTo(x - 20, edge - rise);
    c.quadraticCurveTo(x, edge + 2 * rise, x + 20, edge - rise);
    c.lineTo(x + 20, y + h + 1);
    c.lineTo(x - 20, y + h + 1);
    c.closePath();
  }
  if (s.shoe === 0) c.rect(-55, y + h * 0.385, 110, h * 0.084);
  if (s.shoe === 14) c.rect(-55, y + h * 0.145, 110, h * 0.13);
  c.clip();
  paint();
  c.restore();
  c.restore();
}
// The original pearl glove has individual fingers and a shaded thumb.
// Register its wrist inside the cuff. Mirror the right glove for the left hand.
function glove(c, images, side, x, y, angle) {
  c.save();
  c.scale(side, 1);
  c.translate(x, y);
  c.rotate(angle);
  c.shadowColor = '#62253d55';
  c.shadowBlur = 3;
  c.shadowOffsetY = 2;
  c.drawImage(images.top0, 304, 345, 66, 88, -16, -5, 34, 48);
  c.restore();
}
const gownFit = [
  // shoulder scale, waist in source, cuff span and drop, cuff tilt
  [2.04, 59, 62, 83, 0.42],
  [2.11, 57, 61, 81, 0.38],
  [2.18, 58, 59, 83, 0.41],
  [2.12, 61, 60, 82, 0.38],
  [2.33, 53, 65, 85, 0.41],
  [2.12, 63, 60, 82, 0.42],
  [2.26, 58, 57, 76, 0.43],
  [2.16, 62, 60, 80, 0.37],
  [2.07, 58, 60, 81, 0.43],
  [2.18, 59, 57, 82, 0.34],
  [2.13, 62, 59, 81, 0.42],
  [2.06, 58, 59, 82, 0.36],
  [2.12, 59, 61, 80, 0.42],
  [2.23, 56, 61, 81, 0.4],
  [2.05, 57, 60, 80, 0.44],
  [2.18, 61, 59, 82, 0.42],
];
const fitted = new WeakMap();
function fittedGown(c, img, index) {
  if (fitted.has(img)) return fitted.get(img);
  const [shoulder, waist, cuff, drop] = gownFit[index];
  const w = 920,
    h = 956;
  const layer = c.canvas.ownerDocument?.createElement('canvas') ?? new c.canvas.constructor(w, h);
  layer.width = w;
  layer.height = h;
  const g = layer.getContext('2d');
  // A continuous fit through collar, shoulders, belt, wrists and hem.
  // Use a dense canvas once per garment and colour, never on an animation tick.
  const marks = [
    [0, 0, 2.26],
    [26, 64, shoulder],
    [waist, 151, 1.91],
    [drop, 211, 108 / cuff],
    [134, 328, 1.99],
    [220, 478, 2.04],
  ];
  for (let row = 0; row < h; row++) {
    const y = row / 2;
    const n = marks.findIndex((m) => m[1] > y);
    const [a, b, d] = marks[n - 1],
      [e, f, q] = marks[n];
    const t = (y - b) / (f - b),
      sy = ((a + (e - a) * t) * img.height) / 220;
    const width = 440 * (d + (q - d) * t * t * (3 - 2 * t));
    // Expand the bodice without moving the sleeve ends or skirt hem.
    const stretch = (index === 4 ? 0.08 : 0.24) * smooth(12, 57, y) * (1 - smooth(145, 215, y));
    const centre = 2 * Math.round(width * 0.095 * (1 + stretch));
    const outside = Math.round((width - centre) / 2);
    const left = (w - centre) / 2;
    const slice = Math.min(img.height - sy, 0.55);
    g.drawImage(img, 0, sy, img.width * 0.405, slice, left - outside, row, outside, 1);
    g.drawImage(img, img.width * 0.405, sy, img.width * 0.19, slice, left, row, centre, 1);
    g.drawImage(img, img.width * 0.595, sy, img.width * 0.405, slice, left + centre, row, outside, 1);
  }
  fitted.set(img, layer);
  return layer;
}
const shirts = [
  // width, height, top, half neck, depth, wrist x, wrist y
  [220, 216, -13, 23, 8, 92, 198],
  [218, 213, -12, 22, 10, 91, 196],
  [228, 217, -15, 21, 9, 92, 197],
  [218, 216, -14, 20, 9, 92, 198],
  [228, 216, -14, 22, 11, 94, 198],
  [216, 215, -13, 20, 9, 92, 198],
  [222, 234, -14, 21, 12, 88, 213],
  [219, 216, -13, 20, 9, 92, 198],
  [219, 212, -11, 21, 10, 92, 196],
  [222, 215, -12, 22, 8, 93, 198],
  [218, 216, -11, 23, 10, 90, 200],
  [218, 215, -12, 20, 9, 91, 197],
];
// The inner seam changes direction along the arm. A straight rectangular
// cut here would either take a notch out of the sleeve or expose the shirt hem.
const seams = [
  [40, 44, 52, 63],
  [42, 45, 52, 63],
  [40, 44, 52, 63],
  [53, 59, 67, 71],
  [52, 58, 65, 70],
  [49, 55, 65, 68],
  [50, 56, 64, 68],
  [55, 59, 65, 72],
  [50, 56, 62, 66],
  [49, 49, 56, 61],
  [51, 56, 63, 69],
  [52, 57, 63, 71],
  [53, 56, 62, 71],
  [55, 58, 62, 67],
  [45, 51, 56, 62],
];
const skirtFit = [
  [279, 263, 119],
  [275, 268, 117],
  [281, 266, 119],
  [285, 230, 139],
  [278, 230, 139],
  [288, 239, 138],
  [296, 233, 138],
  [292, 222, 139],
  [283, 235, 139],
  [294, 237, 138],
  [294, 233, 138],
  [297, 224, 139],
  [291, 237, 138],
  [287, 225, 139],
  [284, 233, 139],
];
function waistY(index) {
  return index === 9 ? 123 : index < 3 ? 143 : 133;
}
const waistWidths = [36, 38, 36, 53, 53, 49, 50, 55, 50, 49, 49, 51, 48, 55, 44];
const bandWidths = [51, 51, 50, 52, 58, 52, 52, 55, 48, 48, 53, 59, 50, 57, 50];
// Retain one fit per source. Changing a blouse replaces only the fitted skirt.
const tailored = new WeakMap();
function fittedSkirt(c, img, index, width) {
  const entry = tailored.get(img);
  if (entry?.width === width) return entry.layer;
  const [sw, sh] = skirtFit[index],
    w = sw * 2,
    h = sh * 2;
  const layer = c.canvas.ownerDocument?.createElement('canvas') ?? new c.canvas.constructor(w, h);
  layer.width = w;
  layer.height = h;
  const g = layer.getContext('2d');
  const scale = width / bandWidths[index];
  const start = index < 3 ? 32 : 12;
  const end = start + 94;
  for (let r = 0; r < end * 2; r++) {
    const t = Math.max(0, (r / 2 - start) / 94);
    const span = w * (scale + (1 - scale) * t * t * (3 - 2 * t));
    g.drawImage(img, 0, (r * img.height) / h, img.width, img.height / h, (w - span) / 2, r, span, 1);
  }
  g.drawImage(
    img,
    0,
    (end * img.height) / sh,
    img.width,
    ((sh - end) * img.height) / sh,
    0,
    end * 2,
    w,
    h - end * 2,
  );
  tailored.set(img, { width, layer });
  return layer;
}
function separates(c, images, s, skirt) {
  const top = garment(c, images, s, 'top'),
    hem = garment(c, images, s, 'skirt');
  const [w, h, y, neck, depth, wx, wy] = shirts[s.top - 3] || [228, 303, -24, 24, 14];
  const [sw, sh, sy] = skirtFit[s.skirt];
  const blouse = () => c.drawImage(top, -w / 2, y, w, h);
  // Tuck the hem into the waist. Draw the outer sleeves over the waistband.

  const waist = waistY(s.top),
    width = waistWidths[s.top];
  const shift = waist - (s.skirt < 3 ? 140 : 139);
  c.save();
  c.beginPath();
  c.rect(-150, -50, 300, 173);
  c.moveTo(-53, 122);
  c.lineTo(53, 122);
  c.lineTo(width - 5, waist + 16);
  c.lineTo(5 - width, waist + 16);
  c.closePath();
  c.clip();
  collarClip(c, neck, -4, depth);
  blouse();
  c.restore();
  c.save();
  c.translate(0, waist);
  c.rotate(-skirt * 0.32);
  c.translate(0, -waist + shift);
  const band = s.skirt < 3 ? sy + [24, 25, 23][s.skirt] : sy;
  if (s.skirt >= 3) {
    c.beginPath();
    c.moveTo(-170, band);
    c.lineTo(-51, band);
    c.quadraticCurveTo(0, band + 14, 51, band);
    c.lineTo(170, band);
    c.lineTo(170, 410);
    c.lineTo(-170, 410);
    c.closePath();
    c.clip();
  }
  c.shadowColor = '#73394b55';
  c.shadowBlur = 3;
  c.shadowOffsetY = -1;
  c.drawImage(fittedSkirt(c, hem, s.skirt, width), -sw / 2, sy, sw, sh);
  c.restore();
  for (const side of [-1, 1]) {
    if (s.top >= 3) glove(c, images, side, wx - 2, wy - 2, 0.09);
    c.save();
    c.beginPath();
    const [a, b, d, e] = seams[s.top];
    c.moveTo(side * a, 118);
    c.lineTo(side * 139, 118);
    c.lineTo(side * 139, 292);
    c.lineTo(side * e, 292);
    c.lineTo(side * e, 193);
    c.lineTo(side * d, 166);
    c.lineTo(side * b, 143);
    c.closePath();
    c.clip();
    blouse();
    c.restore();
  }
}
function neckBase(c, s) {
  // Continue the neck down to the front seam, underneath the closed collar.
  const mix = s.mode === 'mix';
  const width = mix ? [23, 23, 23, 26, 26, 23, 25, 25, 24, 23, 24, 22, 25, 24, 23][s.top] : 20;
  const base = c.createLinearGradient(-width, 0, width, 0);
  for (const [t, col] of [
    [0, '#9a5640'],
    [0.22, '#c27c59'],
    [0.6, '#edac85'],
    [0.83, '#eeaf87'],
    [1, '#b56d54'],
  ])
    base.addColorStop(t, col);
  c.save();
  c.fillStyle = base;
  c.beginPath();
  c.moveTo(-17, -12);
  c.quadraticCurveTo(-19, -7, -width, -3);
  c.lineTo(-width, 13);
  c.lineTo(width, 13);
  c.lineTo(width, -3);
  c.quadraticCurveTo(19, -7, 17, -12);
  c.closePath();
  c.fill();
  c.restore();
}
function outfit(c, images, s, { bend = 0, lean = 0, skirt = 0 }) {
  footwear(c, images, s, bend);
  c.save();
  c.rotate(lean);

  if (s.mode === 'mix') separates(c, images, s, skirt);
  else {
    c.rotate(-skirt * 0.42);
    const source = garment(c, images, s, 'dress');
    if (s.dress < 4) {
      const [x, y] = collars[s.dress];
      c.scale(0.76, [0.846, 0.846, 0.798, 0.805][s.dress]);
      collarClip(c, 26, -7, 23);
      c.drawImage(source, -x, -y);
    } else {
      const index = s.dress - 4,
        cloth = fittedGown(c, source, index);
      c.save();
      collarClip(c, 17, -4, 12);
      c.drawImage(cloth, -230, -16, 460, 478);
      c.restore();
      for (const side of [-1, 1]) {
        // Lay the slanted cuff over the glove, without covering fingers with the skirt.
        const angle = gownFit[index][4];
        glove(c, images, side, 108, 194, angle - 0.55);
        c.save();
        c.scale(side, 1);
        c.translate(108, 194);
        c.rotate(-angle);
        c.beginPath();
        c.rect(-21, -17, 42, 20);
        c.clip();
        c.rotate(angle);
        c.translate(-108, -194);
        c.scale(side, 1);
        c.drawImage(cloth, -230, -16, 460, 478);
        c.restore();
      }
    }
  }
  c.restore();
}
function cosmetics(c, s) {
  const order = (k) => (k.startsWith('brush') ? 0 : k.startsWith('stamp') ? 2 : 1);
  for (const [key, paint] of Object.entries(s.make || {}).sort(([a], [b]) => order(a) - order(b))) {
    if (key === 'iris' || key === 'stickers') continue;
    const [color, n] = paint;
    c.save();
    c.globalAlpha = n;
    let side = key.endsWith('L') ? -1 : 1;
    if (key.startsWith('brush')) mist(c, side * 57 - 12, -81 - side * 12, 26, 16, color + 'df');
    else if (key === 'lip') {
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
    } else detail(c, key, paint, side);
    c.restore();
  }
}
// The face is tilted. Measure the arch from the eye line in hair space,
// independently of the height of the ears, bow or horn above it.
const bandFits = [
  // centre, crown height above eyes, width at temples
  [0, 157, 302],
  [0, 148, 295],
  [1, 151, 282],
  [1, 142, 280],
  [0, 146, 284],
  [0, 150, 299],
  [1, 151, 303],
  [1, 147, 293],
  [0, 153, 297],
  [0, 146, 283],
  [0, 142, 284],
  [0, 146, 287],
  [0, 148, 284],
  [0, 151, 290],
  [0, 152, 297],
  [0, 148, 292],
  [0, 154, 298],
  [0, 155, 299],
  [0, 145, 283],
  [0, 149, 286],
  [0, 146, 287],
];
const bandShapes = {
  12: [0.49, 102, 222, 28],
  13: [0.3, 70, 246, 24],
  17: [0.57, 110, 234, 31],
};
const bandCache = new WeakMap();
function headband(c, source, pin, hair) {
  const [cx, height, span] = bandFits[hair];
  const narrow = [1, 2, 10, 13, 19, 20].includes(hair);
  const high = height - (narrow ? 14 : 7);
  const width = span - (narrow ? 23 : 9);
  const [split, ear, baseWidth, clearance] = bandShapes[pin];
  const topWidth = baseWidth - (narrow ? 14 : 0);
  const above = Math.min(ear, 377 - 118 - high);
  const lower = high - clearance;
  const id = [width, above, lower, topWidth].join('/');
  let entry = bandCache.get(source);
  if (entry?.id !== id) {
    const w = width * 2,
      h = (above + lower) * 2;
    const layer = c.canvas.ownerDocument?.createElement('canvas') ?? new c.canvas.constructor(w, h);
    layer.width = w;
    layer.height = h;
    const g = layer.getContext('2d');
    const seam = above * 2;
    for (let r = 0; r < h; r++) {
      const t = Math.max(0, (r - seam) / (h - seam));
      const span = 2 * (topWidth + (width - topWidth) * smooth(0, 0.78, t));
      const sy = source.height * (r < seam ? (split * r) / seam : split + (1 - split) * t);
      const dh = source.height * (r < seam ? split / seam : (1 - split) / (h - seam));
      g.globalAlpha = 1 - smooth(0.7, 0.97, t);
      g.drawImage(source, 0, sy, source.width, dh, (w - span) / 2, r, span, 1);
    }
    entry = { id, layer };
    bandCache.set(source, entry);
  }
  c.save();
  hairSpace(c);
  c.translate(cx, -high);
  c.shadowColor = '#4c1d3159';
  c.shadowOffsetY = 1.6;
  c.shadowBlur = 2;
  c.drawImage(entry.layer, -width / 2, -above, width, above + lower);
  c.restore();
}
export function drawRoyal(c, images, s, room, pose = {}) {
  const { lift = 0, bend = 0, tilt = 0, hair: lag = 0, blink = 0, glint = 0 } = pose;
  const { hair, tone = 0, pin } = s,
    { k, chin, zoom } = layout(room, s);
  c.save();
  c.scale(c.canvas.width / 800, c.canvas.height / 800);
  c.imageSmoothingQuality = 'high';
  c.drawImage(images[room === 4 ? 'trip' + s.trip : 'room' + room], 0, 0, 800, 800);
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
  if (s.wing != null) {
    // Align the joint between the two wings with the upper back. The joint
    // sits at a different height in each sprite, independent of head tilt.
    const joint = [0.5, 0.52, 0.56, 0.39, 0.46, 0.37, 0.5, 0.5][s.wing];
    c.save();
    c.translate(400, chin);
    c.scale(zoom, zoom);
    c.rotate(pose.lean || 0);
    c.translate(0, 53);
    c.scale(1 - (pose.flutter || 0), 1);
    c.rotate(lag * 0.35);
    c.drawImage(garment(c, images, s, 'wing'), -298.5, -355 * joint, 597, 355);
    c.restore();
  }
  c.save();
  positionHead();
  if (s.mode === 'mix' || s.dress >= 4) {
    c.save();
    c.scale(2, 2);
    c.translate(0, s.mode === 'mix' ? 7 : 9);
    neckBase(c, s);
    c.restore();
  }
  head(c, images, hair, tone, lag);
  drawIrises(c, s.make?.iris);
  if (pose.joy) {
    c.save();
    c.globalAlpha = pose.joy;
    for (const side of [-1, 1]) {
      mist(c, side * 57 - 12, -81 - side * 12, 25, 15, '#ff709468');
      oval(c, side * 40 - 20, -123 - side * 8, 1.7, 1.7, '#fff9d7');
    }
    c.restore();
  }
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
    const mx = s.mode === 'mix' ? 97 : s.dress >= 4 ? 115 : 105;
    const my = s.mode === 'mix' ? (s.top < 3 ? 217 : shirts[s.top - 3][6] + 13) : s.dress >= 4 ? 207 : 181;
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
  drawStickers(c, s.make?.stickers, images.charms);
  if (s.ear != null) {
    const e = garment(c, images, s, 'ear');
    for (const d of [-1, 1]) c.drawImage(e, -12 + 92 * d - 11, -77 - 17 * d, 22, 33);
  }
  if (bandShapes[pin]) {
    headband(c, garment(c, images, s, 'pin'), pin, hair);
  } else if (pin != null) {
    const crown = [9, 14, 15].includes(pin);
    const [px, py] = crown
      ? [-44, [-270, -252, -273, -241, -257][hair] ?? -256]
      : ([
          [-111, -197],
          [-119, -171],
          [-128, -198],
          [69, -163],
          [-115, -205],
        ][hair] ?? [-117, -198]);
    const item = garment(c, images, s, 'pin');
    const w = crown ? 150 : 76,
      h = (w * item.height) / item.width;
    c.save();
    c.translate(px, py);
    c.rotate(-0.16);
    c.shadowColor = '#53202d5e';
    c.shadowBlur = 2;
    c.shadowOffsetY = 1.5;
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
  if (room === 4) tripArt(c, s, images.charms, pose.tripTime);
}
