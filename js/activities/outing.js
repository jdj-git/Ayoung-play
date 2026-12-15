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
function line(c, points, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.stroke();
}
function rainbow(c, r) {
  ['#ff6482', '#ffbe4d', '#fff59d', '#62e4b3', '#68caff', '#ad7af1'].forEach((col, j) => {
    c.beginPath();
    c.arc(0, 0, r - j * r * 0.073, Math.PI, 2 * Math.PI);
    c.strokeStyle = col;
    c.lineWidth = r * 0.078;
    c.stroke();
  });
}
function prop(c, id, i, on, t) {
  const color = ['#f74e8c', '#996bee', '#ff9632'][i];
  const g = c.createLinearGradient(-30, -47, 32, 48);
  g.addColorStop(0, '#fff6df');
  g.addColorStop(0.44, color);
  g.addColorStop(1, '#ab244b');
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (id === 0) {
    line(c, [0, 9, 0, 62], '#308052', 9);
    for (const d of [-1, 1]) oval(c, 24 * d, 45, 28, 11, '#6fc449', -0.55 * d);
    c.save();
    c.scale(on ? 1 : 0.59, on ? 1 : 1.12);
    for (let j = 0; j < (on ? 10 : 3); j++) {
      c.save();
      c.rotate(on ? j * 0.628 : (j - 1) * 0.4);
      oval(c, 0, -23, 22, 32, g);
      c.strokeStyle = '#fff5db';
      c.lineWidth = 2;
      c.stroke();
      c.restore();
    }
    if (on) pearl(c, 0, 0, 20, '#ffbf23');
    c.restore();
    if (on) {
      c.translate(37 + Math.sin(t * 5) * 15, -63 + Math.cos(t * 6) * 10);
      for (const d of [-1, 1]) {
        oval(c, d * 14, -8, 13, 19, '#68dcfa', 0.7 * d);
        oval(c, 10 * d, 9, 9, 10, '#495ec1');
      }
      oval(c, 0, 0, 3, 14, '#59365d');
    }
  } else if (id === 1) {
    if (!on) {
      c.beginPath();
      c.moveTo(0, -55);
      c.bezierCurveTo(-122, 81, 122, 81, 0, -55);
      c.fillStyle = '#41ccff';
      c.fill();
      c.strokeStyle = 'white';
      c.lineWidth = 4;
      c.stroke();
      oval(c, -15, 0, 7, 15, 'white', 0.5);
    } else {
      c.rotate(t * 0.55);
      for (let n = 0; n < 6; n++) {
        c.rotate(Math.PI / 3);
        for (const [col, w] of [
          ['#56baff', 11],
          ['#faffff', 6],
        ]) {
          line(c, [0, 0, 0, -58], col, w);
          line(c, [-15, -45, 0, -30, 15, -45], col, w);
        }
      }
      pearl(c, 0, 0, 15, '#48cef7');
    }
  } else if (id === 2) {
    c.save();
    c.translate(0, on ? 9 : 32);
    c.scale(1, on ? 1 : 0.61);
    for (let n = -3; n <= 3; n++) {
      c.save();
      c.rotate(n * 0.39);
      oval(c, 0, -37, 17, 40, g);
      c.strokeStyle = '#fff6da';
      c.lineWidth = 2;
      c.stroke();
      c.restore();
    }
    c.restore();
    oval(c, 0, on ? 23 : 35, 52, on ? 16 : 8, '#ff9cae');
    if (on) pearl(c, 0, 0, 31, '#99e3ff');
  } else if (id === 3) {
    if (on) {
      c.save();
      c.translate(0, 0);
      rainbow(c, 56);
      c.restore();
    }
    for (const [x, y, r] of [
      [-34, 4, 26],
      [34, 3, 27],
      [0, -9, 36],
      [0, 10, 29],
    ])
      oval(c, x, y, r, r, '#fffbf4');
    for (const d of [-1, 1]) {
      if (on) oval(c, 19 * d, 1, 4, 7, '#66406a');
      else line(c, [19 * d - 6, 1, 19 * d, 5, 19 * d + 6, 1], '#66406a', 4);
      oval(c, 30 * d, 11, 7, 4, '#ffb8c1');
    }
    if (on) line(c, [-7, 12, 0, 17, 7, 12], '#ac5878', 4);
  } else if (id === 4) {
    if (!on) {
      line(c, [0, 40, -8, 65, 5, 93, -4, 113], '#fffaea', 3);
      oval(c, 0, 0, 43, 55, g);
      oval(c, -17, -26, 8, 16, '#ffffffda', 0.48);
      oval(c, 0, 56, 8, 5, color);
    } else
      for (let j = 0; j < 24; j++) {
        c.rotate(2.4);
        c.fillStyle = ['#ff608c', '#ffdd69', '#68ecf9', '#fff'][j % 4];
        c.fillRect(23 + ((j * 17) % 54) + t * 20, -4, 13, 7);
      }
  } else {
    c.fillStyle = g;
    c.fillRect(-43, -16, 86, 66);
    c.fillStyle = '#ffdc68';
    c.fillRect(-8, -16, 16, 66);
    c.save();
    if (on) {
      c.translate(36, -46);
      c.rotate(0.55);
    }
    c.fillStyle = color;
    c.fillRect(-49, -30, 98, 20);
    c.fillStyle = '#ffe28b';
    c.fillRect(-9, -30, 18, 20);
    for (const d of [-1, 1]) {
      oval(c, 14 * d, -41, 17, 9, '#ffdc5c', -0.55 * d);
      oval(c, 14 * d, -41, 10, 4, color, -0.55 * d);
    }
    c.restore();
    if (on) {
      c.translate(-6, -40);
      c.rotate(Math.sin(t * 5) * 0.15);
      for (const d of [-1, 1]) pearl(c, 21 * d, -17, 12, '#d19052');
      pearl(c, 0, 0, 28, '#e5a364');
      for (const d of [-1, 1]) oval(c, 10 * d, -3, 3.5, 5, '#422439');
      oval(c, 0, 9, 12, 8, '#ffedcc');
      oval(c, 0, 6, 5, 4, '#5c3941');
    }
  }
}
export function tripArt(c, state, t = 0) {
  const id = state.trip,
    [, , , , accent, spots] = trips[id],
    mask = state.tripMarks[id];
  c.save();
  c.scale(c.canvas.width / 800, c.canvas.height / 800);
  if (id === 1 || id === 2 || id === 5) {
    for (let j = 0; j < 32; j++) {
      const x = (j * 157 + 33) % 800,
        y = (((j * 97 + 800 + (id === 2 ? -1 : 1) * t * 105) % 800) + 800) % 800;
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
    prop(c, id, i, on, t);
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
