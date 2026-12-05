import { speak, pick } from '../speech.js';
import { sfx } from '../sfx.js';
import { celebrate } from '../ui.js';
import { markDone } from '../stats.js';
import { NAME_I, CALL } from '../config.js';
import {
  drawCharacter, defaultState, defaultFace, thumb, faceThumb, itemColor, shade, toHead,
  WARDROBE, CLOTH_COLORS, HAIR_COLORS, HAIR_LENGTHS, HAIR_SEGS, RAINBOW, FACE_OPTS, IRIS_COLORS, PUP_AT, PINS, PIN_COLORS, pinThumb,
} from './salon/character.js';
import { sceneSvg } from './salon/scenes.js';
import { ICONS } from './salon/icons.js';

const KEY = 'ayoung-salon-v1';
const VIEWS = {
  salon: [40, 30, 320, 450],
  face: [92, 62, 216, 236],
  makeup: [92, 62, 216, 236],
  dress: [-10, 20, 420, 630],
  party: [-70, 10, 540, 640],
};
const STEPS = [
  { id: 'salon', emoji: '✂️', label: '미용실', say: `${NAME_I} 미용실에 온 걸 환영해요! 가위랑 붓이랑 드라이기로 머리를 꾸며 봐요.` },
  { id: 'face', emoji: '😊', label: '얼굴', say: '눈이랑 코랑 입 모양을 골라 봐!' },
  { id: 'makeup', emoji: '💄', label: '화장', say: '예쁘게 화장해 볼까? 도구를 고르고 얼굴을 톡 눌러 봐!' },
  { id: 'dress', emoji: '👗', label: '옷장', say: '드레스룸이에요! 오른쪽에서 입고 싶은 옷을 골라 봐.' },
  { id: 'party', emoji: '🎉', label: '파티', say: `와아! ${NAME_I} 공주님, 파티에 온 걸 환영해요!` },
];
// 도구 끝이 손가락 위치에 오도록
const ANCHOR = { scissors: [90, 12], brush: [92, 8], dryer: [94, 34], iron: [80, 15], grow: [72, 12] };

const MAKEUP_COLORS = {
  blush: [['복숭아', '#ffa3bd'], ['딸기', '#ff7a9a'], ['살구', '#ffb38a'], ['라벤더', '#d4a5ff']],
  lip: [['딸기', '#f2879a'], ['체리', '#e8455f'], ['복숭아', '#ffa98a'], ['분홍', '#ff8fc7'], ['보라', '#c38cff']],
  eye: [['보라', '#c9a7ff'], ['분홍', '#ff9fcf'], ['하늘', '#8fd3ff'], ['민트', '#8fe3c8'], ['금빛', '#ffd95e']],
};
const STICKERS = ['💖', '⭐', '🌸', '🦋', '🍓', '✨', '🌈', '🐶', '🎀', '🌙', '🍒', '👑'];
// 색을 바꿀 수 있는 머리띠
const HEAD_COLORABLE = ['bow', 'band', 'flowers', 'ribbonBand', 'heartBand', 'cat'];
const FACE_SPOTS = [[138, 240], [262, 240], [200, 128], [168, 118], [232, 118], [124, 196], [276, 196]];
const HAIR_SPOTS = [[132, 128], [268, 128], [160, 104], [240, 104], [114, 168], [286, 168], [200, 96]];

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.hair && s.makeup && s.outfit) {
      const f = { ...defaultFace(), ...(s.face || {}) };
      // 잠깐 있던 다른 그림체의 모양 이름은 기본값으로
      if (!['round', 'sparkle', 'heart', 'happy', 'wink'].includes(f.eyes)) f.eyes = 'round';
      if (!['dot', 'button', 'heart'].includes(f.nose)) f.nose = 'dot';
      if (!['smile', 'open', 'closed', 'oh', 'cat'].includes(f.mouth)) f.mouth = 'smile';
      if (s.v === 2) s.makeup.stickers = [];
      s.v = 3;
      if (!Array.isArray(s.hair.pins)) s.hair.pins = [];
      s.face = f;
      return s;
    }
  } catch { /* 처음이면 기본값 */ }
  return defaultState();
}

export default {
  id: 'doll',
  title: '미용실 & 드레스룸 💇‍♀️',
  intro: STEPS[0].say,
  mount({ stage, tools }) {
    const state = load();
    let mode = 'salon';
    let tool = null;
    let brushColor = '#ff8fc7';
    let makeColor = { blush: '#ff7a9a', lip: '#e8455f', eye: '#c9a7ff' };
    let sticker = '💖';
    let view = [...VIEWS.salon];

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 저장 못 해도 계속 */ } };

    // ---------- 놀이판 ----------
    stage.classList.add('salon-stage');
    stage.innerHTML = `<div class="scene"></div>
      <svg class="charsvg" preserveAspectRatio="xMidYMid meet"></svg>
      <div class="fx"></div>`;
    const sceneEl = stage.querySelector('.scene');
    const svg = stage.querySelector('.charsvg');
    const fx = stage.querySelector('.fx');
    const ghost = document.createElement('div');
    ghost.className = 'toolghost';
    ghost.hidden = true;
    document.body.appendChild(ghost);

    function render() {
      svg.innerHTML = drawCharacter(state, mode);
      svg.setAttribute('viewBox', view.join(' '));
    }

    let anim = 0;
    function animateView(target) {
      cancelAnimationFrame(anim);
      const from = [...view];
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 450);
        const e = 1 - Math.pow(1 - k, 3);
        view = from.map((v, i) => v + (target[i] - v) * e);
        svg.setAttribute('viewBox', view.join(' '));
        if (k < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    }

    // ---------- 효과 ----------
    function fxAt(x, y, html, cls, life = 1200) {
      const r = stage.getBoundingClientRect();
      const d = document.createElement('div');
      d.className = cls;
      d.style.left = x - r.left + 'px';
      d.style.top = y - r.top + 'px';
      d.innerHTML = html;
      fx.appendChild(d);
      setTimeout(() => d.remove(), life);
      return d;
    }
    function snippets(x, y, color) {
      for (let i = 0; i < 7; i++) {
        const d = fxAt(x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 20, '', 'snip', 1300);
        d.style.background = color;
        d.style.setProperty('--dx', (Math.random() - 0.5) * 80 + 'px');
        d.style.setProperty('--rot', Math.random() * 360 + 'deg');
        d.style.animationDelay = Math.random() * 0.15 + 's';
      }
    }
    function sparkleAt(x, y, n = 5) {
      for (let i = 0; i < n; i++) {
        const d = fxAt(x + (Math.random() - 0.5) * 70, y + (Math.random() - 0.5) * 70, pick(['✨', '⭐', '💖']), 'spark', 900);
        d.style.animationDelay = Math.random() * 0.2 + 's';
      }
    }
    function bounce() {
      svg.querySelector('.char')?.animate?.(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }],
        { duration: 300 },
      );
    }

    // ---------- 머리 / 화장 ----------
    const h = state.hair;
    let lastCut = 0, lastPos = null, dryDist = 0, lastSay = 0;
    const sayOnce = (t, gap = 1500) => { const n = Date.now(); if (n - lastSay > gap) { lastSay = n; speak(t); } };

    function toSvgPoint(x, y) {
      const p = svg.createSVGPoint();
      p.x = x; p.y = y;
      return p.matrixTransform(svg.getScreenCTM().inverse());
    }

    function handlePoint(x, y, first) {
      const el = document.elementFromPoint(x, y);
      const seg = el?.closest?.('[data-seg]');
      const moved = lastPos ? Math.hypot(x - lastPos[0], y - lastPos[1]) : 0;
      lastPos = [x, y];

      if (mode === 'salon') {
        if (tool === 'grow') {
          if (!first) return;
          if (h.len >= HAIR_LENGTHS.length - 1) { sayOnce('이게 제일 긴 머리예요!'); return; }
          h.len += 1;
          sfx.sparkle();
          sparkleAt(x, y, 7);
          render(); save(); bounce();
          speak(`뿅! ${HAIR_LENGTHS[h.len].label}!`);
          return;
        }
        if (!seg) return;
        const id = seg.dataset.seg;
        if (tool === 'scissors') {
          if (Date.now() - lastCut < 450 || (!first && moved < 4)) return;
          lastCut = Date.now();
          if (h.len === 0) { sayOnce('이제 더 짧게는 못 해요! 요술봉으로 다시 길게 할 수 있어요.'); return; }
          h.len -= 1;
          sfx.snip();
          snippets(x, y, h.colors[id]);
          render(); save();
          sayOnce(`싹둑! ${HAIR_LENGTHS[h.len].label}!`, 600);
        } else if (tool === 'brush') {
          if (h.colors[id] !== brushColor) {
            h.colors[id] = brushColor;
            sfx.pop();
            sparkleAt(x, y, 2);
            render(); save();
            if (HAIR_SEGS.every((s) => h.colors[s] === brushColor)) sayOnce('머리 전체가 예쁘게 물들었어요!');
          }
        } else if (tool === 'dryer' || tool === 'iron') {
          dryDist += moved;
          if (Math.random() < 0.35) {
            const w = fxAt(x + (tool === 'dryer' ? -40 : 0), y, tool === 'dryer' ? '〰️' : '✨', 'wind', 700);
            w.style.setProperty('--dx', '-60px');
          }
          if (dryDist > 420) {
            dryDist = 0;
            const before = h.wave;
            h.wave = Math.max(0, Math.min(2, h.wave + (tool === 'dryer' ? 1 : -1)));
            if (h.wave !== before) {
              sfx.sparkle();
              render(); save(); bounce();
              speak(tool === 'dryer' ? (h.wave === 2 ? '와! 뽀글뽀글 곱슬머리!' : '살랑살랑 웨이브 머리!') : (h.wave === 0 ? '쫙! 찰랑찰랑 생머리!' : '조금 펴졌어요!'));
            }
          }
        }
        return;
      }

      if (mode === 'makeup' && first) {
        const onFace = el?.closest?.('[data-zone=face]');
        const m = state.makeup;
        if (tool === 'wipe') {
          Object.assign(m, defaultState().makeup);
          sfx.swish(); render(); save();
          speak('깨끗하게 지웠어요!');
          return;
        }
        if (!onFace) { sayOnce('얼굴을 톡 눌러 봐!'); return; }
        if (tool === 'blush') { m.blush = makeColor.blush; m.blushOn = true; speak('발그레 볼터치!'); }
        else if (tool === 'lip') { m.lip = makeColor.lip; m.gloss = true; speak('반짝반짝 입술!'); }
        else if (tool === 'eye') { m.eye = makeColor.eye; speak('눈에 반짝이!'); }
        else if (tool === 'sticker') {
          const p = toHead(toSvgPoint(x, y));
          m.stickers = [...(m.stickers || []), { e: sticker, x: Math.round(p.x), y: Math.round(p.y) }].slice(-12);
          speak('붙였다!');
        } else return;
        sfx.pop();
        sparkleAt(x, y, 4);
        render(); save();
      }
    }

    // ---------- 붙인 스티커·핀 끌어서 옮기기 (밖으로 빼면 떼어져요) ----------
    function dragDeco(e, g) {
      e.preventDefault();
      const kind = g.dataset.kind;
      const list = kind === 'pin' ? h.pins : state.makeup.stickers;
      const item = list[+g.dataset.i];
      if (!item) return;
      g.parentNode.appendChild(g);
      g.style.filter = 'drop-shadow(0 4px 3px rgba(0,0,0,.25))';
      sfx.tap();
      const place = () => g.setAttribute('transform', `translate(${item.x} ${item.y})${kind === 'pin' ? ` rotate(${item.r || 0})` : ''} scale(1.15)`);
      place();
      const move = (ev) => {
        const p = toHead(toSvgPoint(ev.clientX, ev.clientY));
        item.x = Math.round(p.x); item.y = Math.round(p.y);
        place();
      };
      const up = (ev) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        if (!insideStage(ev.clientX, ev.clientY)) {
          list.splice(list.indexOf(item), 1);
          sfx.swish(); speak('뗐어요!');
        } else sfx.drop();
        render(); save();
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }
    const insideStage = (x, y) => {
      const r = stage.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };

    /** 도구판에서 끌어오기. 톡 누르면 알맞은 곳에 저절로 붙어요. */
    function railDrag(e, glyph, place) {
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY;
      let gh = null;
      const move = (ev) => {
        if (!gh && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 12) {
          gh = document.createElement('div');
          gh.className = 'ghost';
          gh.innerHTML = glyph;
          document.body.appendChild(gh);
        }
        if (gh) { gh.style.left = ev.clientX + 'px'; gh.style.top = ev.clientY + 'px'; }
      };
      const up = (ev) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        if (gh) {
          gh.remove();
          if (insideStage(ev.clientX, ev.clientY)) place(toHead(toSvgPoint(ev.clientX, ev.clientY)));
        } else place(null);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }
    const jitter = ([x, y]) => ({ x: x + Math.round((Math.random() - 0.5) * 16), y: y + Math.round((Math.random() - 0.5) * 12) });
    function addSticker(e, p) {
      const at = p || jitter(pick(FACE_SPOTS));
      const m = state.makeup;
      m.stickers = [...(m.stickers || []), { e, x: Math.round(at.x), y: Math.round(at.y) }].slice(-12);
      sfx.pop(); render(); save();
      sayOnce(pick(['붙였다!', '반짝!', '예쁘다!']), 700);
    }
    let pinColor = '#ff8fc7';
    function addPin(k, p) {
      const at = p || jitter(pick(HAIR_SPOTS));
      h.pins = [...h.pins, { k, c: pinColor, x: Math.round(at.x), y: Math.round(at.y), r: Math.round((Math.random() - 0.5) * 50) }].slice(-10);
      sfx.pop(); render(); save(); bounce();
      sayOnce(`${PINS[k].label}! 끌어서 옮길 수 있어요.`, 900);
    }

    stage.addEventListener('pointerdown', (e) => {
      const deco = e.target.closest('.deco');
      if (deco) { dragDeco(e, deco); return; }
      if (mode === 'dress' || mode === 'party' || mode === 'face') {
        if (e.target.closest('.pup')) { sfx.pop(); speak('멍멍! 멍멍!'); return; }
        if (e.target.closest('.char')) {
          sfx.sparkle(); sparkleAt(e.clientX, e.clientY, 5); bounce();
          sayOnce(pick([`${NAME_I} 정말 예쁘다!`, '빙글빙글 공주님!', '반짝반짝 멋져요!']), 800);
        }
        return;
      }
      if (!tool) { sayOnce('오른쪽에서 도구를 먼저 골라 봐!'); return; }
      e.preventDefault();
      lastPos = null;
      showGhost(e.clientX, e.clientY);
      if (tool === 'dryer') sfx.whoosh();
      handlePoint(e.clientX, e.clientY, true);
      const move = (ev) => {
        showGhost(ev.clientX, ev.clientY);
        handlePoint(ev.clientX, ev.clientY, false);
        if (tool === 'dryer' && Math.random() < 0.08) sfx.whoosh();
      };
      const up = () => {
        ghost.hidden = true;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    });

    function showGhost(x, y) {
      const icon = ghostIcon();
      if (!icon) return;
      if (ghost.dataset.tool !== tool + brushColor) { ghost.innerHTML = icon; ghost.dataset.tool = tool + brushColor; }
      const [ax, ay] = ANCHOR[tool] || [50, 50];
      ghost.style.transform = `translate(${-ax}%, ${-ay}%)`;
      ghost.style.left = x + 'px';
      ghost.style.top = y + 'px';
      ghost.hidden = false;
    }
    function ghostIcon() {
      if (tool === 'brush') return ICONS.brush(brushColor);
      if (['blush', 'lip', 'eye'].includes(tool)) return ICONS[tool](makeColor[tool]);
      if (tool === 'sticker') return `<svg viewBox="0 0 64 64"><text x="32" y="44" font-size="36" text-anchor="middle">${sticker}</text></svg>`;
      return ICONS[tool]?.() || '';
    }

    // ---------- 오른쪽 도구판 ----------
    const stepRow = document.createElement('div');
    stepRow.className = 'tabs steps';
    const rail = document.createElement('div');
    rail.className = 'rail';
    tools.append(stepRow, rail);

    const stepBtns = STEPS.map((s) => {
      const b = document.createElement('button');
      b.className = 'tab';
      b.innerHTML = `<span class="tab-emoji">${s.emoji}</span><span>${s.label}</span>`;
      b.addEventListener('click', () => { sfx.tap(); setMode(s.id, true); });
      stepRow.appendChild(b);
      return b;
    });

    /** 세로 패널: 누르면 아래로 펼쳐져요 */
    function buildRail(items, openId) {
      rail.innerHTML = '';
      let open = openId;
      const rows = items.map((it) => {
        const wrap = document.createElement('div');
        const b = document.createElement('button');
        b.className = 'rbtn';
        b.innerHTML = `<span class="ricon">${it.icon}</span><span class="rlabel">${it.label}</span>`;
        const sub = document.createElement('div');
        sub.className = 'rsub';
        wrap.append(b, sub);
        rail.appendChild(wrap);
        b.addEventListener('click', () => {
          sfx.tap();
          open = open === it.id && it.expand ? null : it.id;
          it.onSelect?.();
          refresh();
        });
        return { it, b, sub };
      });
      function refresh() {
        rows.forEach(({ it, b, sub }) => {
          const on = it.id === open;
          b.classList.toggle('on', !!(on || (it.active && it.active())));
          sub.innerHTML = '';
          sub.hidden = !(on && it.expand);
          if (on && it.expand) it.expand(sub, refresh);
        });
        const openRow = rows.find((r) => r.it.id === open);
        if (openRow && openRow.it.expand) openRow.b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      refresh();
      return refresh;
    }

    function swatches(container, colors, current, onPick) {
      const g = document.createElement('div');
      g.className = 'sw-grid';
      colors.forEach(([name, hex]) => {
        const b = document.createElement('button');
        b.className = 'swatch' + (hex === current ? ' on' : '');
        b.style.background = `radial-gradient(circle at 35% 30%, ${shade(hex, 0.6)}, ${hex} 60%, ${shade(hex, -0.15)})`;
        b.setAttribute('aria-label', name);
        b.addEventListener('click', () => {
          g.querySelectorAll('.swatch').forEach((x) => x.classList.remove('on'));
          b.classList.add('on');
          onPick(hex, name);
        });
        g.appendChild(b);
      });
      container.appendChild(g);
    }

    function selectTool(t, say) {
      tool = t;
      if (say) speak(say);
    }

    function salonRail() {
      const T = (id, label, say, extra = {}) => ({
        id, label, icon: ICONS[id](id === 'brush' ? brushColor : undefined),
        onSelect: () => selectTool(id, say), active: () => tool === id, ...extra,
      });
      buildRail([
        T('scissors', '가위', '가위로 머리를 쓱싹 문질러 봐!'),
        T('brush', '염색 붓', '색을 고르고 붓으로 머리를 쓱쓱 칠해 봐!', {
          expand: (sub, refresh) => swatches(sub, HAIR_COLORS, brushColor, (hex, name) => {
            brushColor = hex; tool = 'brush'; sfx.tap(); speak(`${name} 염색약!`); refresh();
          }),
        }),
        {
          id: 'dye', label: '한번에 염색', icon: ICONS.dye(h.colors.L1),
          onSelect: () => speak('색을 누르면 머리 전체가 한번에 바뀌어요!'),
          expand: (sub, refresh) => {
            const cur = HAIR_SEGS.every((s) => h.colors[s] === h.colors.L1) ? h.colors.L1 : null;
            swatches(sub, HAIR_COLORS, cur, (hex, name) => dyeAll(hex, `${name} 머리!`));
            const rb = document.createElement('button');
            rb.className = 'rainbow-btn';
            rb.textContent = '🌈 무지개 머리';
            rb.onclick = () => dyeAll(RAINBOW, '알록달록 무지개 머리!');
            sub.appendChild(rb);
          },
        },
        T('dryer', '드라이기', '드라이기로 머리를 말려 보자. 웨이브가 생겨요!'),
        T('iron', '고데기', '고데기로 머리를 쫙 펴 보자!'),
        T('grow', '머리 길게', '요술봉으로 아무 데나 톡톡 누르면 머리가 길어져요!'),
        {
          id: 'hairdeco', label: '머리띠·핀', icon: pinThumb('bow', '#ff8fc7'),
          onSelect: () => { tool = null; speak('머리띠를 고르고, 핀은 머리로 끌어와 봐!'); },
          expand: (sub, refresh) => headDecoPanel(sub, refresh),
        },
      ], tool);
    }

    function headDecoPanel(sub, refresh) {
      const o = state.outfit;
      const title = (t) => { const d = document.createElement('div'); d.className = 'rhint'; d.textContent = t; sub.appendChild(d); };
      title('👑 머리띠');
      const g = document.createElement('div');
      g.className = 'thumb-grid';
      Object.entries(WARDROBE.head.items).forEach(([key, it]) => {
        const b = document.createElement('button');
        b.className = 'thumb' + ((o.head === key || (key === 'none' && !o.head)) ? ' on' : '');
        b.innerHTML = key === 'none' ? '<span style="font-size:30px">🚫</span>' : thumb('head', key, itemColor(state, 'head', key));
        b.setAttribute('aria-label', it.label);
        b.onclick = () => {
          o.head = key === 'none' ? null : key;
          sfx.pop(); render(); save(); bounce();
          speak(key === 'none' ? '뺐어요!' : `${it.label}!`);
          refresh();
        };
        g.appendChild(b);
      });
      sub.appendChild(g);
      if (o.head && HEAD_COLORABLE.includes(o.head)) {
        swatches(sub, CLOTH_COLORS, itemColor(state, 'head', o.head), (hex, name) => {
          o.colors[`head.${o.head}`] = hex;
          sfx.pop(); render(); save(); speak(`${name}!`); refresh();
        });
      }
      title('🎀 머리핀 (톡 누르거나 머리로 끌어와요)');
      const pg = document.createElement('div');
      pg.className = 'thumb-grid';
      Object.entries(PINS).forEach(([k, it]) => {
        const b = document.createElement('button');
        b.className = 'thumb';
        b.innerHTML = pinThumb(k, pinColor);
        b.setAttribute('aria-label', it.label);
        b.addEventListener('pointerdown', (ev) => railDrag(ev, pinThumb(k, pinColor), (p) => addPin(k, p)));
        pg.appendChild(b);
      });
      sub.appendChild(pg);
      swatches(sub, PIN_COLORS, pinColor, (hex, name) => { pinColor = hex; sfx.tap(); speak(`${name} 핀!`); refresh(); });
      if (h.pins.length) {
        const clr = document.createElement('button');
        clr.className = 'rainbow-btn plain';
        clr.textContent = '🧺 핀 다 떼기';
        clr.onclick = () => { h.pins = []; sfx.swish(); render(); save(); speak('핀을 다 뗐어요!'); refresh(); };
        sub.appendChild(clr);
      }
    }

    function dyeAll(c, say) {
      HAIR_SEGS.forEach((s) => { h.colors[s] = typeof c === 'string' ? c : c[s]; });
      sfx.sparkle(); render(); save(); bounce();
      const r = svg.getBoundingClientRect();
      sparkleAt(r.left + r.width / 2, r.top + r.height * 0.35, 8);
      speak(say);
    }

    function faceRail(openId) {
      const f = state.face;
      const setFace = (part, key, say) => {
        f[part] = key; sfx.pop(); render(); save(); bounce(); speak(say);
      };
      const items = Object.entries(FACE_OPTS).map(([part, P]) => ({
        id: part, label: P.label, icon: `<span class="remoji">${P.emoji}</span>`,
        onSelect: () => speak(`${P.label}!`),
        expand: (sub, refresh) => {
          const g = document.createElement('div');
          g.className = 'thumb-grid';
          Object.entries(P.items).forEach(([key, label]) => {
            const b = document.createElement('button');
            b.className = 'thumb face-thumb' + (f[part] === key ? ' on' : '');
            b.innerHTML = faceThumb(state, part, key);
            b.setAttribute('aria-label', label);
            b.onclick = () => { setFace(part, key, `${label}!`); refresh(); };
            g.appendChild(b);
          });
          sub.appendChild(g);
        },
      }));
      items.splice(1, 0, {
        id: 'iris', label: '눈동자 색', icon: '<span class="remoji">🔵</span>',
        onSelect: () => speak('눈동자 색을 골라 봐!'),
        expand: (sub, refresh) => swatches(sub, IRIS_COLORS, f.iris, (hex, name) => { setFace('iris', hex, `${name} 눈!`); refresh(); }),
      });
      buildRail(items, openId ?? 'eyes');
    }

    function makeupRail() {
      const T = (id, label, say, colors) => ({
        id, label, icon: ICONS[id](makeColor[id]),
        onSelect: () => selectTool(id, say), active: () => tool === id,
        expand: colors && ((sub, refresh) => swatches(sub, colors, makeColor[id], (hex, name) => {
          makeColor[id] = hex; tool = id; sfx.tap(); speak(name); refresh();
        })),
      });
      buildRail([
        T('blush', '볼터치', '볼터치를 고르고 얼굴을 톡!', MAKEUP_COLORS.blush),
        T('lip', '립밤', '립밤을 고르고 얼굴을 톡!', MAKEUP_COLORS.lip),
        T('eye', '눈 반짝이', '반짝이를 고르고 얼굴을 톡!', MAKEUP_COLORS.eye),
        {
          id: 'sticker', label: '얼굴 스티커', icon: ICONS.sticker(), active: () => tool === 'sticker',
          onSelect: () => selectTool('sticker', '스티커를 톡 누르거나 얼굴로 끌어와 봐! 붙인 스티커도 옮길 수 있어요.'),
          expand: (sub, refresh) => {
            const g = document.createElement('div');
            g.className = 'sw-grid';
            STICKERS.forEach((s) => {
              const b = document.createElement('button');
              b.className = 'thumb' + (s === sticker ? ' on' : '');
              b.innerHTML = `<span style="font-size:30px">${s}</span>`;
              b.addEventListener('pointerdown', (ev) => {
                sticker = s; tool = 'sticker';
                g.querySelectorAll('.thumb').forEach((x) => x.classList.toggle('on', x === b));
                railDrag(ev, s, (p) => addSticker(s, p));
              });
              g.appendChild(b);
            });
            sub.appendChild(g);
          },
        },
        { id: 'wipe', label: '다 지우기', icon: ICONS.wipe(), onSelect: () => { tool = 'wipe'; handlePoint(-1, -1, true); tool = null; } },
      ], tool);
    }

    function dressRail(openId) {
      const cats = ['dress', 'top', 'bottom', 'shoes', 'head', 'hand'];
      const o = state.outfit;
      buildRail(cats.map((cat) => {
        const W = WARDROBE[cat];
        return {
          id: cat, label: W.label, icon: `<span class="remoji">${W.emoji}</span>`,
          onSelect: () => speak(`${W.label}!`),
          expand: (sub, refresh) => {
            const g = document.createElement('div');
            g.className = 'thumb-grid';
            Object.entries(W.items).forEach(([key, it]) => {
              const b = document.createElement('button');
              const hiddenByDress = (cat === 'top' || cat === 'bottom') && o.dress;
              const cur = !hiddenByDress && (o[cat] === key || (key === 'none' && !o[cat]));
              b.className = 'thumb' + (cur ? ' on' : '');
              b.innerHTML = key === 'none' ? '<span style="font-size:30px">🚫</span>' : thumb(cat, key, itemColor(state, cat, key));
              b.setAttribute('aria-label', it.label);
              b.onclick = () => {
                wear(cat, key);
                speak(key === 'none' ? '뺐어요!' : `${it.label}!`);
                refresh();
              };
              g.appendChild(b);
            });
            sub.appendChild(g);
            const key = o[cat];
            const colorable = ['dress', 'top', 'bottom'].includes(cat) || (cat === 'head' && HEAD_COLORABLE.includes(key));
            if (colorable && key && !((cat === 'top' || cat === 'bottom') && o.dress)) {
              const label = document.createElement('div');
              label.className = 'rhint';
              label.textContent = '🎨 색깔 바꾸기';
              sub.appendChild(label);
              swatches(sub, CLOTH_COLORS, itemColor(state, cat, key), (hex, name) => {
                o.colors[`${cat}.${key}`] = hex;
                sfx.pop(); render(); save(); bounce(); speak(`${name}!`);
                refresh();
              });
            }
          },
        };
      }), openId ?? 'dress');
    }

    function wear(cat, key) {
      const o = state.outfit;
      const v = key === 'none' ? null : key;
      if (cat === 'dress') { o.dress = v; }
      else if (cat === 'top' || cat === 'bottom') {
        o[cat] = v;
        if (o.dress) { o.dress = null; o.top = o.top || 'tee'; o.bottom = o.bottom || 'frill'; }
      } else o[cat] = v;
      sfx.pop();
      render(); save(); bounce();
      const r = svg.getBoundingClientRect();
      sparkleAt(r.left + r.width / 2, r.top + r.height / 2, 6);
    }

    function partyRail() {
      buildRail([
        { id: 'clap', label: '박수', icon: '<span class="remoji">👏</span>', onSelect: () => { sfx.clap(); speak('짝짝짝! 최고예요!'); } },
        { id: 'fire', label: '축하 꽃가루', icon: '<span class="remoji">🎊</span>', onSelect: () => celebrate() },
        { id: 'pup', label: '강아지 친구', icon: '<span class="remoji">🐶</span>', onSelect: () => { sfx.pop(); speak(`멍멍! ${CALL}, 너무 예뻐!`); const pup = svg.querySelector('.pup'); let k = 0; const hop = () => { if (!pup) return; k += 1; pup.setAttribute('transform', PUP_AT.replace(/translate\((\d+) (\d+)\)/, (_, a, b) => `translate(${a} ${b - (k % 2 ? 30 : 0)})`)); if (k < 4) setTimeout(hop, 180); }; hop(); } },
        {
          id: 'again', label: '다시 꾸미기', icon: '<span class="remoji">✂️</span>',
          onSelect: () => {
            // 화장·얼굴 스티커·머리핀은 지우고 새로 시작 (머리 모양과 옷은 그대로)
            Object.assign(state.makeup, defaultState().makeup);
            h.pins = [];
            save();
            setMode('salon', true);
          },
        },
      ], null);
    }

    function setMode(m, say) {
      mode = m;
      tool = null;
      stepBtns.forEach((b, i) => b.classList.toggle('on', STEPS[i].id === m));
      sceneEl.innerHTML = sceneSvg(m);
      stage.dataset.mode = m;
      render();
      animateView(VIEWS[m]);
      if (m === 'salon') salonRail();
      else if (m === 'face') faceRail();
      else if (m === 'makeup') makeupRail();
      else if (m === 'dress') dressRail();
      else partyRail();
      if (m === 'party') {
        sfx.fanfare();
        setTimeout(() => sfx.clap(), 700);
        celebrate(STEPS.find((s) => s.id === 'party').say);
      } else if (say) speak(STEPS.find((s) => s.id === m).say);
    }

    // "다 했어!" 버튼은 파티로 가요
    stage.closest('.screen')?.querySelector('[data-act=done]')?.addEventListener('click', (e) => {
      e.stopImmediatePropagation();
      markDone('doll');
      if (mode !== 'party') setMode('party');
      else celebrate();
    }, true);

    setMode('salon', false);
  },
};
