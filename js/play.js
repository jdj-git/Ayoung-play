import { speak } from './speech.js';
export function read(k, f) {
  try {
    return JSON.parse(localStorage.getItem('ay4:' + k)) ?? f;
  } catch {
    return f;
  }
}
export function write(k, v) {
  try {
    localStorage.setItem('ay4:' + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
export function point(svg, ev) {
  const a = svg.createSVGPoint();
  a.x = ev.clientX;
  a.y = ev.clientY;
  const p = a.matrixTransform(svg.getScreenCTM().inverse());
  return { x: Math.round(p.x), y: Math.round(p.y) };
}
export function pop(el) {
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.style.transformOrigin = 'center';
  el.style.transformBox = 'fill-box';
  el.animate?.(
    [
      { scale: '.72', opacity: 0.45, rotate: '-7deg' },
      { scale: '1.09', rotate: '3deg', offset: 0.58 },
      { scale: '1', rotate: '0deg', opacity: 1 },
    ],
    { duration: 380, easing: 'ease-out' },
  );
}
export function guide(text) {
  speak(text);
  document
    .querySelector('.screen:not([hidden]) .help')
    ?.animate?.([{ scale: '1.2' }, { scale: '1' }], { duration: 400 });
}
