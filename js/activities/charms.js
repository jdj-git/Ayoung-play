// Keep the atlas immutable. Only colour the enamel, leaving the gold settings,
// pearl highlights and leaves intact. Cache the small tinted sprites per atlas.
const sprites = new WeakMap();
export function charm(c, atlas, index, size, tint) {
  const cell = atlas.width / 4,
    x = (index % 4) * cell,
    y = Math.floor(index / 4) * cell;
  if (!tint) {
    c.drawImage(atlas, x, y, cell, cell, -size / 2, -size / 2, size, size);
    return;
  }
  let tiles = sprites.get(atlas);
  if (!tiles) {
    tiles = new Map();
    sprites.set(atlas, tiles);
  }
  const key = index + tint;
  if (!tiles.has(key)) {
    const dim = 144;
    const layer = c.canvas.ownerDocument?.createElement('canvas') ?? new c.canvas.constructor(dim, dim);
    layer.width = layer.height = dim;
    const g = layer.getContext('2d');
    g.drawImage(atlas, x, y, cell, cell, 0, 0, dim, dim);
    const source = g.getImageData(0, 0, dim, dim),
      a = source.data;
    const rgb = [1, 3, 5].map((i) => parseInt(tint.slice(i, i + 2), 16));
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 5) continue;
      const r = a[i],
        green = a[i + 1],
        b = a[i + 2];
      const strength = Math.min(
        1,
        Math.max(0, (index === 14 ? b - r : Math.min(b - green + 10, Math.max(r, b) - green) - 4) / 26),
      );
      const value = (0.34 * r + 0.4 * green + 0.26 * b) / 255;
      for (let k = 0; k < 3; k++) {
        const base = rgb[k],
          lit = value < 0.61 ? (base * value) / 0.61 : base + ((255 - base) * (value - 0.61)) / 0.39;
        a[i + k] += (lit - a[i + k]) * strength;
      }
    }
    g.putImageData(source, 0, 0);
    tiles.set(key, layer);
  }
  c.drawImage(tiles.get(key), -size / 2, -size / 2, size, size);
}
