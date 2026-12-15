// The first swatch restores the original artwork. Dyes belong to individual
// pieces, so a favourite skirt keeps its colour when a dress is worn.
export const dyes = [
  ['원래 색', null],
  ['딸기 분홍', '#ed588f'],
  ['망고 노랑', '#f2ad33'],
  ['민트', '#35bda3'],
  ['하늘색', '#529fea'],
  ['포도 보라', '#a06add'],
];
export const wardrobe = [
  ['dress', '드레스', ['별빛 드레스', '장미 드레스', '눈꽃 드레스', '해바라기 드레스']],
  ['top', '윗옷', ['장미 블라우스', '바다 세일러', '민트 리본']],
  ['skirt', '치마', ['보라 튜튜', '남색 주름치마', '분홍 꽃치마']],
  ['shoe', '신발', ['장미 구두', '유리 구두', '레이스 부츠']],
  ['pin', '머리 장식', ['보라 리본', '보석 왕관', '꽃핀', '나비 핀']],
];
export function pieceId(key, value) {
  return (key === 'pin' ? 'tool' : key) + value;
}
// Artwork coordinates use a common height of 210, preserving each aspect ratio.
// Protect same-colour details by position before selecting fabric by pigment.
const protectedDetails = {
  tool9: [
    [105, 89, 24, 23],
    [33, 99, 10, 12],
    [177, 99, 10, 12],
    [84, 58, 8],
    [125, 58, 8],
    [73, 65, 6],
    [137, 65, 6],
    [105, 127, 10],
    [88, 127, 7],
    [122, 127, 7],
    [71, 128, 7],
    [139, 128, 7],
    [56, 131, 7],
    [154, 131, 7],
    [41, 135, 7],
    [169, 135, 7],
    [29, 139, 6],
    [181, 139, 6],
    [17, 145, 6],
    [193, 145, 6],
    [18, 106, 5],
    [192, 106, 5],
  ],
  tool8: [[108, 82, 21]],
  tool10: [[73, 93, 12]],
  tool11: [
    [96, 90, 11],
    [92, 107, 9],
    [89, 121, 7],
  ],
  dress0: [[85, 33, 6]],
  dress1: [
    [86, 32, 10],
    [86, 75, 26, 12],
    [47, 131, 16, 10],
    [126, 131, 16, 10],
  ],
  dress2: [[87, 26, 5]],
  dress3: [
    [86, 22, 12],
    [86, 61, 13],
    [49, 111, 13],
    [123, 111, 13],
    [86, 148, 14],
  ],
  top0: [[90, 44, 12]],
  top1: [[89, 61, 9]],
  top2: [[89, 49, 29, 28]],
  skirt0: [[96, 38, 7, 9]],
  skirt1: [[97, 38, 9]],
  skirt2: [
    [95, 42, 14],
    [42, 76, 20, 20],
    [149, 76, 20, 20],
  ],
  shoe0: [
    [58, 138, 11],
    [140, 138, 11],
    [58, 159, 6],
    [140, 159, 6],
  ],
  shoe1: [
    [58, 144, 12],
    [142, 144, 12],
  ],
};
const clamp01 = (n) => Math.max(0, Math.min(1, n));
function dyeMask(source, id, a) {
  const mask = new Uint8Array(a.length / 4);
  const scale = 210 / source.height;
  const details = protectedDetails[id] || [];
  for (let p = 0; p < mask.length; p++) {
    const i = p * 4;
    if (!a[i + 3]) continue;
    const x = ((p % source.width) + 0.5) * scale,
      y = (Math.floor(p / source.width) + 0.5) * scale;
    const r = a[i],
      g = a[i + 1],
      b = a[i + 2];
    let strength;
    switch (id) {
      case 'tool9':
        // Only yellow gold. Leave even the pale edges of the three gems alone.
        if (b >= g || r <= g || (y < 116 && Math.abs(x - 105) < 27 && y > 65 && b > g - 12)) continue;
        strength = (g - b - 5) / 22;
        break;
      case 'tool11':
        strength = Math.min((b - g + 7) / 12, (Math.max(r, b) - g - 2) / 18);
        break;
      case 'tool8':
      case 'dress0':
      case 'skirt0':
        strength = (b - g - 2) / 22;
        break;
      case 'tool10':
        strength = Math.min((r - g - 3) / 16, (b - g + 11) / 12);
        break;
      case 'skirt2':
        strength = Math.min((r - g - 6) / 21, (b - g + 17) / 13);
        break;
      case 'dress1':
      case 'top0':
      case 'shoe0':
        if (id === 'top0' && y > 157) continue;
        if (
          id === 'shoe0' &&
          y < 124 &&
          (y < 76 || y > 89) &&
          (Math.abs(x - 63) < 24 || Math.abs(x - 135) < 24)
        )
          continue;
        strength = Math.min((r - g - 5) / 21, (b - g + 6) / 10);
        break;
      case 'dress2':
      case 'top1':
      case 'skirt1':
      case 'shoe1':
        strength = (b - r - 3) / 21;
        break;
      case 'dress3':
        strength = Math.min((g - b - 9) / 38, (r - b - 22) / 40);
        break;
      case 'top2':
      case 'shoe2':
        // Ivory cloth and leather, preserving white gloves and dark gold trim.
        if (id === 'top2' && y > 90 && (x < 53 || x > 124)) continue;
        strength = Math.min((r - b - 4) / 16, (74 - (r - b)) / 26);
        break;
      default:
        continue;
    }
    if (strength <= 0) continue;
    for (const [cx, cy, rx, ry = rx] of details) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d < 1.35) strength = Math.min(strength, (d - 1) / 0.35);
      if (strength <= 0) break;
    }
    mask[p] = Math.round(clamp01(strength) * 255);
  }
  return mask;
}
const dyed = new WeakMap();
export function garment(c, images, state, key, value = state[key]) {
  const id = pieceId(key, value);
  const source = images[id],
    tone = state.dyes?.[id];
  if (!dyes[tone]?.[1]) return source;
  const hit = dyed.get(source);
  if (hit?.tone === tone) return hit.canvas;
  const canvas =
    c.canvas.ownerDocument?.createElement('canvas') ?? new c.canvas.constructor(source.width, source.height);
  canvas.width = source.width;
  canvas.height = source.height;
  const g = canvas.getContext('2d');
  g.drawImage(source, 0, 0);
  const data = g.getImageData(0, 0, canvas.width, canvas.height),
    a = data.data;
  const mask = hit?.mask ?? dyeMask(source, id, a);
  const rgb = dyes[tone][1]
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16));
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3]) continue;
    const r = a[i],
      green = a[i + 1],
      b = a[i + 2];
    const amount = mask[i / 4] / 255;
    if (!amount) continue;
    const light = (0.3 * r + 0.5 * green + 0.2 * b) / 255;
    for (let k = 0; k < 3; k++) {
      const colour =
        light < 0.69 ? (rgb[k] * light) / 0.69 : rgb[k] + ((255 - rgb[k]) * (light - 0.69)) / 0.31;
      a[i + k] += amount * (colour - a[i + k]);
    }
  }
  g.putImageData(data, 0, 0);
  dyed.set(source, { tone, canvas, mask });
  return canvas;
}
