import { trips } from './outing.js';
import {
  upgradeMake,
  eyeNames,
  eyeColors,
  kit,
  shades,
  shadeNames,
  needsColor,
  applyPaint,
  toolPreview,
} from './vanity.js';
import { dyes, wardrobe, pieceId, garment } from './wardrobe.js';
import { poseAt } from './royal-motion.js';
import { CALL } from '../config.js';
import { read, write } from '../play.js';
import { speak, pick } from '../speech.js';
import { sfx } from '../sfx.js';
import { celebrate } from '../ui.js';
import { markDone } from '../stats.js';
import { drawRoyal, tones, layout, asset, royalFiles } from './royal-art.js';

const names = ['미용실', '화장대', '드레스룸', '무도회', '외출하기'];
const guides = [
  CALL + ' 안녕! 위로 쓱 밀어서 머리 모양을 골라 봐.',
  '화장 도구를 골라 봐. 눈 색을 바꾸거나 얼굴에 스티커를 붙여 봐!',
  '옷을 위로 쓱 밀어 봐. 마음에 드는 옷을 누르고 아래에서 색을 골라 봐!',
  '무도회에 왔어! 빛나는 별 세 개를 찾아서 콕 눌러 줘.',
  '어디로 놀러 갈까? 가고 싶은 곳을 골라 봐!',
];
const hairNames = [
  '긴 웨이브',
  '앞머리 단발',
  '진주 올림머리',
  '리본 양 갈래',
  '옆으로 묶은 머리',
  '가르마 단발',
  '물결 단발',
  '짧은 머리',
  '바깥말이 단발',
  '양쪽 만두',
  '두 갈래 땋기',
  '꼬불 양 갈래',
  '발레 올림머리',
  '긴 생머리',
  '물결 파마',
  '옆으로 땋기',
  '풍성한 긴 머리',
  '왕관 땋기',
  '방울 양 갈래',
  '높은 말총머리',
  '잔앞머리 양 갈래',
];

const basics = {
  hair: 0,
  dress: 0,
  pin: null,
  ear: null,
  neck: null,
  bag: null,
  wing: null,
  top: 0,
  skirt: 0,
  shoe: 0,
  mode: 'gown',
  tone: 0,
};
const sprite = (key) => `<img alt="" draggable="false" src="${asset(key)}"/>`;
const tool = (n) => sprite('tool' + n);
const littleStar =
  '<svg viewBox="0 0 80 80" aria-hidden="true"><path fill="#ffcd42" stroke="#fff8cb" stroke-width="5" stroke-linejoin="round" d="M40 5 51 27 76 31 58 49 62 73 40 61 18 73 22 49 4 31 29 27Z"/><path d="M26 37l9-2 4-10" stroke="white" stroke-width="5" stroke-linecap="round" fill="none"/></svg>';

export default {
  title: '별빛 공주',
  intro: guides[0],
  mount({ stage, tools }) {
    const screen = stage.closest('.screen');
    const state = { ...basics, make: {}, dyes: {}, ...read('princess', {}) };
    state.trip ??= 0;
    state.tripMarks ??= trips.map(() => 0);
    state.tripGems ??= 0;
    state.tripFrame ??= true;
    const nextRoom = () => [1, 2, 4, 4, 2][room];
    if (!state.portraitVersion && state.hair === 4) state.hair = 0;
    state.portraitVersion = 9;
    for (const [oldKey, targets] of Object.entries({
      blush: ['brushL', 'brushR'],
      lip: ['lip'],
    })) {
      if (state[oldKey]) for (const target of targets) state.make[target] = [state[oldKey], 1];
      delete state[oldKey];
    }
    delete state.glow;
    upgradeMake(state.make);
    const images = {};
    // Keep just the current outfit's hairstyle previews and one tile per garment.
    const hairTiles = new Map(),
      garmentTiles = new WeakMap();
    let hairSignature;
    let previousPraise;
    function praise() {
      const choices = ['잘 어울려!', '머리가 찰랑찰랑해!', '멋진 머리야!'];
      previousPraise = pick(choices.filter((v) => v !== previousPraise));
      return previousPraise;
    }
    let room = 0,
      color = null,
      brush = null,
      category = state.mode === 'mix' ? 1 : 0,
      ready = false,
      tally = 0;
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1060;
    canvas.setAttribute('aria-label', '꾸민 공주님');
    const frame = document.createElement('div');
    frame.className = 'royalFrame';
    const effects = document.createElement('div');
    effects.className = 'royalFX';
    const stars = document.createElement('div');
    stars.className = 'royalStars';
    frame.append(canvas, effects, stars);
    stage.append(frame);
    const ctx = canvas.getContext('2d');
    const nav = document.createElement('nav');
    nav.className = 'royalNav';
    const panel = document.createElement('div');
    panel.className = 'royalPanel';
    const footer = document.createElement('div');
    footer.className = 'royalFoot';
    tools.append(nav, panel, footer);
    const wide = matchMedia('(orientation: landscape) and (min-width: 700px)');
    const dockNav = () => {
      if (wide.matches) screen.querySelector('.bar').append(nav);
      else if (nav.parentNode !== tools) tools.insertBefore(nav, panel);
    };
    dockNav();
    wide.addEventListener?.('change', dockNav);
    const historyByRoom = [[], [], []];
    // Retain the independently scrolled rail and each collection across re-renders.
    const offsets = new Map();
    const lists = new Map();
    let previews;
    const pending = new WeakMap();
    function scrollList(el, id) {
      if (ready) lists.set(id, el);
      el.className += ' scrollList';
      let start;
      const moved = (e) => {
        if (
          start &&
          (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9 || Math.abs(el.scrollTop - start.top) > 4)
        )
          start.block = true;
      };
      el.addEventListener(
        'pointerdown',
        (e) => {
          start = { x: e.clientX, y: e.clientY, top: el.scrollTop };
        },
        { passive: true },
      );
      el.addEventListener('pointermove', moved, { passive: true });
      el.addEventListener('pointerup', moved, { passive: true });
      el.addEventListener('pointercancel', () => {
        if (start) start.block = true;
      });
      el.addEventListener(
        'click',
        (e) => {
          if (e.detail !== 0 && start?.block) {
            e.stopImmediatePropagation();
            e.preventDefault();
          }
          start = null;
        },
        true,
      );
    }
    function previewWhenVisible(button, paint) {
      if (!ready) return;
      if (!previews) {
        paint();
        return;
      }
      pending.set(button, paint);
      previews.observe(button);
    }
    function remember() {
      const stack = historyByRoom[room];
      if (!stack) return;
      stack.push(JSON.stringify(state));
      if (stack.length > 25) stack.shift();
    }
    function undo() {
      const prior = historyByRoom[room]?.pop();
      if (!prior) return;
      const saved = JSON.parse(prior);
      const keys = [
        ['hair', 'tone'],
        ['make'],
        ['dress', 'top', 'skirt', 'pin', 'ear', 'neck', 'bag', 'wing', 'shoe', 'mode', 'dyes'],
      ][room];
      for (const key of keys) state[key] = saved[key];

      if (room === 2) {
        if (state.mode === 'gown' && [1, 2].includes(category)) category = 0;
        if (state.mode === 'mix' && category === 0) category = 1;
      }
      effects.replaceChildren();
      render();
      controls(true);
      idleSoon();
      speak('한 번 뒤로 돌아왔어!');
    }
    const next = screen.querySelector('[data-act=done]');
    screen.querySelector('.camera').innerHTML = tool(15);
    function button(parent, label, html, act, on = false) {
      const b = document.createElement('button');
      b.innerHTML = html;
      b.setAttribute('aria-label', label);
      b.className = 'royalBtn' + (on ? ' chosen' : '');
      if (on) b.setAttribute('aria-pressed', 'true');
      b.onclick = () => {
        if (!drag) act();
      };
      parent.append(b);
      return b;
    }
    const motionSetting = matchMedia('(prefers-reduced-motion: reduce)');
    let timer = 0,
      animation = 0;
    function stopMotion() {
      clearTimeout(timer);
      cancelAnimationFrame(animation);
      timer = animation = 0;
    }
    function canMove() {
      return ready && !drag && !screen.hidden && !document.hidden && !motionSetting.matches;
    }
    function idleSoon() {
      stopMotion();
      if (canMove()) timer = setTimeout(() => react('idle'), 1900 + Math.random() * 2400);
    }
    function react(action) {
      stopMotion();
      if (!canMove()) return;
      let start,
        previous = -100;
      function tick(time) {
        if (!canMove()) return;
        start ??= time;
        const elapsed = time - start;
        if (elapsed >= 1180) {
          drawRoyal(ctx, images, state, room);
          idleSoon();
          return;
        }
        if (time - previous >= 30) {
          const pose = poseAt(action, elapsed);
          if (room === 4 && action !== 'idle') pose.tripTime = elapsed / 1180;
          drawRoyal(ctx, images, state, room, pose);
          previous = time;
        }
        animation = requestAnimationFrame(tick);
      }
      animation = requestAnimationFrame(tick);
    }
    function resetPose() {
      stopMotion();
      if (ready) drawRoyal(ctx, images, state, room);
      idleSoon();
    }
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(resetPose).observe(screen, { attributes: true, attributeFilter: ['hidden'] });
      document.addEventListener('visibilitychange', resetPose);
      motionSetting.addEventListener?.('change', resetPose);
    }
    stage.drawPortrait = (target) => drawRoyal(target, images, state, room);
    function render() {
      if (ready) drawRoyal(ctx, images, state, room);
      write('princess', state);
    }
    function burst(x = 50, y = 45, n = 12) {
      if (reduced()) return;
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * Math.PI) / n,
          r = 65 + Math.random() * 85;
        const bit = document.createElement('i');
        bit.textContent = i % 3 ? '✦' : '✧';
        bit.style.left = x + '%';
        bit.style.top = y + '%';
        effects.append(bit);
        bit.animate?.(
          [
            { opacity: 0, transform: 'scale(.2)' },
            { opacity: 1, offset: 0.24 },
            {
              opacity: 0,
              transform: `translate(${r * Math.cos(a)}px,${r * Math.sin(a)}px) rotate(90deg) scale(.75)`,
            },
          ],
          { duration: 780, delay: i * 12, easing: 'ease-out' },
        );
        setTimeout(() => bit.remove(), 1050);
      }
    }
    function change(part, value, say, prop, x = 50, y = 40) {
      // Keep the previous drawing visible until the tool sweeps across it.
      if (ready && !reduced()) {
        effects.replaceChildren();
        const old = document.createElement('canvas');
        old.width = old.height = 800;
        old.getContext('2d').drawImage(canvas, 0, 0, 800, 800);
        effects.append(old);
        old.animate?.(
          [
            { clipPath: 'inset(0 0 0 0)', opacity: 1 },
            { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.2 },
            { clipPath: 'inset(0 0 0 100%)', opacity: 0 },
          ],
          { duration: 550, easing: 'ease-in-out', fill: 'forwards' },
        );
        setTimeout(() => old.remove(), 570);
      }
      remember();
      if (part === 'dyes' || room === 2) {
        if (category === 0) state.mode = 'gown';
        if (category === 1 || category === 2) state.mode = 'mix';
      }
      if (part) state[part] = value;
      render();
      controls();
      react(part);
      if (prop === 2) sfx.snip();
      else if (prop === 1) sfx.whoosh();
      else sfx.sparkle();
      speak(say);
      if (reduced()) return;
      if (prop != null) {
        const item = document.createElement('div');
        item.className = 'magicTool';
        item.innerHTML = tool(prop);
        item.style.left = x + '%';
        item.style.top = y + '%';
        effects.append(item);
        item.animate?.(
          [
            { opacity: 0, transform: 'translate(60%,40%) rotate(18deg)' },
            { opacity: 1, transform: 'translate(-35%,-45%) rotate(-22deg)', offset: 0.42 },
            { opacity: 1, transform: 'translate(-55%,5%)', offset: 0.72 },
            { opacity: 0, transform: 'translate(-10%,48%)' },
          ],
          { duration: 720 },
        );
        setTimeout(() => item.remove(), 740);
      }
      burst(x, y);
      if (part === 'dress' || part === 'hair') {
        const veil = document.createElement('div');
        veil.className = 'royalSweep';
        effects.append(veil);
        setTimeout(() => veil.remove(), 760);
      }
    }
    function starGame() {
      stars.replaceChildren();
      tally = 0;
      [
        [17, 27],
        [80, 44],
        [21, 70],
      ].forEach(([x, y], i) => {
        const b = button(stars, '별 ' + (i + 1), littleStar, () => {
          if (b.disabled) return;
          b.disabled = true;
          b.remove();
          tally++;
          react(tally === 3 ? 'stars' : 'pin');
          burst(x, y);
          sfx.sparkle();
          if (tally === 3) {
            markDone('princess');
            celebrate(CALL + '! 별을 다 모았어!');
            controls();
          } else {
            controls();
            speak(tally === 1 ? '하나!' : '둘! 하나 더 찾아볼까?');
          }
        });
        b.style.left = x + '%';
        b.style.top = y + '%';
        b.style.animationDelay = -i * 0.3 + 's';
      });
    }
    function outingGuide() {
      const [name, hint] = trips[state.trip];
      return (
        name +
        '! ' +
        (state.tripMarks[state.trip] === 7 ? '다 모았어! 사진을 찍거나 다른 곳으로 가 볼까?' : hint)
      );
    }
    function targets() {
      stars.replaceChildren();
      const id = state.trip;
      const [, , , label, , spots] = trips[id];
      spots.forEach(([x, y], i) => {
        const bit = 1 << i;
        if (state.tripMarks[id] & bit) return;
        const b = button(stars, label + ' ' + (i + 1), '', () => {
          if (!ready || room !== 4 || id !== state.trip || state.tripMarks[id] & bit) return;
          state.tripMarks[id] |= bit;
          state.tripLast = i;
          const complete = state.tripMarks[id] === 7;
          if (complete) {
            state.tripGems |= 1 << id;
            state.tripFrame = true;
            markDone('princess');
          }
          stage.dataset.guide = outingGuide();
          render();
          targets();
          controls();
          burst(x / 8, y / 8, complete ? 15 : 6);
          react(complete ? 'stars' : 'pin');
          if (complete) {
            celebrate('보석 액자가 열렸어! 카메라를 눌러 봐.');
          } else {
            sfx.pop();
            speak(
              trips[id][2] + (state.tripMarks[id] & (state.tripMarks[id] - 1) ? ' 하나 더 찾아볼까?' : ''),
            );
          }
        });
        b.className = 'tripTarget';
        b.style.left = x / 8 + '%';
        b.style.top = y / 8 + '%';
      });
    }
    function chooseTrip(id) {
      state.trip = id;
      state.tripLast = null;
      go(4, false);
      if (!reduced())
        canvas.animate?.(
          [
            { opacity: 0.5, transform: 'scale(.97)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 400 },
        );
      sfx.pop();
      speak(outingGuide());
    }
    function go(to, voice = true) {
      finish();
      const entering = to === 4 && room !== 4;
      room = to;
      stage.dataset.guide = room === 4 ? outingGuide() : guides[room];
      screen.querySelector('h2').textContent = names[room];
      stage.style.backgroundImage = 'url("' + asset(room === 4 ? 'trip' + state.trip : 'room' + room) + '")';
      next.textContent = room === 4 ? '옷 바꾸기' : room >= 2 ? '외출 ➜' : '다음 ➜';
      effects.replaceChildren();
      stars.replaceChildren();
      if (room === 3) starGame();
      if (room === 4) {
        targets();
        if (entering && !reduced()) {
          for (const side of [-1, 1]) {
            const door = document.createElement('div');
            door.className = 'tripDoor';
            door.style.left = side < 0 ? '0' : '50%';
            effects.append(door);
            door.animate?.(
              [{ transform: 'translateX(0)' }, { transform: 'translateX(' + side * 102 + '%)' }],
              { duration: 750, easing: 'ease-in-out', fill: 'forwards' },
            );
            setTimeout(() => door.remove(), 770);
          }
        }
      }
      render();
      controls();
      idleSoon();
      panel.scrollTop = 0;
      if (voice) {
        if (!reduced()) canvas.animate?.([{ opacity: 0.42 }, { opacity: 1 }], { duration: 420 });
        sfx.pop();
        speak(room === 4 ? guides[4] + ' ' + outingGuide() : guides[room]);
        burst();
      }
    }

    const swatch = (hex) =>
      hex === 'rainbow'
        ? '<i class="rainbowDye"></i>'
        : '<i style="background:radial-gradient(circle at 33% 22%,#fff,' +
          hex +
          ' 48%, ' +
          hex +
          ' 76%,#954970)"></i>';
    let drag = null;
    function showTarget() {
      effects.replaceChildren();
      if (brush === null || !needsColor(brush) || color === null) return;
      const targets = [
        [
          [278, 526],
          [478, 485],
        ],
        [[394, 552]],
        [
          [277, 411],
          [440, 378],
        ],
      ][brush];
      for (const [x, y] of targets) {
        const ring = document.createElement('span');
        ring.className = 'faceHint';
        const { chin, k } = layout(1, state);
        ring.style.left = (400 + ((x - 400) * k) / 1.76) / 8 + '%';
        ring.style.top = (chin + ((y - 647) * k) / 1.76) / 8 + '%';
        effects.append(ring);
        if (!reduced())
          ring.animate?.(
            [
              { scale: '.68', opacity: 1 },
              { scale: '1.25', opacity: 0 },
            ],
            { duration: 700, iterations: 2 },
          );
        setTimeout(() => ring.remove(), 1400);
      }
    }
    function finish() {
      if (!drag) return;
      drag.icon.remove();
      if (drag.changed) {
        write('princess', state);
        controls();
        sfx.sparkle();
        burst(drag.x / 8, drag.y / 8, 5);
      }
      drag = null;
      idleSoon();
    }
    function rub(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const r = canvas.getBoundingClientRect(),
        { chin, k } = layout(1, state);
      const px = (800 * (e.clientX - r.left)) / r.width,
        py = (800 * (e.clientY - r.top)) / r.height;
      const distance = Math.hypot(px - drag.x, py - drag.y);
      drag.x = px;
      drag.y = py;
      drag.icon.style.left = px / 8 + '%';
      drag.icon.style.top = py / 8 + '%';
      // Undo the portrait's tilt before checking cheek, eye and mouth hits.
      const x = (px - 400) / k + 11;
      const y = (py - chin) / k + x * 0.18;
      if (!distance && drag.started) return;
      drag.started = true;
      if (applyPaint(state.make, drag, x, y, distance, remember)) drawRoyal(ctx, images, state, 1);
    }
    function iconFor(parent, i) {
      if ([0, 1, 4].includes(i)) parent.innerHTML = tool(i === 4 ? 7 : i + 4);
      else {
        const preview = document.createElement('canvas');
        toolPreview(preview, i, i === 3 ? state.make.iris : color, images.charms);
        parent.append(preview);
      }
    }
    canvas.addEventListener('pointerdown', (e) => {
      if (room !== 1 || !ready || drag) return;
      if (brush === 3) {
        speak(kit[3][1]);
        return;
      }
      if (brush === null || (needsColor(brush) && color === null)) {
        speak(brush === null ? guides[1] : '색을 먼저 골라 봐.');
        return;
      }
      stopMotion();
      drawRoyal(ctx, images, state, room);
      canvas.setPointerCapture?.(e.pointerId);
      const icon = document.createElement('div');
      effects.replaceChildren();
      icon.className = 'rubTool';
      if (brush < 5) iconFor(icon, brush);
      effects.append(icon);
      const r = canvas.getBoundingClientRect();
      drag = {
        icon,

        id: e.pointerId,
        brush,
        color,
        x: (800 * (e.clientX - r.left)) / r.width,
        y: (800 * (e.clientY - r.top)) / r.height,
      };
      rub(e);
    });
    canvas.addEventListener('pointermove', rub);
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      canvas.addEventListener(event, (e) => {
        if (drag && drag.id === e.pointerId) finish();
      });
    function controls(reveal = false) {
      for (const [id, el] of lists) offsets.set(id, el.scrollTop);
      lists.clear();
      previews?.disconnect();
      previews =
        ready && typeof IntersectionObserver !== 'undefined' && (room === 0 || room === 2)
          ? new IntersectionObserver(
              (entries, observer) => {
                if (observer !== previews) return;
                for (const entry of entries)
                  if (entry.isIntersecting) {
                    observer.unobserve(entry.target);
                    pending.get(entry.target)?.();
                    pending.delete(entry.target);
                  }
              },
              { root: panel, rootMargin: '60px' },
            )
          : null;
      panel.dataset.room = String(room);
      nav.replaceChildren();
      panel.replaceChildren();
      footer.replaceChildren();
      names.forEach((name, i) =>
        button(
          nav,
          name,
          (i === 4 ? sprite('trip3') : tool([0, 12, 13, 14][i])) + '<small>' + name + '</small>',
          () => {
            if (room === i) speak(guides[i]);
            else go(i);
          },
          room === i,
        ),
      );
      function grid(n = 4) {
        const el = document.createElement('div');
        el.className = 'royalGrid';
        el.style.gridTemplateColumns = 'repeat(' + n + ', minmax(0,1fr))';
        panel.append(el);
        return el;
      }
      const rows = (labels, fn) => labels.forEach(fn);
      if (room === 0) {
        const looks = grid(3);
        looks.className += ' pickGrid hairPicks';
        const hair = (i) =>
          change('hair', i, hairNames[i] + '! ' + praise(), [0, 2, 3, 1, 0][i % 5], i === 1 ? 24 : 72, 29);

        scrollList(looks, 'hair');
        const signature = JSON.stringify([
          state.tone,
          state.make,
          state.dress,
          state.mode,
          state.top,
          state.skirt,
          state.shoe,
          state.dyes,
        ]);
        if (hairSignature !== signature) {
          hairSignature = signature;
          hairTiles.clear();
        }
        hairNames.forEach((name, i) => {
          const b = button(looks, name, '', () => hair(i), state.hair === i);
          previewWhenVisible(b, () => {
            if (hairTiles.has(i)) {
              b.append(hairTiles.get(i));
              return;
            }
            const preview = document.createElement('canvas');
            preview.width = preview.height = 170;
            const g = preview.getContext('2d');
            g.translate(-10, 0);
            g.scale(1.12, 1.12);
            drawRoyal(
              g,
              images,
              { ...state, hair: i, pin: null, wing: null, ear: null, neck: null, bag: null },
              0,
            );
            hairTiles.set(i, preview);
            b.append(preview);
          });
        });
        const palette = grid(5);
        palette.className += ' colourTray hairColours';
        rows(['밤색', '검정', '금빛', '분홍', '보라', '파랑', '민트', '밀크티', '무지개'], (name, i) =>
          button(
            palette,
            name,
            swatch(tones[i]),
            () => change('tone', i, name + ' 머리!', 0, 65, 27),
            i === state.tone,
          ),
        );
      } else if (room === 1) {
        const cosmetics = grid(4);
        cosmetics.className += ' vanityKit';
        scrollList(cosmetics, 'vanity');
        kit.forEach(([name, hint], i) => {
          const b = button(
            cosmetics,
            name,
            '',
            () => {
              brush = i;
              controls();
              showTarget();
              speak(name + '! ' + (needsColor(i) && color === null ? '색을 골라 봐.' : hint));
            },
            brush === i,
          );
          iconFor(b, i);
        });
        const palette = grid(4);
        palette.className += ' colourTray vanityColors';
        const eyes = brush === 3;
        (eyes ? eyeNames : shadeNames).forEach((name, i) =>
          button(
            palette,
            name,
            eyes ? '<i class="irisChoice" style="--iris:' + eyeColors[i] + '"></i>' : swatch(shades[i]),
            () => {
              if (eyes) {
                if ((state.make.iris || 0) !== i) {
                  remember();
                  state.make.iris = i;
                  render();
                  controls();
                  idleSoon();
                  sfx.pop();
                }
                speak(name + ' 눈동자!');
                return;
              }
              if (brush === 9) {
                speak('무지개는 모든 색이 들어 있어! 얼굴에 콕 붙여 봐.');
                return;
              }
              color = i;
              if (brush === 4) brush = null;
              controls();
              showTarget();
              speak(name + ' 색! ' + (brush === null ? '이제 화장 도구를 골라 봐.' : kit[brush][1]));
            },
            eyes ? i === (state.make.iris || 0) : i === color && brush !== 4 && brush !== 9,
          ),
        );
      } else if (room === 2) {
        const tabs = grid(1);
        scrollList(tabs, 'rail');
        tabs.className += ' closetTabs';
        wardrobe.forEach(([key, name], i) => {
          const icon = key === 'pin' ? tool(9) : sprite(key + (key === 'top' ? 1 : 0));
          button(
            tabs,
            name,
            icon + '<small>' + name + '</small>',
            () => {
              category = i;
              controls();
              panel.scrollTop = 0;
              speak(name + ' 골라 볼까?');
            },
            category === i,
          );
        });
        const clear = button(tabs, '장식 모두 빼기', '<span>✕</span><small>장식 빼기</small>', () => {
          if (!wardrobe.slice(4).some(([key]) => state[key] != null)) {
            speak('이미 장식을 다 뺐어!');
            return;
          }
          remember();
          for (const [key] of wardrobe.slice(4)) state[key] = null;
          render();
          controls();
          react('pin');
          speak('장식을 모두 뺐어!');
        });
        clear.className += ' clearAccessories';
        const [key, name, items] = wardrobe[category];
        const choices = grid(3);
        choices.className += ' pickGrid';
        const active = category >= 3 || (category === 0) === (state.mode === 'gown');
        const partY = [64, 39, 58, 89, 14, 23, 31, 54, 37][category];
        scrollList(choices, key);
        items.forEach((label, i) => {
          const value = key === 'pin' ? 8 + i : i;
          const b = button(
            choices,
            label,
            '',
            () => {
              const remove = category >= 4 && state[key] === value;
              change(key, remove ? null : value, remove ? '장식을 뺐어!' : label + '!', null, 50, partY);
            },
            active && state[key] === value,
          );
          previewWhenVisible(b, () => {
            const img = garment(ctx, images, state, key, value);
            if (garmentTiles.has(img)) {
              b.append(garmentTiles.get(img));
              return;
            }
            const tile = document.createElement('canvas');
            const scale = Math.min(1, 240 / Math.max(img.width, img.height));
            tile.width = Math.round(img.width * scale);
            tile.height = Math.round(img.height * scale);
            tile.getContext('2d').drawImage(img, 0, 0, tile.width, tile.height);
            garmentTiles.set(img, tile);
            b.append(tile);
          });
        });
        const palette = grid(dyes.length);
        palette.className += ' colourTray outfitColours';
        const id = pieceId(key, state[key]);
        const wearing = active && state[key] != null;
        dyes.forEach(([label, hex], i) => {
          const b = button(
            palette,
            label,
            hex ? swatch(hex) : '<i class="originalDye">↶</i>',
            () => {
              if (!wearing) {
                speak(name + ' 그림을 먼저 눌러 줘!');
                return;
              }
              if ((state.dyes[id] || 0) === i) {
                speak(label + '!');
                return;
              }
              change(
                'dyes',
                { ...state.dyes, [id]: i },
                i ? label + '!' : '원래 색으로 돌아왔어!',
                null,
                50,
                partY,
              );
            },
            wearing && (state.dyes[id] || 0) === i,
          );
          if (!wearing) b.className += ' waiting';
        });
      } else if (room === 4) {
        const cards = grid(2);
        cards.className += ' destinations';
        scrollList(cards, 'trips');
        trips.forEach(([name], i) => {
          const done = state.tripGems & (1 << i);
          const b = button(
            cards,
            name,
            sprite('trip' + i) + '<small>' + name + '</small>' + (done ? '<b>💎</b>' : ''),
            () => chooseTrip(i),
            state.trip === i,
          );
          b.className += ' destination';
        });
        const actions = grid(3);
        actions.className += ' tripActions';
        button(actions, '다시 놀기', '↻', () => {
          state.tripMarks[state.trip] = 0;
          chooseTrip(state.trip);
        });
        const complete = state.tripMarks[state.trip] === 7;
        const frameBtn = button(
          actions,
          '보석 액자',
          complete ? '💎' : [1, 2, 4].map((bit) => (state.tripMarks[state.trip] & bit ? '●' : '○')).join(''),
          () => {
            if (!complete) {
              speak(outingGuide());
              return;
            }
            state.tripFrame = !state.tripFrame;
            render();
            controls();
            sfx.pop();
          },
          complete && state.tripFrame,
        );
        if (!complete) frameBtn.className += ' tripCount';
        button(actions, '사진 찍기', tool(15), () => screen.querySelector('.camera').click());
      } else {
        const progress = grid(3);
        for (let i = 0; i < 3; i++) {
          const s = document.createElement('div');
          s.innerHTML = littleStar;
          s.style.opacity = i < tally ? 1 : 0.28;
          progress.append(s);
        }
        const fun = grid(2);
        fun.className += ' pickGrid';
        button(fun, '별 다시 찾기', littleStar, () => go(3));
        button(fun, '마법 가루', tool(3), () => {
          burst(25, 35);
          burst(75, 65);
          celebrate('반짝반짝! 마법 가루야!');
        });
        button(fun, '사진 찍기', tool(15), () => screen.querySelector('.camera').click());
        button(fun, '옷 바꾸기', tool(13), () => go(2));
      }
      if (room < 3) {
        const back = button(footer, '한 번 되돌리기', '↶', undo);
        back.className += ' undoLook';
        back.disabled = !historyByRoom[room].length;
      }
      const out = nextRoom() === 4;
      button(
        footer,
        out ? '외출하기' : room === 4 ? '옷 바꾸기' : '다음 방',
        out ? sprite('trip3') + ' 외출 ➜' : tool([12, 13, 14, 0, 13][room]) + (room === 4 ? ' ↩' : ' ➜'),
        () => go(nextRoom()),
      );
      // Wait until the palette and footer have taken their space before restoring.
      for (const [id, el] of lists) {
        el.scrollTop = offsets.get(id) ?? 0;
        if (reveal || !offsets.has(id)) {
          const picked = el.querySelector('.chosen');
          if (picked && el.clientHeight) {
            const box = el.getBoundingClientRect(),
              rect = picked.getBoundingClientRect();
            if (rect.top < box.top || rect.bottom > box.bottom)
              el.scrollTop += rect.top - box.top - (box.height - rect.height) / 2;
          }
        }
      }
    }
    next.addEventListener(
      'click',
      (ev) => {
        ev.stopImmediatePropagation();
        go(nextRoom());
      },
      true,
    );
    canvas.addEventListener('click', (ev) => {
      if (room === 1) return;
      react(room >= 2 ? 'shoe' : 'hair');
      const bounds = canvas.getBoundingClientRect();
      burst(
        (100 * (ev.clientX - bounds.left)) / bounds.width,
        (100 * (ev.clientY - bounds.top)) / bounds.height,
      );
      speak(
        room === 4 ? outingGuide() : room === 3 && tally < 3 ? guides[3] : CALL + '! 나랑 놀아 줘서 고마워!',
      );
    });
    go(0, false);
    let loaded = 0;
    stage.dataset.progress = '0%';
    stage.dataset.loading = 'yes';
    Promise.all(
      royalFiles.map(
        (key) =>
          new Promise((resolve, reject) => {
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => {
              images[key] = img;
              if (++loaded % 8 === 0)
                stage.dataset.progress = Math.round((100 * loaded) / royalFiles.length) + '%';
              resolve();
            };
            img.onerror = reject;
            img.src = asset(key);
          }),
      ),
    )
      .then(() => {
        ready = true;
        delete stage.dataset.loading;
        delete stage.dataset.progress;
        idleSoon();
        controls();
        render();
      })
      .catch(() => {
        stage.dataset.loading = 'error';
        speak('그림을 불러오지 못했어. 다시 열어 줘.');
      });
  },
};
