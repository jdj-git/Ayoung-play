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
  const rgb = dyes[tone][1]
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16));
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3]) continue;
    const r = a[i],
      green = a[i + 1],
      b = a[i + 2];
    // Keep exposed arms, pearl trim, embroidery and glints.
    if (key === 'dress' && r > green && green > b && r - b > 22 && green - b < 46 && r - green > 15) continue;
    const light = (0.3 * r + 0.5 * green + 0.2 * b) / 255;
    const amount = Math.min(1, (Math.max(r, green, b) - Math.min(r, green, b)) / 40 + 0.23) * 0.95;
    for (let k = 0; k < 3; k++) {
      const colour =
        light < 0.69 ? (rgb[k] * light) / 0.69 : rgb[k] + ((255 - rgb[k]) * (light - 0.69)) / 0.31;
      a[i + k] += amount * (colour - a[i + k]);
    }
  }
  g.putImageData(data, 0, 0);
  dyed.set(source, { tone, canvas });
  return canvas;
}
