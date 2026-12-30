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
//   모두 지우기: 인터넷이 될 때만 한다. 서버의 epoch가 커지고, 자기 epoch가 더 작은 기기는 가진 기록을 버리고 서버 것을 받는다
//     (연결을 끊었다가 다시 로그인한 기기는 버리지 않고 처음 연결하는 기기처럼 합친다: 끊은 동안 논 것이 사라지지 않게)
import * as store from './store.js';
import { hashStr } from './rng.js';

const API_KEY = 'AIzaSyDionQdrzxxgdpZFvTiC_RM3MbIT1BaoaM', PROJECT = 'daramjwi-maeul-e8d53';   // 비밀이 아니다. 지키는 것은 보안 규칙이다
const DB = `projects/${PROJECT}/databases/(default)/documents`, FS = 'https://firestore.googleapis.com/v1/' + DB;
const VERSION = 1;   // state 모양이 달라지면 올린다. 모르는 버전을 만난 옛 앱은 건드리지 않고 멈춘다
const { state } = store;

// ── 이 기기의 연결 정보 (진도와 따로 저장)
const KEY = 'numberforest.sync';
const newDev = () => [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(36).padStart(2, '0')).join('');
// uid 연결한 계정, refresh 로그인 유지 토큰(없으면 연결 안 됨), dev 기기 이름, fresh 아직 한 번도 안 맞춤, t 바뀐 시각, rd 기기별 판 수, n 스티커 번호, log 올린 날짜별 해시, back 끊었다가 다시 로그인함, wipe 지우기 전의 날짜별 기록이 서버에 남아 있을 수 있음
const blank = () => ({ uid: '', refresh: '', dev: newDev(), fresh: true, epoch: 0, t: {}, rd: {}, n: 0, log: {}, back: false, wipe: false, last: 0, err: '' });
let meta = blank();
try { const m = JSON.parse(localStorage.getItem(KEY)); if (m && m.dev) meta = { ...meta, ...m }; } catch (e) { /* 새로 시작 */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(meta)); } catch (e) { /* 메모리만 */ } };
export const linked = () => !!meta.refresh;
// last 마지막으로 맞춘 시각, err '' | 'offline' | 'login' 다시 로그인해야 함 | 'denied' 허락되지 않은 계정 | 'version' 앱이 옛 버전 | 'server'
export const status = () => ({ linked: linked(), last: meta.last, err: meta.err });

// 이 기기에서 받은 스티커인지. 다른 기기에서 받아 아직 안 붙인 것은 그 기기에서 붙인다
export const mine = s => !s.k || s.k.startsWith(meta.dev + '-');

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
  // 기기 시계가 서로 달라도, 받은 뒤에 바꾼 것은 받은 것보다 늦은 시각이 되게 한다
  for (const k of new Set([...Object.keys(now), ...Object.keys(seen)])) if (now[k] !== seen[k]) { meta.t[k] = Math.max(Date.now(), (meta.t[k] || 0) + 1); any = true; }
  seen = now; if (any) keep();
});

// ── 로그인
let id = { token: '', until: 0 };
const fail = code => Object.assign(new Error(code), { code });
async function call(url, opt = {}) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);   // 응답이 끝내 안 오면 인터넷이 없는 것으로 본다
  let res, body;
  try { res = await fetch(url, { ...opt, signal: stop.signal }); body = await res.json().catch(e => { if (res.ok) throw e; return {}; }); }
  catch (e) { throw fail('offline'); } finally { clearTimeout(timer); }
  if (res.ok) return body;
  const err = Array.isArray(body) ? body[0]?.error : body.error;
  throw Object.assign(fail(res.status === 403 ? 'denied' : 'server'), { http: res.status, status: err?.status, reason: String(err?.message || '') });
}
export async function login(email, password) {
  const r = await call(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
  const before = meta, same = meta.uid === r.localId, use = m => { meta = m; seen = parts(); };
  use(same ? { ...meta, back: meta.back || !meta.refresh } : { ...blank(), uid: r.localId });   // 다른 계정이면 처음 연결하는 것과 같다
  meta.refresh = r.refreshToken; meta.err = ''; if (same) keep();   // 다른 계정은 한 번 맞춘 뒤에 저장한다: 도중에 앱이 꺼져도 전에 쓰던 연결이 남게
  id = { token: r.idToken, until: Date.now() + (r.expiresIn - 120) * 1000 };
  const s = await sync();
  if (meta.uid === r.localId && meta.fresh && s.err) { id = { token: '', until: 0 }; use(before); keep(); throw fail(s.err); }   // 한 번도 맞추지 못한 계정: 전에 쓰던 연결로 되돌린다
  return s;
}
// 연결 끊기: 더 올리지 않는다. 이 기기의 기록은 그대로 남고, 같은 계정으로 다시 로그인하면 이어진다
export function logout() { meta.refresh = ''; meta.err = ''; id = { token: '', until: 0 }; keep(); }
async function token() {
  if (Date.now() < id.until) return id.token;
  const refresh = meta.refresh; let r;
  try { r = await call(`https://securetoken.googleapis.com/v1/token?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refresh)}` }); }
  catch (e) { throw meta.refresh !== refresh ? fail('stopped') : e.http === 400 ? fail('login') : e; }   // 비밀번호가 바뀌었거나 계정이 없어짐
  if (meta.refresh !== refresh) throw fail('stopped');
  id = { token: r.id_token, until: Date.now() + (r.expires_in - 120) * 1000 };
  if (r.refresh_token !== refresh) { meta.refresh = r.refresh_token; keep(); }
  return id.token;
}

// ── Firestore
const api = async (path, opt = {}) => call(FS + path, { ...opt, headers: { authorization: `Bearer ${await token()}`, 'content-type': 'application/json' } });
const commit = writes => api(':commit', { method: 'POST', body: JSON.stringify({ writes }) });
const RETRY = ['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'ABORTED', 'NOT_FOUND'];   // 읽은 뒤에 다른 기기가 고침
const name = path => `${DB}/users/${meta.uid}/${path}`;
const str = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { stringValue: v }]));
async function getState() {
  try { const d = await api(`/users/${meta.uid}/sync/state`); return { at: d.updateTime, data: JSON.parse(d.fields.json.stringValue) }; }
  catch (e) { if (e.http === 404) return { at: '', data: null }; throw e; }
}
// 모두 지우기 전에 올라간 날짜별 기록만 지운다
async function wipeDays() {
  for (let page = ''; ;) {
    const r = await api(`/users/${meta.uid}/days?pageSize=300&mask.fieldPaths=epoch${page && '&pageToken=' + encodeURIComponent(page)}`);
    const old = (r.documents || []).filter(d => +(d.fields?.epoch?.stringValue || 0) < meta.epoch);
    if (old.length) await commit(old.map(d => ({ delete: d.name })));
    if (!(page = r.nextPageToken)) return;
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
    const v = useL ? l : r, t = useL ? (first ? Math.max(now, (r?.t || 0) + 1) : T[k] || 0) : r.t;
    if (!sum(rd) && !parts()[k] && !r) continue;   // 열어 보기만 한 놀이
    out.games[g] = { stage: v.stage, streak: v.streak, stuck: v.stuck, at: v.at || 0, t, rd };
    const { t: _t, rd: _rd, ...val } = out.games[g];
    state.games[g] = Object.assign(l || {}, val, { rounds: sum(rd) }); T[k] = t; meta.rd[g] = rd;
  }
  // 설정, 낱자 묶음
  const pick = (k, useFirst) => {
    const r = R[k], useL = !r || (first ? useFirst(r) : (T[k] || 0) > r.t), t = useL ? (first ? Math.max(now, (r?.t || 0) + 1) : T[k] || 0) : r.t;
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
  for (const s of state.stickers) byK.set(s.k, Object.assign(s, byK.get(s.k)));   // 이 기기의 객체를 그대로 쓴다: 마을 화면이 붙이려고 들고 있을 수 있다. 자리가 없는 쪽은 있는 쪽을 받는다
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
const shown = () => JSON.stringify([state.games, state.stickers.map(s => [s.x, s.y]), state.settings, state.han, state.eng, Object.values(store.DAILY).map(k => state[k]), state.time.other]);

async function once() {
  const uid = meta.uid, stopped = () => meta.uid !== uid || !meta.refresh;
  for (let n = 0; n < 4; n++) {
    const { at, data: R } = await getState(); if (stopped()) return;
    if (R && R.v > VERSION) throw fail('version');
    const before = shown();
    if (R && R.epoch > meta.epoch) {
      if (meta.back) Object.assign(meta, { fresh: true, t: {}, rd: {}, log: {} });
      else if (!meta.fresh) forget();   // 다른 기기에서 모두 지움. 처음 연결하는 기기의 기록은 지우지 않는다
      meta.epoch = R.epoch; meta.wipe = true;   // 지운 기기가 날짜별 기록까지 못 지우고 꺼졌을 수 있다. 어느 기기가 해도 된다
    }
    // 여기부터 commit 직전까지는 기다림이 없어, 그사이 아이가 한 놀이가 끼어들지 않는다
    const json = JSON.stringify(merge(R));
    meta.fresh = meta.back = false; seen = parts(); store.save(); keep();   // 받아 온 것을 이 기기에서 바꾼 것으로 적지 않게 seen을 먼저 맞춘다
    if (shown() !== before) listeners.forEach(f => f());
    const days = Object.entries(state.log).map(([d, v]) => [d, JSON.stringify(v)]).filter(([d, j]) => meta.log[d] !== hashStr(j)).slice(-300);
    if (!days.length && R && json === JSON.stringify(R)) return;
    try {
      await commit([
        { update: { name: name('sync/state'), fields: str({ json }) }, currentDocument: at ? { updateTime: at } : { exists: false } },
        ...days.map(([date, j]) => ({ update: { name: name(`days/${date}_${meta.dev}`), fields: str({ date, dev: meta.dev, epoch: String(meta.epoch), json: j }) } })),
      ]);
    } catch (e) {
      if (RETRY.includes(e.status)) continue;   // 그사이 다른 기기가 고쳤다. 다시 받아 합친다
      throw e;
    }
    if (meta.uid !== uid) return;
    for (const [d, j] of days) meta.log[d] = hashStr(j);
    for (const d of Object.keys(meta.log)) if (!state.log[d]) delete meta.log[d];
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
      try { await once(); if (meta.wipe && linked()) { await wipeDays(); meta.wipe = false; } if (linked()) { meta.last = Date.now(); meta.err = ''; } }
      catch (e) { if (e.code !== 'stopped' && linked()) meta.err = e.code || 'server'; }
      keep();
    } while (again && linked() && !meta.err);
    running = null; return status();
  })();
  return running;
}
let timer = null;
// 켜 둔 채 가만히 있는 기기에도 다른 기기의 진도가 들어오게 가끔 부른다(main.js). 달라진 것이 없으면 한 번에 문서 하나를 읽기만 한다.
// 사람이 고쳐야 하는 문제(다시 로그인, 옛 버전)일 때는 되풀이하지 않는다
export const POLL = 30;   // 초. 온종일 켜 두어도 기기 하나에 하루 2,880번이라 무료 한도(하루 읽기 5만 번) 안이다
export function poll() { if (linked() && navigator.onLine !== false && ['', 'offline', 'server'].includes(meta.err)) sync(); }
export function soon() { if (!linked()) return; clearTimeout(timer); timer = setTimeout(sync, 800); }

// 이 기기의 기록과, 서버와 맞춘 흔적을 지운다
function forget() { store.reset(); Object.assign(meta, { fresh: false, back: false, t: {}, rd: {}, log: {} }); seen = parts(); }
// 모두 지우기. 연결돼 있으면 서버와 다른 기기의 기록도 지운다. 서버에서 먼저 지워지지 않으면 아무것도 지우지 않고 까닭을 돌려준다
// (인터넷이 없을 때 눌러 두었다가 며칠 뒤에 다른 기기의 새 기록까지 지우는 일이 없게). 다 지웠으면 ''
export async function reset() {
  if (!linked()) { store.reset(); meta = blank(); seen = parts(); keep(); return ''; }   // 다시 연결하면 새 기기처럼 서버 것을 받는다
  while (running) await running;
  let err = 'server';
  running = (async () => {
    try {
      const uid = meta.uid;
      for (let n = 0; n < 4; n++) {
        const { at, data: R } = await getState(), epoch = Math.max(Date.now(), meta.epoch + 1, (R?.epoch || 0) + 1);
        if (R && R.v > VERSION) throw fail('version');
        const json = JSON.stringify({ v: VERSION, epoch, games: {}, stickers: [], eng: { probed: false, skills: {} }, daily: {}, play: { date: '', by: {} } });
        try { await commit([{ update: { name: name('sync/state'), fields: str({ json }) }, currentDocument: at ? { updateTime: at } : { exists: false } }]); }
        catch (e) { if (RETRY.includes(e.status)) continue; throw e; }
        if (meta.uid === uid) { forget(); meta.epoch = epoch; meta.wipe = true; keep(); err = ''; }
        break;
      }
    } catch (e) { err = e.code || 'server'; }
    running = null;
  })();
  await running;
  if (!err) await sync();   // 남은 날짜별 기록을 지운다
  return err;
}

addEventListener('online', soon);
document.addEventListener('visibilitychange', () => { if (document.hidden) { store.save(); sync(); } else soon(); });
