// 기기 간 진도 잇기. 보호자가 로그인했을 때만 Firebase(Firestore)와 맞춘다. 로그인하지 않았거나 인터넷이 없으면 아무 일도 하지 않고, 놀이를 기다리게 하지 않는다(PRD 원칙 7).
// 라이브러리 없이 REST API를 fetch로 부른다. 아이 화면에는 아무것도 알리지 않는다.
//
// 서버 문서 (users/{보호자 uid}/ 아래. 누가 읽고 쓰는지는 firebase/firestore.rules)
//   sync/state            두 기기가 함께 쓰는 진도. json 칸 하나에 아래 merge()가 만드는 모양을 글자로 넣는다
//   days/{날짜}_{기기}     그 기기의 그날 놀이 기록(store.js의 log). 기기마다 자기 문서만 쓰므로 겹치지 않는다
//
// 합치는 규칙
//   스티커: 모두 더함(k로 구분) · 끝낸 판: 기기마다 센 수(rd)를 더함 · 오늘 놀이 시간: 기기마다 센 초를 더함
//   놀이별 단계와 풀던 자리, 낱자 묶음, 설정: 나중에 바뀐 쪽(t). 처음 연결할 때는 바뀐 시각을 모르므로 판 수가 많은 쪽
//   영어 스킬: 합친 뒤 스킬마다 최근 8개 · 오늘의 놀이에서 끝낸 것: 모두 더함
//   모두 지우기: epoch가 커진다. 자기 epoch가 더 작은 기기는 가진 기록을 버리고 서버 것을 받는다
import * as store from './store.js';
import { hashStr } from './rng.js';

const API_KEY = 'AIzaSyDionQdrzxxgdpZFvTiC_RM3MbIT1BaoaM', PROJECT = 'daramjwi-maeul-e8d53';   // 비밀이 아니다. 지키는 것은 보안 규칙이다
const DB = `projects/${PROJECT}/databases/(default)/documents`, FS = 'https://firestore.googleapis.com/v1/' + DB;
const VERSION = 1;   // state 모양이 달라지면 올린다. 모르는 버전을 만난 옛 앱은 건드리지 않고 멈춘다
const { state } = store;

// ── 이 기기의 연결 정보 (진도와 따로 저장)
const KEY = 'numberforest.sync';
const newDev = () => [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(36).padStart(2, '0')).join('');
// uid 연결한 계정, refresh 로그인 유지 토큰(없으면 연결 안 됨), dev 기기 이름, fresh 아직 한 번도 안 맞춤, t 바뀐 시각, rd 기기별 판 수, n 스티커 번호, log 올린 날짜별 해시, wipe 서버 기록을 지워야 함
const blank = () => ({ uid: '', refresh: '', dev: newDev(), fresh: true, epoch: 0, t: {}, rd: {}, n: 0, log: {}, wipe: false, last: 0, err: '' });
let meta = blank();
try { const m = JSON.parse(localStorage.getItem(KEY)); if (m && m.dev) meta = { ...meta, ...m }; } catch (e) { /* 새로 시작 */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(meta)); } catch (e) { /* 메모리만 */ } };
export const linked = () => !!meta.refresh;
// last 마지막으로 맞춘 시각, err '' | 'offline' | 'login' 다시 로그인해야 함 | 'denied' 허락되지 않은 계정 | 'version' 앱이 옛 버전 | 'server'
export const status = () => ({ linked: linked(), last: meta.last, err: meta.err });

// ── 바뀐 시각: 저장할 때마다 무엇이 달라졌는지 견줘 t에 적는다
const parts = () => {
  const p = { settings: JSON.stringify(state.settings), han: JSON.stringify(state.han) };
  for (const [id, g] of Object.entries(state.games)) if (g.stage > 1 || g.streak || g.stuck || g.rounds || g.at) p['g.' + id] = JSON.stringify(g);   // 열어 보기만 한 놀이는 바뀐 것이 아니다
  return p;
};
let seen = parts();
store.onSave(() => {
  if (!meta.uid) return;
  const now = parts(); let any = false;
  for (const k of Object.keys(now)) if (now[k] !== seen[k]) { meta.t[k] = Date.now(); any = true; }
  seen = now; if (any) keep();
});

// ── 로그인
let id = { token: '', until: 0 };
const fail = code => Object.assign(new Error(code), { code });
async function call(url, opt = {}) {
  let res; try { res = await fetch(url, opt); } catch (e) { throw fail('offline'); }
  const body = await res.json().catch(() => ({}));
  if (res.ok) return body;
  const err = Array.isArray(body) ? body[0]?.error : body.error;
  throw Object.assign(fail(res.status === 403 ? 'denied' : 'server'), { http: res.status, status: err?.status, reason: String(err?.message || '') });
}
export async function login(email, password) {
  const r = await call(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
  if (meta.uid !== r.localId) meta = blank();   // 다른 계정이면 처음 연결하는 것과 같다
  meta.uid = r.localId; meta.refresh = r.refreshToken; meta.err = ''; seen = parts();
  id = { token: r.idToken, until: Date.now() + (r.expiresIn - 120) * 1000 }; keep();
  return sync();
}
// 연결 끊기: 더 올리지 않는다. 이 기기의 기록은 그대로 남고, 같은 계정으로 다시 로그인하면 이어진다
export function logout() { meta.refresh = ''; meta.err = ''; id = { token: '', until: 0 }; keep(); }
async function token() {
  if (Date.now() < id.until) return id.token;
  const refresh = meta.refresh; let r;
  try { r = await call(`https://securetoken.googleapis.com/v1/token?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refresh)}` }); }
  catch (e) { throw e.http === 400 ? fail('login') : e; }   // 비밀번호가 바뀌었거나 계정이 없어짐
  if (meta.refresh !== refresh) throw fail('stopped');
  id = { token: r.id_token, until: Date.now() + (r.expires_in - 120) * 1000 };
  if (r.refresh_token !== refresh) { meta.refresh = r.refresh_token; keep(); }
  return id.token;
}

// ── Firestore
const api = async (path, opt = {}) => call(FS + path, { ...opt, headers: { authorization: `Bearer ${await token()}`, 'content-type': 'application/json' } });
const commit = writes => api(':commit', { method: 'POST', body: JSON.stringify({ writes }) });
const name = path => `${DB}/users/${meta.uid}/${path}`;
const str = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { stringValue: v }]));
async function getState() {
  try { const d = await api(`/users/${meta.uid}/sync/state`); return { at: d.updateTime, data: JSON.parse(d.fields.json.stringValue) }; }
  catch (e) { if (e.http === 404) return { at: '', data: null }; throw e; }
}
async function wipeDays() {
  for (;;) {
    const r = await api(`/users/${meta.uid}/days?pageSize=300&mask.fieldPaths=date`), docs = r.documents || [];
    if (!docs.length) return;
    await commit(docs.map(d => ({ delete: d.name })));
  }
}

// ── 합치기: 서버 것(R, 없으면 null)과 이 기기의 지금 진도를 합쳐 state를 고치고, 서버에 둘 모양을 돌려준다
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
const maxes = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) o[k] = Math.max(o[k] || 0, b[k]); return o; };
const plain = ({ t, rd, ...v }) => v;
function merge(R) {
  const first = meta.fresh, now = Date.now(), T = meta.t; R = R || {};
  const out = { v: VERSION, epoch: meta.epoch, games: {}, stickers: [], eng: { probed: false, skills: {} }, daily: {}, play: {} };
  // 놀이
  for (const g of new Set([...Object.keys(R.games || {}), ...Object.keys(state.games)])) {
    const r = R.games?.[g], l = state.games[g], k = 'g.' + g;
    const mine = { ...meta.rd[g] }; if (l) mine[meta.dev] = (mine[meta.dev] || 0) + l.rounds - sum(mine);   // 지난번에 맞춘 뒤 이 기기에서 끝낸 판
    const rd = maxes(r?.rd, mine), lr = l ? l.rounds : 0, rr = sum(r?.rd || {});
    const useL = l && (!r || (first ? lr > rr || (lr === rr && l.stage > r.stage) : (T[k] || 0) > r.t));
    const v = useL ? l : r, t = useL ? (first ? now : T[k] || 0) : r.t;
    if (!sum(rd) && !parts()[k] && !r) continue;   // 열어 보기만 한 놀이
    out.games[g] = { stage: v.stage, streak: v.streak, stuck: v.stuck, at: v.at || 0, t, rd };
    const { t: _t, rd: _rd, ...val } = out.games[g];
    state.games[g] = Object.assign(l || {}, val, { rounds: sum(rd) }); T[k] = t; meta.rd[g] = rd;
  }
  // 설정, 낱자 묶음
  const pick = (k, useFirst) => {
    const r = R[k], useL = !r || (first ? useFirst(r) : (T[k] || 0) > r.t), t = useL ? (first ? now : T[k] || 0) : r.t;
    const probed = k === 'han' && !!(state.han.probed || r?.probed);
    if (!useL) { for (const x of Object.keys(state[k])) delete state[k][x]; Object.assign(state[k], plain(r)); }
    if (probed) state.han.probed = true;
    out[k] = { ...state[k], t }; T[k] = t;
  };
  pick('settings', () => false);
  pick('han', r => state.han.bundle > r.bundle || (state.han.bundle === r.bundle && (state.han.n || 0) > (r.n || 0)));
  // 스티커: 서버 순서를 먼저, 이 기기에만 있는 것을 뒤에 두고 날짜순(같은 날은 그 순서 그대로)
  for (const s of state.stickers) if (!s.k) s.k = `${meta.dev}-${++meta.n}`;
  const byK = new Map((R.stickers || []).map(s => [s.k, { ...s }]));
  for (const s of state.stickers) { const r = byK.get(s.k); if (!r) byK.set(s.k, s); else if (r.x == null && s.x != null) { r.x = s.x; r.y = s.y; } }
  const all = [...byK.values()].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  state.stickers.splice(0, state.stickers.length, ...all); out.stickers = all;
  // 영어 스킬
  const at = x => x.t || Date.parse(x.d) || 0;
  out.eng.probed = state.eng.probed = !!(state.eng.probed || R.eng?.probed);
  for (const s of new Set([...Object.keys(R.eng?.skills || {}), ...Object.keys(state.eng.skills)])) {
    const best = new Map();
    for (const x of [...(R.eng?.skills?.[s] || []), ...(state.eng.skills[s] || [])]) { const o = best.get(x.i); if (!o || at(x) > at(o)) best.set(x.i, x); }
    out.eng.skills[s] = state.eng.skills[s] = [...best.values()].sort((a, b) => at(a) - at(b)).slice(-store.SKILL_KEEP);
  }
  // 오늘의 놀이에서 끝낸 것. 놀이 목록은 날짜로 정해져 기기마다 같다
  for (const k of Object.values(store.DAILY)) {
    const l = state[k], r = R.daily?.[k], same = r && r.date === l.date;
    const done = [...new Set([...(same ? r.done : []), ...l.done])];
    if (same) l.done = done.filter(g => l.ids.includes(g));
    out.daily[k] = r && r.date > l.date ? r : { date: l.date, done };
  }
  // 오늘 놀이 시간
  const d = store.today(), rp = R.play?.date === d ? R.play.by : {}, own = store.ownSec();
  const by = maxes(rp, own || rp[meta.dev] ? { [meta.dev]: own } : {});
  out.play = R.play && R.play.date > d ? R.play : { date: d, by };
  store.setOtherSec(sum(by) - (by[meta.dev] || 0));
  return out;
}

// ── 맞추기
let running = null, again = false;
const listeners = [];
export const onChange = f => listeners.push(f);   // 다른 기기의 진도가 들어와 화면이 달라질 수 있을 때
const shown = () => JSON.stringify([state.games, state.stickers.length, state.settings, state.han, state.eng, Object.values(store.DAILY).map(k => state[k]), state.time.other]);

async function once() {
  const uid = meta.uid, stopped = () => meta.uid !== uid || !meta.refresh;
  for (let n = 0; n < 4; n++) {
    const { at, data: R } = await getState(); if (stopped()) return;
    if (R && R.v > VERSION) throw fail('version');
    if (meta.wipe) {   // 이 기기에서 모두 지움: 날짜별 기록을 지우고, 아래에서 서버의 진도를 새것으로 바꾼다
      if (!R || R.epoch < meta.epoch) { await wipeDays(); if (stopped()) return; }
      else meta.wipe = false;   // 그사이 다른 기기가 더 나중에 지웠다
    }
    const before = shown();
    if (R && R.epoch > meta.epoch) {
      if (!meta.fresh) { store.reset(); Object.assign(meta, { t: {}, rd: {}, log: {} }); }   // 다른 기기에서 모두 지움. 처음 연결하는 기기의 기록은 지우지 않는다
      meta.epoch = R.epoch;
    }
    // 여기부터 commit 직전까지는 기다림이 없어, 그사이 아이가 한 놀이가 끼어들지 않는다
    const wipe = meta.wipe, base = wipe ? null : R, json = JSON.stringify(merge(base));
    meta.fresh = false; seen = parts(); store.save(); keep();   // 받아 온 것을 이 기기에서 바꾼 것으로 적지 않게 seen을 먼저 맞춘다
    if (shown() !== before) listeners.forEach(f => f());
    const days = Object.entries(state.log).map(([d, v]) => [d, JSON.stringify(v)]).filter(([d, j]) => meta.log[d] !== hashStr(j)).slice(-300);
    if (!wipe && !days.length && R && json === JSON.stringify(R)) return;
    try {
      await commit([
        { update: { name: name('sync/state'), fields: str({ json }) }, currentDocument: at ? { updateTime: at } : { exists: false } },
        ...days.map(([date, j]) => ({ update: { name: name(`days/${date}_${meta.dev}`), fields: str({ date, dev: meta.dev, json: j }) } })),
      ]);
    } catch (e) {
      if (['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'ABORTED', 'NOT_FOUND'].includes(e.status)) continue;   // 그사이 다른 기기가 고쳤다. 다시 받아 합친다
      throw e;
    }
    if (meta.uid !== uid) return;
    for (const [d, j] of days) meta.log[d] = hashStr(j);
    for (const d of Object.keys(meta.log)) if (!state.log[d]) delete meta.log[d];
    if (wipe) meta.wipe = false;
    keep(); return;
  }
  throw fail('server');
}
export function sync() {
  if (!linked()) return Promise.resolve(status());
  if (running) { again = true; return running; }
  running = (async () => {
    do {
      again = false;
      try { await once(); if (linked()) { meta.last = Date.now(); meta.err = ''; } }
      catch (e) { if (e.code !== 'stopped' && linked()) meta.err = e.code || 'server'; }
      keep();
    } while (again && linked() && !meta.err);
    running = null; return status();
  })();
  return running;
}
let timer = null;
export function soon() { if (!linked()) return; clearTimeout(timer); timer = setTimeout(sync, 800); }

// 모두 지우기. 연결돼 있으면 서버와 다른 기기의 기록도 지운다(인터넷이 없으면 다음에 이어질 때).
export function reset() {
  store.reset();
  if (linked()) Object.assign(meta, { epoch: Math.max(Date.now(), meta.epoch + 1), wipe: true, fresh: false, t: {}, rd: {}, log: {} });
  else meta = blank();   // 연결을 끊은 기기만 지움. 다시 연결하면 새 기기처럼 서버 것을 받는다
  seen = parts(); keep();
  return sync();
}

addEventListener('online', soon);
document.addEventListener('visibilitychange', () => { if (document.hidden) { store.save(); sync(); } else soon(); });
