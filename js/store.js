// 저장소. localStorage가 없거나 막혀 있으면 메모리에만 둔다 (그 경우 새로 열면 처음부터).
const KEY = 'numberforest.v1';
// 마을별 '오늘의 놀이'가 저장되는 자리. 이미 쓰는 기기의 기록이 이 이름으로 남아 있으므로 바꾸지 않는다.
export const DAILY = { num: 'daily', han: 'dailyHan', eng: 'dailyEng' };
const noDaily = () => ({ date: '', ids: [], done: [] });
const defaults = () => ({ games: {}, stickers: [], time: { date: '', sec: 0 }, settings: { limit: 15, voice: true }, village: '', han: { bundle: 1, n: 0, probed: false }, eng: { probed: false, skills: {} }, log: {}, ...Object.fromEntries(Object.values(DAILY).map(k => [k, noDaily()])) });
function load() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
export const state = defaults();
{ const l = load(); if (l && typeof l === 'object') for (const k of Object.keys(state)) if (l[k] != null) state[k] = (Array.isArray(state[k]) || typeof state[k] !== 'object') ? l[k] : { ...state[k], ...l[k] }; }
const savers = [];
export const onSave = f => savers.push(f);   // 저장할 때마다 부른다(sync.js)
export function save() { try { savers.forEach(f => f()); } catch (e) { /* 기록을 저장하는 것이 먼저 */ } try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 메모리만 */ } }
export function reset() { Object.assign(state, defaults()); save(); }
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function game(id) { return state.games[id] || (state.games[id] = { stage: 1, streak: 0, stuck: 0, rounds: 0 }); }
// 놀이 기록: log[날짜][놀이] = 그날 그 놀이의 합계. 보호자가 진도의 흐름과 어려워하는 곳을 보는 데 쓴다(아이에게는 보이지 않는다).
// n 푼 문제, ok 도움 없이 한 번에 맞힘, h 도움 받음, w 틀린 횟수, r 끝낸 판, sec 놀이 화면에 있던 초, s 마지막으로 푼 단계(푼 문제가 없으면 0)
// by[단계] = [푼 문제, 스스로 맞힘]: 하루에 단계가 오르내려도 어느 단계에서 막혔는지 알 수 있게
export const LOG_DAYS = 400;
function logOf(id) {
  const d = today();
  if (!state.log[d]) { state.log[d] = {}; for (const old of Object.keys(state.log).sort().slice(0, -LOG_DAYS)) delete state.log[old]; }
  return state.log[d][id] || (state.log[d][id] = { n: 0, ok: 0, h: 0, w: 0, r: 0, sec: 0, s: 0, by: {} });
}
// 자동 난이도: 한 문제를 끝낼 때마다 부른다. wrongs = 그 문제에서 틀린 횟수.
// 틀림 없이 3번 이어 성공 → 한 단계 위. 2번 이상 틀린 문제가 2개 쌓이면 → 한 단계 아래.
// helped = 담이 힌트(모든 놀이)나 영어 읽기 놀이의 듣기 버튼으로 도움을 받음: 틀리지 않았어도 이어 성공에 넣지 않고, 이어 온 횟수를 끊지도 않는다.
export function recordProblem(id, wrongs, helped = false) {
  const g = game(id), at = g.stage; let changed = null;
  if (wrongs === 0 && helped) { /* 그대로 */ }
  else if (wrongs === 0) { g.streak++; if (g.streak >= 3 && g.stage < 5) { g.stage++; g.streak = 0; g.stuck = 0; changed = 'up'; } }
  else { g.streak = 0; if (wrongs >= 2) { g.stuck++; if (g.stuck >= 2) { g.stuck = 0; if (g.stage > 1) { g.stage--; changed = 'down'; } } } }
  const l = logOf(id), b = l.by[at] || (l.by[at] = [0, 0]); l.n++; b[0]++; l.w += wrongs; if (helped) l.h++; else if (wrongs === 0) { l.ok++; b[1]++; } l.s = at;
  save(); return changed;
}
// 보호자가 단계를 직접 고름. 이어 온 기록을 비워, 고른 단계에서 자동 난이도가 새로 시작한다.
export function setStage(id, stage) { const g = game(id); if (g.stage === stage) return; g.stage = stage; g.streak = 0; g.stuck = 0; save(); }
// 풀던 판의 자리: at = 그 판에서 이미 끝낸 문제 수. 한 판을 끝내면 0으로 돌아간다.
export function keepPlace(id, at) { game(id).at = at; save(); }
export function finishRound(id, zone) { const g = game(id); g.rounds++; g.at = 0; logOf(id).r++; state.stickers.push({ game: id, zone, date: today() }); for (const d of Object.values(DAILY).map(k => state[k])) if (d.date === today() && d.ids.includes(id) && !d.done.includes(id)) d.done.push(id); save(); }
// 영어 스킬 기록: 스킬마다 서로 다른 문항 최근 8개만. i 문항, m 'read' 읽기 | 'listen' 듣기, ok 도움 없이 한 번에 맞힘, h 도움 받음, r 몇 번째 판인지, d 날짜, t 시각
export const SKILL_KEEP = 8;
export function recordSkill(skill, { item, mode = 'read', wrongs = 0, helped = false, round = '' }) {
  const list = (state.eng.skills[skill] || []).filter(x => x.i !== item);
  list.push({ i: item, m: mode, ok: wrongs === 0 && !helped, h: helped, r: round, d: today(), t: Date.now() });
  state.eng.skills[skill] = list.slice(-SKILL_KEEP); save();
}
// unseen 아직 | learning 배우는 중 | practicing 익히는 중 | secure 익힘(다섯 문항 이상, 80% 이상을 스스로, 두 판 이상에 걸쳐)
export function skillState(skill, skills = state.eng.skills) {
  const list = skills[skill] || []; if (!list.length) return 'unseen';
  const good = list.filter(x => x.ok), rate = good.length / list.length;
  if (list.length >= 5 && rate >= .8 && new Set(good.map(x => x.r)).size >= 2) return 'secure';
  return list.length >= 3 && rate >= .5 ? 'practicing' : 'learning';
}
export const LEVELS = ['씨앗', '새싹', '나무', '숲'];
export function level(ids) { const st = ids.map(id => game(id).stage); const avg = st.length ? st.reduce((a, b) => a + b, 0) / st.length : 1; return LEVELS[avg < 2 ? 0 : avg < 3 ? 1 : avg < 4 ? 2 : 3]; }
// 오늘 논 시간. sec = 이 기기, other = 연결된 다른 기기(sync.js가 넣는다). 하루 제한은 둘을 더해 본다
export function ownSec() { if (state.time.date !== today()) state.time = { date: today(), sec: 0 }; return state.time.sec; }
export function setOtherSec(sec) { ownSec(); state.time.other = sec; }
export const playedSec = () => ownSec() + (state.time.other || 0);
// id = 지금 하는 놀이
export function addPlay(sec, id) { playedSec(); state.time.sec += sec; if (id) logOf(id).sec += sec; if (state.time.sec % 10 === 0) save(); }
export const overLimit = () => playedSec() >= state.settings.limit * 60;
