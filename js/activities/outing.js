import { charm } from './charms.js';
// The three large targets and the album use the same 800-unit stage.
export const trips = [
  [
    '장미 정원',
    '꽃봉오리를 눌러 꽃을 피워 줘!',
    '꽃이 활짝 피었어!',
    '꽃봉오리',
    '#ff608c',
    [
      [133, 505],
      [671, 425],
      [636, 656],
    ],
  ],
  [
    '얼음 왕국',
    '물방울을 톡 눌러서 눈꽃을 만들어 봐.',
    '반짝이는 눈꽃이야!',
    '물방울',
    '#54b9ff',
    [
      [132, 297],
      [662, 466],
      [123, 644],
    ],
  ],
  [
    '바닷속 궁전',
    '조개를 열어서 진주를 찾아 봐.',
    '진주를 찾았어!',
    '조개',
    '#22cbbd',
    [
      [121, 465],
      [657, 536],
      [143, 679],
    ],
  ],
  [
    '구름 왕국',
    '구름을 깨워서 무지개를 띄워 줘!',
    '구름이 웃고 있어!',
    '구름',
    '#b789fa',
    [
      [130, 243],
      [671, 370],
      [125, 572],
    ],
  ],
  [
    '놀이공원',
    '풍선을 눌러서 팡팡 터뜨려 봐!',
    '팡! 예쁜 꽃가루야!',
    '풍선',
    '#fb9c35',
    [
      [143, 214],
      [664, 265],
      [116, 469],
    ],
  ],
  [
    '크리스마스 마을',
    '리본 달린 선물 상자를 열어 봐.',
    '짜잔! 선물이 나왔어!',
    '선물',
    '#e7385e',
    [
      [120, 521],
      [666, 468],
      [655, 680],
    ],
  ],
];
function oval(c, x, y, w, h, col, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  c.fillStyle = col;
  c.fill();
}
function pearl(c, x, y, r, color) {
  const g = c.createRadialGradient(x - r * 0.39, y - r * 0.5, 1, x, y, r);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.27, '#fffcf0');
  g.addColorStop(0.7, color);
  g.addColorStop(1, '#84527a');
  oval(c, x, y, r, r, g);
}
function prop(c, atlas, id, i, on, t) {
  const color = ['#ff5486', '#9362ff', '#ffac35'][i];
  const wave = Math.sin(t * Math.PI);
  if (id === 4 && on) {
    for (let j = 0; j < 20; j++) {
      c.rotate(2.4);
      c.fillStyle = ['#ff608c', '#ffdd69', '#68ecf9', '#fff'][j % 4];
      c.fillRect(20 + ((j * 17) % 48) + wave * 17, -4, 12, 7);
    }
    return;
  }
  c.save();
  c.shadowColor = '#6022454d';
  c.shadowOffsetY = 4;
  c.shadowBlur = 6;
  const index = [0, 2, 4, 6, 8, 9][id] + Number(!!on);
  if (on) c.rotate(wave * (i === 1 ? -0.13 : 0.13));
  charm(c, atlas, index, on ? 139 : 119, id === 4 || id === 0 ? color : null);
  c.restore();
  if (on && id === 0) {
    c.translate(45 + wave * 22, -58 - wave * 28);
    c.rotate(-0.4 + wave * 0.6);
    charm(c, atlas, 13, 65);
  }
}
export function tripArt(c, state, atlas, t = 0) {
  const id = state.trip,
    [, , , , accent, spots] = trips[id],
    mask = state.tripMarks[id];
  c.save();
  c.scale(c.canvas.width / 800, c.canvas.height / 800);
  if (id === 1 || id === 2 || id === 5) {
    for (let j = 0; j < 32; j++) {
      const x = (j * 157 + 33) % 800,
        y = (((j * 97 + 800 + (id === 2 ? -1 : 1) * Math.sin(t * Math.PI) * 52) % 800) + 800) % 800;
      if (Math.abs(x - 400) < 145) continue;
      oval(c, x, y, 3 + (j % 6), 3 + (j % 6), id === 2 ? '#ffffff44' : '#ffffffd0');
      if (id === 2) {
        c.strokeStyle = '#fff9';
        c.lineWidth = 1.5;
        c.stroke();
      }
    }
  }
  spots.forEach(([x, y], i) => {
    const on = mask & (1 << i);
    c.save();
    c.translate(x, y);
    c.shadowColor = on ? accent : '#fff';
    c.shadowBlur = on ? 10 : 18;
    if (!on) {
      oval(c, 0, 0, 63, 63, '#fff7de5c');
      c.strokeStyle = '#fffffff0';
      c.lineWidth = 3;
      c.stroke();
    }
    c.shadowBlur = 0;
    if (on && state.tripLast === i) {
      const s = 1 + 0.18 * Math.sin(Math.min(t, 1) * Math.PI);
      c.scale(s, s);
    }
    prop(c, atlas, id, i, on, t);
    c.restore();
  });
  if (mask === 7 && state.tripFrame) {
    c.strokeStyle = '#fff5ce';
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(13, 13, 774, 774, 44);
    c.stroke();
    for (const x of [39, 761])
      for (const y of [39, 761]) {
        for (let j = 0; j < 8; j++)
          pearl(c, x + Math.cos((j * Math.PI) / 4) * 22, y + Math.sin((j * Math.PI) / 4) * 22, 8, '#ffc557');
        pearl(c, x, y, 18, accent);
      }
  }
  c.restore();
}
