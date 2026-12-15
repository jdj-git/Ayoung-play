// Small, layered illustrations. Every closed painted shape doubles as a coloring region.
export const ink = '#53394b';
export const pink = '#ff829f';
export const light = '#ffd5dc';
export const cream = '#fff5de';
export const gold = '#ffce54';
export const mint = '#75dfc5';
export const blue = '#82ccff';
export const lilac = '#bf9bf9';
export const brown = '#d78a58';
export const white = '#fffefd';
export const g = (x, y, s, body, r = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const shape = (tag, a, c) => `<${tag} ${a} fill="${c}" class="paint"/>`;
export const e = (x, y, w, h, c) => shape('ellipse', `cx="${x}" cy="${y}" rx="${w}" ry="${h}"`, c);
export const p = (d, c) => shape('path', `d="${d}"`, c);
export const line = (d) => `<path d="${d}" fill="none" pointer-events="none"/>`;
export const rect = (x, y, w, h, r, c) =>
  shape('rect', `x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"`, c);
const dot = (x, y, w, h, c) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="none" pointer-events="none"/>`;
const pair = (fn) => [-1, 1].map(fn).join('');
export const face = (x = 0, y = 0, s = 1) =>
  g(
    x,
    y,
    s,
    pair(
      (i) =>
        dot(27 * i, 0, 5.8, 8, ink) + dot(27 * i - 1, -3, 2, 2, 'white') + dot(39 * i, 12, 9, 5, '#ff9b9f'),
    ) + line('M-8 8 Q0 20 8 8'),
  );
export const star = (c = gold) =>
  p(
    'M0 -31 Q3 -31 12 -13 Q37 -12 30 -4 L19 7 Q25 34 15 27 L0 20 Q-22 34 -21 24 L-18 7 Q-41 -12 -27 -12 L-12 -14 Q-4 -32 0 -31Z',
    c,
  );
export const heart = (c = pink) => p('M0 28 C-62 -12 -15 -42 0 -17 C20 -43 59 -8 0 28Z', c);
export const flower = (c = pink) =>
  [0, 72, 144, 216, 288].map((a) => g(0, 0, 1, e(0, -16, 12, 15, c), a)).join('') + e(0, 0, 11, 11, gold);
export const bow = (c = pink) =>
  p('M0 0 Q-40 -32 -32 0 Q-39 32 0 5 Q42 32 33 0 Q40 -32 0 0Z', c) + e(0, 1, 9, 10, c);
const cloud = () => p('M-42 15 C-72 10 -60 -27 -32 -18 C-28 -57 26 -56 31 -20 C64 -27 73 14 43 15Z', white);
const rainbow = () =>
  [pink, gold, mint, blue, lilac]
    .map((c, i) => {
      let r = 91 - i * 12;
      return p(`M-${r} 26 a${r} ${r} 0 0 1 ${2 * r} 0Z`, c);
    })
    .join('') +
  p('M-30 26 a30 30 0 0 1 60 0Z', white) +
  pair((i) => g(i * 61, 40, 0.58, cloud() + face(0, -13, 0.78)));
const animal = (type, c, accent) => {
  let ears = pair((i) =>
    g(
      i * 50,
      -48,
      1,
      type === 'bunny'
        ? e(0, -19, 21, 49, c) + e(0, -18, 10, 32, light)
        : ['cat', 'fox', 'unicorn'].includes(type)
          ? p('M-27 18 Q-16 -52 0 -36 L32 9Z', c) + p('M-13 6 L-5 -19 L13 5Z', light)
          : e(0, 0, 28, 29, accent) + e(0, 0, 15, 15, cream),
      i * 15,
    ),
  );
  let fur =
    type === 'puppy'
      ? pair((i) => g(i * 73, -2, 1, e(0, 0, 22, 47, accent), -i * 13))
      : type === 'panda'
        ? pair((i) => g(i * 27, 1, 1, e(0, 0, 17, 23, accent), i * 24))
        : type === 'fox'
          ? p('M-70 6 Q-35 -7 0 24 Q35 -7 70 6 Q64 56 0 58 Q-64 56 -70 6Z', cream)
          : '';
  return g(
    0,
    type === 'bunny' ? 30 : 12,
    1,
    ears +
      e(0, 0, 73, 60, c) +
      fur +
      (type === 'unicorn'
        ? p('M-16 -54 L0 -113 L16 -54Z', gold) +
          line('M-9 -80 l16 -6 M-12 -65 l24 -8') +
          g(-27, -48, 0.7, flower(lilac)) +
          g(8, -51, 0.76, flower(pink)) +
          g(40, -40, 0.6, flower(blue))
        : g(41, -45, 0.74, bow(type === 'cat' ? mint : pink), 22)) +
      face(0, 2, 1.22) +
      dot(0, 9, 5, 3, ink) +
      (type === 'cat' ? line('M-55 8 l-30 -7 M-54 17 l-29 5 M55 8 l30 -7 M54 17 l29 5') : '') +
      g(0, 63, 0.88, heart(type === 'bunny' ? lilac : pink)) +
      pair((i) => e(36 * i, 61, 19, 15, c)),
  );
};
const cake = () =>
  e(0, 73, 105, 16, blue) +
  rect(-85, -6, 170, 79, 14, light) +
  rect(-85, 29, 170, 20, 5, pink) +
  p(
    'M-85 7 V-12 H85 V8 Q72 30 57 9 Q44 43 27 10 Q10 30 -5 9 Q-20 42 -36 9 Q-50 31 -63 8 Q-75 29 -85 7Z',
    white,
  ) +
  rect(-54, -55, 108, 44, 9, gold) +
  p('M-54 -39 V-57 H54 V-39 Q43 -20 32 -39 Q17 -15 4 -39 Q-10 -16 -24 -39 Q-40 -19 -54 -39Z', white) +
  g(0, -75, 0.83, heart()) +
  pair((i) => e(i * 37, -67, 11, 11, pink)) +
  face(0, 34, 1.22);
const girl = () =>
  e(0, -9, 78, 79, brown) +
  pair((i) => g(69 * i, 20, 1, e(0, 0, 29, 55, brown) + g(0, -25, 0.67, bow(lilac)), i * -18)) +
  p('M-26 30 Q-66 63 -62 85 Q0 103 62 85 Q66 63 26 30Z', pink) +
  e(0, -1, 65, 57, '#ffe0c3') +
  p('M-66 -6 Q-73 -80 0 -78 Q63 -76 66 -8 Q23 -15 7 -49 Q-10 -14 -66 -6Z', brown) +
  g(0, -76, 0.9, p('M-31 15 L-37 -19 L-15 -7 L0 -33 L16 -8 L38 -18 L30 15Z', gold) + g(0, 0, 0.33, heart())) +
  face(0, 5, 1.2) +
  g(0, 66, 0.86, bow(white));
const fish = (c = gold, a = pink) =>
  p('M35 0 Q105 -73 94 -24 L89 0 Q115 75 38 26Z', a) +
  p('M-20 -34 Q1 -92 36 -34Z', a) +
  e(-10, 0, 73, 53, c) +
  p('M6 -51 Q-18 0 6 51 Q25 48 37 40 Q20 0 37 -40Z', white) +
  g(-36, -2, 0.85, face()) +
  g(21, 13, 0.66, heart(a), -75);
const butterfly = () =>
  pair(
    (i) =>
      g(i * 47, -24, 1, e(0, 0, 40, 60, i === 1 ? pink : lilac) + e(0, -11, 19, 24, cream), i * 33) +
      e(i * 43, 40, 34, 35, blue) +
      g(i * 44, 40, 0.58, heart()),
  ) +
  line('M0 -20 Q-12 -68 -29 -75 M0 -20 Q12 -68 29 -75') +
  e(0, 19, 15, 49, gold) +
  e(0, -20, 27, 27, cream) +
  face(0, -22, 0.53);
const pot = () =>
  line('M0 -35 V40') +
  pair((i) => g(i * 24, 12, 1, e(0, 0, 26, 12, mint), -i * 28)) +
  g(0, -45, 1.75, flower()) +
  p('M-53 32 H53 L40 88 H-40Z', '#ffa777') +
  rect(-58, 27, 116, 15, 7, gold) +
  face(0, 57, 0.82);
const rocket = () =>
  pair((i) => g(56 * i, 33, 1, e(0, 0, 19, 42, pink), -i * 20)) +
  p('M-30 47 Q-31 81 0 104 Q35 80 30 47Z', gold) +
  p('M-45 57 Q-69 -46 0 -101 Q69 -46 45 57Z', white) +
  p('M-39 -51 Q-27 -79 0 -101 Q25 -82 39 -51Z', pink) +
  e(0, -6, 34, 34, blue) +
  face(0, -9, 0.7) +
  rect(-47, 42, 94, 18, 6, lilac);
const castle = () =>
  pair(
    (i) =>
      rect(i * 65 - 24, -28, 48, 110, 5, light) +
      p(`M${i * 65 - 35} -28 l35 -59 35 59Z`, lilac) +
      e(i * 65, 1, 10, 16, blue),
  ) +
  rect(-40, -44, 80, 126, 6, cream) +
  p('M-53 -43 L0 -106 L53 -43Z', pink) +
  g(0, -14, 0.65, heart()) +
  rect(-22, 19, 44, 63, 20, blue);
const turtle = () =>
  pair((i) => e(i * 39, 41, 23, 25, mint)) +
  e(-73, -15, 35, 35, mint) +
  p('M-58 34 Q-54 -63 16 -57 Q86 -57 91 34Z', '#9ee578') +
  g(15, -4, 1.1, flower(cream)) +
  rect(-63, 21, 163, 19, 8, mint) +
  face(-75, -17, 0.56);
const ice = () =>
  p('M-55 4 L0 110 L55 4Z', '#ffbe68') +
  line('M-38 35 H38 M-24 62 H24 M-30 12 L6 91 M30 12 L-6 91') +
  e(-31, -3, 38, 35, mint) +
  e(31, -3, 38, 35, lilac) +
  e(0, -47, 47, 43, pink) +
  face(0, -48, 0.9) +
  e(0, -92, 13, 13, '#ff606e');
const jelly = () =>
  [-54, -19, 19, 54].map((x, i) => rect(x - 11, 0, 22, i % 2 ? 83 : 61, 11, i % 2 ? pink : blue)).join('') +
  p('M-83 7 C-84 -112 84 -112 83 7 Q62 30 42 7 Q22 30 0 7 Q-20 30 -41 7 Q-61 30 -83 7Z', lilac) +
  face(0, -25, 1.4);
const bird = () =>
  pair((i) => e(i * 37, 72, 24, 14, '#ffa44e')) +
  e(0, 0, 75, 79, gold) +
  pair((i) => g(70 * i, 27, 1, e(0, 0, 23, 36, gold), i * -27)) +
  g(0, -79, 0.74, flower()) +
  face(0, -10, 1.45) +
  e(0, 5, 17, 10, '#ff924d');
const car = () =>
  rect(-65, -63, 130, 90, 38, pink) +
  pair((i) => rect(29 * i - 23, -48, 46, 47, 12, blue)) +
  rect(-99, -3, 198, 57, 20, '#fa8292') +
  pair((i) => e(i * 59, 54, 25, 25, ink) + e(i * 59, 54, 12, 12, cream)) +
  face(0, 19);
const sun = () =>
  Array.from({ length: 10 }, (_, i) => g(0, 0, 1, rect(-7, -99, 14, 27, 7, '#ffb144'), i * 36)).join('') +
  e(0, 0, 60, 60, gold) +
  face(0, 0, 1.35);
const mushroom = () =>
  rect(-46, -15, 92, 99, 32, cream) +
  p('M-95 1 Q-101 -73 0 -85 Q101 -73 95 1 Q0 22 -95 1Z', '#ff737a') +
  e(-50, -27, 15, 16, white) +
  e(0, -50, 21, 20, white) +
  e(53, -23, 13, 13, white) +
  face(0, 40, 1.04);
const palette = () =>
  p(
    'M-16 76 C-116 81 -123 -67 -22 -81 C54 -99 100 -26 71 -1 C39 18 -17 -13 -1 23 Q39 75 -16 76Z',
    '#ffce85',
  ) +
  e(-53, 32, 12, 16, white) +
  [pink, lilac, blue, mint]
    .map((c, i) => e([-68, -47, -6, 36][i], [-13, -42, -53, -35][i], 15, 15, c))
    .join('') +
  g(
    50,
    17,
    1,
    rect(-10, -63, 20, 118, 10, pink) +
      rect(-14, -33, 28, 30, 6, cream) +
      p('M-13 -30 Q-40 -56 7 -89 Q3 -72 17 -58 Q28 -41 13 -30Z', lilac),
    32,
  );
export const art = {
  bunny: ['토끼', animal('bunny', white, pink)],
  cat: ['고양이', animal('cat', '#ffc286', pink)],
  bear: ['곰돌이', animal('bear', '#e8a872', brown)],
  unicorn: ['유니콘', animal('unicorn', white, lilac)],
  panda: ['판다', animal('panda', white, '#887382')],
  fox: ['여우', animal('fox', '#ffab63', cream)],
  girl: ['공주님', girl()],
  puppy: ['강아지', animal('puppy', cream, brown)],
  cake: ['케이크', cake()],
  ice: ['아이스크림', ice()],
  rainbow: ['무지개', rainbow()],
  butterfly: ['나비', butterfly()],
  pot: ['화분', pot()],
  castle: ['성', castle()],
  rocket: ['로켓', rocket()],
  car: ['자동차', car()],
  fish: ['물고기', fish()],
  turtle: ['거북이', turtle()],
  jelly: ['해파리', jelly()],
  bird: ['병아리', bird()],
  sun: ['해님', sun()],
  mushroom: ['버섯', mushroom()],
  palette: ['팔레트', palette()],
  star: ['별님', g(0, 0, 3, star()) + face()],
  heart: ['하트', g(0, 0, 3, heart()) + face()],
  flower: ['꽃', g(0, 0, 3, flower(lilac)) + face(0, 0, 0.65)],
  cloud: ['구름', g(0, 16, 1.77, cloud()) + face(0, -6, 1.2)],
  bow: ['리본', g(0, 0, 2.8, bow())],
};
export const outline = `stroke="${ink}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"`;
export function icon(id) {
  return `<svg viewBox="-121 -121 242 242" ${outline} aria-hidden="true">${art[id][1]}</svg>`;
}
export function cover(id, side) {
  return `<svg viewBox="0 0 320 212" ${outline} aria-hidden="true"><ellipse cx="161" cy="188" rx="100" ry="10" fill="#62445b" opacity=".11" stroke="none"/>
 ${g(40, 71, 0.46, star(white), -15)}${g(273, 41, 0.34, star(gold), 20)}${g(58, 153, 0.27, heart(white), -16)}
 <g class="floaty">${g(148, 102, 0.94, art[id][1], -5)}</g>${g(242, 144, 0.51, art[side][1], 13)}</svg>`;
}
