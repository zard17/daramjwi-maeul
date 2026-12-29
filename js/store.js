// 저장소. localStorage가 없거나 막혀 있으면 메모리에만 둔다 (그 경우 새로 열면 처음부터).
const KEY = 'numberforest.v1';
// 마을별 '오늘의 놀이'가 저장되는 자리. 이미 쓰는 기기의 기록이 이 이름으로 남아 있으므로 바꾸지 않는다.
export const DAILY = { num: 'daily', han: 'dailyHan' };
const noDaily = () => ({ date: '', ids: [], done: [] });
const defaults = () => ({ games: {}, stickers: [], time: { date: '', sec: 0 }, settings: { limit: 15, voice: true }, village: '', han: { bundle: 1, n: 0, probed: false }, ...Object.fromEntries(Object.values(DAILY).map(k => [k, noDaily()])) });
function load() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
export const state = defaults();
{ const l = load(); if (l && typeof l === 'object') for (const k of Object.keys(state)) if (l[k] != null) state[k] = (Array.isArray(state[k]) || typeof state[k] !== 'object') ? l[k] : { ...state[k], ...l[k] }; }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 메모리만 */ } }
export function reset() { Object.assign(state, defaults()); save(); }
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function game(id) { return state.games[id] || (state.games[id] = { stage: 1, streak: 0, stuck: 0, rounds: 0 }); }
// 자동 난이도: 한 문제를 끝낼 때마다 부른다. wrongs = 그 문제에서 틀린 횟수.
// 틀림 없이 3번 이어 성공 → 한 단계 위. 2번 이상 틀린 문제가 2개 쌓이면 → 한 단계 아래.
export function recordProblem(id, wrongs) {
  const g = game(id); let changed = null;
  if (wrongs === 0) { g.streak++; if (g.streak >= 3 && g.stage < 5) { g.stage++; g.streak = 0; g.stuck = 0; changed = 'up'; } }
  else { g.streak = 0; if (wrongs >= 2) { g.stuck++; if (g.stuck >= 2) { g.stuck = 0; if (g.stage > 1) { g.stage--; changed = 'down'; } } } }
  save(); return changed;
}
// 풀던 판의 자리: at = 그 판에서 이미 끝낸 문제 수. 한 판을 끝내면 0으로 돌아간다.
export function keepPlace(id, at) { game(id).at = at; save(); }
export function finishRound(id, zone) { const g = game(id); g.rounds++; g.at = 0; state.stickers.push({ game: id, zone, date: today() }); for (const d of Object.values(DAILY).map(k => state[k])) if (d.date === today() && d.ids.includes(id) && !d.done.includes(id)) d.done.push(id); save(); }
export const LEVELS = ['씨앗', '새싹', '나무', '숲'];
export function level(ids) { const st = ids.map(id => game(id).stage); const avg = st.length ? st.reduce((a, b) => a + b, 0) / st.length : 1; return LEVELS[avg < 2 ? 0 : avg < 3 ? 1 : avg < 4 ? 2 : 3]; }
export function playedSec() { if (state.time.date !== today()) state.time = { date: today(), sec: 0 }; return state.time.sec; }
export function addPlay(sec) { playedSec(); state.time.sec += sec; if (state.time.sec % 10 === 0) save(); }
export const overLimit = () => playedSec() >= state.settings.limit * 60;
