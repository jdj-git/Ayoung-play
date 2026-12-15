// 아영이가 어떤 놀이를 좋아하는지 기기 안에만 기록해요 (서버로 보내지 않아요)
const KEY = 'ayoung-play-stats-v1';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}
function save(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* 저장 못 해도 놀이는 계속 */
  }
}
function entry(s, id) {
  s[id] = s[id] || { opens: 0, seconds: 0, done: 0, last: null };
  return s[id];
}

let current = null; // { id, since }

function flush() {
  if (!current || !current.since) return;
  const sec = Math.round((Date.now() - current.since) / 1000);
  const s = load();
  // 화면을 켜둔 채 자리를 뜬 경우를 막으려고 한 번에 최대 30분만 셀게요
  const delta = Math.max(0, Math.min(sec, 1800 - current.total));
  entry(s, current.id).seconds += delta;
  current.total += delta;
  save(s);
  current.since = Date.now();
}

export function startActivity(id) {
  stopActivity();
  const s = load();
  const e = entry(s, id);
  e.opens += 1;
  e.last = new Date().toISOString();
  save(s);
  current = { id, since: Date.now(), total: 0 };
}

export function stopActivity() {
  flush();
  current = null;
}

export function markDone(id) {
  const s = load();
  entry(s, id).done += 1;
  save(s);
}

export const getStats = load;
export function resetStats() {
  save({});
}

document.addEventListener('visibilitychange', () => {
  if (!current) return;
  if (document.hidden) {
    flush();
    current.since = null;
  } else current.since = Date.now();
});
setInterval(flush, 15000);
