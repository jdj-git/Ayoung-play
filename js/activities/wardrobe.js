// The first swatch restores the original artwork. Dyes belong to individual
// pieces, so a favourite skirt keeps its colour when a dress is worn.
export const dyes = [
  ['원래 색', null],
  ['딸기 분홍', '#ed588f'],
  ['망고 노랑', '#f2ad33'],
  ['민트', '#35bda3'],
  ['하늘색', '#529fea'],
  ['포도 보라', '#a06add'],
  ['무지개', 'rainbow'],
];
const themes = [
  '딸기',
  '바다',
  '크리스마스',
  '보라 요정',
  '토끼',
  '눈꽃',
  '한복',
  '왕실',
  '빨간 체크',
  '라일락',
  '청청',
  '장미',
];
const jewels = ['하트', '별', '꽃', '나비', '리본', '초승달', '조개', '체리', '진주', '눈꽃'];
export const wardrobe = [
  [
    'dress',
    '드레스',
    [
      '별빛 드레스',
      '장미 드레스',
      '눈꽃 드레스',
      '해바라기 드레스',
      '딸기 파티',
      '얼음 궁전',
      '달빛 마법',
      '빨간 장미',
      '꽃 한복',
      '꼬마 선장',
      '발레리나',
      '생크림 케이크',
      '바다 조개',
      '크리스마스',
      '벚꽃 축제',
      '밤하늘',
      '나비 요정',
      '하얀 진주',
      '파란 꽃',
      '별빛 서커스',
    ],
  ],
  [
    'top',
    '윗옷',
    [
      '장미 블라우스',
      '바다 세일러',
      '민트 리본',
      '딸기 카디건',
      '바다 니트',
      '산타 코트',
      '나비 블라우스',
      '토끼 후드',
      '눈꽃 재킷',
      '분홍 저고리',
      '왕실 재킷',
      '빨간 체크 셔츠',
      '발레 블라우스',
      '청재킷',
      '장미 퍼프',
    ],
  ],
  ['skirt', '치마', ['보라 튜튜', '남색 주름치마', '분홍 꽃치마', ...themes.map((t) => t + ' 치마')]],
  [
    'shoe',
    '신발',
    [
      '장미 구두',
      '유리 구두',
      '레이스 부츠',
      '발레 슬리퍼',
      '파란 운동화',
      '빨간 털부츠',
      '나비 구두',
      '토끼 실내화',
      '눈꽃 부츠',
      '꽃신',
      '왕실 로퍼',
      '체크 운동화',
      '조개 구두',
      '파란 농구화',
      '장미 샌들',
    ],
  ],
  [
    'pin',
    '머리 장식',
    [
      '보라 리본',
      '보석 왕관',
      '꽃핀',
      '나비 핀',
      '토끼 머리띠',
      '고양이 귀',
      '파랑 보석 왕관',
      '달 왕관',
      '딸기 핀',
      '유니콘 머리띠',
      '하트 리본',
      '눈꽃 핀',
      '별똥별 핀',
      '조개 핀',
      '포도 리본',
      '곰돌이 핀',
      '체리 리본',
      '바다 리본',
      '데이지 핀',
      '요정 나비',
    ],
  ],
  ['ear', '귀걸이', jewels.map((n) => n + ' 귀걸이')],
  ['neck', '목걸이', jewels.map((n) => n + ' 목걸이')],
  [
    'bag',
    '가방',
    ['토끼', '하트', '나비', '딸기', '발레', '꿀벌', '조개', '진주', '초승달', '꽃'].map((t) => t + ' 가방'),
  ],
  [
    'wing',
    '날개',
    ['꽃나비', '얼음 요정', '천사', '아기 용', '잠자리', '무당벌레', '호랑나비', '공작새'].map(
      (t) => t + ' 날개',
    ),
  ],
];
export function pieceId(key, value) {
  return (key === 'pin' && value < 12 ? 'tool' : key) + value;
}
export const rainbow = ['#ff426f', '#ff913a', '#ffdb39', '#33c989', '#33b9ff', '#5861e8', '#bd56ed'];
const spectrum = Array.from({ length: 256 }, (_, i) => {
  const pos = (i * 6) / 255,
    n = Math.min(5, Math.floor(pos));
  return [1, 3, 5].map((j) => {
    const channel = (k) => parseInt(rainbow[k].slice(j, j + 2), 16);
    return channel(n) + (channel(n + 1) - channel(n)) * (pos - n);
  });
});
export function rainbowAt(x, y) {
  return spectrum[Math.round(Math.max(0, Math.min(1, x * 0.35 + y * 0.95 - 0.15)) * 255)];
}
// Follow each rosette in the source sprite. Keep the satin bow outside the petals dyeable.
const flowers = [
  [285, 74, 29, 24, 16],
  [286, 199, 21, 19, 15],
  [161, 375, 29, 29, 18],
  [411, 375, 29, 29, 18],
  [290, 495, 38, 36, 20],
];
const leaves = [
  [
    [135, 378],
    [115, 399],
    [137, 397],
    [124, 425],
    [153, 410],
    [164, 398],
  ],
  [
    [436, 378],
    [458, 398],
    [437, 398],
    [450, 424],
    [420, 412],
    [407, 395],
  ],
  [
    [264, 501],
    [239, 528],
    [268, 523],
    [290, 555],
    [309, 523],
    [339, 534],
    [314, 502],
  ],
];
function sunflower(x, y) {
  for (const [cx, cy, rx, ry, count] of flowers) {
    const a = (x - cx) / rx,
      b = (y - cy) / ry;
    if (Math.abs(a) > 1.06 || Math.abs(b) > 1.06) continue;
    const edge = 0.95 + 0.062 * Math.cos(Math.atan2(b, a) * count);
    return clamp01((Math.hypot(a, b) - edge) * 14 + 0.5);
  }
  if (y > 377)
    for (const poly of leaves) {
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [a, b] = poly[i],
          [u, v] = poly[j];
        if (b > y !== v > y && x < ((u - a) * (y - b)) / (v - b) + a) inside = !inside;
      }
      if (inside) return 0;
    }
  return 1;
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
        strength = sunflower(x / scale, y / scale) * Math.min((g - b - 3) / 22, (r - b - 9) / 25);
        break;
      case 'top2':
      case 'shoe2':
        // Ivory cloth and leather, preserving white gloves and dark gold trim.
        if (id === 'top2' && y > 90 && (x < 53 || x > 124)) continue;
        strength = Math.min((r - b - 4) / 16, (74 - (r - b)) / 26);
        break;
      default: {
        const warm = Math.min((r - g - 3) / 18, (b - g + 11) / 14);
        const cool = (b - Math.min(r, g) - 4) / 17;
        const gold = Math.min((g - b - 9) / 28, (r - b - 18) / 34);
        const u = (x * source.height) / source.width / 210,
          v = y / 210;
        if (id === 'pin14' || id === 'pin15') strength = gold;
        else if (['pin20', 'wing6', 'bag5'].includes(id)) strength = gold;
        else if (id.startsWith('ear') || id.startsWith('neck')) strength = gold;
        else if (['pin26', 'bag7', 'wing2', 'shoe7', 'top7', 'dress17'].includes(id))
          strength = Math.min((b - g + 14) / 16, (248 - g) / 32);
        else strength = Math.max(warm, cool);
        if (id === 'dress4' && g < 112 && b < 110 && r > g * 1.6) strength = 0;
        if (id === 'pin16' && v > 0.26 && v < 0.8 && u > 0.35 && u < 0.68 && r > g * 1.5) strength = 0;
        if (id === 'pin22' && u > 0.33 && u < 0.68 && v > 0.35) strength = 0;
        if (id === 'pin24' && v > 0.58) strength = 0;
        if (id === 'wing0' || id === 'wing1' || id === 'wing3' || id === 'wing7')
          if (Math.abs(u - 0.5) < 0.055 && Math.abs(v - 0.5) < 0.16) strength = 0;
        break;
      }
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
  const solid =
    tone === 6
      ? null
      : dyes[tone][1]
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
    const rgb = solid ?? rainbowAt(((i / 4) % canvas.width) / canvas.width, i / a.length);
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
